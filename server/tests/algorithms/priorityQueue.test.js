import { describe, it, expect } from '@jest/globals';
import { MinHeap, computePriorityScore, buildKdsQueue } from '../../algorithms/priorityQueue.js';

describe('computePriorityScore', () => {
  it('follows P = W + T_prep - 1.5*T_wait', () => {
    expect(computePriorityScore({ roleUrgencyWeight: 10, maxPrepTimeMins: 12, waitMinutes: 0 })).toBe(22);
    expect(computePriorityScore({ roleUrgencyWeight: 10, maxPrepTimeMins: 12, waitMinutes: 10 })).toBe(7);
  });
  it('decreases as wait time grows', () => {
    const base = { roleUrgencyWeight: 50, maxPrepTimeMins: 10 };
    expect(computePriorityScore({ ...base, waitMinutes: 0 }))
      .toBeGreaterThan(computePriorityScore({ ...base, waitMinutes: 20 }));
  });
});

describe('MinHeap', () => {
  it('returns null on empty pop', () => {
    expect(new MinHeap().pop()).toBeNull();
  });
  it('pops ascending by priorityScore', () => {
    const h = new MinHeap();
    [3, 1, 4, 1, 5].forEach((p, i) => h.insert({ id: `t${i}`, priorityScore: p, createdAt: new Date(i) }));
    expect(h.toArray().map((t) => t.priorityScore)).toEqual([1, 1, 3, 4, 5]);
  });
  it('tie-breaks by createdAt FIFO', () => {
    const h = new MinHeap();
    h.insert({ id: 'newer', priorityScore: 30, createdAt: new Date('2026-01-02') });
    h.insert({ id: 'older', priorityScore: 30, createdAt: new Date('2026-01-01') });
    expect(h.pop().id).toBe('older');
  });
});

describe('buildKdsQueue — starvation-freedom', () => {
  it('medication-scheduled patient beats fresh visitor', () => {
    const now = Date.now();
    const queue = buildKdsQueue([
      { _id: 'visitor', roleUrgencyWeight: 50, maxPrepTimeMins: 5, createdAt: new Date(now - 60_000) },
      { _id: 'medicated', roleUrgencyWeight: 10, maxPrepTimeMins: 12, createdAt: new Date(now - 60_000) },
    ], now);
    expect(queue[0].id).toBe('medicated');
  });
  it('starving visitor (60 min) overtakes fresh medication order', () => {
    const now = Date.now();
    const queue = buildKdsQueue([
      { _id: 'fresh-med', roleUrgencyWeight: 10, maxPrepTimeMins: 12, createdAt: new Date(now) },
      { _id: 'starving-visitor', roleUrgencyWeight: 50, maxPrepTimeMins: 5, createdAt: new Date(now - 60 * 60_000) },
    ], now);
    expect(queue[0].id).toBe('starving-visitor');
  });
});
describe('MinHeap upsert (supplemental)', () => {
  it('updates an existing ticket score in place', () => {
    const h = new MinHeap();
    h.insert({ id: 'a', priorityScore: 50, createdAt: new Date(0) });
    h.insert({ id: 'b', priorityScore: 40, createdAt: new Date(0) });
    h.upsert({ id: 'a', priorityScore: 10 });
    expect(h.size()).toBe(2);
    expect(h.pop().id).toBe('a');
  });
});
