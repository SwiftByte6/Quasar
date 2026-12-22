'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOOR_HEIGHT, getFloorY, SLAB_THICKNESS } from '@/features/campus/utils/coordinates';
import { getAllFloors } from '@/features/campus/services/locationService';
import {
  GAME_STATES,
  emitTelemetry,
  getGameState,
  playerTelemetry,
  setGameState,
  useGameSelector,
} from '@/features/campus/systems/GameStore';
import { InputManager } from '@/features/campus/systems/InputManager';
import { resolveNearestInteraction } from '@/features/campus/systems/InteractionSystem';
import { AudioManager } from '@/features/campus/systems/AudioManager';

const EYE_HEIGHT = 1.65;
const PLAYER_RADIUS = 0.44;

const GROUND_OBSTACLES = [
  { x: 3.0, z: 17.5, hw: 2.35, hd: 2.05, rotY: -0.3 }, // Pump room
  { x: -1.8, z: -9.8, hw: 3.35, hd: 2.55, rotY: 0.54 }, // Generator
  { x: 28.0, z: 44.5, hw: 1.15, hd: 1.15, rotY: 0 }, // Gate left pillar
  { x: 39.0, z: 44.5, hw: 1.15, hd: 1.15, rotY: 0 }, // Gate right pillar
  { x: 24.5, z: 28.5, hw: 2.35, hd: 2.35, rotY: 0 }, // Saraswati Temple
  { x: -28.0, z: 33.0, hw: 14.6, hd: 9.0, rotY: 0 }, // Sports Turf enclosure
  { x: 20.5, z: 9.6, hw: 8.1, hd: 0.9, rotY: 0 }, // A-Wing planter curb west
  { x: 43.6, z: 9.6, hw: 4.9, hd: 0.9, rotY: 0 }, // A-Wing planter curb east
  // Parked cars
  { x: 12.2, z: 15.6, hw: 2.4, hd: 1.25, rotY: Math.PI / 2 + 0.04 },
  { x: 17.4, z: 15.6, hw: 2.4, hd: 1.25, rotY: Math.PI / 2 - 0.02 },
  { x: 22.6, z: 15.6, hw: 2.4, hd: 1.25, rotY: Math.PI / 2 + 0.01 },
  { x: -18.5, z: 17.2, hw: 2.4, hd: 1.25, rotY: Math.PI / 2 - 0.25 },
  // Benches
  { x: 16.5, z: 22.8, hw: 1.1, hd: 0.55, rotY: 0 },
  { x: 22.5, z: 22.8, hw: 1.1, hd: 0.55, rotY: 0 },
  { x: 43.0, z: 22.8, hw: 1.1, hd: 0.55, rotY: 0 },
  { x: -3.0, z: 10.5, hw: 1.1, hd: 0.55, rotY: Math.PI / 2 },
];

function worldToLocalXZ(px, pz, cx, cz, rotY = 0) {
  const dx = px - cx;
  const dz = pz - cz;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return {
    lx: dx * c - dz * s,
    lz: dx * s + dz * c,
  };
}

function isInsideOrientedBox(px, pz, cx, cz, halfW, halfD, rotY = 0) {
  const { lx, lz } = worldToLocalXZ(px, pz, cx, cz, rotY);
  return Math.abs(lx) <= halfW && Math.abs(lz) <= halfD;
}

/**
 * Evaluates physical staircase position, elevation, and guardrail collision.
 * Flight 1 (lx < 0) climbs UP from +zFront toward zBack (mid-landing).
 * Flight 2 (lx >= 0) climbs UP from zBack back to +zFront (next floor).
 */
function evaluateStairPhysics(x, z, vc, floorIdx = 0, activeStair = null) {
  const { lx, lz } = worldToLocalXZ(x, z, vc.x, vc.z, vc.rotY || 0);
  const hw = vc.w / 2;
  const hd = vc.d / 2;

  if (Math.abs(lx) > hw + 0.12 || Math.abs(lz) > hd + 0.35) {
    return null;
  }

  const zFront = vc.d * 0.22;
  const run = Math.max(1.4, vc.d * 0.44);
  const zBack = zFront - run;

  // Enforce stairwell side walls, back Jali wall, and center divider rail between flights
  const insideBounds = Math.abs(lx) <= hw - 0.18 && lz >= -hd + 0.2;
  const crossesCenterDivider = Math.abs(lx) < 0.12 && lz > zBack && lz < zFront - 0.05;

  // Prevent walking underneath Flight 2 on Ground Floor (or past top on Floor 6) when not actively on that flight
  const onThisStair = activeStair && activeStair.vc.id === vc.id;
  const underFlight2Blocked = !onThisStair && floorIdx === 0 && lx >= 0 && lz < zFront - 0.05;
  const aboveFlight1Blocked = !onThisStair && floorIdx >= 6 && lx < 0 && lz < zFront - 0.05;

  const validWalk = insideBounds && !crossesCenterDivider && !underFlight2Blocked && !aboveFlight1Blocked;

  let localY = 0;
  let lane = lx < 0 ? 'left' : 'right';

  if (lz <= zBack) {
    localY = FLOOR_HEIGHT / 2;
    lane = 'mid';
  } else if (lz < zFront) {
    if (lx < 0) {
      const t1 = Math.max(0, Math.min(1, (zFront - lz) / run));
      localY = t1 * (FLOOR_HEIGHT / 2);
    } else {
      const t2 = Math.max(0, Math.min(1, (lz - zBack) / run));
      localY = FLOOR_HEIGHT / 2 + t2 * (FLOOR_HEIGHT / 2);
    }
  } else {
    localY = lx < 0 ? 0 : FLOOR_HEIGHT;
  }

  return { lx, lz, zFront, zBack, lane, localY, validWalk };
}

export function isPositionWalkable(x, z, floorId, floorIdx, building, roomsOnFloor, activeStair = null) {
  const { bWing, midOrigin, midAngle, midCorridor, aWingCorridor, coreHub } = building.footprint;

  // 1. Block all solid room shells
  if (roomsOnFloor) {
    for (const room of roomsOnFloor) {
      const [rx, , rz] = room.position;
      const [rw, rd] = room.size;
      if (isInsideOrientedBox(x, z, rx, rz, rw / 2 + PLAYER_RADIUS, rd / 2 + PLAYER_RADIUS, room.rotY || 0)) {
        return false;
      }
    }
  }

  // 2. Check Staircases FIRST (so coreHub/corridors never override stairwell walls or center divider!)
  for (const vc of building.verticalConnectors) {
    if (vc.id === 'stair-a-east') continue;
    if (vc.type === 'stair') {
      const sp = evaluateStairPhysics(x, z, vc, floorIdx, activeStair);
      if (sp) return sp.validWalk;
    }
  }

  // 3. Ground-floor static obstacles
  if (floorId === 'ground') {
    for (const obs of GROUND_OBSTACLES) {
      if (isInsideOrientedBox(x, z, obs.x, obs.z, obs.hw, obs.hd, obs.rotY)) {
        return false;
      }
    }
  }

  // 4. Verified walkable corridors, lobbies, and lift pads
  if (isInsideOrientedBox(x, z, aWingCorridor.x, aWingCorridor.z, aWingCorridor.w / 2 - 0.1, aWingCorridor.d / 2 - 0.35, 0)) {
    return true;
  }
  if (isInsideOrientedBox(x, z, coreHub.x, coreHub.z + 2.6, coreHub.w / 2 + 0.8, coreHub.d / 2 + 0.6, 0)) {
    return true;
  }
  if (isInsideOrientedBox(x, z, 0.8, -5.8, 2.1, 3.8, 0)) {
    return true;
  }

  const midCorrX =
    midOrigin[0] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) - midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ =
    midOrigin[1] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) + midCorridor.vCenter * Math.cos(midAngle);
  if (isInsideOrientedBox(x, z, midCorrX, midCorrZ, midCorridor.uLen / 2 + 0.8, midCorridor.d / 2 - 0.2, -midAngle)) {
    return true;
  }

  if (isInsideOrientedBox(x, z, bWing.x, 7.6, bWing.w / 2 + 0.8, 1.2, 0)) {
    return true;
  }

  for (const vc of building.verticalConnectors) {
    if (vc.type === 'lift' && isInsideOrientedBox(x, z, vc.x, vc.z, vc.w / 2 + 1.0, vc.d / 2 + 1.2, vc.rotY || 0)) {
      return true;
    }
  }

  // 5. Ground-floor campus grounds inside compound wall
  if (floorId === 'ground') {
    if (x >= 30.2 && x <= 36.8 && z >= 5.8 && z <= 12.0) return true;
    if (x >= -48.5 && x <= 56.5 && z >= 9.6 && z <= 43.4) return true;
    if (x >= 29.2 && x <= 37.8 && z >= 43.0 && z <= 48.0) return true;
    if (x >= -10 && x <= 6 && z >= 4 && z <= 12) return true;
  }

  return false;
}

export default function PlayerController({ building, roomsOnFloor }) {
  const { camera, gl } = useThree();
  const floors = getAllFloors();

  const activeFloor = useGameSelector((s) => s.activeFloor);
  const fpSpawn = useGameSelector((s) => s.fpSpawn);
  const settings = useGameSelector((s) => s.settings);
  const gameState = useGameSelector((s) => s.gameState);
  const floorTransition = useGameSelector((s) => s.floorTransition);

  const currentFloorId = activeFloor === 'all' ? 'ground' : activeFloor;
  const currentFloorIdx = Math.max(0, floors.findIndex((f) => f.id === currentFloorId));

  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const velRef = useRef({ x: 0, z: 0 });
  const bobPhaseRef = useRef(0);
  const lastTelemetryEmitRef = useRef(0);
  const lastInteractionIdRef = useRef(null);
  const transitionAnimRef = useRef(null);
  const activeStairRef = useRef(null);
  const lastSpawnNonceRef = useRef(-1);
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    const dom = gl.domElement;
    InputManager.attach(dom, (locked) => {
      setGameState({ pointerLocked: locked });
    });

    const onDoubleClick = () => {
      const st = getGameState();
      if (st.gameState !== GAME_STATES.PAUSED && !st.elevatorPrompt && !st.showDirectory) {
        InputManager.requestPointerLock();
      }
    };
    dom.addEventListener('dblclick', onDoubleClick);
    return () => {
      dom.removeEventListener('dblclick', onDoubleClick);
      InputManager.exitPointerLock();
    };
  }, [gl]);

  useEffect(() => {
    const nonce = fpSpawn?.nonce ?? 0;
    if (nonce === lastSpawnNonceRef.current) return;
    lastSpawnNonceRef.current = nonce;

    const targetFloorId = getGameState().activeFloor === 'all' ? 'ground' : getGameState().activeFloor;
    const y = getFloorY(targetFloorId, false) + SLAB_THICKNESS + EYE_HEIGHT;
    const sx = fpSpawn?.x ?? 33.5;
    const sz = fpSpawn?.z ?? 22.0;
    const syaw = typeof fpSpawn?.yaw === 'number' ? fpSpawn.yaw : targetFloorId === 'ground' ? 0.0 : Math.PI / 2;

    activeStairRef.current = null;
    camera.position.set(sx, y, sz);
    yawRef.current = syaw;
    pitchRef.current = 0;
    velRef.current = { x: 0, z: 0 };
    euler.current.set(0, syaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);

    playerTelemetry.x = sx;
    playerTelemetry.y = y;
    playerTelemetry.z = sz;
    playerTelemetry.yaw = syaw;
    playerTelemetry.floorId = targetFloorId;
    emitTelemetry();
  }, [fpSpawn, camera]);

  useEffect(() => {
    if (!floorTransition?.active) {
      transitionAnimRef.current = null;
      return;
    }
    const startY = getFloorY(floorTransition.fromFloorId, false) + SLAB_THICKNESS + EYE_HEIGHT;
    const endY = getFloorY(floorTransition.toFloorId, false) + SLAB_THICKNESS + EYE_HEIGHT;
    const duration = settings.reducedMotion
      ? 0.08
      : floorTransition.mode === 'lift'
      ? Math.min(1.8, Math.max(0.75, Math.abs(endY - startY) * 0.14))
      : 0.55;

    activeStairRef.current = null;
    transitionAnimRef.current = {
      startY,
      endY,
      startX: camera.position.x,
      startZ: camera.position.z,
      endX: floorTransition.targetX ?? camera.position.x,
      endZ: floorTransition.targetZ ?? camera.position.z,
      elapsed: 0,
      duration,
      toFloorId: floorTransition.toFloorId,
      mode: floorTransition.mode,
    };
  }, [floorTransition, camera, settings.reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    if (Math.abs(cam.fov - settings.fov) > 0.25) {
      cam.fov = settings.fov;
      cam.updateProjectionMatrix();
    }

    if (
      gameState === GAME_STATES.PAUSED ||
      gameState === GAME_STATES.SETTINGS ||
      getGameState().showDirectory ||
      getGameState().showPlanModal ||
      getGameState().elevatorPrompt
    ) {
      InputManager.consumeLookDelta();
      return;
    }

    if (transitionAnimRef.current) {
      const anim = transitionAnimRef.current;
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      cam.position.set(
        THREE.MathUtils.lerp(anim.startX, anim.endX, eased),
        THREE.MathUtils.lerp(anim.startY, anim.endY, eased),
        THREE.MathUtils.lerp(anim.startZ, anim.endZ, eased)
      );

      playerTelemetry.x = cam.position.x;
      playerTelemetry.y = cam.position.y;
      playerTelemetry.z = cam.position.z;
      emitTelemetry();

      if (t >= 1) {
        transitionAnimRef.current = null;
        if (anim.mode === 'lift') AudioManager.playElevatorChime();
        setGameState({
          activeFloor: anim.toFloorId,
          floorTransition: null,
          gameState: GAME_STATES.WALK,
        });
      }
      return;
    }

    // 1. Mouse / Touch Look
    const { dx, dy } = InputManager.consumeLookDelta();
    if (dx !== 0 || dy !== 0) {
      const sens = 0.0023 * (settings.mouseSensitivity || 1.0);
      yawRef.current -= dx * sens;
      pitchRef.current = Math.max(-1.12, Math.min(1.12, pitchRef.current - dy * sens));
    }

    euler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    cam.quaternion.setFromEuler(euler.current);

    // 2. Smooth Kinematic Movement with Collision & Physical Stair Climbing
    const { forward, right, sprint } = InputManager.getMovementAxes();
    const maxSpeed = sprint ? settings.sprintSpeed : settings.walkSpeed;

    let targetVx = 0;
    let targetVz = 0;
    if (forward !== 0 || right !== 0) {
      forwardVec.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
      rightVec.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));

      const dirX = forwardVec.current.x * forward + rightVec.current.x * right;
      const dirZ = forwardVec.current.z * forward + rightVec.current.z * right;
      const len = Math.hypot(dirX, dirZ) || 1;
      const mag = Math.min(1, len);
      targetVx = (dirX / len) * maxSpeed * mag;
      targetVz = (dirZ / len) * maxSpeed * mag;
    }

    const accelFactor = forward !== 0 || right !== 0 ? 14 : 18;
    velRef.current.x = THREE.MathUtils.damp(velRef.current.x, targetVx, accelFactor, dt);
    velRef.current.z = THREE.MathUtils.damp(velRef.current.z, targetVz, accelFactor, dt);

    const stepX = velRef.current.x * dt;
    const stepZ = velRef.current.z * dt;
    let moved = false;
    let nextPosX = cam.position.x;
    let nextPosZ = cam.position.z;

    if (Math.abs(stepX) > 1e-4 || Math.abs(stepZ) > 1e-4) {
      const candX = nextPosX + stepX;
      const candZ = nextPosZ + stepZ;

      if (isPositionWalkable(candX, candZ, currentFloorId, currentFloorIdx, building, roomsOnFloor, activeStairRef.current)) {
        nextPosX = candX;
        nextPosZ = candZ;
        moved = true;
      } else {
        if (isPositionWalkable(candX, nextPosZ, currentFloorId, currentFloorIdx, building, roomsOnFloor, activeStairRef.current)) {
          nextPosX = candX;
          moved = true;
        } else {
          velRef.current.x = 0;
        }
        if (isPositionWalkable(nextPosX, candZ, currentFloorId, currentFloorIdx, building, roomsOnFloor, activeStairRef.current)) {
          nextPosZ = candZ;
          moved = true;
        } else {
          velRef.current.z = 0;
        }
      }
    }

    // 3. Physical Stair Engagement, Step Elevation, and Seamless Floor Transitions
    let stairFloorOffsetY = 0;
    if (!activeStairRef.current) {
      for (const vc of building.verticalConnectors) {
        if (vc.type !== 'stair' || vc.id === 'stair-a-east') continue;
        const sp = evaluateStairPhysics(nextPosX, nextPosZ, vc, currentFloorIdx, null);
        if (sp && sp.lz < sp.zFront + 0.05) {
          if (sp.lane === 'left' && currentFloorIdx < floors.length - 1) {
            activeStairRef.current = { vc, baseFloorIdx: currentFloorIdx };
          } else if (sp.lane === 'right' && currentFloorIdx > 0) {
            activeStairRef.current = { vc, baseFloorIdx: currentFloorIdx - 1 };
          }
          break;
        }
      }
    }

    let floorBaseY = getFloorY(currentFloorId, false);
    if (activeStairRef.current) {
      const { vc, baseFloorIdx } = activeStairRef.current;
      const sp = evaluateStairPhysics(nextPosX, nextPosZ, vc, baseFloorIdx, activeStairRef.current);

      if (!sp || sp.lz >= sp.zFront + 0.15) {
        const landedIdx = sp && sp.lane === 'right' ? Math.min(floors.length - 1, baseFloorIdx + 1) : baseFloorIdx;
        activeStairRef.current = null;
        const landedFloor = floors[landedIdx];
        if (landedFloor && landedFloor.id !== currentFloorId) {
          setGameState({ activeFloor: landedFloor.id });
        }
        floorBaseY = getFloorY(landedFloor?.id || currentFloorId, false);
      } else {
        floorBaseY = floors[baseFloorIdx].elevation;
        stairFloorOffsetY = sp.localY;
        const closerIdx = sp.localY > FLOOR_HEIGHT * 0.65 ? Math.min(floors.length - 1, baseFloorIdx + 1) : baseFloorIdx;
        if (floors[closerIdx] && floors[closerIdx].id !== currentFloorId) {
          setGameState({ activeFloor: floors[closerIdx].id });
        }
      }
    }

    const baseEyeY = floorBaseY + stairFloorOffsetY + SLAB_THICKNESS + EYE_HEIGHT;
    const speedNow = Math.hypot(velRef.current.x, velRef.current.z);
    let nextPosY = cam.position.y;

    if (activeStairRef.current) {
      nextPosY = THREE.MathUtils.lerp(cam.position.y, baseEyeY, Math.min(1, dt * 18));
      if (moved && speedNow > 0.35) AudioManager.playFootstep(sprint);
    } else if (moved && speedNow > 0.45 && settings.headBob && !settings.reducedMotion) {
      bobPhaseRef.current += dt * (sprint ? 12.2 : 9.0);
      nextPosY = baseEyeY + Math.sin(bobPhaseRef.current) * 0.04;
      AudioManager.playFootstep(sprint);
    } else {
      nextPosY = THREE.MathUtils.lerp(cam.position.y, baseEyeY, Math.min(1, dt * 12));
    }

    cam.position.set(nextPosX, nextPosY, nextPosZ);

    // 4. Update 60Hz Telemetry & Throttled Spatial Interaction Detection
    playerTelemetry.x = nextPosX;
    playerTelemetry.y = nextPosY;
    playerTelemetry.z = nextPosZ;
    playerTelemetry.yaw = yawRef.current;
    playerTelemetry.pitch = pitchRef.current;
    playerTelemetry.floorId = currentFloorId;
    playerTelemetry.speed = speedNow;
    playerTelemetry.isMoving = moved && speedNow > 0.2;
    playerTelemetry.isSprinting = sprint && playerTelemetry.isMoving;

    emitTelemetry();

    const now = state.clock.elapsedTime;
    if (now - lastTelemetryEmitRef.current > 0.1) {
      lastTelemetryEmitRef.current = now;

      const interaction = resolveNearestInteraction({
        x: nextPosX,
        z: nextPosZ,
        yaw: yawRef.current,
        floorId: currentFloorId,
        building,
        roomsOnFloor,
      });

      playerTelemetry.nearestRoom = interaction?.room || null;
      playerTelemetry.nearConnector = interaction?.connector || null;

      const nextId = interaction ? `${interaction.id}:${interaction.floorId}` : null;
      if (nextId !== lastInteractionIdRef.current) {
        lastInteractionIdRef.current = nextId;
        setGameState({ interactionTarget: interaction });
      }
    }
  });

  return null;
}
