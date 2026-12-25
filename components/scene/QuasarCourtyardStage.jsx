'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import GLTFProp from '@/components/scene/GLTFProp';
import { useGameSelector } from '@/features/campus/systems/GameStore';

// Compact 3D block-letter segments on a [0..1] x [0..1] unit grid for "QUASAR"
const LETTER_SEGMENTS = {
  Q: [
    [0.5, 0.9, 0.86, 0.18],
    [0.5, 0.1, 0.86, 0.18],
    [0.12, 0.5, 0.18, 0.96],
    [0.88, 0.5, 0.18, 0.96],
    [0.74, 0.16, 0.26, 0.22],
  ],
  U: [
    [0.14, 0.52, 0.2, 0.96],
    [0.86, 0.52, 0.2, 0.96],
    [0.5, 0.1, 0.9, 0.2],
  ],
  A: [
    [0.5, 0.9, 0.86, 0.2],
    [0.5, 0.48, 0.78, 0.18],
    [0.14, 0.5, 0.2, 0.98],
    [0.86, 0.5, 0.2, 0.98],
  ],
  S: [
    [0.5, 0.9, 0.88, 0.18],
    [0.5, 0.5, 0.88, 0.18],
    [0.5, 0.1, 0.88, 0.18],
    [0.14, 0.7, 0.2, 0.56],
    [0.86, 0.3, 0.2, 0.56],
  ],
  R: [
    [0.14, 0.5, 0.2, 0.98],
    [0.5, 0.9, 0.86, 0.18],
    [0.5, 0.52, 0.84, 0.18],
    [0.86, 0.7, 0.2, 0.52],
    [0.78, 0.26, 0.22, 0.5],
  ],
};

function BlockLetter3D({ char, position, materials }) {
  const segs = LETTER_SEGMENTS[char] || [];
  const w = 0.56;
  const h = 0.72;
  return (
    <group position={position}>
      {segs.map(([nx, ny, nw, nh], idx) => (
        <group key={idx} position={[(nx - 0.5) * w, ny * h, 0]}>
          <mesh material={materials.quasarLetterBody}>
            <boxGeometry args={[nw * w, nh * h, 0.14]} />
          </mesh>
          <mesh position={[0, 0, 0.075]} material={materials.quasarLetterFace}>
            <planeGeometry args={[nw * w * 0.82, nh * h * 0.84]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Courtyard raised granite podium & QUASAR stage situated in the central gap
 * between the angled Middle Wing and A-Wing (matching campus photos).
 */
export default function QuasarCourtyardStage({ materials }) {
  const atmosphere = useGameSelector((s) => s.settings.atmosphere);
  const reducedMotion = useGameSelector((s) => s.settings.reducedMotion);
  const auraMeshRef = useRef(null);

  // Lightweight custom GLSL cosmic aura shader around the Quasar stage backdrop
  const auraShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0.75 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uIntensity;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float wave = 0.5 + 0.5 * sin(p.x * 3.5 + uTime * 0.9) * cos(p.y * 2.5 - uTime * 0.7);
            float edge = smoothstep(1.0, 0.65, max(abs(p.x), abs(p.y)));
            float halo = (1.0 - edge) * (0.45 + 0.55 * wave);
            vec3 col = mix(vec3(0.45, 0.18, 0.85), vec3(0.18, 0.75, 0.98), wave);
            gl_FragColor = vec4(col, halo * uIntensity * 0.7);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      auraShaderMat.dispose();
    };
  }, [auraShaderMat]);

  useFrame((state) => {
    const mat = auraMeshRef.current?.material;
    if (!mat?.uniforms) return;
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
    mat.uniforms.uIntensity.value =
      atmosphere === 'night' ? 1.15 : atmosphere === 'evening' ? 0.95 : 0.55;
  });

  const stageY = 0.72;

  return (
    <group name="QuasarCourtyardStage" position={[3.8, 0, 7.6]}>
      {/* Raised Granite Stage Platform (y: 0..0.72m, cleanly fits gap x=[-0.4..8.0], z=[5.4..8.0]) */}
      <mesh position={[0, stageY / 2, -0.9]} castShadow receiveShadow material={materials.graniteStage}>
        <boxGeometry args={[8.4, stageY, 2.6]} />
      </mesh>

      {/* 4 Wide Stepped Granite Steps ascending from courtyard */}
      {[0, 1, 2, 3].map((step) => {
        const h = ((4 - step) / 4) * stageY;
        return (
          <mesh
            key={`qstep-${step}`}
            position={[0, h / 2, 0.65 + step * 0.5]}
            castShadow
            receiveShadow
            material={materials.graniteStage}
          >
            <boxGeometry args={[8.4, h, 0.52]} />
          </mesh>
        );
      })}

      {/* Center Stainless Steel Step Handrail matching photo */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.88, 1.5]} rotation={[0.34, 0, 0]} castShadow material={materials.turnstileSteel}>
          <boxGeometry args={[0.06, 0.06, 2.35]} />
        </mesh>
        <mesh position={[0, 0.5, 2.4]} material={materials.turnstileSteel}>
          <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
        </mesh>
        <mesh position={[0, 1.05, 0.65]} material={materials.turnstileSteel}>
          <cylinderGeometry args={[0.03, 0.03, 0.78, 8]} />
        </mesh>
      </group>

      {/* Cosmic QUASAR · HACK THE SPACE Backdrop Banner & Custom GLSL Nebula Aura */}
      <group position={[0, stageY, -1.45]}>
        <mesh position={[0, 1.25, -0.05]} castShadow material={materials.liftFrame}>
          <boxGeometry args={[5.16, 2.56, 0.1]} />
        </mesh>
        <mesh position={[0, 1.25, 0.01]} material={materials.quasarBackdrop}>
          <planeGeometry args={[5.0, 2.42]} />
        </mesh>
        <mesh ref={auraMeshRef} position={[0, 1.25, -0.02]} material={auraShaderMat}>
          <planeGeometry args={[5.65, 2.95]} />
        </mesh>
      </group>

      {/* 3D Backlit "Q U A S A R" Block Marquee Letters */}
      <group position={[0, stageY + 0.02, -0.45]}>
        {['Q', 'U', 'A', 'S', 'A', 'R'].map((ch, idx) => (
          <BlockLetter3D
            key={`${ch}-${idx}`}
            char={ch}
            position={[(idx - 2.5) * 0.74, 0, 0]}
            materials={materials}
          />
        ))}
      </group>

      {/* Flanking Potted Plants on Stage & Steps */}
      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[-3.3, stageY, -0.35]} targetHeight={1.25} importance="decorative" />
      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[3.3, stageY, -0.35]} targetHeight={1.25} importance="decorative" />
      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[-2.9, 0.18, 2.15]} targetHeight={1.15} importance="decorative" />
      <GLTFProp url="/models/props/potted_plant_02/potted_plant_02_1k.gltf" position={[2.9, 0.18, 2.15]} targetHeight={1.15} importance="decorative" />
    </group>
  );
}
