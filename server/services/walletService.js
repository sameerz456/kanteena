import User from '../models/User.js';
import WalletTransaction from '../models/WalletTransaction.js';
import Order from '../models/Order.js';
import { retryOnConflict } from '../utils/retryOnConflict.js';
import { runInTransaction } from '../utils/dbTransaction.js';
import { httpError } from '../constants/errorCodes.js';
import { emitTo } from '../sockets/kdsSocket.js';

export async function topUp({userId,amount,remarks,processedBy,paymentChannel='counter_cash'}){
  const result=await retryOnConflict(()=>runInTransaction(async(session)=>{
    const updated=await User.atomicTopUpWallet(userId,amount,session);
    if(!updated) throw httpError(404,'NOT_FOUND','User not found or inactive');
    const tx=await WalletTransaction.recordTransaction({
      userId,type:'topup',amount,balanceAfter:updated.walletBalance,paymentChannel,
      processedBy:processedBy||null,remarks:remarks||'Wallet top-up'
    },session);
    return {user:updated,transaction:tx};
  }));
  emitTo(`room:user:${userId}`,'wallet:update',{newBalance:result.user.walletBalance,transaction:result.transaction});
  return result;
}
export async function sandboxCheckout({user,amount,channel,sandboxTxnId}){
  return topUp({userId:user._id,amount,remarks:`Sandbox ${channel} ${sandboxTxnId}`,processedBy:user._id,paymentChannel:channel});
}
export async function ownTransactions(userId){
  return WalletTransaction.find({userId}).sort({createdAt:-1}).lean();
}
export async function statement(user){
  const [transactions,orders]=await Promise.all([
    ownTransactions(user._id),
    Order.find({userId:user._id}).sort({createdAt:-1}).lean()
  ]);
  const totalSpent=orders.filter(o=>o.status!=='Rejected').reduce((s,o)=>s+o.totalAmount,0);
  const totalTopup=transactions.filter(t=>t.type==='topup').reduce((s,t)=>s+t.amount,0);
  return {patient:user.toJSON(),walletBalance:user.walletBalance,totalSpent,totalTopup,orders,transactions,generatedAt:new Date()};
}
export async function audit(userId){
  const user=await User.findById(userId);
  if(!user) throw httpError(404,'NOT_FOUND','User not found');
  const result=await WalletTransaction.verifyUserChain(userId);
  return {user:user.toJSON(),valid:result.valid,count:result.transactions.length,failedAt:result.failedAt||null,reason:result.reason||null,transactions:result.transactions};
}
