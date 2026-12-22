'use client';

import { useState } from 'react';
import { Html } from '@react-three/drei';
import { ROOM_TYPE_COLORS } from '@/lib/three/materials';
import { CLEAR_HEIGHT } from '@/features/campus/utils/coordinates';

export default function RoomEntrance({
  room,
  materials,
  isSelected,
  isRouteTarget,
  isIsolated,
  showLabel,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);

  const [cx, , cz] = room.position;
  const [w, d] = room.size;
  const wallH = isIsolated ? CLEAR_HEIGHT * 0.72 : CLEAR_HEIGHT;
  const typeColor = ROOM_TYPE_COLORS[room.type] || '#64748b';

  // Position door on corridor-facing face in local coordinates
  const doorOnNegZ = room.zone === 'b' || room.zone === 'ms';
  const doorLocalZ = doorOnNegZ ? -d / 2 - 0.04 : d / 2 + 0.04;
  const outerLocalZ = doorOnNegZ ? d / 2 + 0.03 : -d / 2 - 0.03;
  const dadoOffset = doorOnNegZ ? -d / 2 - 0.025 : d / 2 + 0.025;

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
      {/* Room exterior volume (no interior modeled per project brief) */}
      <mesh position={[0, wallH / 2 + 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, wallH, d]} />
        <meshStandardMaterial
          color={isSelected || isRouteTarget ? '#38bdf8' : hovered ? '#93c5fd' : isIsolated ? typeColor : '#ede2aa'}
          roughness={isSelected || isRouteTarget ? 0.35 : 0.88}
          metalness={isSelected ? 0.15 : 0.02}
        />
      </mesh>

      {/* Brown-beige lower dado wainscoting on corridor-facing wall (Image 1) */}
      {!isIsolated && (
        <mesh position={[0, 0.85, dadoOffset]} material={materials.corridorDado}>
          <boxGeometry args={[w, 1.15, 0.04]} />
        </mesh>
      )}

      {/* Subtle architectural cap strip on top of room walls in cutaway mode */}
      {isIsolated && (
        <mesh position={[0, wallH + 0.31, 0]}>
          <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
          <meshStandardMaterial color={isSelected ? '#0284c7' : '#f8fafc'} roughness={0.5} />
        </mesh>
      )}

      {/* Outer facade sliding ribbon window + concrete chajja sun-shade + AC unit (Image 5) */}
      {!isIsolated && (room.zone === 'a' || room.zone === 'mn' || room.zone === 'b') && (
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

      {/* White framed classroom entrance door on corridor side (Image 1) */}
      <group position={[0, 1.35, doorLocalZ]}>
        <mesh material={materials.doorWoodFrame}>
          <boxGeometry args={[1.18, 2.25, 0.08]} />
        </mesh>
        <mesh position={[0, 0, doorOnNegZ ? -0.025 : 0.025]} material={materials.doorWood}>
          <boxGeometry args={[1.02, 2.12, 0.06]} />
        </mesh>
      </group>

      {/* Corridor chalkboard noticeboard beside classroom doors (Image 1) */}
      {!isIsolated && w > 3.5 && (
        <mesh
          position={[1.35, 1.65, doorLocalZ + (doorOnNegZ ? -0.02 : 0.02)]}
          material={materials.chalkboard}
        >
          <boxGeometry args={[1.15, 0.85, 0.04]} />
        </mesh>
      )}

      {/* Glowing clickable entrance beacon */}
      {(isSelected || isRouteTarget || hovered || isIsolated) && (
        <mesh position={[0, 2.65, doorLocalZ * 1.03]}>
          <sphereGeometry args={[isSelected || isRouteTarget ? 0.35 : 0.2, 12, 12]} />
          <meshStandardMaterial
            color={isSelected ? '#0ea5e9' : isRouteTarget ? '#f59e0b' : '#ffffff'}
            emissive={isSelected ? '#0ea5e9' : isRouteTarget ? '#f59e0b' : '#38bdf8'}
            emissiveIntensity={isSelected || isRouteTarget ? 1.4 : 0.4}
          />
        </mesh>
      )}

      {/* Floating room badge */}
      {(showLabel || isSelected || isRouteTarget || hovered) && (
        <Html
          position={[0, wallH + 1.2, 0]}
          center
          distanceFactor={55}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-md backdrop-blur-md transition-all ${
              isSelected
                ? 'bg-sky-600 text-white ring-2 ring-white/80'
                : isRouteTarget
                ? 'bg-amber-500 text-slate-950 ring-2 ring-white/80'
                : 'bg-slate-900/80 text-slate-100 border border-white/15'
            }`}
          >
            {room.roomNumber}
            {isSelected || hovered ? ` · ${room.name}` : ''}
          </div>
        </Html>
      )}
    </group>
  );
}
