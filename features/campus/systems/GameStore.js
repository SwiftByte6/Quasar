'use client';

import { useSyncExternalStore } from 'react';

export const GAME_STATES = {
  MAIN_MENU: 'MAIN_MENU',
  LOADING: 'LOADING',
  EXPLORE: 'EXPLORE',
  WALK: 'WALK',
  NAVIGATION: 'NAVIGATION',
  INSPECTION: 'INSPECTION',
  FLOOR_TRANSITION: 'FLOOR_TRANSITION',
  PAUSED: 'PAUSED',
  SETTINGS: 'SETTINGS',
};

export const DEFAULT_SETTINGS = {
  quality: 'medium', // 'low' | 'medium' | 'high'
  atmosphere: 'daylight', // 'daylight' | 'overcast' | 'evening' | 'night'
  walkSpeed: 4.8,
  sprintSpeed: 8.6,
  mouseSensitivity: 1.0,
  fov: 55,
  headBob: true,
  reducedMotion: false,
  highContrast: false,
  audioEnabled: false,
  masterVolume: 0.35,
};

const initialState = {
  gameState: GAME_STATES.EXPLORE,
  previousGameState: GAME_STATES.EXPLORE,
  viewMode: '3d', // '3d' | '2d'
  cameraMode: 'orbit', // 'orbit' | 'fp'
  activeFloor: 'all',
  exploded: false,
  showLabels: true,
  showMinimap: true,
  showDirectory: false,
  showPlanModal: false,
  showAssistant: false,
  showQRModal: false,
  showWelcomeBanner: true,
  selectedLocation: null,
  startLocationId: 'main-entrance',
  route: null,
  accessibleOnly: false,
  alternativeRoute: false,
  focusTarget: null,
  resetSignal: 0,
  pointerLocked: false,
  fpSpawn: { x: 33.5, z: 22.0, yaw: 0, nonce: 0 },
  interactionTarget: null, // { id, type, displayName, subtitle, locationId, floorId, actionLabel, secondaryLabel, connector }
  elevatorPrompt: null, // { connector, currentFloorId }
  floorTransition: null, // { active, fromFloorId, toFloorId, mode: 'lift'|'stair', progress }
  tour: { active: false, paused: false, stepIndex: 0 },
  recentLocationIds: [],
  offRoute: false,
  activeStepIndex: 0,
  sceneReady: false,
  settings: { ...DEFAULT_SETTINGS },
};

let state = { ...initialState };
const listeners = new Set();

// High-frequency 60Hz mutable player telemetry (avoids triggering React re-renders per frame)
export const playerTelemetry = {
  x: 33.5,
  y: 1.93,
  z: 22.0,
  yaw: 0,
  pitch: 0,
  floorId: 'ground',
  speed: 0,
  isMoving: false,
  isSprinting: false,
  nearestRoom: null,
  nearConnector: null,
  nearestNodeId: null,
  updatedAt: 0,
};

const telemetryListeners = new Set();

export function emitTelemetry() {
  telemetryListeners.forEach((fn) => fn(playerTelemetry));
}

export function subscribeTelemetry(fn) {
  telemetryListeners.add(fn);
  return () => telemetryListeners.delete(fn);
}

export function getGameState() {
  return state;
}

export function setGameState(updater) {
  const nextPartial = typeof updater === 'function' ? updater(state) : updater;
  if (!nextPartial) return;
  state = { ...state, ...nextPartial };
  listeners.forEach((l) => l());
}

export function updateSettings(partial) {
  state = {
    ...state,
    settings: { ...state.settings, ...partial },
  };
  listeners.forEach((l) => l());
}

export function transitionGameState(nextState) {
  const prev = state.gameState;
  if (prev === nextState) return;
  const patch = {
    gameState: nextState,
    previousGameState:
      prev !== GAME_STATES.PAUSED && prev !== GAME_STATES.SETTINGS
        ? prev
        : state.previousGameState,
  };
  if (nextState === GAME_STATES.PAUSED && typeof document !== 'undefined' && document.pointerLockElement) {
    document.exitPointerLock?.();
  }
  setGameState(patch);
}

export function pushRecentLocation(locationId) {
  if (!locationId) return;
  const next = [locationId, ...state.recentLocationIds.filter((id) => id !== locationId)].slice(0, 8);
  setGameState({ recentLocationIds: next });
}

export function subscribeGameState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useGameSelector(selector) {
  return useSyncExternalStore(
    subscribeGameState,
    () => selector(state),
    () => selector(initialState)
  );
}
