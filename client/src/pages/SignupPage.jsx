import { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { errMsg } from '../services/api.js';
export default function SignupPage(){
  const navigate=useNavigate();
  const [f,setF]=useState({fullName:'',email:'',password:'',recoveryPin:'',confirmRecoveryPin:''});
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault(); setError('');
    if(f.recoveryPin!==f.confirmRecoveryPin){ setError('Recovery PINs do not match'); return; }
    setBusy(true);
    try{ await authService.signup({fullName:f.fullName,email:f.email,password:f.password,recoveryPin:f.recoveryPin}); navigate('/login'); }
    catch(err){ setError(errMsg(err)); } finally{ setBusy(false); } };
  return (<div className="min-h-screen flex relative mesh"><div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="float-shape absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#FFD02E] border-[3px] border-black"/>
      <div className="float-shape absolute top-1/3 right-6 w-24 h-24 bg-[#FF90E8] border-[3px] border-black rotate-12"/>
      <div className="float-shape absolute bottom-10 left-1/4 w-16 h-16 rounded-full bg-[#B8F135] border-[3px] border-black"/>
      <div className="float-shape absolute bottom-24 right-1/3 text-6xl font-black select-none">+</div>
      <div className="absolute inset-0 opacity-[0.12]" style={{backgroundImage:'radial-gradient(#111 1.5px,transparent 1.5px)',backgroundSize:'22px 22px'}}/>
    </div>
    <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0B192C] to-[#0F766E] text-white p-12 flex-col justify-between">
      <svg className="absolute inset-0 opacity-20" width="100%" height="100%"><defs><pattern id="pulse" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60 H35 L45 35 L60 85 L70 60 H120" fill="none" stroke="#5EEAD4" strokeWidth="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#pulse)"/></svg>
      <div className="relative"><h2 className="text-4xl font-bold">MediBite KDS</h2><p className="mt-3 text-teal-100">Regular canteen customer account — order anything, no restrictions.</p></div>
      <div className="relative rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 text-sm">Patients are registered by their doctor. Staff accounts are created by Admin.</div>
    </div>
    <div className="flex-1 lg:w-[45%] bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="card max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold text-center">Create Customer Account</h1>
        <form onSubmit={submit} className="space-y-3">
          <label><span className="label">Full Name</span><input required className="input" value={f.fullName} onChange={set('fullName')}/></label>
          <label><span className="label">Email</span><input required type="email" className="input" value={f.email} onChange={set('email')}/></label>
          <label><span className="label">Password</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
          <label><span className="label">Personal 4–6 Digit Recovery PIN</span>
            <input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.recoveryPin} onChange={set('recoveryPin')}/>
            <span className="text-xs text-slate-500">Type your own 4–6 digit PIN — you will use this PIN if you ever need to reset your password</span></label>
          <label><span className="label">Confirm Recovery PIN</span><input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.confirmRecoveryPin} onChange={set('confirmRecoveryPin')}/></label>
          {error && <div className="bg-[#FEF2F2] text-[#DC2626] rounded-xl px-3 py-2 text-sm">{error}</div>}
          <button disabled={busy} className="btn-primary w-full">{busy?'Creating…':'Sign up'}</button>
        </form>
        <p className="text-sm text-center">Already have an account? <Link className="text-[#0D9488] font-semibold" to="/login">Sign in</Link></p>
        <p className="text-sm text-center"><Link className="text-slate-500" to="/">← Back to Public Menu</Link></p>
      </div></div></div>);
}
