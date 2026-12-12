import { useEffect,useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { errMsg } from '../services/api.js';
export default function SignupPage(){
  const navigate=useNavigate();
  const [role,setRole]=useState('patient'); const [doctors,setDoctors]=useState([]);
  const [f,setF]=useState({fullName:'',admissionId:'',wardNode:'WARD_B',bedNumber:'',pin:'',assignedDoctorId:'',email:'',password:'',recoveryPin:'',confirmRecoveryPin:''});
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  useEffect(()=>{ authService.doctors().then(r=>{setDoctors(r.data.doctors); if(r.data.doctors[0]) setF(p=>({...p,assignedDoctorId:r.data.doctors[0]._id}));}).catch(()=>{}); },[]);
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError('');
    const data=role==='patient'
      ? {role,fullName:f.fullName,admissionId:f.admissionId,wardNode:f.wardNode,bedNumber:f.bedNumber,pin:f.pin,assignedDoctorId:f.assignedDoctorId,recoveryPin:f.recoveryPin}
      : {role:'visitor',fullName:f.fullName,email:f.email,password:f.password,recoveryPin:f.recoveryPin};
    if(f.recoveryPin!==f.confirmRecoveryPin){ setError('Recovery PINs do not match'); setBusy(false); return; }
    try{ await authService.signup(data); navigate('/login'); }
    catch(err){ setError(errMsg(err)); } finally{ setBusy(false); } };
  return (<div className="min-h-screen flex">
    <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-[#0B192C] to-[#0F766E] text-white p-12 flex-col justify-between">
      <svg className="absolute inset-0 opacity-20" width="100%" height="100%"><defs><pattern id="pulse" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60 H35 L45 35 L60 85 L70 60 H120" fill="none" stroke="#5EEAD4" strokeWidth="2"/><circle cx="90" cy="25" r="12" fill="none" stroke="#A7F3D0"/></pattern></defs><rect width="100%" height="100%" fill="url(#pulse)"/></svg>
      <div className="relative"><h2 className="text-4xl font-bold">MediBite KDS</h2><p className="mt-3 text-teal-100">Diet-aware hospital canteen, clinically guarded.</p></div>
      <div className="relative grid grid-cols-3 gap-3 text-sm">
        {['Diet-safe trays','Live kitchen queue','Encrypted records'].map(t=><div key={t} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">{t}</div>)}
      </div></div>
    <div className="flex-1 lg:w-[45%] bg-[#F8FAFC] flex items-center justify-center p-6 overflow-auto">
      <div className="card max-w-md w-full space-y-4 my-8">
        <h1 className="text-2xl font-bold text-center">Create account</h1>
        <div className="flex gap-2">
          <button className={role==='patient'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setRole('patient')}>Patient</button>
          <button className={role==='visitor'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setRole('visitor')}>Normal User</button>
        </div>
        <p className="text-xs text-slate-500 text-center">Doctor, Kitchen and Admin accounts are created by Admin only.</p>
        <form onSubmit={submit} className="space-y-3">
          <label><span className="label">Full name</span><input required className="input" value={f.fullName} onChange={set('fullName')}/></label>
          {role==='patient' ? (<>
            <label><span className="label">Admission ID</span><input required className="input" value={f.admissionId} onChange={set('admissionId')}/></label>
            <label><span className="label">Ward</span><input required className="input" value={f.wardNode} onChange={set('wardNode')}/></label>
            <label><span className="label">Bed number</span><input required className="input" value={f.bedNumber} onChange={set('bedNumber')}/></label>
            <label><span className="label">Assigned doctor</span><select required className="input" value={f.assignedDoctorId} onChange={set('assignedDoctorId')}>
              {doctors.map(d=><option key={d._id} value={d._id}>{d.fullName} — {d.specialization}</option>)}</select></label>
            <label><span className="label">PIN (4–6 digits)</span><input required type="password" inputMode="numeric" pattern="[0-9]{4,6}" className="input" value={f.pin} onChange={set('pin')}/></label>
          </>) : (<>
            <label><span className="label">Email</span><input required type="email" className="input" value={f.email} onChange={set('email')}/></label>
            <label><span className="label">Strong password (8+, upper/lower/number)</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
          </>)}
          <label><span className="label">Create Your Recovery PIN (4–6 digits)</span>type="password" <input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.recoveryPin} onChange={set('recoveryPin')}/>
          <span className="text-xs text-slate-500">Type your own 4–6 digit PIN — you will use this PIN if you ever need to reset your password</span></label>
          <label><span className="label">Confirm Recovery PIN</span><input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.confirmRecoveryPin} onChange={set('confirmRecoveryPin')}/></label>
          {error && <div className="bg-[#FEF2F2] text-[#DC2626] rounded-xl px-3 py-2 text-sm">{error}</div>}
          <button disabled={busy} className="btn-primary w-full">{busy?'Creating…':'Sign up'}</button>
        </form>
        <p className="text-sm text-center">Already have an account? <Link className="text-[#0D9488] font-semibold" to="/login">Sign in</Link></p>
        <p className="text-sm text-center"><Link className="text-slate-500" to="/">← Back to Public Menu</Link></p>
      </div></div></div>);
}
