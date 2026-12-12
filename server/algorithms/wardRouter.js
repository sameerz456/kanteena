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
