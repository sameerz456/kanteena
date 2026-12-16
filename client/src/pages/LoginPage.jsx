import { useState } from 'react';
import { useNavigate,Navigate,Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { errMsg } from '../services/api.js';
const HOME={doctor:'/doctor/patients',patient:'/patient/menu',visitor:'/patient/menu',customer:'/patient/menu',kitchen:'/kitchen/queue',admin:'/admin/menu'};
export default function LoginPage(){
  const {user,login}=useAuth(); const navigate=useNavigate();
  const [identifier,setIdentifier]=useState(''); const [password,setPassword]=useState(''); const [mode,setMode]=useState('password');
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  if(user) return <Navigate to={HOME[user.role]||'/'} replace/>;
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError('');
    try{ if(mode==='pin'){ const {authService}=await import('../services/authService.js');
      const r=await authService.loginWithPin(identifier.trim(),password); localStorage.setItem('accessToken',r.data.accessToken); window.location.href=HOME[r.data.user.role]||'/'; return; }
      const u=await login(identifier.trim(),password); navigate(HOME[u.role]||'/'); }
    catch(err){ setError(errMsg(err)); } finally{ setBusy(false); } };
  return (<div className="min-h-screen flex relative mesh"><div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="float-shape absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#FFD02E] border-[3px] border-black"/>
      <div className="float-shape absolute top-1/3 right-6 w-24 h-24 bg-[#FF90E8] border-[3px] border-black rotate-12"/>
      <div className="float-shape absolute bottom-10 left-1/4 w-16 h-16 rounded-full bg-[#B8F135] border-[3px] border-black"/>
      <div className="float-shape absolute bottom-24 right-1/3 text-6xl font-black select-none">+</div>
      <div className="absolute inset-0 opacity-[0.12]" style={{backgroundImage:'radial-gradient(#111 1.5px,transparent 1.5px)',backgroundSize:'22px 22px'}}/>
    </div>
    <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0B192C] to-[#0F766E] text-white p-12 flex-col justify-between">
      <svg className="absolute inset-0 opacity-20" width="100%" height="100%"><defs><pattern id="pulse" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60 H35 L45 35 L60 85 L70 60 H120" fill="none" stroke="#5EEAD4" strokeWidth="2"/><circle cx="90" cy="25" r="12" fill="none" stroke="#A7F3D0"/></pattern></defs><rect width="100%" height="100%" fill="url(#pulse)"/></svg>
      <div className="relative"><h2 className="text-4xl font-bold">MediBite KDS</h2><p className="mt-3 text-teal-100">Diet-aware hospital canteen, clinically guarded.</p></div>
      <div className="relative grid grid-cols-3 gap-3 text-sm">
        {['Diet-safe trays','Live kitchen queue','Encrypted records'].map(t=><div key={t} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">{t}</div>)}
      </div></div>
    <div className="flex-1 lg:w-[45%] bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="card max-w-md w-full space-y-5">
        <div className="text-center"><h1 className="text-2xl font-bold">Sign in</h1><p className="text-sm text-slate-500">Smart hospital canteen · diet-aware kitchen display</p></div>
        <div className="flex gap-2">
          <button type="button" className={mode==='password'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setMode('password')}>Sign in with Password</button>
          <button type="button" className={mode==='pin'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setMode('pin')}>Sign in with PIN</button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <label><span className="label">Identifier (staff / admission ID / email)</span><input required className="input" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Staff / admission ID" autoComplete="username"/></label>
          <label><span className="label flex justify-between">{mode==='pin'?'Recovery PIN (4–6 digits)':'Password / PIN'} <Link className="text-[#0D9488] font-semibold" to="/forgot-password">Forgot password? Reset with your PIN</Link></span><input required type="password" autoComplete="current-password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/></label>
          {error && <div className="bg-[#FEF2F2] text-[#DC2626] rounded-xl px-3 py-2 text-sm">{error}</div>}
          <button disabled={busy} className="btn-primary w-full">{busy?'Signing in…':'Sign in'}</button>
        </form>
        <p className="text-sm text-center">New here? <Link className="text-[#0D9488] font-semibold" to="/signup">Create account</Link></p>
        <p className="text-sm text-center"><Link className="text-slate-500" to="/">← Back to Public Menu</Link></p>
      </div></div></div>);
}
