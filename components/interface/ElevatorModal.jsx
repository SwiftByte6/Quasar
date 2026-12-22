'use client';

import { ArrowUpDown, Building2, X } from 'lucide-react';
import { getAllFloors } from '@/features/campus/services/locationService';
import { GAME_STATES, setGameState, useGameSelector } from '@/features/campus/systems/GameStore';
import { AudioManager } from '@/features/campus/systems/AudioManager';

export default function ElevatorModal() {
  const prompt = useGameSelector((s) => s.elevatorPrompt);
  const currentFloor = useGameSelector((s) => s.activeFloor);
  const floors = getAllFloors();

  if (!prompt) return null;

  const activeId = currentFloor === 'all' ? 'ground' : currentFloor;

  const selectFloor = (targetFloorId) => {
    if (targetFloorId === activeId) {
      setGameState({ elevatorPrompt: null });
      return;
    }
    AudioManager.playClick();
    const { connector } = prompt;
    setGameState({
      elevatorPrompt: null,
      gameState: GAME_STATES.FLOOR_TRANSITION,
      floorTransition: {
        active: true,
        fromFloorId: activeId,
        toFloorId: targetFloorId,
        mode: 'lift',
        targetX: connector.x + 1.2,
        targetZ: connector.z + 2.4,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-950/95 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
              <ArrowUpDown className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{prompt.connector.label}</h3>
              <p className="text-[11px] text-slate-400">Select destination floor (Step-Free Access)</p>
            </div>
          </div>
          <button
            onClick={() => setGameState({ elevatorPrompt: null })}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close elevator panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {floors
            .slice()
            .reverse()
            .map((fl) => {
              const isCurrent = fl.id === activeId;
              return (
                <button
                  key={fl.id}
                  onClick={() => selectFloor(fl.id)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                    isCurrent
                      ? 'border-sky-400/60 bg-sky-500/20 text-sky-300'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:border-amber-400/50 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 opacity-75" />
                    <span>{fl.label}</span>
                  </span>
                  <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-bold">
                    {fl.shortLabel}
                  </span>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
