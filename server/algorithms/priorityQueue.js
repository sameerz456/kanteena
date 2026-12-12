/**
 * MediBite KDS — Algorithm 1: Dynamic Min-Heap + Shortest Job First (SJF) with Aging
 * Priority Score Formula (lower P = higher kitchen urgency):
 *   P = W_role + T_prep - (alpha * T_wait)
 * Time Complexity: O(log n) insert/extract, O(n log n) full queue snapshot
 */

const ROLE_WEIGHTS = {
  MEDICATION_PATIENT: 10, // Scheduled medication-linked meal (e.g., pre-insulin)
  DOCTOR_EXPRESS: 20,     // On-duty doctor / surgeon express shift order
  STANDARD_PATIENT: 30,   // Regular admitted ward patient
  VISITOR_WALKIN: 50,     // Routine counter walk-in
};

const DEFAULT_AGING_ALPHA = 1.5; // Lowers P by 1.5 points per minute waited (prevents starvation)

const resolveRoleWeight = ({ customerRole, isMedicationScheduledMeal = false }) => {
  if (customerRole === 'patient' && isMedicationScheduledMeal) {
    return ROLE_WEIGHTS.MEDICATION_PATIENT;
  }
  if (customerRole === 'doctor') {
    return ROLE_WEIGHTS.DOCTOR_EXPRESS;
  }
  if (customerRole === 'patient') {
    return ROLE_WEIGHTS.STANDARD_PATIENT;
  }
  return ROLE_WEIGHTS.VISITOR_WALKIN;
};

/**
 * Computes dynamic SJF + Aging priority score for a ticket at `nowMs`.
 */
const calculatePriorityScore = (ticket, nowMs = Date.now(), alpha = DEFAULT_AGING_ALPHA) => {
  const roleWeight =
    typeof ticket.roleUrgencyWeight === 'number'
      ? ticket.roleUrgencyWeight
      : resolveRoleWeight(ticket);

  // Shortest Job First (SJF) component: shorter maxPrepTimeMins yields lower score (earlier execution)
  const sjfPrepTime = Math.max(1, Number(ticket.maxPrepTimeMins || 10));

  const createdAtMs = ticket.createdAt ? new Date(ticket.createdAt).getTime() : nowMs;
  const waitMinutes = Math.max(0, (nowMs - createdAtMs) / 60000);

  const score = roleWeight + sjfPrepTime - alpha * waitMinutes;
  return Number(score.toFixed(2));
};

class KdsMinHeap {
  constructor(alpha = DEFAULT_AGING_ALPHA) {
    this.heap = [];
    this.alpha = alpha;
  }

  get size() {
    return this.heap.length;
  }

  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  insert(ticket, nowMs = Date.now()) {
    const entry = {
      ...ticket,
      dynamicPriorityScore: calculatePriorityScore(ticket, nowMs, this.alpha),
    };
    this.heap.push(entry);
    this._bubbleUp(this.heap.length - 1);
    return entry;
  }

  extractMin() {
    if (this.heap.length === 0) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return min;
  }

  /**
   * Re-evaluates all tickets with current wait-time aging and returns sorted KDS queue.
   */
  getOrderedTickets(nowMs = Date.now()) {
    const freshHeap = new KdsMinHeap(this.alpha);
    for (const item of this.heap) {
      freshHeap.insert(item, nowMs);
    }
    const ordered = [];
    while (freshHeap.size > 0) {
      ordered.push(freshHeap.extractMin());
    }
    return ordered;
  }

  _bubbleUp(idx) {
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this.heap[idx].dynamicPriorityScore >= this.heap[parentIdx].dynamicPriorityScore) {
        break;
      }
      [this.heap[idx], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[idx]];
      idx = parentIdx;
    }
  }

  _sinkDown(idx) {
    const len = this.heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (
        left < len &&
        this.heap[left].dynamicPriorityScore < this.heap[smallest].dynamicPriorityScore
      ) {
        smallest = left;
      }
      if (
        right < len &&
        this.heap[right].dynamicPriorityScore < this.heap[smallest].dynamicPriorityScore
      ) {
        smallest = right;
      }
      if (smallest === idx) break;

      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }
}

/**
 * Helper for KDS screen: sorts active tickets via Min-Heap SJF + Aging and groups Ready deliveries by wardNode.
 */
const buildKdsBoardState = (orders = [], nowMs = Date.now()) => {
  const pq = new KdsMinHeap();
  const wardDeliveryGroups = {};

  for (const order of orders) {
    const plainOrder = typeof order.toObject === 'function' ? order.toObject() : order;
    if (['Queued', 'Preparing', 'DietVerified'].includes(plainOrder.status)) {
      pq.insert(plainOrder, nowMs);
    }
    if (
      plainOrder.orderType === 'delivery' &&
      ['Ready', 'OutForDelivery'].includes(plainOrder.status)
    ) {
      const ward = plainOrder.destinationNode || 'GENERAL_WARD';
      if (!wardDeliveryGroups[ward]) wardDeliveryGroups[ward] = [];
      wardDeliveryGroups[ward].push(plainOrder);
    }
  }

  return {
    activeQueue: pq.getOrderedTickets(nowMs),
    wardDeliveryGroups,
  };
};

export {
  ROLE_WEIGHTS,
  DEFAULT_AGING_ALPHA,
  resolveRoleWeight,
  calculatePriorityScore,
  KdsMinHeap,
  buildKdsBoardState,
};

// Backward-compatible aliases for existing KDS/tests (same SJF+aging logic)
export const computePriorityScore = ({ roleUrgencyWeight, maxPrepTimeMins, waitMinutes }) =>
  calculatePriorityScore({ roleUrgencyWeight, maxPrepTimeMins, createdAt: new Date(Date.now() - (waitMinutes || 0) * 60000) });
export class MinHeap extends KdsMinHeap {
  size() { return super.size; }
  isEmpty() { return super.size === 0; }
  insert(ticket, nowMs) {
    if (typeof ticket.priorityScore === 'number') {
      const entry = { ...ticket, dynamicPriorityScore: ticket.priorityScore };
      this.heap.push(entry); this._bubbleUp(this.heap.length - 1); return this;
    }
    super.insert(ticket, nowMs); return this;
  }
  pop() { return this.extractMin(); }
  upsert(ticket) {
    const i = this.heap.findIndex((t) => t.id === ticket.id);
    if (i === -1) return this.insert(ticket);
    this.heap[i] = { ...this.heap[i], ...ticket, dynamicPriorityScore: ticket.priorityScore ?? this.heap[i].dynamicPriorityScore };
    this._bubbleUp(i); this._sinkDown(i); return this;
  }
  toArray() { const out = []; while (this.heap.length) out.push(this.extractMin()); return out; }
  _bubbleUp(i) { while (i > 0) { const p = (i - 1) >> 1; const a=this.heap[i],b=this.heap[p];
    if (a.dynamicPriorityScore > b.dynamicPriorityScore || (a.dynamicPriorityScore===b.dynamicPriorityScore && new Date(a.createdAt||0)>=new Date(b.createdAt||0))) break;
    [this.heap[p],this.heap[i]]=[a,b]; i=p; } }
  _sinkDown(i) { const n=this.heap.length; while(true){let s=i;const l=2*i+1,r=2*i+2;
    const less=(x,y)=>x.dynamicPriorityScore<y.dynamicPriorityScore||(x.dynamicPriorityScore===y.dynamicPriorityScore&&new Date(x.createdAt||0)<new Date(y.createdAt||0));
    if(l<n&&less(this.heap[l],this.heap[s]))s=l; if(r<n&&less(this.heap[r],this.heap[s]))s=r;
    if(s===i)break; [this.heap[s],this.heap[i]]=[this.heap[i],this.heap[s]]; i=s;} }
}
export function buildKdsQueue(orders, nowMs = Date.now()) {
  return buildKdsBoardState(orders.map((o) => ({ status: 'Queued', ...o })), nowMs).activeQueue.map((o) => ({ id: String(o._id), priorityScore: o.dynamicPriorityScore, createdAt: o.createdAt, order: o }));
}
