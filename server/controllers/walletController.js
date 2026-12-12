import * as walletService from '../services/walletService.js';
const wrap=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const topup=wrap(async(req,res)=>{
  const r=await walletService.topUp({...req.body,processedBy:req.user._id,paymentChannel:'counter_cash'});
  res.json({user:r.user,transaction:r.transaction,newBalance:r.user.walletBalance});
});
export const checkout=wrap(async(req,res)=>{
  const r=await walletService.sandboxCheckout({user:req.user,...req.body});
  res.json({user:r.user,transaction:r.transaction,newBalance:r.user.walletBalance});
});
export const transactions=wrap(async(req,res)=>res.json({transactions:await walletService.ownTransactions(req.user._id)}));
export const statement=wrap(async(req,res)=>res.json(await walletService.statement(req.user)));
export const audit=wrap(async(req,res)=>res.json(await walletService.audit(req.params.userId)));
