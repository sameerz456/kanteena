import { Route } from 'lucide-react';
import HospitalRouteMap from './HospitalRouteMap.jsx';

// Documented indoor routes from the kitchen, computed by Dijkstra over
// server/config/hospitalGraph.js (weights = transit seconds). Layout
// follows Nepal NHSSP standard hospital design principles (separate
// emergency/OPD/pharmacy/ICU/inpatient zones, sterile/service corridors,
// lift access to all floors) and NHS-style floor-plan conventions
// (level plans, lifts/stairs, waiting, toilets, check-in desks).
const DOCUMENTED_ROUTES = [
  { to: 'Counter Pickup', path: 'Kitchen → Corridor 1 → Counter Pickup', time: 70 },
  { to: 'Ward A', path: 'Kitchen → Corridor 1 → Ward A', time: 120 },
  { to: 'Doctor Cabin 1', path: 'Kitchen → Elevator A → Doctor Cabin 1', time: 160 },
  { to: 'Ward B (Bed 12)', path: 'Kitchen → Elevator A → Ward B', time: 180 },
  { to: 'ICU Wing', path: 'Kitchen → Elevator A → ICU Wing', time: 210 },
];

const STEP_TEXT = {
  KITCHEN: 'Start at Kitchen (भान्सा), service corridor',
  CORRIDOR_1: 'Walk Corridor 1 (गल्ली) past Nursing Station',
  ELEVATOR_A: 'Take Elevator A (लिफ्ट) to ward floor',
  WARD_A: 'Enter Ward A (वार्ड A)',
  WARD_B: 'Enter Ward B (वार्ड B), Bed 12',
  ICU_WING: 'Enter ICU Wing (sterile corridor, hand hygiene)',
  DOCTOR_CABIN_1: 'Enter Doctor Cabin 1 (डाक्टर कोठा)',
  COUNTER_PICKUP: 'Hand over at Counter Pickup (काउन्टर)',
};

export default function DeliveryRoutePanel({ route }) {
  if (!route) return null;
  const stops = route.orderedStops || [];
  const livePath = stops[0]?.path || ['KITCHEN', 'ELEVATOR_A', 'WARD_B'];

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

      <h3 className="font-bold text-sm mt-4 mb-1">Documented route steps {stops.length ? '(live)' : '(demo preview)'}</h3>
      <ol className="list-decimal ml-5 text-sm space-y-1">
        {livePath.map((node) => <li key={node}>{STEP_TEXT[node] || node}</li>)}
      </ol>

      <h3 className="font-bold text-sm mt-4 mb-1">Documented indoor routes from Kitchen (Dijkstra)</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="py-1 pr-2">Destination</th>
              <th className="py-1 pr-2">Shortest indoor route</th>
              <th className="py-1">Time</th>
            </tr>
          </thead>
          <tbody>
            {DOCUMENTED_ROUTES.map((r) => (
              <tr key={r.to} className="border-b last:border-0">
                <td className="py-1 pr-2 font-semibold">{r.to}</td>
                <td className="py-1 pr-2">{r.path}</td>
                <td className="py-1">{r.time}s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-2">
        Layout basis: Nepal NHSSP/MoHP standard hospital design (emergency, OPD, pharmacy, ICU,
        inpatient wards, sterile/service corridors, lift access to all floors) with NHS-style
        floor-plan conventions. Times are corridor transit seconds from the Dijkstra graph,
        not road distances.
      </p>
    </div>
  );
}
