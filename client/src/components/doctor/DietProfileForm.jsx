import { useEffect,useState } from 'react';
const PRESETS={
 'Diabetic / Low-Sugar':{restrictions:['high_sugar','fried'],forbiddenAllergens:['peanuts'],allowedTextures:['soft','regular'],maxSugar:6,maxSodium:600,maxCalories:600,targetVector:{calories:400,protein:28,sugar:3,sodium:350}},
 'Low-Sodium / Cardiac':{restrictions:['high_sodium','fried'],forbiddenAllergens:[],allowedTextures:['soft','regular'],maxSugar:20,maxSodium:400,maxCalories:600,targetVector:{calories:400,protein:25,sugar:8,sodium:250}},
 'Liquid / Soft Post-Op':{restrictions:['fried','spicy'],forbiddenAllergens:[],allowedTextures:['liquid','soft'],maxSugar:20,maxSodium:800,maxCalories:500,targetVector:{calories:250,protein:15,sugar:5,sodium:300}},
 'High-Protein':{restrictions:[],forbiddenAllergens:[],allowedTextures:['liquid','soft','regular'],maxSugar:25,maxSodium:900,maxCalories:800,targetVector:{calories:550,protein:45,sugar:10,sodium:500}},
 'Regular':{restrictions:[],forbiddenAllergens:[],allowedTextures:['liquid','soft','regular'],maxSugar:50,maxSodium:1500,maxCalories:1000,targetVector:{calories:500,protein:25,sugar:15,sodium:600}}
};
export default function DietProfileForm({patient,onSave}){
  const [form,setForm]=useState(null);
  useEffect(()=>{ if(patient) setForm(patient.dietProfile?{...patient.dietProfile}:{dietType:'Regular',...PRESETS.Regular}); },[patient?._id]);
  if(!patient||!form) return <div className="card text-slate-500">Select a patient to assign a diet profile.</div>;
  const set=(k,v)=>setForm({...form,[k]:v});
  const applyPreset=(dietType)=>setForm({dietType,...PRESETS[dietType]});
  const num=(label,key)=>(<label><span className="label">{label}</span><input type="number" className="input" value={form[key]} onChange={e=>set(key,Number(e.target.value))}/></label>);
  const vec=(label,key)=>(<label><span className="label">{label}</span><input type="number" className="input" value={form.targetVector[key]} onChange={e=>set('targetVector',{...form.targetVector,[key]:Number(e.target.value)})}/></label>);
  return (<form className="card space-y-4" onSubmit={e=>{e.preventDefault();onSave(patient._id,{...form,clinicalNotes:form.clinicalNotes||undefined});}}>
    <h2 className="font-bold">Diet profile — {patient.name}</h2>
    <label><span className="label">Diet type (preset)</span><select className="input" value={form.dietType} onChange={e=>applyPreset(e.target.value)}>{Object.keys(PRESETS).map(k=><option key={k}>{k}</option>)}</select></label>
    <div className="grid grid-cols-3 gap-3">{num('Max sugar (g)','maxSugar')}{num('Max sodium (mg)','maxSodium')}{num('Max calories','maxCalories')}</div>
    <div><div className="label">Target nutrition vector</div><div className="grid grid-cols-4 gap-3">{vec('Calories','calories')}{vec('Protein','protein')}{vec('Sugar','sugar')}{vec('Sodium','sodium')}</div></div>
    <label><span className="label">Restrictions (comma separated)</span><input className="input" value={(form.restrictions||[]).join(', ')} onChange={e=>set('restrictions',e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}/></label>
    <label><span className="label">Forbidden allergens (comma separated)</span><input className="input" value={(form.forbiddenAllergens||[]).join(', ')} onChange={e=>set('forbiddenAllergens',e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}/></label>
    <div><span className="label">Allowed textures</span><div className="flex gap-4">{['liquid','soft','regular'].map(t=>
      <label key={t} className="flex items-center gap-1 capitalize"><input type="checkbox" checked={form.allowedTextures.includes(t)} onChange={e=>set('allowedTextures',e.target.checked?[...form.allowedTextures,t]:form.allowedTextures.filter(x=>x!==t))}/>{t}</label>)}</div></div>
    <label><span className="label">Medications (comma separated, encrypted)</span><input className="input" placeholder="Warfarin, Insulin, ACE Inhibitors, Metformin" value={(form.medications||[]).join(', ')} onChange={e=>set('medications',e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}/></label>
    <label className="flex items-center gap-2 font-semibold text-red-700"><input type="checkbox" checked={Boolean(form.isNPO)} onChange={e=>set('isNPO',e.target.checked)}/> Emergency NPO (Nil Per Os) freeze</label>
    {form.isNPO && <label><span className="label">NPO reason (encrypted)</span><input className="input" value={form.npoReason||''} onChange={e=>set('npoReason',e.target.value)}/></label>}
    <button className="btn-primary w-full">Save diet profile</button>
  </form>);
}
