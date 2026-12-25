'use client';

import GLTFProp from '@/components/scene/GLTFProp';

const CURB_COLORS = ['#dc2626', '#facc15', '#2563eb', '#16a34a', '#ea580c', '#9333ea'];

const COCONUT_PALMS = [
  { x: -6, z: 41.0, h: 10.6, rot: 0.2 },
  { x: 8, z: 41.0, h: 10.8, rot: 2.6 },
  { x: 22, z: 41.0, h: 10.5, rot: 3.1 },
  { x: 42.2, z: 41.0, h: 11.0, rot: 1.9 },
  { x: 54.4, z: 40.8, h: 11.1, rot: 2.2 },
  { x: 54.4, z: 25.0, h: 10.4, rot: 1.1 },
];

const CAMPUS_TREES = [
  { x: -2.5, z: 40.8, h: 7.2, rot: 0.4 },
  { x: 4.5, z: 40.8, h: 6.8, rot: 1.7 },
  { x: 14.5, z: 40.8, h: 7.4, rot: 2.9 },
  { x: 24.5, z: 40.8, h: 7.0, rot: 0.9 },
  { x: 46.8, z: 40.8, h: 7.0, rot: 1.2 },
  { x: -46.2, z: 18.0, h: 7.6, rot: 0.6 },
  { x: -46.2, z: 2.0, h: 7.3, rot: 1.8 },
];

const FRONT_SHRUBS = [16.5, 23.0, 41.5, 46.0];

const BENCHES = [
  { x: 16.5, z: 22.8, rot: [0, 0, 0] },
  { x: 22.5, z: 22.8, rot: [0, 0, 0] },
  { x: 43.0, z: 22.8, rot: [0, 0, 0] },
  { x: -9.5, z: 19.2, rot: [0, 0, 0] },
];

const STREET_LAMPS = [
  { x: 10.5, z: 20.6, rot: [0, 0, 0] },
  { x: 28.4, z: 21.0, rot: [0, Math.PI / 2, 0] },
  { x: 28.4, z: 33.0, rot: [0, Math.PI / 2, 0] },
  { x: 38.6, z: 21.0, rot: [0, -Math.PI / 2, 0] },
  { x: 38.6, z: 33.0, rot: [0, -Math.PI / 2, 0] },
  { x: 48.0, z: 20.6, rot: [0, Math.PI, 0] },
];

export default function CampusLandscape({ materials }) {
  return (
    <group name="GroundAndLandscape">
      {/* Seamless wide surrounding earth horizon plane so sky & volumetric clouds appear cleanly above horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.11, 14]} receiveShadow>
        <circleGeometry args={[240, 48]} />
        <meshStandardMaterial color="#9aa79c" roughness={0.96} />
      </mesh>

      {/* Outer paved campus apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.09, 14]} receiveShadow material={materials.paverGround}>
        <planeGeometry args={[180, 140]} />
      </mesh>

      {/* Exterior Eastern Express / Sion Approach Avenue outside Main Gate */}
      <mesh position={[4, -0.07, 56]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[260, 14]} />
      </mesh>
      <mesh position={[33.5, -0.06, 130]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[12, 160]} />
      </mesh>
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={`ext-dash-${i}`} position={[-74 + i * 12, -0.055, 56]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.5, 0.24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      ))}

      {/* Subtle distant surrounding Mumbai context blocks outside compound (blends into atmospheric fog) */}
      {[
        [-88, 12, -46, 18, 24, 14],
        [-58, 15, -52, 22, 30, 14],
        [-18, 11, -54, 24, 22, 14],
        [34, 14, -52, 20, 28, 14],
        [86, 13, -38, 18, 26, 16],
        [92, 16, 12, 16, 32, 20],
        [-86, 10, 28, 16, 20, 22],
        [-72, 14, 92, 24, 28, 16],
        [-16, 12, 96, 26, 24, 16],
        [76, 15, 92, 22, 30, 16],
      ].map(([bx, bh, bz, bw, by, bd], idx) => (
        <mesh key={`ctx-bldg-${idx}`} position={[bx, by / 2 - 0.1, bz]} receiveShadow>
          <boxGeometry args={[bw, by, bd]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#cbd5e1' : '#bfd0dd'} roughness={0.92} />
        </mesh>
      ))}

      {/* North rear paved yard (strictly inside North, West & East compound walls) */}
      <mesh position={[4, -0.06, -2.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.paverGround}>
        <planeGeometry args={[107.4, 25.8]} />
      </mesh>

      <mesh position={[-28, -0.04, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.groundSoil}>
        <planeGeometry args={[42, 34]} />
      </mesh>

      <mesh position={[10, -0.03, 32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.lawnGreen}>
        <planeGeometry args={[38, 24]} />
      </mesh>
      <mesh position={[48.1, -0.03, 32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.lawnGreen}>
        <planeGeometry args={[19.0, 24]} />
      </mesh>

      {/* Main internal asphalt driveway (strictly inside East compound wall at x=58) */}
      <mesh position={[10.3, 0.01, 14.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[94.6, 11.2]} />
      </mesh>

      <mesh position={[33.5, 0.02, 34.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
        <planeGeometry args={[8.8, 30.0]} />
      </mesh>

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

      {/* Colorful striped low curb along front lawn */}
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
      <mesh position={[-2.5, 0.0, 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.paverGround}>
        <planeGeometry args={[16, 11]} />
      </mesh>

      {/* Ground-level Generator Enclosure */}
      <group name="GeneratorRoom" position={[-1.8, 0, -9.8]} rotation={[0, 0.54, 0]}>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow material={materials.louverGrille}>
          <boxGeometry args={[5.8, 3.2, 4.2]} />
        </mesh>
      </group>

      {/* Palms & Trees */}
      {COCONUT_PALMS.map((p, i) => (
        <GLTFProp
          key={`cpalm-${i}`}
          url="/models/coconut_tree.glb"
          position={[p.x, 0, p.z]}
          rotation={[0, p.rot, 0]}
          targetHeight={p.h}
          importance={i % 2 === 0 ? 'primary' : 'decorative'}
        />
      ))}

      {CAMPUS_TREES.map((t, i) => (
        <GLTFProp
          key={`ctree-${i}`}
          url="/models/tree.glb"
          position={[t.x, 0, t.z]}
          rotation={[0, t.rot, 0]}
          targetHeight={t.h}
          importance={i % 2 === 0 ? 'primary' : 'decorative'}
        />
      ))}

      {/* Planter Curbs & Potted Plants */}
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
          importance="decorative"
        />
      ))}

      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[29.2, 0, 10.2]} targetHeight={1.9} />
      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[37.8, 0, 10.2]} targetHeight={1.9} />

      {BENCHES.map((b, i) => (
        <GLTFProp
          key={`bench-${i}`}
          url="/models/props/painted_wooden_bench/painted_wooden_bench_1k.gltf"
          position={[b.x, 0, b.z]}
          rotation={b.rot}
          scale={1.15}
        />
      ))}

      {STREET_LAMPS.map((l, i) => (
        <GLTFProp
          key={`lamp-${i}`}
          url="/models/props/street_lamp_01/street_lamp_01_1k.gltf"
          position={[l.x, 0, l.z]}
          rotation={l.rot}
          scale={0.95}
          importance={i % 2 === 0 ? 'primary' : 'decorative'}
        />
      ))}
    </group>
  );
}
