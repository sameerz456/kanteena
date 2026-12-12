import * as orderService from '../services/orderService.js';
import * as routingService from '../services/routingService.js';
import User from '../models/User.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const queue=wrap(async(req,res)=>res.json({queue:await orderService.listKitchenQueue()}));
export const route=wrap(async(req,res)=>res.json(await routingService.deliveryRoute(req.query.blocked)));
export const adminUsers=wrap(async(req,res)=>res.json({users:await User.find({}).sort({role:1,name:1})}));
