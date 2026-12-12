import { useState } from 'react';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import api from '../services/api.js';
import { errMsg } from '../services/api.js';
export default function AdminStaffPage(){
  const [f,setF]=useState({role:'doctor',fullName:'',staffId:'',email:'',specialization:'',password:''});
  const [msg,setMsg]=useState('');
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault();
    try{ await api.post('/admin/staff',{...f,specialization:f.specialization||undefined}); setMsg(`${f.role} account created for ${f.fullName}.`); }
    catch(err){ setMsg(errMsg(err)); } };
  return (<AdminLayout><form onSubmit={submit} className="card max-w-lg space-y-3">
    <h2 className="font-bold text-lg">Create Doctor / Staff Account</h2>
    <label><span className="label">Role</span><select className="input" value={f.role} onChange={set('role')}>
      <option value="doctor">Doctor</option><option value="kitchen">Kitchen Staff</option><option value="admin">Admin</option></select></label>
    {['fullName','staffId','email','specialization'].map(k=><label key={k}><span className="label capitalize">{k}</span><input required={k!=='specialization'} className="input" value={f[k]} onChange={set(k)}/></label>)}
    <label><span className="label">Strong password</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
    {msg && <div className="text-sm">{msg}</div>}
    <button className="btn-primary w-full">Create account</button></form></AdminLayout>);
}
