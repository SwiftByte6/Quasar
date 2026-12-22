'use client';

import { Environment } from '@react-three/drei';
import { getFloorY } from '@/features/campus/utils/coordinates';
import { useGameSelector } from '@/features/campus/systems/GameStore';

const ATMOSPHERE_PRESETS = {
  daylight: {
    sky: '#dbe8f4',
    fog: '#dbe8f4',
    fogNear: 125,
    fogFar: 260,
    ambient: 0.48,
    hemiSky: '#eef6ff',
    hemiGround: '#8b7e6b',
    hemiIntensity: 0.65,
    sunPos: [58, 82, 56],
    sunColor: '#fffaf0',
    sunIntensity: 1.55,
    envIntensity: 0.35,
    corridorIntensity: 0.45,
  },
  overcast: {
    sky: '#c9d4de',
    fog: '#c9d4de',
    fogNear: 95,
    fogFar: 220,
    ambient: 0.62,
    hemiSky: '#dce6ef',
    hemiGround: '#7a756c',
    hemiIntensity: 0.75,
    sunPos: [30, 90, 35],
    sunColor: '#e8eef5',
    sunIntensity: 0.85,
    envIntensity: 0.42,
    corridorIntensity: 0.65,
  },
  evening: {
    sky: '#d99a6c',
    fog: '#c78c6e',
    fogNear: 95,
    fogFar: 230,
    ambient: 0.36,
    hemiSky: '#f7b277',
    hemiGround: '#4a4048',
    hemiIntensity: 0.55,
    sunPos: [-70, 26, 48],
    sunColor: '#ffb26b',
    sunIntensity: 1.35,
    envIntensity: 0.28,
    corridorIntensity: 1.35,
  },
  night: {
    sky: '#0c1526',
    fog: '#0c1526',
    fogNear: 80,
    fogFar: 210,
    ambient: 0.26,
    hemiSky: '#243b61',
    hemiGround: '#1a202c',
    hemiIntensity: 0.45,
    sunPos: [-40, 65, -30],
    sunColor: '#93c5fd',
    sunIntensity: 0.48,
    envIntensity: 0.14,
    corridorIntensity: 2.1,
  },
};

export default function CampusLighting() {
  const atmosphere = useGameSelector((s) => s.settings.atmosphere);
  const quality = useGameSelector((s) => s.settings.quality);
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const activeFloor = useGameSelector((s) => s.activeFloor);

  const preset = ATMOSPHERE_PRESETS[atmosphere] || ATMOSPHERE_PRESETS.daylight;
  const shadowSize = quality === 'high' ? 2048 : quality === 'medium' ? 1024 : 512;
  const castShadows = quality !== 'low';
  const walkFloorY = getFloorY(activeFloor === 'all' ? 'ground' : activeFloor, false) + 2.85;
  const showInteriorLights = cameraMode === 'fp' || atmosphere === 'evening' || atmosphere === 'night';

  return (
    <>
      <color attach="background" args={[preset.sky]} />
      <fog attach="fog" args={[preset.fog, preset.fogNear, preset.fogFar]} />

      <ambientLight intensity={preset.ambient} />
      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]} />

      <directionalLight
        position={preset.sunPos}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow={castShadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0004}
      />

      <Environment preset="city" environmentIntensity={preset.envIntensity} />

      {/* Non-shadow-casting warm interior corridor & lobby lights for walkability & evening/night realism */}
      {showInteriorLights && (
        <group name="InteriorCorridorLights">
          <pointLight position={[33.5, 3.0, 9.5]} color="#fde68a" intensity={preset.corridorIntensity * 1.6} distance={18} decay={1.6} />
          <pointLight position={[20, walkFloorY, 6.05]} color="#fef3c7" intensity={preset.corridorIntensity} distance={16} decay={1.7} />
          <pointLight position={[34, walkFloorY, 6.05]} color="#fef3c7" intensity={preset.corridorIntensity} distance={16} decay={1.7} />
          <pointLight position={[6.5, walkFloorY, 1.5]} color="#e0f2fe" intensity={preset.corridorIntensity} distance={16} decay={1.7} />
          <pointLight position={[-10, walkFloorY, -1.5]} color="#fef3c7" intensity={preset.corridorIntensity} distance={16} decay={1.7} />
          <pointLight position={[-28, walkFloorY, 7.6]} color="#fef3c7" intensity={preset.corridorIntensity} distance={16} decay={1.7} />
        </group>
      )}
    </>
  );
}
