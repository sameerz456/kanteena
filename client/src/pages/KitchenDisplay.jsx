import { useCallback,useEffect,useState } from 'react';
import KitchenLayout from '../components/layout/KitchenLayout.jsx';
import TicketCard from '../components/kds/TicketCard.jsx';
import DeliveryRoutePanel from '../components/kds/DeliveryRoutePanel.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import { kdsService } from '../services/kdsService.js';
import { orderService } from '../services/orderService.js';
import { errMsg } from '../services/api.js';
import { useSocket } from '../hooks/useSocket.js';
export default function KitchenDisplay(){
  const {socket}=useSocket();
  const [queue,setQueue]=useState([]); const [route,setRoute]=useState(null);
  const [loading,setLoading]=useState(true); const [liftBlocked,setLiftBlocked]=useState(false); const [msg,setMsg]=useState('');
  const load=useCallback(async()=>{
    try{ const [q,r]=await Promise.all([kdsService.queue(),kdsService.route(liftBlocked)]);
      setQueue(q.data.queue); setRoute(r.data); }
    catch(e){ setMsg(errMsg(e)); } finally{ setLoading(false); }
  },[liftBlocked]);
  useEffect(()=>{load(); const t=setInterval(load,30000); return ()=>clearInterval(t);},[load]);
  useEffect(()=>{
    if(!socket) return;
    socket.on('kds:ticket-created',load); socket.on('kds:ticket-updated',load);
    return ()=>{socket.off('kds:ticket-created',load);socket.off('kds:ticket-updated',load);};
  },[socket,load]);
  const advance=async(order,nextStatus)=>{
    try{ await orderService.updateStatus(order._id,nextStatus); await load(); }
    catch(e){ setMsg(errMsg(e)); }
  };
  return (<KitchenLayout>
    <p className="text-sm text-slate-500 mb-4">Priority P = role weight + prep − 1.5 × wait. Lower = cook first. Aging prevents starvation.</p>
    {msg && <div className="card mb-4 !py-3 text-sm text-red-700">{msg}</div>}
    {loading?<LoadingSpinner/>:<>
      {!queue.length && <div className="card text-slate-500 mb-5">Queue is empty — new tickets appear here in real time.</div>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-5">
        {queue.map((o,i)=><TicketCard key={o._id} order={o} rank={i+1} onAdvance={advance}/>)}
      </div>
      <DeliveryRoutePanel route={route} liftBlocked={liftBlocked} onToggleLift={()=>setLiftBlocked(v=>!v)}/>
    </>}
  </KitchenLayout>);
}
