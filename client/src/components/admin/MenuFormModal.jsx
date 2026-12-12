import { useEffect,useState } from 'react';
import { compressImage } from '../../utils/imageCompress.js';
const blank={name:'',description:'',category:'Main Course',price:150,prepTimeMins:10,stockCount:20,texture:'regular',nutritionVector:{calories:400,protein:20,sugar:5,sodium:400},tags:[],allergens:[],isAvailable:true};
export default function MenuFormModal({open,item,onClose,onSave}){
  const [form,setForm]=useState(blank);
  useEffect(()=>{ if(open) setForm(item?{...item}:blank); },[open,item?._id]);
  if(!open) return null;
  const set=(k,v)=>setForm({...form,[k]:v});
  const vec=(k,v)=>set('nutritionVector',{...form.nutritionVector,[k]:Number(v)});
  return (<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-auto"><form className="card max-w-lg w-full space-y-3 my-8"
    onSubmit={e=>{e.preventDefault();onSave(form);}}>
    <h2 className="font-bold text-lg">{item?'Edit':'Add'} menu item</h2>
    <label><span className="label">Name</span><input required className="input" value={form.name} onChange={e=>set('name',e.target.value)}/></label>
    <label><span className="label">Dish photo</span><input type="file" accept="image/*" className="input" onChange={async e=>{const f=e.target.files[0]; if(f) set('photoDataUrl',await compressImage(f));}}/></label>
    {(form.photoDataUrl||form.imageUrl) && <img src={form.photoDataUrl||`http://localhost:5000${form.imageUrl}`} alt="Dish" className="h-24 w-full object-cover rounded-xl"/>}
    <label><span className="label">Description</span><input className="input" value={form.description||''} onChange={e=>set('description',e.target.value)}/></label>
    <div className="grid grid-cols-2 gap-3">
      <label><span className="label">Category</span><select className="input" value={form.category} onChange={e=>set('category',e.target.value)}>{['Breakfast','Main Course','Therapeutic / Diet','Beverages','Snacks'].map(c=><option key={c}>{c}</option>)}</select></label>
      <label><span className="label">Texture</span><select className="input" value={form.texture} onChange={e=>set('texture',e.target.value)}>{['liquid','soft','regular'].map(c=><option key={c}>{c}</option>)}</select></label>
      <label><span className="label">Price ₹</span><input type="number" className="input" value={form.price} onChange={e=>set('price',Number(e.target.value))}/></label>
      <label><span className="label">Prep mins</span><input type="number" className="input" value={form.prepTimeMins} onChange={e=>set('prepTimeMins',Number(e.target.value))}/></label>
      <label><span className="label">Stock</span><input type="number" className="input" value={form.stockCount} onChange={e=>set('stockCount',Number(e.target.value))}/></label>
    </div>
    <div className="grid grid-cols-4 gap-2">{['calories','protein','sugar','sodium'].map(k=>
      <label key={k}><span className="label capitalize">{k}</span><input type="number" className="input" value={form.nutritionVector[k]} onChange={e=>vec(k,e.target.value)}/></label>)}</div>
    <label><span className="label">Tags (comma)</span><input className="input" value={(form.tags||[]).join(', ')} onChange={e=>set('tags',e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}/></label>
    <label><span className="label">Allergens (comma)</span><input className="input" value={(form.allergens||[]).join(', ')} onChange={e=>set('allergens',e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}/></label>
    <div className="flex gap-2"><button className="btn-primary flex-1">Save</button><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button></div>
  </form></div>);
}
