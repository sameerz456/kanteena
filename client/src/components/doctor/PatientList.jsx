export default function PatientList({patients,selected,onSelect}){
  return <div className="space-y-2">{patients.map(p=>
    <button key={p._id} onClick={()=>onSelect(p)} className={`w-full text-left card !p-4 ${selected?._id===p._id?'ring-2 ring-brand-500':''}`}>
      <div className="font-semibold">{p.name}</div>
      <div className="text-sm text-slate-500">{p.loginIdentifier} · {p.wardNode} {p.bedLabel||''}</div>
      <div className="text-xs mt-1"><span className="badge bg-amber-50 text-amber-700">{p.dietProfile?.dietType||'No diet'}</span>{p.isMedicationScheduledMeal && <span className="badge bg-red-50 text-red-700 ml-1">Medication meal</span>}</div>
    </button>)}
    {!patients.length && <div className="card text-slate-500">No assigned patients.</div>}
  </div>;
}
