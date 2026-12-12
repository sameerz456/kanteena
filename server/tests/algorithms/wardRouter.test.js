import { describe, it, expect } from '@jest/globals';
import { dijkstra, dijkstraAll, dijkstraMultiStop } from '../../algorithms/wardRouter.js';
import { HOSPITAL_GRAPH } from '../../config/hospitalGraph.js';

describe('dijkstra', () => {
  it('KITCHEN → WARD_B via East Stairs = 118s (mapfinal guide)', () => {
    const r = dijkstra(HOSPITAL_GRAPH, 'KITCHEN', 'WARD_B');
    expect(r.distance).toBe(118);
    expect(r.path).toEqual(['KITCHEN','COUNTER_PICKUP','MAIN_LOBBY','STAIR_EAST_F0','STAIR_EAST_F1','WARD_B']);
  });
  it('KITCHEN → WARD_A via West Stairs = 80s (mapfinal guide)', () => {
    const r = dijkstra(HOSPITAL_GRAPH, 'KITCHEN', 'WARD_A');
    expect(r.distance).toBe(80);
    expect(r.path).toEqual(['KITCHEN','STAIR_WEST_F0','STAIR_WEST_F1','WARD_A']);
  });
  it('rejects negative edge weight', () => {
    const bad = { A: [{ to: 'B', weight: -5 }], B: [{ to: 'A', weight: -5 }] };
    expect(() => dijkstraAll(bad, 'A')).toThrow(/non-negative/);
  });
});

describe('dijkstraMultiStop', () => {
  it('orders stops nearest-first', () => {
    const r = dijkstraMultiStop(HOSPITAL_GRAPH, 'KITCHEN', ['ICU_WING', 'WARD_B', 'WARD_A']);
    expect(r.orderedStops.map((s) => s.node)).toEqual(['WARD_A', 'ICU_WING', 'WARD_B']);
  });
  it('handles empty destinations', () => {
    expect(dijkstraMultiStop(HOSPITAL_GRAPH, 'KITCHEN', []).orderedStops).toEqual([]);
  });
});
describe('dijkstra extra (supplemental)', () => {
  it('multi-stop total equals sum of leg distances', () => {
    const r = dijkstraMultiStop(HOSPITAL_GRAPH, 'KITCHEN', ['WARD_A', 'WARD_B']);
    expect(r.orderedStops.map((s) => s.node)).toEqual(['WARD_A', 'WARD_B']);
    expect(r.totalTimeSeconds).toBe(r.orderedStops.reduce((s, x) => s + x.distance, 0));
    expect(r.totalTimeSeconds).toBeGreaterThan(0);
  });
});
