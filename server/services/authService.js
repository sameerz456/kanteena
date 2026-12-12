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
