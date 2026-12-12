import rateLimit from 'express-rate-limit';
const skip=()=>process.env.NODE_ENV==='test';
export const authLimiter=rateLimit({windowMs:15*60*1000,limit:10,skip,standardHeaders:true,legacyHeaders:false,message:{error:'Too many login attempts',code:'RATE_LIMITED'}});
export const apiLimiter=rateLimit({windowMs:60*1000,limit:120,skip,standardHeaders:true,legacyHeaders:false,message:{error:'Too many requests',code:'RATE_LIMITED'}});
