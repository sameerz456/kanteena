import { formatCurrency } from '../../utils/format.js';
export default function ApprovalQueue({approvals,onDecide}){
  return (<div className="card space-y-3"><h2 className="font-bold">Off-plan approval queue ({approvals.length})</h2>
  {!approvals.length && <p className="text-sm text-slate-500">No pending approvals.</p>}
  {approvals.map(o=>(<div key={o._id} className="border border-amber-200 bg-amber-50 rounded-xl p-3 space-y-2">
    <div className="font-semibold">{o.ticketNumber} · {formatCurrency(o.totalAmount)}</div>
    <div className="text-sm">{o.items.map(i=>`${i.name} ×${i.quantity}`).join(', ')}</div>
    <div className="text-xs text-red-700">{o.items.flatMap(i=>i.overrideViolations||[]).join('; ')}</div>
    <div className="flex gap-2"><button className="btn-primary" onClick={()=>onDecide(o._id,'approve')}>Approve</button>
    <button className="btn-ghost text-red-600" onClick={()=>onDecide(o._id,'reject')}>Reject + refund</button></div>
  </div>))}
  </div>);
}
