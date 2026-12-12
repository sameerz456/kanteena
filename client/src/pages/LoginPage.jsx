import { useState } from 'react';
import { useNavigate,Navigate } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { errMsg } from '../services/api.js';
const DEMO=[
 ['Doctor','DOC-101','password123'],['Diabetic Patient','ADM-2026-01','1234'],
 ['Post-Op Patient','ADM-2026-02','1234'],['Kitchen','KIT-01','password123'],['Admin','ADM-01','password123']
];
const HOME={doctor:'/doctor',patient:'/patient',kitchen:'/kitchen',admin:'/admin'};
export default function LoginPage(){
  const {user,login}=useAuth(); const navigate=useNavigate();
  const [identifier,setIdentifier]=useState(''); const [password,setPassword]=useState('');
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  if(user) return <Navigate to={HOME[user.role]||'/'} replace/>;
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError('');
    try{ const u=await login(identifier.trim(),password); navigate(HOME[u.role]||'/'); }
    catch(err){ setError(errMsg(err)); } finally{ setBusy(false); } };
  return (<div className="min-h-screen flex items-center justify-center p-4">
    <div className="card max-w-md w-full space-y-5">
      <div className="text-center"><div className="inline-flex bg-brand-600 text-white p-3 rounded-2xl mb-2"><UtensilsCrossed size={28}/></div>
      <h1 className="text-2xl font-bold">MediBite KDS</h1><p className="text-sm text-slate-500">Smart hospital canteen · diet-aware kitchen display</p></div>
      <form onSubmit={submit} className="space-y-3">
        <label><span className="label">Identifier (staff / admission ID)</span><input required className="input" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="DOC-101"/></label>
        <label><span className="label">Password / PIN</span><input required type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        {error && <div className="bg-red-50 text-red-700 rounded-xl px-3 py-2 text-sm">{error}</div>}
        <button disabled={busy} className="btn-primary w-full">{busy?'Signing in…':'Sign in'}</button>
      </form>
      <div><div className="text-xs font-semibold text-slate-500 mb-2">DEMO ACCOUNTS — TAP TO FILL</div>
        <div className="flex flex-wrap gap-2">{DEMO.map(([label,id,pw])=>
          <button key={id} className="btn-ghost text-sm" onClick={()=>{setIdentifier(id);setPassword(pw);}}>{label}</button>)}</div>
      </div>
    </div></div>);
}
