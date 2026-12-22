'use client';

import { Accessibility, Building2, Navigation, Ruler, X } from 'lucide-react';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

export default function LocationPanel({ location, onClose, onNavigate, accessibleOnly, onToggleAccessible }) {
  if (!location) return null;

  return (
    <div className="w-full max-w-xs rounded-2xl border border-white/20 bg-slate-950/82 p-4 text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-block rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
            {location.type}
          </span>
          <h3 className="mt-1.5 text-base font-bold leading-snug text-white">
            {location.roomNumber} · {location.name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-300">
        {location.description}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2">
          <Building2 className="h-3.5 w-3.5 text-sky-400" />
          <span>{getFloorLabel(location.floorId)}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-2">
          <Ruler className="h-3.5 w-3.5 text-emerald-400" />
          <span>{location.areaSqm > 0 ? `${location.areaSqm} sq.m` : 'Outdoor'}</span>
        </div>
      </div>

      <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs text-slate-200">
        <span className="flex items-center gap-1.5">
          <Accessibility className="h-3.5 w-3.5 text-sky-400" />
          <span>Prefer Lifts (Step-Free)</span>
        </span>
        <input
          type="checkbox"
          checked={accessibleOnly}
          onChange={onToggleAccessible}
          className="h-3.5 w-3.5 accent-sky-500"
        />
      </label>

      <button
        onClick={() => onNavigate(location)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
      >
        <Navigation className="h-4 w-4" />
        <span>Route from Main Entrance</span>
      </button>

      <div className="mt-2.5 text-[10px] text-slate-500">
        Source evidence: {location.evidence}
      </div>
    </div>
  );
}
