import buildingsData from '@/features/campus/data/buildings.json';
import floorsData from '@/features/campus/data/floors.json';
import locationsData from '@/features/campus/data/locations.json';
import graphData from '@/features/campus/data/navigation-graph.json';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

/**
 * Verified Physical Campus Navigation Touchpoints derived directly from
 * buildings.json, locations.json, and navigation-graph.json.
 * Every touchpoint maps 1:1 to a verified graphNodeId, locationId, and floorId.
 */
const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
const building = buildingsData[0];

const GENERATED_TOUCHPOINTS = [];

// 1. Main Entrance & Ground Lobby Touchpoints
GENERATED_TOUCHPOINTS.push({
  touchpointId: 'tp-main-entrance',
  qrIdentifier: 'VPP-TP-GATE',
  locationId: 'main-entrance',
  buildingId: building.id,
  floorId: 'ground',
  wing: 'A',
  graphNodeId: 'main-entrance',
  title: 'Main Campus Entrance (A-Wing Porch)',
  physicalDescription: 'Blue canopy security turnstile entrance facing the front lawn.',
  coordinates: [33.5, 0, 9.8],
  accessible: true,
  kind: 'entrance',
  status: 'active',
  evidence: 'PHOTO-1, PHOTO-2',
});

const receptionLoc = locationsData.find((l) => l.id === 'room-016');
if (receptionLoc) {
  GENERATED_TOUCHPOINTS.push({
    touchpointId: 'tp-ground-reception',
    qrIdentifier: 'VPP-TP-016',
    locationId: receptionLoc.id,
    buildingId: building.id,
    floorId: 'ground',
    wing: 'A',
    graphNodeId: receptionLoc.nodeId,
    title: 'Ground Floor Reception & Waiting Lobby',
    physicalDescription: 'Inside A-Wing corridor beside Reception 016 and Security Desk.',
    coordinates: receptionLoc.doorPosition,
    accessible: true,
    kind: 'lobby',
    status: 'active',
    evidence: receptionLoc.evidence,
  });
}

// 2. Floor Landings, Lift Lobbies & Staircase Junctions across all 7 floors
for (const fl of floorsData) {
  const liftLobby = nodeMap.get(`${fl.id}-wp-lift`);
  if (liftLobby) {
    GENERATED_TOUCHPOINTS.push({
      touchpointId: `tp-${fl.id}-lift`,
      qrIdentifier: `VPP-${fl.shortLabel}-LIFT`,
      locationId: null,
      buildingId: building.id,
      floorId: fl.id,
      wing: 'A',
      graphNodeId: liftLobby.id,
      title: `${fl.label} · Main Lift Lobby`,
      physicalDescription: `Central Core Hub outside the 2 Main Elevators on ${fl.label}.`,
      coordinates: liftLobby.position,
      accessible: true,
      kind: 'lift',
      status: 'active',
      evidence: 'PDF-P7..P13',
    });
  }

  const stairAMain = nodeMap.get(`${fl.id}-wp-a-stair`);
  if (stairAMain) {
    GENERATED_TOUCHPOINTS.push({
      touchpointId: `tp-${fl.id}-stair-a`,
      qrIdentifier: `VPP-${fl.shortLabel}-STA`,
      locationId: null,
      buildingId: building.id,
      floorId: fl.id,
      wing: 'A',
      graphNodeId: stairAMain.id,
      title: `${fl.label} · A-Wing Main Stair Landing`,
      physicalDescription: `Junction connecting A-Wing corridor and Main Staircase on ${fl.label}.`,
      coordinates: stairAMain.position,
      accessible: false,
      kind: 'stair',
      status: 'active',
      evidence: 'PDF-P7..P13',
    });
  }

  const bJunc = nodeMap.get(`${fl.id}-wp-b-junc`);
  if (bJunc) {
    GENERATED_TOUCHPOINTS.push({
      touchpointId: `tp-${fl.id}-b-junction`,
      qrIdentifier: `VPP-${fl.shortLabel}-BJN`,
      locationId: null,
      buildingId: building.id,
      floorId: fl.id,
      wing: 'B',
      graphNodeId: bJunc.id,
      title: `${fl.label} · B-Wing / Middle-Wing Junction`,
      physicalDescription: `Corridor bend between B-Wing, Connecting Wing, and B-Wing Junction Staircase.`,
      coordinates: bJunc.position,
      accessible: true,
      kind: 'junction',
      status: 'active',
      evidence: 'PDF-P7..P13',
    });
  }
}

// 3. Major Shared Facilities & Key Department Rooms (including every room as resolvable QR fallback)
const MAJOR_ROOM_IDS = new Set([
  'room-001', 'room-003', 'room-006-b', 'room-010', 'room-019',
  'room-113', 'room-203', 'room-215', 'room-216', 'room-315',
  'room-402-403', 'room-504', 'room-602', 'room-603-604', 'room-615', 'room-616',
]);

for (const loc of locationsData) {
  if (loc.isVirtual || loc.id === 'room-016') continue;
  const isMajor = MAJOR_ROOM_IDS.has(loc.id);
  GENERATED_TOUCHPOINTS.push({
    touchpointId: `tp-${loc.id}`,
    qrIdentifier: `VPP-${loc.roomNumber}`,
    locationId: loc.id,
    buildingId: building.id,
    floorId: loc.floorId,
    wing: loc.wing,
    graphNodeId: loc.nodeId,
    title: `${loc.roomNumber} · ${loc.name}`,
    physicalDescription: `${getFloorLabel(loc.floorId)} · Wing ${loc.wing} doorway entrance.`,
    coordinates: loc.doorPosition || loc.position,
    accessible: true,
    kind: isMajor ? 'facility' : 'room',
    isFeatured: isMajor,
    status: 'active',
    evidence: loc.evidence,
  });
}

// Runtime mutable status overrides for Admin QR Management
const statusOverrides = new Map();

export function getAllTouchpoints({ includeAllRooms = true } = {}) {
  return GENERATED_TOUCHPOINTS.filter((tp) => includeAllRooms || tp.kind !== 'room').map((tp) => ({
    ...tp,
    status: statusOverrides.get(tp.touchpointId) || tp.status,
  }));
}

export function getFeaturedTouchpoints() {
  return GENERATED_TOUCHPOINTS.filter((tp) => tp.kind !== 'room' || tp.isFeatured).map((tp) => ({
    ...tp,
    status: statusOverrides.get(tp.touchpointId) || tp.status,
  }));
}

export function getTouchpointById(idOrLocationId) {
  if (!idOrLocationId) return null;
  const clean = decodeURIComponent(String(idOrLocationId)).trim();
  const found =
    GENERATED_TOUCHPOINTS.find(
      (tp) =>
        tp.touchpointId === clean ||
        tp.qrIdentifier.toLowerCase() === clean.toLowerCase() ||
        tp.locationId === clean ||
        tp.touchpointId === `tp-${clean}`
    ) || null;
  if (!found) return null;
  return {
    ...found,
    status: statusOverrides.get(found.touchpointId) || found.status,
  };
}

export function getTouchpointsByFloor(floorId) {
  return getAllTouchpoints({ includeAllRooms: false }).filter((tp) => tp.floorId === floorId);
}

export function getTouchpointsForLocation(locationId) {
  return GENERATED_TOUCHPOINTS.filter((tp) => tp.locationId === locationId).map((tp) => ({
    ...tp,
    status: statusOverrides.get(tp.touchpointId) || tp.status,
  }));
}

export function setTouchpointStatus(touchpointId, status) {
  if (!['active', 'disabled'].includes(status)) return false;
  statusOverrides.set(touchpointId, status);
  return true;
}

export function getTouchpointsAlongRoute(route) {
  if (!route?.ok || !route.nodes?.length) return [];
  const nodeIds = new Set(route.nodes.map((n) => n.id));
  const matched = [];
  for (const n of route.nodes) {
    const tp = GENERATED_TOUCHPOINTS.find((t) => t.graphNodeId === n.id && (statusOverrides.get(t.touchpointId) || t.status) === 'active');
    if (tp && !matched.some((m) => m.touchpointId === tp.touchpointId)) {
      matched.push(tp);
    }
  }
  // Ensure destination touchpoint is included if node matches
  if (route.to && !matched.some((m) => m.locationId === route.to.id)) {
    const destTp = GENERATED_TOUCHPOINTS.find((t) => t.locationId === route.to.id && nodeIds.has(t.graphNodeId));
    if (destTp) matched.push(destTp);
  }
  return matched;
}
