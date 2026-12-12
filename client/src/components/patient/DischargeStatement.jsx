import { formatCurrency,formatDate } from '../../utils/format.js';
export default function DischargeStatement({statement}){
  if(!statement) return null;
  return (<div className="card space-y-3"><h2 className="font-bold">Discharge wallet statement</h2>
    <div className="grid grid-cols-3 gap-3 text-center">
      <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-500">Balance</div><div className="font-bold">{formatCurrency(statement.walletBalance)}</div></div>
      <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-500">Total spent</div><div className="font-bold">{formatCurrency(statement.totalSpent)}</div></div>
      <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-slate-500">Total top-up</div><div className="font-bold">{formatCurrency(statement.totalTopup)}</div></div>
    </div>
    <div className="max-h-64 overflow-auto text-sm space-y-1">{statement.transactions.map(t=>
      <div key={t._id} className="flex justify-between border-b border-slate-100 py-1"><span>{formatDate(t.createdAt)} · {t.type} · {t.remarks}</span><span className={t.type==='debit'?'text-red-600':'text-brand-700'}>{t.type==='debit'?'−':'+'}{formatCurrency(t.amount)}</span></div>)}
    </div></div>);
}
