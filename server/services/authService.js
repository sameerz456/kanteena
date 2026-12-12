import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { httpError } from '../constants/errorCodes.js';
import { hmacHash } from '../utils/encryption.js';
import { revokeToken } from '../utils/tokenDenylist.js';

export function signAccessToken(user){
  return jwt.sign({sub:String(user._id),role:user.role,identifier:user.loginIdentifier,jti:crypto.randomUUID()},env.jwtAccessSecret,{expiresIn:'15m'});
}
export function signRefreshToken(user){
  return jwt.sign({sub:String(user._id),role:user.role},env.jwtRefreshSecret,{expiresIn:'7d'});
}
export async function issueTokens(user,res){
  const accessToken=signAccessToken(user);
  const refreshToken=signRefreshToken(user);
  user.refreshTokenHash=hmacHash(refreshToken);
  await user.save();
  if(res) res.cookie('refreshToken',refreshToken,{httpOnly:true,sameSite:'strict',secure:env.nodeEnv==='production',maxAge:7*24*60*60*1000,path:'/api/auth'});
  return {accessToken,refreshToken};
}
export async function login(identifier,password,res){
  const id=String(identifier||'').trim();
  if(!id) throw httpError(400,'VALIDATION_ERROR','Identifier is required');
  const user=await User.findByLoginIdentifier(id);
  if(!user || !user.isActive) throw httpError(401,'UNAUTHORIZED','Invalid credentials');
  if(await User.isUserLocked(user)) throw httpError(423,'ACCOUNT_LOCKED','Account locked. Try again later.');
  const ok=await user.matchPassword(password);
  if(!ok){ await user.recordFailedLogin(); throw httpError(401,'UNAUTHORIZED','Invalid credentials'); }
  await user.resetLoginAttempts();
  const {accessToken}=await issueTokens(user,res);
  return {user:user.toJSON(),accessToken};
}
export async function refresh(refreshToken,res){
  if(!refreshToken) throw httpError(401,'UNAUTHORIZED','Refresh token missing');
  let payload;
  try{ payload=jwt.verify(refreshToken,env.jwtRefreshSecret); }
  catch{ throw httpError(401,'UNAUTHORIZED','Invalid refresh token'); }
  const user=await User.findById(payload.sub).select('+refreshTokenHash');
  if(!user || !user.isActive || user.refreshTokenHash!==hmacHash(refreshToken))
    throw httpError(401,'UNAUTHORIZED','Refresh token revoked');
  const {accessToken}=await issueTokens(user,res);
  return {accessToken,user:user.toJSON()};
}
export async function logout(user,res,authPayload){
  if(authPayload?.jti) revokeToken(authPayload.jti,authPayload.exp);
  const fresh=await User.findById(user._id).select('+refreshTokenHash');
  if(fresh){ fresh.refreshTokenHash=null; await fresh.save(); }
  if(res) res.clearCookie('refreshToken',{httpOnly:true,sameSite:'strict',secure:env.nodeEnv==='production',path:'/api/auth'});
  return {success:true};
}
export async function listDoctors(){
  const doctors=await User.find({role:'doctor',isActive:true}).sort({name:1}).lean();
  return doctors.map(d=>({_id:d._id,fullName:d.name,specialization:d.specialization||'General'}));
}
async function saveOrPinConflict(user){
  try{ await user.save(); }
  catch(e){ if(e.code===11000) throw httpError(409,'CONFLICT','This Recovery PIN is already in use. Please choose a different 6-digit Recovery PIN.'); throw e; }
}
export async function signup(data,res){
  if(data.role==='patient'){
    const doctor=await User.findById(data.assignedDoctorId);
    if(!doctor || doctor.role!=='doctor' || !doctor.isActive) throw httpError(400,'VALIDATION_ERROR','Assigned doctor not found');
    if(await User.findByLoginIdentifier(data.admissionId)) throw httpError(409,'CONFLICT','Admission ID already registered');
    const user=new User({name:data.fullName,role:'patient',loginIdentifier:data.admissionId,admissionId:data.admissionId,
      password:data.pin,recoveryPin:data.recoveryPin,wardNode:data.wardNode,bedLabel:'Bed '+data.bedNumber,assignedDoctorId:doctor._id,walletBalance:0});
    await saveOrPinConflict(user);
    const {accessToken}=await issueTokens(user,res);
    return {user:user.toJSON(),accessToken};
  }
  if(data.role!=='visitor') throw httpError(403,'FORBIDDEN','Staff accounts are created by Admin only');
  if(await User.findByLoginIdentifier(data.email)) throw httpError(409,'CONFLICT','Email already registered');
  const user=new User({name:data.fullName,role:'visitor',loginIdentifier:data.email,email:data.email,password:data.password,recoveryPin:data.recoveryPin,walletBalance:0});
  await saveOrPinConflict(user);
  const {accessToken}=await issueTokens(user,res);
  return {user:user.toJSON(),accessToken};
}
export async function createStaff(data){
  if(await User.findByLoginIdentifier(data.staffId)) throw httpError(409,'CONFLICT','Staff ID already registered');
  const user=new User({name:data.fullName,role:data.role,loginIdentifier:data.staffId,staffId:data.staffId,email:data.email,specialization:data.specialization,password:data.password,recoveryPin:data.recoveryPin,walletBalance:0});
  await saveOrPinConflict(user); return user.toJSON();
}
const sha256=(v)=>crypto.createHash('sha256').update(String(v)).digest('hex');
async function findByBlindIndex(identifier){
  const id=String(identifier||'').trim();
  const hash=hmacHash(id);
  const { trusted }=await import('mongoose');
  return User.findOne(trusted({$or:[{emailHash:hash},{staffIdHash:hash},{admissionIdHash:hash},{loginIdentifier:id}]}))
    .select('+password +resetTokenHash +resetTokenExpires +resetAttempts +failedLoginAttempts +lockUntil +recoveryPinHash +recoveryPinLookupHash +refreshTokenHash');
}
export async function changePassword(user,currentPassword,newPassword,res,authPayload){
  const fresh=await User.findById(user._id).select('+password');
  if(!fresh || !(await fresh.matchPassword(currentPassword))) throw httpError(401,'UNAUTHORIZED','Current password incorrect');
  if(authPayload?.jti) revokeToken(authPayload.jti,authPayload.exp);
  fresh.password=newPassword; await fresh.save();
  const {accessToken}=await issueTokens(fresh,res);
  return {success:true,accessToken,user:fresh.toJSON()};
}
export async function forgotPassword(identifier){
  const message='If an account matches that identifier, a 6-digit recovery code has been sent.';
  const user=await findByBlindIndex(identifier);
  if(user && user.isActive){
    const code=String(crypto.randomInt(100000,1000000));
    user.resetTokenHash=sha256(code);
    user.resetTokenExpires=new Date(Date.now()+15*60*1000);
    user.resetAttempts=0;
    await user.save();
    if(process.env.SMTP_USER && process.env.SMTP_PASS && user.email){
      try{
        const nodemailer=(await import('nodemailer')).default;
        const transport=nodemailer.createTransport({host:process.env.SMTP_HOST||'smtp.gmail.com',port:Number(process.env.SMTP_PORT||587),secure:false,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
        await transport.sendMail({from:process.env.SMTP_USER,to:user.email,subject:'MediBite KDS password recovery code',text:`Your 6-digit recovery code is ${code}. It expires in 15 minutes.`});
      }catch(e){ console.error('Password reset email failed'); }
    } else if(process.env.NODE_ENV!=='production'){
      console.log(`[DEV PASSWORD RESET] Identifier: ${identifier} | Code: ${code}`);
    }
  }
  return {message};
}
export async function resetPassword(identifier,resetCode,newPassword){
  const user=await findByBlindIndex(identifier);
  if(!user || !user.resetTokenHash || !user.resetTokenExpires || user.resetTokenExpires.getTime()<=Date.now())
    throw httpError(400,'VALIDATION_ERROR','Invalid or expired recovery code');
  user.resetAttempts=(user.resetAttempts||0)+1;
  if(user.resetAttempts>5){
    user.resetTokenHash=null; user.resetTokenExpires=null; await user.save();
    throw httpError(429,'RATE_LIMITED','Too many reset attempts. Request a new code.');
  }
  const expected=Buffer.from(user.resetTokenHash,'hex');
  const actual=Buffer.from(sha256(resetCode),'hex');
  if(expected.length!==actual.length || !crypto.timingSafeEqual(expected,actual)){
    await user.save();
    throw httpError(400,'VALIDATION_ERROR','Invalid or expired recovery code');
  }
  user.password=newPassword;
  await user.save();
  return {message:'Password reset successful. Please sign in with your new password.'};
}
export async function adminResetPassword(userId,newPassword){
  const user=await User.findById(userId).select('+password');
  if(!user) throw httpError(404,'NOT_FOUND','User not found');
  user.password=newPassword; await user.save();
  return {success:true,user:user.toJSON()};
}
export async function loginWithPin(identifier,recoveryPin,res){
  const user=await findByBlindIndex(identifier);
  if(!user || !user.isActive) throw httpError(401,'UNAUTHORIZED','Invalid credentials');
  if(await User.isUserLocked(user)) throw httpError(423,'ACCOUNT_LOCKED','Account locked. Try again later.');
  if(!(await user.compareRecoveryPin(recoveryPin))){ await user.recordFailedLogin(); throw httpError(401,'UNAUTHORIZED','Invalid credentials'); }
  await user.resetLoginAttempts();
  const {accessToken}=await issueTokens(user,res);
  return {user:user.toJSON(),accessToken};
}
export async function recoverPassword({identifier,currentRecoveryPin,newPassword,newRecoveryPin}){
  const user=await findByBlindIndex(identifier);
  if(!user || !user.isActive) throw httpError(401,'UNAUTHORIZED','Invalid credentials');
  if(await User.isUserLocked(user)) throw httpError(423,'ACCOUNT_LOCKED','Account locked. Try again later.');
  if(!(await user.compareRecoveryPin(currentRecoveryPin))){ await user.recordFailedLogin(); throw httpError(401,'UNAUTHORIZED','Invalid Recovery PIN'); }
  if(newRecoveryPin===currentRecoveryPin) throw httpError(400,'VALIDATION_ERROR','New Recovery PIN must be different from current Recovery PIN');
  if(newRecoveryPin===newPassword) throw httpError(400,'VALIDATION_ERROR','Recovery PIN cannot equal your password');
  const clash=await User.findOne({recoveryPinLookupHash:hmacHash('recovery:'+newRecoveryPin)}).select('_id');
  if(clash && String(clash._id)!==String(user._id))
    throw httpError(409,'CONFLICT','This Recovery PIN is already in use. Please choose a different 6-digit Recovery PIN.');
  user.password=newPassword; user.recoveryPin=newRecoveryPin;
  user.failedLoginAttempts=0; user.lockUntil=null;
  await saveOrPinConflict(user);
  return {message:'Password recovered successfully. Please sign in with your new password.'};
}
export async function changeRecoveryPin(user,currentPassword,newRecoveryPin){
  const fresh=await User.findById(user._id).select('+password +recoveryPinHash +recoveryPinLookupHash');
  if(!fresh || !(await fresh.matchPassword(currentPassword))) throw httpError(401,'UNAUTHORIZED','Current password incorrect');
  if(await fresh.compareRecoveryPin(newRecoveryPin)) throw httpError(400,'VALIDATION_ERROR','New Recovery PIN must be different from current Recovery PIN');
  if(newRecoveryPin===currentPassword) throw httpError(400,'VALIDATION_ERROR','Recovery PIN cannot equal your password');
  const clash=await User.findOne({recoveryPinLookupHash:hmacHash('recovery:'+newRecoveryPin)}).select('_id');
  if(clash && String(clash._id)!==String(fresh._id))
    throw httpError(409,'CONFLICT','This Recovery PIN is already in use. Please choose a different 6-digit Recovery PIN.');
  fresh.recoveryPin=newRecoveryPin;
  await saveOrPinConflict(fresh);
  return {success:true};
}
