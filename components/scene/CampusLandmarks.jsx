'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import QuasarCourtyardStage from '@/components/scene/QuasarCourtyardStage';

function makeCanvasTex(w, h, draw) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Real VPPCOE&VA campus landmarks from user-supplied photos:
 * 1. Main Entrance Blue Arch Gate with open bronze double gates (Image 1)
 * 2. Cricket / Football Synthetic Turf Arena with steel poles & netting (Images 2, 3, 6)
 * 3. White Marble Saraswati Temple Gazebo with dome & steps (Image 4)
 * 4. Visual Arts Colorful Mural Wall & Entrance Ramp (Image 5)
 */
export default function CampusLandmarks({ materials }) {
  const { gateSignTex, muralTex, turfTex } = useMemo(() => {
    const gTex = makeCanvasTex(1024, 256, (ctx) => {
      ctx.fillStyle = '#28568f';
      ctx.fillRect(0, 0, 1024, 256);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 1008, 240);

      // College emblem circle on left
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(88, 92, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VPP', 88, 98);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 36px system-ui, sans-serif';
      ctx.fillText('VASANTDADA PATIL EDUCATIONAL COMPLEX', 566, 54, 830);
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillText("PADMABHUSHAN VASANTDADA PATIL PRATISHTHAN'S", 566, 94, 830);
      ctx.font = '700 25px system-ui, sans-serif';
      ctx.fillText('COLLEGE OF ENGINEERING & VISUAL ARTS', 566, 128, 830);
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.fillStyle = '#dbeafe';
      ctx.fillText('Manohar Phalke Polytechnic  ·  Institute of Management Studies', 566, 162, 830);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.fillText('पद्मभूषण वसंतदादा पाटील प्रतिष्ठानचे अभियांत्रिकी महाविद्यालय', 566, 210, 830);
    });

    const mTex = makeCanvasTex(512, 256, (ctx) => {
      // Yellow top band
      ctx.fillStyle = '#d9ca62';
      ctx.fillRect(0, 0, 512, 46);
      ctx.fillStyle = '#1e293b';
      ctx.font = '800 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VISUAL   ARTS', 256, 33);

      // Colorful mural art background (Image 5)
      const grad = ctx.createLinearGradient(0, 46, 512, 256);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(0.45, '#1d4ed8');
      grad.addColorStop(0.75, '#ea580c');
      grad.addColorStop(1, '#7c2d12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 46, 512, 210);

      // Stylized cultural motif shapes
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(110, 150, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(210, 110, 72, 92);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(360, 96, 86, 62);
    });

    const tTex = makeCanvasTex(512, 256, (ctx) => {
      ctx.fillStyle = '#388e2b';
      ctx.fillRect(0, 0, 512, 256);
      // Striped mowed turf bands
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(i * 64, 0, 64, 256);
      }
      // White boundary markings
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, 476, 220);
      // Center line & cricket pitch strip
      ctx.fillStyle = '#6da64a';
      ctx.fillRect(200, 108, 112, 40);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.strokeRect(200, 108, 112, 40);
    });

    return { gateSignTex: gTex, muralTex: mTex, turfTex: tTex };
  }, []);

  return (
    <group name="CampusLandmarks">
      {/* 1. MAIN ENTRANCE ARCH & ORNAMENTAL DOUBLE BRONZE GATE (Image 1) */}
      <group name="MainGateArch" position={[33.5, 0, 44.5]}>
        {/* Left & Right stone-clad concrete pillars with granite plinths & caps */}
        {[-5.5, 5.5].map((px, idx) => (
          <group key={`gp-${idx}`} position={[px, 0, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={materials.graniteStage}>
              <boxGeometry args={[1.55, 0.5, 1.55]} />
            </mesh>
            <mesh position={[0, 3.9, 0]} castShadow receiveShadow material={materials.gatePillarStone}>
              <boxGeometry args={[1.35, 7.2, 1.35]} />
            </mesh>
            <mesh position={[0, 7.62, 0]} castShadow material={materials.facadeBand}>
              <boxGeometry args={[1.55, 0.28, 1.55]} />
            </mesh>
          </group>
        ))}
        {/* Decorative pillar brackets */}
        <mesh position={[-4.5, 5.9, 0]} material={materials.parapet}>
          <boxGeometry args={[1.2, 0.9, 0.9]} />
        </mesh>
        <mesh position={[4.5, 5.9, 0]} material={materials.parapet}>
          <boxGeometry args={[1.2, 0.9, 0.9]} />
        </mesh>
        {/* Metallic arch trim + Iconic Blue Overhead Educational Complex Signboard */}
        <mesh position={[0, 7.45, 0]} castShadow material={materials.liftFrame}>
          <boxGeometry args={[13.0, 2.92, 0.44]} />
        </mesh>
        <mesh position={[0, 7.45, 0]} castShadow>
          <boxGeometry args={[12.76, 2.72, 0.52]} />
          <meshStandardMaterial map={gateSignTex} roughness={0.36} metalness={0.14} />
        </mesh>
        {/* Swung-open Left Ornamental Bronze & Iron Double Gate */}
        <group position={[-4.8, 0, 0.4]} rotation={[0, 0.95, 0]}>
          <mesh position={[2.0, 1.85, 0]} castShadow receiveShadow material={materials.gateBronzeLeaf}>
            <boxGeometry args={[3.9, 3.4, 0.14]} />
          </mesh>
        </group>
        {/* Swung-open Right Ornamental Bronze & Iron Double Gate */}
        <group position={[4.8, 0, 0.4]} rotation={[0, -0.95, 0]}>
          <mesh position={[-2.0, 1.85, 0]} castShadow receiveShadow material={materials.gateBronzeLeaf}>
            <boxGeometry args={[3.9, 3.4, 0.14]} />
          </mesh>
        </group>
        {/* Approach road extends cleanly outside gate */}
        <mesh position={[0, 0.01, 4.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.asphalt}>
          <planeGeometry args={[9.0, 9.0]} />
        </mesh>
      </group>

      {/* 1B. FULL COLLEGE COMPOUND BOUNDARY WALL (enclosing entire campus plot around Gate Arch) */}
      <group name="CampusBoundaryWall">
        {/* South front wall — West of Main Gate Arch (x: -49.65 to 27.35, z=44.5) */}
        <mesh position={[-11.15, 1.15, 44.5]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[77.0, 2.3, 0.42]} />
        </mesh>
        <mesh position={[-11.15, 2.36, 44.5]} material={materials.parapet}>
          <boxGeometry args={[77.0, 0.14, 0.54]} />
        </mesh>
        {/* Colorful painted accent band on front compound wall (offset clear of wall & pilasters) */}
        <mesh position={[-11.15, 1.4, 44.25]}>
          <boxGeometry args={[76.6, 0.7, 0.04]} />
          <meshStandardMaterial color="#0284c7" roughness={0.75} />
        </mesh>

        {/* South front wall — East of Main Gate Arch (x: 39.65 to 57.65, z=44.5) */}
        <mesh position={[48.65, 1.15, 44.5]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[18.0, 2.3, 0.42]} />
        </mesh>
        <mesh position={[48.65, 2.36, 44.5]} material={materials.parapet}>
          <boxGeometry args={[18.0, 0.14, 0.54]} />
        </mesh>
        <mesh position={[48.65, 1.4, 44.25]}>
          <boxGeometry args={[17.6, 0.7, 0.04]} />
          <meshStandardMaterial color="#0284c7" roughness={0.75} />
        </mesh>

        {/* West boundary wall (x = -50.0, z: -15.65 to 44.15) */}
        <mesh position={[-50.0, 1.15, 14.25]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[0.42, 2.3, 59.8]} />
        </mesh>
        <mesh position={[-50.0, 2.36, 14.25]} material={materials.parapet}>
          <boxGeometry args={[0.54, 0.14, 59.8]} />
        </mesh>

        {/* East boundary wall (x = 58.0, z: -15.65 to 44.15) */}
        <mesh position={[58.0, 1.15, 14.25]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[0.42, 2.3, 59.8]} />
        </mesh>
        <mesh position={[58.0, 2.36, 14.25]} material={materials.parapet}>
          <boxGeometry args={[0.54, 0.14, 59.8]} />
        </mesh>

        {/* North rear boundary wall (z = -16.0, x: -49.65 to 57.65) */}
        <mesh position={[4.0, 1.15, -16.0]} castShadow receiveShadow material={materials.facadeCream}>
          <boxGeometry args={[107.3, 2.3, 0.42]} />
        </mesh>
        <mesh position={[4.0, 2.36, -16.0]} material={materials.parapet}>
          <boxGeometry args={[107.3, 0.14, 0.54]} />
        </mesh>

        {/* Corner & intermediate concrete structural pilasters (eliminates corner wall z-fighting) */}
        {[-50, -36, -24, -12, 0, 12, 24, 42, 54, 58].map((px, i) => (
          <mesh key={`sp-${i}`} position={[px, 1.26, 44.5]} castShadow receiveShadow material={materials.mullion}>
            <boxGeometry args={[0.74, 2.52, 0.74]} />
          </mesh>
        ))}
        {[-50, 58].map((px, i) => (
          <mesh key={`np-${i}`} position={[px, 1.26, -16.0]} castShadow receiveShadow material={materials.mullion}>
            <boxGeometry args={[0.74, 2.52, 0.74]} />
          </mesh>
        ))}
        {[-12, 0, 12, 24, 36].map((pz, i) => (
          <group key={`ep-${i}`}>
            <mesh position={[-50.0, 1.26, pz]} castShadow receiveShadow material={materials.mullion}>
              <boxGeometry args={[0.74, 2.52, 0.74]} />
            </mesh>
            <mesh position={[58.0, 1.26, pz]} castShadow receiveShadow material={materials.mullion}>
              <boxGeometry args={[0.74, 2.52, 0.74]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2. CRICKET / FOOTBALL SYNTHETIC TURF ARENA (Images 2, 3, 6) */}
      <group name="SportsTurfArena" position={[-28, 0, 33]}>
        {/* Concrete border curb */}
        <mesh position={[0, 0.22, 0]} receiveShadow castShadow material={materials.roofConcrete}>
          <boxGeometry args={[28.8, 0.44, 17.6]} />
        </mesh>
        {/* Bright green synthetic turf playing surface */}
        <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 16.8]} />
          <meshStandardMaterial map={turfTex} roughness={0.85} metalness={0.02} />
        </mesh>
        {/* Steel ladder support poles around perimeter */}
        {[
          [-13.8, -8.2], [-4.6, -8.2], [4.6, -8.2], [13.8, -8.2],
          [-13.8, 8.2], [-4.6, 8.2], [4.6, 8.2], [13.8, 8.2],
        ].map(([px, pz], i) => (
          <group key={`tp-${i}`} position={[px, 0, pz]}>
            <mesh position={[0, 4.6, 0]} castShadow material={materials.steelStair}>
              <boxGeometry args={[0.28, 9.2, 0.28]} />
            </mesh>
            {/* Floodlight lamp fixture on top */}
            <mesh position={[0, 9.3, 0]}>
              <boxGeometry args={[0.7, 0.3, 0.45]} />
              <meshStandardMaterial color="#f8fafc" emissive="#fef08a" emissiveIntensity={0.8} />
            </mesh>
          </group>
        ))}
        {/* Translucent perimeter safety netting (trimmed clear of corner poles) */}
        <mesh position={[0, 4.8, -8.2]}>
          <boxGeometry args={[27.3, 8.6, 0.08]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.28} roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.8, 8.2]}>
          <boxGeometry args={[27.3, 8.6, 0.08]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.28} roughness={0.9} />
        </mesh>
        <mesh position={[-13.8, 4.8, 0]}>
          <boxGeometry args={[0.08, 8.6, 16.1]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.28} roughness={0.9} />
        </mesh>
        <mesh position={[13.8, 4.8, 0]}>
          <boxGeometry args={[0.08, 8.6, 16.1]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.28} roughness={0.9} />
        </mesh>
        {/* Goalpost / cricket cage net at east end */}
        <mesh position={[12.8, 1.5, 0]}>
          <boxGeometry args={[1.6, 2.2, 3.8]} />
          <meshStandardMaterial color="#0f766e" wireframe />
        </mesh>
      </group>

      {/* 4. VISUAL ARTS MURAL WALL & ENTRANCE RAMP (mounted cleanly outside B-Wing west gable at x=-40.74) */}
      <group name="VisualArtsMural" position={[-40.78, 0, 13.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 2.15, 0.01]} castShadow receiveShadow material={materials.mullion}>
          <boxGeometry args={[9.16, 4.24, 0.04]} />
        </mesh>
        <mesh position={[0, 2.15, 0.04]}>
          <planeGeometry args={[9.0, 4.08]} />
          <meshStandardMaterial map={muralTex} roughness={0.78} />
        </mesh>
        {/* Concrete entrance ramp landing + handrail with vertical posts */}
        <mesh position={[0, 0.14, 0.9]} receiveShadow castShadow material={materials.slab}>
          <boxGeometry args={[7.2, 0.28, 1.6]} />
        </mesh>
        <mesh position={[0, 1.02, 1.6]} material={materials.steelStair}>
          <boxGeometry args={[7.0, 0.07, 0.07]} />
        </mesh>
        {[-3.3, 0, 3.3].map((hx, idx) => (
          <mesh key={`vpost-${idx}`} position={[hx, 0.62, 1.6]} material={materials.steelStair}>
            <cylinderGeometry args={[0.04, 0.04, 0.84, 8]} />
          </mesh>
        ))}
      </group>
      {/* 5. COURTYARD QUASAR STAGE PLATFORM & HANGING LANTERNS */}
      <QuasarCourtyardStage materials={materials} />
    </group>
  );
}
