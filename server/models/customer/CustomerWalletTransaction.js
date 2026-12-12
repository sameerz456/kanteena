import mongoose from 'mongoose';
import crypto from 'crypto';
import { customerDb } from '../../config/customerDb.js';
const schema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  type: { type: String, enum: ['topup','debit','refund'], required: true },
  amount: { type: Number, required: true },
  balanceAfter: { type: Number, required: true },
  previousHash: { type: String, default: 'GENESIS' },
  hash: { type: String },
  remarks: { type: String, default: '' },
}, { timestamps: true, strict: 'throw' });
const digest = (tx) => crypto.createHmac('sha256', process.env.BLIND_INDEX_KEY || 'medibite-dev-blind-index-key')
  .update(`${tx.previousHash}:${tx.customerId}:${tx.type}:${tx.amount}:${tx.balanceAfter}`).digest('hex');
schema.statics.recordTransaction = async function (data, session = null) {
  const last = await this.findOne({ customerId: data.customerId }).sort({ createdAt: -1 }).session(session || null);
  const tx = new this({ ...data, previousHash: last?.hash || 'GENESIS' });
  tx.hash = digest(tx);
  await tx.save(session ? { session } : {});
  return tx;
};
schema.statics.verifyCustomerChain = async function (customerId) {
  const txs = await this.find({ customerId }).sort({ createdAt: 1 });
  let prev = 'GENESIS';
  for (const tx of txs) {
    if (tx.previousHash !== prev || tx.hash !== digest(tx)) return { valid: false, count: txs.length };
    prev = tx.hash;
  }
  return { valid: true, count: txs.length };
};
export const CustomerWalletTransaction = customerDb.models.CustomerWalletTransaction || customerDb.model('CustomerWalletTransaction', schema);
export default CustomerWalletTransaction;
