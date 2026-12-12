import { useState } from 'react';
export default function WalletTopUpModal({open,onClose,onTopUp}){
  const [amount,setAmount]=useState(500); const [channel,setChannel]=useState('esewa_sandbox');
  if(!open) return null;
  return (<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"><div className="card max-w-md w-full space-y-4">
    <h2 className="font-bold text-lg">Sandbox wallet top-up</h2>
    <label><span className="label">Amount (₹)</span><input type="number" min="1" className="input" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label>
    <label><span className="label">Channel</span><select className="input" value={channel} onChange={e=>setChannel(e.target.value)}><option value="esewa_sandbox">eSewa Sandbox</option><option value="khalti_sandbox">Khalti Sandbox</option></select></label>
    <p className="text-xs text-slate-500">Demo only — no real payment gateway is contacted.</p>
    <div className="flex gap-2"><button className="btn-primary flex-1" onClick={()=>onTopUp({amount,channel,sandboxTxnId:'TXN'+Date.now().toString(36).toUpperCase()})}>Top up</button><button className="btn-ghost" onClick={onClose}>Cancel</button></div>
  </div></div>);
}
