'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Download,
  Eye,
  EyeOff,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Square,
  Sun,
  Sunset,
  Moon,
  Trash2,
  X,
} from 'lucide-react';
import { EASING_TYPES, MOVEMENT_TYPES, evaluateShotPose } from '@/features/campus/cinematic/cameraEngine';
import {
  cinematicTelemetry,
  duplicateShot,
  moveShot,
  removeShot,
  resetDefaultShots,
  seekToShot,
  setCinematicState,
  subscribeCinematicTelemetry,
  updateShot,
  useCinematicSelector,
} from '@/features/campus/cinematic/cinematicStore';
import { setGameState } from '@/features/campus/systems/GameStore';

function formatTime(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function CinematicDirector({ onStartExport, onStopExport }) {
  const directorOpen = useCinematicSelector((s) => s.directorOpen);
  const playing = useCinematicSelector((s) => s.playing);
  const playingMode = useCinematicSelector((s) => s.playingMode);
  const activeShotIndex = useCinematicSelector((s) => s.activeShotIndex);
  const selectedShotId = useCinematicSelector((s) => s.selectedShotId);
  const shots = useCinematicSelector((s) => s.shots);
  const loopFilm = useCinematicSelector((s) => s.loopFilm);
  const exporting = useCinematicSelector((s) => s.exporting);
  const hideAllUi = useCinematicSelector((s) => s.hideAllUi);
  const controlsHidden = useCinematicSelector((s) => s.controlsHidden);
  const exportStatus = useCinematicSelector((s) => s.exportStatus);

  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [minimized, setMinimized] = useState(false);

  const timeRef = useRef(null);
  const fillRef = useRef(null);
  const nonceRef = useRef(1);

  const totalDuration = useMemo(
    () => shots.reduce((sum, s) => sum + Math.max(1, (s.duration || 8) / Math.max(0.2, s.speed || 1)), 0),
    [shots]
  );

  // Sync 60Hz playhead & elapsed clock imperatively without React re-renders
  useEffect(() => {
    const sync = (tel) => {
      if (timeRef.current) {
        timeRef.current.textContent = `${formatTime(tel.elapsedTotal)} / ${formatTime(tel.totalDuration)}`;
      }
      if (fillRef.current && tel.totalDuration > 0) {
        const pct = Math.max(0, Math.min(100, (tel.elapsedTotal / tel.totalDuration) * 100));
        fillRef.current.style.width = `${pct.toFixed(2)}%`;
      }
    };
    sync(cinematicTelemetry);
    return subscribeCinematicTelemetry(sync);
  }, []);

  if (!directorOpen || hideAllUi) return null;

  // Ultra-clean cinema view: low-opacity round pill toggle while playing or when controls are hidden
  if (!exporting && controlsHidden) {
    return (
      <div className="pointer-events-auto fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 text-[11px] font-medium text-white/85 opacity-30 shadow-lg backdrop-blur-md transition-opacity duration-200 hover:opacity-95">
        <button
          onClick={() => setCinematicState({ controlsHidden: false })}
          className="flex items-center gap-1.5 rounded-full px-1.5 py-0.5 hover:text-white"
          title="Show Film Controls"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Show Controls</span>
        </button>
        {playing && (
          <>
            <span className="h-3 w-px bg-white/20" />
            <button
              onClick={() => setCinematicState({ playing: false, controlsHidden: false })}
              className="flex items-center gap-1 rounded-full px-1.5 py-0.5 text-amber-300 hover:text-amber-200"
              title="Pause Film"
            >
              <Pause className="h-3 w-3" />
              <span>Pause</span>
            </button>
          </>
        )}
      </div>
    );
  }

  // Clean HUD-free recording banner during export
  if (exporting) {
    return (
      <div className="pointer-events-auto fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-rose-400/40 bg-slate-950/90 px-4 py-2 text-xs text-white shadow-2xl backdrop-blur-md">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
        <span className="font-semibold">
          Recording Campus Film · Shot {activeShotIndex + 1}/{shots.length}
        </span>
        <span ref={timeRef} className="font-mono text-slate-300">
          00:00 / {formatTime(totalDuration)}
        </span>
        <button
          onClick={onStopExport}
          className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-400"
        >
          Stop &amp; Save
        </button>
      </div>
    );
  }

  const selectedIdx = Math.max(
    0,
    shots.findIndex((s) => s.id === selectedShotId)
  );
  const selectedShot = shots[selectedIdx] || shots[activeShotIndex] || shots[0];

  const previewShot = (idx) => {
    setGameState({ viewMode: '3d', cameraMode: 'orbit', activeFloor: 'all', exploded: false });
    seekToShot(idx, 0);
    setCinematicState({ playing: true, playingMode: 'shot', controlsHidden: true });
  };

  const playCompleteFilm = () => {
    setGameState({ viewMode: '3d', cameraMode: 'orbit', activeFloor: 'all', exploded: false });
    if (!playing) {
      if (cinematicTelemetry.shotProgress >= 0.98 && activeShotIndex >= shots.length - 1) {
        seekToShot(0, 0);
      } else {
        seekToShot(activeShotIndex, cinematicTelemetry.shotProgress);
      }
      setCinematicState({ playing: true, playingMode: 'film', controlsHidden: true });
    } else {
      setCinematicState({ playing: false });
    }
  };

  const stopPlayback = () => {
    setCinematicState({ playing: false, controlsHidden: false });
    seekToShot(0, 0);
  };

  const jumpPreviewFrame = (idx, progress = 0) => {
    const sh = shots[idx];
    if (!sh) return;
    seekToShot(idx, progress);
    const pose = evaluateShotPose(sh, progress);
    setGameState({
      viewMode: '3d',
      cameraMode: 'orbit',
      activeFloor: 'all',
      exploded: false,
      focusTarget: {
        position: [pose.position.x, pose.position.y, pose.position.z],
        target: [pose.target.x, pose.target.y, pose.target.z],
        nonce: ++nonceRef.current,
      },
    });
  };

  const closeDirector = () => {
    setCinematicState({ playing: false, directorOpen: false, controlsHidden: false });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center p-2 sm:p-3">
      <div className="pointer-events-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950/92 text-slate-100 shadow-2xl backdrop-blur-xl">
        {/* Top Studio Transport Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-amber-400" />
            <div>
              <div className="text-xs font-bold text-white">Cinematic Film Director</div>
              <div className="text-[10px] text-slate-400">
                {shots.length} Shots · Active: #{activeShotIndex + 1} {shots[activeShotIndex]?.title}
              </div>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={playCompleteFilm}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                playing && playingMode === 'film'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-sky-500 text-white hover:bg-sky-400'
              }`}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? 'Pause' : 'Play Full Film'}</span>
            </button>

            <button
              onClick={() => previewShot(selectedIdx)}
              className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-white/20"
              title="Preview Selected Shot"
            >
              <Film className="h-3.5 w-3.5 text-emerald-400" />
              <span>Preview Shot</span>
            </button>

            <button
              onClick={stopPlayback}
              className="rounded-lg bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-white"
              title="Stop & Rewind"
              aria-label="Stop and rewind"
            >
              <Square className="h-3.5 w-3.5" />
            </button>

            <span ref={timeRef} className="px-2 font-mono text-[11px] text-sky-300">
              00:00 / {formatTime(totalDuration)}
            </span>

            <button
              onClick={() => setCinematicState({ loopFilm: !loopFilm })}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                loopFilm ? 'bg-sky-500/25 text-sky-300' : 'bg-white/5 text-slate-400 hover:bg-white/15'
              }`}
            >
              Loop
            </button>

            <button
              onClick={onStartExport}
              className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              title="Record & Download Full Cinematic Video"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Video</span>
            </button>

            <button
              onClick={() => setInspectorOpen((o) => !o)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                inspectorOpen ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Edit Shot</span>
            </button>

            <button
              onClick={() => setCinematicState({ controlsHidden: !controlsHidden })}
              className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/15 hover:text-white"
              title="Hide All Controls (Low-Opacity Cinema Pill)"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </button>

            <button
              onClick={() => setMinimized((m) => !m)}
              className="rounded-lg bg-white/5 p-1.5 text-slate-300 hover:bg-white/15"
              title={minimized ? 'Expand Timeline' : 'Collapse Timeline'}
            >
              {minimized ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            <button
              onClick={closeDirector}
              className="rounded-lg bg-white/5 p-1.5 text-slate-400 hover:bg-white/15 hover:text-white"
              title="Close Cinematic Director"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="border-b border-white/10 bg-emerald-500/10 px-4 py-1.5 text-[11px] text-emerald-300">
            {exportStatus}
          </div>
        )}

        {!minimized && (
          <div className="space-y-2.5 p-3">
            {/* Global Film Progress Scrubber */}
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div ref={fillRef} className="h-full w-0 bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400" />
            </div>

            {/* Proportional Shot Timeline Strip */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {shots.map((sh, idx) => {
                const effDur = Math.max(1, (sh.duration || 8) / Math.max(0.2, sh.speed || 1));
                const isSelected = sh.id === selectedShot?.id;
                const isActive = idx === activeShotIndex;
                return (
                  <div
                    key={sh.id}
                    style={{ minWidth: `${Math.max(118, Math.round(effDur * 10))}px` }}
                    onClick={() => jumpPreviewFrame(idx, 0)}
                    className={`group cursor-pointer rounded-xl border p-2 transition ${
                      isActive && playing
                        ? 'border-amber-400 bg-amber-500/15'
                        : isSelected
                        ? 'border-sky-400 bg-sky-500/15'
                        : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                      <span className="text-sky-300">SHOT {String(idx + 1).padStart(2, '0')}</span>
                      <span className="font-mono text-slate-400">{effDur.toFixed(1)}s</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold text-white">{sh.title}</div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="truncate">{sh.movementType}</span>
                      <span className="uppercase">{sh.lightingPreset === 'evening' ? 'gold' : sh.lightingPreset}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Per-Shot Inspector & Path Editor */}
            {inspectorOpen && selectedShot && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 lg:grid-cols-12">
                {/* Shot Header & Reorder Actions */}
                <div className="flex flex-col justify-between gap-2 lg:col-span-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Editing Shot {String(selectedIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveShot(selectedIdx, -1)}
                          disabled={selectedIdx === 0}
                          className="rounded bg-white/10 p-1 text-slate-200 hover:bg-white/20 disabled:opacity-35"
                          title="Move Earlier"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => moveShot(selectedIdx, 1)}
                          disabled={selectedIdx === shots.length - 1}
                          className="rounded bg-white/10 p-1 text-slate-200 hover:bg-white/20 disabled:opacity-35"
                          title="Move Later"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => duplicateShot(selectedIdx)}
                          className="rounded bg-white/10 p-1 text-slate-200 hover:bg-white/20"
                          title="Duplicate Shot"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => removeShot(selectedIdx)}
                          disabled={shots.length <= 1}
                          className="rounded bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-500/35 disabled:opacity-35"
                          title="Remove Shot"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <input
                      value={selectedShot.title}
                      onChange={(e) => updateShot(selectedShot.id, { title: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white focus:border-sky-400 focus:outline-none"
                    />
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{selectedShot.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => setCinematicState((s) => ({ captureNonce: s.captureNonce + 1 }))}
                      className="flex items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30"
                      title="Save current 3D Orbit camera position as this shot's start path"
                    >
                      <Camera className="h-3 w-3" />
                      <span>Capture Current View</span>
                    </button>
                    <button
                      onClick={resetDefaultShots}
                      className="flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/15"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset 10 Shots</span>
                    </button>
                  </div>
                </div>

                {/* Movement, Easing & Lighting Controls */}
                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 lg:col-span-4">
                  <label className="space-y-1">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">Movement Type</span>
                    <select
                      value={selectedShot.movementType}
                      onChange={(e) =>
                        updateShot(selectedShot.id, {
                          movementType: e.target.value,
                          segments: null,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
                    >
                      {MOVEMENT_TYPES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">Easing Curve</span>
                    <select
                      value={selectedShot.easing || 'cinematicDrift'}
                      onChange={(e) => updateShot(selectedShot.id, { easing: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
                    >
                      {EASING_TYPES.map((ez) => (
                        <option key={ez.id} value={ez.id}>
                          {ez.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="col-span-2 space-y-1 sm:col-span-1">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">Lighting</span>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'daylight', label: 'Day', Icon: Sun },
                        { id: 'evening', label: 'Gold', Icon: Sunset },
                        { id: 'night', label: 'Night', Icon: Moon },
                      ].map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          onClick={() => updateShot(selectedShot.id, { lightingPreset: id })}
                          className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[10px] font-bold transition ${
                            selectedShot.lightingPreset === id
                              ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="h-3 w-3" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Waypoint / Orbit Path Quick Tweaks */}
                  {(selectedShot.orbitRadius !== undefined ||
                    selectedShot.movementType === 'orbit-360' ||
                    selectedShot.movementType === 'orbit-180' ||
                    selectedShot.movementType === 'cinematic-pullback') && (
                    <label className="col-span-2 space-y-1 sm:col-span-3">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Orbit Distance / Radius</span>
                        <span className="font-mono text-sky-300">{Math.round(selectedShot.orbitRadius || 80)} m</span>
                      </div>
                      <input
                        type="range"
                        min="25"
                        max="140"
                        step="2"
                        value={selectedShot.orbitRadius || 80}
                        onChange={(e) => {
                          const r = Number(e.target.value);
                          updateShot(selectedShot.id, { orbitRadius: r, orbitEndRadius: r });
                        }}
                        className="w-full accent-sky-500"
                      />
                    </label>
                  )}

                  {selectedShot.waypoints && selectedShot.waypoints.length > 0 && (
                    <div className="col-span-2 flex items-center justify-between gap-2 text-[10px] text-slate-400 sm:col-span-3">
                      <span>Path: {selectedShot.waypoints.length} waypoints</span>
                      <button
                        onClick={() => jumpPreviewFrame(selectedIdx, 0.5)}
                        className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-sky-300 hover:bg-white/20"
                      >
                        Jump Mid-Path
                      </button>
                    </div>
                  )}
                </div>

                {/* Speed, Duration, Height & Tilt Sliders */}
                <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] lg:col-span-4">
                  <div>
                    <div className="flex justify-between text-slate-300">
                      <span>Duration</span>
                      <span className="font-mono text-sky-300">{selectedShot.duration}s</span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="30"
                      step="1"
                      value={selectedShot.duration || 10}
                      onChange={(e) => updateShot(selectedShot.id, { duration: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300">
                      <span>Camera Speed</span>
                      <span className="font-mono text-sky-300">{(selectedShot.speed || 1).toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.25"
                      max="2.5"
                      step="0.05"
                      value={selectedShot.speed || 1}
                      onChange={(e) => updateShot(selectedShot.id, { speed: Number(e.target.value) })}
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300">
                      <span>Height Offset</span>
                      <span className="font-mono text-amber-300">{(selectedShot.heightOffset || 0).toFixed(1)} m</span>
                    </div>
                    <input
                      type="range"
                      min="-4"
                      max="16"
                      step="0.5"
                      value={selectedShot.heightOffset || 0}
                      onChange={(e) => updateShot(selectedShot.id, { heightOffset: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300">
                      <span>Viewing Angle</span>
                      <span className="font-mono text-amber-300">{selectedShot.angleOffset || 0}°</span>
                    </div>
                    <input
                      type="range"
                      min="-25"
                      max="25"
                      step="1"
                      value={selectedShot.angleOffset || 0}
                      onChange={(e) => updateShot(selectedShot.id, { angleOffset: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
