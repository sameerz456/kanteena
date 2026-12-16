import { useCallback,useEffect,useState } from 'react';
import DoctorLayout from '../components/layout/DoctorLayout.jsx';
import PatientList from '../components/doctor/PatientList.jsx';
import DietProfileForm from '../components/doctor/DietProfileForm.jsx';
import ApprovalQueue from '../components/doctor/ApprovalQueue.jsx';
import IntakeHistoryModal from '../components/doctor/IntakeHistoryModal.jsx';
import { doctorService } from '../services/doctorService.js';
import { errMsg } from '../services/api.js';
import { useSocket } from '../hooks/useSocket.js';
import AvatarUpload from '../components/common/AvatarUpload.jsx';
export default function DoctorDashboard({section='patients'}){
  const {socket}=useSocket();
  const [patients,setPatients]=useState([]); const [selected,setSelected]=useState(null);
  const [approvals,setApprovals]=useState([]); const [intake,setIntake]=useState(null); const [msg,setMsg]=useState('');
  const load=useCallback(async()=>{
    try{
      const [p,a]=await Promise.all([doctorService.patients(),doctorService.approvals()]);
      setPatients(p.data.patients); setApprovals(a.data.approvals);
      setSelected(prev=>p.data.patients.find(x=>x._id===prev?._id)||p.data.patients[0]||null);
    }catch(e){ setMsg(errMsg(e)); }
  },[]);
  useEffect(()=>{load();},[load]);
  useEffect(()=>{ if(!socket) return; socket.on('approval:pending',load); return ()=>socket.off('approval:pending',load); },[socket,load]);
  useEffect(()=>{ if(selected) doctorService.intake(selected._id).then(r=>setIntake(r.data)).catch(()=>setIntake(null)); },[selected?._id,approvals.length]);
  const saveDiet=async(id,data)=>{ try{ await doctorService.assignDiet(id,data); setMsg('Diet profile saved.'); await load(); }catch(e){ setMsg(errMsg(e)); } };
  const [showRegister,setShowRegister]=useState(false);
  const [reg,setReg]=useState({fullName:'',admissionId:'',wardNode:'WARD_B',bedNumber:'',pin:''});
  const registerPatient=async(e)=>{ e.preventDefault();
    try{ await doctorService.createPatient(reg); setMsg('Patient account created and assigned to you.'); setShowRegister(false); await load(); }
    catch(err){ setMsg(errMsg(err)); } };
  const decide=async(id,decision)=>{ try{ await doctorService.decide(id,decision); setMsg(`Order ${decision==='approve'?'approved — sent to kitchen':'rejected and refunded'}.`); await load(); }catch(e){ setMsg(errMsg(e)); } };
  return (<DoctorLayout>
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    {(section==='patients'||section==='diet') && (
    <div className="grid lg:grid-cols-3 gap-5 items-start">
      <div><div className="flex items-center justify-between mb-3"><h2 className="font-bold">My patients</h2><button className="btn-primary text-sm" onClick={()=>setShowRegister(true)}>Register New Patient</button></div><PatientList patients={patients} selected={selected} onSelect={setSelected}/></div>
      {section==='diet' && <div className="space-y-5 lg:col-span-2"><DietProfileForm patient={selected} onSave={saveDiet}/><IntakeHistoryModal intake={intake}/></div>}
    </div>)}
    {section==='approvals' && <ApprovalQueue approvals={approvals} onDecide={decide}/>}
    {section==='order' && <div className="card"><h2 className="font-bold mb-2">Order Meal for Patient</h2><p className="text-sm text-slate-600">Select a patient in My Patients, then order from their diet-safe menu. Restricted dishes need your approval in Approvals & Alerts.</p></div>}
    {showRegister && (<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <form onSubmit={registerPatient} className="card max-w-md w-full space-y-3">
        <h3 className="font-bold text-lg">Register New Patient</h3>
        {['fullName','admissionId','wardNode','bedNumber','pin'].map(k=>(
          <label key={k}><span className="label">{k==='pin'?'PIN (4–6 digits)':k}</span>
          <input required type={k==='pin'?'password':'text'} className="input" value={reg[k]} onChange={e=>setReg({...reg,[k]:e.target.value})}/></label>))}
        <div className="flex gap-2"><button className="btn-primary flex-1">Create patient</button>
        <button type="button" className="btn-ghost flex-1" onClick={()=>setShowRegister(false)}>Cancel</button></div>
      </form></div>)}
  </DoctorLayout>);
}
