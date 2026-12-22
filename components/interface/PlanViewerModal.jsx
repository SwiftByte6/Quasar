'use client';

import { useState } from 'react';
import { FileImage, Layers, X } from 'lucide-react';
import { getAllFloors } from '@/features/campus/services/locationService';

export default function PlanViewerModal({ activeFloor, onClose }) {
  const floors = getAllFloors();
  const initialFloor = activeFloor && activeFloor !== 'all' ? activeFloor : 'ground';
  const [floorId, setFloorId] = useState(initialFloor);
  const [mode, setMode] = useState('traced'); // 'traced' | 'aligned'

  const src =
    mode === 'traced'
      ? `/plans/traced/${floorId}.svg`
      : `/plans/aligned/${floorId}.jpg`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileImage className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-bold">2D Floor Plan Inspector (All 7 Floors)</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('traced')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                mode === 'traced' ? 'bg-sky-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              Traced SVG
            </button>
            <button
              onClick={() => setMode('aligned')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                mode === 'aligned' ? 'bg-sky-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              PDF Scan
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Floor tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-slate-950/50 px-4 py-2">
          <Layers className="mr-1 h-3.5 w-3.5 shrink-0 text-slate-400" />
          {floors.map((fl) => (
            <button
              key={fl.id}
              onClick={() => setFloorId(fl.id)}
              className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                floorId === fl.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              {fl.label}
            </button>
          ))}
        </div>

        {/* Plan image */}
        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-950 p-4">
          <img
            src={src}
            alt={`${floorId} ${mode} floor plan`}
            className="max-h-[70vh] w-auto rounded-lg border border-white/10 object-contain"
          />
        </div>
      </div>
    </div>
  );
}
