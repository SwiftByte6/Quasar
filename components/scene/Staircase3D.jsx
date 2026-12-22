'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { FLOOR_HEIGHT, SLAB_THICKNESS } from '@/features/campus/utils/coordinates';

/**
 * Architectural multi-flight concrete/steel staircase with solid waist stringers,
 * steps, mid-landing, full left/right/center balusters & handrails, and an open
 * entry/exit throat at +d/2 so players can physically walk up and down all 7 floors.
 */
export default function Staircase3D({ connector, floorCount = 7, exploded = false, materials }) {
  const { x, z, w, d, rotY = 0, id } = connector;
  const isSteel = id === 'stair-a-east';
  const stepMat = isSteel ? materials.steelStair : materials.slab;
  const railMat = materials.steelStair;
  const flights = floorCount - 1;

  const rise = FLOOR_HEIGHT / 2;
  const stepsPerFlight = 9;
  const run = Math.max(1.4, d * 0.44);
  const zFront = d * 0.22; // +Z end of flights (entry/exit)
  const zBack = zFront - run; // -Z end of flights (mid-landing edge)
  const treadD = run / stepsPerFlight;
  const treadH = rise / stepsPerFlight;
  const flightW = Math.max(0.78, w * 0.41);
  const totalSpanH = exploded ? flights * 7.0 : flights * FLOOR_HEIGHT;
  const slopeAngle = Math.atan2(rise, run);
  const slopeLen = Math.hypot(run, rise);
  const landingDepth = Math.max(0.7, d / 2 - zFront);

  const geos = useMemo(() => {
    const colGeo = new THREE.BoxGeometry(0.22, totalSpanH + 2.8, 0.22);
    const jaliGeo = new THREE.BoxGeometry(w - 0.2, totalSpanH + 2.2, 0.12);
    const entryLandingGeo = new THREE.BoxGeometry(w - 0.12, SLAB_THICKNESS, landingDepth + 0.08);
    const midLandingGeo = new THREE.BoxGeometry(w - 0.12, 0.22, Math.max(0.8, d / 2 + zBack));
    const treadGeo = new THREE.BoxGeometry(flightW, treadH * 1.05, treadD * 1.04);
    const waistGeo = new THREE.BoxGeometry(flightW - 0.04, 0.18, slopeLen);
    const railGeo = new THREE.BoxGeometry(0.05, 0.05, slopeLen);
    const midRailGeo = new THREE.BoxGeometry(w - 0.24, 0.05, 0.05);
    const postGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.92, 6);
    const markerGeo = new THREE.BoxGeometry(flightW * 0.65, 0.02, 0.28);
    return {
      colGeo,
      jaliGeo,
      entryLandingGeo,
      midLandingGeo,
      treadGeo,
      waistGeo,
      railGeo,
      midRailGeo,
      postGeo,
      markerGeo,
    };
  }, [totalSpanH, w, d, landingDepth, zBack, flightW, treadH, treadD, slopeLen]);

  const upLaneMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 0.7 }),
    []
  );
  const downLaneMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.6 }),
    []
  );

  const leftCenterX = -w * 0.24;
  const rightCenterX = w * 0.24;
  const midLandingZ = (-d / 2 + zBack) / 2;
  const entryLandingZ = (d / 2 + zFront) / 2;

  return (
    <group name={`stairs-${id}`} position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Corner structural columns */}
      {[
        [-w / 2 + 0.12, -d / 2 + 0.12],
        [w / 2 - 0.12, -d / 2 + 0.12],
        [-w / 2 + 0.12, d / 2 - 0.12],
        [w / 2 - 0.12, d / 2 - 0.12],
      ].map(([cx, cz], idx) => (
        <mesh
          key={`col-${idx}`}
          position={[cx, totalSpanH / 2 + 1.4, cz]}
          geometry={geos.colGeo}
          castShadow
          material={isSteel ? materials.steelStair : materials.mullion}
        />
      ))}

      {/* Back perforated Jali ventilation screen on concrete stairwells */}
      {!isSteel && (
        <mesh
          position={[0, totalSpanH / 2 + 1.6, -d / 2 + 0.06]}
          geometry={geos.jaliGeo}
          material={materials.jaliGrille}
        />
      )}

      {Array.from({ length: flights }).map((_, flIdx) => {
        const y0 = exploded ? flIdx * 7.0 : flIdx * FLOOR_HEIGHT;
        const f1MidZ = (zFront + zBack) / 2;

        return (
          <group key={`fl-${flIdx}`} position={[0, y0, 0]}>
            {/* Floor entry landing slab at base of Flight 1 & top of Flight 2 */}
            <mesh
              position={[0, SLAB_THICKNESS / 2, entryLandingZ]}
              geometry={geos.entryLandingGeo}
              receiveShadow
              castShadow
              material={stepMat}
            />

            {/* Mid-landing slab halfway up */}
            <mesh
              position={[0, rise + 0.08, midLandingZ]}
              geometry={geos.midLandingGeo}
              receiveShadow
              castShadow
              material={stepMat}
            />

            {/* Flight 1 Waist Stringer (Left lane: going UP from +zFront to zBack) */}
            <mesh
              position={[leftCenterX, rise * 0.5 + 0.06, f1MidZ]}
              rotation={[slopeAngle, 0, 0]}
              geometry={geos.waistGeo}
              castShadow
              receiveShadow
              material={stepMat}
            />

            {/* Flight 1 Steps */}
            {Array.from({ length: stepsPerFlight }).map((__, s) => (
              <mesh
                key={`s1-${s}`}
                position={[
                  leftCenterX,
                  (s + 0.5) * treadH + 0.14,
                  zFront - (s + 0.5) * treadD,
                ]}
                geometry={geos.treadGeo}
                castShadow
                receiveShadow
                material={stepMat}
              />
            ))}

            {/* Flight 2 Waist Stringer (Right lane: going UP from zBack to +zFront) */}
            <mesh
              position={[rightCenterX, rise * 1.5 + 0.06, f1MidZ]}
              rotation={[-slopeAngle, 0, 0]}
              geometry={geos.waistGeo}
              castShadow
              receiveShadow
              material={stepMat}
            />

            {/* Flight 2 Steps */}
            {Array.from({ length: stepsPerFlight }).map((__, s) => (
              <mesh
                key={`s2-${s}`}
                position={[
                  rightCenterX,
                  rise + (s + 0.5) * treadH + 0.14,
                  zBack + (s + 0.5) * treadD,
                ]}
                geometry={geos.treadGeo}
                castShadow
                receiveShadow
                material={stepMat}
              />
            ))}

            {/* Center & Outer Sloped Handrails for Flight 1 */}
            {[-w / 2 + 0.12, 0].map((rx, idx) => (
              <group key={`r1-${idx}`}>
                <mesh
                  position={[rx, rise * 0.5 + 1.04, f1MidZ]}
                  rotation={[slopeAngle, 0, 0]}
                  geometry={geos.railGeo}
                  material={railMat}
                />
                <mesh position={[rx, 0.58, zFront]} geometry={geos.postGeo} material={railMat} />
                <mesh position={[rx, rise + 0.58, zBack]} geometry={geos.postGeo} material={railMat} />
              </group>
            ))}

            {/* Center & Outer Sloped Handrails for Flight 2 */}
            {[0, w / 2 - 0.12].map((rx, idx) => (
              <group key={`r2-${idx}`}>
                <mesh
                  position={[rx, rise * 1.5 + 1.04, f1MidZ]}
                  rotation={[-slopeAngle, 0, 0]}
                  geometry={geos.railGeo}
                  material={railMat}
                />
                <mesh position={[rx, rise + 0.58, zBack]} geometry={geos.postGeo} material={railMat} />
                <mesh position={[rx, FLOOR_HEIGHT + 0.58, zFront]} geometry={geos.postGeo} material={railMat} />
              </group>
            ))}

            {/* Mid-landing safety back guardrail */}
            <mesh position={[0, rise + 1.04, -d / 2 + 0.14]} geometry={geos.midRailGeo} material={railMat} />

            {/* Subtle Up/Down floor lane indicators at Flight 1 base (left) & Flight 2 top (right) */}
            <mesh position={[leftCenterX, SLAB_THICKNESS + 0.02, zFront + 0.35]} geometry={geos.markerGeo} material={upLaneMat} />
            <mesh position={[rightCenterX, FLOOR_HEIGHT + SLAB_THICKNESS + 0.02, zFront + 0.35]} geometry={geos.markerGeo} material={downLaneMat} />
          </group>
        );
      })}
    </group>
  );
}
