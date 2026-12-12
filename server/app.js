import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { corsOptions } from './config/cors.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { requestLogger, errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import kdsRoutes from './routes/kdsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';

export function createApp(){
  const app=express();
  app.use(helmet({
    contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"], frameAncestors: ["'none'"] } },
    frameguard: { action: 'deny' },
    noSniff: true,
    referrerPolicy: { policy: 'no-referrer' },
  }));
  app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(cors(corsOptions));
  app.use(express.json({limit:'1mb'}));
  app.use('/uploads/menu',express.static(path.join(path.dirname(fileURLToPath(import.meta.url)),'uploads','menu'),{setHeaders:(res)=>res.setHeader('X-Content-Type-Options','nosniff')}));
  app.use(cookieParser());
  app.use(sanitizeRequest);
  app.use(requestLogger);
  app.get('/api/health',(req,res)=>res.json({ok:true,service:'MediBite KDS'}));
  app.use('/api',apiLimiter);
  app.use('/api/auth',authRoutes);
  app.use('/api/menu',menuRoutes);
  app.use('/api/orders',orderRoutes);
  app.use('/api/doctor',doctorRoutes);
  app.use('/api/wallet',walletRoutes);
  app.use('/api/kds',kdsRoutes);
  app.use('/api/admin',adminRoutes);
  app.use('/api/users',userRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
export default createApp();
