'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Box,
  Compass,
  Cpu,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Palette,
  Plus,
  QrCode,
  Search,
  Trees,
  Utensils,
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
import {
  calculateAndSetRoute,
  setAppState,
  setStartingLocation,
  useAppSelector,
} from '@/features/campus/systems/AppNavigationStore';
import MobileAppShell from '@/components/app/MobileAppShell';

const CAMPUS_POIS = [
  { id: 'main-entrance', label: 'You · Main Gate', x: 33.5, z: 9.8, locId: 'main-entrance', floorId: 'all', color: '#2563eb' },
  { id: 'poi-turf', label: 'Turf Arena', x: -28, z: 33, locId: null, floorId: 'all', color: '#34d399' },
  { id: 'poi-temple', label: 'Saraswati Temple', x: 24.5, z: 28.5, locId: null, floorId: 'all', color: '#38bdf8' },
  { id: 'poi-workshop', label: 'Workshop 001', x: -29.5, z: 13.5, locId: 'room-001', floorId: 'ground', color: '#34d399' },
  { id: 'poi-canteen', label: 'Canteen 006-B', x: -2.2, z: -7.1, locId: 'room-006-b', floorId: 'ground', color: '#fbbf24' },
  { id: 'poi-library', label: 'Library 113', x: 28.5, z: -1.0, locId: 'room-113', floorId: 'floor-1', color: '#38bdf8' },
];

const QUICK_THUMBS = [
  { id: 'room-113', title: 'Library', img: '/919bb1_30bd33b88b4240f4b44c881a67d4dc52~mv2.webp' },
  { id: 'room-216', title: 'Seminar', img: '/vasantdada-patil-pratishthans-college-of-engineering-visual-arts-mumbai-214531.webp' },
  { id: 'room-016', title: 'Reception', bg: 'from-[#1d4ed8] to-[#0f766e]' },
  { id: 'room-402', title: 'Visual Arts', bg: 'from-[#6d28d9] to-[#ec4899]' },
];

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All', icon: Compass },
  { id: 'Classroom', label: 'Rooms', icon: Layers },
  { id: 'Laboratory', label: 'Labs', icon: Cpu },
  { id: 'Studio', label: 'Arts', icon: Palette },
  { id: 'Library', label: 'Library', icon: BookOpen },
  { id: 'Amenity', label: 'Cafés', icon: Utensils },
  { id: 'outdoor', label: 'Outdoor', icon: Trees },
];

const ROOM_PIN_COLOR = {
  Library: '#38bdf8',
  Laboratory: '#34d399',
  Amenity: '#fbbf24',
  Studio: '#f472b6',
  Seminar: '#f472b6',
  Admin: '#93c5fd',
  Classroom: '#bae6fd',
  Workshop: '#34d399',
};

export default function LiveMapView() {
  const router = useRouter();
  const building = useMemo(() => getBuildingInfo(), []);
  const floors = useMemo(() => getAllFloors(), []);

  const route = useAppSelector((s) => s.route);
  const destinationLocationId = useAppSelector((s) => s.destinationLocationId);
  const startLocationId = useAppSelector((s) => s.startLocationId);
  const gps = useAppSelector((s) => s.gps);

  const [activeFloorId, setActiveFloorId] = useState('ground');
  const [layer, setLayer] = useState('campus');
  const [category, setCategory] = useState('all');
  const [showTouchpoints, setShowTouchpoints] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedLoc, setSelectedLoc] = useState(() =>
    destinationLocationId ? getLocationById(destinationLocationId) : null
  );

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const svgRef = useRef(null);
  const gmapContainerRef = useRef(null);

  const hasGoogleKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || layer !== 'campus') return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.75, Math.min(3.4, z + (e.deltaY < 0 ? 0.2 : -0.2))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [layer]);

  useEffect(() => {
    if (layer !== 'google-outdoor' || !hasGoogleKey || !gmapContainerRef.current) return;
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const initMap = () => {
      if (!window.google?.maps || !gmapContainerRef.current) return;
      const center = { lat: 19.0504, lng: 72.8783 };
      const map = new window.google.maps.Map(gmapContainerRef.current, {
        center: gps.lat && gps.lng ? { lat: gps.lat, lng: gps.lng } : center,
        zoom: 18,
        mapTypeControl: false,
        streetViewControl: false,
      });
      new window.google.maps.Marker({ position: center, map, title: building.name });
      if (gps.lat && gps.lng) {
        new window.google.maps.Marker({
          position: { lat: gps.lat, lng: gps.lng },
          map,
          title: 'Your GPS Position',
        });
      }
    };
    if (window.google?.maps) {
      initMap();
      return;
    }
    if (document.getElementById('vpp-gmaps-script')) return;
    const s = document.createElement('script');
    s.id = 'vpp-gmaps-script';
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    s.async = true;
    s.onload = initMap;
    document.head.appendChild(s);
  }, [layer, hasGoogleKey, gps.lat, gps.lng, building.name]);

  const rooms = useMemo(
    () => getLocationsByFloor(activeFloorId).filter((r) => !r.isVirtual),
    [activeFloorId]
  );
  const touchpoints = useMemo(() => getTouchpointsByFloor(activeFloorId), [activeFloorId]);
  const searchMatches = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, { limit: 8 });
  }, [query]);

  const startLoc = getLocationById(startLocationId);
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

  const requestGPS = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setAppState({ gps: { ...gps, status: 'unavailable' } });
      return;
    }
    setAppState({ gps: { ...gps, status: 'requesting' } });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAppState({
          gps: {
            status: 'granted',
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
            updatedAt: Date.now(),
          },
        });
      },
      () => {
        setAppState({ gps: { ...gps, status: 'denied' } });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const vbW = 112 / zoom;
  const vbH = 68 / zoom;
  const vbX = -52 + (112 - vbW) / 2 - pan.x;
  const vbY = -18 + (68 - vbH) / 2 - pan.y;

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

  const activePin = selectedLoc || route?.to || null;

  return (
    <MobileAppShell>
      <div className="relative h-[calc(100dvh-5.5rem)] w-full overflow-hidden bg-[#f4f3ee] sm:h-[calc(100dvh-6rem)]">
        {/* TOP FLOATING SEARCH BAR + CATEGORY CHIPS (Reference Right Phone) */}
        <header className="pointer-events-none absolute left-3 right-3 top-3 z-20 mx-auto max-w-xl space-y-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="relative flex-1">
              <div className="flex items-center gap-2 rounded-full border border-black/[0.04] bg-white px-4 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.1)]">
                <Search className="h-4 w-4 shrink-0 text-[#14161b]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search room or just ask"
                  className="w-full bg-transparent text-[13px] font-medium text-[#14161b] placeholder:text-[#868c98] focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear map search" className="text-slate-400">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-30 max-h-60 overflow-y-auto rounded-[22px] border border-black/[0.05] bg-white p-1.5 shadow-[0_14px_38px_rgba(15,23,42,0.14)]">
                  {searchMatches.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setActiveFloorId(loc.floorId);
                        setSelectedLoc(loc);
                        setLayer('campus');
                        setQuery('');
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

            <button
              type="button"
              onClick={requestGPS}
              aria-label="Locate me with GPS"
              title="Locate me outdoors"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/[0.04] shadow-[0_8px_24px_rgba(15,23,42,0.1)] transition ${
                gps.status === 'granted' ? 'bg-[#2563eb] text-white' : 'bg-white text-[#14161b]'
              }`}
            >
              <Crosshair className="h-4 w-4" />
            </button>
          </div>

          {/* Dark Charcoal Category Filter Chips */}
          <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {CATEGORY_FILTERS.map((cat) => {
              const Icon = cat.icon;
              const isOutdoor = cat.id === 'outdoor';
              const isActive = isOutdoor ? layer === 'google-outdoor' : layer === 'campus' && category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (isOutdoor) {
                      setLayer((l) => (l === 'campus' ? 'google-outdoor' : 'campus'));
                    } else {
                      setLayer('campus');
                      setCategory(cat.id);
                    }
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold shadow-sm transition ${
                    isActive
                      ? 'bg-[#14161b] text-white ring-2 ring-[#2563eb]/60'
                      : 'bg-[#1c2026]/90 text-white/90 hover:bg-[#14161b]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{isOutdoor && layer === 'google-outdoor' ? 'Outdoor Map' : cat.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* FULL-BLEED MAP CANVAS */}
        <div className="relative h-full w-full">
          {layer === 'google-outdoor' ? (
            hasGoogleKey ? (
              <div ref={gmapContainerRef} className="h-full w-full" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-[#f4f3ee] p-6 pt-24 text-center">
                <div className="max-w-md rounded-[26px] border border-black/[0.05] bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.1)]">
                  <Compass className="mx-auto h-8 w-8 text-[#2563eb]" />
                  <h2 className="mt-2 font-serif text-xl font-bold text-[#14161b]">
                    Outdoor Directions to VPPCOE&amp;VA
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6e7480]">
                    Plot C.T.S. No. 126/1, Eastern Express Highway, Padmabhushan Vasantdada Patil Marg, Sion, Mumbai – 400022.
                    {gps.status === 'granted' && gps.lat
                      ? ` Your GPS: ${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)} (±${gps.accuracy} m).`
                      : ''}
                  </p>
                  <p className="mt-2 text-[11px] text-[#868c98]">
                    Interactive outdoor route tiles load automatically when the campus map service is enabled, or open Google Maps turn-by-turn directions below.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Vasantdada+Patil+Pratishthan%27s+College+of+Engineering+%26+Visual+Arts+Sion+Mumbai"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#14161b] px-4 py-2.5 text-xs font-bold text-white hover:bg-black"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open in Google Maps</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setLayer('campus')}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#eceef4] px-4 py-2.5 text-xs font-semibold text-[#14161b] hover:bg-slate-200"
                    >
                      <span>Indoor Map</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          ) : (
            <svg
              ref={svgRef}
              viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full touch-none bg-[#f4f3ee] cursor-grab active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              {/* Warm Parchment Campus Ground */}
              <rect x="-120" y="-80" width="260" height="180" fill="#f4f3ee" />
              <rect x="-50" y="-16" width="108" height="60.5" fill="#efede6" stroke="#dcd9ce" strokeWidth="0.25" />

              {/* Roads & Lawn */}
              <rect x="-70" y="45" width="200" height="9" fill="#ffffff" />
              <text x="10" y="50.2" fill="#868c98" fontSize="1.5" fontWeight="600" textAnchor="middle">
                Padmabhushan Vasantdada Patil Marg
              </text>
              <rect x="-9" y="20" width="38" height="24" rx="1" fill="#e1ecd8" />
              <rect x="38.5" y="20" width="19" height="24" rx="1" fill="#e1ecd8" />
              <rect x="-42" y="24.5" width="28" height="17" rx="1" fill="#cde5c1" stroke="#86efac" strokeWidth="0.2" />
              <rect x="-37" y="9.6" width="93" height="10.4" fill="#ffffff" />
              <rect x="29" y="10" width="9" height="35" fill="#ffffff" />

              {/* Building Corridors */}
              <g fill="#ffffff" stroke="#dcd9ce" strokeWidth="0.18">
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

              {/* Rooms + Circular Pastel Category Dots */}
              {rooms.map((room) => {
                const [cx, , cz] = room.position;
                const [w, d] = room.size;
                const deg = (-(room.rotY || 0) * 180) / Math.PI;
                const isSel = activePin?.id === room.id;
                const matchesCat = category === 'all' || room.type === category;
                const pinCol = ROOM_PIN_COLOR[room.type] || '#93c5fd';
                return (
                  <g
                    key={room.id}
                    opacity={matchesCat ? 1 : 0.35}
                    onClick={(e) => {
                      if (movedRef.current) return;
                      e.stopPropagation();
                      setSelectedLoc(room);
                    }}
                    className="cursor-pointer"
                  >
                    <g transform={`rotate(${deg.toFixed(1)} ${cx} ${cz})`}>
                      <rect
                        x={cx - w / 2}
                        y={cz - d / 2}
                        width={w}
                        height={d}
                        rx="0.35"
                        fill={isSel ? '#fef3c7' : '#ffffff'}
                        stroke={isSel ? '#14161b' : '#dcd9ce'}
                        strokeWidth={isSel ? 0.38 : 0.16}
                      />
                    </g>
                    {matchesCat && category !== 'all' && (
                      <circle cx={cx} cy={cz - d / 2 + 0.5} r="0.85" fill={pinCol} stroke="#ffffff" strokeWidth="0.22" />
                    )}
                    <text
                      x={cx}
                      y={cz}
                      fill="#14161b"
                      stroke="#ffffff"
                      strokeWidth="0.18"
                      paintOrder="stroke"
                      fontSize={Math.min(1.22, Math.max(0.75, w * 0.25))}
                      fontWeight={isSel ? '800' : '700'}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {room.roomNumber}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Connectors */}
              {verticalConnectors.map((vc) => (
                <circle
                  key={vc.id}
                  cx={vc.x}
                  cy={vc.z}
                  r={vc.type === 'lift' ? 0.95 : 0.7}
                  fill={vc.type === 'lift' ? '#38bdf8' : '#fbbf24'}
                  stroke="#ffffff"
                  strokeWidth="0.25"
                />
              ))}

              {/* Reference-Style Circular POIs with Crisp Labels */}
              {CAMPUS_POIS.filter((poi) => poi.floorId === 'all' || poi.floorId === activeFloorId).map((poi) => (
                <g
                  key={poi.id}
                  onClick={(e) => {
                    if (movedRef.current || !poi.locId) return;
                    e.stopPropagation();
                    const loc = getLocationById(poi.locId);
                    if (loc) {
                      setActiveFloorId(loc.floorId);
                      setSelectedLoc(loc);
                    }
                  }}
                  className={poi.locId ? 'cursor-pointer' : ''}
                >
                  {poi.id === 'main-entrance' && (
                    <circle cx={poi.x} cy={poi.z} r="2.6" fill="#2563eb" fillOpacity="0.18" />
                  )}
                  <circle cx={poi.x} cy={poi.z} r="1.25" fill={poi.color} stroke="#ffffff" strokeWidth="0.35" />
                  <text
                    x={poi.x + 1.8}
                    y={poi.z + 0.35}
                    fill="#14161b"
                    stroke="#f4f3ee"
                    strokeWidth="0.3"
                    paintOrder="stroke"
                    fontSize="1.15"
                    fontWeight="700"
                    textAnchor="start"
                  >
                    {poi.label}
                  </text>
                </g>
              ))}

              {/* QR Touchpoint Dots */}
              {showTouchpoints &&
                touchpoints.map((tp) => (
                  <circle
                    key={tp.touchpointId}
                    cx={tp.coordinates[0]}
                    cy={tp.coordinates[2]}
                    r="0.52"
                    fill="#14161b"
                    stroke="#ffffff"
                    strokeWidth="0.18"
                  />
                ))}

              {/* Route Overlay */}
              {routeSegments.map((pts, idx) => (
                <polyline
                  key={`mseg-${idx}`}
                  points={pts}
                  fill="none"
                  stroke="#14161b"
                  strokeWidth="0.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Verified Starting Pin */}
              {startLoc && startLoc.floorId === activeFloorId && (
                <circle
                  cx={startLoc.position[0]}
                  cy={startLoc.position[2]}
                  r="1.15"
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth="0.32"
                />
              )}

              {/* Active Pin Circle Marker */}
              {activePin && activePin.floorId === activeFloorId && (
                <g transform={`translate(${activePin.position[0]}, ${activePin.position[2] - 1.25})`}>
                  <line x1="0" y1="0" x2="0" y2="-2.4" stroke="#14161b" strokeWidth="0.32" />
                  <circle cx="0" cy="-3.0" r="1.45" fill="#f472b6" stroke="#ffffff" strokeWidth="0.32" />
                </g>
              )}
            </svg>
          )}

          {/* Right Map Controls (Hidden on Outdoor fallback card) */}
          {(layer === 'campus' || hasGoogleKey) && (
            <div className="absolute right-3 top-28 z-10 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setShowTouchpoints((v) => !v)}
                aria-label="Toggle QR touchpoints"
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.05] shadow-md transition ${
                  showTouchpoints ? 'bg-[#14161b] text-white' : 'bg-white text-[#14161b]'
                }`}
              >
                <QrCode className="h-4 w-4" />
              </button>
              {layer === 'campus' && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3.4, z + 0.35))}
                    aria-label="Zoom in"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.05] bg-white text-[#14161b] shadow-md"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.75, z - 0.35))}
                    aria-label="Zoom out"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.05] bg-white text-[#14161b] shadow-md"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </>
              )}
              <Link
                href="/campus"
                aria-label="Open 3D Campus"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.05] bg-white text-[#14161b] shadow-md"
              >
                <Box className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* ELEVATED WHITE BOTTOM SHEET (Exact Reference Right Phone Aesthetic) */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 mx-auto max-w-lg">
            {activePin ? (
              <div className="pointer-events-auto rounded-[28px] border border-black/[0.05] bg-white p-4 shadow-[0_-8px_36px_rgba(15,23,42,0.14)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e7480]">
                      {getFloorLabel(activePin.floorId)} · Wing {activePin.wing} · {activePin.type}
                    </div>
                    <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#14161b]">
                      {activePin.roomNumber} · {activePin.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLoc(null)}
                    aria-label="Close selected location"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f5f9] text-[#6e7480] hover:text-[#14161b]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Floor Switcher Row */}
                <div className="mt-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {floors.map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setActiveFloorId(fl.id)}
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        activeFloorId === fl.id
                          ? 'bg-[#14161b] text-white'
                          : 'bg-[#f0f2f7] text-[#6e7480] hover:text-[#14161b]'
                      }`}
                    >
                      {fl.shortLabel}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      calculateAndSetRoute(activePin.id);
                      router.push(`/navigate?to=${encodeURIComponent(activePin.id)}`);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#14161b] px-5 text-xs font-bold text-white shadow-sm hover:bg-black"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Navigate Here</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStartingLocation(activePin.id, { source: 'manual' })}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#eceef4] px-3.5 text-xs font-bold text-[#14161b] hover:bg-slate-200"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#2563eb]" />
                    <span>Set Start</span>
                  </button>
                  <Link
                    href={`/plans?floor=${encodeURIComponent(activePin.floorId)}&room=${encodeURIComponent(activePin.id)}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#eceef4] px-3.5 text-xs font-bold text-[#14161b] hover:bg-slate-200"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Plan</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="pointer-events-auto rounded-[28px] border border-black/[0.05] bg-white px-5 pb-4 pt-4 text-center shadow-[0_-8px_36px_rgba(15,23,42,0.14)]">
                <h2 className="font-serif text-[21px] font-bold leading-tight tracking-[-0.02em] text-[#14161b]">
                  Build a walk from here
                </h2>
                <p className="mt-1 text-xs text-[#6e7480]">
                  Tap a campus stop or pick any floor to explore rooms
                </p>

                {/* 4 Rounded Stop Thumbnails (Exact Reference Pattern) */}
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {QUICK_THUMBS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        const loc = getLocationById(t.id);
                        if (loc) {
                          setActiveFloorId(loc.floorId);
                          setSelectedLoc(loc);
                        }
                      }}
                      className="group relative aspect-square overflow-hidden rounded-[16px] bg-slate-900 shadow-xs"
                    >
                      {t.img ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={t.img} alt={t.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                      ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${t.bg}`} />
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1 py-1 text-[9.5px] font-bold text-white">
                        {t.title}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Floor Pill Bar */}
                <div className="mt-3 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar">
                  {floors.map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setActiveFloorId(fl.id)}
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
                        activeFloorId === fl.id
                          ? 'border-[#14161b] bg-[#14161b] text-white'
                          : 'border-black/[0.08] bg-white text-[#14161b] hover:bg-slate-50'
                      }`}
                    >
                      {fl.shortLabel === 'G' ? 'G' : `F${fl.shortLabel}`}
                    </button>
                  ))}
                </div>

                <Link
                  href="/navigate"
                  className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#14161b] px-5 text-xs font-bold text-white shadow-sm hover:bg-black"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Start guided campus walk</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </MobileAppShell>
  );
}
