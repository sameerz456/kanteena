import { formatCurrency } from '../../utils/format.js';
export default function IntakeHistoryModal({intake}){
  if(!intake) return <div className="card text-slate-500">Select a patient to view intake.</div>;
  const t=intake.totals;
  return (<div className="card space-y-3"><h2 className="font-bold">Intake — {intake.patient.name}</h2>
    {(intake.lowIntakeAlerts||[]).length>0 && <div className="bg-red-50 text-red-700 rounded-xl px-3 py-2 text-sm font-semibold">⚠ Insulin patient ate &lt;50% on {intake.lowIntakeAlerts.length} tray(s) — review hypoglycemia risk.</div>}
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-sm">
      {[['Orders',t.orders],['Calories',t.calories],['Protein',t.protein+'g'],['Sugar',t.sugar+'g'],['Spent',formatCurrency(t.spent)]].map(([k,v])=>
      <div key={k} className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-500">{k}</div><div className="font-bold">{v}</div></div>)}
    </div>
    <div className="text-sm space-y-1 max-h-48 overflow-auto">{intake.orders.map(o=><div key={o._id} className="flex justify-between border-b border-slate-100 py-1"><span>{o.ticketNumber} · {o.status}</span><span>{formatCurrency(o.totalAmount)}</span></div>)}</div>
  </div>);
}
