import { Route } from 'lucide-react';
import HospitalRouteMap from './HospitalRouteMap.jsx';

export default function DeliveryRoutePanel({ route }) {
  if (!route) return null;
  const stops = route.orderedStops || [];
  return (
    <div className="card">
      <h2 className="font-bold flex items-center gap-2 mb-2"><Route />Delivery route (Dijkstra indoor hospital layout)</h2>
      <HospitalRouteMap route={route} />
      {!stops.length
        ? <p className="text-sm text-slate-500 mt-3">No OutForDelivery orders. Advance a delivery ticket to see the optimized route highlighted on the map.</p>
        : (
          <ol className="space-y-2 mt-3">
            {stops.map((s, i) => (
              <li key={s.node} className="text-sm">
                <span className="badge bg-brand-600 text-white mr-2">{i + 1}</span>
                <b>{s.node}</b> — {s.distance}s via {s.path?.join(' → ')}
              </li>
            ))}
            <li className="font-semibold text-sm pt-1">Total: {route.totalTimeSeconds}s</li>
          </ol>
        )}
    </div>
  );
}
