import { useState } from 'react';
import { formatCurrency,formatDate } from '../../utils/format.js';
export default function AuditLedgerTable({users,onAudit,audit}){
  const [userId,setUserId]=useState('');
  return (<div className="card space-y-3"><h2 className="font-bold">Wallet hash-chain audit</h2>
    <div className="flex gap-2"><select className="input" value={userId} onChange={e=>setUserId(e.target.value)}>
      <option value="">Select user…</option>{users.map(u=><option key={u._id} value={u._id}>{u.name} ({u.loginIdentifier})</option>)}</select>
      <button disabled={!userId} className="btn-primary" onClick={()=>onAudit(userId)}>Verify chain</button></div>
    {audit && <div>
      <div className={`rounded-xl px-3 py-2 font-semibold ${audit.valid?'bg-brand-50 text-brand-700':'bg-red-50 text-red-700'}`}>
        {audit.valid?`✅ Chain valid — ${audit.count} transactions`:`❌ Chain INVALID — ${audit.reason||'tamper detected'}`}
      </div>
      <div className="overflow-auto max-h-72 mt-3"><table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="py-1">Date</th><th>Type</th><th>Amount</th><th>Balance</th><th>txHash</th></tr></thead>
      <tbody>{audit.transactions.map(t=><tr key={t._id} className="border-t border-slate-100"><td className="py-1">{formatDate(t.createdAt)}</td><td>{t.type}</td><td>{formatCurrency(t.amount)}</td><td>{formatCurrency(t.balanceAfter)}</td><td className="font-mono">{t.txHash.slice(0,12)}…</td></tr>)}</tbody></table></div>
    </div>}
  </div>);
}
