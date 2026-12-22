'use client';

import {
  Eye,
  FileImage,
  Footprints,
  Layers,
  Map as MapIcon,
  Maximize,
  Maximize2,
  RotateCcw,
  Tag,
} from 'lucide-react';

export default function FloorSelector({
  floors,
  activeFloor,
  onSelectFloor,
  exploded,
  onToggleExploded,
  showLabels,
  onToggleLabels,
  viewMode,
  onToggleViewMode,
  cameraMode,
  onToggleCameraMode,
  onOpenPlanViewer,
  onToggleFullscreen,
  onResetCamera,
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-slate-950/78 p-2.5 text-slate-100 shadow-2xl backdrop-blur-md">
      {/* View Mode: 3D / 2D Map */}
      <div className="grid grid-cols-2 gap-1">
        <button
          onClick={() => viewMode !== '3d' && onToggleViewMode()}
          className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
            viewMode === '3d' ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/15'
          }`}
        >
          3D
        </button>
        <button
          onClick={() => viewMode !== '2d' && onToggleViewMode()}
          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
            viewMode === '2d' ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/15'
          }`}
        >
          <MapIcon className="h-3 w-3" />
          2D
        </button>
      </div>

      {/* Camera Mode: Orbit vs First-Person Walk */}
      {viewMode === '3d' && (
        <button
          onClick={onToggleCameraMode}
          title="Switch between Orbit and First-Person Walking"
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            cameraMode === 'fp'
              ? 'bg-emerald-500 text-slate-950 shadow'
              : 'bg-white/10 text-slate-100 hover:bg-white/20'
          }`}
        >
          {cameraMode === 'fp' ? <Eye className="h-3.5 w-3.5" /> : <Footprints className="h-3.5 w-3.5 text-emerald-400" />}
          <span>{cameraMode === 'fp' ? 'Exit Walk' : 'Walk'}</span>
        </button>
      )}

      <div className="my-0.5 h-px bg-white/15" />

      <div className="flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <Layers className="h-3.5 w-3.5 text-sky-400" />
        <span>Floors</span>
      </div>

      <div className="flex flex-col-reverse gap-1">
        <button
          onClick={() => onSelectFloor('all')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            activeFloor === 'all'
              ? 'bg-sky-500 text-white shadow'
              : 'bg-white/5 text-slate-300 hover:bg-white/15'
          }`}
        >
          All
        </button>

        {floors.map((fl) => {
          const active = activeFloor === fl.id;
          return (
            <button
              key={fl.id}
              onClick={() => onSelectFloor(fl.id)}
              title={fl.label}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-sky-500 text-white shadow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              {fl.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="my-0.5 h-px bg-white/15" />

      {viewMode === '3d' && cameraMode !== 'fp' && (
        <>
          <button
            onClick={onToggleExploded}
            title="Toggle Exploded Floors"
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              exploded ? 'bg-amber-500 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/15'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{exploded ? 'Stacked' : 'Explode'}</span>
          </button>

          <button
            onClick={onToggleLabels}
            title="Toggle Room Labels"
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              showLabels ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/15'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Labels</span>
          </button>
        </>
      )}

      <button
        onClick={onOpenPlanViewer}
        title="Inspect Traced 2D PDF Plans"
        className="flex items-center justify-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/15"
      >
        <FileImage className="h-3.5 w-3.5 text-sky-400" />
        <span>PDF Plans</span>
      </button>

      <button
        onClick={onToggleFullscreen}
        title="Toggle Fullscreen"
        className="flex items-center justify-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/15"
      >
        <Maximize className="h-3.5 w-3.5 text-slate-300" />
        <span>Full</span>
      </button>

      <button
        onClick={onResetCamera}
        title="Reset Camera View"
        className="flex items-center justify-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/15"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Reset</span>
      </button>
    </div>
  );
}
