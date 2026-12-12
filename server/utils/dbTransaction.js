import mongoose from 'mongoose';
let cached=null;
export async function getTransactionSupport(){
  if(cached!==null) return cached;
  try{
    if(mongoose.connection.readyState!==1){ cached=false; return cached; }
    const hello=await mongoose.connection.db.admin().command({hello:1});
    cached=Boolean(hello.setName || hello.msg==='isdbgrid');
  }catch{ cached=false; }
  return cached;
}
export function resetTransactionSupportCache(){ cached=null; }
export async function runInTransaction(workFn){
  const supported=await getTransactionSupport();
  if(!supported){
    // Graceful fallback for standalone local MongoDB (no replica set).
    return workFn(null);
  }
  const session=await mongoose.startSession();
  try{
    let result;
    await session.withTransaction(async()=>{ result=await workFn(session); });
    return result;
  } finally { await session.endSession(); }
}
