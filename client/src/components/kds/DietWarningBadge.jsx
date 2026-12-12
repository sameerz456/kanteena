export default function DietWarningBadge({badge}){
  const danger=/STRICT|ONLY/.test(badge||'');
  return <span className={`badge ${danger?'bg-red-600 text-white':'bg-slate-200 text-slate-700'}`}>{badge||'STANDARD DIET'}</span>;
}
