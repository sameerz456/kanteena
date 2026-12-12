import mongoose, { trusted } from 'mongoose';
import bcrypt from 'bcryptjs';
import { hmacHash, encrypt, decrypt } from '../utils/encryption.js';

const dietProfileSchema=new mongoose.Schema({
  dietType:{type:String,enum:['Regular','Diabetic / Low-Sugar','Low-Sodium / Cardiac','Liquid / Soft Post-Op','High-Protein'],default:'Regular'},
  restrictions:{type:[String],default:[]},
  forbiddenAllergens:{type:[String],default:[]},
  allowedTextures:{type:[{type:String,enum:['liquid','soft','regular']}],default:['liquid','soft','regular']},
  maxSugar:{type:Number,min:0,default:9999},
  maxSodium:{type:Number,min:0,default:99999},
  maxCalories:{type:Number,min:0,default:99999},
  targetVector:{
    calories:{type:Number,min:0,default:400}, protein:{type:Number,min:0,default:25},
    sugar:{type:Number,min:0,default:10}, sodium:{type:Number,min:0,default:500}
  },
  clinicalNotesEncrypted:{type:String,select:false},
  medicationsEncrypted:{type:[String],default:[],select:false},
  isNPO:{type:Boolean,default:false},
  npoReasonEncrypted:{type:String,select:false},
  diagnosisEncrypted:{type:String,select:false},
  allergiesEncrypted:{type:[String],default:[],select:false},
  whatToEatNotesEncrypted:{type:String,select:false},
  recommendedMenuIds:{type:[mongoose.Schema.Types.ObjectId],default:[]}
},{_id:false});

const userSchema=new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  role:{type:String,enum:['doctor','patient','kitchen','admin','visitor'],required:true,index:true},
  loginIdentifier:{type:String,required:true,unique:true,trim:true,index:true},
  email:{type:String,trim:true,lowercase:true},
  staffId:{type:String,trim:true},
  admissionId:{type:String,trim:true},
  emailHash:{type:String,index:true,select:false},
  staffIdHash:{type:String,index:true,select:false},
  admissionIdHash:{type:String,index:true,select:false},
  password:{type:String,required:true,select:false},
  walletBalance:{type:Number,min:0,default:0},
  isActive:{type:Boolean,default:true},
  wardNode:{type:String,default:'COUNTER_PICKUP'},
  bedLabel:{type:String},
  isMedicationScheduledMeal:{type:Boolean,default:false},
  assignedDoctorId:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null,index:true},
  registeredByDoctorId:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null,index:true},
  isBanned:{type:Boolean,default:false,index:true},
  banReasonEncrypted:{type:String,select:false},
  bannedAt:{type:Date,default:null},
  specialization:{type:String,trim:true},
  avatarEncrypted:{type:String,select:false},
  avatarMime:{type:String,select:false},
  dietProfile:{type:dietProfileSchema,default:null},
  failedLoginAttempts:{type:Number,default:0,select:false},
  lockUntil:{type:Date,default:null,select:false},
  refreshTokenHash:{type:String,default:null,select:false},
  resetTokenHash:{type:String,default:null,select:false},
  resetTokenExpires:{type:Date,default:null,select:false},
  resetAttempts:{type:Number,default:0,select:false},
  recoveryPin:{type:String,select:false},
  recoveryPinHash:{type:String,select:false},
  recoveryPinLookupHash:{type:String,select:false}
},{timestamps:true,strict:'throw'});

userSchema.pre('validate',function(next){
  if(this.email) this.emailHash=hmacHash(this.email);
  if(this.staffId) this.staffIdHash=hmacHash(this.staffId);
  if(this.admissionId) this.admissionIdHash=hmacHash(this.admissionId);
  if(this.dietProfile?.clinicalNotes){
    this.dietProfile.clinicalNotesEncrypted=encrypt(this.dietProfile.clinicalNotes);
    delete this.dietProfile.clinicalNotes;
  }
  next();
});
userSchema.pre('save',async function(next){
  if(this.recoveryPin && this.isModified('recoveryPin')){
    if(!/^\d{4,6}$/.test(this.recoveryPin)) return next(new Error('Recovery PIN must be 4 to 6 digits'));
    if(this.password && !this.password.startsWith('$2') && this.recoveryPin===this.password)
      return next(new Error('Recovery PIN cannot equal your password'));
    this.recoveryPinLookupHash=hmacHash('recovery:'+this.recoveryPin);
    this.recoveryPinHash=await bcrypt.hash(this.recoveryPin,12);
    this.recoveryPin=undefined;
  }
  if(this.isModified('password') && !this.password.startsWith('$2')){
    this.password=await bcrypt.hash(this.password,12);
    this.resetTokenHash=null; this.resetTokenExpires=null; this.resetAttempts=0; this.failedLoginAttempts=0; this.lockUntil=null;
  }
  next();
});
userSchema.methods.matchPassword=function(plain){ return bcrypt.compare(String(plain),this.password); };
userSchema.methods.compareRecoveryPin=function(candidate){
  if(!this.recoveryPinHash) return Promise.resolve(false);
  return bcrypt.compare(String(candidate),this.recoveryPinHash);
};
userSchema.methods.recordFailedLogin=async function(){
  this.failedLoginAttempts=(this.failedLoginAttempts||0)+1;
  if(this.failedLoginAttempts>=5) this.lockUntil=new Date(Date.now()+15*60*1000);
  await this.save();
};
userSchema.methods.resetLoginAttempts=async function(){
  this.failedLoginAttempts=0; this.lockUntil=null; await this.save();
};
userSchema.statics.findByLoginIdentifier=function(identifier){
  const id=String(identifier||'').trim();
  return this.findOne(trusted({$or:[{loginIdentifier:id},{staffId:id},{admissionId:id},{email:id.toLowerCase()}]}))
    .select('+password +failedLoginAttempts +lockUntil +refreshTokenHash');
};
userSchema.statics.isUserLocked=async function(identifierOrUser){
  const user=typeof identifierOrUser==='object' && identifierOrUser!==null && identifierOrUser.lockUntil!==undefined
    ? identifierOrUser : await this.findByLoginIdentifier(identifierOrUser);
  return Boolean(user?.lockUntil && user.lockUntil.getTime()>Date.now());
};
userSchema.statics.atomicDebitWallet=function(id,amount,session=null){
  const q=this.findOneAndUpdate({_id:id,isActive:true,walletBalance:trusted({$gte:amount})},{$inc:{walletBalance:-amount}},{new:true}).setOptions({sanitizeFilter:false});
  if(session) q.session(session);
  return q;
};
userSchema.statics.atomicTopUpWallet=function(id,amount,session=null){
  const q=this.findOneAndUpdate({_id:id,isActive:true},{$inc:{walletBalance:amount}},{new:true}).setOptions({sanitizeFilter:false});
  if(session) q.session(session);
  return q;
};
userSchema.set('toJSON',{transform(doc,ret){
  delete ret.password; delete ret.failedLoginAttempts; delete ret.lockUntil;
  delete ret.recoveryPin; delete ret.recoveryPinHash; delete ret.recoveryPinLookupHash;
  delete ret.refreshTokenHash; delete ret.resetTokenHash; delete ret.resetTokenExpires; delete ret.resetAttempts; delete ret.__v;
  for(const k of Object.keys(ret)) if(/Hash$/.test(k)) delete ret[k];
  if(ret.dietProfile){ delete ret.dietProfile.clinicalNotesEncrypted; delete ret.dietProfile.medicationsEncrypted; delete ret.dietProfile.npoReasonEncrypted; delete ret.dietProfile.diagnosisEncrypted; delete ret.dietProfile.allergiesEncrypted; delete ret.dietProfile.whatToEatNotesEncrypted; }
  delete ret.avatarEncrypted; delete ret.avatarMime; delete ret.banReasonEncrypted;
  return ret;
}});
export const User=mongoose.models.User||mongoose.model('User',userSchema);
export default User;
