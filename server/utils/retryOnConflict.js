export async function retryOnConflict(fn,maxAttempts=3){
  let last;
  for(let i=1;i<=maxAttempts;i++){
    try{ return await fn(); }
    catch(e){
      last=e;
      const retryable=e?.code===112 || e?.errorLabels?.includes?.('TransientTransactionError') || /WriteConflict|TransientTransaction/i.test(e?.message||'');
      if(!retryable || i===maxAttempts) throw e;
      await new Promise(r=>setTimeout(r,50*i));
    }
  }
  throw last;
}
