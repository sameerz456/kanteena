import { trusted } from 'mongoose';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { httpError } from '../constants/errorCodes.js';
import { updateOrderStatus } from './orderService.js';
import { emitTo } from '../sockets/kdsSocket.js';

export async function listPatients(doctor){
  return User.find({role:'patient',assignedDoctorId:doctor._id}).sort({name:1});
}
export async function assignDiet(doctor,patientId,diet){
  const patient=await User.findById(patientId);
  if(!patient || patient.role!=='patient') throw httpError(404,'NOT_FOUND','Patient not found');
  if(String(patient.assignedDoctorId)!==String(doctor._id))
    throw httpError(403,'FORBIDDEN','Diet profile only editable by assigned doctor');
  patient.dietProfile={...diet};
  await patient.save();
  emitTo(`room:user:${patient._id}`,'order:status',{status:'DIET_UPDATED',order:null});
  return patient;
}
export async function listApprovals(doctor){
  const patients=await User.find({assignedDoctorId:doctor._id}).select('_id').lean();
  return Order.find({status:'PendingApproval',userId:trusted({$in:patients.map(p=>p._id)})}).sort({createdAt:1});
}
export async function decideApproval(doctor,orderId,decision,reason){
  const order=await Order.findById(orderId);
  if(!order) throw httpError(404,'NOT_FOUND','Order not found');
  if(order.status!=='PendingApproval') throw httpError(400,'INVALID_STATUS_TRANSITION','Order is not pending approval');
  const patient=await User.findById(order.userId);
  if(!patient || String(patient.assignedDoctorId)!==String(doctor._id))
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
  if(doctor.role==='doctor' && String(patient.assignedDoctorId)!==String(doctor._id))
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
  return {patient:patient.toJSON(),totals,orders};
}
export async function createPatient(doctor,data){
  if(await User.findByLoginIdentifier(data.admissionId)) throw httpError(409,'CONFLICT','Admission ID already registered');
  const patient=new User({name:data.fullName,role:'patient',loginIdentifier:data.admissionId,admissionId:data.admissionId,
    password:data.pin,wardNode:data.wardNode,bedLabel:'Bed '+data.bedNumber,assignedDoctorId:doctor._id,walletBalance:0});
  await patient.save();
  return patient;
}
