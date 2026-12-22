'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Compass,
  Info,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  getAllFloors,
  getBuildingInfo,
  getLocationById,
  getLocationsByFloor,
  searchLocations,
} from '@/features/campus/services/locationService';
import { getTouchpointsByFloor } from '@/features/campus/services/touchpointService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import { PLAN_CALIBRATION } from '@/features/campus/utils/planCalibration';
import {
  calculateAndSetRoute,
  setStartingLocation,
  useAppSelector,
} from '@/features/campus/systems/AppNavigationStore';
import MobileAppShell from '@/components/app/MobileAppShell';

const LIGHT_TYPE_FILL = {
  Classroom: '#dbeafe',
  Laboratory: '#ccfbf1',
  Studio: '#ede9fe',
  Admin: '#fef3c7',
  Library: '#e0f2fe',
  Seminar: '#ffe4e6',
  Workshop: '#e0e7ff',
  Tutorial: '#cffafe',
  Amenity: '#dcfce7',
  Entrance: '#dbeafe',
};

const LIGHT_TYPE_STROKE = {
  Classroom: '#2563eb',
  Laboratory: '#0d9488',
  Studio: '#7c3aed',
  Admin: '#d97706',
  Library: '#0284c7',
  Seminar: '#e11d48',
  Workshop: '#4338ca',
  Tutorial: '#0891b2',
  Amenity: '#16a34a',
  Entrance: '#1d4ed8',
};

function CampusPlansInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const building = useMemo(() => getBuildingInfo(), []);
  const floors = useMemo(() => getAllFloors(), []);

  const route = useAppSelector((s) => s.route);
  const startLocationId = useAppSelector((s) => s.startLocationId);

  const initialFloor = searchParams.get('floor') || 'ground';
  const [selectedTab, setSelectedTab] = useState(initialFloor); // 'overview' | floorId
  const [boardMode, setBoardMode] = useState('vector'); // 'vector' | 'pdf' | 'traced'
  const [showQRTouchpoints, setShowQRTouchpoints] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(() => {
    const rid = searchParams.get('room');
    return rid ? getLocationById(rid) : null;
  });
  const [fullscreen, setFullscreen] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const svgRef = useRef(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || boardMode !== 'vector') return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.75, Math.min(3.4, z + (e.deltaY < 0 ? 0.2 : -0.2))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [boardMode]);

  const activeFloorId = selectedTab === 'overview' ? 'ground' : selectedTab;
  const rooms = useMemo(
    () => getLocationsByFloor(activeFloorId).filter((r) => !r.isVirtual),
    [activeFloorId]
  );
  const touchpoints = useMemo(
    () => getTouchpointsByFloor(activeFloorId),
    [activeFloorId]
  );

  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchLocations(searchQuery, { limit: 8 });
  }, [searchQuery]);

  const { footprint, verticalConnectors } = building;
  const { midOrigin, midAngle, midCorridor, aWingCorridor, coreHub, bWing } = footprint;
  const midCorrX =
    midOrigin[0] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.cos(midAngle) -
    midCorridor.vCenter * Math.sin(midAngle);
  const midCorrZ =
    midOrigin[1] +
    (midCorridor.uStart + midCorridor.uLen / 2) * Math.sin(midAngle) +
    midCorridor.vCenter * Math.cos(midAngle);

  const routeSegments = useMemo(() => {
    if (!route?.ok || !route.nodes?.length) return [];
    const segs = [];
    let curr = [];
    for (const n of route.nodes) {
      if (n.floorId === activeFloorId) {
        curr.push(`${n.position[0]},${n.position[2]}`);
      } else if (curr.length > 0) {
        segs.push(curr.join(' '));
        curr = [];
      }
    }
    if (curr.length > 0) segs.push(curr.join(' '));
    return segs;
  }, [route, activeFloorId]);

  const vbW = 108 / zoom;
  const vbH = 64 / zoom;
  const vbX = -51 + (108 - vbW) / 2 - pan.x;
  const vbY = -17 + (64 - vbH) / 2 - pan.y;

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e) => {
    movedRef.current = false;
    dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.hypot(dx, dy) > 4) movedRef.current = true;
    const scale = vbW / 760;
    setPan({
      x: dragRef.current.px + dx * scale,
      y: dragRef.current.py + dy * scale,
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const startLoc = getLocationById(startLocationId);

  return (
    <MobileAppShell hideBottomNav={fullscreen}>
      <div className={`mx-auto flex max-w-5xl flex-col ${fullscreen ? 'fixed inset-0 z-50 bg-[#f5f7fc] p-3' : 'px-4 pb-6 pt-4 sm:px-6 sm:pt-5'}`}>
        {/* Top Plan Header */}
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
              {building.shortName} · Architectural Plans
            </div>
            <h1 className="font-serif text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#14161b] sm:text-2xl">
              {selectedTab === 'overview'
                ? 'Full Campus Overview'
                : `${getFloorLabel(activeFloorId)} Plan`}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowQRTouchpoints((v) => !v)}
              aria-label="Toggle QR touchpoints"
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold shadow-xs transition ${
                showQRTouchpoints
                  ? 'bg-[#14161b] text-white'
                  : 'border border-black/[0.05] bg-white text-[#14161b]'
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">QR Points</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLegend((v) => !v)}
              aria-label="Toggle plan legend"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-black/[0.05] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161b] shadow-xs hover:bg-slate-50"
            >
              <Info className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Legend</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label="Toggle fullscreen plan"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-black/[0.05] bg-white text-[#14161b] shadow-xs hover:bg-slate-50"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Search & Drawing Mode Controls */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <div className="flex items-center gap-2 rounded-full border border-black/[0.05] bg-white px-4 py-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
              <Search className="h-4 w-4 text-[#14161b]" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to room (e.g. 203, 113, 609)..."
                className="min-h-[28px] w-full bg-transparent text-xs font-medium text-[#14161b] placeholder:text-[#868c98] focus:outline-none sm:text-sm"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-[#14161b]">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {searchMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-30 max-h-60 overflow-y-auto rounded-[22px] border border-black/[0.05] bg-white p-1.5 shadow-xl">
                {searchMatches.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setSelectedTab(loc.floorId);
                      setBoardMode('vector');
                      setSelectedRoom(loc);
                      setSearchQuery('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#f5f7fc]"
                  >
                    <span className="font-semibold text-[#14161b]">
                      {loc.roomNumber} · {loc.name}
                    </span>
                    <span className="text-[#6e7480]">{getFloorLabel(loc.floorId)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="inline-flex self-start rounded-full border border-black/[0.05] bg-white p-1 text-xs font-semibold shadow-xs">
            {[
              { id: 'vector', label: 'Interactive' },
              { id: 'traced', label: 'Traced SVG' },
              { id: 'pdf', label: 'AICTE PDF' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBoardMode(m.id)}
                className={`rounded-full px-3 py-1.5 transition ${
                  boardMode === m.id ? 'bg-[#14161b] text-white' : 'text-[#6e7480] hover:text-[#14161b]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Floor Switcher Strip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedTab('overview');
              setBoardMode('vector');
              resetView();
            }}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              selectedTab === 'overview'
                ? 'border-[#14161b] bg-[#14161b] text-white'
                : 'border-black/[0.06] bg-white text-[#14161b] hover:bg-slate-50'
            }`}
          >
            <span className="sm:hidden">Site</span>
            <span className="hidden sm:inline">Campus Overview</span>
          </button>
          {floors.map((fl) => (
            <button
              key={fl.id}
              type="button"
              onClick={() => {
                setSelectedTab(fl.id);
                setSelectedRoom(null);
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                selectedTab === fl.id
                  ? 'border-[#14161b] bg-[#14161b] text-white'
                  : 'border-black/[0.06] bg-white text-[#14161b] hover:bg-slate-50'
              }`}
            >
              <span className="sm:hidden">{fl.shortLabel === 'G' ? 'G' : `F${fl.shortLabel}`}</span>
              <span className="hidden sm:inline">{fl.shortLabel === 'G' ? 'Ground' : `Floor ${fl.shortLabel}`}</span>
            </button>
          ))}
        </div>

        {/* Architectural Drawing Plan Board */}
        <div
          className={`relative mt-2.5 overflow-hidden rounded-[24px] border border-black/[0.05] bg-[#f4f3ee] shadow-[0_8px_28px_rgba(15,23,42,0.08)] ${
            fullscreen
              ? 'min-h-0 flex-1'
              : selectedRoom
              ? 'h-[31vh] min-h-[210px] sm:h-[54vh]'
              : 'h-[40vh] min-h-[260px] sm:h-[58vh]'
          }`}
        >
          {/* Plan Title & Scale Metadata Bar */}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1c232d] shadow-xs">
              {selectedTab === 'overview' ? 'CAMPUS SITE' : getFloorLabel(activeFloorId).toUpperCase()}
            </span>
            <span className="rounded-lg border border-slate-200 bg-white/95 px-2 py-1 text-[10px] font-medium text-slate-600 shadow-xs">
              Scale 1:1 m ({PLAN_CALIBRATION.pixelsPerMetre} px/m)
            </span>
          </div>

          {/* North Indicator */}
          <div className="pointer-events-none absolute right-3 top-3 z-10 flex h-9 w-9 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-[10px] font-extrabold text-slate-700 shadow-xs">
            <Compass className="h-3.5 w-3.5 text-[#1d4ed8]" />
            <span>N ↑</span>
          </div>

          {/* Zoom / Reset Controls (Available across Interactive, Traced SVG & AICTE PDF modes) */}
          <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.4, z + 0.35))}
              aria-label="Zoom in"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, z - 0.35))}
              aria-label="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Fit to screen"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {boardMode === 'vector' ? (
            <svg
              ref={svgRef}
              viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full touch-none bg-[#fafaf8] cursor-grab active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              {/* Subtle architectural drafting grid */}
              <g stroke="#e5e7eb" strokeWidth="0.12">
                {Array.from({ length: 24 }).map((_, i) => (
                  <line key={`vx-${i}`} x1={-48 + i * 5} y1="-22" x2={-48 + i * 5} y2="48" />
                ))}
                {Array.from({ length: 16 }).map((_, i) => (
                  <line key={`hz-${i}`} x1="-55" y1={-20 + i * 5} x2="62" y2={-20 + i * 5} />
                ))}
              </g>

              {/* Campus Site Perimeter, Pathways, Lawn & Facilities */}
              <g>
                <rect x="-50" y="-16" width="108" height="60.5" fill="#f3f4f0" stroke="#9ca3af" strokeWidth="0.35" />
                {/* Lawn & Sports Turf */}
                <rect x="-9" y="20" width="38" height="24" rx="0.6" fill="#e4eedc" stroke="#a3be8c" strokeWidth="0.18" />
                <rect x="38.5" y="20" width="19" height="24" rx="0.6" fill="#e4eedc" stroke="#a3be8c" strokeWidth="0.18" />
                <rect x="-42" y="24.5" width="28" height="17" rx="0.6" fill="#d9ead3" stroke="#5b9a47" strokeWidth="0.25" />
                <text x="-28" y="33.5" fill="#2e6b27" fontSize="1.6" fontWeight="700" textAnchor="middle">
                  SPORTS TURF
                </text>
                {/* Driveway & Gate Road */}
                <rect x="-37" y="9.6" width="93" height="10.4" fill="#e5e7eb" />
                <rect x="29" y="10" width="9" height="35" fill="#d1d5db" />
                <circle cx="24.5" cy="28.5" r="2.1" fill="#ffffff" stroke="#64748b" strokeWidth="0.2" />
                <text x="24.5" y="32.2" fill="#475569" fontSize="1.0" fontWeight="600" textAnchor="middle">
                  Temple
                </text>
                <rect x="28" y="43.6" width="11" height="1.4" fill="#1d4ed8" />
                <text x="33.5" y="46.8" fill="#1d4ed8" fontSize="1.3" fontWeight="700" textAnchor="middle">
                  MAIN GATE
                </text>
              </g>

              {/* Wing Labels */}
              <text x="-29.5" y="19.5" fill="#475569" fontSize="1.4" fontWeight="800" textAnchor="middle">
                B-WING
              </text>
              <text x="27.5" y="-8.4" fill="#475569" fontSize="1.4" fontWeight="800" textAnchor="middle">
                A-WING
              </text>
              <text x="-9.5" y="-8.8" fill="#475569" fontSize="1.2" fontWeight="800" textAnchor="middle">
                CONNECTING WING
              </text>

              {/* Corridors */}
              <g fill="#f1f5f9" stroke="#64748b" strokeWidth="0.18">
                <rect x={bWing.x - bWing.w / 2 - 1} y="6.3" width={bWing.w + 2} height="2.6" />
                <rect
                  x={midCorrX - midCorridor.uLen / 2}
                  y={midCorrZ - midCorridor.d / 2}
                  width={midCorridor.uLen}
                  height={midCorridor.d}
                  transform={`rotate(${((midAngle * 180) / Math.PI).toFixed(1)} ${midCorrX} ${midCorrZ})`}
                />
                <rect x={coreHub.x - coreHub.w / 2} y={coreHub.z - coreHub.d / 2 + 2.2} width={coreHub.w} height={coreHub.d + 1.5} />
                <rect x={aWingCorridor.x - aWingCorridor.w / 2} y={aWingCorridor.z - aWingCorridor.d / 2} width={aWingCorridor.w} height={aWingCorridor.d} />
              </g>

              {/* Rooms */}
              {rooms.map((room) => {
                const [cx, , cz] = room.position;
                const [w, d] = room.size;
                const deg = (-(room.rotY || 0) * 180) / Math.PI;
                const isSel = selectedRoom?.id === room.id;
                const fill = isSel ? '#1d4ed8' : LIGHT_TYPE_FILL[room.type] || '#f1f5f9';
                const stroke = isSel ? '#0f172a' : LIGHT_TYPE_STROKE[room.type] || '#64748b';

                return (
                  <g
                    key={room.id}
                    transform={`rotate(${deg.toFixed(1)} ${cx} ${cz})`}
                    onClick={(e) => {
                      if (movedRef.current) return;
                      e.stopPropagation();
                      setSelectedRoom(room);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={cx - w / 2}
                      y={cz - d / 2}
                      width={w}
                      height={d}
                      rx="0.2"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSel ? 0.42 : 0.16}
                    />
                    <text
                      x={cx}
                      y={cz}
                      fill={isSel ? '#ffffff' : '#0f172a'}
                      fontSize={Math.min(1.25, Math.max(0.72, w * 0.25))}
                      fontWeight={isSel ? '800' : '700'}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {room.roomNumber}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Connectors (Stairs & Lifts) */}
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
                    <text x={vc.x} y={vc.z} fill="#ffffff" fontSize="0.82" fontWeight="800" textAnchor="middle" dominantBaseline="middle">
                      {vc.type === 'lift' ? 'LIFT' : 'ST'}
                    </text>
                  </g>
                );
              })}

              {/* Active Navigation Route Overlay */}
              {routeSegments.map((pts, idx) => (
                <polyline
                  key={`rseg-${idx}`}
                  points={pts}
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="0.55"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Verified Starting Location Marker */}
              {startLoc && startLoc.floorId === activeFloorId && (
                <g>
                  <circle cx={startLoc.position[0]} cy={startLoc.position[2]} r="1.05" fill="#16a34a" stroke="#ffffff" strokeWidth="0.28" />
                </g>
              )}

              {/* QR Touchpoint Markers */}
              {showQRTouchpoints &&
                touchpoints.map((tp) => (
                  <g
                    key={tp.touchpointId}
                    onClick={(e) => {
                      if (movedRef.current) return;
                      e.stopPropagation();
                      if (tp.locationId) {
                        const loc = getLocationById(tp.locationId);
                        if (loc) setSelectedRoom(loc);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle cx={tp.coordinates[0]} cy={tp.coordinates[2]} r="0.68" fill="#1d4ed8" stroke="#ffffff" strokeWidth="0.2" />
                  </g>
                ))}
            </svg>
          ) : (
            <div className="flex h-full w-full items-center justify-center overflow-auto bg-[#fafaf8] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  boardMode === 'traced'
                    ? `/plans/traced/${activeFloorId}.svg`
                    : `/plans/aligned/${activeFloorId}.jpg`
                }
                alt={`${getFloorLabel(activeFloorId)} ${boardMode} architectural drawing`}
                style={{
                  transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
                  transformOrigin: 'center center',
                }}
                className="max-h-full max-w-full rounded-lg border border-slate-200 object-contain shadow-xs transition-transform duration-150"
              />
            </div>
          )}

          {/* Architectural Legend Drawer */}
          {showLegend && (
            <div className="absolute left-3 right-14 top-12 z-20 max-w-xs rounded-xl border border-slate-200 bg-white/95 p-3 text-[11px] text-slate-700 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between font-bold text-[#1c232d]">
                <span>Architectural Legend</span>
                <button type="button" onClick={() => setShowLegend(false)} aria-label="Close legend">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-[#0284c7]" /> Main Lifts</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-[#d97706]" /> Staircases</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#1d4ed8]" /> QR Touchpoint</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#16a34a]" /> Start Point</span>
                <span className="flex items-center gap-1.5"><span className="h-1 w-3 bg-[#dc2626]" /> Active Route</span>
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                Based on official VPPCOE&amp;VA AICTE architectural plans (1:1 m horizontal calibration).
              </p>
            </div>
          )}
        </div>

        {/* Selected Room Bottom Action Card */}
        {selectedRoom && (
          <div className="mt-2.5 flex flex-col justify-between gap-2.5 rounded-[24px] border border-black/[0.05] bg-white p-3.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] sm:flex-row sm:items-center sm:p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#6e7480]">
                <span>{selectedRoom.type}</span>
                <span>·</span>
                <span>{getFloorLabel(selectedRoom.floorId)}</span>
                <span>·</span>
                <span>Wing {selectedRoom.wing}</span>
              </div>
              <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#14161b]">
                {selectedRoom.roomNumber} · {selectedRoom.name}
              </h2>
              <p className="mt-0.5 text-xs text-[#6e7480]">
                {selectedRoom.areaSqm > 0 ? `${selectedRoom.areaSqm} sq.m · ` : ''}
                Source: {selectedRoom.evidence}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStartingLocation(selectedRoom.id, { source: 'manual' })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#eceef4] px-3.5 py-2 text-xs font-bold text-[#14161b] hover:bg-slate-200"
              >
                <MapPin className="h-3.5 w-3.5 text-[#2563eb]" />
                <span>Set as Start</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  calculateAndSetRoute(selectedRoom.id);
                  router.push(`/navigate?to=${encodeURIComponent(selectedRoom.id)}`);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#14161b] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-black"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Navigate Here</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </MobileAppShell>
  );
}

export default function CampusPlansView() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f7f4] p-6 text-sm text-slate-600">Loading campus floor plans…</div>}>
      <CampusPlansInner />
    </Suspense>
  );
}
