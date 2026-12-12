import { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { errMsg } from '../services/api.js';
export default function ForgotPasswordPage(){
  const navigate=useNavigate();
  const [f,setF]=useState({identifier:'',currentRecoveryPin:'',newPassword:'',confirmPassword:'',newRecoveryPin:''});
  const [error,setError]=useState(''); const [msg,setMsg]=useState('');
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault(); setError('');
    if(f.newPassword!==f.confirmPassword){ setError('Passwords do not match'); return; }
    try{ const r=await authService.recoverPassword({identifier:f.identifier.trim(),currentRecoveryPin:f.currentRecoveryPin,newPassword:f.newPassword,newRecoveryPin:f.newRecoveryPin});
      setMsg(r.data.message); setTimeout(()=>navigate('/login'),800); }
    catch(err){ setError(errMsg(err)); } };
  return (<div className="min-h-screen flex">
    <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0B192C] to-[#0F766E] text-white p-12 flex-col justify-between">
      <svg className="absolute inset-0 opacity-20" width="100%" height="100%"><defs><pattern id="pulse" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60 H35 L45 35 L60 85 L70 60 H120" fill="none" stroke="#5EEAD4" strokeWidth="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#pulse)"/></svg>
      <div className="relative"><h2 className="text-4xl font-bold">MediBite KDS</h2><p className="mt-3 text-teal-100">Offline recovery with your 6-digit Recovery PIN.</p></div>
      <div className="relative rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 text-sm">Recovery PIN rotates on every recovery — choose a new unique PIN each time.</div>
    </div>
    <div className="flex-1 lg:w-[45%] bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="card max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold text-center">Forgot password?</h1>
        {msg && <div className="bg-[#ECFDF5] text-[#059669] rounded-xl px-3 py-2 text-sm">{msg}</div>}
        {error && <div className="bg-[#FEF2F2] text-[#DC2626] rounded-xl px-3 py-2 text-sm">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          <label><span className="label">Email / Staff ID / Admission ID</span><input required className="input" value={f.identifier} onChange={set('identifier')}/></label>
          <label><span className="label">Current 6-Digit Recovery PIN</span><input required maxLength={6} inputMode="numeric" pattern="[0-9]{6}" type="password" className="input font-mono" value={f.currentRecoveryPin} onChange={set('currentRecoveryPin')}/></label>
          <label><span className="label">New Password</span><input required type="password" className="input" value={f.newPassword} onChange={set('newPassword')}/></label>
          <label><span className="label">Confirm New Password</span><input required type="password" className="input" value={f.confirmPassword} onChange={set('confirmPassword')}/></label>
          <label><span className="label">New 6-Digit Recovery PIN</span><input required maxLength={6} inputMode="numeric" pattern="[0-9]{6}" className="input font-mono" value={f.newRecoveryPin} onChange={set('newRecoveryPin')}/></label>
          <button className="btn-primary w-full">Recover password</button>
        </form>
        <p className="text-sm text-center"><Link className="text-[#0D9488] font-semibold" to="/login">Back to Sign in</Link></p>
        <p className="text-sm text-center"><Link className="text-slate-500" to="/">← Back to Public Menu</Link></p>
      </div></div></div>);
}
