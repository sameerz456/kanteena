// ─────────────────────────────────────────────────────────────
// MediBite KDS — Algorithm 1: Dynamic Min-Heap Priority Queue
// Pure module. No DB, no Express, no side effects.
// Complexity: O(log n) insert/pop, O(1) peek, O(n) toArray
// ─────────────────────────────────────────────────────────────

/**
 * Priority score formula (LOWER = MORE URGENT):
 *   P = W_role + T_prep - (ALPHA * T_wait)
 * @param {number} roleUrgencyWeight — 10 | 20 | 30 | 50
 * @param {number} maxPrepTimeMins   — dish prep time in minutes
 * @param {number} waitMinutes       — minutes since order created
 * @returns {number} priority score P
 */
export function computePriorityScore({ roleUrgencyWeight, maxPrepTimeMins, waitMinutes }) {
  const ALPHA = 1.5;
  const role = Number(roleUrgencyWeight) || 0;
  const prep = Number(maxPrepTimeMins) || 0;
  const wait = Number(waitMinutes) || 0;
  return role + prep - ALPHA * wait;
}

/**
 * Min-Heap of tickets ordered by:
 *   1. priorityScore ASC (lower = higher urgency)
 *   2. createdAt ASC (older first — FIFO tie-break)
 * Ticket shape: { id, priorityScore, createdAt, ...payload }
 */
export class MinHeap {
  constructor() { this._heap = []; }
  size() { return this._heap.length; }
  isEmpty() { return this._heap.length === 0; }
  peek() { return this._heap[0] || null; }

  insert(ticket) {
    if (!ticket || typeof ticket.priorityScore !== 'number') {
      throw new Error('MinHeap.insert: ticket.priorityScore must be a number');
    }
    this._heap.push(ticket);
    this._siftUp(this._heap.length - 1);
    return this;
  }

  upsert(ticket) {
    const idx = this._heap.findIndex((t) => t.id === ticket.id);
    if (idx === -1) return this.insert(ticket);
    this._heap[idx] = { ...this._heap[idx], ...ticket };
    this._siftUp(idx);
    this._siftDown(idx);
    return this;
  }

  pop() {
    if (this._heap.length === 0) return null;
    const top = this._heap[0];
    const last = this._heap.pop();
    if (this._heap.length > 0) {
      this._heap[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  toArray() {
    const out = [];
    while (!this.isEmpty()) out.push(this.pop());
    return out;
  }

  _less(a, b) {
    if (a.priorityScore !== b.priorityScore) return a.priorityScore < b.priorityScore;
    return new Date(a.createdAt).getTime() < new Date(b.createdAt).getTime();
  }
  _siftUp(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this._less(this._heap[i], this._heap[p])) break;
      [this._heap[p], this._heap[i]] = [this._heap[i], this._heap[p]];
      i = p;
    }
  }
  _siftDown(i) {
    const n = this._heap.length;
    while (true) {
      let s = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this._less(this._heap[l], this._heap[s])) s = l;
      if (r < n && this._less(this._heap[r], this._heap[s])) s = r;
      if (s === i) break;
      [this._heap[s], this._heap[i]] = [this._heap[i], this._heap[s]];
      i = s;
    }
  }
}

/**
 * Build a sorted KDS queue from raw Order docs.
 * Recomputes waitMinutes at read time so aging is live.
 */
export function buildKdsQueue(orders, nowMs = Date.now()) {
  const heap = new MinHeap();
  for (const o of orders) {
    const waitMinutes = Math.max(0, (nowMs - new Date(o.createdAt).getTime()) / 60000);
    const priorityScore = computePriorityScore({
      roleUrgencyWeight: o.roleUrgencyWeight,
      maxPrepTimeMins: o.maxPrepTimeMins,
      waitMinutes,
    });
    heap.insert({ id: String(o._id), priorityScore, createdAt: o.createdAt, order: o });
  }
  return heap.toArray();
}
