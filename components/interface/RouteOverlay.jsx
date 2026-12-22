'use client';

import { Accessibility, AlertTriangle, ArrowUpRight, Clock, Footprints, GitBranch, X } from 'lucide-react';

export default function RouteOverlayPanel({
  route,
  activeStepIndex = 0,
  offRoute = false,
  alternativeRoute = false,
  onToggleAlternative,
  onRecalculate,
  onClear,
  onJumpFloor,
}) {
  if (!route) return null;

  return (
    <div className="max-h-72 w-full max-w-xs overflow-y-auto rounded-xl border border-amber-400/30 bg-slate-950/90 p-3.5 text-slate-100 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Route Guidance
          </h4>
          {route.accessibleOnly && (
            <span className="inline-flex items-center gap-0.5 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
              <Accessibility className="h-2.5 w-2.5" />
              Lift
            </span>
          )}
        </div>
        <button
          onClick={onClear}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Clear route"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {!route.ok ? (
        <p className="mt-2 text-xs text-rose-300">{route.error}</p>
      ) : (
        <>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="flex items-center gap-1">
              <Footprints className="h-3.5 w-3.5 text-amber-400" />
              {route.totalDistance} m
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              ~{route.estimatedMinutes} min
            </span>
            {onToggleAlternative && (
              <button
                onClick={onToggleAlternative}
                className={`ml-auto flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold transition ${
                  alternativeRoute ? 'bg-amber-500/25 text-amber-300' : 'bg-white/5 text-slate-300 hover:bg-white/15'
                }`}
                title="Switch between shortest and alternative route"
              >
                <GitBranch className="h-3 w-3" />
                <span>{alternativeRoute ? 'Alt' : 'Shortest'}</span>
              </button>
            )}
          </div>

          {offRoute && onRecalculate && (
            <button
              onClick={onRecalculate}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/30"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Off route · Reroute from current position</span>
            </button>
          )}

          <ol className="mt-2.5 space-y-1.5 border-l border-white/15 pl-3">
            {route.steps.map((step, i) => {
              const isCurrent = i === activeStepIndex;
              return (
                <li key={i} className="relative text-xs">
                  <span
                    className={`absolute -left-[17px] top-1 h-2.5 w-2.5 rounded-full ${
                      step.type === 'start'
                        ? 'bg-emerald-400'
                        : step.type === 'arrive'
                        ? 'bg-rose-500'
                        : isCurrent
                        ? 'bg-amber-400 ring-2 ring-amber-300/60'
                        : 'bg-sky-400'
                    }`}
                  />
                  <button
                    onClick={() => onJumpFloor(step.floorId)}
                    className={`flex items-start gap-1 text-left transition hover:text-white ${
                      isCurrent ? 'font-semibold text-amber-300' : 'text-slate-300'
                    }`}
                  >
                    <span>{step.text}</span>
                    <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
