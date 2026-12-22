'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { getBuildingInfo, getLocationsByFloor } from '@/features/campus/services/locationService';
import { ROOM_TYPE_COLORS } from '@/lib/three/materials';
import { playerTelemetry, subscribeTelemetry } from '@/features/campus/systems/GameStore';
import { Maximize2, Minus, Plus } from 'lucide-react';

/**
 * Shared-coordinate 2D Game-Style Navigation Map & Live Minimap.
 * Uses direct SVG DOM transform updates via subscribeTelemetry for 60Hz player tracking
 * with zero React re-renders per frame.
 */
export default function Campus2DMap({
  floorId,
  selectedLocationId,
  route,
  onSelectRoom,
  compact = false,
  onExpand,
}) {
  const building = useMemo(() => getBuildingInfo(), []);
  const targetFloor = floorId && floorId !== 'all' ? floorId : 'ground';
  const rooms = useMemo(
    () => getLocationsByFloor(targetFloor).filter((r) => !r.isVirtual),
    [targetFloor]
  );

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const playerGroupRef = useRef(null);

  // Imperatively sync player icon position & heading cone at high frequency without React re-renders
  useEffect(() => {
    const syncPlayer = (tel) => {
      const g = playerGroupRef.current;
      if (!g) return;
      if (tel.floorId !== targetFloor) {
        g.style.display = 'none';
        return;
      }
      g.style.display = 'inline';
      const deg = ((-tel.yaw * 180) / Math.PI).toFixed(1);
      g.setAttribute('transform', `translate(${tel.x.toFixed(2)}, ${tel.z.toFixed(2)}) rotate(${deg})`);
    };
    syncPlayer(playerTelemetry);
    return subscribeTelemetry(syncPlayer);
  }, [targetFloor]);

  const { footprint, verticalConnectors } = building;
  const { midOrigin, midAngle, midCorridor, aWingCorridor, coreHub, bWing } = footprint;

  const midCorrX = midOrigin[0] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) - midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ = midOrigin[1] + (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) + midCorridor.vCenter * Math.cos(midAngle);

  // Split route into contiguous same-floor polylines so transitions never jump across floors
  const routeSegments = useMemo(() => {
    if (!route?.ok || !route.nodes?.length) return [];
    const segs = [];
    let curr = [];
    for (const n of route.nodes) {
      if (n.floorId === targetFloor) {
        curr.push(`${n.position[0]},${n.position[2]}`);
      } else if (curr.length > 0) {
        segs.push(curr.join(' '));
        curr = [];
      }
    }
    if (curr.length > 0) segs.push(curr.join(' '));
    return segs;
  }, [route, targetFloor]);

  const vbW = 114 / zoom;
  const vbH = 66 / zoom;
  const vbX = -53 + (114 - vbW) / 2 - pan.x;
  const vbY = -18 + (66 - vbH) / 2 - pan.y;

  const movedRef = useRef(false);
  const onPointerDown = (e) => {
    if (compact) return;
    movedRef.current = false;
    dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current || compact) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.hypot(dx, dy) > 4) movedRef.current = true;
    const scale = vbW / 900;
    setPan({
      x: dragRef.current.px + dx * scale,
      y: dragRef.current.py + dy * scale,
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };
  const onWheel = (e) => {
    if (compact) return;
    e.preventDefault();
    setZoom((z) => Math.max(0.75, Math.min(3.2, z + (e.deltaY < 0 ? 0.2 : -0.2))));
  };

  return (
    <div
      className={`relative select-none overflow-hidden rounded-xl border border-white/15 bg-slate-950/90 text-slate-100 shadow-2xl backdrop-blur-md ${
        compact ? 'h-36 w-60' : 'h-full w-full'
      }`}
    >
      {/* Map Header */}
      <div className={`pointer-events-none absolute z-10 flex items-center gap-2 ${compact ? 'left-2.5 top-2' : 'bottom-4 left-1/2 -translate-x-1/2'}`}>
        <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300 backdrop-blur">
          {compact ? 'Minimap' : '2D Map'} · {targetFloor.toUpperCase()}
        </span>
      </div>

      {/* Controls */}
      {compact ? (
        <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(2.4, z + 0.35))}
            title="Zoom In Minimap"
            className="rounded-md bg-white/10 p-1 text-slate-200 transition hover:bg-white/25"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(1, z - 0.35))}
            title="Zoom Out Minimap"
            className="rounded-md bg-white/10 p-1 text-slate-200 transition hover:bg-white/25"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            onClick={onExpand}
            title="Open Full 2D Map"
            className="rounded-md bg-white/10 p-1 text-slate-200 transition hover:bg-white/25"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.min(3.2, z + 0.35))}
            className="rounded-lg bg-white/15 p-2 text-white shadow hover:bg-white/25"
            title="Zoom In"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.75, z - 0.35))}
            className="rounded-lg bg-white/15 p-2 text-white shadow hover:bg-white/25"
            title="Zoom Out"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Interactive SVG Map */}
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className={`h-full w-full ${compact ? '' : 'cursor-grab active:cursor-grabbing'}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
        <rect x="-120" y="-80" width="260" height="180" fill="#0b1220" />
        {!compact && (
          <g stroke="#1e293b" strokeWidth="0.12">
            {Array.from({ length: 24 }).map((_, i) => (
              <line key={`vx-${i}`} x1={-48 + i * 5} y1="-25" x2={-48 + i * 5} y2="48" />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={`hz-${i}`} x1="-55" y1={-20 + i * 5} x2="65" y2={-20 + i * 5} />
            ))}
          </g>
        )}

        {/* Campus Perimeter & Exterior Grounds */}
        <g>
          <rect x="-50" y="-16" width="108" height="60.5" fill="none" stroke="#475569" strokeWidth="0.3" strokeDasharray="1.5,0.6" />
          <rect x="29" y="10" width="9" height="35" fill="#1e293b" fillOpacity="0.55" />
          <rect x="-42" y="24.5" width="28" height="17" rx="0.5" fill="#166534" fillOpacity="0.4" stroke="#22c55e" strokeWidth="0.2" />
          {!compact && (
            <>
              <text x="-28" y="33" fill="#86efac" fontSize="1.6" fontWeight="700" textAnchor="middle">TURF</text>
              <circle cx="24.5" cy="28.5" r="2.1" fill="#f8fafc" fillOpacity="0.35" stroke="#e2e8f0" strokeWidth="0.2" />
              <rect x="28" y="43.8" width="11" height="1.4" fill="#2563eb" />
              <text x="33.5" y="46.5" fill="#93c5fd" fontSize="1.2" fontWeight="700" textAnchor="middle">MAIN GATE</text>
            </>
          )}
        </g>

        {/* Walkable Corridors */}
        <g>
          <rect x={bWing.x - bWing.w / 2 - 1} y="6.3" width={bWing.w + 2} height="2.6" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.16" />
          <rect
            x={midCorrX - midCorridor.uLen / 2}
            y={midCorrZ - midCorridor.d / 2}
            width={midCorridor.uLen}
            height={midCorridor.d}
            transform={`rotate(${((midAngle * 180) / Math.PI).toFixed(1)} ${midCorrX} ${midCorrZ})`}
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="0.16"
          />
          <rect
            x={coreHub.x - coreHub.w / 2}
            y={coreHub.z - coreHub.d / 2 + 2.2}
            width={coreHub.w}
            height={coreHub.d + 1.5}
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="0.16"
          />
          <rect
            x={aWingCorridor.x - aWingCorridor.w / 2}
            y={aWingCorridor.z - aWingCorridor.d / 2}
            width={aWingCorridor.w}
            height={aWingCorridor.d}
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="0.16"
          />
        </g>

        {/* Rooms */}
        {rooms.map((room) => {
          const [cx, , cz] = room.position;
          const [w, d] = room.size;
          const deg = (-(room.rotY || 0) * 180) / Math.PI;
          const isSelected = selectedLocationId === room.id;
          const fill = isSelected ? '#0ea5e9' : ROOM_TYPE_COLORS[room.type] || '#334155';

          return (
            <g
              key={room.id}
              transform={`rotate(${deg.toFixed(1)} ${cx} ${cz})`}
              onClick={(e) => {
                if (compact || movedRef.current) return;
                e.stopPropagation();
                onSelectRoom?.(room);
              }}
              className={compact ? '' : 'cursor-pointer'}
            >
              <rect
                x={cx - w / 2}
                y={cz - d / 2}
                width={w}
                height={d}
                rx="0.25"
                fill={fill}
                fillOpacity={isSelected ? 0.95 : 0.72}
                stroke={isSelected ? '#ffffff' : '#94a3b8'}
                strokeWidth={isSelected ? 0.35 : 0.14}
              />
              {!compact && (
                <text
                  x={cx}
                  y={cz}
                  fill="#f8fafc"
                  fontSize={Math.min(1.2, Math.max(0.62, w * 0.26))}
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {room.roomNumber}
                </text>
              )}
            </g>
          );
        })}

        {/* Vertical Connectors */}
        {verticalConnectors.map((vc) => {
          const deg = (-(vc.rotY || 0) * 180) / Math.PI;
          return (
            <g key={vc.id} transform={`rotate(${deg.toFixed(1)} ${vc.x} ${vc.z})`}>
              <rect
                x={vc.x - vc.w / 2}
                y={vc.z - vc.d / 2}
                width={vc.w}
                height={vc.d}
                fill={vc.type === 'lift' ? '#0284c7' : '#d97706'}
                stroke="#ffffff"
                strokeWidth="0.16"
              />
              {!compact && (
                <text x={vc.x} y={vc.z} fill="#ffffff" fontSize="0.85" fontWeight="800" textAnchor="middle" dominantBaseline="middle">
                  {vc.type === 'lift' ? 'LIFT' : 'ST'}
                </text>
              )}
            </g>
          );
        })}

        {/* Main Entrance Pin */}
        {targetFloor === 'ground' && (
          <g>
            <circle cx={33.5} cy={9.2} r={0.95} fill="#10b981" stroke="#fff" strokeWidth="0.2" />
            {!compact && (
              <text x={33.5} y={11.8} fill="#34d399" fontSize="1.15" fontWeight="700" textAnchor="middle">
                ENTRANCE
              </text>
            )}
          </g>
        )}

        {/* Active Navigation Route Segments on This Floor */}
        {routeSegments.map((pts, idx) => (
          <polyline
            key={`seg-${idx}`}
            points={pts}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={compact ? 0.65 : 0.45}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Destination Beacon on Map */}
        {route?.ok && route.to?.floorId === targetFloor && (
          <circle
            cx={route.to.doorPosition?.[0] ?? route.to.position[0]}
            cy={route.to.doorPosition?.[2] ?? route.to.position[2]}
            r={compact ? 1.15 : 0.9}
            fill="#ef4444"
            stroke="#ffffff"
            strokeWidth="0.25"
          />
        )}

        {/* Live Synced First-Person Player Position & Heading Cone (imperatively updated) */}
        <g ref={playerGroupRef} style={{ display: 'none' }}>
          <path d="M 0 0 L -1.8 -3.4 L 1.8 -3.4 Z" fill="#38bdf8" fillOpacity="0.45" />
          <circle cx="0" cy="0" r="0.88" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.26" />
        </g>
      </svg>

      {!compact && (
        <div className="pointer-events-none absolute bottom-3 left-4 rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300">
          Scroll to zoom · Drag to pan · Click any room to inspect
        </div>
      )}
    </div>
  );
}
