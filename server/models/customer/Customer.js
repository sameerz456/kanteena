import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { customerDb } from '../../config/customerDb.js';
import { encrypt, decrypt, hmacHash } from '../../utils/encryption.js';
const schema = new mongoose.Schema({
  role: { type: String, default: 'customer' },
  fullNameEncrypted: { type: String, select: false },
  emailEncrypted: { type: String, select: false },
  emailHash: { type: String, unique: true, index: true, select: false },
  password: { type: String, select: false }, // transient plaintext -> passwordHash
  passwordHash: { type: String, select: false },
  recoveryPin: { type: String, select: false },
  recoveryPinHash: { type: String, select: false },
  walletBalance: { type: Number, min: 0, default: 0 },
  failedLoginAttempts: { type: Number, default: 0, select: false },
  lockUntil: { type: Date, default: null, select: false },
  refreshTokenHash: { type: String, default: null, select: false },
  avatarEncrypted: { type: String, select: false },
  avatarMime: { type: String, select: false },
  isBanned: { type: Boolean, default: false, index: true },
  banReasonEncrypted: { type: String, select: false },
  bannedAt: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, strict: 'throw' });
schema.pre('save', async function (next) {
  if (this._fullName) { this.fullNameEncrypted = encrypt(this._fullName); }
  if (this._email) { this.emailEncrypted = encrypt(this._email); this.emailHash = hmacHash(this._email); }
  if (this.password && !this.password.startsWith('$2')) {
    this.passwordHash = await bcrypt.hash(this.password, 12);
    this.password = undefined; this.failedLoginAttempts = 0; this.lockUntil = null;
  }
  if (this.recoveryPin) {
    if (!/^\d{4,6}$/.test(this.recoveryPin)) return next(new Error('Recovery PIN must be 4 to 6 digits'));
    this.recoveryPinHash = await bcrypt.hash(this.recoveryPin, 12);
    this.recoveryPin = undefined;
  }
  next();
});
schema.methods.matchPassword = function (p) { return bcrypt.compare(String(p), this.passwordHash); };
schema.methods.compareRecoveryPin = function (p) { return this.recoveryPinHash ? bcrypt.compare(String(p), this.recoveryPinHash) : Promise.resolve(false); };
schema.methods.recordFailedLogin = async function () {
  this.failedLoginAttempts = (this.failedLoginAttempts || 0) + 1;
  if (this.failedLoginAttempts >= 5) this.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
  await this.save();
};
schema.methods.resetLoginAttempts = async function () { this.failedLoginAttempts = 0; this.lockUntil = null; await this.save(); };
schema.set('toJSON', { transform(doc, ret) {
  ret.name = doc._fullName || decrypt(doc.fullNameEncrypted) || 'Customer';
  ret.fullName = ret.name;
  ret.email = doc._email || decrypt(doc.emailEncrypted);
  ret.loginIdentifier = ret.email; ret.dbScope = 'customer';
  ret.banReason = decrypt(doc.banReasonEncrypted) || null;
  for (const k of ['password','passwordHash','recoveryPin','recoveryPinHash','emailHash','fullNameEncrypted','emailEncrypted','refreshTokenHash','avatarEncrypted','avatarMime','banReasonEncrypted','failedLoginAttempts','lockUntil','__v']) delete ret[k];
  return ret;
}});
export const Customer = customerDb.models.Customer || customerDb.model('Customer', schema);
export default Customer;
