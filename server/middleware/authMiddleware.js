import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { isTokenRevoked } from '../utils/tokenDenylist.js';
export async function requireAuth(req,res,next){
  try{
    const header=req.headers.authorization||'';
    const token=header.startsWith('Bearer ')?header.slice(7):null;
    if(!token) return res.status(401).json({error:'Authentication required',code:'UNAUTHORIZED'});
    const payload=jwt.verify(token,env.jwtAccessSecret);
    if(isTokenRevoked(payload.jti)) return res.status(401).json({error:'Token revoked',code:'UNAUTHORIZED'});
    const user=await User.findById(payload.sub);
    if(!user || !user.isActive) return res.status(401).json({error:'User not found or inactive',code:'UNAUTHORIZED'});
    req.user=user; req.auth=payload; next();
  }catch{ return res.status(401).json({error:'Invalid or expired token',code:'UNAUTHORIZED'}); }
}
