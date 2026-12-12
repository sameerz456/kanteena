import { useState } from 'react';
import { ShoppingCart,Trash2,X } from 'lucide-react';
import { formatCurrency } from '../../utils/format.js';
const NODES=['COUNTER_PICKUP','EMERGENCY_ER','OPD_WING','WARD_A','WARD_B','DIAGNOSTICS_LAB','MATERNITY_WARD','ICU_WING','SURGICAL_WARD','DOCTOR_CABIN_1','DOCTOR_CABIN_2'];
export default function CartDrawer({cart,setCart,onCheckout,placing}){
  const [orderType,setOrderType]=useState('delivery');
  const [destinationNode,setDestinationNode]=useState('WARD_B');
  const total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
  if(!cart.length) return <div className="card text-slate-500 flex gap-2 items-center"><ShoppingCart/>Your cart is empty. Add a safe dish to order.</div>;
  return (<div className="card space-y-4">
    <h2 className="font-bold flex items-center gap-2"><ShoppingCart/>Cart</h2>
    {cart.map(item=>(<div key={item._id} className="flex items-center justify-between gap-2">
      <div><div className="font-medium">{item.name}</div><div className="text-sm text-slate-500">{formatCurrency(item.price)} × {item.quantity}</div></div>
      <div className="flex items-center gap-1">
        <button className="btn-ghost px-2 py-1" onClick={()=>setCart(cart.map(i=>i._id===item._id?{...i,quantity:Math.max(1,i.quantity-1)}:i))}>−</button>
        <button className="btn-ghost px-2 py-1" onClick={()=>setCart(cart.map(i=>i._id===item._id?{...i,quantity:Math.min(10,i.quantity+1)}:i))}>+</button>
        <button className="btn-ghost px-2 py-1 text-red-600" onClick={()=>setCart(cart.filter(i=>i._id!==item._id))}><Trash2 size={16}/></button>
      </div></div>))}
    <div className="grid grid-cols-2 gap-2">
      <label><span className="label">Order type</span><select className="input" value={orderType} onChange={e=>setOrderType(e.target.value)}><option value="delivery">Delivery</option><option value="pickup">Pickup</option></select></label>
      <label><span className="label">Destination</span><select disabled={orderType==='pickup'} className="input" value={destinationNode} onChange={e=>setDestinationNode(e.target.value)}>{NODES.map(n=><option key={n}>{n}</option>)}</select></label>
    </div>
    <div className="flex justify-between font-bold"><span>Total</span><span>{formatCurrency(total)}</span></div>
    <button disabled={placing} className="btn-primary w-full" onClick={()=>onCheckout({orderType,destinationNode:orderType==='pickup'?undefined:destinationNode})}>{placing?'Placing…':'Place order (wallet)'}</button>
  </div>);
}
