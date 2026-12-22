'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Box,
  ChevronRight,
  MapPin,
  Mic,
  Navigation,
  Palette,
  QrCode,
  X,
} from 'lucide-react';
import {
  getBuildingInfo,
  getLocationById,
  searchLocations,
} from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { getFloorLabel, getFloorShortLabel } from '@/features/campus/utils/coordinates';
import {
  calculateAndSetRoute,
  setAppState,
  useAppSelector,
} from '@/features/campus/systems/AppNavigationStore';
import MobileAppShell from '@/components/app/MobileAppShell';
import CampusWelcomeSplash from '@/components/app/CampusWelcomeSplash';

const FEATURED_WALKS = [
  {
    id: 'walk-library',
    locId: 'room-113',
    duration: '~1 min',
    meta: 'First Floor',
    title: 'Library & Reading Hall',
    sub: 'A-Wing east wing · 404 sq.m',
    image: '/919bb1_30bd33b88b4240f4b44c881a67d4dc52~mv2.webp',
    gradient: 'from-black/75 via-black/30 to-transparent',
  },
  {
    id: 'walk-seminar',
    locId: 'room-216',
    duration: '~2 min',
    meta: 'Second Floor',
    title: 'Seminar 216 & Placement',
    sub: 'Starts via Main Lifts or A-Stair',
    image: '/vasantdada-patil-pratishthans-college-of-engineering-visual-arts-mumbai-214531.webp',
    gradient: 'from-black/80 via-black/35 to-transparent',
  },
  {
    id: 'walk-arts',
    locId: 'room-402',
    duration: '~2 min',
    meta: 'Fourth Floor',
    title: 'Visual Arts & Studios',
    sub: 'B-Wing Drawing Halls 402–412',
    image: null,
    bgClass: 'bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#1e1b4b]',
  },
  {
    id: 'walk-tour',
    href: '/campus?tour=1',
    duration: '7 stops',
    meta: '3D Tour',
    title: 'Campus Landmarks Tour',
    sub: 'Gate, Turf Arena, Temple & Wings',
    image: null,
    bgClass: 'bg-gradient-to-br from-[#0f172a] via-[#1d4ed8] to-[#0f766e]',
  },
];

function CampusGuideOrb() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0 rounded-full shadow-xs" aria-hidden="true">
      <defs>
        <linearGradient id="orbOcean" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill="url(#orbOcean)" />
      <path d="M6 15 C12 10, 18 14, 15 24 C12 29, 7 26, 6 15 Z" fill="#4ade80" opacity="0.92" />
      <path d="M23 9 C31 10, 35 19, 30 28 C25 32, 22 26, 23 19 Z" fill="#4ade80" opacity="0.92" />
      <rect x="10" y="15" width="9" height="5.5" rx="2.5" fill="#14161b" />
      <rect x="21" y="15" width="9" height="5.5" rx="2.5" fill="#14161b" />
      <line x1="19" y1="17" x2="21" y2="17" stroke="#14161b" strokeWidth="1.8" />
      <path d="M16 25 Q20 28 24 25" fill="none" stroke="#14161b" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function HomeView() {
  const router = useRouter();
  const building = useMemo(() => getBuildingInfo(), []);
  const startLocationId = useAppSelector((s) => s.startLocationId);
  const startLabel = useAppSelector((s) => s.startLabel);
  const activeRoute = useAppSelector((s) => s.route);
  const recentIds = useAppSelector((s) => s.recentLocationIds);
  const appEntered = useAppSelector((s) => s.appEntered);
  const reducedMotion = useAppSelector((s) => s.prefs.reducedMotion);

  const [query, setQuery] = useState('');
  const [exitingSplash, setExitingSplash] = useState(false);

  const handleEnterApp = () => {
    if (reducedMotion) {
      setAppState({ appEntered: true });
      return;
    }
    setExitingSplash(true);
    setTimeout(() => {
      setAppState({ appEntered: true });
      setExitingSplash(false);
    }, 320);
  };

  const startLocation = useMemo(() => getLocationById(startLocationId), [startLocationId]);
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, { limit: 10 });
  }, [query]);

  const recentLocations = useMemo(
    () => recentIds.map((id) => getLocationById(id)).filter(Boolean),
    [recentIds]
  );

  // Featured "Up next" route card (uses active route or Library 113 from current start)
  const featuredRoute = useMemo(() => {
    if (activeRoute?.ok && activeRoute.to) return activeRoute;
    const fallback = getNavigationRoute(startLocationId || 'main-entrance', 'room-113');
    return fallback?.ok ? fallback : null;
  }, [activeRoute, startLocationId]);

  const featuredDest = featuredRoute?.to || getLocationById('room-113');

  const startGuidedTo = (loc) => {
    calculateAndSetRoute(loc.id);
    router.push(`/navigate?to=${encodeURIComponent(loc.id)}`);
  };

  // Compute bounding box for mini parchment route thumbnail
  const miniRoutePoints = useMemo(() => {
    const nodes = featuredRoute?.nodes?.filter((n) => n.position) || [];
    if (nodes.length < 2) {
      return { pts: '20,86 48,68 72,42 88,24', start: [20, 86], mid: [48, 68], end: [88, 24] };
    }
    const xs = nodes.map((n) => n.position[0]);
    const zs = nodes.map((n) => n.position[2]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    const spanX = Math.max(8, maxX - minX);
    const spanZ = Math.max(8, maxZ - minZ);
    const mapped = nodes.map((n) => {
      const px = 18 + ((n.position[0] - minX) / spanX) * 68;
      const py = 20 + ((n.position[2] - minZ) / spanZ) * 66;
      return [Math.round(px), Math.round(py)];
    });
    const midIdx = Math.floor(mapped.length / 2);
    return {
      pts: mapped.map((p) => `${p[0]},${p[1]}`).join(' '),
      start: mapped[0],
      mid: mapped[midIdx],
      end: mapped[mapped.length - 1],
    };
  }, [featuredRoute]);

  const cleanStartName =
    startLabel ||
    (startLocation ? `${startLocation.roomNumber} · ${startLocation.name}` : 'Main Gate');

  if (!appEntered) {
    return (
      <MobileAppShell hideBottomNav>
        <CampusWelcomeSplash exiting={exitingSplash} onEnter={handleEnterApp} />
      </MobileAppShell>
    );
  }

  return (
    <MobileAppShell>
      <div className="mx-auto max-w-xl px-4 pb-6 pt-4 sm:px-6 sm:pt-6">
        {/* Top Greeting Header (Reference Left Phone Style) */}
        <header className={`flex items-center justify-between gap-3 ${reducedMotion ? '' : 'animate-vpp-fade-up'}`}>
          <div className="min-w-0">
            <h1 className="font-serif text-[27px] font-bold leading-[1.08] tracking-[-0.025em] text-[#14161b] sm:text-[31px]">
              Campus? Say less
            </h1>
            <p className="mt-0.5 truncate text-xs font-medium text-[#6e7480]">
              {building.shortName} · Sion, Mumbai · 111 verified rooms
            </p>
          </div>

          <Link
            href="/more"
            aria-label="Profile & preferences"
            className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_6px_18px_rgba(15,23,42,0.16)] transition hover:scale-105"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/profile.jpg"
              alt="User profile"
              className="h-full w-full object-cover"
            />
          </Link>
        </header>

        {/* Floating Pill Prompt & Voice Entry Bar */}
        <section
          className={`relative mt-4 ${reducedMotion ? '' : 'animate-vpp-fade-up'}`}
          style={reducedMotion ? undefined : { animationDelay: '70ms' }}
        >
          <div className="flex items-center gap-2.5 rounded-full border border-black/[0.04] bg-white p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] focus-within:ring-2 focus-within:ring-[#14161b]/15">
            <CampusGuideOrb />
            <input
              id="home-dest-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results.length > 0) {
                  startGuidedTo(results[0]);
                }
              }}
              placeholder="Tell me the room, I’ll plan the walk"
              className="min-h-[38px] w-full bg-transparent text-[13.5px] font-medium text-[#14161b] placeholder:text-[#868c98] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[#14161b]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => router.push('/navigate?autovoice=1')}
              aria-label="Talk to Campus Guide"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14161b] text-white shadow-xs transition hover:bg-black active:scale-95"
            >
              <Mic className="h-4 w-4" />
            </button>
          </div>

          {/* Floating Search Suggestions Card */}
          {query.trim() && (
            <div className="mt-2.5 overflow-hidden rounded-[22px] border border-black/[0.05] bg-white shadow-[0_14px_38px_rgba(15,23,42,0.12)]">
              {results.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-[#6e7480]">
                  No matching room or facility found in the VPPCOE&amp;VA directory.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {results.map((loc) => (
                    <div
                      key={loc.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 transition hover:bg-[#f5f7fc]"
                    >
                      <button
                        type="button"
                        onClick={() => startGuidedTo(loc)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#edf1fb] text-xs font-bold text-[#14161b]">
                          {getFloorShortLabel(loc.floorId)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#14161b]">
                            {loc.roomNumber} · {loc.name}
                          </div>
                          <div className="truncate text-xs text-[#6e7480]">
                            {getFloorLabel(loc.floorId)} · Wing {loc.wing} · {loc.type}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => startGuidedTo(loc)}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full bg-[#14161b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-black"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>Go</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* "Up next" Featured Route Split Block */}
        {featuredDest && (
          <section
            className={`mt-6 flex items-center justify-between gap-4 ${reducedMotion ? '' : 'animate-vpp-fade-up'}`}
            style={reducedMotion ? undefined : { animationDelay: '130ms' }}
          >
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[#6e7480]">
                {activeRoute?.ok ? 'Active route' : 'Up next'}
              </div>
              <button
                type="button"
                onClick={() => startGuidedTo(featuredDest)}
                className="mt-1 block text-left"
              >
                <h2 className="font-serif text-[23px] font-bold leading-[1.08] tracking-[-0.02em] text-[#14161b] sm:text-[26px]">
                  {featuredDest.roomNumber} · {featuredDest.name}
                </h2>
              </button>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[#14161b] px-2.5 py-1 text-[11px] font-bold text-white">
                  ~{featuredRoute?.estimatedMinutes || 1} min
                </span>
                <span className="rounded-full bg-[#e6e9f2] px-2.5 py-1 text-[11px] font-semibold text-[#14161b]">
                  {getFloorLabel(featuredDest.floorId)}
                </span>
              </div>

              <div className="mt-2 flex items-center gap-1 text-[11px] text-[#6e7480]">
                <MapPin className="h-3 w-3 shrink-0 text-[#14161b]" />
                <span className="truncate">
                  {featuredRoute?.nodes?.length || 6} waypoints · from {cleanStartName}
                </span>
              </div>
            </div>

            {/* Mini Parchment Route Card */}
            <button
              type="button"
              onClick={() => startGuidedTo(featuredDest)}
              aria-label={`Start guided walk to ${featuredDest.name}`}
              className="relative h-[116px] w-[116px] shrink-0 overflow-hidden rounded-[22px] border-2 border-white bg-[#f4f3ee] shadow-[0_10px_26px_rgba(15,23,42,0.1)] transition hover:scale-[1.02] active:scale-[0.98]"
            >
              <svg viewBox="0 0 104 104" className="h-full w-full">
                {/* Subtle Street/Wing Grid */}
                <rect x="10" y="14" width="38" height="24" rx="4" fill="#eae7de" />
                <rect x="54" y="18" width="36" height="32" rx="4" fill="#eae7de" />
                <rect x="16" y="48" width="44" height="34" rx="4" fill="#eae7de" />
                <line x1="0" y1="42" x2="104" y2="42" stroke="#ffffff" strokeWidth="3.5" />
                <line x1="50" y1="0" x2="50" y2="104" stroke="#ffffff" strokeWidth="3.5" />

                {/* Route Polyline */}
                <polyline
                  points={miniRoutePoints.pts}
                  fill="none"
                  stroke="#14161b"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Azure Start Dot */}
                <circle cx={miniRoutePoints.start[0]} cy={miniRoutePoints.start[1]} r="7" fill="#2563eb" fillOpacity="0.22" />
                <circle cx={miniRoutePoints.start[0]} cy={miniRoutePoints.start[1]} r="4.2" fill="#2563eb" stroke="#ffffff" strokeWidth="1.6" />
                {/* Mid Stop */}
                <circle cx={miniRoutePoints.mid[0]} cy={miniRoutePoints.mid[1]} r="4.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
                {/* End Dot */}
                <circle cx={miniRoutePoints.end[0]} cy={miniRoutePoints.end[1]} r="5.5" fill="#14161b" stroke="#ffffff" strokeWidth="1.8" />
              </svg>
            </button>
          </section>
        )}

        {/* Recent Destinations Pills */}
        {recentLocations.length > 0 && (
          <section className="mt-5">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {recentLocations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => startGuidedTo(loc)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.05] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161b] shadow-xs hover:bg-slate-50"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                  <span>{loc.roomNumber} · {loc.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* "Walks near you" Horizontal Photographic Cards */}
        <section
          className={`mt-6 ${reducedMotion ? '' : 'animate-vpp-fade-up'}`}
          style={reducedMotion ? undefined : { animationDelay: '190ms' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold tracking-tight text-[#14161b]">
              Campus walks near you
            </h2>
            <Link
              href="/plans"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#6e7480] hover:text-[#14161b]"
            >
              <span>See all</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {FEATURED_WALKS.map((w) => {
              const inner = (
                <div
                  className={`relative flex h-[170px] w-[224px] shrink-0 flex-col justify-end overflow-hidden rounded-[22px] p-3.5 text-left shadow-[0_8px_24px_rgba(15,23,42,0.09)] ${
                    w.bgClass || 'bg-slate-900'
                  }`}
                >
                  {w.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={w.image}
                      alt={w.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${
                      w.gradient || 'from-black/75 via-black/25 to-transparent'
                    }`}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#14161b]">
                        {w.duration}
                      </span>
                      <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                        {w.meta}
                      </span>
                    </div>
                    <div className="mt-2 truncate text-[15px] font-bold leading-snug text-white">
                      {w.title}
                    </div>
                    <div className="truncate text-[11px] font-medium text-white/85">
                      {w.sub}
                    </div>
                  </div>
                </div>
              );

              if (w.href) {
                return (
                  <Link key={w.id} href={w.href} className="group shrink-0">
                    {inner}
                  </Link>
                );
              }
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    const loc = getLocationById(w.locId);
                    if (loc) startGuidedTo(loc);
                  }}
                  className="group shrink-0"
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom Compact Community / Tools Strip (Matches "Your people were here") */}
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold tracking-tight text-[#14161b]">
              Campus toolkit
            </h2>
            <Link
              href="/more"
              className="text-xs font-semibold text-[#6e7480] hover:text-[#14161b]"
            >
              Preferences
            </Link>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              href="/scan"
              className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3 shadow-[0_6px_22px_rgba(15,23,42,0.06)] transition hover:scale-[1.01]"
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563eb] text-white ring-2 ring-white">
                    <QrCode className="h-4 w-4" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#34d399] text-[10px] font-extrabold text-[#14161b] ring-2 ring-white">
                    Start
                  </span>
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#14161b]">Scan Location QR</div>
                  <div className="text-[11px] text-[#6e7480]">Pin your indoor floor</div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#868c98]" />
            </Link>

            <Link
              href="/brand-system"
              className="flex items-center justify-between rounded-[22px] border border-black/[0.04] bg-white px-4 py-3 shadow-[0_6px_22px_rgba(15,23,42,0.06)] transition hover:scale-[1.01]"
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6d28d9] text-white ring-2 ring-white">
                    <Palette className="h-4 w-4" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14161b] text-white ring-2 ring-white">
                    <Box className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#14161b]">Brand &amp; Signage</div>
                  <div className="text-[11px] text-[#6e7480]">Sub-logos &amp; S1–S8 plates</div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#868c98]" />
            </Link>
          </div>
        </section>
      </div>
    </MobileAppShell>
  );
}
