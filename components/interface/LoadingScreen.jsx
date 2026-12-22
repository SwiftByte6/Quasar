'use client';

import { Loader2 } from 'lucide-react';
import { useGameSelector } from '@/features/campus/systems/GameStore';

export default function LoadingScreen() {
  const sceneReady = useGameSelector((s) => s.sceneReady);

  if (sceneReady) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-slate-100">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/90 px-8 py-7 text-center shadow-2xl">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">
            VPPCOE&amp;VA Digital Campus
          </div>
          <h2 className="mt-1 text-base font-bold text-white">
            Initializing 3D Campus Environment…
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Loading 7 floor slabs, 111 rooms, and corridor navigation graph
          </p>
        </div>
      </div>
    </div>
  );
}
