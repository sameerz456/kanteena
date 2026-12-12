import { trusted } from 'mongoose';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { retryOnConflict } from '../utils/retryOnConflict.js';
import { runInTransaction } from '../utils/dbTransaction.js';
import { buildKdsBoardState, calculatePriorityScore } from '../algorithms/priorityQueue.js';
import { assertDishAllowed, patientMedications } from './dietGuard.js';
import crypto from 'crypto';
import { VALID_TRANSITIONS } from '../constants/orderStatus.js';
const DELIVERY_DESTINATIONS=new Set(['COUNTER_PICKUP','EMERGENCY_ER','OPD_WING','WARD_A','WARD_B','DIAGNOSTICS_LAB','MATERNITY_WARD','ICU_WING','SURGICAL_WARD','DOCTOR_CABIN_1','DOCTOR_CABIN_2']);
import { httpError } from '../constants/errorCodes.js';
import { emitTo } from '../sockets/kdsSocket.js';
import Customer from '../models/customer/Customer.js';
import CustomerOrder from '../models/customer/CustomerOrder.js';
import CustomerWalletTransaction from '../models/customer/CustomerWalletTransaction.js';
import { runInCustomerTransaction } from '../config/customerDb.js';

export function computeRoleUrgency(user){
  if(user.role==='patient' && user.isMedicationScheduledMeal) return 10;
  if(user.role==='doctor') return 20;
  if(user.role==='patient') return 30;
  return 50;
}
export function computeDietWarningBadge(user){
  if(!user.dietProfile) return 'STANDARD DIET';
  const map={'Diabetic / Low-Sugar':'STRICT LOW SUGAR','Low-Sodium / Cardiac':'STRICT LOW SODIUM','Liquid / Soft Post-Op':'SOFT/LIQUID ONLY','High-Protein':'HIGH PROTEIN'};
  return map[user.dietProfile.dietType]||'STANDARD DIET';
}
function broadcastOrder(order,event='kds:ticket-updated'){
  const payload={orderId:String(order._id),status:order.status,order};
  emitTo('room:kitchen',event,payload);
  emitTo(`room:user:${order.userId}`,'order:status',payload);
}

export async function placeOrder({user,orderType,destinationNode,items,idempotencyKey}){
  if(user.role==='customer'){
    const menuItems=await MenuItem.find({_id:trusted({$in:items.map(i=>i.menuItemId)})});
    const menuMap=new Map(menuItems.map(m=>[String(m._id),m]));
    const totalAmount=items.reduce((sum,i)=>sum+(menuMap.get(String(i.menuItemId))?.price||0)*i.quantity,0);
    const order=await retryOnConflict(()=>runInCustomerTransaction(async(session)=>{
      const customer=await Customer.findById(user._id).session(session||null);
      if(!customer || customer.walletBalance<totalAmount) throw httpError(402,'INSUFFICIENT_FUNDS','Insufficient funds');
      customer.walletBalance-=totalAmount; await customer.save(session?{session}:{});
      const [created]=await CustomerOrder.create([{
        ticketNumber:Order.generateTicketNumber(),customerId:user._id,orderType,
        destinationNode:destinationNode||'COUNTER_PICKUP',
        items:items.map(i=>{const m=menuMap.get(String(i.menuItemId));return{menuItemId:m._id,name:m.name,quantity:i.quantity,unitPrice:m.price,prepTimeMins:m.prepTimeMins};}),
        totalAmount,status:'Queued',roleUrgencyWeight:50,
        maxPrepTimeMins:Math.max(...items.map(i=>menuMap.get(String(i.menuItemId)).prepTimeMins)),
      }],session?{session}:{});
      await CustomerWalletTransaction.recordTransaction({customerId:user._id,type:'debit',amount:totalAmount,balanceAfter:customer.walletBalance,remarks:`Order ${created.ticketNumber}`},session);
      return created;
    }));
    emitTo('room:kitchen','kds:ticket-created',{order});
    return {order,existing:false};
  }
  if(user.role==='patient' && user.dietProfile?.isNPO) throw httpError(403,'NPO_FREEZE','Patient is NPO — new orders blocked');
  if(idempotencyKey){
    const existing=await Order.findOne({idempotencyKey});
    if(existing) return {order:existing,existing:true};
  }
  if(orderType==='delivery'){
    if(!destinationNode || !DELIVERY_DESTINATIONS.has(destinationNode))
      throw httpError(400,'VALIDATION_ERROR','destinationNode must be a valid ward destination for delivery');
  }
  const menuItems=await MenuItem.find({_id:trusted({$in:items.map(i=>i.menuItemId)})});
  const menuMap=new Map(menuItems.map(m=>[String(m._id),m]));
  let requiresApproval=false;
  const overrideViolations=[]; const failedItems=[];
  for(const item of items){
    const menuItem=menuMap.get(String(item.menuItemId));
    if(!menuItem) throw httpError(404,'NOT_FOUND','Menu item not found',{menuItemId:item.menuItemId});
    if(!menuItem.isAvailable) throw httpError(409,'UNAVAILABLE',`Item unavailable: ${menuItem.name}`,{menuItemId:item.menuItemId});
    if(user.role==='patient' && user.dietProfile){
      try{ assertDishAllowed(user,menuItem); }
      catch(e){
        failedItems.push({menuItemId:item.menuItemId,name:menuItem.name,reason:e.reason});
        if(user.assignedDoctorId){ requiresApproval=true; overrideViolations.push(`${menuItem.name}: ${e.reason}`); }
      }
    }
  }
  if(failedItems.length && !requiresApproval)
    throw httpError(403,'DIET_VIOLATION','Diet violation',{failedItems});
  const totalAmount=items.reduce((s,i)=>s+menuMap.get(String(i.menuItemId)).price*i.quantity,0);
  const maxPrepTimeMins=Math.max(...items.map(i=>menuMap.get(String(i.menuItemId)).prepTimeMins));
  const roleUrgencyWeight=computeRoleUrgency(user);
  const initialPriorityScore=roleUrgencyWeight+maxPrepTimeMins;

  let order;
  try{
    order=await retryOnConflict(()=>runInTransaction(async(session)=>{
      for(const item of items){
        const m=await MenuItem.atomicDeductStock(item.menuItemId,item.quantity,session);
        if(!m) throw httpError(409,'OUT_OF_STOCK',`Out of stock: ${menuMap.get(String(item.menuItemId)).name}`,{menuItemId:item.menuItemId});
      }
      const debited=await User.atomicDebitWallet(user._id,totalAmount,session);
      if(!debited) throw httpError(402,'INSUFFICIENT_FUNDS','Insufficient funds');
      const [created]=await Order.create([{
        ticketNumber:Order.generateTicketNumber(),
        idempotencyKey:idempotencyKey||undefined,
        userId:user._id,customerRole:user.role,orderType,
        destinationNode:orderType==='pickup'?'COUNTER_PICKUP':destinationNode,
        bedLabel:user.bedLabel,
        items:items.map(i=>{const m=menuMap.get(String(i.menuItemId));return{
          menuItemId:m._id,name:m.name,quantity:i.quantity,unitPrice:m.price,prepTimeMins:m.prepTimeMins,
          isRestrictedOverride:requiresApproval,overrideViolations:requiresApproval?overrideViolations:[]
        };}),
        totalAmount,roleUrgencyWeight,maxPrepTimeMins,initialPriorityScore,
        dietWarningBadge:computeDietWarningBadge(user),
        status:requiresApproval?'PendingApproval':'Queued',
        requiresDoctorApproval:requiresApproval
      }],session?{session}:{});
      const tx=await WalletTransaction.recordTransaction({
        userId:user._id,type:'debit',amount:totalAmount,balanceAfter:debited.walletBalance,
        paymentChannel:'wallet_checkout',referenceOrderId:created._id,remarks:`Order ${created.ticketNumber}`
      },session);
      created._walletTx=tx; created._newBalance=debited.walletBalance;
      return created;
    }));
  }catch(e){
    // Idempotency race: duplicate key -> return existing
    if(e.code===11000 && idempotencyKey){
      const existing=await Order.findOne({idempotencyKey});
      if(existing) return {order:existing,existing:true};
    }
    throw e;
  }
  emitTo(`room:user:${user._id}`,'order:created',{order});
  emitTo(`room:user:${user._id}`,'wallet:update',{newBalance:order._newBalance,transaction:order._walletTx});
  if(requiresApproval && user.assignedDoctorId)
    emitTo(`room:user:${user.assignedDoctorId}`,'approval:pending',{order});
  else
    emitTo('room:kitchen','kds:ticket-created',{order});
  return {order,existing:false};
}

export async function listOrders(user){
  let filter={};
  if(user.role==='patient') filter={userId:user._id};
  else if(user.role==='doctor') filter=trusted({$or:[{userId:user._id}]});
  else if(user.role==='kitchen') filter={status:trusted({$in:['Queued','Preparing','DietVerified','Ready','OutForDelivery','PendingApproval']})};
  return Order.find(filter).sort({createdAt:-1}).lean();
}
export async function getOrder(user,id){
  const order=await Order.findById(id);
  if(!order) throw httpError(404,'NOT_FOUND','Order not found');
  if(user.role==='patient' && String(order.userId)!==String(user._id))
    throw httpError(403,'FORBIDDEN','Not your order');
  if(user.role==='doctor' && String(order.userId)!==String(user._id)){
    const patient=await User.findById(order.userId);
    if(!patient || String(patient.assignedDoctorId)!==String(user._id))
      throw httpError(403,'FORBIDDEN','Not your patient order');
  }
  return order;
}
export async function updateOrderStatus({user,orderId,nextStatus}){
  const order=await Order.findById(orderId);
  if(!order) throw httpError(404,'NOT_FOUND','Order not found');
  const allowed=VALID_TRANSITIONS[order.status]||[];
  if(!allowed.includes(nextStatus))
    throw httpError(400,'INVALID_STATUS_TRANSITION',`Cannot move ${order.status} -> ${nextStatus}`);
  if(order.status==='DietVerified'){
    if(order.orderType==='pickup' && nextStatus!=='Ready')
      throw httpError(400,'INVALID_STATUS_TRANSITION','Pickup orders go DietVerified -> Ready');
    if(order.orderType==='delivery' && nextStatus!=='OutForDelivery')
      throw httpError(400,'INVALID_STATUS_TRANSITION','Delivery orders go DietVerified -> OutForDelivery');
  }
  if(nextStatus==='Rejected'){
    await retryOnConflict(()=>runInTransaction(async(session)=>{
      for(const item of order.items) await MenuItem.atomicRestoreStock(item.menuItemId,item.quantity,session);
      const refunded=await User.atomicTopUpWallet(order.userId,order.totalAmount,session);
      if(refunded) await WalletTransaction.recordTransaction({
        userId:order.userId,type:'refund',amount:order.totalAmount,balanceAfter:refunded.walletBalance,
        paymentChannel:'wallet_refund',referenceOrderId:order._id,processedBy:user._id,
        remarks:`Refund order ${order.ticketNumber}`
      },session);
      order.status='Rejected'; order.requiresDoctorApproval=false;
      await order.save(session?{session}:{});
    }));
  }else{
    order.status=nextStatus;
    if(nextStatus==='DietVerified') order.dietVerifiedByKitchen=user._id;
    if(nextStatus==='Completed') order.completedAt=new Date();
    if(nextStatus==='OutForDelivery'){
      const patient=await User.findById(order.userId);
      order.handoverCode=crypto.createHmac('sha256',process.env.BLIND_INDEX_KEY||'medibite-dev-blind-index-key')
        .update(`${order._id}:${order.userId}:${patient?.bedLabel||order.bedLabel||''}`).digest('hex').slice(0,6).toUpperCase();
    }
    await order.save();
  }
  broadcastOrder(order);
  return order;
}
export async function listKitchenQueue(){
  const clinicalOrders=await Order.find({status:trusted({$in:['Queued','Preparing','DietVerified','Ready','OutForDelivery']})}).lean();
  let customerOrders=[];
  try{ customerOrders=(await CustomerOrder.find({status:trusted({$in:['Queued','Preparing','Ready']})}).lean())
    .map(o=>({...o,userId:o.customerId,initialPriorityScore:(o.roleUrgencyWeight||50)+(o.maxPrepTimeMins||10),orderSource:'customer_db'})); }catch{}
  const orders=[...clinicalOrders,...customerOrders];
  const now=Date.now();
  const {activeQueue,wardDeliveryGroups}=buildKdsBoardState(orders,now);
  const decorate=(o)=>({...o,priorityScore:calculatePriorityScore(o,now),waitMinutes:Number(Math.max(0,(now-new Date(o.createdAt).getTime())/60000).toFixed(1))});
  const ready=orders.filter(o=>['Ready','OutForDelivery'].includes(o.status));
  const groups={};
  for(const [ward,list] of Object.entries(wardDeliveryGroups)){
    groups[ward]=list.map(decorate);
    for(const o of list){ const key=`${ward} — ${o.bedLabel||'Bed'}`; groups[key]=groups[key]||[]; }
  }
  return {queue:[...activeQueue.map(decorate),...ready.map(decorate)],wardDeliveryGroups:groups};
}

export async function confirmHandover(user,orderId,code){
  const order=await getOrder(user,orderId);
  if(order.status!=='OutForDelivery') throw httpError(400,'INVALID_STATUS_TRANSITION','Order is not OutForDelivery');
  if(String(code).toUpperCase()!==order.handoverCode) throw httpError(403,'FORBIDDEN','Invalid handover code');
  order.status='Delivered'; order.handoverConfirmedAt=new Date(); await order.save();
  broadcastOrder(order); return order;
}
export async function clearTray(user,orderId,consumptionPercent){
  const order=await getOrder(user,orderId);
  if(!['Delivered','Completed'].includes(order.status)) throw httpError(400,'INVALID_STATUS_TRANSITION','Tray can be cleared after delivery');
  order.consumptionPercent=consumptionPercent; order.status='TrayCleared';
  const patient=await User.findById(order.userId).select('+dietProfile.medicationsEncrypted');
  const onInsulin=patientMedications(patient||{}).some(m=>String(m).toLowerCase().includes('insulin'));
  order.lowIntakeAlert=Boolean(onInsulin && consumptionPercent<50);
  await order.save();
  if(order.lowIntakeAlert && patient?.assignedDoctorId)
    emitTo(`room:user:${patient.assignedDoctorId}`,'intake:low',{orderId:String(order._id),patientName:patient.name,consumptionPercent});
  broadcastOrder(order); return order;
}
