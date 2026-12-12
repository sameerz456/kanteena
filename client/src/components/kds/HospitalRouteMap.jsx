// Indoor hospital layout map (Nepal hospital floor plan) for the Dijkstra
// delivery route. This is NOT a road map: it draws the inside of the
// hospital — kitchen, corridors, elevator, wards, ICU, doctor cabin and
// pickup counter — as an SVG floor plan, with every corridor edge Dijkstra
// searches (grey dashed, seconds) and the chosen shortest path highlighted
// (green live / orange demo preview). Node names and edge weights mirror
// server/config/hospitalGraph.js exactly.

// Node centre points on the floor plan (viewBox 0 0 920 580).
const NODES = {
  KITCHEN:        { x: 130, y: 455, label: 'Kitchen',        sub: 'भान्सा',        room: [35, 385, 190, 140],  fill: '#fee2e2' },
  CORRIDOR_1:     { x: 330, y: 360, label: 'Corridor 1',     sub: 'गल्ली',         room: null,                  fill: '#e0f2fe' },
  COUNTER_PICKUP: { x: 330, y: 490, label: 'Counter Pickup', sub: 'काउन्टर',       room: [245, 445, 170, 90],  fill: '#fef9c3' },
  WARD_A:         { x: 140, y: 165, label: 'Ward A',         sub: 'वार्ड A',       room: [35, 95, 210, 140],   fill: '#dcfce7' },
  ELEVATOR_A:     { x: 545, y: 330, label: 'Elevator A',     sub: 'लिफ्ट',         room: [485, 270, 120, 120], fill: '#e0e7ff' },
  DOCTOR_CABIN_1: { x: 770, y: 465, label: 'Doctor Cabin 1', sub: 'डाक्टर कोठा',  room: [675, 405, 190, 120], fill: '#fae8ff' },
  WARD_B:         { x: 775, y: 185, label: 'Ward B',         sub: 'वार्ड B · Bed 12', room: [670, 110, 210, 150], fill: '#dcfce7' },
  ICU_WING:       { x: 545, y: 110, label: 'ICU Wing',       sub: 'ICU',           room: [450, 45, 190, 130],  fill: '#ffe4e6' },
};

// Corridor edges with elbow points so paths follow the hallways.
const EDGES = [
  ['KITCHEN', 'CORRIDOR_1', 30, [[130, 455], [130, 360], [330, 360]]],
  ['KITCHEN', 'ELEVATOR_A', 60, [[130, 455], [545, 455], [545, 330]]],
  ['CORRIDOR_1', 'ELEVATOR_A', 45, [[330, 360], [545, 360], [545, 330]]],
  ['CORRIDOR_1', 'WARD_A', 90, [[330, 360], [330, 165], [140, 165]]],
  ['CORRIDOR_1', 'COUNTER_PICKUP', 40, [[330, 360], [330, 490]]],
  ['ELEVATOR_A', 'WARD_B', 120, [[545, 330], [545, 185], [775, 185]]],
  ['ELEVATOR_A', 'ICU_WING', 150, [[545, 330], [545, 110]]],
  ['ELEVATOR_A', 'DOCTOR_CABIN_1', 100, [[545, 330], [650, 330], [650, 465], [770, 465]]],
  ['DOCTOR_CABIN_1', 'COUNTER_PICKUP', 80, [[770, 465], [330, 490]]],
];

const edgePoints = (a, b) => {
  const edge = EDGES.find(([f, t]) => (f === a && t === b) || (f === b && t === a));
  if (!edge) return [[NODES[a].x, NODES[a].y], [NODES[b].x, NODES[b].y]];
  return edge[0] === a ? edge[3] : [...edge[3]].reverse();
};

const toPoints = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ');

// Decorative rooms/labels that make it read as a Nepali hospital interior.
const DECOR = [
  { x: 35, y: 255, w: 150, h: 70, text: 'Emergency', sub: 'आपतकालीन', fill: '#fff7ed' },
  { x: 255, y: 95, w: 150, h: 80, text: 'Pharmacy', sub: 'फार्मेसी', fill: '#f0fdf4' },
  { x: 255, y: 200, w: 150, h: 70, text: 'Nursing Station', sub: 'नर्सिङ', fill: '#eff6ff' },
  { x: 450, y: 445, w: 150, h: 80, text: 'Waiting Area', sub: 'प्रतीक्षा', fill: '#fafaf9' },
  { x: 670, y: 300, w: 210, h: 70, text: 'Reception / Billing', sub: 'दर्ता / बिलिङ', fill: '#fffbeb' },
];

export default function HospitalRouteMap({ route }) {
  const stops = route?.orderedStops || [];
  const isDemoPreview = stops.length === 0;
  const paths = isDemoPreview
    ? [{ node: 'WARD_B', distance: 180, path: ['KITCHEN', 'ELEVATOR_A', 'WARD_B'] }]
    : stops;

  const highlighted = new Set();
  const highlightSegments = [];
  for (const stop of paths) {
    const nodes = stop.path || [];
    nodes.forEach((n) => highlighted.add(n));
    for (let i = 0; i < nodes.length - 1; i += 1) {
      highlightSegments.push(edgePoints(nodes[i], nodes[i + 1]));
    }
  }
  const routeColor = isDemoPreview ? '#f59e0b' : '#16a34a';

  return (
    <div>
      <svg
        viewBox="0 0 920 580"
        className="w-full h-auto rounded-xl border border-slate-300 bg-[#f8fafc]"
        role="img"
        aria-label="Indoor hospital layout map showing Dijkstra delivery route"
      >
        {/* Building shell */}
        <rect x="15" y="25" width="890" height="530" rx="18" fill="#ffffff" stroke="#334155" strokeWidth="4" />
        <text x="460" y="52" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">
          MediBite Hospital — Indoor Layout (Nepal)
        </text>
        <text x="460" y="72" textAnchor="middle" fontSize="12" fill="#64748b">
          अस्पताल भित्रको नक्सा · Ground + Ward Floor · not a road map
        </text>

        {/* Corridor bands */}
        <rect x="100" y="335" width="480" height="50" fill="#e2e8f0" opacity="0.65" />
        <rect x="520" y="95" width="50" height="375" fill="#e2e8f0" opacity="0.65" />
        <rect x="100" y="430" width="700" height="50" fill="#e2e8f0" opacity="0.45" />
        <rect x="520" y="160" width="290" height="50" fill="#e2e8f0" opacity="0.45" />

        {/* Decorative rooms */}
        {DECOR.map((d) => (
          <g key={d.text}>
            <rect x={d.x} y={d.y} width={d.w} height={d.h} rx="10" fill={d.fill} stroke="#cbd5e1" strokeWidth="1.5" />
            <text x={d.x + d.w / 2} y={d.y + d.h / 2 - 2} textAnchor="middle" fontSize="13" fontWeight="600" fill="#475569">{d.text}</text>
            <text x={d.x + d.w / 2} y={d.y + d.h / 2 + 16} textAnchor="middle" fontSize="11" fill="#94a3b8">{d.sub}</text>
          </g>
        ))}

        {/* Graph rooms */}
        {Object.entries(NODES).map(([id, n]) => n.room && (
          <rect
            key={id}
            x={n.room[0]} y={n.room[1]} width={n.room[2]} height={n.room[3]} rx="12"
            fill={n.fill}
            stroke={highlighted.has(id) ? routeColor : '#94a3b8'}
            strokeWidth={highlighted.has(id) ? 3.5 : 1.5}
          />
        ))}

        {/* All corridor edges Dijkstra searches */}
        {EDGES.map(([from, to, weight, pts]) => {
          const mid = pts[Math.floor(pts.length / 2)];
          return (
            <g key={`${from}-${to}`}>
              <polyline points={toPoints(pts)} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 7" />
              <text x={mid[0] + 6} y={mid[1] - 6} fontSize="11" fill="#64748b">{weight}s</text>
            </g>
          );
        })}

        {/* Highlighted shortest path */}
        {highlightSegments.map((pts, i) => (
          <polyline
            key={i}
            points={toPoints(pts)}
            fill="none"
            stroke={routeColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={isDemoPreview ? '14 10' : undefined}
            opacity="0.92"
          />
        ))}

        {/* Node markers + labels */}
        {Object.entries(NODES).map(([id, n]) => {
          const active = highlighted.has(id);
          return (
            <g key={id}>
              <circle
                cx={n.x} cy={n.y} r={active ? 14 : 10}
                fill={id === 'KITCHEN' ? '#dc2626' : active ? '#22c55e' : '#e2e8f0'}
                stroke={active ? '#14532d' : '#475569'} strokeWidth="2.5"
              />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                {id === 'KITCHEN' ? '🍳' : active ? '✓' : '•'}
              </text>
              <text x={n.x} y={n.y - 22} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a"
                stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{n.label}</text>
              <text x={n.x} y={n.y + 30} textAnchor="middle" fontSize="11" fill="#64748b"
                stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{n.sub}</text>
            </g>
          );
        })}

        {/* Beds in wards / ICU */}
        {[[70, 130], [150, 130], [70, 195], [150, 195], [705, 145], [790, 145], [705, 215], [790, 215], [480, 80], [560, 80]].map(([x, y], i) => (
          <g key={i} opacity="0.55">
            <rect x={x} y={y} width="42" height="18" rx="4" fill="#ffffff" stroke="#64748b" />
            <rect x={x} y={y} width="12" height="18" rx="4" fill="#bfdbfe" stroke="#64748b" />
          </g>
        ))}

        {/* North arrow + scale bar + legend */}
        <g>
          <circle cx="875" cy="70" r="20" fill="#ffffff" stroke="#94a3b8" />
          <path d="M875 54 L883 78 L875 72 L867 78 Z" fill="#dc2626" />
          <text x="875" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">N</text>
          <rect x="35" y="540" width="60" height="7" fill="#0f172a" />
          <rect x="95" y="540" width="60" height="7" fill="#ffffff" stroke="#0f172a" />
          <text x="35" y="535" fontSize="10" fill="#475569">0</text>
          <text x="88" y="535" fontSize="10" fill="#475569">10m</text>
          <text x="148" y="535" fontSize="10" fill="#475569">20m</text>
        </g>

        {/* Entrance */}
        <rect x="415" y="545" width="90" height="12" fill="#16a34a" />
        <text x="460" y="540" textAnchor="middle" fontSize="11" fontWeight="700" fill="#166534">MAIN ENTRANCE · मुख्य ढोका</text>
      </svg>
      <p className="text-xs text-slate-500 mt-2">
        Indoor hospital layout (Nepal) — rooms, corridors, elevator and wards inside the building, not roads.
        Grey dashed = all corridor edges Dijkstra searches (seconds);{' '}
        {isDemoPreview
          ? 'orange dashed = demo preview shortest path Kitchen → Elevator A → Ward B (180s). Advance a delivery ticket to OutForDelivery to see its live route in green.'
          : 'green = live shortest path chosen by Dijkstra through the hospital corridors.'}
      </p>
    </div>
  );
}
