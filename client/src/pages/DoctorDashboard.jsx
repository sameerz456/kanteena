import { useCallback,useEffect,useState } from 'react';
import DoctorLayout from '../components/layout/DoctorLayout.jsx';
import PatientList from '../components/doctor/PatientList.jsx';
import DietProfileForm from '../components/doctor/DietProfileForm.jsx';
import ApprovalQueue from '../components/doctor/ApprovalQueue.jsx';
import IntakeHistoryModal from '../components/doctor/IntakeHistoryModal.jsx';
import { doctorService } from '../services/doctorService.js';
import { errMsg } from '../services/api.js';
import { useSocket } from '../hooks/useSocket.js';
export default function DoctorDashboard(){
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
  const decide=async(id,decision)=>{ try{ await doctorService.decide(id,decision); setMsg(`Order ${decision==='approve'?'approved — sent to kitchen':'rejected and refunded'}.`); await load(); }catch(e){ setMsg(errMsg(e)); } };
  return (<DoctorLayout>
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    <div className="grid lg:grid-cols-3 gap-5 items-start">
      <div><h2 className="font-bold mb-3">My patients</h2><PatientList patients={patients} selected={selected} onSelect={setSelected}/></div>
      <div className="space-y-5"><DietProfileForm patient={selected} onSave={saveDiet}/><IntakeHistoryModal intake={intake}/></div>
      <ApprovalQueue approvals={approvals} onDecide={decide}/>
    </div>
  </DoctorLayout>);
}
