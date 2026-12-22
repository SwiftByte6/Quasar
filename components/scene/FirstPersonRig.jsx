'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getFloorY, SLAB_THICKNESS } from '@/features/campus/utils/coordinates';

const EYE_HEIGHT = 1.65;
const WALK_SPEED = 4.6;
const RUN_SPEED = 8.4;
const PLAYER_RADIUS = 0.52;

// Exact oriented-box test matching Three.js Y-rotation convention (rotation.y = rotY)
function isInsideOrientedBox(px, pz, cx, cz, halfW, halfD, rotY = 0) {
  const dx = px - cx;
  const dz = pz - cz;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) <= halfW && Math.abs(lz) <= halfD;
}

// Strict collision check: NEVER allow entering solid room walls, pump room, generator, or leaving slabs.
function isWalkable(x, z, floorId, building, roomsOnFloor) {
  const { bWing, midOrigin, midAngle, midCorridor, aWingCorridor, coreHub } = building.footprint;

  // 1. Block ALL solid room shells (with player radius padding so camera never clips into walls)
  if (roomsOnFloor) {
    for (const room of roomsOnFloor) {
      const [rx, , rz] = room.position;
      const [rw, rd] = room.size;
      if (isInsideOrientedBox(x, z, rx, rz, rw / 2 + PLAYER_RADIUS, rd / 2 + PLAYER_RADIUS, room.rotY || 0)) {
        return false;
      }
    }
  }

  // 2. Ground-floor outdoor obstacle rejection (Pump Room, Generator, Gate Pillars)
  if (floorId === 'ground') {
    if (isInsideOrientedBox(x, z, 3.0, 17.5, 2.3, 2.0, -0.3)) return false; // Pump room
    if (isInsideOrientedBox(x, z, -1.8, -9.8, 3.3, 2.5, 0.54)) return false; // Generator
    if (isInsideOrientedBox(x, z, 28.0, 44.5, 1.1, 1.1, 0)) return false; // Gate left pillar
    if (isInsideOrientedBox(x, z, 39.0, 44.5, 1.1, 1.1, 0)) return false; // Gate right pillar
    if (isInsideOrientedBox(x, z, 24.5, 28.5, 1.9, 1.9, 0)) return false; // Temple plinth
  }

  // 3. Check verified walkable corridors & lobbies
  // A-Wing single-loaded corridor
  if (isInsideOrientedBox(x, z, aWingCorridor.x, aWingCorridor.z, aWingCorridor.w / 2 - 0.1, aWingCorridor.d / 2 - 0.35, 0)) {
    return true;
  }
  // Central Core Hub / Lift & Stair lobby
  if (isInsideOrientedBox(x, z, coreHub.x, coreHub.z + 2.6, coreHub.w / 2 - 0.2, coreHub.d / 2 + 0.6, 0)) {
    return true;
  }
  // Middle Wing angled corridor (fixed exact Three.js rotation sign!)
  const midCorrX = midOrigin[0] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) - midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ = midOrigin[1] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) + midCorridor.vCenter * Math.cos(midAngle);
  if (isInsideOrientedBox(x, z, midCorrX, midCorrZ, midCorridor.uLen / 2 + 0.8, midCorridor.d / 2 - 0.2, -midAngle)) {
    return true;
  }
  // B-Wing corridor
  if (isInsideOrientedBox(x, z, bWing.x, 7.6, bWing.w / 2 + 0.6, 1.05, 0)) {
    return true;
  }
  // Staircase / Lift landing pads (allows walking up to stairs & lifts on every floor)
  for (const vc of building.verticalConnectors) {
    if (isInsideOrientedBox(x, z, vc.x, vc.z, vc.w / 2 + 1.0, vc.d / 2 + 1.2, vc.rotY || 0)) {
      return true;
    }
  }

  // 4. Ground floor outdoor campus areas ONLY (strictly south/east of the building facade!)
  if (floorId === 'ground') {
    // Main entrance porch doorway bridging outdoor apron to A-Wing corridor
    if (x >= 30.2 && x <= 36.8 && z >= 5.8 && z <= 12.0) {
      return true;
    }
    // Front driveway, parking apron, lawn, turf arena & gate approach (bounded cleanly inside compound walls!)
    if (x >= -48.5 && x <= 56.5 && z >= 9.6 && z <= 43.4) {
      return true;
    }
    // Main Gate Portal opening allowing walking cleanly through the iron gate arch
    if (x >= 29.2 && x <= 37.8 && z >= 43.0 && z <= 48.0) {
      return true;
    }
    // Open-to-sky courtyard between B-Wing & Middle Wing
    if (x >= -10 && x <= 6 && z >= 4 && z <= 12) {
      return true;
    }
  }

  return false;
}

export default function FirstPersonRig({
  building,
  activeFloor,
  roomsOnFloor,
  spawnPosition,
  onPlayerMove,
  onPointerLockChange,
  onStepFloor,
}) {
  const { camera, gl } = useThree();
  const keysRef = useRef({});
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const lastEmitRef = useRef(0);
  const bobPhaseRef = useRef(0);
  const nearConnectorRef = useRef(null);
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  const currentFloorId = activeFloor === 'all' ? 'ground' : activeFloor;

  // Spawn camera at eye level on target floor
  useEffect(() => {
    const y = getFloorY(currentFloorId, false) + SLAB_THICKNESS + EYE_HEIGHT;
    const [sx, sz] = spawnPosition || [33.5, 11.2];
    camera.position.set(sx, y, sz);
    yawRef.current = currentFloorId === 'ground' ? 0.0 : Math.PI / 2;
    pitchRef.current = 0;
    euler.current.set(0, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);
  }, [currentFloorId, spawnPosition, camera]);

  // Keyboard (WASD + Arrows + E/Q Floor Climb) & Pointer-Lock / Drag-Look handlers
  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      // E = Climb UP / Lift Up, Q = Go DOWN / Lift Down when near a staircase or lift
      if (e.code === 'KeyE' && nearConnectorRef.current) {
        onStepFloor?.(1, nearConnectorRef.current);
      } else if (e.code === 'KeyQ' && nearConnectorRef.current) {
        onStepFloor?.(-1, nearConnectorRef.current);
      }
    };
    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
    };

    const onMouseMove = (e) => {
      if (document.pointerLockElement === dom) {
        yawRef.current -= e.movementX * 0.0024;
        pitchRef.current = Math.max(-1.05, Math.min(1.05, pitchRef.current - e.movementY * 0.0024));
      } else if (isDraggingRef.current) {
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        yawRef.current -= dx * 0.004;
        pitchRef.current = Math.max(-1.05, Math.min(1.05, pitchRef.current - dy * 0.004));
      }
    };

    const onMouseDown = (e) => {
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isDraggingRef.current = false;
    };
    const onDoubleClick = () => {
      if (document.pointerLockElement !== dom && dom.requestPointerLock) {
        dom.requestPointerLock();
      }
    };
    const onLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === dom);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('pointerlockchange', onLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('pointerlockchange', onLockChange);
      if (document.pointerLockElement === dom && document.exitPointerLock) {
        document.exitPointerLock();
      }
    };
  }, [gl, onPointerLockChange, onStepFloor]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;

    const moveF = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const moveR = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    const speed = keys.ShiftLeft || keys.ShiftRight ? RUN_SPEED : WALK_SPEED;

    euler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);

    let moved = false;
    if (moveF !== 0 || moveR !== 0) {
      forwardVec.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
      rightVec.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));

      let vx = forwardVec.current.x * moveF + rightVec.current.x * moveR;
      let vz = forwardVec.current.z * moveF + rightVec.current.z * moveR;
      const len = Math.hypot(vx, vz) || 1;
      vx = (vx / len) * speed * dt;
      vz = (vz / len) * speed * dt;

      // Axis-separated sliding collision check
      const nextX = camera.position.x + vx;
      const nextZ = camera.position.z + vz;
      if (isWalkable(nextX, camera.position.z, currentFloorId, building, roomsOnFloor)) {
        camera.position.x = nextX;
        moved = true;
      }
      if (isWalkable(camera.position.x, nextZ, currentFloorId, building, roomsOnFloor)) {
        camera.position.z = nextZ;
        moved = true;
      }
    }

    // Subtle walking head-bob
    const baseEyeY = getFloorY(currentFloorId, false) + SLAB_THICKNESS + EYE_HEIGHT;
    if (moved) {
      bobPhaseRef.current += dt * (keys.ShiftLeft ? 12 : 9);
      camera.position.y = baseEyeY + Math.sin(bobPhaseRef.current) * 0.045;
    } else {
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseEyeY, 0.15);
    }

    // Detect nearby stair / lift for interactive floor climbing
    let nearVc = null;
    for (const vc of building.verticalConnectors) {
      const dist = Math.hypot(vc.x - camera.position.x, vc.z - camera.position.z);
      if (dist <= 4.4) {
        nearVc = vc;
        break;
      }
    }
    nearConnectorRef.current = nearVc;

    // Throttled sync to 2D Game Map, Minimap & HUD (~12 Hz)
    const now = state.clock.elapsedTime;
    if (now - lastEmitRef.current > 0.08) {
      lastEmitRef.current = now;
      let nearestRoom = null;
      let bestD = 9;
      if (roomsOnFloor) {
        for (const r of roomsOnFloor) {
          const [rx, , rz] = r.doorPosition || r.position;
          const d = Math.hypot(rx - camera.position.x, rz - camera.position.z);
          if (d < bestD) {
            bestD = d;
            nearestRoom = r;
          }
        }
      }
      onPlayerMove?.({
        x: camera.position.x,
        z: camera.position.z,
        yaw: yawRef.current,
        floorId: currentFloorId,
        nearestRoom,
        nearConnector: nearVc,
      });
    }
  });

  return null;
}
