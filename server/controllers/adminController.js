import * as authService from '../services/authService.js';
import User from '../models/User.js';
import Customer from '../models/customer/Customer.js';
import Order from '../models/Order.js';
import CustomerOrder from '../models/customer/CustomerOrder.js';
import { encrypt, decrypt } from '../utils/encryption.js';
import { httpError } from '../constants/errorCodes.js';
import { trusted } from 'mongoose';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const createStaff=wrap(async(req,res)=>res.status(201).json({user:await authService.createStaff(req.body)}));
export const resetUserPassword=wrap(async(req,res)=>res.json(await authService.adminResetPassword(req.params.id,req.body.newPassword)));
export const listAccounts=wrap(async(req,res)=>{
  const [users,customers]=await Promise.all([
    User.find({}).select('+banReasonEncrypted').lean(),
    Customer.find({}).select('+fullNameEncrypted +emailEncrypted +banReasonEncrypted'),
  ]);
  const clinical=users.map(u=>({_id:u._id,dbScope:'clinical',role:u.role,fullName:u.name,identifier:u.loginIdentifier,specialization:u.specialization||null,wardNode:u.wardNode,bedNumber:u.bedLabel||null,walletBalance:u.walletBalance,isBanned:Boolean(u.isBanned),banReason:decrypt(u.banReasonEncrypted)||null,createdAt:u.createdAt}));
  const cust=customers.map(c=>{const j=c.toJSON();return {_id:c._id,dbScope:'customer',role:'customer',fullName:j.name,identifier:j.email,specialization:null,wardNode:null,bedNumber:null,walletBalance:c.walletBalance,isBanned:Boolean(c.isBanned),banReason:j.banReason,createdAt:c.createdAt};});
  res.json({accounts:[...clinical,...cust]});
});
export const banAccount=wrap(async(req,res)=>{
  const {dbScope,id}=req.params;
  if(String(id)===String(req.user._id)) throw httpError(403,'FORBIDDEN','Admin cannot ban their own account');
  const doc=dbScope==='customer'
    ? await Customer.findById(id).select('+banReasonEncrypted')
    : await User.findById(id).select('+banReasonEncrypted');
  if(!doc) throw httpError(404,'NOT_FOUND','Account not found');
  doc.isBanned=req.body.isBanned;
  doc.banReasonEncrypted=req.body.isBanned&&req.body.banReason?encrypt(req.body.banReason):undefined;
  doc.bannedAt=req.body.isBanned?new Date():null;
  await doc.save();
  res.json({success:true,isBanned:doc.isBanned});
});
export const deleteAccount=wrap(async(req,res)=>{
  const {dbScope,id}=req.params;
  if(String(id)===String(req.user._id)) throw httpError(403,'FORBIDDEN','Admin cannot delete their own account');
  const active=dbScope==='customer'
    ? await CustomerOrder.countDocuments({customerId:id,status:trusted({$in:['Queued','Preparing','OutForDelivery']})})
    : await Order.countDocuments({userId:id,status:trusted({$in:['Queued','Preparing','OutForDelivery']})});
  if(active) throw httpError(409,'CONFLICT','Account has active kitchen orders');
  if(dbScope==='customer') await Customer.deleteOne({_id:id}); else await User.deleteOne({_id:id});
  console.log('Account removed by admin',String(req.user._id),dbScope,String(id));
  res.json({success:true});
});
