'use client';

import { ArrowUpRight, Clock, Footprints, X } from 'lucide-react';

export default function RouteOverlayPanel({ route, onClear, onJumpFloor }) {
  if (!route) return null;

  return (
    <div className="w-full max-w-xs rounded-2xl border border-amber-400/30 bg-slate-950/85 p-4 text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-amber-400">Navigation Route</h4>
        <button
          onClick={onClear}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!route.ok ? (
        <p className="mt-2 text-xs text-rose-300">{route.error}</p>
      ) : (
        <>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-300">
            <span className="flex items-center gap-1">
              <Footprints className="h-3.5 w-3.5 text-amber-400" />
              {route.totalDistance} m
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              ~{route.estimatedMinutes} min
            </span>
          </div>

          <ol className="mt-3 space-y-2 border-l border-white/15 pl-3">
            {route.steps.map((step, i) => (
              <li key={i} className="relative text-xs">
                <span
                  className={`absolute -left-[17px] top-1 h-2.5 w-2.5 rounded-full ${
                    step.type === 'start'
                      ? 'bg-emerald-400'
                      : step.type === 'arrive'
                      ? 'bg-rose-500'
                      : 'bg-sky-400'
                  }`}
                />
                <button
                  onClick={() => onJumpFloor(step.floorId)}
                  className="flex items-start gap-1 text-left text-slate-200 transition hover:text-white"
                >
                  <span>{step.text}</span>
                  <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
