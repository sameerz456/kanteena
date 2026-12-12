import DietWarningBadge from './DietWarningBadge.jsx';
import StatusAdvanceButton from './StatusAdvanceButton.jsx';
import { formatCurrency } from '../../utils/format.js';
export default function TicketCard({order,rank,onAdvance}){
  const urgent=order.priorityScore<25;
  return (<div className={`card space-y-3 border-t-4 ${urgent?'border-t-red-500':'border-t-brand-500'}`}>
    <div className="flex justify-between gap-2"><div><div className="font-bold text-lg">#{rank} {order.ticketNumber}</div><div className="text-xs text-slate-500 capitalize">{order.customerRole} · {order.orderType} → {order.destinationNode}{order.bedLabel?` · ${order.bedLabel}`:''}</div></div>
    <div className="text-right"><div className={`font-bold ${urgent?'text-red-600':'text-brand-700'}`}>P {order.priorityScore}</div><div className="text-xs text-slate-500">wait {order.waitMinutes}m · prep {order.maxPrepTimeMins}m</div></div></div>
    <DietWarningBadge badge={order.dietWarningBadge}/> <span className="badge bg-sky-50 text-sky-700">{order.status}</span>
    <ul className="text-sm space-y-1">{order.items.map((i,idx)=><li key={idx} className="flex justify-between"><span>{i.name} ×{i.quantity}{i.isRestrictedOverride?' ⚠ override':''}</span><span>{formatCurrency(i.unitPrice*i.quantity)}</span></li>)}</ul>
    <StatusAdvanceButton order={order} onAdvance={onAdvance}/>
  </div>);
}
