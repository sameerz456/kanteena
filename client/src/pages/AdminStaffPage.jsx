import { useEffect,useState } from 'react';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import api from '../services/api.js';
import { errMsg } from '../services/api.js';
export default function AdminStaffPage(){
  const [f,setF]=useState({role:'doctor',fullName:'',staffId:'',email:'',specialization:'',password:'',recoveryPin:''});
  const [msg,setMsg]=useState(''); const [users,setUsers]=useState([]); const [resetUser,setResetUser]=useState(null); const [newPw,setNewPw]=useState('');
  useEffect(()=>{ api.get('/admin/users').then(r=>setUsers(r.data.users||[])).catch(()=>{}); },[msg]);
  const set=(k)=>(e)=>setF({...f,[k]:e.target.value});
  const submit=async(e)=>{ e.preventDefault();
    try{ await api.post('/admin/staff',{...f,specialization:f.specialization||undefined}); setMsg(`${f.role} account created for ${f.fullName}.`); }
    catch(err){ setMsg(errMsg(err)); } };
  return (<AdminLayout><form onSubmit={submit} className="card max-w-lg space-y-3">
    <h2 className="font-bold text-lg">Create Doctor / Staff Account</h2>
    <label><span className="label">Role</span><select className="input" value={f.role} onChange={set('role')}>
      <option value="doctor">Doctor</option><option value="kitchen">Kitchen Staff</option><option value="admin">Admin</option></select></label>
    {['fullName','staffId','email','specialization'].map(k=><label key={k}><span className="label capitalize">{k}</span><input required={k!=='specialization'} className="input" value={f[k]} onChange={set(k)}/></label>)}
    <label><span className="label">Initial Recovery PIN (4–6 digits)</span>
      <span className="flex gap-2">type="password" <input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" type="password" className="input font-mono" value={f.recoveryPin} onChange={set('recoveryPin')}/>
      <button type="button" className="btn-ghost whitespace-nowrap" onClick={()=>setF({...f,recoveryPin:String(Math.floor(100000+Math.random()*900000))})}>Generate Unique PIN</button></span></label>
    <label><span className="label">Strong password</span><input required type="password" className="input" value={f.password} onChange={set('password')}/></label>
    {msg && <div className="text-sm">{msg}</div>}
    <button className="btn-primary w-full">Create account</button></form>
    <section className="card mt-5"><h2 className="font-bold mb-3">All users</h2>
      <div className="space-y-2">{users.map(u=><div key={u._id} className="flex justify-between items-center border-b border-slate-100 py-2">
        <span className="text-sm"><b>{u.name}</b> · <span className="capitalize">{u.role}</span> · {u.loginIdentifier}</span>
        <button className="btn-ghost text-sm" onClick={()=>setResetUser(u)}>Reset Credentials</button></div>)}</div>
    </section>
    {resetUser && (<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <form className="card max-w-md w-full space-y-3" onSubmit={async e=>{e.preventDefault();
        try{ await api.patch(`/admin/users/${resetUser._id}/reset-password`,{newPassword:newPw}); setMsg(`Password reset for ${resetUser.name}.`); setResetUser(null); }
        catch(err){ setMsg(errMsg(err)); }}}>
        <h3 className="font-bold">Reset Password — {resetUser.name}</h3>
        <label><span className="label">New temporary Password / PIN</span><input required type="password" className="input" value={newPw} onChange={e=>setNewPw(e.target.value)}/></label>
        <div className="flex gap-2"><button className="btn-primary flex-1">Reset</button>
        <button type="button" className="btn-ghost flex-1" onClick={()=>setResetUser(null)}>Cancel</button></div>
      </form></div>)}
  </AdminLayout>);
}
