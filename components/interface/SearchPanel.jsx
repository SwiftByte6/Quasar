'use client';

import { useMemo, useState } from 'react';
import { Compass, MapPin, Search, X } from 'lucide-react';
import { searchLocations } from '@/features/campus/services/locationService';
import { getFloorShortLabel } from '@/features/campus/utils/coordinates';

export default function SearchPanel({ onSelectLocation, onRouteTo }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, { limit: 10 });
  }, [query]);

  return (
    <div className="relative w-full max-w-sm">
      <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-slate-950/75 px-3.5 py-2.5 text-slate-100 shadow-2xl backdrop-blur-md">
        <Search className="h-4 w-4 shrink-0 text-sky-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search room (e.g. 113, Library, 609, Lab)..."
          className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-12 z-40 max-h-80 overflow-y-auto rounded-2xl border border-white/20 bg-slate-950/90 p-2 text-slate-100 shadow-2xl backdrop-blur-xl">
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-400">
              No matching room or facility found.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((loc) => (
                <li
                  key={loc.id}
                  className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition hover:bg-white/10"
                >
                  <button
                    onClick={() => {
                      onSelectLocation(loc);
                      setOpen(false);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-[11px] font-bold text-sky-300">
                      {getFloorShortLabel(loc.floorId)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">
                        {loc.roomNumber} · {loc.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        Wing {loc.wing} · {loc.type}
                        {loc.areaSqm > 0 ? ` · ${loc.areaSqm} m²` : ''}
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      onRouteTo(loc);
                      setOpen(false);
                    }}
                    title="Navigate here from Main Entrance"
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Go</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!open && !query && (
        <div className="mt-1.5 flex items-center gap-1.5 px-2 text-[11px] text-slate-700/90 drop-shadow-sm">
          <MapPin className="h-3 w-3 text-sky-700" />
          <span className="font-medium">Click any room door or search 111 verified campus rooms</span>
        </div>
      )}
    </div>
  );
}
