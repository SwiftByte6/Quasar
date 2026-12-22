'use client';

import { useMemo, useState } from 'react';
import { Compass, Search, X } from 'lucide-react';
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
    <div className="relative w-full">
      <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/78 px-3 py-2 text-slate-100 shadow-xl backdrop-blur-md">
        <Search className="h-4 w-4 shrink-0 text-sky-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length > 0) {
              onSelectLocation(results[0]);
              setOpen(false);
            } else if (e.key === 'Escape') {
              setOpen(false);
              e.currentTarget.blur();
            }
          }}
          placeholder="Search room (e.g. 113, Library, 609, Lab)..."
          className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none sm:text-sm"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            className="text-slate-400 hover:text-white"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-12 z-40 max-h-80 overflow-y-auto rounded-xl border border-white/15 bg-slate-950/92 p-2 text-slate-100 shadow-2xl backdrop-blur-xl">
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-400">
              No matching room or facility found.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((loc) => (
                <li
                  key={loc.id}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/10"
                >
                  <button
                    onClick={() => {
                      onSelectLocation(loc);
                      setOpen(false);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-500/20 text-[11px] font-bold text-sky-300">
                      {getFloorShortLabel(loc.floorId)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-white sm:text-sm">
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
                    title="Navigate here"
                    className="flex shrink-0 items-center gap-1 rounded-md bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950"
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
    </div>
  );
}
