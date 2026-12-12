import { useCallback,useEffect,useState } from 'react';
import DoctorLayout from '../../components/layout/DoctorLayout.jsx';
import PatientList from '../../components/doctor/PatientList.jsx';
import { doctorService } from '../../services/doctorService.js';
import { errMsg } from '../../services/api.js';
export default function DoctorPatientsPage(){
  const [patients,setPatients]=useState([]); const [open,setOpen]=useState(false); const [msg,setMsg]=useState('');
  const [f,setF]=useState({fullName:'',admissionId:'',wardNode:'WARD_B',bedNumber:'',password:'',recoveryPin:'',diagnosis:'',dietType:'Diabetic / Low-Sugar',allergies:'',blockedTags:'high_sugar, fried',maxSugar:6,maxSodium:600,maxCalories:600,whatToEatNotes:''});
  const load=useCallback(()=>{ doctorService.patients().then(r=>setPatients(r.data.patients)).catch(e=>setMsg(errMsg(e))); },[]);
  useEffect(load,[load]);
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault();
    try{ await doctorService.createPatient({...f,allergies:f.allergies.split(',').map(s=>s.trim()).filter(Boolean),
      blockedTags:f.blockedTags.split(',').map(s=>s.trim()).filter(Boolean),
      maxSugar:Number(f.maxSugar),maxSodium:Number(f.maxSodium),maxCalories:Number(f.maxCalories)});
      setMsg('Patient admitted and assigned to you.'); setOpen(false); load(); }
    catch(err){ setMsg(errMsg(err)); } };
  return (<DoctorLayout>
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    <div className="flex justify-between items-center mb-3"><h2 className="font-bold">My Patients</h2>
      <button className="btn-primary" onClick={()=>setOpen(true)}>+ Admit & Register Patient</button></div>
    <div className="space-y-2">{patients.map(pat=><div key={pat._id} className="card flex justify-between items-center !py-3">
      <span className="text-sm"><b>{pat.name}</b> · {pat.loginIdentifier} · {pat.wardNode} {pat.bedLabel||''}</span>
      <button className="btn-ghost text-sm text-red-700" onClick={async()=>{
        if(!window.confirm(`Delete patient ${pat.name}?`)) return;
        try{ const {default:api}=await import('../../services/api.js'); await api.delete(`/doctor/patients/${pat._id}`); setMsg('Patient deleted.'); load(); }
        catch(e){ setMsg(errMsg(e)); }}}>Delete Patient</button></div>)}</div>
    {open && (<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-auto">
      <form onSubmit={submit} className="card max-w-2xl w-full space-y-4 my-8">
        <h3 className="font-bold text-lg">Admit & Register Patient</h3>
        <fieldset className="space-y-3"><legend className="font-semibold">Patient Account & Bed Credentials</legend>
          <div className="grid sm:grid-cols-2 gap-3">
          {['fullName','admissionId','wardNode','bedNumber'].map(k=><label key={k}><span className="label capitalize">{k}</span><input required className="input" value={f[k]} onChange={set(k)}/></label>)}
          <label><span className="label">Patient Password / PIN</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
          <label><span className="label">Initial Recovery PIN (4–6 digits)</span><input required maxLength={6} pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.recoveryPin} onChange={set('recoveryPin')}/></label>
          </div></fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">Disease & Clinical Diet Restrictions</legend>
          <label><span className="label">Diagnosis / disease (encrypted)</span><input className="input" value={f.diagnosis} onChange={set('diagnosis')}/></label>
          <label><span className="label">Diet type</span><select className="input" value={f.dietType} onChange={set('dietType')}>
            {['Regular','Diabetic / Low-Sugar','Low-Sodium / Cardiac','Liquid / Soft Post-Op','High-Protein'].map(d=><option key={d}>{d}</option>)}</select></label>
          <label><span className="label">Allergies (comma, encrypted)</span><input className="input" value={f.allergies} onChange={set('allergies')}/></label>
          <label><span className="label">Blocked tags (comma)</span><input className="input" value={f.blockedTags} onChange={set('blockedTags')}/></label>
          <div className="grid grid-cols-3 gap-3">{['maxSugar','maxSodium','maxCalories'].map(k=><label key={k}><span className="label">{k}</span><input type="number" className="input" value={f[k]} onChange={set(k)}/></label>)}</div>
          <label><span className="label">What to Eat recommendations (encrypted)</span><textarea className="input" value={f.whatToEatNotes} onChange={set('whatToEatNotes')}/></label>
        </fieldset>
        <div className="flex gap-2"><button className="btn-primary flex-1">Create patient</button>
        <button type="button" className="btn-ghost flex-1" onClick={()=>setOpen(false)}>Cancel</button></div>
      </form></div>)}
  </DoctorLayout>);
}
