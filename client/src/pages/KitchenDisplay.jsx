import { useCallback,useEffect,useState } from 'react';
import KitchenLayout from '../components/layout/KitchenLayout.jsx';
import TicketCard from '../components/kds/TicketCard.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import { kdsService } from '../services/kdsService.js';
import { orderService } from '../services/orderService.js';
import { errMsg } from '../services/api.js';
import { useSocket } from '../hooks/useSocket.js';
export default function KitchenDisplay({section='queue'}){
  const {socket}=useSocket();
  const [queue,setQueue]=useState([]); const [groups,setGroups]=useState({});
  const [loading,setLoading]=useState(true); const [msg,setMsg]=useState(''); const [npoAlert,setNpoAlert]=useState('');
  const load=useCallback(async()=>{
    try{ const q=await kdsService.queue();
      setQueue(q.data.queue); setGroups(q.data.wardDeliveryGroups||{}); }
    catch(e){ setMsg(errMsg(e)); } finally{ setLoading(false); }
  },[]);
  useEffect(()=>{load(); const t=setInterval(load,30000); return ()=>clearInterval(t);},[load]);
  useEffect(()=>{
    if(!socket) return;
    socket.on('kds:ticket-created',load); socket.on('kds:ticket-updated',load); socket.on('npoRecall',(d)=>{setNpoAlert(`NPO RECALL: ${d.ticketNumber} — ${d.patientName||''} ${d.bedLabel||''} cancelled & refunded`); load();});
    return ()=>{socket.off('kds:ticket-created',load);socket.off('kds:ticket-updated',load);};
  },[socket,load]);
  const advance=async(order,nextStatus)=>{
    try{ await orderService.updateStatus(order._id,nextStatus); await load(); }
    catch(e){ setMsg(errMsg(e)); }
  };
  return (<KitchenLayout>
    <p className="text-sm text-slate-500 mb-4">Shortest Job First + Aging: P = role weight + prep − 1.5 × wait. Lower = cook first.</p>
    {msg && <div className="card mb-4 !py-3 text-sm text-red-700">{msg}</div>}
    {npoAlert && <div className="card mb-4 !py-3 text-sm font-bold bg-red-600 text-white">{npoAlert}</div>}
    {loading?<LoadingSpinner/>:<>
      {section==='queue' && !queue.length && <div className="card text-slate-500 mb-5">Queue is empty — new tickets appear here in real time.</div>}
      {section==='queue' && <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-5">
        {queue.map((o,i)=><TicketCard key={o._id} order={o} rank={i+1} onAdvance={advance}/>)}
      </div>}
      {section==='deliveries' && <section className="card"><h2 className="font-bold text-lg mb-3">Runner batching — Ready deliveries by ward</h2>
      {Object.entries(groups).filter(([,list])=>list.length).length===0
        ? <p className="text-sm text-slate-500">No Ready/OutForDelivery delivery tickets to batch yet.</p>
        : Object.entries(groups).filter(([,list])=>list.length).map(([ward,list])=>(
          <div key={ward} className="mb-3"><h3 className="font-semibold">{ward} — {list[0]?.bedLabel||'Bed'} ({list.length} ticket{list.length>1?'s':''})</h3>
          <ul className="text-sm text-slate-600">{list.map(o=><li key={o._id}>{o.ticketNumber} · {o.status} · {o.destinationNode} — {o.bedLabel||''}</li>)}</ul></div>))}
      </section>}
    </>}
  </KitchenLayout>);
}
