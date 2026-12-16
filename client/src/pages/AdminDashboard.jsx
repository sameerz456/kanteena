import { useCallback,useEffect,useState } from 'react';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import MenuFormModal from '../components/admin/MenuFormModal.jsx';
import CashierTopUpPanel from '../components/admin/CashierTopUpPanel.jsx';
import AuditLedgerTable from '../components/admin/AuditLedgerTable.jsx';
import { menuService } from '../services/menuService.js';
import { walletService } from '../services/walletService.js';
import { kdsService } from '../services/kdsService.js';
import { errMsg } from '../services/api.js';
import { formatCurrency } from '../utils/format.js';
export default function AdminDashboard({section='menu'}){
  const [items,setItems]=useState([]); const [users,setUsers]=useState([]);
  const [modalOpen,setModalOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [audit,setAudit]=useState(null); const [msg,setMsg]=useState('');
  const load=useCallback(async()=>{
    try{ const [m,u]=await Promise.all([menuService.list(),kdsService.adminUsers()]);
      setItems(m.data.items); setUsers(u.data.users); }
    catch(e){ setMsg(errMsg(e)); }
  },[]);
  useEffect(()=>{load();},[load]);
  const saveMenu=async(form)=>{
    try{
      const {_id,createdAt,updatedAt,__v,locked,lockReason,...data}=form;
      if(editing) await menuService.update(editing._id,data); else await menuService.create(data);
      setModalOpen(false); setEditing(null); setMsg('Menu saved.'); await load();
    }catch(e){ setMsg(errMsg(e)); }
  };
  const remove=async(item)=>{ try{ await menuService.remove(item._id); setMsg(`${item.name} hidden (isAvailable=false).`); await load(); }catch(e){ setMsg(errMsg(e)); } };
  const topUp=async(data)=>{ try{ const r=await walletService.topup(data); setMsg(`Top-up done. New balance ${formatCurrency(r.data.newBalance)}.`); await load(); }catch(e){ setMsg(errMsg(e)); } };
  const runAudit=async(userId)=>{ try{ const r=await walletService.audit(userId); setAudit(r.data); }catch(e){ setMsg(errMsg(e)); } };
  return (<AdminLayout>
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    <div className="grid lg:grid-cols-3 gap-5 items-start">
      {section==='menu' && <section className="lg:col-span-2 card">
        <div className="flex justify-between items-center mb-3"><h2 className="font-bold">Menu management</h2>
        <button className="btn-primary" onClick={()=>{setEditing(null);setModalOpen(true);}}>Add item</button></div>
        <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th className="py-2">Name</th><th>Price</th><th>Stock</th><th>Sugar</th><th>Available</th><th></th></tr></thead>
        <tbody>{items.map(i=><tr key={i._id} className="border-t border-slate-100"><td className="py-2 font-medium">{i.name}<div className="text-xs text-slate-500">{i.category} · {i.texture}</div></td>
          <td>{formatCurrency(i.price)}</td><td>{i.stockCount}</td><td>{i.nutritionVector.sugar}g</td><td>{i.isAvailable?'Yes':'No'}</td>
          <td className="whitespace-nowrap"><button className="btn-ghost px-2 py-1 mr-1" onClick={()=>{setEditing(i);setModalOpen(true);}}>Edit</button>
          <button className="btn-ghost px-2 py-1 text-red-600" onClick={()=>remove(i)}>Hide</button></td></tr>)}</tbody></table></div>
      </section>}
      <div className="space-y-5">{section==='cashier' && <CashierTopUpPanel users={users} onTopUp={topUp}/>}{section==='audit' && <AuditLedgerTable users={users} onAudit={runAudit} audit={audit}/>}</div>
    </div>
    <MenuFormModal open={modalOpen} item={editing} onClose={()=>setModalOpen(false)} onSave={saveMenu}/>
  </AdminLayout>);
}
