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

export function findNearestGraphNode(x, z, floorId) {
  let best = null;
  let bestDist = Infinity;
  for (const n of graphData.nodes) {
    if (floorId && n.floorId !== floorId) continue;
    const d = Math.hypot(n.position[0] - x, n.position[2] - z);
    if (d < bestDist) {
      bestDist = d;
      best = n;
    }
  }
  return best;
}

function runDijkstra(startNodeId, endNodeId, accessibleOnly, penalizedEdges = null) {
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
      const edgeKey = `${curr}->${to}`;
      const penalty = penalizedEdges?.has(edgeKey) ? 22 : 0;
      const alt = bestDist + weight + penalty;
      if (alt < dist.get(to)) {
        dist.set(to, alt);
        prev.set(to, curr);
        prevEdge.set(to, edge);
      }
    }
  }

  if (!prev.has(endNodeId)) return null;

  const pathIds = [];
  let cursor = endNodeId;
  while (cursor) {
    pathIds.unshift(cursor);
    cursor = prev.get(cursor);
  }
  return { pathIds, prevEdge, rawDist: dist.get(endNodeId) };
}

function buildDetailedSteps(pathNodes, prevEdge, fromLoc, toLoc, startLabel) {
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
        nodeId: n.id,
        position: n.position,
        text: `Start at ${fromLoc ? `${fromLoc.roomNumber} · ${fromLoc.name}` : startLabel || n.id} (${fl?.label || n.floorId})`,
      });
      continue;
    }

    const edge = prevEdge.get(n.id);
    const prevNode = pathNodes[i - 1];

    // Vertical floor change
    if (edge && (edge.type === 'stair' || edge.type === 'lift') && prevNode.floorId !== n.floorId) {
      const nextFloor = getFloor(n.floorId);
      const prevFloor = getFloor(prevNode.floorId);
      const dir = (nextFloor?.level ?? 0) > (prevFloor?.level ?? 0) ? 'up' : 'down';
      const last = steps[steps.length - 1];
      const text = `Take the ${edge.type === 'lift' ? 'Main Lift' : 'Staircase'} ${dir} to ${nextFloor?.label || n.floorId}`;
      if (last && last.type === edge.type) {
        last.text = text;
        last.floorId = n.floorId;
        last.nodeId = n.id;
        last.position = n.position;
      } else {
        steps.push({
          type: edge.type,
          floorId: n.floorId,
          nodeId: n.id,
          position: n.position,
          text,
        });
      }
      continue;
    }

    // Geometric turn detection along same floor
    if (i >= 2 && prevNode.floorId === n.floorId && pathNodes[i - 2].floorId === prevNode.floorId) {
      const a = pathNodes[i - 2].position;
      const b = prevNode.position;
      const c = n.position;
      const dx1 = b[0] - a[0];
      const dz1 = b[2] - a[2];
      const dx2 = c[0] - b[0];
      const dz2 = c[2] - b[2];
      const len1 = Math.hypot(dx1, dz1);
      const len2 = Math.hypot(dx2, dz2);

      if (len1 > 1.2 && len2 > 1.2) {
        const cross = (dx1 * dz2 - dz1 * dx2) / (len1 * len2);
        const dot = (dx1 * dx2 + dz1 * dz2) / (len1 * len2);
        if (dot < 0.72) {
          const turnDir = cross > 0 ? 'Turn right' : 'Turn left';
          const segDist = Math.round(len2);
          const nearHint =
            n.type === 'lift-lobby'
              ? 'toward Main Lifts'
              : n.type === 'stair-lobby' || n.type === 'stair'
              ? 'toward Staircase'
              : 'along corridor';
          steps.push({
            type: 'turn',
            floorId: n.floorId,
            nodeId: prevNode.id,
            position: prevNode.position,
            text: `${turnDir} ${nearHint}${segDist > 1 ? ` (~${segDist} m)` : ''}`,
          });
        }
      }
    }
  }

  const endNode = pathNodes[pathNodes.length - 1];
  const endFloor = getFloor(endNode.floorId);
  steps.push({
    type: 'arrive',
    floorId: endNode.floorId,
    nodeId: endNode.id,
    position: endNode.position,
    text: `Arrive at ${toLoc ? `${toLoc.roomNumber} · ${toLoc.name}` : endNode.id} (${endFloor?.label || ''})`,
  });

  return { steps, floorsVisited };
}

/**
 * Shortest-path routing via Dijkstra across validated corridor waypoints and verified stairs/lifts.
 * Supports arbitrary start location IDs, raw node IDs, accessibleOnly (lift-only), and alternativeRoute.
 */
export function getNavigationRoute(fromId, toId, options = {}) {
  const { accessibleOnly = false, alternativeRoute = false, startLabel = null } = options;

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
      from: fromLoc,
      to: toLoc,
      nodes: [node],
      steps: [{ type: 'arrive', floorId: node.floorId, nodeId: node.id, position: node.position, text: `You are already at ${toLoc?.name || toId}.` }],
      totalDistance: 0,
      floorsVisited: [node.floorId],
      hasFloorChange: false,
      accessibleOnly,
      estimatedMinutes: 1,
    };
  }

  const primary = runDijkstra(startNodeId, endNodeId, accessibleOnly, null);
  if (!primary) {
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

  let chosen = primary;
  let isAlternative = false;

  if (alternativeRoute && primary.pathIds.length > 3) {
    const penalized = new Set();
    for (let i = 1; i < primary.pathIds.length - 1; i++) {
      penalized.add(`${primary.pathIds[i]}->${primary.pathIds[i + 1]}`);
      penalized.add(`${primary.pathIds[i + 1]}->${primary.pathIds[i]}`);
    }
    const alt = runDijkstra(startNodeId, endNodeId, accessibleOnly, penalized);
    if (alt && alt.pathIds.join(',') !== primary.pathIds.join(',')) {
      chosen = alt;
      isAlternative = true;
    }
  }

  const pathNodes = chosen.pathIds.map((id) => nodeMap.get(id));

  // Compute exact unpenalized distance along chosen path
  let exactDist = 0;
  for (let i = 1; i < pathNodes.length; i++) {
    const edge = chosen.prevEdge.get(pathNodes[i].id);
    exactDist += edge ? edge.distance : Math.hypot(
      pathNodes[i].position[0] - pathNodes[i - 1].position[0],
      pathNodes[i].position[2] - pathNodes[i - 1].position[2]
    );
  }
  const totalDistance = Math.round(exactDist * 10) / 10;

  const { steps, floorsVisited } = buildDetailedSteps(pathNodes, chosen.prevEdge, fromLoc, toLoc, startLabel);

  return {
    ok: true,
    from: fromLoc,
    to: toLoc,
    nodes: pathNodes,
    steps,
    totalDistance,
    floorsVisited,
    hasFloorChange: floorsVisited.length > 1,
    accessibleOnly,
    isAlternative,
    estimatedMinutes: Math.max(1, Math.round(totalDistance / 65)),
  };
}

/**
 * Evaluates live player position against the active route to compute closest node,
 * active turn-by-turn step, remaining distance, arrival, and off-route detection.
 */
export function evaluateRouteProgress(route, x, z, floorId) {
  if (!route?.ok || !route.nodes?.length) {
    return { nearestDistM: 0, activeNodeIndex: 0, activeStepIndex: 0, remainingDistanceM: 0, arrived: false, offRoute: false };
  }

  let bestIdx = 0;
  let bestD = Infinity;
  for (let i = 0; i < route.nodes.length; i++) {
    const n = route.nodes[i];
    if (n.floorId !== floorId) continue;
    const d = Math.hypot(n.position[0] - x, n.position[2] - z);
    if (d < bestD) {
      bestD = d;
      bestIdx = i;
    }
  }

  // Distance to segment between nodes on the same floor
  let segMinD = bestD;
  for (let i = 1; i < route.nodes.length; i++) {
    const a = route.nodes[i - 1];
    const b = route.nodes[i];
    if (a.floorId !== floorId || b.floorId !== floorId) continue;
    const vx = b.position[0] - a.position[0];
    const vz = b.position[2] - a.position[2];
    const len2 = vx * vx + vz * vz;
    if (len2 < 0.001) continue;
    const t = Math.max(0, Math.min(1, ((x - a.position[0]) * vx + (z - a.position[2]) * vz) / len2));
    const px = a.position[0] + t * vx;
    const pz = a.position[2] + t * vz;
    segMinD = Math.min(segMinD, Math.hypot(px - x, pz - z));
  }

  let rem = 0;
  for (let i = bestIdx + 1; i < route.nodes.length; i++) {
    const a = route.nodes[i - 1];
    const b = route.nodes[i];
    rem += Math.hypot(b.position[0] - a.position[0], b.position[2] - a.position[2]) + (a.floorId !== b.floorId ? 4 : 0);
  }

  const dest = route.nodes[route.nodes.length - 1];
  const distToDest = dest.floorId === floorId ? Math.hypot(dest.position[0] - x, dest.position[2] - z) : Infinity;
  const arrived = distToDest < 2.8;

  // Map best node to corresponding step
  const activeNodeId = route.nodes[bestIdx]?.id;
  let stepIdx = 0;
  for (let s = 0; s < route.steps.length; s++) {
    if (route.steps[s].nodeId === activeNodeId || route.steps[s].floorId === floorId) {
      stepIdx = s;
      if (route.steps[s].nodeId === activeNodeId) break;
    }
  }

  return {
    nearestDistM: Math.round(segMinD * 10) / 10,
    activeNodeIndex: bestIdx,
    activeStepIndex: arrived ? route.steps.length - 1 : stepIdx,
    remainingDistanceM: Math.round(rem),
    arrived,
    offRoute: !arrived && (segMinD > 7.5 || !route.floorsVisited.includes(floorId)),
  };
}
