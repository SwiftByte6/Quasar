'use client';

import { Compass, Footprints, HelpCircle, Pause, RotateCcw, Settings, SlidersHorizontal, X } from 'lucide-react';
import { GAME_STATES, setGameState, useGameSelector } from '@/features/campus/systems/GameStore';

export default function PauseMenu({ onResume, onResetExplore, onSwitchOverview, onOpenSettings, onClearRoute }) {
  const gameState = useGameSelector((s) => s.gameState);
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const route = useGameSelector((s) => s.route);

  if (gameState !== GAME_STATES.PAUSED) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
              <Pause className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-400">
                Simulator Paused
              </div>
              <h2 className="text-base font-bold text-white">VPPCOE&amp;VA Campus</h2>
            </div>
          </div>
          <button
            onClick={onResume}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Resume"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={onResume}
            className="flex w-full items-center justify-between rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-400"
          >
            <span>Resume {cameraMode === 'fp' ? 'Walking' : 'Exploration'}</span>
            <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px]">ESC</span>
          </button>

          {cameraMode === 'fp' && (
            <button
              onClick={onResetExplore}
              className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <Footprints className="h-4 w-4 text-emerald-400" />
              <span>Restart at Main Entrance</span>
            </button>
          )}

          <button
            onClick={onSwitchOverview}
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <Compass className="h-4 w-4 text-sky-400" />
            <span>Return to Campus Overview</span>
          </button>

          {route && (
            <button
              onClick={() => {
                onClearRoute?.();
                onResume?.();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-amber-300 transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear Active Navigation Route</span>
            </button>
          )}

          <button
            onClick={onOpenSettings}
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-300" />
            <span>Settings &amp; Accessibility</span>
          </button>
        </div>

        {/* Controls Reference */}
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
            <span>Controls</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-300">
            <div className="flex justify-between"><span>Walk</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">WASD</kbd></div>
            <div className="flex justify-between"><span>Sprint</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">Shift</kbd></div>
            <div className="flex justify-between"><span>Interact / Up</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">E</kbd></div>
            <div className="flex justify-between"><span>Stairs Down</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">Q</kbd></div>
            <div className="flex justify-between"><span>Directory</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">Tab</kbd></div>
            <div className="flex justify-between"><span>Minimap</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">M</kbd></div>
            <div className="flex justify-between"><span>Fullscreen</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">F</kbd></div>
            <div className="flex justify-between"><span>Mouse Lock</span><kbd className="rounded bg-white/10 px-1.5 text-[10px]">Dbl-Click</kbd></div>
          </div>
        </div>
      </div>
    </div>
  );
}
