import dotenv from 'dotenv';
dotenv.config();
const required=['MONGO_URI','JWT_ACCESS_SECRET','JWT_REFRESH_SECRET'];
export function validateEnv(){
  const missing=required.filter(k=>!process.env[k]);
  if(missing.length && process.env.NODE_ENV==='production'){
    console.error('Missing env:',missing.join(', ')); process.exit(1);
  }
  if(missing.length) console.warn('Warning: missing env (dev defaults used where safe):',missing.join(', '));
  return true;
}
export const env={
  port:Number(process.env.PORT||5000),
  nodeEnv:process.env.NODE_ENV||'development',
  mongoUri:process.env.MONGO_URI||'mongodb://127.0.0.1:27017/medibite_kds',
  jwtAccessSecret:process.env.JWT_ACCESS_SECRET||'dev-access-secret-change-me',
  jwtRefreshSecret:process.env.JWT_REFRESH_SECRET||'dev-refresh-secret-change-me',
  clientUrl:process.env.CLIENT_URL||'http://localhost:5173',
  customerMongoUri:process.env.CUSTOMER_MONGO_URI||null
};
