import * as authService from '../services/authService.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const login=wrap(async(req,res)=>{ const r=await authService.login(req.body.identifier,req.body.password,res); res.json(r); });
export const refresh=wrap(async(req,res)=>{ const r=await authService.refresh(req.cookies?.refreshToken,res); res.json(r); });
export const logout=wrap(async(req,res)=>{ res.json(await authService.logout(req.user,res,req.auth)); });
export const doctors=wrap(async(req,res)=>res.json({doctors:await authService.listDoctors()}));
export const signup=wrap(async(req,res)=>{ const r=await authService.signup(req.body,res); res.status(201).json(r); });
export const changePassword=wrap(async(req,res)=>res.json(await authService.changePassword(req.user,req.body.currentPassword,req.body.newPassword)));
export const me=wrap(async(req,res)=>{ res.json({user:req.user.toJSON()}); });
