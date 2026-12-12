import { Wallet } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { formatCurrency } from '../../utils/format.js';
export default function WalletBadge(){
  const {user}=useAuth();
  if(!user || user.role==='kitchen') return null;
  return <span className="badge bg-brand-50 text-brand-700 border border-brand-100"><Wallet size={14} className="mr-1"/>{formatCurrency(user.walletBalance)}</span>;
}
