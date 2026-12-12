import { formatCurrency,formatDate } from '../../utils/format.js';
const steps=['Queued','Preparing','DietVerified','Ready','Completed'];
export default function OrderTracker({orders}){
  if(!orders.length) return <div className="card text-slate-500">No orders yet.</div>;
  return <div className="space-y-3">{orders.map(o=>{
    const idx=o.status==='OutForDelivery'?3:steps.indexOf(o.status);
    return (<div key={o._id} className="card">
      <div className="flex flex-wrap justify-between gap-2"><div><span className="font-bold">{o.ticketNumber}</span> <span className="badge bg-brand-50 text-brand-700">{o.status}</span> <span className="badge bg-amber-50 text-amber-700">{o.dietWarningBadge}</span></div><span className="font-semibold">{formatCurrency(o.totalAmount)}</span></div>
      <div className="text-sm text-slate-600 mt-1">{o.items.map(i=>`${i.name} ×${i.quantity}`).join(', ')} · {o.orderType} → {o.destinationNode} · {formatDate(o.createdAt)}</div>
      {o.status==='PendingApproval' && <p className="text-sm text-amber-700 mt-2">Waiting for your doctor to approve this off-plan order.</p>}
      {o.status==='Rejected' && <p className="text-sm text-red-700 mt-2">Rejected and refunded to your wallet.</p>}
      {idx>=0 && <div className="flex gap-1 mt-3">{steps.map((s,i)=><div key={s} className="flex-1"><div className={`h-2 rounded ${i<=idx?'bg-brand-500':'bg-slate-200'}`}/><div className="text-[11px] mt-1 text-slate-500">{o.status==='OutForDelivery'&&i===3?'OutForDelivery':s}</div></div>)}</div>}
    </div>);})}
  </div>;
}
