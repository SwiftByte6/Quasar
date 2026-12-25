'use client';

import { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ROOM_TYPE_COLORS } from '@/lib/three/materials';
import { CLEAR_HEIGHT } from '@/features/campus/utils/coordinates';

// Shared material cache keyed by hex color so 111 rooms never allocate duplicate MeshStandardMaterials
const sharedWallMatCache = new Map();
function getSharedWallMaterial(color, highlighted = false) {
  const key = `${color}:${highlighted ? 'hi' : 'std'}`;
  if (!sharedWallMatCache.has(key)) {
    sharedWallMatCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color,
        roughness: highlighted ? 0.35 : 0.88,
        metalness: highlighted ? 0.14 : 0.02,
      })
    );
  }
  return sharedWallMatCache.get(key);
}

const plaqueMat = new THREE.MeshStandardMaterial({
  color: '#0f172a',
  roughness: 0.4,
  metalness: 0.25,
});

const transomGlassMat = new THREE.MeshStandardMaterial({
  color: '#93c5fd',
  roughness: 0.2,
  metalness: 0.35,
  transparent: true,
  opacity: 0.55,
});

export default function RoomEntrance({
  room,
  materials,
  isSelected,
  isRouteTarget,
  isNearPlayer,
  isIsolated,
  showLabel,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);

  const [cx, , cz] = room.position;
  const [w, d] = room.size;
  const wallH = isIsolated ? CLEAR_HEIGHT * 0.72 : CLEAR_HEIGHT;
  const typeColor = ROOM_TYPE_COLORS[room.type] || '#64748b';

  const doorOnNegZ = room.zone === 'b' || room.zone === 'ms';
  const doorLocalZ = doorOnNegZ ? -d / 2 - 0.04 : d / 2 + 0.04;
  const outerLocalZ = doorOnNegZ ? d / 2 + 0.03 : -d / 2 - 0.03;
  const dadoOffset = doorOnNegZ ? -d / 2 - 0.025 : d / 2 + 0.025;

  const wallMat = useMemo(() => {
    if (isSelected || isRouteTarget) return getSharedWallMaterial('#38bdf8', true);
    if (hovered || isNearPlayer) return getSharedWallMaterial('#93c5fd', true);
    if (isIsolated) return getSharedWallMaterial(typeColor, false);
    return getSharedWallMaterial('#ede2aa', false);
  }, [isSelected, isRouteTarget, hovered, isNearPlayer, isIsolated, typeColor]);

  const capMat = useMemo(
    () => getSharedWallMaterial(isSelected ? '#0284c7' : '#f8fafc', false),
    [isSelected]
  );

  return (
    <group
      name={`room-${room.id}`}
      position={[cx, 0, cz]}
      rotation={[0, room.rotY || 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(room);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Room exterior volume (no interior modeled per architectural scope) */}
      <mesh position={[0, wallH / 2 + 0.28, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[w, wallH, d]} />
      </mesh>

      {/* Brown-beige lower dado wainscoting on corridor-facing wall */}
      {!isIsolated && (
        <mesh position={[0, 0.85, dadoOffset]} material={materials.corridorDado}>
          <boxGeometry args={[w, 1.15, 0.04]} />
        </mesh>
      )}

      {/* Subtle architectural cap strip on top of room walls in cutaway mode */}
      {isIsolated && (
        <mesh position={[0, wallH + 0.31, 0]} material={capMat}>
          <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
        </mesh>
      )}

      {/* Outer facade sliding ribbon window + concrete chajja sun-shade + AC unit */}
      {!isIsolated && (room.zone === 'a' || room.zone === 'mn' || room.zone === 'b' || room.zone === 'ms') && (
        <group>
          <mesh position={[0, 1.98, outerLocalZ]} material={materials.windowGlass}>
            <boxGeometry args={[Math.max(1.2, w - 0.5), 1.45, 0.08]} />
          </mesh>
          <mesh position={[0, 2.74, outerLocalZ + (doorOnNegZ ? 0.22 : -0.22)]} material={materials.chajja}>
            <boxGeometry args={[Math.max(1.4, w - 0.3), 0.12, 0.45]} />
          </mesh>
          {w > 3.6 && (
            <mesh position={[w * 0.28, 1.12, outerLocalZ + (doorOnNegZ ? 0.26 : -0.26)]} material={materials.acUnit}>
              <boxGeometry args={[0.72, 0.5, 0.32]} />
            </mesh>
          )}
        </group>
      )}

      {/* Framed classroom entrance door + transom glass + room plaque on corridor side */}
      <group position={[0, 1.35, doorLocalZ]}>
        <mesh material={materials.doorWoodFrame}>
          <boxGeometry args={[1.18, 2.25, 0.08]} />
        </mesh>
        <mesh position={[0, 0, doorOnNegZ ? -0.025 : 0.025]} material={materials.doorWood}>
          <boxGeometry args={[1.02, 2.12, 0.06]} />
        </mesh>
        {/* Subtle glass vision panel on door */}
        <mesh position={[0, 0.32, doorOnNegZ ? -0.045 : 0.045]} material={transomGlassMat}>
          <boxGeometry args={[0.42, 0.56, 0.03]} />
        </mesh>
        {/* Door handle */}
        <mesh position={[0.38, -0.1, doorOnNegZ ? -0.06 : 0.06]} material={materials.turnstileSteel}>
          <boxGeometry args={[0.05, 0.16, 0.04]} />
        </mesh>
        {/* Door number plaque */}
        <mesh position={[-0.78, 0.45, doorOnNegZ ? -0.02 : 0.02]} material={plaqueMat}>
          <boxGeometry args={[0.34, 0.18, 0.03]} />
        </mesh>
      </group>

      {/* Corridor chalkboard noticeboard beside classroom doors */}
      {!isIsolated && w > 3.5 && (
        <mesh
          position={[1.35, 1.65, doorLocalZ + (doorOnNegZ ? -0.02 : 0.02)]}
          material={materials.chalkboard}
        >
          <boxGeometry args={[1.15, 0.85, 0.04]} />
        </mesh>
      )}

      {/* Interactive entrance beacon */}
      {(isSelected || isRouteTarget || hovered || isIsolated || isNearPlayer) && (
        <mesh position={[0, 2.65, doorLocalZ * 1.03]}>
          <sphereGeometry args={[isSelected || isRouteTarget ? 0.32 : 0.18, 12, 12]} />
          <meshStandardMaterial
            color={isSelected ? '#0ea5e9' : isRouteTarget ? '#f59e0b' : '#ffffff'}
            emissive={isSelected ? '#0ea5e9' : isRouteTarget ? '#f59e0b' : '#38bdf8'}
            emissiveIntensity={isSelected || isRouteTarget ? 1.3 : 0.5}
          />
        </mesh>
      )}

      {/* Floating room badge */}
      {(showLabel || isSelected || isRouteTarget || hovered || isNearPlayer) && (
        <Html
          position={[0, wallH + 1.05, 0]}
          center
          distanceFactor={52}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-md backdrop-blur-md transition-all ${
              isSelected
                ? 'bg-sky-600 text-white ring-2 ring-white/80'
                : isRouteTarget
                ? 'bg-amber-500 text-slate-950 ring-2 ring-white/80'
                : isNearPlayer
                ? 'bg-emerald-500 text-slate-950 ring-1 ring-white/80'
                : 'border border-white/15 bg-slate-900/80 text-slate-100'
            }`}
          >
            {room.roomNumber}
            {isSelected || hovered || isNearPlayer ? ` · ${room.name}` : ''}
          </div>
        </Html>
      )}
    </group>
  );
}
