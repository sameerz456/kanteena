import * as orderService from '../services/orderService.js';
import User from '../models/User.js';
import { httpError } from '../constants/errorCodes.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const createOrder=wrap(async(req,res)=>{
  const {order,existing}=await orderService.placeOrder({user:req.user,...req.body});
  res.status(existing?200:201).json({order});
});
export const listOrders=wrap(async(req,res)=>res.json({orders:await orderService.listOrders(req.user)}));
export const getOrder=wrap(async(req,res)=>res.json({order:await orderService.getOrder(req.user,req.params.id)}));
export const updateStatus=wrap(async(req,res)=>res.json({order:await orderService.updateOrderStatus({user:req.user,orderId:req.params.id,nextStatus:req.body.nextStatus})}));

export const confirmHandover=wrap(async(req,res)=>res.json({order:await orderService.confirmHandover(req.user,req.params.id,req.body.code)}));
export const clearTray=wrap(async(req,res)=>res.json({order:await orderService.clearTray(req.user,req.params.id,req.body.consumptionPercent)}));
export const doctorOrder=wrap(async(req,res)=>{
  const patient=await User.findById(req.body.patientId);
  if(!patient || patient.role!=='patient') throw httpError(404,'NOT_FOUND','Patient not found');
  if(String(patient.registeredByDoctorId||patient.assignedDoctorId)!==String(req.user._id))
    throw httpError(403,'FORBIDDEN','Not your registered patient');
  const {order,existing}=await orderService.placeOrder({user:patient,orderType:req.body.orderType||'delivery',
    destinationNode:req.body.destinationNode||patient.wardNode,items:req.body.items,idempotencyKey:req.body.idempotencyKey});
  res.status(existing?200:201).json({order});
});
