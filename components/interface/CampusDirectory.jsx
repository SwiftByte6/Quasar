'use client';

import { useMemo, useState } from 'react';
import { Building2, Clock, Compass, Filter, MapPin, Navigation, QrCode, Search, X } from 'lucide-react';
import { getAllFloors, getLocationById, searchLocations } from '@/features/campus/services/locationService';
import { getFloorShortLabel } from '@/features/campus/utils/coordinates';
import { setGameState, useGameSelector } from '@/features/campus/systems/GameStore';

const CATEGORIES = ['all', 'Classroom', 'Laboratory', 'Admin', 'Studio', 'Library', 'Seminar', 'Workshop', 'Tutorial', 'Amenity'];

export default function CampusDirectory({ onSelectLocation, onRouteTo, onOpenQR }) {
  const open = useGameSelector((s) => s.showDirectory);
  const recentIds = useGameSelector((s) => s.recentLocationIds);
  const startLocationId = useGameSelector((s) => s.startLocationId);

  const floors = useMemo(() => getAllFloors(), []);
  const [query, setQuery] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [wingFilter, setWingFilter] = useState('all');

  const results = useMemo(() => {
    let list = searchLocations(query, {
      floorId: floorFilter === 'all' ? null : floorFilter,
      type: typeFilter === 'all' ? null : typeFilter,
      limit: 120,
    });
    if (wingFilter !== 'all') {
      list = list.filter((l) => l.wing === wingFilter);
    }
    return list;
  }, [query, floorFilter, typeFilter, wingFilter]);

  const recentLocs = useMemo(
    () => recentIds.map((id) => getLocationById(id)).filter(Boolean),
    [recentIds]
  );

  if (!open) return null;

  const startLoc = getLocationById(startLocationId);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-base font-bold text-white">VPPCOE&amp;VA Campus Directory</h2>
              <p className="text-[11px] text-slate-400">
                111 verified rooms &amp; facilities across Ground + 6 Floors · Origin:{' '}
                <span className="font-semibold text-emerald-400">
                  {startLoc ? `${startLoc.roomNumber} (${startLoc.name})` : 'Main Entrance'}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setGameState({ showDirectory: false })}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close directory"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 border-b border-white/10 bg-slate-900/60 px-5 py-3.5">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950 px-3 py-2">
            <Search className="h-4 w-4 text-sky-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search room number, lab, library, seminar hall, office..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              aria-label="Filter by floor"
            >
              <option value="all">All Floors</option>
              {floors.map((fl) => (
                <option key={fl.id} value={fl.id}>
                  {fl.label}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              aria-label="Filter by category"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={wingFilter}
              onChange={(e) => setWingFilter(e.target.value)}
              className="rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              aria-label="Filter by wing"
            >
              <option value="all">All Wings</option>
              <option value="A">Wing A</option>
              <option value="B">Wing B</option>
            </select>

            <span className="ml-auto text-[11px] text-slate-400">{results.length} results</span>
          </div>

          {/* Recent Locations */}
          {recentLocs.length > 0 && !query && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="text-[11px] text-slate-400">Recent:</span>
              {recentLocs.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => {
                    onSelectLocation?.(loc);
                    setGameState({ showDirectory: false });
                  }}
                  className="shrink-0 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-white/15"
                >
                  {loc.roomNumber} · {loc.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No campus locations match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {results.map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-sky-400/40 hover:bg-white/[0.06]"
                >
                  <button
                    onClick={() => {
                      onSelectLocation?.(loc);
                      setGameState({ showDirectory: false });
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-xs font-bold text-sky-300">
                      {getFloorShortLabel(loc.floorId)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {loc.roomNumber} · {loc.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        Wing {loc.wing} · {loc.type}
                        {loc.areaSqm > 0 ? ` · ${loc.areaSqm} m²` : ''}
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => setGameState({ startLocationId: loc.id })}
                      title="Set as Starting Point"
                      className={`rounded-lg p-1.5 text-xs transition ${
                        startLocationId === loc.id
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onOpenQR?.(loc);
                      }}
                      title="Location QR Link"
                      className="rounded-lg bg-white/5 p-1.5 text-slate-400 transition hover:bg-white/15 hover:text-white"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onRouteTo?.(loc);
                        setGameState({ showDirectory: false });
                      }}
                      title="Navigate Here"
                      className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950"
                    >
                      <Navigation className="h-3 w-3" />
                      <span>Go</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
