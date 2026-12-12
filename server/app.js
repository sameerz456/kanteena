import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { requestLogger, errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import kdsRoutes from './routes/kdsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp(){
  const app=express();
  app.use(helmet());
  app.use(cors({origin:env.clientUrl,credentials:true}));
  app.use(express.json({limit:'1mb'}));
  app.use(cookieParser());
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
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
export default createApp();
