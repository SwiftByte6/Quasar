'use client';

import GLTFProp from '@/components/scene/GLTFProp';

const CURB_COLORS = ['#dc2626', '#facc15', '#2563eb', '#16a34a', '#ea580c', '#9333ea'];

// Main Gate Road occupies x = [29.0 .. 38.0], z = [11.0 .. 52.0].
// ALL coconut palms & trees below are strictly placed OUTSIDE the road & driveway!
const COCONUT_PALMS = [
  { x: -6,   z: 41.6, h: 10.6, rot: 0.2 },
  { x: 1,    z: 41.8, h: 11.4, rot: 1.4 },
  { x: 8,    z: 41.6, h: 10.2, rot: 2.6 },
  { x: 15,   z: 41.8, h: 11.2, rot: 0.8 },
  { x: 22,   z: 41.6, h: 10.5, rot: 3.1 },
  { x: 42.2, z: 41.6, h: 11.0, rot: 1.9 },
  { x: 49.2, z: 41.8, h: 10.4, rot: 0.5 },
  { x: 55.2, z: 41.5, h: 11.1, rot: 2.2 },
  { x: 55.2, z: 31.5, h: 10.6, rot: 1.1 },
  { x: 55.2, z: 23.0, h: 10.2, rot: 2.8 },
];

const CAMPUS_TREES = [
  { x: -2.5,  z: 41.3, h: 7.2, rot: 0.4 },
  { x: 4.5,   z: 41.3, h: 6.8, rot: 1.7 },
  { x: 11.5,  z: 41.3, h: 7.4, rot: 2.9 },
  { x: 18.5,  z: 41.3, h: 6.9, rot: 0.9 },
  { x: 25.5,  z: 41.3, h: 7.1, rot: 2.1 },
  { x: 45.8,  z: 41.3, h: 7.0, rot: 1.2 },
  { x: 52.4,  z: 41.3, h: 7.3, rot: 2.5 },
  { x: -47.2, z: 18.0, h: 7.6, rot: 0.6 },
  { x: -47.2, z: 6.0,  h: 7.2, rot: 1.8 },
  { x: -47.2, z: -6.0, h: 7.5, rot: 2.4 },
];

// Realistic CC0 GLTF Shrubs along A-Wing front facade (flanking entrance porch, off the road)
const FRONT_SHRUBS = [15.0, 18.2, 21.4, 24.6, 40.4, 43.6, 46.8];

// CC0 GLTF Outdoor Campus Benches along front lawn edge
const BENCHES = [
  { x: 16.5, z: 22.8, rot: [0, 0, 0] },
  { x: 22.5, z: 22.8, rot: [0, 0, 0] },
  { x: 43.0, z: 22.8, rot: [0, 0, 0] },
  { x: -3.0, z: 10.5, rot: [0, Math.PI / 2, 0] },
];

// CC0 GLTF Street Lamps cleanly placed on roadside curbs
const STREET_LAMPS = [
  { x: 10.5, z: 20.6, rot: [0, 0, 0] },
  { x: 28.4, z: 21.0, rot: [0, Math.PI / 2, 0] },
  { x: 28.4, z: 33.0, rot: [0, Math.PI / 2, 0] },
  { x: 38.6, z: 21.0, rot: [0, -Math.PI / 2, 0] },
  { x: 38.6, z: 33.0, rot: [0, -Math.PI / 2, 0] },
  { x: 48.0, z: 20.6, rot: [0, Math.PI, 0] },
];

// User-provided GLB vehicles parked cleanly in driveway bays (west of Gate Road)
const PARKED_CARS = [
  { x: 12.2, z: 15.6, rot: [0, Math.PI / 2 + 0.04, 0] },
  { x: 17.4, z: 15.6, rot: [0, Math.PI / 2 - 0.02, 0] },
  { x: 22.6, z: 15.6, rot: [0, Math.PI / 2 + 0.01, 0] },
  { x: -18.5, z: 17.2, rot: [0, Math.PI / 2 - 0.25, 0] },
];

export default function CampusLandscape({ materials }) {
  return (
    <group name="GroundAndLandscape">
      {/* Surrounding campus outer earth / sidewalk base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.09, 14]} receiveShadow>
        <planeGeometry args={[240, 200]} />
        <meshStandardMaterial color="#b8c1c8" roughness={0.95} />
      </mesh>

      {/* Rear & side campus paved perimeter ground */}
      <mesh position={[4, -0.06, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[108, 28]} />
        <meshStandardMaterial color="#9aa4ad" roughness={0.92} />
      </mesh>

      {/* Textured Red-Brown Laterite Soil Court on West side near Turf (PHOTO-1) */}
      <mesh position={[-28, -0.04, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.groundSoil}>
        <planeGeometry args={[42, 34]} />
      </mesh>

      {/* Textured Lush Green Campus Lawn (West of Gate Road + East of Gate Road) */}
      <mesh position={[10, -0.03, 32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.lawnGreen}>
        <planeGeometry args={[38, 24]} />
      </mesh>
      <mesh position={[48, -0.03, 32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.lawnGreen}>
        <planeGeometry args={[19.6, 24]} />
      </mesh>

      {/* Proper Textured Asphalt Campus Driveway */}
      <mesh position={[12, 0.01, 14.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[98, 11.2]} />
      </mesh>

      {/* Proper Textured Asphalt Main Gate Entry Road (x=33.5, cleanly above lawn) */}
      <mesh position={[33.5, 0.02, 34.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[8.8, 30.0]} />
      </mesh>

      {/* Road edge concrete curbs & crisp white lane markings */}
      <mesh position={[28.9, 0.09, 32.5]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[0.45, 0.18, 24.4]} />
      </mesh>
      <mesh position={[38.1, 0.09, 32.5]} receiveShadow castShadow material={materials.slab}>
        <boxGeometry args={[0.45, 0.18, 24.4]} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={`dash-${i}`} position={[33.5, 0.03, 21.5 + i * 3.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.18, 1.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`zeb-${i}`} position={[30.5 + i * 1.2, 0.03, 11.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.55, 2.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* Iconic colorful striped low curb along front lawn — SPLIT cleanly around Gate Road */}
      <group position={[-8, 0.25, 20.2]}>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={`cl-${i}`} position={[i * 2.0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.95, 0.5, 0.42]} />
            <meshStandardMaterial color={CURB_COLORS[i % CURB_COLORS.length]} roughness={0.75} />
          </mesh>
        ))}
      </group>
      <group position={[39.6, 0.25, 20.2]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={`cr-${i}`} position={[i * 2.0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.95, 0.5, 0.42]} />
            <meshStandardMaterial color={CURB_COLORS[(i + 2) % CURB_COLORS.length]} roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Open-to-Sky courtyard paving */}
      <mesh position={[-2.5, 0.0, 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 11]} />
        <meshStandardMaterial color="#b8c0c8" roughness={0.88} />
      </mesh>

      {/* Ground-level Pump Room (PDF-P7) */}
      <group name="PumpRoom" position={[3.0, 0, 17.5]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[3.8, 3.0, 3.2]} />
        </mesh>
        <mesh position={[0, 3.1, 0]} material={materials.roofConcrete}>
          <boxGeometry args={[4.1, 0.22, 3.5]} />
        </mesh>
      </group>

      {/* Ground-level Generator Enclosure (PDF-P7) */}
      <group name="GeneratorRoom" position={[-1.8, 0, -9.8]} rotation={[0, 0.54, 0]}>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow material={materials.louverGrille}>
          <boxGeometry args={[5.8, 3.2, 4.2]} />
        </mesh>
      </group>

      {/* High-detail GLB Coconut Palm Trees along lawn perimeter + Clay Planter Pots */}
      {COCONUT_PALMS.map((p, i) => (
        <group key={`cpalm-${i}`}>
          <GLTFProp
            url="/models/coconut_tree.glb"
            position={[p.x, 0, p.z]}
            rotation={[0, p.rot, 0]}
            targetHeight={p.h}
          />
          <GLTFProp
            url="/models/props/planter_pot_clay/planter_pot_clay_1k.gltf"
            position={[p.x + 0.8, 0, p.z - 0.5]}
            scale={1.35}
          />
        </group>
      ))}

      {/* High-detail GLB Campus Trees alternating along lawn & perimeter */}
      {CAMPUS_TREES.map((t, i) => (
        <GLTFProp
          key={`ctree-${i}`}
          url="/models/tree.glb"
          position={[t.x, 0, t.z]}
          rotation={[0, t.rot, 0]}
          targetHeight={t.h}
        />
      ))}

      {/* Raised Concrete Planter Curb + Potted Campus Plants along A-Wing front facade */}
      <mesh position={[20.5, 0.2, 9.6]} castShadow receiveShadow material={materials.facadeBand}>
        <boxGeometry args={[15.5, 0.4, 1.3]} />
      </mesh>
      <mesh position={[43.6, 0.2, 9.6]} castShadow receiveShadow material={materials.facadeBand}>
        <boxGeometry args={[9.2, 0.4, 1.3]} />
      </mesh>
      {FRONT_SHRUBS.map((sx, i) => (
        <GLTFProp
          key={`fplant-${i}`}
          url="/models/props/potted_plant_02/potted_plant_02_1k.gltf"
          position={[sx, 0.4, 9.6]}
          rotation={[0, i * 1.1, 0]}
          targetHeight={1.65}
        />
      ))}

      {/* Real CC0 GLTF Potted Plants flanking Main Entrance Porch */}
      <GLTFProp
        url="/models/props/potted_plant_02/potted_plant_02_1k.gltf"
        position={[29.2, 0, 10.2]}
        targetHeight={1.9}
      />
      <GLTFProp
        url="/models/props/potted_plant_02/potted_plant_02_1k.gltf"
        position={[37.8, 0, 10.2]}
        targetHeight={1.9}
      />

      {/* Real CC0 GLTF Outdoor Campus Benches */}
      {BENCHES.map((b, i) => (
        <GLTFProp
          key={`bench-${i}`}
          url="/models/props/painted_wooden_bench/painted_wooden_bench_1k.gltf"
          position={[b.x, 0, b.z]}
          rotation={b.rot}
          scale={1.15}
        />
      ))}

      {/* Real CC0 GLTF Street Lamps cleanly on roadside curbs */}
      {STREET_LAMPS.map((l, i) => (
        <GLTFProp
          key={`lamp-${i}`}
          url="/models/props/street_lamp_01/street_lamp_01_1k.gltf"
          position={[l.x, 0, l.z]}
          rotation={l.rot}
          scale={0.95}
        />
      ))}

      {/* User-provided GLB Parked Vehicles in driveway bays */}
      {PARKED_CARS.map((c, idx) => (
        <GLTFProp
          key={`glbcar-${idx}`}
          url="/models/cyberpunk_car.glb"
          position={[c.x, 0, c.z]}
          rotation={c.rot}
          targetLength={4.4}
        />
      ))}
    </group>
  );
}
