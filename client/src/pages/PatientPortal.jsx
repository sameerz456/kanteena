import { useCallback,useEffect,useState } from 'react';
import PatientLayout from '../components/layout/PatientLayout.jsx';
import DietFilteredMenu from '../components/patient/DietFilteredMenu.jsx';
import CartDrawer from '../components/patient/CartDrawer.jsx';
import WalletTopUpModal from '../components/patient/WalletTopUpModal.jsx';
import OrderTracker from '../components/patient/OrderTracker.jsx';
import DischargeStatement from '../components/patient/DischargeStatement.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import { menuService } from '../services/menuService.js';
import { orderService } from '../services/orderService.js';
import { walletService } from '../services/walletService.js';
import { errMsg } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';

export default function PatientPortal(){
  const {user,refreshMe}=useAuth(); const {socket}=useSocket();
  const [items,setItems]=useState([]); const [recommended,setRecommended]=useState([]);
  const [orders,setOrders]=useState([]); const [statement,setStatement]=useState(null);
  const [cart,setCart]=useState([]); const [loading,setLoading]=useState(true);
  const [placing,setPlacing]=useState(false); const [topUpOpen,setTopUpOpen]=useState(false);
  const [msg,setMsg]=useState('');
  const load=useCallback(async()=>{
    try{
      const [m,r,o,s]=await Promise.all([menuService.list(),menuService.recommendations().catch(()=>({data:{recommended:[]}})),orderService.list(),walletService.statement().catch(()=>({data:null}))]);
      setItems(m.data.items); setRecommended(r.data.recommended); setOrders(o.data.orders); setStatement(s.data);
    }catch(e){ setMsg(errMsg(e)); } finally{ setLoading(false); }
  },[]);
  useEffect(()=>{load();},[load]);
  useEffect(()=>{
    if(!socket) return;
    const refresh=()=>{load();refreshMe();};
    socket.on('order:status',refresh); socket.on('order:created',refresh); socket.on('wallet:update',refresh);
    return ()=>{socket.off('order:status',refresh);socket.off('order:created',refresh);socket.off('wallet:update',refresh);};
  },[socket,load,refreshMe]);
  const add=(item)=>setCart(prev=>{
    const found=prev.find(i=>i._id===item._id);
    if(found) return prev.map(i=>i._id===item._id?{...i,quantity:Math.min(10,i.quantity+1)}:i);
    return [...prev,{...item,quantity:1}];
  });
  const checkout=async({orderType,destinationNode})=>{
    setPlacing(true); setMsg('');
    try{
      await orderService.create({orderType,destinationNode,items:cart.map(i=>({menuItemId:i._id,quantity:i.quantity})),idempotencyKey:`web-${Date.now()}-${Math.random().toString(36).slice(2,8)}`});
      setCart([]); setMsg('Order placed! Watch live status below.'); await load(); await refreshMe();
    }catch(e){ setMsg(errMsg(e)); } finally{ setPlacing(false); }
  };
  const topUp=async(data)=>{
    try{ await walletService.checkout(data); setMsg(`Wallet topped up ₹${data.amount} via ${data.channel==='khalti_sandbox'?'Khalti':'eSewa'} (demo).`); await load(); await refreshMe(); return true; }
    catch(e){ setMsg(errMsg(e)); return false; }
  };
  return (<PatientLayout>
    {user?.dietProfile && <div className="card mb-5 flex flex-wrap justify-between gap-3">
      <div><span className="badge bg-amber-100 text-amber-800">{user.dietProfile.dietType}</span>
      <span className="text-sm text-slate-600 ml-2">Sugar cap {user.dietProfile.maxSugar}g · Sodium cap {user.dietProfile.maxSodium}mg · {user.wardNode} {user.bedLabel||''}</span></div>
      <button className="btn-primary" onClick={()=>setTopUpOpen(true)}>Top up wallet</button></div>}
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    {loading?<LoadingSpinner/>:<div className="grid lg:grid-cols-3 gap-5 items-start">
      <div className="lg:col-span-2 space-y-5">
        <section><h2 className="font-bold text-lg mb-3">Menu — recommended first, restricted locked</h2>
        <DietFilteredMenu items={items} recommended={recommended} onAdd={add}/></section>
        <section><h2 className="font-bold text-lg mb-3">My orders (live)</h2><OrderTracker orders={orders}/></section>
      </div>
      <div className="space-y-5"><CartDrawer cart={cart} setCart={setCart} onCheckout={checkout} placing={placing}/>
      <DischargeStatement statement={statement}/></div>
    </div>}
    <WalletTopUpModal open={topUpOpen} onClose={()=>setTopUpOpen(false)} onTopUp={topUp}/>
  </PatientLayout>);
}
