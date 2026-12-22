'use client';

import { getFloorLabel } from '@/features/campus/utils/coordinates';
import { getKiosksForFloor } from '@/components/scene/FloorKioskStand';

/**
 * Unified spatial interaction resolver across rooms, lifts, staircases,
 * main gate, sports turf, temple, and visual arts landmarks.
 */
const STATIC_LANDMARKS = [
  {
    id: 'landmark-main-gate',
    type: 'gate',
    displayName: 'Main Entrance Arch Gate',
    subtitle: 'Padmabhushan Vasantdada Patil Educational Complex',
    floorId: 'ground',
    position: [33.5, 0, 44.5],
    distance: 6.2,
    locationId: 'main-entrance',
    actionLabel: '[E] Enter Campus Info',
    secondaryLabel: 'Route from Main Gate',
  },
  {
    id: 'landmark-turnstiles',
    type: 'entrance',
    displayName: 'A-Wing Security Lobby & Turnstiles',
    subtitle: 'Main Student & Visitor Entry · Ground Floor',
    floorId: 'ground',
    position: [33.5, 0, 9.8],
    distance: 4.5,
    locationId: 'main-entrance',
    actionLabel: '[E] Inspect Entrance',
    secondaryLabel: 'Set as Start',
  },
  {
    id: 'landmark-turf',
    type: 'landmark',
    displayName: 'Sports Synthetic Turf Arena',
    subtitle: 'Cricket & Football Turf · West Campus',
    floorId: 'ground',
    position: [-28.0, 0, 23.0],
    distance: 7.5,
    locationId: null,
    description: 'Outdoor multi-sport synthetic turf enclosure with perimeter floodlights and safety netting.',
    actionLabel: '[E] Inspect Facility',
  },
  {
    id: 'landmark-temple',
    type: 'landmark',
    displayName: 'Saraswati Temple Gazebo',
    subtitle: 'Campus Courtyard Landmark · Ground Floor',
    floorId: 'ground',
    position: [24.5, 0, 28.5],
    distance: 5.2,
    locationId: null,
    description: 'White marble octagonal gazebo shrine on the main front lawn.',
    actionLabel: '[E] Inspect Landmark',
  },
  {
    id: 'landmark-visual-arts',
    type: 'landmark',
    displayName: 'Visual Arts Mural & Ramp',
    subtitle: 'B-Wing West Approach · Ground Floor',
    floorId: 'ground',
    position: [-40.6, 0, 13.5],
    distance: 5.5,
    locationId: 'room-001',
    description: 'Visual Arts entrance wall with colorful campus mural and accessible ramp handrail.',
    actionLabel: '[E] Inspect Visual Arts Wing',
  },
];

export function resolveNearestInteraction({ x, z, yaw, floorId, building, roomsOnFloor }) {
  // Forward look direction in XZ (camera looks along -sin(yaw), -cos(yaw))
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);

  let best = null;
  let bestScore = Infinity;

  // 1. Check vertical connectors (stairs & lifts) — highest priority when right beside them
  for (const vc of building.verticalConnectors) {
    const dx = vc.x - x;
    const dz = vc.z - z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 4.3) {
      const score = dist * 0.75;
      if (score < bestScore) {
        bestScore = score;
        best = {
          id: vc.id,
          type: vc.type, // 'lift' | 'stair'
          displayName: vc.label,
          subtitle:
            vc.type === 'lift'
              ? `Accessible Elevator · ${getFloorLabel(floorId)}`
              : `Staircase Core · ${getFloorLabel(floorId)}`,
          floorId,
          locationId: null,
          connector: vc,
          accessible: vc.accessible,
          distance: dist,
          actionLabel: vc.type === 'lift' ? '[E] Select Floor / Ride Lift' : '[E] Climb Up  ·  [Q] Go Down',
          secondaryLabel: vc.type === 'stair' ? '[Q] Down' : null,
        };
      }
    }
  }

  // 1b. Check Floor Directory & QR Wayfinding Kiosk Stands on this floor
  for (const k of getKiosksForFloor(floorId)) {
    const dx = k.x - x;
    const dz = k.z - z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 3.8) {
      const score = dist * 0.8;
      if (score < bestScore) {
        bestScore = score;
        best = {
          id: k.id,
          type: 'kiosk',
          displayName: `${getFloorLabel(floorId)} Directory & QR Stand`,
          subtitle: `${k.locationLabel} · Interactive Map Stand`,
          floorId,
          locationId: k.touchpointId === 'tp-main-entrance' ? 'main-entrance' : null,
          kiosk: k,
          distance: dist,
          actionLabel: '[E] Open Floor Map & QR',
        };
      }
    }
  }

  // 2. Check room entrances on current floor
  if (roomsOnFloor) {
    for (const room of roomsOnFloor) {
      const [rx, , rz] = room.doorPosition || room.position;
      const dx = rx - x;
      const dz = rz - z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 4.2) {
        const dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
        const score = dist - Math.max(0, dot) * 1.1;
        if (score < bestScore) {
          bestScore = score;
          best = {
            id: room.id,
            type: 'room',
            displayName: `${room.roomNumber} · ${room.name}`,
            subtitle: `Wing ${room.wing} · ${getFloorLabel(room.floorId)} · ${room.type}`,
            floorId: room.floorId,
            locationId: room.id,
            room,
            distance: dist,
            actionLabel: '[E] Inspect Room',
            secondaryLabel: '[Enter] Navigate Here',
          };
        }
      }
    }
  }

  // 3. Check outdoor campus landmarks on ground floor
  if (floorId === 'ground') {
    for (const lm of STATIC_LANDMARKS) {
      const dx = lm.position[0] - x;
      const dz = lm.position[2] - z;
      const dist = Math.hypot(dx, dz);
      if (dist <= lm.distance) {
        const score = dist + 0.4;
        if (score < bestScore) {
          bestScore = score;
          best = { ...lm, distance: dist };
        }
      }
    }
  }

  return best;
}
