'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Sky as ThreeVolumetricSky } from 'three/examples/jsm/objects/Sky.js';
import { getFloorY } from '@/features/campus/utils/coordinates';
import { useGameSelector } from '@/features/campus/systems/GameStore';
import {
  cinematicTelemetry,
  getCinematicState,
  useCinematicSelector,
} from '@/features/campus/cinematic/cinematicStore';

export const ATMOSPHERE_PRESETS = {
  daylight: {
    sky: '#8fc1ee',
    fog: '#cfe3f5',
    fogNear: 190,
    fogFar: 490,
    ambient: 0.3,
    hemiSky: '#e8f3ff',
    hemiGround: '#8c7e68',
    hemiIntensity: 0.58,
    sunPos: [82, 54, 68],
    sunColor: '#fff7e8',
    sunIntensity: 2.05,
    fillColor: '#bae6fd',
    fillIntensity: 0.36,
    envIntensity: 0.52,
    corridorIntensity: 0.45,
    windowGlow: 0.0,
    nightLights: 0.0,
    rayleigh: 1.65,
    mieCoefficient: 0.005,
    mieDirectionalG: 0.82,
    cloudCoverage: 0.46,
    cloudDensity: 0.52,
    cloudElevation: 0.52,
  },
  overcast: {
    sky: '#b5c1cd',
    fog: '#c4cdd6',
    fogNear: 130,
    fogFar: 360,
    ambient: 0.58,
    hemiSky: '#d9e3ec',
    hemiGround: '#757068',
    hemiIntensity: 0.82,
    sunPos: [38, 85, 42],
    sunColor: '#e9eff6',
    sunIntensity: 0.92,
    fillColor: '#cbd5e1',
    fillIntensity: 0.28,
    envIntensity: 0.48,
    corridorIntensity: 0.7,
    windowGlow: 0.08,
    nightLights: 0.15,
    rayleigh: 0.85,
    mieCoefficient: 0.025,
    mieDirectionalG: 0.58,
    cloudCoverage: 0.82,
    cloudDensity: 0.78,
    cloudElevation: 0.42,
  },
  evening: {
    sky: '#d9885c',
    fog: '#cf8b6a',
    fogNear: 135,
    fogFar: 390,
    ambient: 0.34,
    hemiSky: '#f7ac74',
    hemiGround: '#433842',
    hemiIntensity: 0.62,
    sunPos: [-115, 14, 56],
    sunColor: '#ffa95e',
    sunIntensity: 1.55,
    fillColor: '#c084fc',
    fillIntensity: 0.24,
    envIntensity: 0.44,
    corridorIntensity: 1.45,
    windowGlow: 0.36,
    nightLights: 0.52,
    rayleigh: 2.9,
    mieCoefficient: 0.012,
    mieDirectionalG: 0.88,
    cloudCoverage: 0.5,
    cloudDensity: 0.48,
    cloudElevation: 0.55,
  },
  night: {
    sky: '#091224',
    fog: '#0b1528',
    fogNear: 110,
    fogFar: 340,
    ambient: 0.24,
    hemiSky: '#243c66',
    hemiGround: '#161b26',
    hemiIntensity: 0.48,
    sunPos: [-60, 78, -45],
    sunColor: '#a5c8ff',
    sunIntensity: 0.55,
    fillColor: '#3b82f6',
    fillIntensity: 0.2,
    envIntensity: 0.22,
    corridorIntensity: 2.2,
    windowGlow: 0.95,
    nightLights: 1.0,
    rayleigh: 0.25,
    mieCoefficient: 0.002,
    mieDirectionalG: 0.6,
    cloudCoverage: 0.0,
    cloudDensity: 0.0,
    cloudElevation: 0.5,
  },
};

const STREET_LAMP_LIGHT_POSITIONS = [
  [16.0, 5.2, 21.0],
  [33.5, 5.2, 26.0],
];

function createCelestialGlowTexture(innerHex, outerHex) {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.28, outerHex);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function CampusLighting({ materials }) {
  const atmosphere = useGameSelector((s) => s.settings.atmosphere);
  const quality = useGameSelector((s) => s.settings.quality);
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const activeFloor = useGameSelector((s) => s.activeFloor);
  const directorOpen = useCinematicSelector((s) => s.directorOpen);
  const activeShotIdx = useCinematicSelector((s) => s.activeShotIndex);
  const activeShot = useCinematicSelector((s) => s.shots[s.activeShotIndex]);

  const windowMatRef = useRef(null);
  useEffect(() => {
    windowMatRef.current = materials?.windowGlass || null;
  }, [materials]);

  const effectiveAtmosphere = directorOpen && activeShot?.lightingPreset
    ? activeShot.lightingPreset
    : atmosphere;

  const preset = ATMOSPHERE_PRESETS[effectiveAtmosphere] || ATMOSPHERE_PRESETS.daylight;
  const shadowSize = quality === 'high' ? 1024 : 512;
  const castShadows = quality !== 'low';
  const walkFloorY = getFloorY(activeFloor === 'all' ? 'ground' : activeFloor, false) + 2.85;
  const showInteriorLights =
    cameraMode === 'fp' ||
    (directorOpen && activeShotIdx >= 4 && activeShotIdx <= 6);
  const showEveningExteriorLights =
    effectiveAtmosphere === 'evening' || effectiveAtmosphere === 'night';

  const skyMesh = useMemo(() => new ThreeVolumetricSky(), []);
  useEffect(() => {
    return () => {
      skyMesh.dispose();
    };
  }, [skyMesh]);

  const skyRef = useRef(null);
  const ambientRef = useRef(null);
  const hemiRef = useRef(null);
  const sunLightRef = useRef(null);
  const fillLightRef = useRef(null);
  const fogRef = useRef(null);
  const bgRef = useRef(null);
  const extLightsRef = useRef(null);
  const sunSpriteRef = useRef(null);
  const moonRef = useRef(null);

  const tmpColorA = useMemo(() => new THREE.Color(), []);
  const tmpColorB = useMemo(() => new THREE.Color(), []);
  const tmpVecA = useMemo(() => new THREE.Vector3(), []);
  const tmpVecB = useMemo(() => new THREE.Vector3(), []);

  // Smoothly interpolate lighting, sky, fog, window glow, and street lights every frame
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cinState = getCinematicState();
    const useCin = cinState.directorOpen || cinState.playing;

    const fromKey = useCin ? cinematicTelemetry.lightingFrom : effectiveAtmosphere;
    const toKey = useCin ? cinematicTelemetry.lightingTo : effectiveAtmosphere;
    const factor = useCin ? cinematicTelemetry.lightingFactor : 1;

    const pA = ATMOSPHERE_PRESETS[fromKey] || ATMOSPHERE_PRESETS.daylight;
    const pB = ATMOSPHERE_PRESETS[toKey] || ATMOSPHERE_PRESETS.daylight;

    // Lerp factor smoothed slightly when manually toggling presets
    const lerpAlpha = useCin ? factor : 1;
    const smoothStep = Math.min(1, dt * 6);

    // 1. Background & Fog
    tmpColorA.set(pA.sky).lerp(tmpColorB.set(pB.sky), lerpAlpha);
    if (bgRef.current) {
      bgRef.current.lerp(tmpColorA, useCin ? 1 : smoothStep);
    }
    if (fogRef.current) {
      tmpColorA.set(pA.fog).lerp(tmpColorB.set(pB.fog), lerpAlpha);
      fogRef.current.color.lerp(tmpColorA, useCin ? 1 : smoothStep);
      fogRef.current.near = THREE.MathUtils.lerp(pA.fogNear, pB.fogNear, lerpAlpha);
      fogRef.current.far = THREE.MathUtils.lerp(pA.fogFar, pB.fogFar, lerpAlpha);
    }

    // 2. Ambient, Hemisphere, Sun, & Cool Fill Lights
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(pA.ambient, pB.ambient, lerpAlpha);
    }
    if (hemiRef.current) {
      hemiRef.current.color.set(pA.hemiSky).lerp(tmpColorB.set(pB.hemiSky), lerpAlpha);
      hemiRef.current.groundColor.set(pA.hemiGround).lerp(tmpColorB.set(pB.hemiGround), lerpAlpha);
      hemiRef.current.intensity = THREE.MathUtils.lerp(pA.hemiIntensity, pB.hemiIntensity, lerpAlpha);
    }

    tmpVecA.set(...pA.sunPos).lerp(tmpVecB.set(...pB.sunPos), lerpAlpha);
    if (sunLightRef.current) {
      sunLightRef.current.position.copy(tmpVecA);
      sunLightRef.current.color.set(pA.sunColor).lerp(tmpColorB.set(pB.sunColor), lerpAlpha);
      sunLightRef.current.intensity = THREE.MathUtils.lerp(pA.sunIntensity, pB.sunIntensity, lerpAlpha);
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.set(pA.fillColor).lerp(tmpColorB.set(pB.fillColor), lerpAlpha);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(pA.fillIntensity, pB.fillIntensity, lerpAlpha);
    }

    // 3. Three r188 Volumetric Cloud Sky shader uniforms & Celestial Sun/Moon position
    if (skyRef.current?.material?.uniforms) {
      const u = skyRef.current.material.uniforms;
      u.sunPosition.value.copy(tmpVecA);
      u.rayleigh.value = THREE.MathUtils.lerp(pA.rayleigh, pB.rayleigh, lerpAlpha);
      u.mieCoefficient.value = THREE.MathUtils.lerp(pA.mieCoefficient, pB.mieCoefficient, lerpAlpha);
      u.mieDirectionalG.value = THREE.MathUtils.lerp(pA.mieDirectionalG, pB.mieDirectionalG, lerpAlpha);
      u.cloudScale.value = 0.00024;
      u.cloudSpeed.value = 0.000035;
      u.cloudCoverage.value = quality === 'low' ? 0.0 : THREE.MathUtils.lerp(pA.cloudCoverage, pB.cloudCoverage, lerpAlpha);
      u.cloudDensity.value = THREE.MathUtils.lerp(pA.cloudDensity, pB.cloudDensity, lerpAlpha);
      u.cloudElevation.value = THREE.MathUtils.lerp(pA.cloudElevation, pB.cloudElevation, lerpAlpha);
      u.time.value = cinematicTelemetry.manualScrub ? cinematicTelemetry.elapsedTotal : state.clock.elapsedTime;
    }

    tmpVecA.normalize().multiplyScalar(340);
    if (sunSpriteRef.current) sunSpriteRef.current.position.copy(tmpVecA);
    if (moonRef.current) moonRef.current.position.copy(tmpVecA);

    // 4. Night Window Illumination & Exterior Night/Evening Lights
    const glow = THREE.MathUtils.lerp(pA.windowGlow, pB.windowGlow, lerpAlpha);
    if (windowMatRef.current) {
      windowMatRef.current.emissiveIntensity = glow;
    }
    const nightWeight = THREE.MathUtils.lerp(pA.nightLights, pB.nightLights, lerpAlpha);
    if (extLightsRef.current) {
      extLightsRef.current.children.forEach((child, idx) => {
        if (!child.isPointLight) return;
        const base = idx < STREET_LAMP_LIGHT_POSITIONS.length ? 8.5 : idx === STREET_LAMP_LIGHT_POSITIONS.length ? 9.5 : 14.0;
        child.intensity = base * nightWeight;
      });
    }

    // Keep Three.js scene environmentIntensity synced cleanly
    state.scene.environmentIntensity = THREE.MathUtils.lerp(pA.envIntensity, pB.envIntensity, lerpAlpha);
  });

  const sunGlowTex = useMemo(
    () =>
      createCelestialGlowTexture(
        effectiveAtmosphere === 'evening' ? 'rgba(255,220,165,0.95)' : 'rgba(255,252,235,0.9)',
        effectiveAtmosphere === 'evening' ? 'rgba(255,155,80,0.35)' : 'rgba(255,240,200,0.22)'
      ),
    [effectiveAtmosphere]
  );

  useEffect(() => {
    return () => {
      sunGlowTex?.dispose();
    };
  }, [sunGlowTex]);

  const celestialPos = useMemo(() => {
    const v = new THREE.Vector3(...preset.sunPos);
    v.normalize().multiplyScalar(340);
    return [v.x, v.y, v.z];
  }, [preset.sunPos]);

  const isNight = effectiveAtmosphere === 'night';

  return (
    <>
      <color ref={bgRef} attach="background" args={[preset.sky]} />
      <fog ref={fogRef} attach="fog" args={[preset.fog, preset.fogNear, preset.fogFar]} />

      {/* Physical Preetham Sky + GPU-Baked Volumetric Clouds (1 draw call) & Night Stars */}
      {!isNight ? (
        <primitive
          ref={skyRef}
          object={skyMesh}
          scale={[2000, 2000, 2000]}
          frustumCulled={false}
        />
      ) : (
        <Stars radius={280} depth={75} count={2400} factor={3.4} saturation={0.2} fade speed={0.4} />
      )}

      {/* Celestial Sun Halo or Night Moon */}
      {effectiveAtmosphere !== 'overcast' && (
        <>
          {isNight ? (
            <mesh ref={moonRef} position={celestialPos}>
              <sphereGeometry args={[7.5, 16, 16]} />
              <meshBasicMaterial color="#e2edff" fog={false} />
            </mesh>
          ) : (
            sunGlowTex && (
              <sprite ref={sunSpriteRef} position={celestialPos} scale={[52, 52, 1]}>
                <spriteMaterial map={sunGlowTex} transparent depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
              </sprite>
            )
          )}
        </>
      )}

      <ambientLight ref={ambientRef} intensity={preset.ambient} />
      <hemisphereLight ref={hemiRef} args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]} />

      <directionalLight
        ref={sunLightRef}
        position={preset.sunPos}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow={castShadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-88}
        shadow-camera-right={88}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-camera-near={12}
        shadow-camera-far={270}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={2}
      />

      <directionalLight
        ref={fillLightRef}
        position={[-75, 42, -55]}
        color={preset.fillColor}
        intensity={preset.fillIntensity}
      />

      {/* Procedural HDR Sky & Ground-Bounce IBL (low-cost 64px cubemap) */}
      <Environment resolution={64} frames={1} environmentIntensity={preset.envIntensity}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.5 : 1.8}
          color={preset.hemiSky}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[40, 40, 1]}
        />
        <Lightformer
          form="circle"
          intensity={isNight ? 0.8 : 3.2}
          color={preset.sunColor}
          position={[preset.sunPos[0] * 0.15, Math.max(4, preset.sunPos[1] * 0.15), preset.sunPos[2] * 0.15]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color={preset.hemiGround}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[40, 40, 1]}
        />
      </Environment>

      {/* Evening & Night Street Lamp Pools + Entrance Arch + Turf Floodlights */}
      {showEveningExteriorLights && (
        <group ref={extLightsRef} name="ExteriorNightLights">
          {STREET_LAMP_LIGHT_POSITIONS.map(([lx, ly, lz], idx) => (
            <pointLight
              key={`sl-${idx}`}
              position={[lx, ly, lz]}
              color="#ffd99a"
              intensity={8.5 * preset.nightLights}
              distance={20}
              decay={1.8}
            />
          ))}
          <pointLight
            position={[33.5, 6.2, 44.5]}
            color="#93c5fd"
            intensity={9.5 * preset.nightLights}
            distance={24}
            decay={1.7}
          />
          <pointLight
            position={[-28, 9.5, 33]}
            color="#fef9c3"
            intensity={14.0 * preset.nightLights}
            distance={36}
            decay={1.6}
          />
        </group>
      )}

      {/* Interior Corridor & Lobby Lights (only active during Walk mode or interior shots 05-07) */}
      {showInteriorLights && (
        <group name="InteriorCorridorLights">
          <pointLight position={[33.5, 3.0, 9.5]} color="#fde68a" intensity={preset.corridorIntensity * 1.5} distance={20} decay={1.6} />
          <pointLight position={[22, walkFloorY, 6.05]} color="#fef3c7" intensity={preset.corridorIntensity} distance={22} decay={1.6} />
          <pointLight position={[6.5, walkFloorY, 1.5]} color="#e0f2fe" intensity={preset.corridorIntensity} distance={22} decay={1.6} />
        </group>
      )}
    </>
  );
}
