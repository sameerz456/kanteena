import mongoose from 'mongoose';
import { env } from './env.js';
mongoose.set('sanitizeFilter', true);
export async function connectDB(uri=env.mongoUri){
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('MongoDB connected:', mongoose.connection.name);
  return mongoose.connection;
}
export async function disconnectDB(){ await mongoose.disconnect(); }
