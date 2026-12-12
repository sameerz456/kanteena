import { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { errMsg } from '../services/api.js';
export default function ForgotPasswordPage(){
  const navigate=useNavigate();
  const [step,setStep]=useState(1); const [identifier,setIdentifier]=useState('');
  const [code,setCode]=useState(''); const [pw,setPw]=useState(''); const [confirm,setConfirm]=useState('');
  const [msg,setMsg]=useState(''); const [error,setError]=useState('');
  const request=async(e)=>{ e.preventDefault(); setError('');
    try{ const r=await authService.forgotPassword(identifier.trim()); setMsg(r.data.message); setStep(2); }
    catch(err){ setError(errMsg(err)); } };
  const reset=async(e)=>{ e.preventDefault(); setError('');
    if(pw!==confirm){ setError('Passwords do not match'); return; }
    try{ await authService.resetPassword(identifier.trim(),code.trim(),pw); navigate('/login'); }
    catch(err){ setError(errMsg(err)); } };
  return (<div className="min-h-screen flex">
    <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0B192C] to-[#0F766E] text-white p-12 flex-col justify-between">
      <svg className="absolute inset-0 opacity-20" width="100%" height="100%"><defs><pattern id="pulse" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60 H35 L45 35 L60 85 L70 60 H120" fill="none" stroke="#5EEAD4" strokeWidth="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#pulse)"/></svg>
      <div className="relative"><h2 className="text-4xl font-bold">MediBite KDS</h2><p className="mt-3 text-teal-100">Recover your account securely.</p></div>
      <div className="relative rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 text-sm">6-digit code · expires in 15 minutes · 5 attempts max</div>
    </div>
    <div className="flex-1 lg:w-[45%] bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="card max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold text-center">Forgot password?</h1>
        {msg && <div className="bg-[#ECFDF5] text-[#059669] rounded-xl px-3 py-2 text-sm">{msg}</div>}
        {error && <div className="bg-[#FEF2F2] text-[#DC2626] rounded-xl px-3 py-2 text-sm">{error}</div>}
        {step===1 ? (<form onSubmit={request} className="space-y-3">
          <label><span className="label">Email, Staff ID, or Admission ID</span><input required className="input" value={identifier} onChange={e=>setIdentifier(e.target.value)}/></label>
          <button className="btn-primary w-full">Send recovery code</button></form>)
        : (<form onSubmit={reset} className="space-y-3">
          <label><span className="label">6-digit recovery code</span><input required maxLength={6} className="input font-mono" value={code} onChange={e=>setCode(e.target.value)}/></label>
          <label><span className="label">New Password / PIN</span><input required type="password" className="input" value={pw} onChange={e=>setPw(e.target.value)}/></label>
          <label><span className="label">Confirm Password</span><input required type="password" className="input" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
          <button className="btn-primary w-full">Reset password</button></form>)}
        <p className="text-sm text-center"><Link className="text-[#0D9488] font-semibold" to="/login">Back to Sign in</Link></p>
        <p className="text-sm text-center"><Link className="text-slate-500" to="/">← Back to Public Menu</Link></p>
      </div></div></div>);
}
