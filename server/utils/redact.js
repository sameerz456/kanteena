const SENSITIVE=/password|pin|token|secret|hash|authorization|cookie/i;
export function redact(obj){
  if(!obj || typeof obj!=='object') return obj;
  if(Array.isArray(obj)) return obj.map(redact);
  const out={};
  for(const [k,v] of Object.entries(obj)) out[k]=SENSITIVE.test(k)?'[REDACTED]':redact(v);
  return out;
}
