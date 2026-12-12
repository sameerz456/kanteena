// ─────────────────────────────────────────────────────────────
// MediBite KDS — Algorithm 3: Dijkstra Ward Router
// Computes shortest paths in the hospital corridor graph.
// ─────────────────────────────────────────────────────────────

import { MinHeap } from './priorityQueue.js';

export function dijkstraAll(graph, source) {
  validateGraph(graph);
  if (!graph[source]) throw new Error(`dijkstra: source '${source}' not in graph`);

  const distances = new Map();
  const previous = new Map();
  const heap = new MinHeap();

  for (const node of Object.keys(graph)) {
    distances.set(node, Infinity);
    previous.set(node, null);
  }
  distances.set(source, 0);
  heap.insert({ id: source, priorityScore: 0, createdAt: new Date(0) });

  while (!heap.isEmpty()) {
    const { id: current } = heap.pop();
    for (const edge of graph[current] || []) {
      const alt = distances.get(current) + edge.weight;
      if (alt < distances.get(edge.to)) {
        distances.set(edge.to, alt);
        previous.set(edge.to, current);
        heap.upsert({ id: edge.to, priorityScore: alt });
      }
    }
  }

  const result = new Map();
  for (const node of Object.keys(graph)) {
    result.set(node, { distance: distances.get(node), path: reconstructPath(previous, source, node) });
  }
  return result;
}

export function dijkstra(graph, source, target) {
  const found = dijkstraAll(graph, source).get(target);
  if (!found || found.distance === Infinity) return null;
  return found;
}

export function dijkstraMultiStop(graph, source, destinations) {
  if (destinations.length === 0) return { orderedStops: [], totalTimeSeconds: 0 };

  const allDistances = new Map();
  allDistances.set(source, dijkstraAll(graph, source));
  for (const d of destinations) {
    if (!allDistances.has(d)) allDistances.set(d, dijkstraAll(graph, d));
  }

  const remaining = new Set(destinations);
  const orderedStops = [];
  let current = source;
  let total = 0;

  while (remaining.size > 0) {
    let nearest = null, nearestDist = Infinity, nearestPath = null;
    const currentDistances = allDistances.get(current);
    for (const dest of remaining) {
      const info = currentDistances.get(dest);
      if (info && info.distance < nearestDist) {
        nearestDist = info.distance;
        nearest = dest;
        nearestPath = info.path;
      }
    }
    if (!nearest) break;
    orderedStops.push({ node: nearest, distance: nearestDist, path: nearestPath });
    total += nearestDist;
    remaining.delete(nearest);
    current = nearest;
  }
  return { orderedStops, totalTimeSeconds: total };
}

function reconstructPath(previous, source, target) {
  if (previous.get(target) === null && target !== source) return null;
  const path = [];
  let node = target;
  while (node !== null) {
    path.unshift(node);
    if (node === source) break;
    node = previous.get(node);
  }
  return path;
}

function validateGraph(graph) {
  if (!graph || typeof graph !== 'object') throw new Error('validateGraph: graph must be an object');
  for (const [node, edges] of Object.entries(graph)) {
    if (!Array.isArray(edges)) throw new Error(`validateGraph: edges of '${node}' must be an array`);
    for (const e of edges) {
      if (typeof e.weight !== 'number' || e.weight < 0) {
        throw new Error(`validateGraph: edge '${node}' → '${e.to}' has invalid weight ${e.weight}. Dijkstra requires non-negative weights.`);
      }
    }
  }
}

// ── mapfinal.md guide API: 3-floor graph, outage rerouting ──
import { HOSPITAL_NODES, HOSPITAL_EDGES, resolveNodeId, buildAdjacencyList } from '../config/hospitalGraph.js';

export function findShortestPath(rawStart, rawEnd, options = {}) {
  const from = resolveNodeId(rawStart); const to = resolveNodeId(rawEnd);
  if (!HOSPITAL_NODES[from]) throw new Error(`Invalid startNode: ${rawStart}`);
  if (!HOSPITAL_NODES[to]) throw new Error(`Invalid endNode: ${rawEnd}`);
  const graph = buildAdjacencyList(options);
  const found = dijkstra(graph, from, to);
  if (!found) return { reachable: false, from, to, totalSeconds: Infinity, estimatedMinutes: Infinity, path: [], nodes: [], steps: [] };
  const steps = [];
  for (let i = 0; i < found.path.length - 1; i++) {
    const a = found.path[i]; const b = found.path[i + 1];
    const edge = (graph[a] || []).find((e) => e.to === b);
    steps.push({ stepNumber: i + 1, from: HOSPITAL_NODES[a], to: HOSPITAL_NODES[b], corridor: edge?.label, seconds: edge?.weight, floorChange: HOSPITAL_NODES[a].floor !== HOSPITAL_NODES[b].floor });
  }
  return { reachable: true, from, to, totalSeconds: found.distance, estimatedMinutes: Number((found.distance / 60).toFixed(1)), path: found.path, nodes: found.path.map((id) => HOSPITAL_NODES[id]), steps };
}

export function optimizeMultiWardRoute(destinations = [], rawStart = 'KITCHEN', options = {}) {
  const startNode = resolveNodeId(rawStart);
  const unvisited = new Set(destinations.map(resolveNodeId).filter((n) => n && n !== startNode && HOSPITAL_NODES[n]));
  const stopSequence = []; const legs = []; const fullPath = [startNode]; const unreachableStops = [];
  let current = startNode; let totalSeconds = 0;
  while (unvisited.size) {
    let best = null; let bestTarget = null;
    for (const c of unvisited) { const leg = findShortestPath(current, c, options); if (leg.reachable && (!best || leg.totalSeconds < best.totalSeconds)) { best = leg; bestTarget = c; } }
    if (!best) { unreachableStops.push(...unvisited); break; }
    unvisited.delete(bestTarget); stopSequence.push(HOSPITAL_NODES[bestTarget]); legs.push(best);
    totalSeconds += best.totalSeconds; fullPath.push(...best.path.slice(1)); current = bestTarget;
  }
  return { startNode, stopSequence, legs, fullPath, fullNodes: fullPath.map((id) => HOSPITAL_NODES[id]), totalSeconds, estimatedMinutes: Number((totalSeconds / 60).toFixed(1)), unreachableStops,
    orderedStops: legs.map((l) => ({ node: l.to, distance: l.totalSeconds, path: l.path })), totalTimeSeconds: totalSeconds };
}

export function validateHospitalGraph() {
  const errors = [];
  for (const [u, v, w] of HOSPITAL_EDGES) {
    if (!HOSPITAL_NODES[u]) errors.push(`Unknown source node in edge: ${u}`);
    if (!HOSPITAL_NODES[v]) errors.push(`Unknown target node in edge: ${v}`);
    if (typeof w !== 'number' || w <= 0) errors.push(`Non-positive edge weight (${w}) between ${u} and ${v}`);
  }
  for (const n of Object.values(HOSPITAL_NODES)) if (n.isDeliverable && !findShortestPath('KITCHEN', n.id).reachable) errors.push(`Deliverable node ${n.id} is unreachable from KITCHEN`);
  return { valid: errors.length === 0, nodeCount: Object.keys(HOSPITAL_NODES).length, edgeCount: HOSPITAL_EDGES.length, errors };
}
