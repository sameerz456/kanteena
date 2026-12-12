import rateLimit from 'express-rate-limit';
const skip = () => process.env.NODE_ENV === 'test';
const message = { error: 'Too many requests', code: 'RATE_LIMITED' };
// Tier 1: Auth/PIN login — 5 req / 15 min per IP
export const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, skip, standardHeaders: true, legacyHeaders: false, message });
// Tier 2: Order & Wallet mutations — 30 req / min per user (IP fallback)
export const mutationLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30, skip, standardHeaders: true, legacyHeaders: false, message,
  keyGenerator: (req) => String(req.user?._id || req.ip) });
// Tier 3: General API reads — 120 req / min per IP
export const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120, skip, standardHeaders: true, legacyHeaders: false, message });
