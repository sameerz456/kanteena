import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Demo geo-positions for the hospital graph nodes, placed on a free
// OpenStreetMap (Leaflet) map around Kathmandu. The Dijkstra algorithm
// itself runs on the server graph (seconds); these coordinates are only
// for visualising the nodes, edges and the chosen shortest path.
export const NODE_COORDS = {
  KITCHEN: [27.7100, 85.3120],
  CORRIDOR_1: [27.7130, 85.3180],
  ELEVATOR_A: [27.7172, 85.3240],
  WARD_A: [27.7210, 85.3160],
  WARD_B: [27.7230, 85.3320],
  ICU_WING: [27.7270, 85.3250],
  DOCTOR_CABIN_1: [27.7150, 85.3340],
  COUNTER_PICKUP: [27.7080, 85.3280],
};

const LABEL_DIRECTION = {
  KITCHEN: 'left', CORRIDOR_1: 'bottom', ELEVATOR_A: 'bottom',
  WARD_A: 'left', WARD_B: 'right', ICU_WING: 'top',
  DOCTOR_CABIN_1: 'right', COUNTER_PICKUP: 'bottom',
};

// Mirror of server/config/hospitalGraph.js edges (weight = seconds).
const EDGES = [
  ['KITCHEN', 'CORRIDOR_1', 30],
  ['KITCHEN', 'ELEVATOR_A', 60],
  ['CORRIDOR_1', 'ELEVATOR_A', 45],
  ['CORRIDOR_1', 'WARD_A', 90],
  ['CORRIDOR_1', 'COUNTER_PICKUP', 40],
  ['ELEVATOR_A', 'WARD_B', 120],
  ['ELEVATOR_A', 'ICU_WING', 150],
  ['ELEVATOR_A', 'DOCTOR_CABIN_1', 100],
  ['DOCTOR_CABIN_1', 'COUNTER_PICKUP', 80],
];

const label = (node) => node.replaceAll('_', ' ');

export default function HospitalRouteMap({ route }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);

  const stops = route?.orderedStops || [];
  const isDemoPreview = stops.length === 0;
  // When nothing is out for delivery, preview the classic demo route so
  // the Dijkstra mapping is still visible: KITCHEN -> ELEVATOR_A -> WARD_B (180s).
  const paths = isDemoPreview
    ? [{ node: 'WARD_B', distance: 180, path: ['KITCHEN', 'ELEVATOR_A', 'WARD_B'] }]
    : stops;

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const map = L.map(containerRef.current, { scrollWheelZoom: false });
    mapRef.current = map;

    // Free map tiles: OpenStreetMap.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    // All corridor edges (the full graph Dijkstra searches).
    for (const [from, to, weight] of EDGES) {
      L.polyline([NODE_COORDS[from], NODE_COORDS[to]], {
        color: '#94a3b8', weight: 2, opacity: 0.7, dashArray: '4 6',
      }).addTo(map).bindTooltip(`${label(from)} ↔ ${label(to)} · ${weight}s`);
    }

    // Highlighted shortest path(s) chosen by Dijkstra.
    const highlighted = new Set();
    for (const stop of paths) {
      const coords = (stop.path || []).map((n) => NODE_COORDS[n]).filter(Boolean);
      (stop.path || []).forEach((n) => highlighted.add(n));
      if (coords.length > 1) {
        L.polyline(coords, {
          color: isDemoPreview ? '#f59e0b' : '#16a34a',
          weight: 5, opacity: 0.95, dashArray: isDemoPreview ? '8 8' : null,
        }).addTo(map).bindTooltip(
          `${isDemoPreview ? 'Demo preview: ' : ''}${(stop.path || []).map(label).join(' → ')} · ${stop.distance}s`,
        );
      }
    }

    // Node markers.
    for (const [node, coord] of Object.entries(NODE_COORDS)) {
      const active = highlighted.has(node);
      L.circleMarker(coord, {
        radius: active ? 9 : 6,
        color: active ? '#14532d' : '#475569',
        weight: 2,
        fillColor: node === 'KITCHEN' ? '#dc2626' : active ? '#22c55e' : '#e2e8f0',
        fillOpacity: 1,
      }).addTo(map).bindTooltip(label(node), {
        permanent: true,
        direction: LABEL_DIRECTION[node] || 'top',
        offset: [0, -6],
        opacity: active ? 1 : 0.85,
      });
    }

    map.fitBounds(L.latLngBounds(Object.values(NODE_COORDS)).pad(0.15));

    return () => { map.remove(); mapRef.current = null; };
    // Re-draw whenever the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(paths), isDemoPreview]);

  return (
    <div>
      <div
        ref={containerRef}
        className="h-72 w-full rounded-xl border border-slate-200 z-0"
        aria-label="Hospital delivery route map (OpenStreetMap)"
      />
      <p className="text-xs text-slate-500 mt-2">
        Free map: OpenStreetMap + Leaflet. Grey dashed = all corridor edges Dijkstra searches;
        {' '}{isDemoPreview
          ? 'orange dashed = demo preview shortest path KITCHEN → ELEVATOR A → WARD B (180s). Advance a delivery ticket to OutForDelivery to see its live route in green.'
          : 'green = live shortest path chosen by Dijkstra.'}
      </p>
    </div>
  );
}
