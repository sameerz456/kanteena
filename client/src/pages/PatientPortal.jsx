import { useCallback,useEffect,useState } from 'react';
import PatientLayout from '../components/layout/PatientLayout.jsx';
import DietFilteredMenu from '../components/patient/DietFilteredMenu.jsx';
import CartDrawer from '../components/patient/CartDrawer.jsx';
import WalletTopUpModal from '../components/patient/WalletTopUpModal.jsx';
import OrderTracker from '../components/patient/OrderTracker.jsx';
import DischargeStatement from '../components/patient/DischargeStatement.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import AvatarUpload from '../components/common/AvatarUpload.jsx';
import { menuService } from '../services/menuService.js';
import { orderService } from '../services/orderService.js';
import { walletService } from '../services/walletService.js';
import { errMsg } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';

export default function PatientPortal({section='menu'}){
  const {user,refreshMe}=useAuth(); const {socket}=useSocket();
  const [items,setItems]=useState([]); const [recommended,setRecommended]=useState([]);
  const [orders,setOrders]=useState([]); const [statement,setStatement]=useState(null);
  const [cart,setCart]=useState([]); const [loading,setLoading]=useState(true);
  const [placing,setPlacing]=useState(false); const [topUpOpen,setTopUpOpen]=useState(false);
  const [msg,setMsg]=useState(''); const [tray,setTray]=useState(null); const [pairings,setPairings]=useState([]);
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
  const generateTray=async()=>{ try{ const r=await menuService.optimalCombo(); setTray(r.data);
    if(r.data.selectedDishes?.[0]){ const p=await menuService.pairings(r.data.selectedDishes[0]._id); setPairings(p.data.pairings||[]); }
  }catch(e){ setMsg(errMsg(e)); } };
  const topUp=async(data)=>{
    try{ await walletService.checkout(data); setMsg(`Wallet topped up ₹${data.amount} via ${data.channel==='khalti_sandbox'?'Khalti':'eSewa'} (demo).`); await load(); await refreshMe(); return true; }
    catch(e){ setMsg(errMsg(e)); return false; }
  };
  const show=(s)=>section===s;
  return (<PatientLayout>{show('menu') && <div className="mb-4"><AvatarUpload/></div>}
    {(show('menu')||show('diet')||show('wallet')) && user?.dietProfile && <div className="card mb-5 flex flex-wrap justify-between gap-3">
      <div><span className="badge bg-amber-100 text-amber-800">{user.dietProfile.dietType}</span>
      <span className="text-sm text-slate-600 ml-2">Sugar cap {user.dietProfile.maxSugar}g · Sodium cap {user.dietProfile.maxSodium}mg · {user.wardNode} {user.bedLabel||''}</span></div>
      <button className="btn-primary" onClick={()=>setTopUpOpen(true)}>Top up wallet</button></div>}
    {msg && <div className="card mb-4 !py-3 text-sm">{msg}</div>}
    {loading?<LoadingSpinner/>:<div className={(show('menu')||show('diet'))?'grid lg:grid-cols-3 gap-5 items-start':'space-y-5 max-w-3xl'}>
      <div className="lg:col-span-2 space-y-5">
        {show('menu') && <section><h2 className="font-bold text-lg mb-3">Menu — recommended first, restricted locked</h2>
        <DietFilteredMenu items={items} recommended={recommended} onAdd={add}/></section>}
        {show('diet') && <section className="card"><h2 className="font-bold text-lg mb-2">Optimal Diet Tray (0/1 Knapsack)</h2>
        <button className="btn-primary" onClick={generateTray}>Generate Optimal Diet Tray</button>
        {tray && <div className="mt-3 text-sm space-y-1">
          <p><b>{tray.selectedDishes.map(d=>d.name).join(' + ')||'No safe tray within caps/wallet'}</b></p>
          <p>Protein {tray.totals.protein}g · Sugar {tray.totals.sugar}g · Sodium {tray.totals.sodium}mg · ₹{tray.totals.price} · Utility {tray.clinicalUtilityScore}</p>
          {!!tray.selectedDishes.length && <button className="btn-ghost" onClick={()=>tray.selectedDishes.forEach(add)}>Add tray to cart</button>}
        </div>}
        <h3 className="font-bold mt-4 mb-1">Frequently Ordered Safe Pairings (Apriori)</h3>
        {pairings.length ? <ul className="text-sm space-y-1">{pairings.map(p=><li key={p.dish._id}>{p.dish.name} — confidence {(p.confidence*100).toFixed(0)}%, support {(p.support*100).toFixed(0)}% <button className="btn-ghost px-2 py-0" onClick={()=>add(p.dish)}>Add</button></li>)}</ul>
          : <p className="text-sm text-slate-500">{tray ? 'No diet-safe pairings met Apriori support/confidence yet — multi-dish order history is needed.' : 'Generate a tray to mine diet-safe pairings from order history.'}</p>}
        </section>}
        {show('orders') && <section><h2 className="font-bold text-lg mb-3">My orders (live)</h2><OrderTracker orders={orders}/></section>}
      </div>
      <div className="space-y-5">{(show('menu')||show('diet')) && <CartDrawer cart={cart} setCart={setCart} onCheckout={checkout} placing={placing}/>}
      {show('wallet') && <><section className="card"><h2 className="font-bold text-lg mb-2">Wallet</h2><p className="text-sm text-slate-600 mb-3">Balance ₹{user?.walletBalance ?? 0} — top up via eSewa / Khalti (demo) or cashier.</p><button className="btn-primary" onClick={()=>setTopUpOpen(true)}>Top up wallet</button></section><DischargeStatement statement={statement}/></>}</div>
    </div>}
    <WalletTopUpModal open={topUpOpen} onClose={()=>setTopUpOpen(false)} onTopUp={topUp}/>
  </PatientLayout>);
}
