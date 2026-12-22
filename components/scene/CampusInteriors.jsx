'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Adds architectural interior corridor ceilings, recessed LED light battens,
 * and ground-floor main reception/directory kiosk details so walking inside feels real.
 */
export default function CampusInteriors({ floor, building, materials, isIsolated }) {
  const { aWingCorridor, bWing, midOrigin, midAngle, midCorridor } = building.footprint;

  const { midCorrX, midCorrZ } = useMemo(() => {
    const x =
      midOrigin[0] +
      (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) -
      midCorridor.vCenter * Math.sin(midAngle);
    const z =
      midOrigin[1] +
      (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) +
      midCorridor.vCenter * Math.cos(midAngle);
    return { midCorrX: x, midCorrZ: z };
  }, [midOrigin, midAngle, midCorridor]);

  const ceilingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ebe7dc',
        roughness: 0.9,
        metalness: 0.02,
      }),
    []
  );

  const ledStripMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#fef9c3',
        emissiveIntensity: 0.85,
        roughness: 0.2,
      }),
    []
  );

  if (isIsolated) return null;

  return (
    <group name={`Interiors_${floor.id}`}>
      {/* A-Wing Corridor Ceiling Slab + Linear Light Fixtures */}
      <mesh position={[aWingCorridor.x, 3.45, aWingCorridor.z]} material={ceilingMat}>
        <boxGeometry args={[aWingCorridor.w, 0.14, aWingCorridor.d]} />
      </mesh>
      {[15.5, 21.5, 27.5, 33.5, 39.5].map((lx, idx) => (
        <mesh key={`aled-${idx}`} position={[lx, 3.36, aWingCorridor.z]} material={ledStripMat}>
          <boxGeometry args={[1.6, 0.04, 0.22]} />
        </mesh>
      ))}

      {/* B-Wing Corridor Ceiling Slab + Fixtures */}
      <mesh position={[bWing.x, 3.45, 7.6]} material={ceilingMat}>
        <boxGeometry args={[bWing.w + 1.8, 0.14, 2.5]} />
      </mesh>
      {[-36.5, -29.5, -22.5].map((lx, idx) => (
        <mesh key={`bled-${idx}`} position={[lx, 3.36, 7.6]} material={ledStripMat}>
          <boxGeometry args={[1.5, 0.04, 0.22]} />
        </mesh>
      ))}

      {/* Middle-Wing Angled Corridor Ceiling + Fixtures */}
      <group position={[midCorrX, 0, midCorrZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, 3.45, 0]} material={ceilingMat}>
          <boxGeometry args={[midCorridor.uLen, 0.14, midCorridor.d]} />
        </mesh>
        {[-10, -3, 4, 11].map((u, idx) => (
          <mesh key={`mled-${idx}`} position={[u, 3.36, 0]} material={ledStripMat}>
            <boxGeometry args={[1.5, 0.04, 0.22]} />
          </mesh>
        ))}
      </group>

      {/* Ground-Floor Main Entrance Reception Counter & Campus Directory Board */}
      {floor.id === 'ground' && (
        <group name="GroundLobbyProps">
          {/* Reception desk beside Room 016 */}
          <mesh position={[35.8, 0.78, 5.1]} castShadow receiveShadow material={materials.doorWoodFrame}>
            <boxGeometry args={[2.4, 1.0, 0.75]} />
          </mesh>
          <mesh position={[35.8, 1.31, 5.1]} material={materials.turnstileSteel}>
            <boxGeometry args={[2.5, 0.06, 0.85]} />
          </mesh>
          {/* Wall-mounted Directory Info Board on north core room wall */}
          <mesh position={[5.0, 1.8, -4.02]} material={materials.librarySign}>
            <boxGeometry args={[1.9, 1.05, 0.08]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
