import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Customer from '../models/customer/Customer.js';
import { isTokenRevoked } from '../utils/tokenDenylist.js';
export async function requireAuth(req,res,next){
  try{
    const header=req.headers.authorization||'';
    const token=header.startsWith('Bearer ')?header.slice(7):null;
    if(!token) return res.status(401).json({error:'Authentication required',code:'UNAUTHORIZED'});
    const payload=jwt.verify(token,env.jwtAccessSecret);
    if(isTokenRevoked(payload.jti)) return res.status(401).json({error:'Token revoked',code:'UNAUTHORIZED'});
    let user;
    if(payload.dbScope==='customer'){
      user=await Customer.findById(payload.sub).select('+fullNameEncrypted +emailEncrypted +banReasonEncrypted');
      if(user){ const j=user.toJSON(); user.name=j.name; user.loginIdentifier=j.email; user.dbScope='customer'; }
    } else {
      user=await User.findById(payload.sub);
      if(user) user.dbScope='clinical';
    }
    if(!user || !user.isActive) return res.status(401).json({error:'User not found or inactive',code:'UNAUTHORIZED'});
    if(user.isBanned) return res.status(403).json({error:'Your account has been suspended by an administrator.',code:'ACCOUNT_BANNED'});
    req.user=user; req.auth=payload; next();
  }catch{ return res.status(401).json({error:'Invalid or expired token',code:'UNAUTHORIZED'}); }
}
