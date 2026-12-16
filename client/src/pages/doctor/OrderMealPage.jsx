import { useEffect, useState } from 'react';
import DoctorLayout from '../../components/layout/DoctorLayout.jsx';
import { doctorService } from '../../services/doctorService.js';
import { menuService } from '../../services/menuService.js';
import api, { errMsg } from '../../services/api.js';
export default function OrderMealPage() {
  const [patients,setPatients]=useState([]); const [items,setItems]=useState([]);
  const [patientId,setPatientId]=useState(''); const [cart,setCart]=useState({}); const [msg,setMsg]=useState('');
  useEffect(()=>{
    doctorService.patients().then(r=>{setPatients(r.data.patients);setPatientId(r.data.patients[0]?._id||'');}).catch(e=>setMsg(errMsg(e)));
    menuService.list().then(r=>setItems(r.data.items||[])).catch(e=>setMsg(errMsg(e)));
  },[]);
  const total=Object.entries(cart).reduce((s,[id,q])=>s+(items.find(i=>i._id===id)?.price||0)*q,0);
  const submit=async()=>{
    const orderItems=Object.entries(cart).filter(([,q])=>q>0).map(([menuItemId,quantity])=>({menuItemId,quantity}));
    if(!patientId||!orderItems.length){setMsg('Select a patient and at least one dish.');return;}
    try{ const r=await api.post('/orders/doctor-order',{patientId,orderType:'delivery',items:orderItems});
      setMsg(`Order placed for patient — ticket ${r.data.order.ticketNumber} (${r.data.order.status})`); setCart({});
    }catch(e){ setMsg(errMsg(e)); }
  };
  return (<DoctorLayout>
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    <div className="card space-y-4"><h2 className="font-bold text-lg">Order Meal for Patient</h2>
      <label><span className="label">Patient</span>
        <select className="input" value={patientId} onChange={e=>setPatientId(e.target.value)}>
          {patients.map(p=><option key={p._id} value={p._id}>{p.name} · {p.loginIdentifier} · {p.wardNode} {p.bedLabel||''}</option>)}
        </select></label>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{items.map(i=>(
        <div key={i._id} className="card !p-4">
          <div className="flex justify-between"><b>{i.name}</b><span className="font-mono">₹{i.price}</span></div>
          <p className="text-xs text-slate-500">{i.category} · {i.nutritionVector.calories} kcal · Sugar {i.nutritionVector.sugar}g</p>
          <div className="flex items-center gap-2 mt-3">
            <button className="btn-ghost px-3" onClick={()=>setCart({...cart,[i._id]:Math.max(0,(cart[i._id]||0)-1)})}>−</button>
            <span className="font-mono w-6 text-center">{cart[i._id]||0}</span>
            <button className="btn-ghost px-3" onClick={()=>setCart({...cart,[i._id]:(cart[i._id]||0)+1})}>+</button>
          </div></div>))}</div>
      <div className="flex justify-between items-center"><b>Total ₹{total}</b>
        <button className="btn-primary" onClick={submit}>Place order for patient</button></div>
    </div></DoctorLayout>);
}
