import { useEffect,useState } from 'react';
import api from '../../services/api.js';
import { compressImage } from '../../utils/imageCompress.js';
import { useAuth } from '../../hooks/useAuth.js';
export default function AvatarUpload(){
  const {user}=useAuth(); const [src,setSrc]=useState(null); const [msg,setMsg]=useState('');
  const load=async()=>{ try{ const r=await api.get(`/users/${user._id}/avatar`,{responseType:'blob'}); setSrc(URL.createObjectURL(r.data)); }catch{ setSrc(null); } };
  useEffect(()=>{ if(user) load(); },[user?._id]);
  const onFile=async(e)=>{ const file=e.target.files[0]; if(!file) return;
    try{ const photoDataUrl=await compressImage(file); await api.post('/users/me/avatar',{photoDataUrl}); setMsg('Profile photo saved (encrypted).'); await load(); }
    catch{ setMsg('Upload failed — image must be JPEG/PNG/WebP under 250 KB.'); } };
  return (<div className="card flex items-center gap-4">
    {src ? <img src={src} alt="Profile" className="w-16 h-16 rounded-full object-cover"/>
      : <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold">{user?.name?.slice(0,1)}</div>}
    <div><div className="font-semibold">{user?.name}</div>
      <label className="btn-ghost text-sm cursor-pointer">Upload profile photo<input type="file" accept="image/*" className="hidden" onChange={onFile}/></label>
      {msg && <div className="text-xs text-slate-500">{msg}</div>}</div>
  </div>);
}
