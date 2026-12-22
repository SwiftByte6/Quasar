'use client';

import { Accessibility, Building2, MapPin, Navigation, QrCode, Ruler, X } from 'lucide-react';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import { getLocationById } from '@/features/campus/services/locationService';
import { useGameSelector } from '@/features/campus/systems/GameStore';

export default function LocationPanel({
  location,
  onClose,
  onNavigate,
  onSetStart,
  onOpenQR,
  accessibleOnly,
  onToggleAccessible,
}) {
  const startLocationId = useGameSelector((s) => s.startLocationId);
  if (!location) return null;

  const startLoc = getLocationById(startLocationId);
  const isCurrentStart = startLocationId === location.id;

  return (
    <div className="w-full max-w-xs rounded-xl border border-white/15 bg-slate-950/88 p-4 text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
            {location.type} · Wing {location.wing}
          </span>
          <h3 className="mt-1.5 text-sm font-bold leading-snug text-white">
            {location.roomNumber} · {location.name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close location details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-300">{location.description}</p>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-2">
          <Building2 className="h-3.5 w-3.5 text-sky-400" />
          <span className="truncate">{getFloorLabel(location.floorId)}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-2">
          <Ruler className="h-3.5 w-3.5 text-emerald-400" />
          <span>{location.areaSqm > 0 ? `${location.areaSqm} sq.m` : 'Outdoor'}</span>
        </div>
      </div>

      <label className="mt-2.5 flex cursor-pointer items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-200">
        <span className="flex items-center gap-1.5">
          <Accessibility className="h-3.5 w-3.5 text-sky-400" />
          <span>Step-Free (Lifts Only)</span>
        </span>
        <input
          type="checkbox"
          checked={accessibleOnly}
          onChange={onToggleAccessible}
          className="h-3.5 w-3.5 accent-sky-500"
        />
      </label>

      <div className="mt-2.5 flex gap-1.5">
        <button
          onClick={() => onNavigate(location)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span className="truncate">
            From {startLoc ? startLoc.roomNumber : 'Main Gate'}
          </span>
        </button>

        <button
          onClick={() => onSetStart?.(location)}
          title="Set this room as navigation starting point"
          className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
            isCurrentStart
              ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
              : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/15'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => onOpenQR?.(location)}
          title="Open Location QR Link"
          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-200 transition hover:bg-white/15"
        >
          <QrCode className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2 text-[10px] text-slate-500">
        Evidence: {location.evidence}
      </div>
    </div>
  );
}
