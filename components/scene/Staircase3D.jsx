'use client';

import { FLOOR_HEIGHT } from '@/features/campus/utils/coordinates';

/**
 * Real multi-flight concrete staircase geometry (2 flights + mid-landing + steel handrails)
 * connecting every floor slab accurately instead of a solid opaque box.
 */
export default function Staircase3D({ connector, floorCount = 7, exploded = false, materials }) {
  const { x, z, w, d, rotY = 0, id } = connector;
  const isSteel = id === 'stair-a-east';
  const stepMat = isSteel ? materials.steelStair : materials.slab;
  const railMat = materials.steelStair;
  const flights = floorCount - 1;

  return (
    <group name={`stairs-${id}`} position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Corner structural columns */}
      {[
        [-w / 2 + 0.14, -d / 2 + 0.14],
        [w / 2 - 0.14, -d / 2 + 0.14],
        [-w / 2 + 0.14, d / 2 - 0.14],
        [w / 2 - 0.14, d / 2 - 0.14],
      ].map(([cx, cz], idx) => (
        <mesh
          key={`col-${idx}`}
          position={[cx, (exploded ? flights * 7.0 : flights * FLOOR_HEIGHT) / 2 + 1.4, cz]}
          castShadow
          material={isSteel ? materials.steelStair : materials.mullion}
        >
          <boxGeometry args={[0.24, (exploded ? flights * 7.0 : flights * FLOOR_HEIGHT) + 2.8, 0.24]} />
        </mesh>
      ))}

      {/* Back perforated Jali ventilation screen (matching real stairwell bays in Image 5) */}
      {!isSteel && (
        <mesh
          position={[0, (exploded ? flights * 7.0 : flights * FLOOR_HEIGHT) / 2 + 1.6, -d / 2 + 0.06]}
          material={materials.jaliGrille}
        >
          <boxGeometry args={[w - 0.2, (exploded ? flights * 7.0 : flights * FLOOR_HEIGHT) + 2.2, 0.12]} />
        </mesh>
      )}

      {/* Individual floor-to-floor flights with treads, risers, mid-landing, and handrails */}
      {Array.from({ length: flights }).map((_, flIdx) => {
        const y0 = exploded ? flIdx * 7.0 : flIdx * FLOOR_HEIGHT;
        const rise = FLOOR_HEIGHT / 2;
        const stepsPerFlight = 8;
        const run = Math.max(1.8, d * 0.52);
        const treadD = run / stepsPerFlight;
        const treadH = rise / stepsPerFlight;
        const flightW = Math.max(0.95, w * 0.42);

        return (
          <group key={`fl-${flIdx}`} position={[0, y0, 0]}>
            {/* Entry landing slab at floor level */}
            <mesh position={[0, 0.14, d * 0.34]} receiveShadow castShadow material={stepMat}>
              <boxGeometry args={[w - 0.1, 0.24, d * 0.32]} />
            </mesh>

            {/* Mid-landing slab halfway up */}
            <mesh position={[0, rise + 0.1, -d * 0.34]} receiveShadow castShadow material={stepMat}>
              <boxGeometry args={[w - 0.1, 0.22, d * 0.32]} />
            </mesh>

            {/* Flight 1 (Left side, going UP from +Z entry to -Z mid-landing) */}
            {Array.from({ length: stepsPerFlight }).map((__, s) => (
              <mesh
                key={`s1-${s}`}
                position={[
                  -flightW * 0.55,
                  (s + 0.5) * treadH + 0.12,
                  d * 0.18 - (s + 0.5) * treadD,
                ]}
                castShadow
                receiveShadow
                material={stepMat}
              >
                <boxGeometry args={[flightW, treadH * 1.15, treadD * 1.05]} />
              </mesh>
            ))}

            {/* Flight 2 (Right side, going UP from -Z mid-landing back to +Z next floor) */}
            {Array.from({ length: stepsPerFlight }).map((__, s) => (
              <mesh
                key={`s2-${s}`}
                position={[
                  flightW * 0.55,
                  rise + (s + 0.5) * treadH + 0.12,
                  -d * 0.18 + (s + 0.5) * treadD,
                ]}
                castShadow
                receiveShadow
                material={stepMat}
              >
                <boxGeometry args={[flightW, treadH * 1.15, treadD * 1.05]} />
              </mesh>
            ))}

            {/* Center steel handrail bar */}
            <mesh
              position={[0, rise * 0.5 + 0.9, 0]}
              rotation={[Math.atan2(rise, run), 0, 0]}
              material={railMat}
            >
              <boxGeometry args={[0.06, 0.06, Math.hypot(run, rise)]} />
            </mesh>
            <mesh
              position={[0, rise * 1.5 + 0.9, 0]}
              rotation={[-Math.atan2(rise, run), 0, 0]}
              material={railMat}
            >
              <boxGeometry args={[0.06, 0.06, Math.hypot(run, rise)]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
