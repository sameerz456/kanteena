import * as authService from '../services/authService.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const createStaff=wrap(async(req,res)=>res.status(201).json({user:await authService.createStaff(req.body)}));
