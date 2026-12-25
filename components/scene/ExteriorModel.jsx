'use client';

import { FLOOR_HEIGHT } from '@/features/campus/utils/coordinates';
import Staircase3D from '@/components/scene/Staircase3D';

export default function ExteriorModel({ building, materials, showRoof, exploded }) {
  const { footprint, verticalConnectors } = building;
  const { bWing, midOrigin, midAngle, midNorth, midSouthOrigin, midSouth, aWingRooms, aWingCorridor, coreHub } = footprint;
  const totalH = building.floorCount * FLOOR_HEIGHT;
  const roofY = exploded ? building.floorCount * 7.0 - 3.4 : totalH;

  const midSlabX = midOrigin[0] + (midNorth.uLen / 2) * Math.cos(midAngle) - (midNorth.vCenter + 1.0) * Math.sin(midAngle);
  const midSlabZ = midOrigin[1] + (midNorth.uLen / 2) * Math.sin(midAngle) + (midNorth.vCenter + 1.0) * Math.cos(midAngle);

  const midSouthX = midSouthOrigin[0] + (midSouth.uLen / 2) * Math.cos(midAngle) - midSouth.vCenter * Math.sin(midAngle);
  const midSouthZ = midSouthOrigin[1] + (midSouth.uLen / 2) * Math.sin(midAngle) + midSouth.vCenter * Math.cos(midAngle);

  return (
    <group name="ExteriorShell">
      {/* Verified Vertical Cores (Real 3D multi-flight staircases + 2 glass/steel lifts) */}
      <group name="VerticalCores">
        {verticalConnectors.map((vc) => {
          if (vc.type === 'stair') {
            return (
              <Staircase3D
                key={vc.id}
                connector={vc}
                floorCount={building.floorCount}
                exploded={exploded}
                materials={materials}
              />
            );
          }

          const coreH = exploded ? 44.5 : totalH + 3.2;
          return (
            <group key={vc.id} name={`core-${vc.id}`} position={[vc.x, 0, vc.z]} rotation={[0, vc.rotY || 0, 0]}>
              <mesh position={[0, coreH / 2, 0]} castShadow receiveShadow material={materials.liftCore}>
                <boxGeometry args={[vc.w, coreH, vc.d]} />
              </mesh>
              {/* Dual Brushed-Steel Elevator Doors, Jamb Frames, Call Panel & Floor Display on every floor */}
              {Array.from({ length: 7 }).map((_, flIdx) => (
                <group key={`ld-${flIdx}`} position={[0, exploded ? flIdx * 7.0 : flIdx * FLOOR_HEIGHT, vc.d / 2 + 0.03]}>
                  {[-0.78, 0.78].map((lx, doorIdx) => (
                    <group key={`lift-bay-${doorIdx}`} position={[lx, 0, 0]}>
                      {/* Dark metallic jamb surround */}
                      <mesh position={[0, 1.44, 0]} material={materials.liftFrame}>
                        <boxGeometry args={[1.34, 2.34, 0.06]} />
                      </mesh>
                      {/* Left & Right brushed stainless-steel sliding door leaves */}
                      <mesh position={[-0.31, 1.4, 0.035]} material={materials.liftDoor}>
                        <boxGeometry args={[0.58, 2.2, 0.04]} />
                      </mesh>
                      <mesh position={[0.31, 1.4, 0.035]} material={materials.liftDoor}>
                        <boxGeometry args={[0.58, 2.2, 0.04]} />
                      </mesh>
                      {/* Illuminated floor indicator bar above each lift */}
                      <mesh position={[0, 2.7, 0.03]} material={materials.turnstileGlow}>
                        <boxGeometry args={[0.48, 0.14, 0.04]} />
                      </mesh>
                    </group>
                  ))}
                  {/* Center stainless call-button panel between the two lifts */}
                  <mesh position={[0, 1.32, 0.03]} material={materials.liftFrame}>
                    <boxGeometry args={[0.14, 0.34, 0.04]} />
                  </mesh>
                  <mesh position={[0, 1.34, 0.055]} material={materials.turnstileGlow}>
                    <boxGeometry args={[0.05, 0.1, 0.02]} />
                  </mesh>
                </group>
              ))}
            </group>
          );
        })}
      </group>

      {/* Main Entrance Blue Canopy Porch + Turnstile Security Lobby (Image 3 & PHOTO-1) */}
      <group name="MainEntranceLobby" position={[33.5, 0, aWingCorridor.z + aWingCorridor.d / 2 + 1.4]}>
        {/* Textured Granite/Kota Entrance Porch Plinth (flush at y=0.28 under turnstiles, clear of corridor) */}
        <mesh position={[0, 0.14, 0.2]} receiveShadow castShadow material={materials.groundLobbyTile}>
          <boxGeometry args={[9.2, 0.28, 3.2]} />
        </mesh>
        {/* Blue overhead canopy */}
        <mesh position={[0, 3.35, 0]} castShadow material={materials.blueCanopy}>
          <boxGeometry args={[9.0, 0.34, 3.4]} />
        </mesh>
        {/* Support columns */}
        <mesh position={[-3.9, 1.65, 1.3]} castShadow material={materials.steelStair}>
          <cylinderGeometry args={[0.14, 0.14, 3.3, 8]} />
        </mesh>
        <mesh position={[3.9, 1.65, 1.3]} castShadow material={materials.steelStair}>
          <cylinderGeometry args={[0.14, 0.14, 3.3, 8]} />
        </mesh>

        {/* 5 Stainless-Steel Flap-Barrier Turnstile Gates flanking the entrance path */}
        <group name="TurnstileGates" position={[0, 0.28, -0.7]}>
          {[-2.4, -1.2, 1.2, 2.4].map((tx, i) => (
            <group key={i} position={[tx, 0, 0]}>
              <mesh position={[0, 0.52, 0]} castShadow material={materials.turnstileSteel}>
                <boxGeometry args={[0.24, 1.04, 1.15]} />
              </mesh>
              <mesh position={[0, 0.65, 0.59]} material={materials.turnstileGlow}>
                <boxGeometry args={[0.16, 0.35, 0.04]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Iconic Deep Purple ESTD. 1990 Feature Wall neatly inside east porch bay (clear of glass) */}
        <mesh position={[3.6, 1.8, -0.25]} rotation={[0, -Math.PI / 2, 0]} material={materials.purpleCrest}>
          <planeGeometry args={[2.6, 2.4]} />
        </mesh>
      </group>

      {/* Dark Indigo Portal Alcove on A-Wing Courtyard West Wall (matching Image 3 right side) */}
      <group name="CourtyardPortalWall" position={[11.42, 0, 5.2]}>
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 3.4, 3.0]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.65} metalness={0.12} />
        </mesh>
        <mesh position={[-0.09, 1.3, 0]} material={materials.liftFrame}>
          <boxGeometry args={[0.04, 2.2, 1.5]} />
        </mesh>
      </group>

      {/* Iconic Red Signage Fascia on A-Wing front elevation (PHOTO-2) */}
      {showRoof && !exploded && (
        <group position={[aWingCorridor.x - 1.5, totalH - 4.4, aWingCorridor.z + aWingCorridor.d / 2 + 0.3]}>
          <mesh castShadow material={materials.redSignageBacking}>
            <boxGeometry args={[19.5, 1.18, 0.14]} />
          </mesh>
          <mesh position={[0, 0, 0.075]} material={materials.redSignage}>
            <planeGeometry args={[19.4, 1.14]} />
          </mesh>
        </group>
      )}

      {/* Roof Slab, Parapet Walls, Blue Corrugated Metal Shed & Water Tanks (Image 5) */}
      {showRoof && (
        <group name="RoofStructure" position={[0, roofY, 0]}>
          {/* A-Wing Roof */}
          <mesh position={[aWingRooms.x, 0.2, aWingRooms.z + 1.2]} castShadow receiveShadow material={materials.roofConcrete}>
            <boxGeometry args={[aWingRooms.w + 0.8, 0.4, aWingRooms.d + 3.4]} />
          </mesh>
          <mesh position={[aWingRooms.x, 0.8, aWingCorridor.z + aWingCorridor.d / 2 + 0.1]} castShadow material={materials.parapet}>
            <boxGeometry args={[aWingRooms.w + 0.8, 1.0, 0.35]} />
          </mesh>

          {/* B-Wing Roof */}
          <mesh position={[bWing.x, 0.196, bWing.z - 1.2]} castShadow receiveShadow material={materials.roofConcrete}>
            <boxGeometry args={[bWing.w + 0.8, 0.4, bWing.d + 3.4]} />
          </mesh>
          <mesh position={[bWing.x, 0.8, bWing.z + bWing.d / 2 + 0.1]} castShadow material={materials.parapet}>
            <boxGeometry args={[bWing.w + 0.8, 1.0, 0.35]} />
          </mesh>

          {/* Middle Wing North Roof */}
          <group position={[midSlabX, -0.008, midSlabZ]} rotation={[0, -midAngle, 0]}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow material={materials.roofConcrete}>
              <boxGeometry args={[midNorth.uLen + 1.4, 0.4, midNorth.d + 3.4]} />
            </mesh>
          </group>

          {/* Middle Wing South Roof */}
          <group position={[midSouthX, -0.012, midSouthZ]} rotation={[0, -midAngle, 0]}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow material={materials.roofConcrete}>
              <boxGeometry args={[midSouth.uLen + 1.0, 0.4, midSouth.d + 1.8]} />
            </mesh>
          </group>

          {/* Core Hub Roof (flush with A-Wing edge, slight epsilon offset prevents z-fighting) */}
          <mesh position={[coreHub.x, 0.196, coreHub.z + 1.1]} castShadow receiveShadow material={materials.roofConcrete}>
            <boxGeometry args={[coreHub.w + 0.8, 0.4, coreHub.d + 2.4]} />
          </mesh>

          {/* Blue corrugated metal rooftop shed (clear of lift-core & stair-a-main) */}
          <mesh position={[7.6, 1.65, 2.7]} castShadow material={materials.blueRoofShed}>
            <boxGeometry args={[5.2, 2.4, 4.2]} />
          </mesh>

          {/* Overhead concrete water tanks */}
          <mesh position={[3.2, 1.5, -3.5]} castShadow material={materials.parapet}>
            <cylinderGeometry args={[1.1, 1.1, 2.2, 12]} />
          </mesh>
          <mesh position={[5.8, 1.5, -3.5]} castShadow material={materials.parapet}>
            <cylinderGeometry args={[1.1, 1.1, 2.2, 12]} />
          </mesh>

          {/* Stairwell rooftop bulkheads covering the open vertical stair shafts */}
          {verticalConnectors
            .filter((vc) => vc.type === 'stair' && vc.id !== 'stair-a-east')
            .map((vc) => (
              <mesh
                key={`bh-${vc.id}`}
                position={[vc.x, 1.45, vc.z]}
                rotation={[0, vc.rotY || 0, 0]}
                castShadow
                material={materials.facadeBand}
              >
                <boxGeometry args={[vc.w + 0.3, 2.5, vc.d + 0.3]} />
              </mesh>
            ))}
        </group>
      )}
    </group>
  );
}
