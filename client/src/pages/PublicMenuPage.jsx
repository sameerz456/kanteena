import { useEffect,useMemo,useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import api,{assetUrl,errMsg} from '../services/api.js';

const SORTS=[
  {id:'featured',label:'Featured'},
  {id:'price-asc',label:'Price: low to high'},
  {id:'price-desc',label:'Price: high to low'},
  {id:'protein-desc',label:'Most protein'},
  {id:'calories-asc',label:'Fewest calories'},
  {id:'sugar-asc',label:'Least sugar'},
];

export default function PublicMenuPage(){
  const [items,setItems]=useState([]);
  const [status,setStatus]=useState('loading'); // loading | ready | error
  const [error,setError]=useState('');
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('All');
  const [sort,setSort]=useState('featured');

  const load=()=>{
    setStatus('loading'); setError('');
    api.get('/menu/public')
      .then(r=>{ setItems(r.data.items||[]); setStatus('ready'); })
      .catch(e=>{ setError(errMsg(e)); setStatus('error'); });
  };
  useEffect(load,[]);

  const categories=useMemo(
    ()=>['All',...new Set(items.map(i=>i.category).filter(Boolean))],
    [items],
  );

  const visible=useMemo(()=>{
    const q=query.trim().toLowerCase();
    const filtered=items.filter(i=>
      (category==='All'||i.category===category) &&
      (!q || [i.name,i.description,i.category,...(i.tags||[])]
        .join(' ').toLowerCase().includes(q)),
    );
    const by={
      'price-asc':(a,b)=>a.price-b.price,
      'price-desc':(a,b)=>b.price-a.price,
      'protein-desc':(a,b)=>(b.nutritionVector?.protein||0)-(a.nutritionVector?.protein||0),
      'calories-asc':(a,b)=>(a.nutritionVector?.calories||0)-(b.nutritionVector?.calories||0),
      'sugar-asc':(a,b)=>(a.nutritionVector?.sugar||0)-(b.nutritionVector?.sugar||0),
    }[sort];
    return by ? [...filtered].sort(by) : filtered;
  },[items,query,category,sort]);

  return (<div className="min-h-screen mesh"><Navbar/><main className="max-w-7xl mx-auto px-4 py-8">
    <section className="bento mb-8 reveal" aria-label="MediBite highlights">
      <div className="tile-hero">
        <p className="badge bg-white/15 text-teal-50 mb-4">Hospital canteen · diet-aware</p>
        <h1 className="display-xl">Food that<br/>follows<br/>the prescription.</h1>
        <p className="mt-4 text-teal-50/90 max-w-sm">Browse dishes, prices and nutrition — no login needed. Patients see only what their doctor allows.</p>
        <Link to="/signup" className="btn mt-6 bg-white text-[#0F766E] font-semibold">Create customer account</Link>
      </div>
      <div className="tile-mint flex flex-col justify-between"><span className="text-3xl">🍽️</span><p className="text-4xl font-extrabold font-display">{items.length||'—'}</p><p className="text-sm text-black/80 mt-1">dishes on today’s menu</p></div>
      <div className="tile-dark flex flex-col justify-between"><span className="text-3xl">⚡</span><p className="text-sm text-white/85">Kitchen queue</p><p className="font-display font-bold text-xl mt-1">Live SJF + Aging</p><p className="text-sm text-white/85 mt-1">Shortest jobs first, nobody starves.</p></div>
      <div className="tile-amber tile-wide flex flex-col justify-between"><span className="text-3xl">🩺</span><p className="font-display font-bold text-xl">Doctor-set diet locks</p><p className="text-sm text-black/80 mt-1">Sugar, sodium, texture, allergy and drug–food checks on every dish.</p></div>
      <div className="tile-glass flex flex-col justify-between"><span className="text-3xl">👛</span><p className="font-display font-bold text-xl">Wallet + PIN</p><p className="text-sm text-black/80 mt-1">Prepaid wallet, personal recovery PIN.</p></div>
      <div className="tile-glass tile-wide flex flex-col justify-between"><span className="text-3xl">🥗</span><p className="font-display font-bold text-xl">Optimal tray</p><p className="text-sm text-black/80 mt-1">0/1 Knapsack picks the safest combo.</p></div>
    </section>
    <h2 className="text-3xl font-bold mb-2">Hospital Menu</h2>
    <p className="text-slate-500 mb-6">Search, filter and sort — order after signing in.</p>

    <div className="flex flex-col sm:flex-row gap-3 mb-4">
      <input
        className="input flex-1" type="search" value={query}
        onChange={e=>setQuery(e.target.value)}
        placeholder="Search dishes, tags, categories…" aria-label="Search menu"
      />
      <select className="input sm:w-56" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort menu">
        {SORTS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
    </div>
    <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter by category">
      {categories.map(c=>(
        <button key={c} type="button" onClick={()=>setCategory(c)} aria-pressed={category===c}
          className={`badge px-3 py-1.5 ${category===c?'bg-[#0D9488] text-white':'bg-slate-100 text-black/80 hover:bg-slate-200'}`}>
          {c}
        </button>
      ))}
    </div>

    {status==='loading' && (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
        {[0,1,2,3,4,5].map(n=>(
          <div key={n} className="card animate-pulse">
            <div className="h-32 rounded-xl bg-slate-100 mb-3"/>
            <div className="h-4 w-2/3 rounded bg-slate-100 mb-2"/>
            <div className="h-3 w-full rounded bg-slate-100"/>
          </div>
        ))}
      </div>
    )}

    {status==='error' && (
      <div className="card text-center py-10">
        <p className="font-semibold mb-1">Couldn’t load the menu</p>
        <p className="text-sm text-slate-500 mb-4">{error}</p>
        <button type="button" className="btn-primary px-5" onClick={load}>Retry</button>
      </div>
    )}

    {status==='ready' && visible.length===0 && (
      <div className="card text-center py-10">
        <p className="font-semibold mb-1">No dishes match</p>
        <p className="text-sm text-slate-500 mb-4">Try a different search or category.</p>
        <button type="button" className="btn-primary px-5"
          onClick={()=>{ setQuery(''); setCategory('All'); }}>Clear filters</button>
      </div>
    )}

    {status==='ready' && visible.length>0 && (
      <>
      <p className="text-sm text-slate-500 mb-3">{visible.length} dish{visible.length===1?'':'es'}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{visible.map(i=>{
        const soldOut=i.isAvailable===false||i.stockCount===0;
        return (
        <div key={i._id} className={`card flex flex-col h-full ${soldOut?'opacity-60':''}`}>
          {i.imageUrl ? <img src={assetUrl(i.imageUrl)} alt={i.name} className="h-32 w-full object-cover rounded-xl mb-3"/>
          : <div className="h-32 rounded-xl bg-[#ECFDF5] flex items-center justify-center mb-3"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#059669"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg></div>}
          <div className="flex justify-between"><h3 className="font-semibold">{i.name}</h3><span className="font-mono font-semibold">₹{i.price}</span></div>
          <p className="text-sm text-slate-500">{i.description}</p>
          <div className="flex flex-wrap gap-1 mt-2 text-xs">
            <span className="badge bg-slate-100">{i.category}</span><span className="badge bg-[#ECFDF5] text-[#059669]">{i.texture}</span>
            <span className="badge bg-slate-100 font-mono">{i.nutritionVector.calories} kcal · P{i.nutritionVector.protein}g · Sugar {i.nutritionVector.sugar}g</span>
            {(i.tags||[]).map(t=><span key={t} className="badge bg-[#FFD02E] text-black">{t.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase())}</span>)}
            {soldOut && <span className="badge bg-[#FEF2F2] text-[#DC2626]">Sold out</span>}
          </div>
          {soldOut
            ? <span className="btn w-full mt-4 bg-slate-100 text-white/85 cursor-not-allowed" aria-disabled="true">Sold out</span>
            : <Link to="/login" className="btn-primary w-full mt-auto pt-2">Order</Link>}
        </div>);})}</div>
      </>
    )}
  </main><footer className="border-t-[3px] border-black bg-[#111] text-[#FFF6E5] mt-12"><div className="max-w-7xl mx-auto px-4 py-8 flex flex-wrap justify-between gap-4"><b>MediBite KDS</b><span className="text-sm">Food that follows the prescription · Hospital canteen, diet-aware</span></div></footer></div>);
}
