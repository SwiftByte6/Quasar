import graphData from '@/features/campus/data/navigation-graph.json';
import { getLocationById, getFloor } from '@/features/campus/services/locationService';

const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));

// Build undirected adjacency list once
const adjacency = new Map();
for (const n of graphData.nodes) {
  adjacency.set(n.id, []);
}
for (const e of graphData.edges) {
  if (adjacency.has(e.from) && adjacency.has(e.to)) {
    adjacency.get(e.from).push({ to: e.to, weight: e.distance, edge: e });
    adjacency.get(e.to).push({ to: e.from, weight: e.distance, edge: e });
  }
}

/**
 * Shortest-path routing via Dijkstra across validated corridor waypoints and verified stairs/lifts.
 * Never routes through walls or room interiors.
 */
export function getNavigationRoute(fromId, toId, options = {}) {
  const { accessibleOnly = false } = options;

  const fromLoc = getLocationById(fromId);
  const toLoc = getLocationById(toId);
  const startNodeId = fromLoc ? fromLoc.nodeId : nodeMap.has(fromId) ? fromId : null;
  const endNodeId = toLoc ? toLoc.nodeId : nodeMap.has(toId) ? toId : null;

  if (!startNodeId || !endNodeId) {
    return {
      ok: false,
      error: 'Start or destination location could not be resolved to a corridor entrance node.',
      nodes: [],
      steps: [],
      totalDistance: 0,
    };
  }

  if (startNodeId === endNodeId) {
    const node = nodeMap.get(startNodeId);
    return {
      ok: true,
      nodes: [node],
      segments: [],
      steps: [{ type: 'arrive', floorId: node.floorId, text: `You are already at ${toLoc?.name || toId}.` }],
      totalDistance: 0,
      floorsVisited: [node.floorId],
    };
  }

  const dist = new Map();
  const prev = new Map();
  const prevEdge = new Map();
  const unvisited = new Set(graphData.nodes.map((n) => n.id));

  for (const id of unvisited) dist.set(id, Infinity);
  dist.set(startNodeId, 0);

  while (unvisited.size > 0) {
    let curr = null;
    let bestDist = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id);
      if (d < bestDist) {
        bestDist = d;
        curr = id;
      }
    }
    if (curr === null || bestDist === Infinity || curr === endNodeId) break;
    unvisited.delete(curr);

    const neighbors = adjacency.get(curr) || [];
    for (const { to, weight, edge } of neighbors) {
      if (!unvisited.has(to)) continue;
      if (accessibleOnly && !edge.accessible) continue;
      const alt = bestDist + weight;
      if (alt < dist.get(to)) {
        dist.set(to, alt);
        prev.set(to, curr);
        prevEdge.set(to, edge);
      }
    }
  }

  if (!prev.has(endNodeId)) {
    return {
      ok: false,
      error: accessibleOnly
        ? 'No step-free (lift-only) route connects these two locations.'
        : 'No connected corridor path found between these locations.',
      nodes: [],
      steps: [],
      totalDistance: 0,
    };
  }

  const pathIds = [];
  let cursor = endNodeId;
  while (cursor) {
    pathIds.unshift(cursor);
    cursor = prev.get(cursor);
  }

  const pathNodes = pathIds.map((id) => nodeMap.get(id));
  const totalDistance = Math.round(dist.get(endNodeId) * 10) / 10;

  // Build readable turn-by-turn & floor transition steps
  const steps = [];
  const floorsVisited = [];
  for (let i = 0; i < pathNodes.length; i++) {
    const n = pathNodes[i];
    if (!floorsVisited.includes(n.floorId)) floorsVisited.push(n.floorId);

    if (i === 0) {
      const fl = getFloor(n.floorId);
      steps.push({
        type: 'start',
        floorId: n.floorId,
        text: `Start at ${fromLoc ? `${fromLoc.roomNumber} · ${fromLoc.name}` : n.id} (${fl?.label || n.floorId})`,
      });
      continue;
    }

    const edge = prevEdge.get(n.id);
    const prevNode = pathNodes[i - 1];
    if (edge && (edge.type === 'stair' || edge.type === 'lift') && prevNode.floorId !== n.floorId) {
      const nextFloor = getFloor(n.floorId);
      const prevFloor = getFloor(prevNode.floorId);
      const dir = (nextFloor?.level ?? 0) > (prevFloor?.level ?? 0) ? 'up' : 'down';
      const last = steps[steps.length - 1];
      if (last && last.type === edge.type) {
        last.text = `Take the ${edge.type === 'lift' ? 'Main Lift' : 'Staircase'} ${dir} to ${nextFloor?.label || n.floorId}`;
        last.floorId = n.floorId;
      } else {
        steps.push({
          type: edge.type,
          floorId: n.floorId,
          text: `Take the ${edge.type === 'lift' ? 'Main Lift' : 'Staircase'} ${dir} to ${nextFloor?.label || n.floorId}`,
        });
      }
    }
  }

  const endFloor = getFloor(pathNodes[pathNodes.length - 1].floorId);
  steps.push({
    type: 'arrive',
    floorId: pathNodes[pathNodes.length - 1].floorId,
    text: `Arrive at ${toLoc ? `${toLoc.roomNumber} · ${toLoc.name}` : endNodeId} (${endFloor?.label || ''})`,
  });

  return {
    ok: true,
    from: fromLoc,
    to: toLoc,
    nodes: pathNodes,
    steps,
    totalDistance,
    floorsVisited,
    hasFloorChange: floorsVisited.length > 1,
    estimatedMinutes: Math.max(1, Math.round(totalDistance / 65)),
  };
}
