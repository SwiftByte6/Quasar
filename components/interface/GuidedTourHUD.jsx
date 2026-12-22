'use client';

import { ChevronLeft, ChevronRight, Compass, Pause, Play, X } from 'lucide-react';
import tourStops from '@/features/campus/data/tourStops.json';
import { setGameState, useGameSelector } from '@/features/campus/systems/GameStore';

export default function GuidedTourHUD({ onApplyStop }) {
  const tour = useGameSelector((s) => s.tour);

  if (!tour.active) return null;

  const stop = tourStops[tour.stepIndex] || tourStops[0];

  const goTo = (nextIdx) => {
    const clamped = Math.max(0, Math.min(tourStops.length - 1, nextIdx));
    setGameState({ tour: { ...tour, stepIndex: clamped } });
    onApplyStop?.(tourStops[clamped]);
  };

  const exitTour = () => {
    setGameState({
      tour: { active: false, paused: false, stepIndex: 0 },
      exploded: false,
    });
  };

  return (
    <div className="pointer-events-auto fixed bottom-4 left-1/2 z-30 w-[calc(100vw-1.5rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-amber-400/30 bg-slate-950/92 p-4 text-slate-100 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-amber-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Guided Campus Tour · Stop {tour.stepIndex + 1} / {tourStops.length}
          </span>
        </div>
        <button
          onClick={exitTour}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          title="Exit Tour"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h3 className="mt-1.5 text-sm font-bold text-white">{stop.title}</h3>
      <div className="text-[11px] font-medium text-sky-300">{stop.subtitle}</div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{stop.description}</p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => goTo(tour.stepIndex - 1)}
            disabled={tour.stepIndex === 0}
            className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          <button
            onClick={() => setGameState({ tour: { ...tour, paused: !tour.paused } })}
            className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            {tour.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{tour.paused ? 'Resume' : 'Pause'}</span>
          </button>

          {tour.stepIndex < tourStops.length - 1 ? (
            <button
              onClick={() => goTo(tour.stepIndex + 1)}
              className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={exitTour}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Finish Tour
            </button>
          )}
        </div>

        <button onClick={exitTour} className="text-[11px] text-slate-400 hover:text-white">
          Skip Tour
        </button>
      </div>
    </div>
  );
}
