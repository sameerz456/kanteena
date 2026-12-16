import { Lock,Plus,Clock,Flame } from 'lucide-react';
import { formatCurrency } from '../../utils/format.js';
import { assetUrl } from '../../services/api.js';
const colors=['bg-emerald-100','bg-amber-100','bg-sky-100','bg-rose-100','bg-violet-100','bg-teal-100'];
export default function MenuItemCard({item,rank,score,onAdd}){
  const color=colors[(item.name.length)%colors.length];
  return (<div className={`card flex flex-col gap-3 ${item.locked?'opacity-80':''}`}>
    {item.imageUrl
      ? <img src={assetUrl(item.imageUrl)} alt={item.name} className="rounded-xl h-24 w-full object-cover"/>
      : <div className={`${color} rounded-xl h-24 flex items-center justify-center`}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-slate-600"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg></div>}
    <div className="flex items-start justify-between gap-2"><h3 className="font-semibold">{item.name}</h3><span className="font-bold text-brand-700">{formatCurrency(item.price)}</span></div>
    <p className="text-sm text-slate-600">{item.description}</p>
    <div className="flex flex-wrap gap-1 text-xs">
      <span className="badge bg-slate-100">{item.category}</span><span className="badge bg-slate-100 capitalize">{item.texture}</span>
      <span className="badge bg-slate-100"><Clock size={12} className="mr-1"/>{item.prepTimeMins} min</span>
      <span className="badge bg-orange-50 text-orange-700"><Flame size={12} className="mr-1"/>{item.nutritionVector.calories} kcal</span>
      {rank && <span className="badge bg-brand-600 text-white">#{rank} Recommended{score?` · ${(score*100).toFixed(0)}%`:''}</span>}
    </div>
    <div className="text-xs text-slate-500">Protein {item.nutritionVector.protein}g · Sugar {item.nutritionVector.sugar}g · Sodium {item.nutritionVector.sodium}mg · Stock {item.stockCount}</div>
    {item.locked
      ? <div className="space-y-2 mt-auto"><div className="flex items-center gap-2 text-sm font-medium text-red-700 bg-red-50 rounded-xl px-3 py-2"><Lock size={16}/>{item.lockReason?.startsWith('Restricted')?item.lockReason:`Restricted: ${item.lockReason}`}</div>
      <button onClick={()=>onAdd(item)} className="btn-ghost w-full">Request doctor approval</button></div>
      : <button disabled={!item.isAvailable||item.stockCount<1} onClick={()=>onAdd(item)} className="btn-primary mt-auto"><Plus size={16}/>Add to cart</button>}
  </div>);
}
