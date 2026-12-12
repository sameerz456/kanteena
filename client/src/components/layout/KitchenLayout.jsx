import { NavLink } from 'react-router-dom';
import Navbar from '../common/Navbar.jsx';
const LINKS=[['Live Ticket Queue','/kitchen/queue'],['Ward Deliveries','/kitchen/deliveries'],['Settings','/kitchen/settings']];
export default function KitchenLayout({children}){
  return <div className="min-h-screen bg-[#0B1120] text-white"><Navbar/>
    <nav className="max-w-7xl mx-auto px-4 pt-4 flex flex-wrap gap-2">
      {LINKS.map(([label,to])=><NavLink key={to} to={to} className={({isActive})=>`px-3 py-1.5 rounded-full text-sm font-medium ${isActive?'bg-[#0D9488] text-white':'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}`}>{label}</NavLink>)}
    </nav>
    <main className="max-w-7xl mx-auto px-4 py-6"><h1 className="text-2xl font-bold mb-5">Kitchen Display</h1>{children}</main></div>;
}
