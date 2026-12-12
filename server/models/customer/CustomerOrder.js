import mongoose from 'mongoose';
import crypto from 'crypto';
import { customerDb } from '../../config/customerDb.js';
const schema = new mongoose.Schema({
  ticketNumber: { type: String, required: true, unique: true, index: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  orderSource: { type: String, default: 'customer_db' },
  orderType: { type: String, enum: ['pickup','delivery'], default: 'pickup' },
  destinationNode: { type: String, default: 'COUNTER_PICKUP' },
  items: { type: [new mongoose.Schema({ menuItemId: mongoose.Schema.Types.ObjectId, name: String, quantity: Number, unitPrice: Number, prepTimeMins: Number }, { _id: false })], required: true },
  totalAmount: { type: Number, min: 0, required: true },
  status: { type: String, enum: ['Queued','Preparing','Ready','Delivered','Completed','Rejected','Cancelled'], default: 'Queued', index: true },
  roleUrgencyWeight: { type: Number, default: 50 },
  maxPrepTimeMins: { type: Number, default: 10 },
  dietWarningBadge: { type: String, default: 'CUSTOMER' },
  integrityHash: { type: String },
}, { timestamps: true, strict: 'throw' });
schema.pre('save', function (next) {
  this.integrityHash = crypto.createHmac('sha256', process.env.BLIND_INDEX_KEY || 'medibite-dev-blind-index-key')
    .update(`${this.ticketNumber}:${this.customerId}:${this.totalAmount}:${this.status}`).digest('hex');
  next();
});
export const CustomerOrder = customerDb.models.CustomerOrder || customerDb.model('CustomerOrder', schema);
export default CustomerOrder;
