import { useState } from 'react';
import { formatCurrency } from '../../utils/format.js';
export default function CashierTopUpPanel({users,onTopUp}){
  const [userId,setUserId]=useState(''); const [amount,setAmount]=useState(500);
  return (<form className="card space-y-3" onSubmit={e=>{e.preventDefault();onTopUp({userId,amount,remarks:'Counter top-up'});}}>
    <h2 className="font-bold">Counter wallet top-up</h2>
    <label><span className="label">User</span><select required className="input" value={userId} onChange={e=>setUserId(e.target.value)}>
      <option value="">Select user…</option>{users.map(u=><option key={u._id} value={u._id}>{u.name} ({u.loginIdentifier}, {u.role}) — {formatCurrency(u.walletBalance)}</option>)}</select></label>
    <label><span className="label">Amount ₹</span><input type="number" min="1" className="input" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label>
    <button className="btn-primary w-full">Top up wallet</button>
  </form>);
}
