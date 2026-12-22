'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { getFloorY } from '@/features/campus/utils/coordinates';

export default function RouteOverlay({ route, exploded, activeFloor }) {
  const { points, curve, transitions } = useMemo(() => {
    if (!route || !route.ok || !route.nodes || route.nodes.length < 2) {
      return { points: [], curve: null, transitions: [] };
    }
    const pts = route.nodes.map((n) => {
      const y = getFloorY(n.floorId, exploded) + 0.85;
      return new THREE.Vector3(n.position[0], y, n.position[2]);
    });
    const trans = [];
    for (let i = 1; i < route.nodes.length; i++) {
      if (route.nodes[i].floorId !== route.nodes[i - 1].floorId) {
        trans.push({
          pos: pts[i],
          type: route.nodes[i].type,
          id: `${route.nodes[i - 1].id}-${route.nodes[i].id}`,
        });
      }
    }
    const crv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.08);
    return { points: pts, curve: crv, transitions: trans };
  }, [route, exploded]);

  if (!curve) return null;

  const isFiltering = activeFloor && activeFloor !== 'all';

  return (
    <group name="NavigationOverlay" renderOrder={10}>
      {/* Glowing route tube */}
      <mesh>
        <tubeGeometry args={[curve, Math.max(24, points.length * 8), 0.28, 10, false]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={1.6}
          roughness={0.2}
          transparent={Boolean(isFiltering)}
          opacity={isFiltering ? 0.9 : 1.0}
        />
      </mesh>

      {/* Start marker (emerald green) */}
      <mesh position={points[0]}>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.6} />
      </mesh>

      {/* Destination marker (bright red/rose) */}
      <mesh position={points[points.length - 1]}>
        <sphereGeometry args={[0.78, 16, 16]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
      </mesh>

      {/* Highlight rings at vertical floor transitions (stairs / lifts) */}
      {transitions.map((t) => (
        <mesh key={t.id} position={t.pos} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.1, 0.16, 8, 24]} />
          <meshStandardMaterial
            color={t.type === 'lift' ? '#38bdf8' : '#fb923c'}
            emissive={t.type === 'lift' ? '#38bdf8' : '#fb923c'}
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}
    </group>
  );
}
