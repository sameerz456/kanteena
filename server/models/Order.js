import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../constants/orderStatus.js';
const orderItemSchema=new mongoose.Schema({
  menuItemId:{type:mongoose.Schema.Types.ObjectId,ref:'MenuItem',required:true},
  name:String, quantity:{type:Number,min:1,required:true}, unitPrice:Number, prepTimeMins:Number,
  isRestrictedOverride:{type:Boolean,default:false},
  overrideViolations:{type:[String],default:[]},
  overrideApprovedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
  overrideReason:{type:String}
},{_id:false});
const orderSchema=new mongoose.Schema({
  ticketNumber:{type:String,required:true,unique:true,index:true},
  idempotencyKey:{type:String,unique:true,sparse:true,index:true},
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  customerRole:{type:String,enum:['doctor','patient','kitchen','admin','visitor'],required:true},
  orderType:{type:String,enum:['pickup','delivery'],required:true},
  destinationNode:{type:String,required:true},
  bedLabel:{type:String},
  items:{type:[orderItemSchema],required:true},
  totalAmount:{type:Number,min:0,required:true},
  roleUrgencyWeight:{type:Number,required:true},
  maxPrepTimeMins:{type:Number,required:true},
  initialPriorityScore:{type:Number,required:true},
  dietWarningBadge:{type:String,default:'STANDARD DIET'},
  status:{type:String,enum:ORDER_STATUSES,default:'Queued',index:true},
  requiresDoctorApproval:{type:Boolean,default:false},
  doctorApprovalBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
  dietVerifiedByKitchen:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
  completedAt:{type:Date,default:null},
  handoverCode:{type:String,default:null},
  handoverConfirmedAt:{type:Date,default:null},
  consumptionPercent:{type:Number,enum:[0,25,50,75,100],default:null},
  lowIntakeAlert:{type:Boolean,default:false}
},{timestamps:true,strict:'throw'});
let counter=Math.floor(Math.random()*900);
orderSchema.statics.generateTicketNumber=function(){
  counter=(counter+1)%10000;
  return `MB-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${String(counter).padStart(4,'0')}-${Math.floor(Math.random()*90+10)}`;
};
orderSchema.set('toJSON',{transform(doc,ret){ delete ret.idempotencyKey; delete ret.__v; return ret; }});
export const Order=mongoose.models.Order||mongoose.model('Order',orderSchema);
export default Order;
