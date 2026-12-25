'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAllFloors,
  getFloor,
  getLocationById,
  getRoomDetails,
  searchLocations,
} from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { parseCampusQRParams } from '@/features/campus/services/qrService';
import { getTouchpointById } from '@/features/campus/services/touchpointService';
import { setStartingLocation } from '@/features/campus/systems/AppNavigationStore';
import { getFloorY } from '@/features/campus/utils/coordinates';
import {
  GAME_STATES,
  getGameState,
  pushRecentLocation,
  setGameState,
  transitionGameState,
  useGameSelector,
} from '@/features/campus/systems/GameStore';
import { InputManager } from '@/features/campus/systems/InputManager';
import { AudioManager } from '@/features/campus/systems/AudioManager';
import tourStops from '@/features/campus/data/tourStops.json';
import GameHUD from '@/components/interface/GameHUD';
import PauseMenu from '@/components/interface/PauseMenu';
import SettingsPanel from '@/components/interface/SettingsPanel';
import CampusDirectory from '@/components/interface/CampusDirectory';
import ElevatorModal from '@/components/interface/ElevatorModal';
import MobileControls from '@/components/interface/MobileControls';
import CampusAssistant from '@/components/interface/CampusAssistant';
import GuidedTourHUD from '@/components/interface/GuidedTourHUD';
import QRModal from '@/components/interface/QRModal';
import PlanViewerModal from '@/components/interface/PlanViewerModal';
import Campus2DMap from '@/components/interface/Campus2DMap';
import LoadingScreen from '@/components/interface/LoadingScreen';
import CinematicDirector from '@/components/interface/CinematicDirector';
import { seekToShot, setCinematicState, useCinematicSelector } from '@/features/campus/cinematic/cinematicStore';
import { startCanvasVideoExport } from '@/features/campus/cinematic/videoExporter';

const CampusCanvas = dynamic(() => import('@/components/scene/CampusCanvas'), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

export default function CampusViewer() {
  const viewMode = useGameSelector((s) => s.viewMode);
  const activeFloor = useGameSelector((s) => s.activeFloor);
  const selectedLocation = useGameSelector((s) => s.selectedLocation);
  const route = useGameSelector((s) => s.route);
  const showPlanModal = useGameSelector((s) => s.showPlanModal);

  const [qrLocation, setQrLocation] = useState(null);
  const [activeKiosk, setActiveKiosk] = useState(null);
  const exporterRef = useRef(null);
  const directorOpen = useCinematicSelector((s) => s.directorOpen);
  const cinematicPlaying = useCinematicSelector((s) => s.playing);
  const cinematicExporting = useCinematicSelector((s) => s.exporting);
  const controlsHidden = useCinematicSelector((s) => s.controlsHidden);
  const hideViewportUi = cinematicExporting || cinematicPlaying || (directorOpen && controlsHidden);

  const handleStopExport = useCallback(() => {
    setCinematicState({ playing: false, exporting: false, exportStatus: 'Finalizing video download...' });
    exporterRef.current?.stop();
    exporterRef.current = null;
  }, []);

  const handleStartExport = useCallback(() => {
    setGameState({ viewMode: '3d', cameraMode: 'orbit', activeFloor: 'all', exploded: false, showLabels: false });
    seekToShot(0, 0);
    const recorder = startCanvasVideoExport({
      fps: 30,
      onError: (msg) => {
        setCinematicState({ playing: false, exporting: false, exportStatus: `Export failed: ${msg}` });
      },
      onComplete: ({ sizeMB, ext }) => {
        setCinematicState({
          exporting: false,
          exportStatus: `Exported complete film (${sizeMB} MB .${ext})`,
        });
      },
    });
    if (!recorder) return;
    exporterRef.current = recorder;
    setCinematicState({
      directorOpen: true,
      exporting: true,
      exportStatus: '',
      playing: true,
      playingMode: 'film',
    });
  }, []);

  const focusLocation = useCallback((locOrId) => {
    const loc = typeof locOrId === 'string' ? getLocationById(locOrId) : locOrId;
    if (!loc) return null;

    const st = getGameState();
    pushRecentLocation(loc.id);
    setGameState({
      selectedLocation: loc,
      activeFloor: loc.floorId,
      exploded: false,
    });

    if (st.cameraMode === 'fp') {
      const dx = (loc.doorPosition?.[0] ?? loc.position[0]) - loc.position[0];
      const dz = (loc.doorPosition?.[2] ?? loc.position[2]) - loc.position[2];
      const len = Math.hypot(dx, dz) || 1;
      setGameState({
        fpSpawn: {
          x: (loc.doorPosition?.[0] ?? loc.position[0]) + (dx / len) * 1.25,
          z: (loc.doorPosition?.[2] ?? loc.position[2]) + (dz / len) * 1.25,
          yaw: Math.atan2(-dx, -dz),
          nonce: Date.now(),
        },
      });
    } else {
      const y = getFloorY(loc.floorId, false) + 1.8;
      const [x, , z] = loc.position;
      setGameState({
        gameState: GAME_STATES.INSPECTION,
        focusTarget: {
          position: [x + 14, y + 14, z + 20],
          target: [x, y, z],
          nonce: Date.now(),
        },
      });
    }
    return loc;
  }, []);

  const enterFirstPerson = useCallback((floorId) => {
    const st = getGameState();
    const targetFloor =
      floorId && floorId !== 'all'
        ? floorId
        : st.activeFloor === 'all'
        ? 'ground'
        : st.activeFloor;

    setGameState({
      activeFloor: targetFloor,
      exploded: false,
      viewMode: '3d',
      cameraMode: 'fp',
      gameState: GAME_STATES.WALK,
      fpSpawn: {
        x: targetFloor === 'ground' ? 33.5 : 6.6,
        z: targetFloor === 'ground' ? 22.0 : 2.6,
        yaw: targetFloor === 'ground' ? 0 : Math.PI,
        nonce: Date.now(),
      },
    });
  }, []);

  const exitFirstPerson = useCallback(() => {
    InputManager.exitPointerLock();
    setGameState({
      cameraMode: 'orbit',
      interactionTarget: null,
      elevatorPrompt: null,
      gameState: GAME_STATES.EXPLORE,
    });
  }, []);

  const handleNavigateTo = useCallback((locOrId, opts = {}) => {
    const loc = typeof locOrId === 'string' ? getLocationById(locOrId) : locOrId;
    if (!loc) return null;

    const st = getGameState();
    const fromId = opts.fromId ?? st.startLocationId ?? 'main-entrance';
    const useAccessible = opts.accessibleOnly ?? st.accessibleOnly;
    const useAlt = opts.alternativeRoute ?? st.alternativeRoute;

    const result = getNavigationRoute(fromId, loc.id, {
      accessibleOnly: useAccessible,
      alternativeRoute: useAlt,
      startLabel: opts.startLabel,
    });

    pushRecentLocation(loc.id);
    AudioManager.playInteract();

    const patch = {
      route: result,
      selectedLocation: loc,
      offRoute: false,
      gameState: st.cameraMode === 'fp' ? GAME_STATES.WALK : GAME_STATES.NAVIGATION,
    };

    if (st.cameraMode !== 'fp') {
      if (result.ok && result.hasFloorChange && st.viewMode === '3d') {
        patch.activeFloor = 'all';
        patch.exploded = true;
      } else if (result.ok) {
        patch.activeFloor = loc.floorId;
      }
      const y = getFloorY(loc.floorId, result.ok && result.hasFloorChange ? true : false) + 2;
      patch.focusTarget = {
        position: [loc.position[0] + 18, y + 20, loc.position[2] + 28],
        target: [loc.position[0], y, loc.position[2]],
        nonce: Date.now(),
      };
    }

    setGameState(patch);
    return result;
  }, []);

  const handleStepFloor = useCallback((delta, connector) => {
    const st = getGameState();
    const floors = getAllFloors();
    const currentId = st.activeFloor === 'all' ? 'ground' : st.activeFloor;
    const idx = floors.findIndex((f) => f.id === currentId);
    const nextIdx = Math.max(0, Math.min(floors.length - 1, idx + delta));
    if (nextIdx === idx) return;

    const nextFloor = floors[nextIdx];
    AudioManager.playClick();
    let targetX = 6.6;
    let targetZ = 2.4;
    if (connector) {
      if (connector.type === 'stair') {
        const s = Math.sin(connector.rotY || 0);
        const c = Math.cos(connector.rotY || 0);
        const exitDist = connector.d / 2 + 0.65;
        targetX = connector.x + exitDist * s;
        targetZ = connector.z + exitDist * c;
      } else {
        targetX = connector.x;
        targetZ = connector.z + 2.4;
      }
    }
    setGameState({
      gameState: GAME_STATES.FLOOR_TRANSITION,
      floorTransition: {
        active: true,
        fromFloorId: currentId,
        toFloorId: nextFloor.id,
        mode: connector?.type === 'lift' ? 'lift' : 'stair',
        targetX,
        targetZ,
      },
    });
  }, []);

  const handleInteract = useCallback(
    (target) => {
      const interaction = target || getGameState().interactionTarget;
      if (!interaction) return;
      AudioManager.playInteract();

      if (interaction.type === 'lift') {
        InputManager.exitPointerLock();
        setGameState({
          elevatorPrompt: {
            connector: interaction.connector,
            currentFloorId: interaction.floorId,
          },
        });
        return;
      }

      if (interaction.type === 'kiosk') {
        InputManager.exitPointerLock();
        setActiveKiosk({
          kiosk: interaction.kiosk,
          touchpoint: getTouchpointById(interaction.kiosk.touchpointId),
        });
        return;
      }

      if (interaction.type === 'stair') {
        handleStepFloor(1, interaction.connector);
        return;
      }

      if (interaction.room) {
        pushRecentLocation(interaction.room.id);
        setGameState({ selectedLocation: interaction.room });
        return;
      }

      if (interaction.locationId) {
        const loc = getLocationById(interaction.locationId);
        if (loc) setGameState({ selectedLocation: loc });
      }
    },
    [handleStepFloor]
  );

  const handleReset = useCallback(() => {
    InputManager.exitPointerLock();
    setGameState((s) => ({
      cameraMode: 'orbit',
      viewMode: '3d',
      activeFloor: 'all',
      exploded: false,
      gameState: GAME_STATES.EXPLORE,
      interactionTarget: null,
      elevatorPrompt: null,
      resetSignal: s.resetSignal + 1,
    }));
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const applyTourStop = useCallback((stop) => {
    if (!stop) return;
    const loc = stop.locationId ? getLocationById(stop.locationId) : null;
    setGameState({
      viewMode: '3d',
      cameraMode: 'orbit',
      activeFloor: stop.floorId || 'all',
      exploded: Boolean(stop.exploded),
      selectedLocation: loc,
      focusTarget: {
        position: stop.cameraPos,
        target: stop.target,
        nonce: Date.now(),
      },
    });
  }, []);

  const startTour = useCallback(() => {
    InputManager.exitPointerLock();
    setGameState({
      tour: { active: true, paused: false, stepIndex: 0 },
    });
    applyTourStop(tourStops[0]);
  }, [applyTourStop]);

  // Global keyboard shortcuts via InputManager
  useEffect(() => {
    InputManager.attach(null, (locked) => setGameState({ pointerLocked: locked }));

    const offEsc = InputManager.onAction('Escape', () => {
      const st = getGameState();
      if (st.elevatorPrompt) return setGameState({ elevatorPrompt: null });
      if (st.showDirectory) return setGameState({ showDirectory: false });
      if (st.showPlanModal) return setGameState({ showPlanModal: false });
      if (st.showAssistant) return setGameState({ showAssistant: false });
      if (st.gameState === GAME_STATES.SETTINGS) {
        return setGameState({
          gameState: st.previousGameState === GAME_STATES.WALK ? GAME_STATES.WALK : GAME_STATES.EXPLORE,
        });
      }
      if (st.gameState === GAME_STATES.PAUSED) {
        return setGameState({
          gameState: st.cameraMode === 'fp' ? GAME_STATES.WALK : GAME_STATES.EXPLORE,
        });
      }
      transitionGameState(GAME_STATES.PAUSED);
    });

    const offTab = InputManager.onAction('Tab', () => {
      const st = getGameState();
      if (!st.showDirectory) InputManager.exitPointerLock();
      setGameState({ showDirectory: !st.showDirectory });
    });

    const offM = InputManager.onAction('KeyM', () => {
      setGameState((s) => ({ showMinimap: !s.showMinimap }));
    });

    const offF = InputManager.onAction('KeyF', () => {
      handleToggleFullscreen();
    });

    const offE = InputManager.onAction('KeyE', () => {
      const st = getGameState();
      if (st.cameraMode === 'fp' && st.interactionTarget) {
        handleInteract(st.interactionTarget);
      }
    });

    const offQ = InputManager.onAction('KeyQ', () => {
      const st = getGameState();
      if (st.cameraMode === 'fp' && st.interactionTarget?.type === 'stair') {
        handleStepFloor(-1, st.interactionTarget.connector);
      }
    });

    const offEnter = InputManager.onAction('Enter', () => {
      const st = getGameState();
      if (st.cameraMode === 'fp' && st.interactionTarget?.room && !st.showDirectory) {
        handleNavigateTo(st.interactionTarget.room);
      }
    });

    return () => {
      offEsc();
      offTab();
      offM();
      offF();
      offE();
      offQ();
      offEnter();
    };
  }, [handleInteract, handleNavigateTo, handleStepFloor, handleToggleFullscreen]);

  // Parse physical campus QR links (?loc=... / ?from=...&to=...) & ?tour=1 on initial mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('tour') === '1') {
      startTour();
      return;
    }
    const qr = parseCampusQRParams(window.location.search);
    if (!qr) return;

    if (qr.fromLocation && qr.toLocation) {
      setGameState({ startLocationId: qr.fromLocation.id });
      handleNavigateTo(qr.toLocation, { fromId: qr.fromLocation.id });
    } else if (qr.fromLocation) {
      setGameState({ startLocationId: qr.fromLocation.id });
      focusLocation(qr.fromLocation);
    } else if (qr.toLocation) {
      handleNavigateTo(qr.toLocation);
    }
  }, [focusLocation, handleNavigateTo, startTour]);

  // Expose chatbot & automation API on window
  useEffect(() => {
    window.__CAMPUS_API__ = {
      searchLocations,
      getLocationById,
      getRoomDetails,
      getFloor,
      getNavigationRoute,
      focusLocation,
      setActiveFloor: (fid) => setGameState({ activeFloor: fid }),
      enterFirstPerson,
      setViewMode: (mode) => setGameState({ viewMode: mode }),
      startTour,
    };
    return () => {
      delete window.__CAMPUS_API__;
    };
  }, [focusLocation, enterFirstPerson, startTour]);

  const mapFloorId = activeFloor === 'all' ? 'ground' : activeFloor;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950 font-sans">
      <LoadingScreen />

      {/* Main Viewport: 3D Scene OR 2D Game Map */}
      {viewMode === '3d' ? (
        <CampusCanvas
          onSelectRoom={focusLocation}
          onSelectKiosk={(kioskInfo) => {
            AudioManager.playInteract();
            setActiveKiosk(kioskInfo);
          }}
          onFilmComplete={() => {
            if (exporterRef.current) {
              handleStopExport();
            }
          }}
        />
      ) : (
        <div className="h-full w-full p-3 pt-20 sm:p-5 sm:pt-20">
          <Campus2DMap
            floorId={mapFloorId}
            selectedLocationId={selectedLocation?.id || null}
            route={route}
            onSelectRoom={(loc) => {
              pushRecentLocation(loc.id);
              setGameState({
                selectedLocation: loc,
                activeFloor: loc.floorId,
              });
            }}
          />
        </div>
      )}

      {/* Unified Game HUD (hidden cleanly while playing film or exporting) */}
      {!hideViewportUi && (
        <GameHUD
          onSelectLocation={focusLocation}
          onNavigateTo={handleNavigateTo}
          onEnterWalk={() => enterFirstPerson()}
          onExitWalk={exitFirstPerson}
          onInteract={handleInteract}
          onStepFloor={handleStepFloor}
          onResetCamera={handleReset}
          onToggleFullscreen={handleToggleFullscreen}
          onStartTour={startTour}
          onOpenQR={(loc) => setQrLocation(loc)}
        />
      )}

      {/* Cinematic Film Director Timeline & Video Export */}
      <CinematicDirector onStartExport={handleStartExport} onStopExport={handleStopExport} />

      {/* Touch Controls (Mobile Walk Mode) */}
      {!directorOpen && !hideViewportUi && <MobileControls onInteract={handleInteract} />}

      {/* Standout Overlays */}
      {!hideViewportUi && <GuidedTourHUD onApplyStop={applyTourStop} />}
      {!hideViewportUi && <CampusAssistant onFocusLocation={focusLocation} onNavigateTo={handleNavigateTo} />}
      <ElevatorModal />
      <CampusDirectory
        onSelectLocation={focusLocation}
        onRouteTo={handleNavigateTo}
        onOpenQR={(loc) => setQrLocation(loc)}
      />
      <PauseMenu
        onResume={() =>
          setGameState({
            gameState: getGameState().cameraMode === 'fp' ? GAME_STATES.WALK : GAME_STATES.EXPLORE,
          })
        }
        onResetExplore={() => {
          setGameState({
            gameState: GAME_STATES.WALK,
            activeFloor: 'ground',
            fpSpawn: { x: 33.5, z: 22.0, yaw: 0, nonce: Date.now() },
          });
        }}
        onSwitchOverview={() => {
          exitFirstPerson();
          handleReset();
        }}
        onOpenSettings={() => transitionGameState(GAME_STATES.SETTINGS)}
        onClearRoute={() => setGameState({ route: null, offRoute: false })}
      />
      <SettingsPanel />
      <QRModal
        location={qrLocation}
        kiosk={activeKiosk}
        onClose={() => {
          setQrLocation(null);
          setActiveKiosk(null);
        }}
        onSimulateScan={(loc) => {
          setGameState({ startLocationId: loc.id });
          setStartingLocation(loc.id, { source: 'qr' });
          focusLocation(loc);
        }}
        onActivateKioskStart={(touchpoint) => {
          const startId = touchpoint.locationId || touchpoint.graphNodeId;
          setGameState({
            startLocationId: startId,
            activeFloor: touchpoint.floorId,
          });
          setStartingLocation(startId, {
            source: 'qr',
            touchpointId: touchpoint.touchpointId,
            label: touchpoint.title,
            floorId: touchpoint.floorId,
          });
        }}
        onOpenKioskPlan={(floorId) => {
          setGameState({ activeFloor: floorId, showPlanModal: true });
        }}
      />

      {showPlanModal && (
        <PlanViewerModal
          activeFloor={activeFloor}
          onClose={() => setGameState({ showPlanModal: false })}
        />
      )}
    </main>
  );
}
