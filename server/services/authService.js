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
export async function signup(data,res){
  if(data.role==='patient'){
    const doctor=await User.findById(data.assignedDoctorId);
    if(!doctor || doctor.role!=='doctor' || !doctor.isActive) throw httpError(400,'VALIDATION_ERROR','Assigned doctor not found');
    if(await User.findByLoginIdentifier(data.admissionId)) throw httpError(409,'CONFLICT','Admission ID already registered');
    const user=new User({name:data.fullName,role:'patient',loginIdentifier:data.admissionId,admissionId:data.admissionId,
      password:data.pin,wardNode:data.wardNode,bedLabel:'Bed '+data.bedNumber,assignedDoctorId:doctor._id,walletBalance:0});
    await user.save();
    const {accessToken}=await issueTokens(user,res);
    return {user:user.toJSON(),accessToken};
  }
  if(data.role!=='visitor') throw httpError(403,'FORBIDDEN','Staff accounts are created by Admin only');
  if(await User.findByLoginIdentifier(data.email)) throw httpError(409,'CONFLICT','Email already registered');
  const user=new User({name:data.fullName,role:'visitor',loginIdentifier:data.email,email:data.email,password:data.password,walletBalance:0});
  await user.save();
  const {accessToken}=await issueTokens(user,res);
  return {user:user.toJSON(),accessToken};
}
export async function createStaff(data){
  if(await User.findByLoginIdentifier(data.staffId)) throw httpError(409,'CONFLICT','Staff ID already registered');
  const user=new User({name:data.fullName,role:data.role,loginIdentifier:data.staffId,staffId:data.staffId,email:data.email,specialization:data.specialization,password:data.password,walletBalance:0});
  await user.save(); return user.toJSON();
}
export async function changePassword(user,currentPassword,newPassword){
  const fresh=await User.findById(user._id).select('+password');
  if(!fresh || !(await fresh.matchPassword(currentPassword))) throw httpError(401,'UNAUTHORIZED','Current password incorrect');
  fresh.password=newPassword; await fresh.save(); return {success:true};
}
