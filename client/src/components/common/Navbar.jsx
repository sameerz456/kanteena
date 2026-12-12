import { useEffect,useRef,useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { UtensilsCrossed,ChevronDown,Settings,LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import WalletBadge from './WalletBadge.jsx';
const SETTINGS={patient:'/patient/settings',visitor:'/patient/settings',doctor:'/doctor/settings',kitchen:'/kitchen/settings',admin:'/admin/settings'};
export default function Navbar(){
  const {user,logout}=useAuth(); const navigate=useNavigate();
  const [open,setOpen]=useState(false); const ref=useRef(null);
  useEffect(()=>{ const close=(e)=>{ if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc=(e)=>{ if(e.key==='Escape') setOpen(false); };
    document.addEventListener('mousedown',close); document.addEventListener('keydown',esc);
    return ()=>{document.removeEventListener('mousedown',close);document.removeEventListener('keydown',esc);}; },[]);
  return (<header className="bg-white border-b border-slate-200 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg"><span className="bg-[#0D9488] text-white p-2 rounded-xl"><UtensilsCrossed size={20}/></span>MediBite KDS</Link>
      {user ? <div className="flex items-center gap-3"><WalletBadge/>
        <div className="relative" ref={ref}>
          <button onClick={()=>setOpen(!open)} className="flex items-center gap-2 rounded-full border border-slate-200 pl-1 pr-3 py-1 hover:bg-slate-50">
            <span className="w-8 h-8 rounded-full bg-[#0D9488] text-white flex items-center justify-center font-bold">{user.name?.slice(0,1)}</span>
            <span className="hidden sm:block text-left"><span className="block text-sm font-semibold leading-tight">{user.name}</span>
            <span className="block text-xs text-slate-500 capitalize leading-tight">{user.role} · {user.loginIdentifier}</span></span>
            <ChevronDown size={16}/></button>
          <div className={`absolute right-0 mt-2 w-48 card !p-2 transition-all duration-150 ease-out origin-top-right ${open?'opacity-100 scale-100':'opacity-0 scale-95 pointer-events-none'}`}>
            <Link to={SETTINGS[user.role]||'/'} onClick={()=>setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 text-sm"><Settings size={16}/>Settings</Link>
            <button onClick={async()=>{setOpen(false);await logout();navigate('/login');}} className="flex w-full items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-sm text-red-700"><LogOut size={16}/>Logout</button>
          </div>
        </div></div>
      : <div className="flex gap-2"><Link className="btn-ghost" to="/login">Sign in</Link><Link className="btn-primary" to="/signup">Sign up</Link></div>}
    </div></header>);
}
