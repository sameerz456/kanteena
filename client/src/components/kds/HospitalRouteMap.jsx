import { useState, useMemo } from 'react';

const MAP_NODES = {
  KITCHEN: { id: 'KITCHEN', name: 'Main Kitchen', floor: 0, type: 'source', x: 90, y: 260 },
  COUNTER_PICKUP: { id: 'COUNTER_PICKUP', name: 'Pickup Counter', floor: 0, type: 'pickup', x: 210, y: 260 },
  MAIN_LOBBY: { id: 'MAIN_LOBBY', name: 'Central Atrium', floor: 0, type: 'junction', x: 350, y: 260 },
  EMERGENCY_ER: { id: 'EMERGENCY_ER', name: 'Emergency ER', floor: 0, type: 'ward', x: 210, y: 360 },
  OPD_WING: { id: 'OPD_WING', name: 'OPD Wing', floor: 0, type: 'ward', x: 490, y: 360 },
  STAIR_WEST_F0: { id: 'STAIR_WEST_F0', name: 'West Stairs (G)', floor: 0, type: 'stairs', x: 170, y: 165 },
  ELEVATOR_A_F0: { id: 'ELEVATOR_A_F0', name: 'Central Lift (G)', floor: 0, type: 'elevator', x: 350, y: 165 },
  STAIR_EAST_F0: { id: 'STAIR_EAST_F0', name: 'East Stairs (G)', floor: 0, type: 'stairs', x: 530, y: 165 },

  STAIR_WEST_F1: { id: 'STAIR_WEST_F1', name: 'West Stairs (1F)', floor: 1, type: 'stairs', x: 170, y: 165 },
  ELEVATOR_A_F1: { id: 'ELEVATOR_A_F1', name: 'Central Lift (1F)', floor: 1, type: 'elevator', x: 350, y: 165 },
  STAIR_EAST_F1: { id: 'STAIR_EAST_F1', name: 'East Stairs (1F)', floor: 1, type: 'stairs', x: 530, y: 165 },
  WARD_A: { id: 'WARD_A', name: 'Ward A (Beds 1-10)', floor: 1, type: 'ward', x: 170, y: 75 },
  WARD_B: { id: 'WARD_B', name: 'Ward B (Beds 11-20)', floor: 1, type: 'ward', x: 530, y: 75 },
  DIAGNOSTICS_LAB: { id: 'DIAGNOSTICS_LAB', name: 'Diagnostics Lab', floor: 1, type: 'ward', x: 170, y: 285 },
  MATERNITY_WARD: { id: 'MATERNITY_WARD', name: 'Maternity Ward C', floor: 1, type: 'ward', x: 530, y: 285 },

  STAIR_WEST_F2: { id: 'STAIR_WEST_F2', name: 'West Stairs (2F)', floor: 2, type: 'stairs', x: 170, y: 165 },
  ELEVATOR_A_F2: { id: 'ELEVATOR_A_F2', name: 'Central Lift (2F)', floor: 2, type: 'elevator', x: 350, y: 165 },
  STAIR_EAST_F2: { id: 'STAIR_EAST_F2', name: 'East Stairs (2F)', floor: 2, type: 'stairs', x: 530, y: 165 },
  ICU_WING: { id: 'ICU_WING', name: 'ICU & Post-Op', floor: 2, type: 'ward', x: 170, y: 75 },
  SURGICAL_WARD: { id: 'SURGICAL_WARD', name: 'Surgical Ward D', floor: 2, type: 'ward', x: 170, y: 285 },
  DOCTOR_CABIN_1: { id: 'DOCTOR_CABIN_1', name: 'Doctor Cabin 1', floor: 2, type: 'cabin', x: 530, y: 75 },
  DOCTOR_CABIN_2: { id: 'DOCTOR_CABIN_2', name: 'Doctor Cabin 2', floor: 2, type: 'cabin', x: 530, y: 285 },
};

const FLOOR_EDGES = {
  0: [
    ['KITCHEN', 'COUNTER_PICKUP'],
    ['KITCHEN', 'STAIR_WEST_F0'],
    ['COUNTER_PICKUP', 'MAIN_LOBBY'],
    ['COUNTER_PICKUP', 'EMERGENCY_ER'],
    ['MAIN_LOBBY', 'ELEVATOR_A_F0'],
    ['MAIN_LOBBY', 'OPD_WING'],
    ['MAIN_LOBBY', 'STAIR_EAST_F0'],
    ['OPD_WING', 'STAIR_EAST_F0'],
  ],
  1: [
    ['STAIR_WEST_F1', 'WARD_A'],
    ['STAIR_WEST_F1', 'DIAGNOSTICS_LAB'],
    ['STAIR_WEST_F1', 'ELEVATOR_A_F1'],
    ['ELEVATOR_A_F1', 'STAIR_EAST_F1'],
    ['STAIR_EAST_F1', 'WARD_B'],
    ['STAIR_EAST_F1', 'MATERNITY_WARD'],
  ],
  2: [
    ['STAIR_WEST_F2', 'ICU_WING'],
    ['STAIR_WEST_F2', 'SURGICAL_WARD'],
    ['STAIR_WEST_F2', 'ELEVATOR_A_F2'],
    ['ELEVATOR_A_F2', 'STAIR_EAST_F2'],
    ['STAIR_EAST_F2', 'DOCTOR_CABIN_1'],
    ['STAIR_EAST_F2', 'DOCTOR_CABIN_2'],
  ],
};

const EDGE_WEIGHTS = { 'KITCHEN-COUNTER_PICKUP':15,'KITCHEN-STAIR_WEST_F0':25,'COUNTER_PICKUP-MAIN_LOBBY':20,'COUNTER_PICKUP-EMERGENCY_ER':30,'MAIN_LOBBY-ELEVATOR_A_F0':18,'MAIN_LOBBY-OPD_WING':32,'MAIN_LOBBY-STAIR_EAST_F0':28,'OPD_WING-STAIR_EAST_F0':25,'STAIR_WEST_F0-STAIR_WEST_F1':35,'ELEVATOR_A_F0-ELEVATOR_A_F1':45,'STAIR_EAST_F0-STAIR_EAST_F1':35,'STAIR_WEST_F1-WARD_A':20,'STAIR_WEST_F1-DIAGNOSTICS_LAB':24,'STAIR_WEST_F1-ELEVATOR_A_F1':26,'ELEVATOR_A_F1-STAIR_EAST_F1':26,'STAIR_EAST_F1-WARD_B':20,'STAIR_EAST_F1-MATERNITY_WARD':24,'STAIR_WEST_F1-STAIR_WEST_F2':35,'ELEVATOR_A_F1-ELEVATOR_A_F2':40,'STAIR_EAST_F1-STAIR_EAST_F2':35,'STAIR_WEST_F2-ICU_WING':22,'STAIR_WEST_F2-SURGICAL_WARD':24,'STAIR_WEST_F2-ELEVATOR_A_F2':26,'ELEVATOR_A_F2-STAIR_EAST_F2':26,'STAIR_EAST_F2-DOCTOR_CABIN_1':18,'STAIR_EAST_F2-DOCTOR_CABIN_2':22 };
const ALL_EDGES = Object.keys(EDGE_WEIGHTS).map((k) => k.split('-'));
function clientRoute(to) {
  const dist = { KITCHEN: 0 }; const prev = {}; const done = new Set();
  while (true) { let u = null; let best = Infinity;
    for (const [n, d] of Object.entries(dist)) if (!done.has(n) && d < best) { best = d; u = n; }
    if (!u || u === to) break; done.add(u);
    for (const [a, b] of ALL_EDGES) { const v = a === u ? b : b === u ? a : null;
      if (v) { const nd = dist[u] + EDGE_WEIGHTS[[a, b].sort().join('-')] || dist[u] + EDGE_WEIGHTS[`${a}-${b}`] || dist[u] + EDGE_WEIGHTS[`${b}-${a}`];
        if (dist[v] === undefined || nd < dist[v]) { dist[v] = nd; prev[v] = u; } } } }
  const path = [to]; let c = to; while (c !== 'KITCHEN' && prev[c]) { c = prev[c]; path.unshift(c); }
  return { fullPath: path, stopSequence: [MAP_NODES[to]], totalSeconds: dist[to], estimatedMinutes: Number((dist[to] / 60).toFixed(1)) };
}
export default function HospitalRouteMap({ route }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(null);
  const [zoom, setZoom] = useState(1);
  const live = route?.routePlan;
  const routeData = searched || (live?.fullPath?.length > 1 ? live : clientRoute('WARD_B'));
  const [selectedFloor, setSelectedFloor] = useState(0);

  const fullPath = routeData?.fullPath || [];
  const stopSequence = routeData?.stopSequence || [];
  const stopOrderMap = useMemo(() => {
    const map = {};
    stopSequence.forEach((stop, idx) => {
      map[stop.id] = idx + 1;
    });
    return map;
  }, [stopSequence]);

  const activeSegments = useMemo(() => {
    const segments = [];
    for (let i = 0; i < fullPath.length - 1; i++) {
      const a = MAP_NODES[fullPath[i]];
      const b = MAP_NODES[fullPath[i + 1]];
      if (a && b && a.floor === selectedFloor && b.floor === selectedFloor) {
        segments.push([a, b]);
      }
    }
    return segments;
  }, [fullPath, selectedFloor]);

  const floorNodes = Object.values(MAP_NODES).filter((n) => n.floor === selectedFloor);

  return (
    <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-700 p-4 shadow-lg">
      <div className="relative mb-3">
        <input value={query} onChange={(e) => { setQuery(e.target.value); setSearched(null); }} placeholder="🔍 Search hospital: Ward B, ICU, OPD, Emergency…" className="w-full rounded-full px-4 py-2 text-sm text-slate-900 outline-none" aria-label="Search hospital destination" />
        {query && !searched && <div className="absolute z-10 mt-1 w-full bg-white text-slate-900 rounded-xl shadow-lg overflow-hidden">
          {Object.values(MAP_NODES).filter((n) => ['ward','cabin','pickup'].includes(n.type) && n.name.toLowerCase().includes(query.toLowerCase())).map((n) => (
            <button key={n.id} className="block w-full text-left px-4 py-2 text-sm hover:bg-slate-100" onClick={() => { setSearched(clientRoute(n.id)); setQuery(n.name); setSelectedFloor(n.floor); }}>📍 <b>{n.name}</b> <span className="text-slate-500">Floor {n.floor}</span></button>))}
        </div>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-bold text-emerald-400">
            Dijkstra Multi-Ward Delivery Map
          </h3>
          <p className="text-xs text-slate-400">
            Total Est. Transit: <span className="text-white font-semibold">{routeData?.totalSeconds ?? 0}s</span> ({routeData?.estimatedMinutes ?? 0} min)
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { floor: 0, label: 'Floor 0 (Kitchen/OPD)' },
            { floor: 1, label: 'Floor 1 (Wards A/B)' },
            { floor: 2, label: 'Floor 2 (ICU/Doctors)' },
          ].map((tab) => {
            const hasStopOnFloor = stopSequence.some((s) => s.floor === tab.floor);
            return (
              <button
                key={tab.floor}
                onClick={() => setSelectedFloor(tab.floor)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                  selectedFloor === tab.floor
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tab.label}
                {hasStopOnFloor && (
                  <span className="w-2 h-2 rounded-full bg-amber-400" title="Active Delivery Stop" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden">
        <div className="flex justify-end gap-1 p-2"><button className="px-2 bg-slate-800 rounded" onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}>+</button><button className="px-2 bg-slate-800 rounded" onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}>−</button><button className="px-2 bg-slate-800 rounded" onClick={() => setZoom(1)}>◎</button></div>
        <svg viewBox="0 0 680 410" className="w-full h-72" style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}>
          {(FLOOR_EDGES[selectedFloor] || []).map(([uId, vId], idx) => {
            const u = MAP_NODES[uId];
            const v = MAP_NODES[vId];
            return (
              <line
                key={idx}
                x1={u.x}
                y1={u.y}
                x2={v.x}
                y2={v.y}
                stroke="#334155"
                strokeWidth="8"
                strokeLinecap="round"
              />
            );
          })}

          {activeSegments.map(([a, b], idx) => (
            <line
              key={`active-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#10b981"
              strokeWidth="5"
              strokeDasharray="8 5"
              strokeLinecap="round"
            />
          ))}

          {floorNodes.map((node) => {
            const stopNum = stopOrderMap[node.id];
            const isOnPath = fullPath.includes(node.id);
            const fill =
              node.id === 'KITCHEN'
                ? '#f59e0b'
                : stopNum
                ? '#10b981'
                : isOnPath
                ? '#0284c7'
                : '#1e293b';

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <circle
                  r={stopNum || node.id === 'KITCHEN' ? 16 : 12}
                  fill={fill}
                  stroke={stopNum ? '#fef08a' : '#64748b'}
                  strokeWidth="2.5"
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {stopNum ? `#${stopNum}` : node.id === 'KITCHEN' ? 'SRC' : node.type === 'elevator' ? 'LIFT' : ''}
                </text>
                <text
                  textAnchor="middle"
                  dy="29"
                  fill="#cbd5e1"
                  fontSize="10"
                  fontWeight="500"
                >
                  {node.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {stopSequence.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Optimal Drop Sequence:</span>
          {stopSequence.map((stop, index) => (
            <button
              key={stop.id}
              onClick={() => setSelectedFloor(stop.floor)}
              className="px-2.5 py-1 rounded-md bg-emerald-950 border border-emerald-700 text-emerald-300 hover:bg-emerald-900"
            >
              #{index + 1} {stop.name} (Floor {stop.floor})
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
