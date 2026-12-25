'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import RoomEntrance from '@/components/scene/RoomEntrance';
import CampusInteriors from '@/components/scene/CampusInteriors';
import FloorKioskStand, { getKiosksForFloor } from '@/components/scene/FloorKioskStand';
import { SLAB_THICKNESS } from '@/features/campus/utils/coordinates';

/**
 * Creates a horizontal slab ExtrudeGeometry centered at (0, 0) in XZ with optional
 * rectangular stairwell holes punched completely through so staircases open onto every floor.
 */
function createSlabWithHoles(width, depth, holes = []) {
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  for (const h of holes) {
    const hole = new THREE.Path();
    // Note: ExtrudeGeometry rotated by -PI/2 around X maps shape +Y to world -Z
    // So world z corresponds to shapeY = -z
    const x0 = h.cx - h.w / 2;
    const x1 = h.cx + h.w / 2;
    const y0 = -(h.cz + h.d / 2);
    const y1 = -(h.cz - h.d / 2);
    hole.moveTo(x0, y0);
    hole.lineTo(x1, y0);
    hole.lineTo(x1, y1);
    hole.lineTo(x0, y1);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: SLAB_THICKNESS,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  // Normalize UVs from world-meter units to [0, 1] to match BoxGeometry slabs
  const uv = geo.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) + hw) / width, (uv.getY(i) + hd) / depth);
    }
    uv.needsUpdate = true;
  }
  return geo;
}

export default function FloorGroup({
  floor,
  rooms,
  building,
  materials,
  yPosition,
  isIsolated,
  visible,
  selectedLocationId,
  nearPlayerRoomId,
  nearKioskId,
  routeTargetIds,
  showRoomLabels,
  onSelectRoom,
  onSelectKiosk,
}) {
  const { footprint, verticalConnectors } = building;
  const { bWing, midOrigin, midAngle, midNorth, midCorridor, midSouthOrigin, midSouth, aWingRooms, aWingCorridor, coreHub } = footprint;

  const midSlabX = midOrigin[0] + (midNorth.uLen / 2) * Math.cos(midAngle) - (midNorth.vCenter + 1.0) * Math.sin(midAngle);
  const midSlabZ = midOrigin[1] + (midNorth.uLen / 2) * Math.sin(midAngle) + (midNorth.vCenter + 1.0) * Math.cos(midAngle);

  const midCorrX = midOrigin[0] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) - midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ = midOrigin[1] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) + midCorridor.vCenter * Math.cos(midAngle);

  const midSouthX = midSouthOrigin[0] + (midSouth.uLen / 2) * Math.cos(midAngle) - midSouth.vCenter * Math.sin(midAngle);
  const midSouthZ = midSouthOrigin[1] + (midSouth.uLen / 2) * Math.sin(midAngle) + midSouth.vCenter * Math.cos(midAngle);

  const aMullionGeo = useMemo(() => new THREE.BoxGeometry(0.36, 3.6, 0.38), []);
  const bMullionGeo = useMemo(() => new THREE.BoxGeometry(0.34, 3.6, 0.34), []);
  const floorKiosks = useMemo(() => getKiosksForFloor(floor.id), [floor.id]);

  // Upper floors (floor-1 .. floor-6) get real open stairwell shaft cutouts through slabs
  const isUpperFloor = floor.id !== 'ground';

  const coreHubSlabGeo = useMemo(() => {
    const stairA = verticalConnectors.find((v) => v.id === 'stair-a-main');
    const lift = verticalConnectors.find((v) => v.id === 'lift-core');
    const holes = [];
    if (isUpperFloor && stairA) {
      // Leave entry landing (+Z edge) solid and punch open the flight shaft
      holes.push({
        cx: stairA.x - coreHub.x,
        cz: stairA.z - (coreHub.z + 1.1) - 0.35,
        w: stairA.w - 0.16,
        d: stairA.d - 0.85,
      });
    }
    if (isUpperFloor && lift) {
      holes.push({
        cx: lift.x - coreHub.x,
        cz: lift.z - (coreHub.z + 1.1),
        w: lift.w - 0.2,
        d: lift.d - 0.2,
      });
    }
    return createSlabWithHoles(coreHub.w + 0.6, coreHub.d + 2.4, holes);
  }, [isUpperFloor, verticalConnectors, coreHub]);

  const bWingSlabGeo = useMemo(() => {
    const stairBW = verticalConnectors.find((v) => v.id === 'stair-b-west');
    const stairBJ = verticalConnectors.find((v) => v.id === 'stair-b-junction');
    const holes = [];
    const slabCenterZ = bWing.z - 1.2;
    if (isUpperFloor && stairBW) {
      // Cut only the flight shaft portion north of the entry landing (keep z >= 6.2 landing solid)
      holes.push({
        cx: stairBW.x - bWing.x,
        cz: 5.5 - slabCenterZ,
        w: stairBW.w + 0.2,
        d: 1.4,
      });
    }
    if (isUpperFloor && stairBJ) {
      holes.push({
        cx: stairBJ.x - bWing.x,
        cz: stairBJ.z - slabCenterZ + 0.25,
        w: stairBJ.w - 0.1,
        d: stairBJ.d - 0.7,
      });
    }
    return createSlabWithHoles(bWing.w + 0.6, bWing.d + 3.2, holes);
  }, [isUpperFloor, verticalConnectors, bWing]);

  if (!visible) return null;

  return (
    <group name={`Floor_${floor.id}`} position={[0, yPosition, 0]}>
      {/* B-Wing Floor Slab (with open stairwell cutouts on upper floors) & Kota Tile Corridor */}
      <mesh position={[bWing.x, -0.004, bWing.z - 1.2]} geometry={bWingSlabGeo} receiveShadow castShadow material={materials.slab} />
      <mesh position={[bWing.x, SLAB_THICKNESS + 0.02, 7.6]} receiveShadow material={materials.corridorFloor}>
        <boxGeometry args={[bWing.w + 2.0, 0.04, 2.6]} />
      </mesh>

      {/* Middle Wing Angled Floor Slab & Corridor */}
      <group position={[midSlabX, -0.008, midSlabZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS / 2, 0]} receiveShadow castShadow material={materials.slab}>
          <boxGeometry args={[midNorth.uLen + 1.2, SLAB_THICKNESS, midNorth.d + 3.2]} />
        </mesh>
      </group>
      <group position={[midCorrX, 0.002, midCorrZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS + 0.02, 0]} receiveShadow material={materials.corridorFloor}>
          <boxGeometry args={[midCorridor.uLen, 0.04, midCorridor.d]} />
        </mesh>
      </group>

      {/* Middle Wing South Courtyard Block Slab */}
      <group position={[midSouthX, -0.012, midSouthZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, SLAB_THICKNESS / 2, 0]} receiveShadow castShadow material={materials.slab}>
          <boxGeometry args={[midSouth.uLen + 0.8, SLAB_THICKNESS, midSouth.d + 1.6]} />
        </mesh>
      </group>

      {/* Central Core Hub Slab (with open stairwell & lift shaft cutouts on upper floors) */}
      <mesh position={[coreHub.x, -0.004, coreHub.z + 1.1]} geometry={coreHubSlabGeo} receiveShadow castShadow material={materials.slab} />

      {/* Ground-Floor Textured Granite/Kota Lobby Floor across Central Core Hub (butted clean to stair-a-main) */}
      {floor.id === 'ground' && (
        <mesh position={[coreHub.x, SLAB_THICKNESS + 0.015, 2.15]} receiveShadow material={materials.groundLobbyTile}>
          <boxGeometry args={[coreHub.w + 0.4, 0.03, 6.6]} />
        </mesh>
      )}

      {/* A-Wing Main Slab & Single-Loaded Front Kota Tile Corridor */}
      <mesh position={[aWingRooms.x, SLAB_THICKNESS / 2, aWingRooms.z + 1.2]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[aWingRooms.w + 0.6, SLAB_THICKNESS, aWingRooms.d + 3.2]} />
      </mesh>
      <mesh position={[aWingCorridor.x, SLAB_THICKNESS + 0.02, aWingCorridor.z]} receiveShadow material={materials.corridorFloor}>
        <boxGeometry args={[aWingCorridor.w, 0.04, aWingCorridor.d]} />
      </mesh>

      {/* Enclosing End Walls for A-Wing East & B-Wing West (butted flush without overlap) */}
      <group name={`CorridorEndWalls_${floor.id}`}>
        {/* A-Wing East End Corridor Wall (z: 5.1 to 7.3) + Window */}
        <mesh position={[aWingCorridor.x + aWingCorridor.w / 2 + 0.1, 1.8, 6.2]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[0.28, 3.6, 2.2]} />
        </mesh>
        {!isIsolated && (
          <>
            <mesh position={[aWingCorridor.x + aWingCorridor.w / 2 + 0.26, 2.05, aWingCorridor.z]} material={materials.windowGlass}>
              <boxGeometry args={[0.06, 1.3, 1.2]} />
            </mesh>
            {/* A-Wing East Gable Wall sealing room end flush at x = 43.6 (z: -7.1 to 5.1) */}
            <mesh position={[aWingRooms.x + aWingRooms.w / 2 + 0.1, 1.8, aWingRooms.z]} castShadow receiveShadow material={materials.facadeCream}>
              <boxGeometry args={[0.28, 3.6, aWingRooms.d + 0.4]} />
            </mesh>
            {/* B-Wing West Gable Wall sealing room end flush at x = -40.6 (z: 8.7 to 18.3) */}
            <mesh position={[bWing.x - bWing.w / 2 - 0.1, 1.8, bWing.z]} castShadow receiveShadow material={materials.facadeCream}>
              <boxGeometry args={[0.28, 3.6, bWing.d + 0.4]} />
            </mesh>
          </>
        )}
        {/* B-Wing West End Corridor Wall (z: 6.25 to 8.7, flush with gable wall) */}
        <mesh position={[bWing.x - bWing.w / 2 - 0.1, 1.8, 7.475]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[0.28, 3.6, 2.45]} />
        </mesh>
      </group>

      {/* Corridor Ceilings, Linear Light Strips & Ground Lobby Props */}
      <CampusInteriors floor={floor} building={building} materials={materials} isIsolated={isIsolated} />

      {/* Overhead Red Fire-Sprinkler Pipe running down A-Wing corridor ceiling */}
      {!isIsolated && (
        <mesh
          position={[aWingCorridor.x, 3.22, aWingCorridor.z]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.firePipeRed}
        >
          <cylinderGeometry args={[0.045, 0.045, aWingCorridor.w - 0.5, 8]} />
        </mesh>
      )}

      {/* Iconic Navy-Blue Hanging LIBRARY Sign on First Floor outside 113 */}
      {floor.id === 'floor-1' && !isIsolated && (
        <mesh position={[28.5, 2.72, aWingCorridor.z]} rotation={[0, Math.PI / 2, 0]} material={materials.librarySign}>
          <boxGeometry args={[1.65, 0.34, 0.06]} />
        </mesh>
      )}

      {/* A-Wing Front Balcony Parapet + Stainless Handrail + Sliding Aluminum Ribbon Windows */}
      {floor.id === 'ground' ? (
        <>
          <mesh position={[20.75, 0.85, aWingCorridor.z + aWingCorridor.d / 2]} castShadow receiveShadow material={materials.facadeBand}>
            <boxGeometry args={[18.9, 1.15, 0.24]} />
          </mesh>
          <mesh position={[20.75, 1.46, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.turnstileSteel}>
            <boxGeometry args={[18.9, 0.08, 0.3]} />
          </mesh>
          <mesh position={[40.25, 0.85, aWingCorridor.z + aWingCorridor.d / 2]} castShadow receiveShadow material={materials.facadeBand}>
            <boxGeometry args={[6.9, 1.15, 0.24]} />
          </mesh>
          <mesh position={[40.25, 1.46, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.turnstileSteel}>
            <boxGeometry args={[6.9, 0.08, 0.3]} />
          </mesh>
          {!isIsolated && (
            <>
              <mesh position={[20.75, 2.15, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.windowGlass}>
                <boxGeometry args={[18.6, 1.38, 0.08]} />
              </mesh>
              <mesh position={[40.25, 2.15, aWingCorridor.z + aWingCorridor.d / 2]} material={materials.windowGlass}>
                <boxGeometry args={[6.6, 1.38, 0.08]} />
              </mesh>
              <mesh position={[aWingCorridor.x, 3.38, aWingCorridor.z + aWingCorridor.d / 2 + 0.04]} castShadow material={materials.facadeBand}>
                <boxGeometry args={[aWingCorridor.w + 0.4, 0.46, 0.32]} />
              </mesh>
            </>
          )}
          {!isIsolated && Array.from({ length: 13 }).map((_, i) => {
            const mx = aWingCorridor.x - aWingCorridor.w / 2 + i * (aWingCorridor.w / 12);
            if (mx > 30.3 && mx < 36.7) return null;
            return (
              <mesh key={`am-${i}`} position={[mx, 1.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.08]} geometry={aMullionGeo} material={materials.mullion} />
            );
          })}
          {!isIsolated && (
            <>
              <mesh position={[30.2, 1.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.08]} geometry={aMullionGeo} material={materials.mullion} />
              <mesh position={[36.8, 1.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.08]} geometry={aMullionGeo} material={materials.mullion} />
            </>
          )}
        </>
      ) : (
        <>
          <mesh position={[aWingCorridor.x, 0.85, aWingCorridor.z + aWingCorridor.d / 2]} receiveShadow material={materials.facadeBand}>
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
              <mesh position={[aWingCorridor.x, 3.38, aWingCorridor.z + aWingCorridor.d / 2 + 0.04]} material={materials.facadeBand}>
                <boxGeometry args={[aWingCorridor.w + 0.4, 0.46, 0.32]} />
              </mesh>
            </>
          )}
          {!isIsolated && Array.from({ length: 13 }).map((_, i) => {
            const mx = aWingCorridor.x - aWingCorridor.w / 2 + i * (aWingCorridor.w / 12);
            return (
              <mesh key={`am-${i}`} position={[mx, 1.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.08]} geometry={aMullionGeo} material={materials.mullion} />
            );
          })}
        </>
      )}

      {/* B-Wing Front Parapet, Top Coping, Ribbon Windows & Dense Mullions */}
      <mesh position={[bWing.x, 0.8, bWing.z + bWing.d / 2 + 0.08]} material={materials.facadeBand}>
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
          <mesh position={[bWing.x, 3.38, bWing.z + bWing.d / 2 + 0.1]} material={materials.facadeBand}>
            <boxGeometry args={[bWing.w + 0.4, 0.44, 0.3]} />
          </mesh>
          {Array.from({ length: 9 }).map((_, i) => {
            const mx = bWing.x - bWing.w / 2 + i * (bWing.w / 8);
            return (
              <mesh key={`bm-${i}`} position={[mx, 1.8, bWing.z + bWing.d / 2 + 0.14]} geometry={bMullionGeo} material={materials.mullion} />
            );
          })}
        </group>
      )}

      {/* Middle-Wing South Corridor Balustrade, Top Handrail & Sliding Windows */}
      <group position={[midCorrX, 0, midCorrZ]} rotation={[0, -midAngle, 0]}>
        <mesh position={[0, 0.8, midCorridor.d / 2]} material={materials.facadeBand}>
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
            <mesh position={[0, 3.38, midCorridor.d / 2 + 0.02]} material={materials.facadeBand}>
              <boxGeometry args={[midCorridor.uLen, 0.44, 0.28]} />
            </mesh>
          </>
        )}
      </group>

      {/* Mall-Style Floor Directory & QR Wayfinding Stands */}
      <group position={[0, SLAB_THICKNESS, 0]}>
        {floorKiosks.map((kiosk) => (
          <FloorKioskStand
            key={kiosk.id}
            floor={floor}
            rooms={rooms}
            building={building}
            kiosk={kiosk}
            isNearPlayer={nearKioskId === kiosk.id}
            onSelectKiosk={onSelectKiosk}
          />
        ))}
      </group>

      {/* Rooms & Clickable Entrances on this floor */}
      {rooms.map((room) => (
        <RoomEntrance
          key={room.id}
          room={room}
          materials={materials}
          isSelected={selectedLocationId === room.id}
          isRouteTarget={routeTargetIds.has(room.id)}
          isNearPlayer={nearPlayerRoomId === room.id}
          isIsolated={isIsolated}
          showLabel={showRoomLabels}
          onSelect={onSelectRoom}
        />
      ))}
    </group>
  );
}
