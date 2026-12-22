'use client';

import RoomEntrance from '@/components/scene/RoomEntrance';
import { SLAB_THICKNESS } from '@/features/campus/utils/coordinates';

export default function FloorGroup({
  floor,
  rooms,
  building,
  materials,
  yPosition,
  isIsolated,
  visible,
  selectedLocationId,
  routeTargetIds,
  showRoomLabels,
  onSelectRoom,
}) {
  if (!visible) return null;

  const { footprint } = building;
  const { bWing, midOrigin, midAngle, midNorth, midCorridor, midSouthOrigin, midSouth, aWingRooms, aWingCorridor, coreHub } = footprint;

  const midSlabX = midOrigin[0] + (midNorth.uLen / 2) * Math.cos(midAngle) - (midNorth.vCenter + 1.0) * Math.sin(midAngle);
  const midSlabZ = midOrigin[1] + (midNorth.uLen / 2) * Math.sin(midAngle) + (midNorth.vCenter + 1.0) * Math.cos(midAngle);

  const midCorrX = midOrigin[0] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) - midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ = midOrigin[1] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) + midCorridor.vCenter * Math.cos(midAngle);

  const midSouthX = midSouthOrigin[0] + (midSouth.uLen / 2) * Math.cos(midAngle) - midSouth.vCenter * Math.sin(midAngle);
  const midSouthZ = midSouthOrigin[1] + (midSouth.uLen / 2) * Math.sin(midAngle) + midSouth.vCenter * Math.cos(midAngle);

  return (
    <group name={`Floor_${floor.id}`} position={[0, yPosition, 0]}>
      {/* B-Wing Floor Slab & Kota Tile Corridor */}
      <mesh position={[bWing.x, SLAB_THICKNESS / 2, bWing.z - 1.2]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[bWing.w + 0.6, SLAB_THICKNESS, bWing.d + 3.2]} />
      </mesh>
      <mesh position={[bWing.x, SLAB_THICKNESS + 0.02, 7.6]} receiveShadow material={materials.corridorFloor}>
        <boxGeometry args={[bWing.w + 2.0, 0.04, 2.6]} />
      </mesh>

      {/* Middle Wing Angled Floor Slab & Corridor */}
      <group position={[midSlabX, 0, midSlabZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS / 2, 0]} receiveShadow castShadow material={materials.slab}>
          <boxGeometry args={[midNorth.uLen + 1.2, SLAB_THICKNESS, midNorth.d + 3.2]} />
        </mesh>
      </group>
      <group position={[midCorrX, 0, midCorrZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS + 0.02, 0]} receiveShadow material={materials.corridorFloor}>
          <boxGeometry args={[midCorridor.uLen, 0.04, midCorridor.d]} />
        </mesh>
      </group>

      {/* Middle Wing South Courtyard Block Slab */}
      <group position={[midSouthX, 0, midSouthZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS / 2, 0]} receiveShadow castShadow material={materials.slab}>
          <boxGeometry args={[midSouth.uLen + 0.8, SLAB_THICKNESS, midSouth.d + 1.6]} />
        </mesh>
      </group>

      {/* Central Core Hub Slab (aligned flush with A-Wing front edge) */}
      <mesh position={[coreHub.x, SLAB_THICKNESS / 2, coreHub.z + 1.1]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[coreHub.w + 0.6, SLAB_THICKNESS, coreHub.d + 2.4]} />
      </mesh>

      {/* A-Wing Main Slab & Single-Loaded Front Kota Tile Corridor */}
      <mesh position={[aWingRooms.x, SLAB_THICKNESS / 2, aWingRooms.z + 1.2]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[aWingRooms.w + 0.6, SLAB_THICKNESS, aWingRooms.d + 3.2]} />
      </mesh>
      <mesh position={[aWingCorridor.x, SLAB_THICKNESS + 0.02, aWingCorridor.z]} receiveShadow material={materials.corridorFloor}>
        <boxGeometry args={[aWingCorridor.w, 0.04, aWingCorridor.d]} />
      </mesh>

      {/* Overhead Red Fire-Sprinkler Pipe running down A-Wing corridor ceiling (Image 1 & 2) */}
      {!isIsolated && (
        <mesh
          position={[aWingCorridor.x, 3.22, aWingCorridor.z]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.firePipeRed}
        >
          <cylinderGeometry args={[0.045, 0.045, aWingCorridor.w - 0.5, 8]} />
        </mesh>
      )}

      {/* Iconic Navy-Blue Hanging LIBRARY Sign on First Floor outside 113 (Image 2) */}
      {floor.id === 'floor-1' && !isIsolated && (
        <mesh position={[28.5, 2.72, aWingCorridor.z]} rotation={[0, Math.PI / 2, 0]} material={materials.librarySign}>
          <boxGeometry args={[1.65, 0.34, 0.06]} />
        </mesh>
      )}

      {/* A-Wing Front Balcony Parapet + Stainless Handrail + Sliding Aluminum Ribbon Windows */}
      <mesh position={[aWingCorridor.x, 0.85, aWingCorridor.z + aWingCorridor.d / 2]} castShadow receiveShadow material={materials.facadeBand}>
        <boxGeometry args={[aWingCorridor.w + 0.4, 1.15, 0.24]} />
      </mesh>
      <mesh position={[aWingCorridor.x, 1.46, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.turnstileSteel}>
        <boxGeometry args={[aWingCorridor.w + 0.4, 0.08, 0.3]} />
      </mesh>
      {!isIsolated && (
        <>
          <mesh position={[aWingCorridor.x, 2.15, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.windowGlass}>
            <boxGeometry args={[aWingCorridor.w - 0.2, 1.38, 0.08]} />
          </mesh>
          {/* Architectural top concrete lintel beam */}
          <mesh position={[aWingCorridor.x, 3.38, aWingCorridor.z + aWingCorridor.d / 2 + 0.04]} castShadow material={materials.facadeBand}>
            <boxGeometry args={[aWingCorridor.w + 0.4, 0.46, 0.32]} />
          </mesh>
        </>
      )}

      {/* A-Wing Vertical Concrete Column Mullions */}
      {!isIsolated && Array.from({ length: 13 }).map((_, i) => {
        const mx = aWingCorridor.x - aWingCorridor.w / 2 + i * (aWingCorridor.w / 12);
        return (
          <mesh key={`am-${i}`} position={[mx, 1.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.08]} castShadow material={materials.mullion}>
            <boxGeometry args={[0.36, 3.6, 0.38]} />
          </mesh>
        );
      })}

      {/* B-Wing Front Parapet, Top Coping, Ribbon Windows & Dense Mullions */}
      <mesh position={[bWing.x, 0.8, bWing.z + bWing.d / 2 + 0.08]} castShadow material={materials.facadeBand}>
        <boxGeometry args={[bWing.w + 0.4, 1.0, 0.22]} />
      </mesh>
      <mesh position={[bWing.x, 1.34, bWing.z + bWing.d / 2 + 0.08]} material={materials.turnstileSteel}>
        <boxGeometry args={[bWing.w + 0.4, 0.07, 0.28]} />
      </mesh>
      {!isIsolated && (
        <group>
          <mesh position={[bWing.x, 2.08, bWing.z + bWing.d / 2 + 0.08]} material={materials.windowGlass}>
            <boxGeometry args={[bWing.w - 0.2, 1.42, 0.08]} />
          </mesh>
          <mesh position={[bWing.x, 3.38, bWing.z + bWing.d / 2 + 0.1]} castShadow material={materials.facadeBand}>
            <boxGeometry args={[bWing.w + 0.4, 0.44, 0.3]} />
          </mesh>
          {Array.from({ length: 9 }).map((_, i) => {
            const mx = bWing.x - bWing.w / 2 + i * (bWing.w / 8);
            return (
              <mesh key={`bm-${i}`} position={[mx, 1.8, bWing.z + bWing.d / 2 + 0.14]} castShadow material={materials.mullion}>
                <boxGeometry args={[0.34, 3.6, 0.34]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Middle-Wing South Corridor Balustrade, Top Handrail & Sliding Windows */}
      <group position={[midCorrX, 0, midCorrZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, 0.8, midCorridor.d / 2]} castShadow material={materials.facadeBand}>
          <boxGeometry args={[midCorridor.uLen, 1.05, 0.22]} />
        </mesh>
        <mesh position={[0, 1.36, midCorridor.d / 2]} material={materials.turnstileSteel}>
          <boxGeometry args={[midCorridor.uLen, 0.07, 0.28]} />
        </mesh>
        {!isIsolated && (
          <>
            <mesh position={[0, 2.08, midCorridor.d / 2]} material={materials.windowGlass}>
              <boxGeometry args={[midCorridor.uLen - 0.4, 1.38, 0.08]} />
            </mesh>
            <mesh position={[0, 3.38, midCorridor.d / 2 + 0.02]} castShadow material={materials.facadeBand}>
              <boxGeometry args={[midCorridor.uLen, 0.44, 0.28]} />
            </mesh>
          </>
        )}
      </group>

      {/* Rooms & Clickable Entrances on this floor */}
      {rooms.map((room) => (
        <RoomEntrance
          key={room.id}
          room={room}
          materials={materials}
          isSelected={selectedLocationId === room.id}
          isRouteTarget={routeTargetIds.has(room.id)}
          isIsolated={isIsolated}
          showLabel={showRoomLabels}
          onSelect={onSelectRoom}
        />
      ))}
    </group>
  );
}
