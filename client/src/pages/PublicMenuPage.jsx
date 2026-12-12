import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import api from '../services/api.js';
export default function PublicMenuPage(){
  const [items,setItems]=useState([]);
  useEffect(()=>{ api.get('/menu/public').then(r=>setItems(r.data.items)).catch(()=>setItems([])); },[]);
  return (<div className="min-h-screen"><Navbar/><main className="max-w-7xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-2">Hospital Menu</h1>
    <p className="text-slate-500 mb-6">Browse dishes, prices and nutrition — no login needed. Order after signing in.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{items.map(i=>(
      <div key={i._id} className="card">
        {i.imageUrl ? <img src={`http://localhost:5000${i.imageUrl}`} alt={i.name} className="h-32 w-full object-cover rounded-xl mb-3"/>
        : <div className="h-32 rounded-xl bg-[#ECFDF5] flex items-center justify-center mb-3"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#059669"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg></div>}
        <div className="flex justify-between"><h3 className="font-semibold">{i.name}</h3><span className="font-mono font-semibold">₹{i.price}</span></div>
        <p className="text-sm text-slate-500">{i.description}</p>
        <div className="flex flex-wrap gap-1 mt-2 text-xs">
          <span className="badge bg-slate-100">{i.category}</span><span className="badge bg-[#ECFDF5] text-[#059669]">{i.texture}</span>
          <span className="badge bg-slate-100 font-mono">{i.nutritionVector.calories} kcal · P{i.nutritionVector.protein}g · Sugar {i.nutritionVector.sugar}g</span>
          {(i.tags||[]).map(t=><span key={t} className="badge bg-[#FFFBEB] text-[#D97706]">{t}</span>)}
        </div>
        <Link to="/login" className="btn-primary w-full mt-4">Order</Link>
      </div>))}</div>
  </main></div>);
}
