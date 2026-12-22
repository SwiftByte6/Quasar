'use client';

/**
 * Shared client-side store for the VPPCOE&VA Smart Campus Navigation App.
 * Connects Home, Guided Navigation, Live Map, Campus Plans, QR Scan, and 3D View
 * to the single authoritative location & navigation graph services.
 */
import { useSyncExternalStore } from 'react';
import { getLocationById } from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { getTouchpointById, getTouchpointsForLocation } from '@/features/campus/services/touchpointService';

export const DEFAULT_APP_PREFS = {
  language: 'en', // 'en' | 'hi' | 'mr'
  voiceId: 'EXAVITQu4vr4xnSDxMaL', // Sarah (clear, calm)
  voiceSpeed: 1.0,
  voiceVolume: 0.9,
  voiceEnabled: true,
  textGuidance: true,
  accessibleOnly: false,
  highContrast: false,
  reducedMotion: false,
  largerText: false,
};

const initialAppState = {
  startLocationId: 'main-entrance',
  startTouchpointId: 'tp-main-entrance',
  startLabel: 'GATE · Main Entrance (A-Wing Porch)',
  startFloorId: 'ground',
  startSource: 'default', // 'default' | 'manual' | 'qr' | 'gps'
  startVerified: false,
  destinationLocationId: null,
  route: null,
  alternativeRoute: false,
  activeStepIndex: 0,
  activeTouchpointIndex: 0,
  navActive: false,
  hideBottomNav: false,
  appEntered: false,
  recentLocationIds: [],
  gps: {
    status: 'idle', // 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable'
    lat: null,
    lng: null,
    accuracy: null,
    updatedAt: null,
  },
  prefs: { ...DEFAULT_APP_PREFS },
};

const STORAGE_KEY = 'vppcoe_nav_state_v1';
let appState = { ...initialAppState };
let hasHydratedOrWritten = false;
const listeners = new Set();

function persistSessionState(state) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        startLocationId: state.startLocationId,
        startTouchpointId: state.startTouchpointId,
        startLabel: state.startLabel,
        startFloorId: state.startFloorId,
        startSource: state.startSource,
        startVerified: state.startVerified,
        recentLocationIds: state.recentLocationIds,
        appEntered: state.appEntered,
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function hydrateSessionState() {
  if (hasHydratedOrWritten || typeof window === 'undefined') return;
  hasHydratedOrWritten = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && typeof saved === 'object') {
      appState = { ...appState, ...saved };
      notify();
    }
  } catch {
    // ignore corrupted session storage
  }
}

function notify() {
  listeners.forEach((l) => l());
}

export function getAppState() {
  return appState;
}

export function setAppState(updater) {
  const patch = typeof updater === 'function' ? updater(appState) : updater;
  if (!patch) return;
  hasHydratedOrWritten = true;
  appState = { ...appState, ...patch };
  persistSessionState(appState);
  notify();
}

export function updateAppPrefs(partial) {
  appState = { ...appState, prefs: { ...appState.prefs, ...partial } };
  notify();
}

export function setStartingLocation(locationId, { source = 'manual', touchpointId = null, label = null, floorId = null } = {}) {
  const loc = getLocationById(locationId);
  const tp = touchpointId ? getTouchpointById(touchpointId) : (loc ? getTouchpointsForLocation(loc.id)[0] : getTouchpointById(locationId)) || null;
  const resolvedId = loc?.id || tp?.locationId || tp?.graphNodeId || locationId;
  if (!resolvedId) return null;

  const resolvedLabel = label || (loc ? `${loc.roomNumber} · ${loc.name}` : tp?.title || resolvedId);
  const resolvedFloor = floorId || loc?.floorId || tp?.floorId || 'ground';

  setAppState({
    startLocationId: resolvedId,
    startTouchpointId: tp?.touchpointId || null,
    startLabel: resolvedLabel,
    startFloorId: resolvedFloor,
    startSource: source,
    startVerified: source === 'qr' || source === 'manual',
  });
  if (appState.destinationLocationId) {
    calculateAndSetRoute(appState.destinationLocationId, { fromId: resolvedId, startLabel: resolvedLabel });
  }
  return loc || { id: resolvedId, name: resolvedLabel, floorId: resolvedFloor };
}

export function calculateAndSetRoute(destinationId, options = {}) {
  hydrateSessionState();
  const loc = getLocationById(destinationId);
  if (!loc) return null;
  const fromId = options.fromId || appState.startLocationId || 'main-entrance';
  const startLabel = options.startLabel ?? appState.startLabel ?? null;
  const accessibleOnly = options.accessibleOnly ?? appState.prefs.accessibleOnly;
  const alternativeRoute = options.alternativeRoute ?? appState.alternativeRoute;

  const route = getNavigationRoute(fromId, loc.id, {
    accessibleOnly,
    alternativeRoute,
    startLabel,
  });

  const recent = [loc.id, ...appState.recentLocationIds.filter((id) => id !== loc.id)].slice(0, 8);
  setAppState({
    destinationLocationId: loc.id,
    route,
    alternativeRoute,
    activeStepIndex: 0,
    activeTouchpointIndex: 0,
    navActive: Boolean(route?.ok),
    recentLocationIds: recent,
  });
  return route;
}

export function stopActiveNavigation() {
  setAppState({
    navActive: false,
    route: null,
    activeStepIndex: 0,
    activeTouchpointIndex: 0,
  });
}

export function advanceNavigationStep(delta = 1) {
  const route = appState.route;
  if (!route?.ok || !route.steps?.length) return 0;
  const next = Math.max(0, Math.min(route.steps.length - 1, appState.activeStepIndex + delta));
  setAppState({ activeStepIndex: next });
  return next;
}

export function useAppSelector(selector) {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(appState),
    () => selector(initialAppState)
  );
}
