'use client';

import { useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Crosshair, Layers, Minus, Navigation, Plus } from 'lucide-react';
import { getBuildingInfo, getLocationsByFloor } from '@/features/campus/services/locationService';
import { getFloorShortLabel } from '@/features/campus/utils/coordinates';

function computeStepHeadingDeg(nodes, targetNodeId, floorId) {
  if (!nodes?.length) return 0;
  const idx = nodes.findIndex((n) => n.id === targetNodeId);
  const start = idx >= 0 ? idx : 0;
  const curr = nodes[start];
  const next = nodes.slice(start + 1).find((n) => n.floorId === floorId) || null;
  const prev = [...nodes.slice(0, start)].reverse().find((n) => n.floorId === floorId) || null;
  const a = next ? curr : prev;
  const b = next ? next : curr;
  if (!a || !b || (a.position[0] === b.position[0] && a.position[2] === b.position[2])) return 0;
  return (Math.atan2(b.position[2] - a.position[2], b.position[0] - a.position[0]) * 180) / Math.PI;
}

export default function UberRouteMap({ route, activeStepIndex, startLabel, destination }) {
  const building = useMemo(() => getBuildingInfo(), []);
  const { footprint, verticalConnectors } = building;
  const { midOrigin, midAngle, midCorridor, aWingCorridor, coreHub, bWing } = footprint;

  const currentStep = route?.ok ? route.steps[activeStepIndex] || route.steps[0] : null;
  const activeStepFloor = currentStep?.floorId || route?.nodes?.[0]?.floorId || 'ground';

  const [floorOverride, setFloorOverride] = useState(null);
  const [zoom, setZoom] = useState(1.25);
  const [panState, setPanState] = useState({ stepIndex: -1, x: 0, y: 0 });
  const dragRef = useRef(null);

  const hasOverride = floorOverride?.stepIndex === activeStepIndex;
  const viewFloorId = hasOverride ? floorOverride.floorId : activeStepFloor;
  const followStep = hasOverride ? floorOverride.follow : true;
  const pan = panState.stepIndex === activeStepIndex ? { x: panState.x, y: panState.y } : { x: 0, y: 0 };

  const rooms = useMemo(
    () => getLocationsByFloor(viewFloorId).filter((r) => !r.isVirtual),
    [viewFloorId]
  );

  const midCorrX =
    midOrigin[0] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) -
    midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ =
    midOrigin[1] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) +
    midCorridor.vCenter * Math.cos(midAngle);

  const activeNodeIdx = useMemo(() => {
    if (!route?.ok || !route.nodes?.length || !currentStep) return 0;
    const idx = route.nodes.findIndex((n) => n.id === currentStep.nodeId);
    return idx >= 0 ? idx : 0;
  }, [route, currentStep]);

  const { completedSegments, remainingSegments, transitionBadges, arrowMarkers } = useMemo(() => {
    if (!route?.ok || !route.nodes?.length) {
      return { completedSegments: [], remainingSegments: [], transitionBadges: [], arrowMarkers: [] };
    }
    const comp = [];
    const rem = [];
    let curComp = [];
    let curRem = [];

    for (let i = 0; i < route.nodes.length; i++) {
      const n = route.nodes[i];
      if (n.floorId !== viewFloorId) {
        if (curComp.length > 1) comp.push(curComp.map((p) => `${p[0]},${p[2]}`).join(' '));
        if (curRem.length > 1) rem.push(curRem.map((p) => `${p[0]},${p[2]}`).join(' '));
        curComp = [];
        curRem = [];
        continue;
      }
      if (i <= activeNodeIdx) curComp.push(n.position);
      if (i >= activeNodeIdx) curRem.push(n.position);
    }
    if (curComp.length > 1) comp.push(curComp.map((p) => `${p[0]},${p[2]}`).join(' '));
    if (curRem.length > 1) rem.push(curRem.map((p) => `${p[0]},${p[2]}`).join(' '));

    const arrows = [];
    for (let i = 0; i < route.nodes.length - 1; i++) {
      const a = route.nodes[i];
      const b = route.nodes[i + 1];
      if (a.floorId !== viewFloorId || b.floorId !== viewFloorId) continue;
      const dist = Math.hypot(b.position[0] - a.position[0], b.position[2] - a.position[2]);
      if (dist < 2.2) continue;
      const mx = (a.position[0] + b.position[0]) / 2;
      const mz = (a.position[2] + b.position[2]) / 2;
      const deg = (Math.atan2(b.position[2] - a.position[2], b.position[0] - a.position[0]) * 180) / Math.PI;
      arrows.push({ x: mx, z: mz, deg, done: i < activeNodeIdx });
    }

    const transitions = [];
    for (let i = 0; i < route.nodes.length - 1; i++) {
      const a = route.nodes[i];
      const b = route.nodes[i + 1];
      if (a.floorId === viewFloorId && b.floorId !== viewFloorId) {
        const up = route.nodes.indexOf(b) > route.nodes.indexOf(a);
        transitions.push({
          x: a.position[0],
          z: a.position[2],
          label: `${up ? 'To' : 'From'} ${getFloorShortLabel(b.floorId)}`,
        });
      }
    }

    return { completedSegments: comp, remainingSegments: rem, transitionBadges: transitions, arrowMarkers: arrows };
  }, [route, viewFloorId, activeNodeIdx]);

  const startNode = route?.nodes?.[0] || null;
  const endNode = route?.nodes?.[route.nodes.length - 1] || null;
  const activeStepPos = currentStep?.floorId === viewFloorId ? currentStep.position : null;
  const headingDeg = useMemo(
    () => (currentStep ? computeStepHeadingDeg(route?.nodes, currentStep.nodeId, viewFloorId) : 0),
    [route, currentStep, viewFloorId]
  );

  const focusPos = activeStepPos || (startNode?.floorId === viewFloorId ? startNode.position : endNode?.floorId === viewFloorId ? endNode.position : [0, 0, 1]);
  const baseW = 94;
  const baseH = 44;
  const vbW = baseW / zoom;
  const vbH = baseH / zoom;
  const centerX = followStep ? Math.max(-36, Math.min(36, focusPos[0])) : 0;
  const centerZ = followStep ? Math.max(-10, Math.min(12, focusPos[2])) : 1;
  const vbX = centerX - vbW / 2 - pan.x;
  const vbY = centerZ - vbH / 2 - pan.y;

  const onPointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    const scale = vbW / 360;
    setPanState({
      stepIndex: activeStepIndex,
      x: dragRef.current.px + dx * scale,
      y: dragRef.current.py + dy * scale,
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const floorsToShow = route?.floorsVisited?.length ? route.floorsVisited : [viewFloorId];

  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.05] bg-white shadow-[0_8px_28px_rgba(15,23,42,0.08)]">
      {/* Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.05] bg-white px-4 py-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#14161b]">
          <Navigation className="h-3.5 w-3.5 text-[#2563eb]" />
          <span>Live Route Map</span>
          <span className="rounded-full bg-[#14161b] px-2 py-0.5 text-[10px] font-bold text-white">
            {getFloorShortLabel(viewFloorId)}
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {floorsToShow.map((fid) => (
            <button
              key={fid}
              type="button"
              onClick={() => {
                setFloorOverride({ stepIndex: activeStepIndex, floorId: fid, follow: fid === activeStepFloor });
                setPanState({ stepIndex: activeStepIndex, x: 0, y: 0 });
              }}
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                viewFloorId === fid
                  ? 'bg-[#14161b] text-white'
                  : 'bg-[#eceef4] text-[#6e7480] hover:text-[#14161b]'
              }`}
            >
              {getFloorShortLabel(fid)}
            </button>
          ))}
        </div>
      </div>

      {/* Warm Parchment Map Canvas (Reference Aesthetic) */}
      <div className="relative h-56 w-full select-none bg-[#f4f3ee] sm:h-64">
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          role="img"
          aria-label="Live indoor campus route map"
        >
          {/* Subtle Warm Map Grid */}
          <defs>
            <pattern id="parchmentGrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e9e6dc" strokeWidth="0.16" />
            </pattern>
          </defs>
          <rect x="-70" y="-35" width="140" height="75" fill="#f4f3ee" />
          <rect x="-70" y="-35" width="140" height="75" fill="url(#parchmentGrid)" />

          {/* Outdoor Approach & Lawn on Ground */}
          {viewFloorId === 'ground' && (
            <g>
              <rect x="-52" y="13.5" width="104" height="5.5" rx="0.8" fill="#ffffff" />
              <rect x="27" y="7" width="12" height="6.8" rx="1" fill="#dcfce7" stroke="#86efac" strokeWidth="0.2" />
              <text x="33" y="11" fill="#166534" fontSize="1.1" fontWeight="700" textAnchor="middle">
                MAIN GATE
              </text>
            </g>
          )}

          {/* Soft Cream Wing Silhouettes */}
          <rect x={bWing.x - bWing.w / 2 - 2} y="-1.5" width={bWing.w + 4} height="16.5" rx="1.2" fill="#eae7de" />
          <rect x="19" y="-13" width="24" height="21.5" rx="1.2" fill="#eae7de" />
          <rect
            x={midCorrX - midCorridor.uLen / 2}
            y={midCorrZ - 7.5}
            width={midCorridor.uLen}
            height="15"
            rx="1.2"
            transform={`rotate(${(midAngle * 180) / Math.PI} ${midCorrX} ${midCorrZ})`}
            fill="#eae7de"
          />

          {/* Clean White Corridors */}
          <rect
            x={aWingCorridor.x - aWingCorridor.w / 2}
            y={aWingCorridor.z - aWingCorridor.d / 2}
            width={aWingCorridor.w}
            height={aWingCorridor.d}
            fill="#ffffff"
            stroke="#dcd9ce"
            strokeWidth="0.18"
          />
          <rect
            x={coreHub.x - coreHub.w / 2}
            y={coreHub.z - coreHub.d / 2}
            width={coreHub.w}
            height={coreHub.d}
            fill="#ffffff"
            stroke="#dcd9ce"
            strokeWidth="0.18"
          />
          <rect
            x={midCorrX - midCorridor.uLen / 2}
            y={midCorrZ - midCorridor.d / 2}
            width={midCorridor.uLen}
            height={midCorridor.d}
            transform={`rotate(${(midAngle * 180) / Math.PI} ${midCorrX} ${midCorrZ})`}
            fill="#ffffff"
            stroke="#dcd9ce"
            strokeWidth="0.18"
          />
          <rect
            x={bWing.x - bWing.w / 2 - 1}
            y="6.3"
            width={bWing.w + 2}
            height="2.6"
            fill="#ffffff"
            stroke="#dcd9ce"
            strokeWidth="0.18"
          />

          {/* Floor Rooms */}
          {rooms.map((r) => {
            const isDest = destination?.id === r.id;
            const isStart = route?.from?.id === r.id;
            const rotDeg = (-r.rotY * 180) / Math.PI;
            const shortName = r.roomNumber.length > 7 ? r.roomNumber.slice(0, 7) : r.roomNumber;
            return (
              <g key={r.id} transform={`translate(${r.position[0]} ${r.position[2]}) rotate(${rotDeg})`}>
                <rect
                  x={-r.size[0] / 2}
                  y={-r.size[1] / 2}
                  width={r.size[0]}
                  height={r.size[1]}
                  rx="0.4"
                  fill={isDest ? '#fef3c7' : isStart ? '#dcfce7' : '#ffffff'}
                  stroke={isDest ? '#14161b' : isStart ? '#10b981' : '#dcd9ce'}
                  strokeWidth={isDest || isStart ? '0.45' : '0.18'}
                />
                <text
                  x="0"
                  y="0.35"
                  fill="#14161b"
                  fontSize={Math.max(0.85, Math.min(1.5, Math.min(r.size[0], r.size[1]) * 0.25))}
                  fontWeight={isDest || isStart ? '800' : '600'}
                  textAnchor="middle"
                >
                  {shortName}
                </text>
              </g>
            );
          })}

          {/* Pastel Circular Connectors (Reference Pin Aesthetic) */}
          {verticalConnectors.map((vc) => (
            <g key={vc.id} transform={`translate(${vc.x} ${vc.z})`}>
              <circle
                r={vc.type === 'lift' ? 1.2 : 0.95}
                fill={vc.type === 'lift' ? '#38bdf8' : '#fbbf24'}
                stroke="#ffffff"
                strokeWidth="0.3"
              />
              <text
                x="0"
                y="0.35"
                fill="#14161b"
                fontSize="0.82"
                fontWeight="800"
                textAnchor="middle"
              >
                {vc.type === 'lift' ? 'L' : 'S'}
              </text>
            </g>
          ))}

          {/* Remaining Route Polyline (Crisp Obsidian Charcoal with White Halo) */}
          {remainingSegments.map((pts, i) => (
            <g key={`rem-${i}`}>
              <polyline
                points={pts}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={pts}
                fill="none"
                stroke="#14161b"
                strokeWidth="1.05"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}

          {/* Completed Route Segment */}
          {completedSegments.map((pts, i) => (
            <g key={`comp-${i}`}>
              <polyline
                points={pts}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={pts}
                fill="none"
                stroke="#10b981"
                strokeWidth="0.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1.2 0.8"
              />
            </g>
          ))}

          {/* Directional Route Chevrons */}
          {arrowMarkers.map((a, idx) => (
            <g key={`arr-${idx}`} transform={`translate(${a.x} ${a.z}) rotate(${a.deg})`}>
              <path
                d="M -0.45 -0.42 L 0.55 0 L -0.45 0.42"
                fill="none"
                stroke="#ffffff"
                strokeWidth="0.34"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}

          {/* Floor Transition Pill */}
          {transitionBadges.map((t, idx) => (
            <g key={`tr-${idx}`} transform={`translate(${t.x} ${t.z - 2.1})`}>
              <rect x="-3.4" y="-1.1" width="6.8" height="2.1" rx="1.05" fill="#14161b" />
              <text x="0" y="0.35" fill="#ffffff" fontSize="0.92" fontWeight="700" textAnchor="middle">
                {t.label}
              </text>
            </g>
          ))}

          {/* Emerald Start Dot */}
          {startNode && startNode.floorId === viewFloorId && (
            <g transform={`translate(${startNode.position[0]} ${startNode.position[2]})`}>
              <circle r="1.45" fill="#34d399" stroke="#ffffff" strokeWidth="0.45" />
              <text x="0" y="0.45" fill="#14161b" fontSize="1.1" fontWeight="800" textAnchor="middle">
                S
              </text>
            </g>
          )}

          {/* Azure Blue Pulsing "You" Step Marker */}
          {activeStepPos && (
            <g transform={`translate(${activeStepPos[0]} ${activeStepPos[2]})`}>
              <circle r="3.1" fill="#2563eb" fillOpacity="0.2" />
              <circle r="1.55" fill="#2563eb" stroke="#ffffff" strokeWidth="0.45" />
              <g transform={`rotate(${headingDeg})`}>
                <path d="M -0.45 -0.45 L 0.9 0 L -0.45 0.45 Z" fill="#ffffff" />
              </g>
            </g>
          )}

          {/* Pink / Charcoal Destination Circle Pin */}
          {endNode && endNode.floorId === viewFloorId && (
            <g transform={`translate(${endNode.position[0]} ${endNode.position[2] - 1.2})`}>
              <circle cx="0" cy="-1.1" r="1.65" fill="#f472b6" stroke="#ffffff" strokeWidth="0.45" />
              <circle cx="0" cy="-1.1" r="0.6" fill="#14161b" />
            </g>
          )}
        </svg>

        {/* Bottom-left Origin / Destination Floating Pill */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex max-w-[75%] flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#14161b] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
            <span className="max-w-[110px] truncate">{startLabel || route?.from?.roomNumber || 'Start'}</span>
            <span className="text-[#868c98]">→</span>
            <span className="h-2 w-2 rounded-full bg-[#f472b6]" />
            <span className="max-w-[90px] truncate font-bold">{destination?.roomNumber || 'Dest'}</span>
          </div>
        </div>

        {/* Right Floating Circular Zoom & Center Controls */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              setFloorOverride(null);
              setZoom(1.35);
              setPanState({ stepIndex: activeStepIndex, x: 0, y: 0 });
            }}
            aria-label="Center on current step"
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
              followStep
                ? 'bg-[#14161b] text-white'
                : 'bg-white/95 text-[#14161b]'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.5, z + 0.35))}
            aria-label="Zoom in route map"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#14161b] shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setFloorOverride({ stepIndex: activeStepIndex, floorId: viewFloorId, follow: false });
              setZoom((z) => Math.max(0.85, z - 0.35));
            }}
            aria-label="Zoom out route map"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#14161b] shadow-sm"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>

        {viewFloorId !== activeStepFloor && (
          <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#14161b]/90 px-2.5 py-1 text-[10px] font-semibold text-white">
            <ArrowUpDown className="h-3 w-3 text-sky-300" />
            <span>Previewing {getFloorShortLabel(viewFloorId)}</span>
          </div>
        )}
      </div>

      {/* Minimal Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.04] bg-white px-4 py-2 text-[10.5px] text-[#6e7480]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#34d399]" /> Start
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2563eb]" /> You
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#f472b6]" /> Dest
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="font-bold text-[#14161b]">L</span> Lift
          </span>
        </div>
        <span className="inline-flex items-center gap-1">
          <Layers className="h-3 w-3" /> Drag to pan
        </span>
      </div>
    </div>
  );
}
