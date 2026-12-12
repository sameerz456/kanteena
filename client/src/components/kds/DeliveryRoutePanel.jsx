import { Route } from 'lucide-react';
import HospitalRouteMap from './HospitalRouteMap.jsx';

// Documented routes per mapfinal.md guide: 3 floors, 22 nodes, 26 edges.
// Times computed by Dijkstra (server/algorithms/wardRouter.js).
const DOCUMENTED_ROUTES = [
  ['Counter Pickup (Ground)', 'Kitchen → Counter Pickup', 15],
  ['Emergency ER (Ground)', 'Kitchen → Counter → Emergency ER', 45],
  ['OPD & Pharmacy (Ground)', 'Kitchen → Counter → Main Lobby → OPD', 67],
  ['Ward A (Floor 1)', 'Kitchen → West Stairs → Ward A', 80],
  ['Ward B Bed 12 (Floor 1)', 'Kitchen → Counter → Lobby → East Stairs → Ward B', 118],
  ['ICU Wing (Floor 2)', 'Kitchen → West Stairs → ICU Wing', 117],
  ['Doctor Cabin 1 (Floor 2)', 'Kitchen → Counter → Lobby → East Stairs → Cabin 1', 151],
];

export default function DeliveryRoutePanel({ route, liftBlocked, onToggleLift }) {
  if (!route) return null;
  const plan = route.routePlan || {};
  const stops = route.orderedStops || [];
  return (
    <div className="card">
      <div className="flex flex-wrap justify-between gap-2 mb-2">
        <h2 className="font-bold flex items-center gap-2"><Route />Delivery route (Dijkstra 3-floor hospital map)</h2>
        <button onClick={onToggleLift} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${liftBlocked ? 'bg-amber-100 border-amber-500 text-amber-800' : 'bg-slate-100 border-slate-300'}`}>
          {liftBlocked ? 'Central Lift: BLOCKED (Using Stairs)' : 'Simulate Central Lift Outage'}
        </button>
      </div>
      <HospitalRouteMap route={route} />
      {!stops.length
        ? <p className="text-sm text-slate-500 mt-3">No OutForDelivery orders — showing demo route to Ward B. Search any ward above for directions.</p>
        : (
          <ol className="space-y-2 mt-3">
            {stops.map((s, i) => (
              <li key={s.node} className="text-sm"><span className="badge bg-brand-600 text-white mr-2">{i + 1}</span><b>{s.node}</b> — {s.distance}s via {s.path?.join(' → ')}</li>
            ))}
            <li className="font-semibold text-sm pt-1">Total: {route.totalTimeSeconds}s ({plan.estimatedMinutes} min)</li>
          </ol>
        )}
      {!!plan.legs?.length && (
        <>
          <h3 className="font-bold text-sm mt-4 mb-1">Documented route steps (live)</h3>
          <ol className="list-decimal ml-5 text-sm space-y-1">
            {plan.legs.flatMap((leg) => leg.steps).map((s, i) => (
              <li key={i}>{s.corridor}: {s.from.name} → {s.to.name} ({s.seconds}s{s.floorChange ? `, floor ${s.from.floor}→${s.to.floor}` : ''})</li>
            ))}
          </ol>
        </>
      )}
      <h3 className="font-bold text-sm mt-4 mb-1">Documented indoor routes from Kitchen (Dijkstra)</h3>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left text-slate-500 border-b"><th className="py-1 pr-2">Destination</th><th className="py-1 pr-2">Shortest indoor route</th><th className="py-1">Time</th></tr></thead>
        <tbody>{DOCUMENTED_ROUTES.map(([to, path, time]) => (
          <tr key={to} className="border-b last:border-0"><td className="py-1 pr-2 font-semibold">{to}</td><td className="py-1 pr-2">{path}</td><td className="py-1">{time}s</td></tr>
        ))}</tbody>
      </table></div>
      <p className="text-xs text-slate-500 mt-2">Guide: mapfinal.md — 3 floors · 22 nodes · 26 bidirectional corridor/lift edges · Dijkstra O((V+E) log V) · $0 offline indoor graph, no external map API.</p>
    </div>
  );
}
