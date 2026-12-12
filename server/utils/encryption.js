import crypto from 'crypto';
function key(){
  const hex=process.env.ENCRYPTION_KEY;
  if(hex && /^[0-9a-fA-F]{64}$/.test(hex)) return Buffer.from(hex,'hex');
  return crypto.createHash('sha256').update(process.env.ENCRYPTION_KEY||'medibite-dev-encryption-key').digest();
}
export function encrypt(plain){
  if(plain==null) return plain;
  const iv=crypto.randomBytes(12);
  const cipher=crypto.createCipheriv('aes-256-gcm',key(),iv);
  const enc=Buffer.concat([cipher.update(String(plain),'utf8'),cipher.final()]);
  const tag=cipher.getAuthTag();
  return ['enc',iv.toString('base64'),tag.toString('base64'),enc.toString('base64')].join(':');
}
export function decrypt(value){
  if(!value || typeof value!=='string' || !value.startsWith('enc:')) return value;
  const [,iv,tag,data]=value.split(':');
  const decipher=crypto.createDecipheriv('aes-256-gcm',key(),Buffer.from(iv,'base64'));
  decipher.setAuthTag(Buffer.from(tag,'base64'));
  return Buffer.concat([decipher.update(Buffer.from(data,'base64')),decipher.final()]).toString('utf8');
}
export const encryptArray=(arr)=>(arr||[]).map(encrypt);
export const decryptArray=(arr)=>(arr||[]).map(decrypt);
export function hmacHash(value){
  if(value==null) return null;
  const k=process.env.BLIND_INDEX_KEY||'medibite-dev-blind-index-key';
  return crypto.createHmac('sha256',k).update(String(value).trim().toLowerCase()).digest('hex');
}
