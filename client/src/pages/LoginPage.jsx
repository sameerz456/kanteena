import { useState } from 'react';
import { useNavigate,Navigate,Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { errMsg } from '../services/api.js';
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
        <label><span className="label">Identifier (staff / admission ID)</span><input required className="input" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Staff / admission ID" autoComplete="username"/></label>
        <label><span className="label">Password / PIN</span><input required type="password" autoComplete="current-password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        {error && <div className="bg-red-50 text-red-700 rounded-xl px-3 py-2 text-sm">{error}</div>}
        <button disabled={busy} className="btn-primary w-full">{busy?'Signing in…':'Sign in'}</button>
      </form>
      <p className="text-sm text-center">New here? <Link className="text-brand-600 font-semibold" to="/signup">Create account</Link></p>
    </div></div>);
}
