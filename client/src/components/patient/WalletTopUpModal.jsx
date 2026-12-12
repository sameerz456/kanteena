import { useState } from 'react';
import { CheckCircle2, Loader2, Wallet } from 'lucide-react';

const CHANNELS = [
  {
    id: 'esewa_sandbox',
    name: 'eSewa',
    tagline: 'eSewa Sandbox (demo)',
    classes: 'border-green-600 bg-green-50 text-green-800',
    button: 'bg-green-600 hover:bg-green-700 text-white',
    badge: 'bg-green-600 text-white',
  },
  {
    id: 'khalti_sandbox',
    name: 'Khalti',
    tagline: 'Khalti Sandbox (demo)',
    classes: 'border-purple-700 bg-purple-50 text-purple-900',
    button: 'bg-purple-700 hover:bg-purple-800 text-white',
    badge: 'bg-purple-700 text-white',
  },
];

const PRESETS = [100, 250, 500, 1000];

export default function WalletTopUpModal({ open, onClose, onTopUp }) {
  const [amount, setAmount] = useState(500);
  const [channel, setChannel] = useState('esewa_sandbox');
  const [step, setStep] = useState('choose'); // choose | processing | success
  const [txnId, setTxnId] = useState('');

  if (!open) return null;
  const selected = CHANNELS.find((c) => c.id === channel) || CHANNELS[0];

  const close = () => { setStep('choose'); onClose(); };

  const pay = async () => {
    const id = 'TXN' + Date.now().toString(36).toUpperCase();
    setTxnId(id);
    setStep('processing');
    // Simulate the gateway redirect/confirmation round-trip (demo only).
    await new Promise((r) => setTimeout(r, 900));
    const ok = await onTopUp({ amount: Number(amount), channel, sandboxTxnId: id });
    setStep(ok === false ? 'choose' : 'success');
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card max-w-md w-full space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2"><Wallet /> Add money to wallet</h2>

        {step === 'success' ? (
          <div className="text-center space-y-3 py-4">
            <CheckCircle2 className="mx-auto text-green-600" size={48} />
            <p className="font-semibold">₹{Number(amount).toLocaleString()} added via {selected.name} (demo)</p>
            <p className="text-xs text-slate-500">Sandbox transaction {txnId} · recorded in your wallet ledger</p>
            <button className="btn-primary w-full" onClick={close}>Done</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {CHANNELS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChannel(c.id)}
                  className={`rounded-xl border-2 p-3 text-left transition ${channel === c.id ? c.classes : 'border-slate-200 bg-white text-slate-600'}`}
                >
                  <span className={`badge ${c.badge}`}>{c.name}</span>
                  <span className="block text-xs mt-2">{c.tagline}</span>
                </button>
              ))}
            </div>

            <label>
              <span className="label">Amount (₹)</span>
              <input type="number" min="1" max="100000" className="input" value={amount}
                onChange={(e) => setAmount(e.target.value)} />
            </label>
            <div className="flex gap-2">
              {PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => setAmount(p)}
                  className={`btn-ghost flex-1 ${Number(amount) === p ? '!border-brand-600 font-bold' : ''}`}>
                  ₹{p}
                </button>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              Demo integration: this simulates the {selected.name} checkout and credits your
              MediBite wallet through the sandbox channel. No real payment gateway is contacted
              and no real money moves. For live payments, merchant credentials from {selected.name} are required.
            </p>

            <div className="flex gap-2">
              <button
                className={`flex-1 rounded-lg px-4 py-2 font-semibold flex items-center justify-center gap-2 ${selected.button}`}
                disabled={step === 'processing' || !(Number(amount) > 0)}
                onClick={pay}
              >
                {step === 'processing'
                  ? <><Loader2 className="animate-spin" size={18} /> Contacting {selected.name}…</>
                  : `Pay ₹${Number(amount || 0).toLocaleString()} with ${selected.name} (Demo)`}
              </button>
              <button className="btn-ghost" onClick={close} disabled={step === 'processing'}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
