import * as orderService from '../services/orderService.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const createOrder=wrap(async(req,res)=>{
  const {order,existing}=await orderService.placeOrder({user:req.user,...req.body});
  res.status(existing?200:201).json({order});
});
export const listOrders=wrap(async(req,res)=>res.json({orders:await orderService.listOrders(req.user)}));
export const getOrder=wrap(async(req,res)=>res.json({order:await orderService.getOrder(req.user,req.params.id)}));
export const updateStatus=wrap(async(req,res)=>res.json({order:await orderService.updateOrderStatus({user:req.user,orderId:req.params.id,nextStatus:req.body.nextStatus})}));

export const confirmHandover=wrap(async(req,res)=>res.json({order:await orderService.confirmHandover(req.user,req.params.id,req.body.code)}));
export const clearTray=wrap(async(req,res)=>res.json({order:await orderService.clearTray(req.user,req.params.id,req.body.consumptionPercent)}));
