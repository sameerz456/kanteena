import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { formatCurrency } from '../../utils/format.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);
const COLORS=['#00C2A8','#FFD02E','#FF90E8','#B8F135','#111111','#FF6B35','#4CC9F0','#F72585','#7209B7','#06D6A0'];
export default function IntakeHistoryModal({intake}){
  if(!intake) return <div className="card text-slate-500">Select a patient to view intake.</div>;
  const t=intake.totals; const foods=intake.foodBreakdown||[];
  const bar={labels:foods.map(f=>f.name),datasets:[
    {label:'Calories (kcal)',data:foods.map(f=>f.calories),backgroundColor:COLORS,borderColor:'#111',borderWidth:2},
    {label:'Protein (g)',data:foods.map(f=>f.protein),backgroundColor:'#111'},
    {label:'Sugar (g)',data:foods.map(f=>f.sugar),backgroundColor:'#FF6B35'}]};
  const doughnut={labels:foods.map(f=>f.name),datasets:[{label:'Quantity ordered',data:foods.map(f=>f.quantity),backgroundColor:COLORS,borderColor:'#111',borderWidth:2}]};
  return (<div className="card space-y-4"><h2 className="font-bold">Intake — {intake.patient.name}</h2>
    {(intake.lowIntakeAlerts||[]).length>0 && <div className="bg-red-50 text-red-700 rounded-xl px-3 py-2 text-sm font-semibold">⚠ Insulin patient ate &lt;50% on {intake.lowIntakeAlerts.length} tray(s).</div>}
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-sm">
      {[['Orders',t.orders],['Calories',t.calories],['Protein',t.protein+'g'],['Sugar',t.sugar+'g'],['Spent',formatCurrency(t.spent)]].map(([k,v])=>
      <div key={k} className="bg-[#FFF6E5] border-2 border-black rounded-xl p-3"><div className="text-xs">{k}</div><div className="font-bold">{v}</div></div>)}
    </div>
    {foods.length>0 ? <>
      <div><h3 className="font-bold text-sm mb-2">Nutrition by food ordered</h3>
        <Bar data={bar} options={{responsive:true,plugins:{legend:{position:'bottom'}}}}/></div>
      <div className="max-w-sm mx-auto"><h3 className="font-bold text-sm mb-2 text-center">Share of every food ordered</h3>
        <Doughnut data={doughnut} options={{responsive:true,plugins:{legend:{position:'bottom'}}}}/></div>
    </> : <p className="text-sm text-slate-500">No food ordered yet — charts appear after the first order.</p>}
    <div className="text-sm space-y-1 max-h-48 overflow-auto">{intake.orders.map(o=><div key={o._id} className="flex justify-between border-b border-slate-100 py-1"><span>{o.ticketNumber} · {o.status}</span><span>{formatCurrency(o.totalAmount)}</span></div>)}</div>
  </div>);
}
