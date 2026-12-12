/**
 * MediBite KDS — 3-Floor Hospital Campus Spatial Graph
 * Zero-cost indoor coordinate & weighted adjacency graph for Dijkstra's Algorithm.
 * Edge weights represent realistic runner transit time in seconds.
 */

const HOSPITAL_NODES = {
  // ================= FLOOR 0: GROUND FLOOR (CANTEEN & OUTPATIENT) =================
  KITCHEN: {
    id: 'KITCHEN',
    name: 'Canteen Main Kitchen',
    floor: 0,
    type: 'source',
    x: 90,
    y: 310,
    isDeliverable: false,
  },
  COUNTER_PICKUP: {
    id: 'COUNTER_PICKUP',
    name: 'Canteen Pickup Counter',
    floor: 0,
    type: 'pickup',
    x: 210,
    y: 310,
    isDeliverable: true,
  },
  MAIN_LOBBY: {
    id: 'MAIN_LOBBY',
    name: 'Central Reception & Atrium',
    floor: 0,
    type: 'junction',
    x: 350,
    y: 310,
    isDeliverable: false,
  },
  EMERGENCY_ER: {
    id: 'EMERGENCY_ER',
    name: 'Emergency & Trauma Ward',
    floor: 0,
    type: 'ward',
    x: 210,
    y: 420,
    isDeliverable: true,
  },
  OPD_WING: {
    id: 'OPD_WING',
    name: 'OPD & Pharmacy Wing',
    floor: 0,
    type: 'ward',
    x: 490,
    y: 420,
    isDeliverable: true,
  },
  STAIR_WEST_F0: {
    id: 'STAIR_WEST_F0',
    name: 'West Stairwell (G)',
    floor: 0,
    type: 'stairs',
    x: 170,
    y: 200,
    isDeliverable: false,
  },
  ELEVATOR_A_F0: {
    id: 'ELEVATOR_A_F0',
    name: 'Central Lift Bank (G)',
    floor: 0,
    type: 'elevator',
    x: 350,
    y: 200,
    isDeliverable: false,
  },
  STAIR_EAST_F0: {
    id: 'STAIR_EAST_F0',
    name: 'East Stairwell (G)',
    floor: 0,
    type: 'stairs',
    x: 530,
    y: 200,
    isDeliverable: false,
  },

  // ================= FLOOR 1: GENERAL WARDS & DIAGNOSTICS =================
  STAIR_WEST_F1: {
    id: 'STAIR_WEST_F1',
    name: 'West Stairwell (1F)',
    floor: 1,
    type: 'stairs',
    x: 170,
    y: 200,
    isDeliverable: false,
  },
  ELEVATOR_A_F1: {
    id: 'ELEVATOR_A_F1',
    name: 'Central Lift Bank (1F)',
    floor: 1,
    type: 'elevator',
    x: 350,
    y: 200,
    isDeliverable: false,
  },
  STAIR_EAST_F1: {
    id: 'STAIR_EAST_F1',
    name: 'East Stairwell (1F)',
    floor: 1,
    type: 'stairs',
    x: 530,
    y: 200,
    isDeliverable: false,
  },
  WARD_A: {
    id: 'WARD_A',
    name: 'General Medical Ward A (Beds 1–10)',
    floor: 1,
    type: 'ward',
    x: 170,
    y: 100,
    isDeliverable: true,
  },
  WARD_B: {
    id: 'WARD_B',
    name: 'Diabetic & Endocrine Ward B (Beds 11–20)',
    floor: 1,
    type: 'ward',
    x: 530,
    y: 100,
    isDeliverable: true,
  },
  DIAGNOSTICS_LAB: {
    id: 'DIAGNOSTICS_LAB',
    name: 'Radiology & Pathology Wing',
    floor: 1,
    type: 'ward',
    x: 170,
    y: 340,
    isDeliverable: true,
  },
  MATERNITY_WARD: {
    id: 'MATERNITY_WARD',
    name: 'Maternity & Pediatric Ward C',
    floor: 1,
    type: 'ward',
    x: 530,
    y: 340,
    isDeliverable: true,
  },

  // ================= FLOOR 2: CRITICAL CARE & DOCTOR CABINS =================
  STAIR_WEST_F2: {
    id: 'STAIR_WEST_F2',
    name: 'West Stairwell (2F)',
    floor: 2,
    type: 'stairs',
    x: 170,
    y: 200,
    isDeliverable: false,
  },
  ELEVATOR_A_F2: {
    id: 'ELEVATOR_A_F2',
    name: 'Central Lift Bank (2F)',
    floor: 2,
    type: 'elevator',
    x: 350,
    y: 200,
    isDeliverable: false,
  },
  STAIR_EAST_F2: {
    id: 'STAIR_EAST_F2',
    name: 'East Stairwell (2F)',
    floor: 2,
    type: 'stairs',
    x: 530,
    y: 200,
    isDeliverable: false,
  },
  ICU_WING: {
    id: 'ICU_WING',
    name: 'ICU & Post-Op Recovery Wing',
    floor: 2,
    type: 'ward',
    x: 170,
    y: 100,
    isDeliverable: true,
  },
  SURGICAL_WARD: {
    id: 'SURGICAL_WARD',
    name: 'Post-Surgical Ward D',
    floor: 2,
    type: 'ward',
    x: 170,
    y: 340,
    isDeliverable: true,
  },
  DOCTOR_CABIN_1: {
    id: 'DOCTOR_CABIN_1',
    name: 'Duty Doctors & Consultants Cabin 1',
    floor: 2,
    type: 'cabin',
    x: 530,
    y: 100,
    isDeliverable: true,
  },
  DOCTOR_CABIN_2: {
    id: 'DOCTOR_CABIN_2',
    name: 'Surgical & Cardiology Cabin 2',
    floor: 2,
    type: 'cabin',
    x: 530,
    y: 340,
    isDeliverable: true,
  },
};

/**
 * Undirected (bidirectional) weighted edges: [nodeA, nodeB, transitSeconds, corridorLabel]
 */
const HOSPITAL_EDGES = [
  // Floor 0 Corridors
  ['KITCHEN', 'COUNTER_PICKUP', 15, 'Kitchen Pass-Through'],
  ['KITCHEN', 'STAIR_WEST_F0', 25, 'West Service Corridor'],
  ['COUNTER_PICKUP', 'MAIN_LOBBY', 20, 'Canteen Main Hallway'],
  ['COUNTER_PICKUP', 'EMERGENCY_ER', 30, 'Trauma Access Ramp'],
  ['MAIN_LOBBY', 'ELEVATOR_A_F0', 18, 'Central Atrium Lobby'],
  ['MAIN_LOBBY', 'OPD_WING', 32, 'South Outpatient Corridor'],
  ['MAIN_LOBBY', 'STAIR_EAST_F0', 28, 'East Lobby Gallery'],
  ['OPD_WING', 'STAIR_EAST_F0', 25, 'East Wing Link'],

  // Vertical Shafts: Floor 0 <-> Floor 1
  ['STAIR_WEST_F0', 'STAIR_WEST_F1', 35, 'West Stairs (G → 1F)'],
  ['ELEVATOR_A_F0', 'ELEVATOR_A_F1', 45, 'Central Lift (G → 1F)'],
  ['STAIR_EAST_F0', 'STAIR_EAST_F1', 35, 'East Stairs (G → 1F)'],

  // Floor 1 Corridors
  ['STAIR_WEST_F1', 'WARD_A', 20, 'North-West Ward A Corridor'],
  ['STAIR_WEST_F1', 'DIAGNOSTICS_LAB', 24, 'South-West Lab Corridor'],
  ['STAIR_WEST_F1', 'ELEVATOR_A_F1', 26, '1F West Skybridge'],
  ['ELEVATOR_A_F1', 'STAIR_EAST_F1', 26, '1F East Skybridge'],
  ['STAIR_EAST_F1', 'WARD_B', 20, 'North-East Ward B Corridor'],
  ['STAIR_EAST_F1', 'MATERNITY_WARD', 24, 'South-East Maternity Corridor'],

  // Vertical Shafts: Floor 1 <-> Floor 2
  ['STAIR_WEST_F1', 'STAIR_WEST_F2', 35, 'West Stairs (1F → 2F)'],
  ['ELEVATOR_A_F1', 'ELEVATOR_A_F2', 40, 'Central Lift (1F → 2F)'],
  ['STAIR_EAST_F1', 'STAIR_EAST_F2', 35, 'East Stairs (1F → 2F)'],

  // Floor 2 Corridors
  ['STAIR_WEST_F2', 'ICU_WING', 22, 'ICU Airlock Corridor'],
  ['STAIR_WEST_F2', 'SURGICAL_WARD', 24, 'South-West Surgical Corridor'],
  ['STAIR_WEST_F2', 'ELEVATOR_A_F2', 26, '2F West Skybridge'],
  ['ELEVATOR_A_F2', 'STAIR_EAST_F2', 26, '2F East Skybridge'],
  ['STAIR_EAST_F2', 'DOCTOR_CABIN_1', 18, 'Consultants Gallery'],
  ['STAIR_EAST_F2', 'DOCTOR_CABIN_2', 22, 'Cardiology Doctors Corridor'],
];

/**
 * Optional alias table if existing DB records use custom ward labels
 */
const NODE_ALIASES = {
  'WARD-A': 'WARD_A',
  'WARD-B': 'WARD_B',
  'ICU': 'ICU_WING',
  'CABIN-1': 'DOCTOR_CABIN_1',
  'CABIN-2': 'DOCTOR_CABIN_2',
  'ER': 'EMERGENCY_ER',
  'OPD': 'OPD_WING',
  'COUNTER': 'COUNTER_PICKUP',
};

const resolveNodeId = (rawId) => {
  if (!rawId) return 'COUNTER_PICKUP';
  const normalized = String(rawId).trim().toUpperCase();
  if (HOSPITAL_NODES[normalized]) return normalized;
  if (NODE_ALIASES[normalized]) return NODE_ALIASES[normalized];
  return normalized;
};

/**
 * Builds an adjacency list map with optional blocked nodes/edges for live outage simulation.
 */
const buildAdjacencyList = ({ blockedNodes = [], blockedEdges = [] } = {}) => {
  const blockedNodeSet = new Set(blockedNodes.map(resolveNodeId));
  const blockedEdgeSet = new Set(
    blockedEdges.map(([u, v]) => [resolveNodeId(u), resolveNodeId(v)].sort().join('::'))
  );

  const adj = {};
  for (const nodeId of Object.keys(HOSPITAL_NODES)) {
    adj[nodeId] = [];
  }

  for (const [u, v, weight, label] of HOSPITAL_EDGES) {
    if (blockedNodeSet.has(u) || blockedNodeSet.has(v)) continue;
    const edgeKey = [u, v].sort().join('::');
    if (blockedEdgeSet.has(edgeKey)) continue;

    adj[u].push({ to: v, weight, label });
    adj[v].push({ to: u, weight, label });
  }

  return adj;
};

export { HOSPITAL_NODES, HOSPITAL_EDGES, NODE_ALIASES, resolveNodeId, buildAdjacencyList };
// Backward-compatible adjacency used by order validation and legacy tests.
export const HOSPITAL_GRAPH = buildAdjacencyList();
