import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import AvatarUpload from '../components/common/AvatarUpload.jsx';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { errMsg } from '../services/api.js';
export default function AccountSettingsPage({embedded=false}){
  const {user,logout}=useAuth(); const navigate=useNavigate();
  const [f,setF]=useState({currentPassword:'',newPassword:'',confirmPassword:''}); const [msg,setMsg]=useState('');
  const change=async(e)=>{ e.preventDefault();
    if(f.newPassword!==f.confirmPassword){ setMsg('New passwords do not match'); return; }
    try{ await api.patch('/auth/change-password',{currentPassword:f.currentPassword,newPassword:f.newPassword}); setMsg('Password/PIN changed successfully.'); }catch(err){ setMsg(errMsg(err)); } };
  return (<div className={embedded?"":"min-h-screen"}>{!embedded && <Navbar/>}<main className="max-w-3xl mx-auto px-4 py-8 space-y-5">
    <h1 className="text-2xl font-bold">Account Settings</h1>
    <AvatarUpload/>
    <form onSubmit={change} className="card space-y-3"><h2 className="font-bold">Change password</h2>
      <label><span className="label">Current password / PIN</span><input required type="password" className="input" value={f.currentPassword} onChange={e=>setF({...f,currentPassword:e.target.value})}/></label>
      <label><span className="label">New Password / PIN</span><input required type="password" className="input" value={f.newPassword} onChange={e=>setF({...f,newPassword:e.target.value})}/></label>
      {msg && <div className="text-sm text-slate-600">{msg}</div>}
      <label><span className="label">Confirm New Password / PIN</span><input required type="password" className="input" value={f.confirmPassword} onChange={e=>setF({...f,confirmPassword:e.target.value})}/></label>
      <button className="btn-primary">Change password</button></form>
    <form onSubmit={async e=>{e.preventDefault();
      try{ await api.patch('/auth/recovery-pin',{currentPassword:f.currentPassword,recoveryPin:f.newRecoveryPin}); setMsg('Recovery PIN updated.'); }
      catch(err){ setMsg(errMsg(err)); }}} className="card space-y-3">
      <h2 className="font-bold">My Recovery PIN</h2>
      <label><span className="label">Current Password / PIN</span><input required type="password" className="input" value={f.currentPassword} onChange={e=>setF({...f,currentPassword:e.target.value})}/></label>
      <label><span className="label">My Recovery PIN (4–6 digits)</span><input required maxLength={6} inputMode="numeric" pattern="[0-9]{4,6}" className="input font-mono" value={f.newRecoveryPin||''} onChange={e=>setF({...f,newRecoveryPin:e.target.value})}/></label>
      <button className="btn-primary">Update Recovery PIN</button></form>
    <div className="card"><button className="btn-ghost text-red-700" onClick={async()=>{await logout();navigate('/login');}}>Logout</button></div>
  </main></div>);
}
