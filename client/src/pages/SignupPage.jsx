import { useEffect,useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { errMsg } from '../services/api.js';
export default function SignupPage(){
  const navigate=useNavigate();
  const [role,setRole]=useState('patient'); const [doctors,setDoctors]=useState([]);
  const [f,setF]=useState({fullName:'',admissionId:'',wardNode:'WARD_B',bedNumber:'',pin:'',assignedDoctorId:'',staffId:'',email:'',specialization:'',password:''});
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  useEffect(()=>{ authService.doctors().then(r=>{setDoctors(r.data.doctors); if(r.data.doctors[0]) setF(p=>({...p,assignedDoctorId:r.data.doctors[0]._id}));}).catch(()=>{}); },[]);
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError('');
    const data=role==='patient'
      ? {role,fullName:f.fullName,admissionId:f.admissionId,wardNode:f.wardNode,bedNumber:f.bedNumber,pin:f.pin,assignedDoctorId:f.assignedDoctorId}
      : {role,fullName:f.fullName,staffId:f.staffId,email:f.email,specialization:f.specialization||undefined,password:f.password};
    try{ await authService.signup(data); navigate('/login'); }
    catch(err){ setError(errMsg(err)); } finally{ setBusy(false); } };
  return (<div className="min-h-screen flex items-center justify-center p-4">
    <div className="card max-w-md w-full space-y-4">
      <h1 className="text-2xl font-bold text-center">Create account</h1>
      <div className="flex gap-2">
        <button className={role==='patient'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setRole('patient')}>Patient</button>
        <button className={role==='doctor'?'btn-primary flex-1':'btn-ghost flex-1'} onClick={()=>setRole('doctor')}>Doctor / Staff</button>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <label><span className="label">Full name</span><input required className="input" value={f.fullName} onChange={set('fullName')}/></label>
        {role==='patient' ? (<>
          <label><span className="label">Admission ID</span><input required className="input" value={f.admissionId} onChange={set('admissionId')}/></label>
          <label><span className="label">Ward</span><input required className="input" value={f.wardNode} onChange={set('wardNode')}/></label>
          <label><span className="label">Bed number</span><input required className="input" value={f.bedNumber} onChange={set('bedNumber')}/></label>
          <label><span className="label">Assigned doctor</span>
            <select required className="input" value={f.assignedDoctorId} onChange={set('assignedDoctorId')}>
              {doctors.map(d=><option key={d._id} value={d._id}>{d.fullName} — {d.specialization}</option>)}
            </select></label>
          <label><span className="label">PIN (4–6 digits)</span><input required type="password" inputMode="numeric" pattern="[0-9]{4,6}" className="input" value={f.pin} onChange={set('pin')}/></label>
        </>) : (<>
          <label><span className="label">Staff ID</span><input required className="input" value={f.staffId} onChange={set('staffId')}/></label>
          <label><span className="label">Email</span><input required type="email" className="input" value={f.email} onChange={set('email')}/></label>
          <label><span className="label">Specialization</span><input className="input" value={f.specialization} onChange={set('specialization')}/></label>
          <label><span className="label">Strong password (8+, upper/lower/number)</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
        </>)}
        {error && <div className="bg-red-50 text-red-700 rounded-xl px-3 py-2 text-sm">{error}</div>}
        <button disabled={busy} className="btn-primary w-full">{busy?'Creating…':'Sign up'}</button>
      </form>
      <p className="text-sm text-center">Already have an account? <Link className="text-brand-600 font-semibold" to="/login">Sign in</Link></p>
    </div></div>);
}
