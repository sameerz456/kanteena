import { trusted } from 'mongoose';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { httpError } from '../constants/errorCodes.js';
import { updateOrderStatus } from './orderService.js';
import { emitTo } from '../sockets/kdsSocket.js';
import { encrypt, decrypt, encryptArray, decryptArray } from '../utils/encryption.js';
import MenuItem from '../models/MenuItem.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { retryOnConflict } from '../utils/retryOnConflict.js';
import { runInTransaction } from '../utils/dbTransaction.js';
function presentPatient(p){ const j=p.toJSON?p.toJSON():p; if(j.dietProfile){ j.dietProfile.medications=decryptArray(p.dietProfile?.medicationsEncrypted||[]); j.dietProfile.npoReason=decrypt(p.dietProfile?.npoReasonEncrypted)||''; } return j; }

export async function listPatients(doctor){
  const patients=await User.find({role:'patient',registeredByDoctorId:doctor._id}).sort({name:1}).select('+dietProfile.medicationsEncrypted +dietProfile.npoReasonEncrypted'); return patients.map(presentPatient);
}
export async function assignDiet(doctor,patientId,diet){
  const patient=await User.findById(patientId).select('+dietProfile.medicationsEncrypted +dietProfile.npoReasonEncrypted');
  if(!patient || patient.role!=='patient') throw httpError(404,'NOT_FOUND','Patient not found');
  if(String(patient.registeredByDoctorId||patient.assignedDoctorId)!==String(doctor._id))
    throw httpError(403,'FORBIDDEN','Diet profile only editable by assigned doctor');
  const {medications=[],npoReason,clinicalNotes,...rest}=diet;
  patient.dietProfile={...rest,medicationsEncrypted:encryptArray(medications),npoReasonEncrypted:npoReason?encrypt(npoReason):undefined,clinicalNotes};
  await patient.save();
  if(rest.isNPO){
    const active=await Order.find({userId:patient._id,status:trusted({$in:['Queued','Preparing']})});
    for(const order of active){
      await retryOnConflict(()=>runInTransaction(async(session)=>{
        for(const item of order.items) await MenuItem.atomicRestoreStock(item.menuItemId,item.quantity,session);
        const refunded=await User.atomicTopUpWallet(patient._id,order.totalAmount,session);
        if(refunded) await WalletTransaction.recordTransaction({userId:patient._id,type:'refund',amount:order.totalAmount,balanceAfter:refunded.walletBalance,paymentChannel:'wallet_refund',referenceOrderId:order._id,processedBy:doctor._id,remarks:`NPO recall refund ${order.ticketNumber}`},session);
        order.status='Cancelled'; await order.save(session?{session}:{});
      }));
      emitTo('room:kitchen','npoRecall',{orderId:String(order._id),ticketNumber:order.ticketNumber,patientName:patient.name,bedLabel:patient.bedLabel,reason:'NPO freeze'});
      emitTo(`room:user:${patient._id}`,'npoRecall',{orderId:String(order._id),ticketNumber:order.ticketNumber,reason:'NPO freeze'});
    }
  }
  emitTo(`room:user:${patient._id}`,'order:status',{status:'DIET_UPDATED',order:null});
  return patient;
}
export async function listApprovals(doctor){
  const patients=await User.find({registeredByDoctorId:doctor._id}).select('_id').lean();
  return Order.find({status:'PendingApproval',userId:trusted({$in:patients.map(p=>p._id)})}).sort({createdAt:1});
}
export async function decideApproval(doctor,orderId,decision,reason){
  const order=await Order.findById(orderId);
  if(!order) throw httpError(404,'NOT_FOUND','Order not found');
  if(order.status!=='PendingApproval') throw httpError(400,'INVALID_STATUS_TRANSITION','Order is not pending approval');
  const patient=await User.findById(order.userId);
  if(!patient || String(patient.registeredByDoctorId||patient.assignedDoctorId)!==String(doctor._id))
    throw httpError(403,'FORBIDDEN','Not your patient');
  if(decision==='approve'){
    order.doctorApprovalBy=doctor._id; order.requiresDoctorApproval=false;
    order.items.forEach(i=>{i.overrideApprovedBy=doctor._id;i.overrideReason=reason||'Doctor approved';});
    order.status='Queued'; await order.save();
    emitTo('room:kitchen','kds:ticket-created',{order});
    emitTo(`room:user:${order.userId}`,'order:status',{orderId:String(order._id),status:order.status,order});
    emitTo('room:kitchen','kds:ticket-updated',{orderId:String(order._id),status:order.status,order});
    return order;
  }
  order.doctorApprovalBy=doctor._id;
  order.items.forEach(i=>{i.overrideReason=reason||'Doctor rejected';});
  await order.save();
  return updateOrderStatus({user:doctor,orderId,nextStatus:'Rejected'});
}
export async function intake(doctor,patientId){
  const patient=await User.findById(patientId);
  if(!patient || patient.role!=='patient') throw httpError(404,'NOT_FOUND','Patient not found');
  if(doctor.role==='doctor' && String(patient.registeredByDoctorId||patient.assignedDoctorId)!==String(doctor._id))
    throw httpError(403,'FORBIDDEN','Not your patient');
  const orders=await Order.find({userId:patientId,status:trusted({$nin:['Rejected']})}).sort({createdAt:-1}).lean();
  const totals={calories:0,protein:0,sugar:0,sodium:0,spent:0,orders:orders.length};
  // Nutrition totals need menu lookup
  const MenuItem=(await import('../models/MenuItem.js')).default;
  const menu=await MenuItem.find({}).lean();
  const map=new Map(menu.map(m=>[String(m._id),m]));
  for(const o of orders){
    totals.spent+=o.totalAmount;
    for(const i of o.items){
      const m=map.get(String(i.menuItemId));
      if(m) for(const k of ['calories','protein','sugar','sodium']) totals[k]+=(m.nutritionVector[k]||0)*i.quantity;
    }
  }
  const foodMap=new Map();
  for(const o of orders) for(const i of o.items){
    const m=map.get(String(i.menuItemId));
    const cur=foodMap.get(i.name)||{name:i.name,quantity:0,calories:0,protein:0,sugar:0,sodium:0,spent:0};
    cur.quantity+=i.quantity; cur.spent+=(i.unitPrice||0)*i.quantity;
    if(m) for(const k of ['calories','protein','sugar','sodium']) cur[k]+=(m.nutritionVector[k]||0)*i.quantity;
    foodMap.set(i.name,cur);
  }
  return {patient:presentPatient(patient),totals,orders,foodBreakdown:[...foodMap.values()],lowIntakeAlerts:orders.filter(o=>o.lowIntakeAlert)};
}
export async function createPatient(doctor,data){
  if(await User.findByLoginIdentifier(data.admissionId)) throw httpError(409,'CONFLICT','Admission ID already registered');
  const patient=new User({name:data.fullName,role:'patient',loginIdentifier:data.admissionId,admissionId:data.admissionId,
    password:data.password||data.pin,recoveryPin:data.recoveryPin,wardNode:data.wardNode,bedLabel:'Bed '+data.bedNumber,
    assignedDoctorId:doctor._id,registeredByDoctorId:doctor._id,walletBalance:0,
    dietProfile:{dietType:data.dietType||'Regular',restrictions:[...(data.restrictions||[]),...(data.blockedTags||[])],
      forbiddenAllergens:data.allergies||[],allowedTextures:data.allowedTextures||['liquid','soft','regular'],
      maxSugar:data.maxSugar??9999,maxSodium:data.maxSodium??99999,maxCalories:data.maxCalories??99999,
      targetVector:{calories:400,protein:25,sugar:10,sodium:500},isNPO:false,
      diagnosisEncrypted:data.diagnosis?encrypt(data.diagnosis):undefined,
      allergiesEncrypted:encryptArray(data.allergies||[]),
      whatToEatNotesEncrypted:data.whatToEatNotes?encrypt(data.whatToEatNotes):undefined,
      medicationsEncrypted:encryptArray(data.medications||[]),
      recommendedMenuIds:data.recommendedMenuIds||[]}});
  await patient.save();
  return patient;
}
export async function assertDoctorOwnsPatient(doctorId,patientId){
  const patient=await User.findById(patientId);
  if(!patient || patient.role!=='patient') throw httpError(404,'NOT_FOUND','Patient not found');
  if(String(patient.registeredByDoctorId||patient.assignedDoctorId)!==String(doctorId))
    throw httpError(403,'FORBIDDEN','Not your registered patient');
  return patient;
}
export async function deletePatient(doctor,patientId){
  const patient=await assertDoctorOwnsPatient(doctor._id,patientId);
  const active=await Order.countDocuments({userId:patient._id,status:trusted({$in:['Queued','Preparing','OutForDelivery']})});
  if(active) throw httpError(409,'CONFLICT','Patient has active kitchen orders');
  await User.deleteOne({_id:patient._id});
  console.log('Patient deleted by doctor',String(doctor._id),String(patient._id));
  return {success:true};
}
