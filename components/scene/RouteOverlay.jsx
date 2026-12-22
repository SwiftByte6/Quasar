'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getFloorY } from '@/features/campus/utils/coordinates';
import { getBuildingInfo } from '@/features/campus/services/locationService';

function stairLocalToWorld(lx, ly, lz, vc, baseY) {
  const c = Math.cos(vc.rotY || 0);
  const s = Math.sin(vc.rotY || 0);
  return new THREE.Vector3(
    vc.x + lx * c + lz * s,
    baseY + ly,
    vc.z - lx * s + lz * c
  );
}

/**
 * Renders the active navigation route as strict piecewise-linear corridor segments
 * (never overshooting corners into room walls), tracing actual interior stair flights
 * (Flight 1 -> Mid-Landing -> Flight 2) when changing floors via staircases.
 */
export default function RouteOverlay({ route, exploded, activeFloor }) {
  const chevronsRef = useRef(null);
  const building = useMemo(() => getBuildingInfo(), []);

  const { points, curvePath, transitions, chevrons } = useMemo(() => {
    if (!route || !route.ok || !route.nodes || route.nodes.length < 2) {
      return { points: [], curvePath: null, transitions: [], chevrons: [] };
    }

    const vcMap = new Map(building.verticalConnectors.map((v) => [v.id, v]));
    const pts = [];
    const trans = [];

    for (let i = 0; i < route.nodes.length; i++) {
      const n = route.nodes[i];
      const prev = i > 0 ? route.nodes[i - 1] : null;
      const y = getFloorY(n.floorId, exploded) + 0.55;

      if (prev && prev.floorId !== n.floorId && n.type === 'stair') {
        // Trace inside the physical staircase flights between prev.floorId and n.floorId
        const vcId = n.id.replace(`${n.floorId}-`, '');
        const vc = vcMap.get(vcId);
        if (vc) {
          const yPrev = getFloorY(prev.floorId, exploded);
          const yNext = getFloorY(n.floorId, exploded);
          const goingUp = yNext > yPrev;
          const baseFloorY = goingUp ? yPrev : yNext;
          const span = Math.abs(yNext - yPrev);
          const zFront = vc.d * 0.22;
          const zMid = -vc.d * 0.34;
          const leftX = -vc.w * 0.24;
          const rightX = vc.w * 0.24;

          if (goingUp) {
            pts.push(stairLocalToWorld(leftX, 0.55, zFront + 0.3, vc, baseFloorY));
            pts.push(stairLocalToWorld(leftX, span * 0.5 + 0.55, zMid, vc, baseFloorY));
            pts.push(stairLocalToWorld(rightX, span * 0.5 + 0.55, zMid, vc, baseFloorY));
            pts.push(stairLocalToWorld(rightX, span + 0.55, zFront + 0.3, vc, baseFloorY));
          } else {
            pts.push(stairLocalToWorld(rightX, span + 0.55, zFront + 0.3, vc, baseFloorY));
            pts.push(stairLocalToWorld(rightX, span * 0.5 + 0.55, zMid, vc, baseFloorY));
            pts.push(stairLocalToWorld(leftX, span * 0.5 + 0.55, zMid, vc, baseFloorY));
            pts.push(stairLocalToWorld(leftX, 0.55, zFront + 0.3, vc, baseFloorY));
          }

          trans.push({
            pos: pts[pts.length - 1],
            type: n.type,
            id: `${prev.id}-${n.id}`,
          });
          continue;
        }
      }

      const pt = new THREE.Vector3(n.position[0], y, n.position[2]);
      pts.push(pt);
      if (prev && prev.floorId !== n.floorId) {
        trans.push({
          pos: pt,
          type: n.type,
          id: `${prev.id}-${n.id}`,
        });
      }
    }

    // Snap final point cleanly to destination door threshold (0.25m outside door)
    if (route.to?.doorPosition && pts.length >= 2) {
      const last = pts[pts.length - 1];
      const dx = route.to.doorPosition[0] - last.x;
      const dz = route.to.doorPosition[2] - last.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.35) {
        pts.push(
          new THREE.Vector3(
            route.to.doorPosition[0] - (dx / d) * 0.25,
            last.y,
            route.to.doorPosition[2] - (dz / d) * 0.25
          )
        );
      }
    }

    const path = new THREE.CurvePath();
    const dirs = [];

    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      if (a.distanceToSquared(b) < 0.001) continue;
      path.add(new THREE.LineCurve3(a, b));

      if (Math.abs(a.y - b.y) < 0.4) {
        const dist = a.distanceTo(b);
        if (dist >= 2.2) {
          const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
          const yaw = Math.atan2(b.x - a.x, b.z - a.z);
          dirs.push({ pos: mid, yaw, id: `dir-${i}` });
        }
      }
    }

    return {
      points: pts,
      curvePath: path.curves.length > 0 ? path : null,
      transitions: trans,
      chevrons: dirs,
    };
  }, [route, exploded, building]);

  useFrame((state) => {
    if (!chevronsRef.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 4.2) * 0.14;
    chevronsRef.current.children.forEach((child) => {
      child.scale.setScalar(pulse);
    });
  });

  if (!curvePath) return null;

  const isFiltering = activeFloor && activeFloor !== 'all';

  return (
    <group name="NavigationOverlay" renderOrder={10}>
      <mesh>
        <tubeGeometry args={[curvePath, Math.max(32, points.length * 10), 0.18, 8, false]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={1.45}
          roughness={0.22}
          transparent={Boolean(isFiltering)}
          opacity={isFiltering ? 0.9 : 1.0}
        />
      </mesh>

      <group ref={chevronsRef}>
        {chevrons.map((c) => (
          <mesh key={c.id} position={c.pos} rotation={[Math.PI / 2, 0, -c.yaw]}>
            <coneGeometry args={[0.26, 0.62, 6]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.3} />
          </mesh>
        ))}
      </group>

      <mesh position={points[0]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.4} />
      </mesh>

      <mesh position={points[points.length - 1]}>
        <sphereGeometry args={[0.52, 16, 16]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
      </mesh>

      {transitions.map((t) => (
        <mesh key={t.id} position={t.pos} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.82, 0.11, 8, 24]} />
          <meshStandardMaterial
            color={t.type === 'lift' ? '#38bdf8' : '#fb923c'}
            emissive={t.type === 'lift' ? '#38bdf8' : '#fb923c'}
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}
    </group>
  );
}
