import mongoose from 'mongoose';
import crypto from 'crypto';
export function computeTxHash({prevHash,userId,type,amount,balanceAfter,paymentChannel,referenceOrderId,remarks}){
  return crypto.createHash('sha256')
    .update([prevHash,String(userId),type,amount,balanceAfter,paymentChannel||'',referenceOrderId?String(referenceOrderId):'',remarks||''].join('|'))
    .digest('hex');
}
const walletTxSchema=new mongoose.Schema({
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  idempotencyKey:{type:String,unique:true,sparse:true},
  type:{type:String,enum:['topup','debit','refund'],required:true},
  amount:{type:Number,min:0,required:true},
  balanceAfter:{type:Number,min:0,required:true},
  paymentChannel:{type:String,default:'wallet_checkout'},
  referenceOrderId:{type:mongoose.Schema.Types.ObjectId,ref:'Order',default:null},
  processedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
  remarks:{type:String,default:''},
  prevHash:{type:String,required:true},
  txHash:{type:String,required:true,unique:true}
},{timestamps:true,strict:'throw'});
walletTxSchema.index({userId:1,prevHash:1},{unique:true});
walletTxSchema.statics.recordTransaction=async function(data,session=null){
  const q=this.findOne({userId:data.userId}).sort({createdAt:-1,_id:-1});
  if(session) q.session(session);
  const last=await q;
  const prevHash=last?last.txHash:'GENESIS';
  const payload={...data,prevHash};
  payload.txHash=computeTxHash(payload);
  const [created]=await this.create([payload],session?{session}:{});
  return created;
};
walletTxSchema.statics.verifyUserChain=async function(userId){
  const txs=await this.find({userId}).sort({createdAt:1,_id:1}).lean();
  let prev='GENESIS';
  for(const tx of txs){
    if(tx.prevHash!==prev) return {valid:false,transactions:txs,failedAt:tx._id,reason:'prevHash mismatch'};
    const expected=computeTxHash(tx);
    if(expected!==tx.txHash) return {valid:false,transactions:txs,failedAt:tx._id,reason:'txHash mismatch (tampered)'};
    prev=tx.txHash;
  }
  return {valid:true,transactions:txs,count:txs.length};
};
export const WalletTransaction=mongoose.models.WalletTransaction||mongoose.model('WalletTransaction',walletTxSchema);
export default WalletTransaction;
