import * as orderService from '../services/orderService.js';
import User from '../models/User.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const queue=wrap(async(req,res)=>res.json(await orderService.listKitchenQueue()));
export const adminUsers=wrap(async(req,res)=>res.json({users:await User.find({}).sort({role:1,name:1})}));
