'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Camera,
  Clapperboard,
  Cloud,
  Compass,
  Eye,
  FileImage,
  Footprints,
  Layers,
  Map as MapIcon,
  Maximize,
  Maximize2,
  MessageSquare,
  Moon,
  Pause,
  QrCode,
  RotateCcw,
  Route as RouteIcon,
  Settings,
  Sun,
  Sunset,
  Tag,
} from 'lucide-react';
import { getAllFloors, getBuildingInfo } from '@/features/campus/services/locationService';
import { evaluateRouteProgress, findNearestGraphNode } from '@/features/campus/services/navigationService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';
import {
  GAME_STATES,
  getGameState,
  playerTelemetry,
  setGameState,
  subscribeTelemetry,
  transitionGameState,
  updateSettings,
  useGameSelector,
} from '@/features/campus/systems/GameStore';
import SearchPanel from '@/components/interface/SearchPanel';
import LocationPanel from '@/components/interface/LocationPanel';
import RouteOverlayPanel from '@/components/interface/RouteOverlay';
import Campus2DMap from '@/components/interface/Campus2DMap';
import { CAMERA_VIEW_PRESETS } from '@/components/scene/CameraRig';
import { setCinematicState, useCinematicSelector } from '@/features/campus/cinematic/cinematicStore';

export default function GameHUD({
  onSelectLocation,
  onNavigateTo,
  onEnterWalk,
  onExitWalk,
  onInteract,
  onStepFloor,
  onResetCamera,
  onToggleFullscreen,
  onStartTour,
  onOpenQR,
}) {
  const floors = getAllFloors();
  const building = getBuildingInfo();

  const viewMode = useGameSelector((s) => s.viewMode);
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const activeFloor = useGameSelector((s) => s.activeFloor);
  const exploded = useGameSelector((s) => s.exploded);
  const showLabels = useGameSelector((s) => s.showLabels);
  const showMinimap = useGameSelector((s) => s.showMinimap);
  const selectedLocation = useGameSelector((s) => s.selectedLocation);
  const route = useGameSelector((s) => s.route);
  const accessibleOnly = useGameSelector((s) => s.accessibleOnly);
  const alternativeRoute = useGameSelector((s) => s.alternativeRoute);
  const interaction = useGameSelector((s) => s.interactionTarget);
  const pointerLocked = useGameSelector((s) => s.pointerLocked);
  const highContrast = useGameSelector((s) => s.settings.highContrast);
  const atmosphere = useGameSelector((s) => s.settings.atmosphere);
  const floorTransition = useGameSelector((s) => s.floorTransition);
  const tourActive = useGameSelector((s) => s.tour.active);
  const showAssistant = useGameSelector((s) => s.showAssistant);

  const [navProgress, setNavProgress] = useState(null);
  const [floorDrawerOpen, setFloorDrawerOpen] = useState(false);
  const [viewPresetIdx, setViewPresetIdx] = useState(0);
  const directorOpen = useCinematicSelector((s) => s.directorOpen);

  // Sync live route progress at ~4 Hz while walking with an active route (isolated to HUD state only)
  useEffect(() => {
    if (!route?.ok || cameraMode !== 'fp') return;
    let lastCheck = 0;
    const unsub = subscribeTelemetry((tel) => {
      const now = performance.now();
      if (now - lastCheck < 250) return;
      lastCheck = now;
      const prog = evaluateRouteProgress(route, tel.x, tel.z, tel.floorId);
      setNavProgress(prog);
    });
    return unsub;
  }, [route, cameraMode]);

  const effectiveNavProgress = route?.ok && cameraMode === 'fp' ? navProgress : null;

  const panelBg = highContrast
    ? 'border-white/50 bg-black/92 text-white'
    : 'border-white/15 bg-slate-950/78 text-slate-100';

  const currentFloorLabel =
    activeFloor === 'all' ? 'All Floors (G–6)' : getFloorLabel(activeFloor);
  const mapFloorId = activeFloor === 'all' ? playerTelemetry.floorId || 'ground' : activeFloor;
  const activeStep =
    route?.ok && effectiveNavProgress ? route.steps?.[effectiveNavProgress.activeStepIndex] : route?.steps?.[1] || route?.steps?.[0];

  const handleRecalculateFromHere = () => {
    if (!route?.to) return;
    const nearNode = findNearestGraphNode(playerTelemetry.x, playerTelemetry.z, playerTelemetry.floorId);
    if (nearNode) {
      onNavigateTo?.(route.to, { fromId: nearNode.id, startLabel: 'Current Position' });
    }
  };

  return (
    <>
      {/* TOP-LEFT: Compact Campus Identity + Search */}
      <div className="pointer-events-none fixed left-3 right-3 top-3 z-20 flex flex-col gap-2 sm:left-4 sm:right-auto sm:top-4 sm:max-w-sm">
        <div className={`pointer-events-auto flex items-center justify-between gap-2 rounded-xl border px-3 py-2 shadow-xl backdrop-blur-md ${panelBg}`}>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="flex items-center gap-1 truncate text-[10px] font-bold uppercase tracking-wide text-sky-400 sm:tracking-[0.14em]">
              <span className="truncate">{building.shortName}</span>
              <span className="text-white/30">·</span>
              <span className="shrink-0 text-emerald-400">{cameraMode === 'fp' ? 'Walk' : viewMode === '2d' ? '2D' : 'Overview'}</span>
            </div>
            <div className="truncate text-xs font-semibold text-white">
              {currentFloorLabel}
              {interaction?.room ? ` · Near ${interaction.room.roomNumber}` : ''}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              href="/"
              title="Back to Smart Navigator"
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-[11px] font-semibold text-sky-300 transition hover:bg-white/20"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>App</span>
            </Link>
            <button
              onClick={() => setGameState({ showDirectory: true })}
              title="Campus Directory (Tab)"
              className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/15"
            >
              Directory
            </button>
            <button
              onClick={() => transitionGameState(GAME_STATES.PAUSED)}
              title="Pause / Menu (Esc)"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
              aria-label="Pause menu"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="pointer-events-auto">
          <SearchPanel
            onSelectLocation={(loc) => onSelectLocation?.(loc)}
            onRouteTo={(loc) => onNavigateTo?.(loc)}
          />
        </div>
      </div>

      {/* TOP-RIGHT: Compact Action Bar + Collapsible Floor Rail */}
      <div className="pointer-events-auto fixed right-3 top-[118px] z-20 flex flex-col items-end gap-2 sm:right-4 sm:top-4">
        <div className={`flex flex-wrap items-center gap-1 rounded-xl border p-1.5 shadow-xl backdrop-blur-md ${panelBg}`}>
          {/* 3D / 2D Switch */}
          <button
            onClick={() => setGameState({ viewMode: viewMode === '3d' ? '2d' : '3d' })}
            className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold transition hover:bg-white/20"
            title="Switch 3D / 2D Map"
          >
            <MapIcon className="h-3.5 w-3.5 text-sky-400" />
            <span>{viewMode === '3d' ? '2D' : '3D'}</span>
          </button>

          {/* Walk / Overview Toggle */}
          {viewMode === '3d' && (
            <button
              onClick={() => (cameraMode === 'fp' ? onExitWalk?.() : onEnterWalk?.())}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                cameraMode === 'fp'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-sky-500 text-white hover:bg-sky-400'
              }`}
              title="Toggle First-Person Walk Mode"
            >
              {cameraMode === 'fp' ? <Eye className="h-3.5 w-3.5" /> : <Footprints className="h-3.5 w-3.5" />}
              <span>{cameraMode === 'fp' ? 'Overview' : 'Walk'}</span>
            </button>
          )}

          {/* Floor Selector Toggle */}
          <button
            onClick={() => setFloorDrawerOpen((o) => !o)}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
              floorDrawerOpen || activeFloor !== 'all'
                ? 'bg-sky-500/25 text-sky-300'
                : 'bg-white/5 text-slate-200 hover:bg-white/15'
            }`}
            title="Floor Isolation & Cutaway"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{activeFloor === 'all' ? 'Floors' : activeFloor.replace('floor-', 'F').toUpperCase()}</span>
          </button>

          {/* Camera View Presets (Overview -> Far View -> Quasar Stage -> Main Gate) */}
          {viewMode === '3d' && cameraMode !== 'fp' && (
            <button
              onClick={() => {
                const nextIdx = (viewPresetIdx + 1) % CAMERA_VIEW_PRESETS.length;
                const preset = CAMERA_VIEW_PRESETS[nextIdx];
                setViewPresetIdx(nextIdx);
                setGameState({
                  activeFloor: 'all',
                  exploded: false,
                  focusTarget: {
                    position: preset.position,
                    target: preset.target,
                    nonce: Date.now(),
                  },
                });
              }}
              className="hidden items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/15 sm:flex"
              title="Cycle Camera View (Overview · Far View · Quasar Stage · Main Gate)"
            >
              <Camera className="h-3.5 w-3.5 text-sky-400" />
              <span>{CAMERA_VIEW_PRESETS[viewPresetIdx]?.label || 'View'}</span>
            </button>
          )}

          {/* Cinematic Film Director */}
          {viewMode === '3d' && (
            <button
              onClick={() => {
                const next = !directorOpen;
                if (next) {
                  setGameState({ cameraMode: 'orbit', activeFloor: 'all', exploded: false });
                }
                setCinematicState({ directorOpen: next, playing: false });
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                directorOpen
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/10 text-amber-300 hover:bg-white/20'
              }`}
              title="Open 10-Shot Cinematic Film Director"
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>Film</span>
            </button>
          )}

          {/* Campus Tour */}
          {!tourActive && (
            <button
              onClick={onStartTour}
              className="hidden items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/15 sm:flex"
              title="Guided Campus Tour"
            >
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              <span>Tour</span>
            </button>
          )}

          {/* Campus Assistant */}
          <button
            onClick={() => setGameState({ showAssistant: !showAssistant })}
            className={`rounded-lg p-1.5 transition ${
              showAssistant ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-200 hover:bg-white/15'
            }`}
            title="Campus Assistant"
            aria-label="Campus Assistant"
          >
            {showAssistant ? <Bot className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
          </button>

          {/* PDF Plans */}
          <button
            onClick={() => setGameState({ showPlanModal: true })}
            className="rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
            title="2D Architect PDF Plans"
            aria-label="PDF Plans"
          >
            <FileImage className="h-3.5 w-3.5 text-sky-400" />
          </button>

          {/* Atmosphere Quick Toggle */}
          <button
            onClick={() => {
              const order = ['daylight', 'overcast', 'evening', 'night'];
              const next = order[(order.indexOf(atmosphere) + 1) % order.length];
              updateSettings({ atmosphere: next });
            }}
            className="rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
            title={`Sky / Atmosphere: ${atmosphere} (click to cycle)`}
            aria-label="Cycle atmosphere"
          >
            {atmosphere === 'night' ? (
              <Moon className="h-3.5 w-3.5 text-sky-300" />
            ) : atmosphere === 'evening' ? (
              <Sunset className="h-3.5 w-3.5 text-amber-400" />
            ) : atmosphere === 'overcast' ? (
              <Cloud className="h-3.5 w-3.5 text-slate-300" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-300" />
            )}
          </button>

          {/* Settings */}
          <button
            onClick={() => transitionGameState(GAME_STATES.SETTINGS)}
            className="rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          {/* Fullscreen */}
          <button
            onClick={onToggleFullscreen}
            className="hidden rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15 sm:block"
            title="Fullscreen (F)"
            aria-label="Fullscreen"
          >
            <Maximize className="h-3.5 w-3.5" />
          </button>

          {/* Reset Camera */}
          <button
            onClick={onResetCamera}
            className="rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
            title="Reset View"
            aria-label="Reset camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Collapsible Compact Floor Rail */}
        {floorDrawerOpen && (
          <div className={`flex flex-col gap-1.5 rounded-xl border p-2 shadow-xl backdrop-blur-md ${panelBg}`}>
            <div className="flex flex-wrap justify-end gap-1">
              <button
                onClick={() => setGameState({ activeFloor: 'all' })}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  activeFloor === 'all' ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/15'
                }`}
              >
                All
              </button>
              {floors.map((fl) => (
                <button
                  key={fl.id}
                  onClick={() => {
                    setGameState({ activeFloor: fl.id, exploded: false });
                    if (cameraMode === 'fp') {
                      setGameState({
                        fpSpawn: {
                          x: fl.id === 'ground' ? 33.5 : 6.6,
                          z: fl.id === 'ground' ? 22.0 : 2.6,
                          yaw: fl.id === 'ground' ? 0 : Math.PI / 2,
                          nonce: Date.now(),
                        },
                      });
                    }
                  }}
                  title={fl.label}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    activeFloor === fl.id ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {fl.shortLabel}
                </button>
              ))}
            </div>

            {viewMode === '3d' && cameraMode !== 'fp' && (
              <div className="flex items-center justify-end gap-1 border-t border-white/10 pt-1.5">
                <button
                  onClick={() =>
                    setGameState((s) => ({
                      exploded: !s.exploded,
                      activeFloor: !s.exploded ? 'all' : s.activeFloor,
                    }))
                  }
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    exploded ? 'bg-amber-500 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>{exploded ? 'Stacked' : 'Explode'}</span>
                </button>
                <button
                  onClick={() => setGameState((s) => ({ showLabels: !s.showLabels }))}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    showLabels ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <Tag className="h-3 w-3" />
                  <span>Labels</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CENTER-TOP: Turn-by-Turn Active Direction Banner (when navigating in Walk mode) */}
      {route?.ok && cameraMode === 'fp' && viewMode === '3d' && (
        <div className="pointer-events-none fixed left-1/2 top-4 z-20 -translate-x-1/2">
          <div className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2 shadow-xl backdrop-blur-md ${panelBg}`}>
            <RouteIcon className="h-4 w-4 shrink-0 text-amber-400" />
            <div className="text-xs">
              <div className="font-bold text-white">
                {effectiveNavProgress?.arrived
                  ? `Arrived at ${route.to?.roomNumber} · ${route.to?.name}`
                  : activeStep?.text || `Proceed to ${route.to?.name}`}
              </div>
              <div className="text-[11px] text-slate-300">
                {effectiveNavProgress ? `${effectiveNavProgress.remainingDistanceM} m remaining` : `${route.totalDistance} m total`}
                {route.accessibleOnly ? ' · Step-free' : ''}
              </div>
            </div>
            {effectiveNavProgress?.offRoute && (
              <button
                onClick={handleRecalculateFromHere}
                className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
              >
                <AlertTriangle className="h-3 w-3" />
                <span>Reroute</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* CENTER CROSSHAIR + CONTEXTUAL INTERACTION PROMPT (Walk Mode) */}
      {viewMode === '3d' && cameraMode === 'fp' && (
        <>
          <div className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <div className={`h-2 w-2 rounded-full border transition ${interaction ? 'scale-125 border-sky-300 bg-sky-400/80' : 'border-white/75 bg-white/30'}`} />
          </div>

          {floorTransition?.active && (
            <div className="pointer-events-none fixed left-1/2 top-1/2 z-30 -translate-x-1/2 translate-y-8 rounded-xl border border-sky-400/40 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-sky-300 shadow-xl backdrop-blur-md">
              {floorTransition.mode === 'lift' ? 'Elevator moving to ' : 'Climbing stairs to '}
              {getFloorLabel(floorTransition.toFloorId)}…
            </div>
          )}

          {interaction && !floorTransition?.active && (
            <div className="pointer-events-auto fixed left-1/2 top-[58%] z-20 -translate-x-1/2">
              <div className={`rounded-xl border px-4 py-2.5 text-center shadow-2xl backdrop-blur-md ${panelBg}`}>
                <div className="text-xs font-bold text-white">{interaction.displayName}</div>
                <div className="text-[11px] text-slate-300">{interaction.subtitle}</div>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    onClick={() => onInteract?.(interaction)}
                    className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-sky-400"
                  >
                    {interaction.actionLabel}
                  </button>
                  {interaction.type === 'stair' && (
                    <button
                      onClick={() => onStepFloor?.(-1, interaction.connector)}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20"
                    >
                      [Q] Down
                    </button>
                  )}
                  {interaction.type === 'room' && (
                    <button
                      onClick={() => onNavigateTo?.(interaction.room)}
                      className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950"
                    >
                      [Enter] Route
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Compact Bottom Movement Hint */}
          <div className="pointer-events-none fixed bottom-3 left-1/2 z-20 hidden -translate-x-1/2 md:block">
            <div className="rounded-lg border border-white/10 bg-slate-950/75 px-3 py-1 text-[11px] text-slate-300 backdrop-blur">
              {pointerLocked
                ? 'WASD Move · Shift Sprint · E Interact · Tab Directory · M Minimap · Esc Unlock/Pause'
                : 'WASD Move · Drag or Double-Click to Look · E Interact · Tab Directory · Esc Pause'}
            </div>
          </div>
        </>
      )}

      {/* BOTTOM-LEFT: Route Panel & Selected Location Panel */}
      {!directorOpen && (
        <div className="pointer-events-none fixed bottom-3 left-3 z-20 flex flex-col gap-2.5 sm:bottom-4 sm:left-4 sm:flex-row sm:items-end">
        {route && (
          <div className="pointer-events-auto">
            <RouteOverlayPanel
              route={route}
              activeStepIndex={effectiveNavProgress?.activeStepIndex ?? 0}
              offRoute={Boolean(effectiveNavProgress?.offRoute)}
              alternativeRoute={alternativeRoute}
              onToggleAlternative={() => {
                const next = !alternativeRoute;
                setGameState({ alternativeRoute: next });
                if (route?.to) onNavigateTo?.(route.to, { alternativeRoute: next });
              }}
              onRecalculate={handleRecalculateFromHere}
              onClear={() => setGameState({ route: null, offRoute: false })}
              onJumpFloor={(fid) => {
                setGameState({ exploded: false, activeFloor: fid });
                if (cameraMode === 'fp') {
                  setGameState({
                    fpSpawn: {
                      x: fid === 'ground' ? 33.5 : 6.6,
                      z: fid === 'ground' ? 9.6 : 2.6,
                      yaw: fid === 'ground' ? 0 : Math.PI / 2,
                      nonce: Date.now(),
                    },
                  });
                }
              }}
            />
          </div>
        )}

        {selectedLocation && (
          <div className="pointer-events-auto">
            <LocationPanel
              location={selectedLocation}
              accessibleOnly={accessibleOnly}
              onToggleAccessible={() => {
                const next = !accessibleOnly;
                setGameState({ accessibleOnly: next });
                if (route && selectedLocation) {
                  onNavigateTo?.(selectedLocation, { accessibleOnly: next });
                }
              }}
              onNavigate={(loc) => onNavigateTo?.(loc)}
              onSetStart={(loc) => setGameState({ startLocationId: loc.id })}
              onOpenQR={(loc) => onOpenQR?.(loc)}
              onClose={() => setGameState({ selectedLocation: null })}
            />
          </div>
        )}
        </div>
      )}

      {/* BOTTOM-RIGHT: Live Synced Minimap */}
      {!directorOpen && viewMode === '3d' && showMinimap && (
        <div className="pointer-events-auto fixed bottom-3 right-3 z-20 hidden sm:block sm:bottom-4 sm:right-4">
          <Campus2DMap
            floorId={mapFloorId}
            selectedLocationId={selectedLocation?.id || null}
            route={route}
            compact
            onExpand={() => setGameState({ viewMode: '2d' })}
          />
        </div>
      )}
    </>
  );
}
