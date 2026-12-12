import { redact } from '../utils/redact.js';
export function requestLogger(req,res,next){
  if(process.env.NODE_ENV!=='test') console.log(req.method,req.originalUrl,redact(req.body||{}));
  next();
}
export function notFound(req,res){ res.status(404).json({error:'Route not found',code:'NOT_FOUND'}); }
export function errorHandler(err,req,res,next){
  const status=err.statusCode|| (err.name==='ValidationError'?400: err.code===11000?409:500);
  if(status>=500) console.error(err);
  res.status(status).json({
    error:err.message||'Internal server error',
    code:err.code||(status===409?'DUPLICATE':status===400?'VALIDATION_ERROR':'INTERNAL_ERROR'),
    ...(err.failedItems?{failedItems:err.failedItems}:{}),
    ...(err.menuItemId?{menuItemId:err.menuItemId}:{}),
    ...(err.reason?{reason:err.reason}:{})
  });
}
