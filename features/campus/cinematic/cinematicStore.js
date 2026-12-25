'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_CINEMATIC_SHOTS } from '@/features/campus/cinematic/defaultShots';

function cloneShots(list) {
  return JSON.parse(JSON.stringify(list));
}

const initialState = {
  directorOpen: false,
  playing: false,
  playingMode: 'film', // 'film' | 'shot'
  activeShotIndex: 0,
  selectedShotId: DEFAULT_CINEMATIC_SHOTS[0].id,
  loopFilm: false,
  hideHudOnPlay: true,
  exporting: false,
  hideAllUi: false,
  controlsHidden: false,
  exportStatus: '',
  exportProgress: 0,
  shots: cloneShots(DEFAULT_CINEMATIC_SHOTS),
  captureNonce: 0,
};

let state = { ...initialState };
const listeners = new Set();

// 60Hz mutable telemetry for timeline scrubber & smooth lighting interpolation
export const cinematicTelemetry = {
  shotIndex: 0,
  shotProgress: 0,
  elapsedTotal: 0,
  totalDuration: DEFAULT_CINEMATIC_SHOTS.reduce((s, x) => s + x.duration / (x.speed || 1), 0),
  lightingFrom: 'daylight',
  lightingTo: 'daylight',
  lightingFactor: 1,
  manualScrub: false,
  cameraPos: [44, 42, 82],
  cameraTarget: [2, 6, 12],
};

const telListeners = new Set();

export function emitCinematicTelemetry() {
  telListeners.forEach((fn) => fn(cinematicTelemetry));
}

export function subscribeCinematicTelemetry(fn) {
  telListeners.add(fn);
  return () => telListeners.delete(fn);
}

export function getCinematicState() {
  return state;
}

export function setCinematicState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  if (!patch) return;
  state = { ...state, ...patch };
  recomputeTotalDuration();
  listeners.forEach((l) => l());
}

export function recomputeTotalDuration() {
  cinematicTelemetry.totalDuration = state.shots.reduce(
    (sum, s) => sum + Math.max(1, (s.duration || 8) / Math.max(0.2, s.speed || 1)),
    0
  );
}

export function updateShot(shotId, patch) {
  setCinematicState((s) => ({
    shots: s.shots.map((sh) => (sh.id === shotId ? { ...sh, ...patch } : sh)),
  }));
}

export function moveShot(index, delta) {
  setCinematicState((s) => {
    const target = index + delta;
    if (target < 0 || target >= s.shots.length) return null;
    const next = [...s.shots];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    return {
      shots: next,
      activeShotIndex: s.activeShotIndex === index ? target : s.activeShotIndex,
    };
  });
}

export function duplicateShot(index) {
  setCinematicState((s) => {
    const src = s.shots[index];
    if (!src) return null;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = `${src.id}-copy-${Date.now().toString(36).slice(-4)}`;
    copy.title = `${src.title} (Copy)`;
    const next = [...s.shots];
    next.splice(index + 1, 0, copy);
    return {
      shots: next,
      selectedShotId: copy.id,
      activeShotIndex: index + 1,
    };
  });
}

export function removeShot(index) {
  setCinematicState((s) => {
    if (s.shots.length <= 1) return null;
    const next = s.shots.filter((_, i) => i !== index);
    const nextIdx = Math.min(index, next.length - 1);
    return {
      shots: next,
      activeShotIndex: nextIdx,
      selectedShotId: next[nextIdx]?.id || null,
    };
  });
}

export function resetDefaultShots() {
  const fresh = cloneShots(DEFAULT_CINEMATIC_SHOTS);
  cinematicTelemetry.shotIndex = 0;
  cinematicTelemetry.shotProgress = 0;
  cinematicTelemetry.elapsedTotal = 0;
  setCinematicState({
    shots: fresh,
    activeShotIndex: 0,
    selectedShotId: fresh[0].id,
    playing: false,
  });
  emitCinematicTelemetry();
}

export function seekToShot(index, progress = 0) {
  const clampedIdx = Math.max(0, Math.min(state.shots.length - 1, index));
  const p = Math.max(0, Math.min(1, progress));
  let elapsed = 0;
  for (let i = 0; i < clampedIdx; i++) {
    const sh = state.shots[i];
    elapsed += (sh.duration || 8) / Math.max(0.2, sh.speed || 1);
  }
  const active = state.shots[clampedIdx];
  if (active) {
    elapsed += ((active.duration || 8) / Math.max(0.2, active.speed || 1)) * p;
  }

  cinematicTelemetry.shotIndex = clampedIdx;
  cinematicTelemetry.shotProgress = p;
  cinematicTelemetry.elapsedTotal = elapsed;
  if (active) {
    cinematicTelemetry.lightingFrom = active.transitionFrom || active.lightingPreset || 'daylight';
    cinematicTelemetry.lightingTo = active.lightingPreset || 'daylight';
    cinematicTelemetry.lightingFactor = active.transitionFrom ? p : 1;
  }

  setCinematicState({
    activeShotIndex: clampedIdx,
    selectedShotId: active?.id || state.selectedShotId,
  });
  emitCinematicTelemetry();
}

export function subscribeCinematicState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCinematicSelector(selector) {
  return useSyncExternalStore(
    subscribeCinematicState,
    () => selector(state),
    () => selector(initialState)
  );
}
