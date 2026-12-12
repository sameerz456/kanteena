// Undirected, weighted by transit seconds. Symmetry verified at load.
export const HOSPITAL_GRAPH = {
  KITCHEN: [
    { to: 'CORRIDOR_1', weight: 30 },
    { to: 'ELEVATOR_A', weight: 60 },
  ],
  CORRIDOR_1: [
    { to: 'KITCHEN', weight: 30 },
    { to: 'ELEVATOR_A', weight: 45 },
    { to: 'WARD_A', weight: 90 },
    { to: 'COUNTER_PICKUP', weight: 40 },
  ],
  ELEVATOR_A: [
    { to: 'KITCHEN', weight: 60 },
    { to: 'CORRIDOR_1', weight: 45 },
    { to: 'WARD_B', weight: 120 },
    { to: 'ICU_WING', weight: 150 },
    { to: 'DOCTOR_CABIN_1', weight: 100 },
  ],
  WARD_A: [{ to: 'CORRIDOR_1', weight: 90 }],
  WARD_B: [{ to: 'ELEVATOR_A', weight: 120 }],
  ICU_WING: [{ to: 'ELEVATOR_A', weight: 150 }],
  DOCTOR_CABIN_1: [
    { to: 'ELEVATOR_A', weight: 100 },
    { to: 'COUNTER_PICKUP', weight: 80 },
  ],
  COUNTER_PICKUP: [
    { to: 'CORRIDOR_1', weight: 40 },
    { to: 'DOCTOR_CABIN_1', weight: 80 },
  ],
};

(function assertSymmetric(graph) {
  for (const [from, edges] of Object.entries(graph)) {
    for (const { to, weight } of edges) {
      const reverse = (graph[to] || []).find((e) => e.to === from);
      if (!reverse) throw new Error(`Graph asymmetry: ${from}→${to} has no reverse edge`);
      if (reverse.weight !== weight) {
        throw new Error(`Graph asymmetry: ${from}→${to}=${weight} vs ${to}→${from}=${reverse.weight}`);
      }
    }
  }
})(HOSPITAL_GRAPH);
