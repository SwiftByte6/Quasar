'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { getTouchpointById } from '@/features/campus/services/touchpointService';
import { buildQrMatrix } from '@/features/campus/utils/qrMatrix';

/**
 * Verified non-blocking kiosk stand placements per floor.
 * - Every floor gets a Central Lift Lobby stand at (6.6, 0.2) facing +Z toward lift visitors.
 * - Ground floor also gets an Entrance Porch stand at (35.8, 10.6) right beside main entry.
 */
export function getKiosksForFloor(floorId) {
  const list = [
    {
      id: `kiosk-${floorId}-lift`,
      floorId,
      locationLabel: 'Central Lift Lobby',
      touchpointId: `tp-${floorId}-lift`,
      x: 6.6,
      z: 0.2,
      rotY: 0,
    },
  ];
  if (floorId === 'ground') {
    list.push({
      id: 'kiosk-ground-entrance',
      floorId: 'ground',
      locationLabel: 'Main Entrance Canopy',
      touchpointId: 'tp-main-entrance',
      x: 35.8,
      z: 10.6,
      rotY: 0,
    });
  }
  return list;
}

function buildKioskScreenTexture({ floor, rooms, building, kiosk, touchpoint }) {
  if (typeof document === 'undefined') return null;

  const W = 1024;
  const H = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Crisp light board background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Top Institutional Obsidian Header
  ctx.fillStyle = '#14161b';
  ctx.fillRect(0, 0, W, 170);

  // Blue wing stripe
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(0, 0, 22, 170);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('VPPCOE&VA · INTERACTIVE CAMPUS MAP', 52, 56);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px Georgia, serif';
  ctx.fillText(`${floor.label} Directory`, 52, 122);

  // "YOU ARE HERE" Pill Badge
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(W - 315, 48, 275, 68, 34);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOU ARE HERE', W - 177, 92);
  ctx.textAlign = 'left';

  // Map Canvas Frame (Warm Parchment #f4f3ee)
  const mx = 40;
  const my = 198;
  const mw = W - 80;
  const mh = 540;
  ctx.fillStyle = '#f4f3ee';
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 28);
  ctx.fill();
  ctx.strokeStyle = '#dcd9ce';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Map world -> canvas coordinate transform (Campus spans roughly x: [-44..46], z: [-14..22])
  const worldToMap = (wx, wz) => {
    const px = mx + 32 + ((wx + 45) / 92) * (mw - 64);
    const py = my + 48 + ((wz + 14) / 36) * (mh - 96);
    return [px, py];
  };

  // Draw Corridors
  const { footprint, verticalConnectors } = building;
  const { aWingCorridor, coreHub, midOrigin, midAngle, midCorridor, bWing } = footprint;

  const drawRectWorld = (cx, cz, rw, rd, rot = 0, fill = '#ffffff', stroke = '#d4d0c5', lw = 2) => {
    const [px, py] = worldToMap(cx, cz);
    const sw = (rw / 92) * (mw - 64);
    const sd = (rd / 36) * (mh - 96);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.fillRect(-sw / 2, -sd / 2, sw, sd);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.strokeRect(-sw / 2, -sd / 2, sw, sd);
    }
    ctx.restore();
  };

  // Corridors
  drawRectWorld(aWingCorridor.x, aWingCorridor.z, aWingCorridor.w, aWingCorridor.d, 0, '#ffffff', '#cbd5e1', 2);
  drawRectWorld(coreHub.x, coreHub.z, coreHub.w, coreHub.d, 0, '#ffffff', '#cbd5e1', 2);
  drawRectWorld(bWing.x, 7.6, bWing.w + 2, 2.6, 0, '#ffffff', '#cbd5e1', 2);
  const midCx =
    midOrigin[0] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) -
    midCorridor.vCenter * Math.sin(midAngle);
  const midCz =
    midOrigin[1] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) +
    midCorridor.vCenter * Math.cos(midAngle);
  drawRectWorld(midCx, midCz, midCorridor.uLen, midCorridor.d, midAngle, '#ffffff', '#cbd5e1', 2);

  // Rooms on this exact floor
  for (const r of rooms) {
    const fill =
      r.type === 'Library'
        ? '#e0f2fe'
        : r.type === 'Laboratory'
        ? '#ccfbf1'
        : r.type === 'Studio'
        ? '#ede9fe'
        : r.type === 'Admin'
        ? '#fef3c7'
        : '#ffffff';
    drawRectWorld(r.position[0], r.position[2], r.size[0], r.size[1], -(r.rotY || 0), fill, '#94a3b8', 2);

    const [lx, ly] = worldToMap(r.position[0], r.position[2]);
    ctx.fillStyle = '#14161b';
    ctx.font = '700 16px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.roomNumber.slice(0, 6), lx, ly);
  }

  // Stairs & Lifts
  for (const vc of verticalConnectors) {
    const [vx, vy] = worldToMap(vc.x, vc.z);
    ctx.fillStyle = vc.type === 'lift' ? '#0284c7' : '#d97706';
    ctx.beginPath();
    ctx.arc(vx, vy, vc.type === 'lift' ? 14 : 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(vc.type === 'lift' ? 'L' : 'S', vx, vy);
  }

  // Wing Captions
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#6d28d9';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('B-WING', mx + 36, my + mh - 24);
  ctx.fillStyle = '#1d4ed8';
  ctx.textAlign = 'right';
  ctx.fillText('A-WING', mx + mw - 36, my + mh - 24);

  // "YOU ARE HERE" Azure Pin at Kiosk Coordinates
  const [kx, ky] = worldToMap(kiosk.x, kiosk.z);
  ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
  ctx.beginPath();
  ctx.arc(kx, ky, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(kx, ky, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Map Caption Bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#14161b';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${kiosk.locationLabel} · ${rooms.length} Spaces Mapped`, 44, 782);

  // Bottom Scannable QR Dock
  ctx.fillStyle = '#f5f7fc';
  ctx.beginPath();
  ctx.roundRect(40, 810, W - 80, 302, 28);
  ctx.fill();
  ctx.strokeStyle = '#dbe3f0';
  ctx.lineWidth = 3;
  ctx.stroke();

  const qrUrl = `/scan/${kiosk.touchpointId}`;
  const matrix = buildQrMatrix(qrUrl);
  const qSize = matrix.length || 25;
  const qrBoxPx = 236;
  const qrX0 = 72;
  const qrY0 = 842;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(qrX0 - 14, qrY0 - 14, qrBoxPx + 28, qrBoxPx + 28, 18);
  ctx.fill();
  ctx.strokeStyle = '#14161b';
  ctx.lineWidth = 3;
  ctx.stroke();

  const cell = qrBoxPx / qSize;
  ctx.fillStyle = '#14161b';
  for (let r = 0; r < qSize; r++) {
    for (let c = 0; c < qSize; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(qrX0 + c * cell, qrY0 + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  // QR Callout Instructions
  const tx = qrX0 + qrBoxPx + 48;
  ctx.fillStyle = '#2563eb';
  ctx.font = '800 24px monospace';
  ctx.fillText(touchpoint?.qrIdentifier || kiosk.touchpointId.toUpperCase(), tx, 886);

  ctx.fillStyle = '#14161b';
  ctx.font = '800 38px Georgia, serif';
  ctx.fillText('Scan QR for Mobile Guide', tx, 942);

  ctx.fillStyle = '#475569';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Opens turn-by-turn voice & 2D route', tx, 990);
  ctx.fillText(`pinned at ${floor.label}.`, tx, 1024);

  ctx.fillStyle = '#14161b';
  ctx.beginPath();
  ctx.roundRect(tx, 1048, 430, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLICK OR PRESS [E] TO INSPECT & SCAN', tx + 215, 1077);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function FloorKioskStand({
  floor,
  rooms,
  building,
  kiosk,
  isNearPlayer,
  onSelectKiosk,
}) {
  const [hovered, setHovered] = useState(false);
  const touchpoint = useMemo(
    () => getTouchpointById(kiosk.touchpointId),
    [kiosk.touchpointId]
  );

  const screenTex = useMemo(
    () => buildKioskScreenTexture({ floor, rooms, building, kiosk, touchpoint }),
    [floor, rooms, building, kiosk, touchpoint]
  );

  useEffect(() => {
    return () => {
      screenTex?.dispose();
    };
  }, [screenTex]);

  const highlight = hovered || isNearPlayer;

  return (
    <group
      name={kiosk.id}
      position={[kiosk.x, 0, kiosk.z]}
      rotation={[0, kiosk.rotY || 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelectKiosk?.({
          kiosk,
          floor,
          touchpoint,
        });
      }}
    >
      {/* Weighted Obsidian Steel Plinth */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.08, 0.07, 0.56]} />
        <meshStandardMaterial color="#181c24" roughness={0.45} metalness={0.65} />
      </mesh>

      {/* Pedestal Column */}
      <mesh position={[0, 0.44, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.76, 0.16]} />
        <meshStandardMaterial color="#252b36" roughness={0.4} metalness={0.55} />
      </mesh>

      {/* Vertical Trim Pillars Left & Right */}
      <mesh position={[-0.48, 0.98, 0]} castShadow>
        <boxGeometry args={[0.06, 1.88, 0.14]} />
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[0.48, 0.98, 0]} castShadow>
        <boxGeometry args={[0.06, 1.88, 0.14]} />
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.7} />
      </mesh>

      {/* Ergonomic Slanted Display Housing */}
      <group position={[0, 1.28, 0.02]} rotation={[-0.12, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.98, 1.12, 0.09]} />
          <meshStandardMaterial color="#14161b" roughness={0.35} metalness={0.5} />
        </mesh>

        {/* Illuminated Display Screen Canvas (Front Face) */}
        {screenTex && (
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[0.9, 1.03]} />
            <meshStandardMaterial
              map={screenTex}
              emissive="#ffffff"
              emissiveMap={screenTex}
              emissiveIntensity={highlight ? 0.36 : 0.24}
              roughness={0.22}
            />
          </mesh>
        )}

        {/* Rear Mirror Info Panel so stand looks clean from behind */}
        {screenTex && (
          <mesh position={[0, 0, -0.048]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.9, 1.03]} />
            <meshStandardMaterial
              map={screenTex}
              emissive="#ffffff"
              emissiveMap={screenTex}
              emissiveIntensity={0.2}
              roughness={0.28}
            />
          </mesh>
        )}
      </group>

      {/* Top Illuminated Header Crown */}
      <mesh position={[0, 1.93, 0.04]}>
        <boxGeometry args={[0.98, 0.09, 0.13]} />
        <meshStandardMaterial
          color={highlight ? '#38bdf8' : '#2563eb'}
          emissive={highlight ? '#38bdf8' : '#1d4ed8'}
          emissiveIntensity={highlight ? 0.75 : 0.4}
          roughness={0.2}
        />
      </mesh>

      {/* Subtle Floor Anchor Halo when Near or Hovered */}
      {highlight && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.68, 0.82, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  );
}
