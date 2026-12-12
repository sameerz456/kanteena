import { Link,useNavigate } from 'react-router-dom';
import { UtensilsCrossed,LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import WalletBadge from './WalletBadge.jsx';
export default function Navbar(){
  const {user,logout}=useAuth(); const navigate=useNavigate();
  return (<header className="bg-white border-b border-slate-200 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-2 font-bold text-lg"><span className="bg-brand-600 text-white p-2 rounded-xl"><UtensilsCrossed size={20}/></span>MediBite KDS</Link>
      {user && <div className="flex items-center gap-3">
        <WalletBadge/>
        <div className="hidden sm:block text-right"><div className="text-sm font-semibold">{user.name}</div><div className="text-xs text-slate-500 capitalize">{user.role} · {user.loginIdentifier}</div></div>
        <button className="btn-ghost" onClick={async()=>{await logout();navigate('/login');}}><LogOut size={16}/>Logout</button>
      </div>}
    </div></header>);
}
