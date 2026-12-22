'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getAllFloors,
  getBuildingInfo,
  getFloor,
  getLocationById,
  getRoomDetails,
  searchLocations,
} from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { getFloorLabel, getFloorY } from '@/features/campus/utils/coordinates';
import FloorSelector from '@/components/interface/FloorSelector';
import SearchPanel from '@/components/interface/SearchPanel';
import LocationPanel from '@/components/interface/LocationPanel';
import RouteOverlayPanel from '@/components/interface/RouteOverlay';
import PlanViewerModal from '@/components/interface/PlanViewerModal';
import Campus2DMap from '@/components/interface/Campus2DMap';

const CampusCanvas = dynamic(() => import('@/components/scene/CampusCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#dbe8f4] text-slate-800">
      <div className="rounded-2xl border border-white/60 bg-white/75 px-6 py-4 text-sm font-semibold shadow-lg backdrop-blur">
        Loading 3D VPPCOE&amp;VA Campus…
      </div>
    </div>
  ),
});

export default function CampusViewer() {
  const floors = useMemo(() => getAllFloors(), []);
  const building = useMemo(() => getBuildingInfo(), []);

  const [viewMode, setViewMode] = useState('3d'); // '3d' | '2d'
  const [cameraMode, setCameraMode] = useState('orbit'); // 'orbit' | 'fp'
  const [activeFloor, setActiveFloor] = useState('all');
  const [exploded, setExploded] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [route, setRoute] = useState(null);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [focusTarget, setFocusTarget] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [playerPos, setPlayerPos] = useState(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [fpSpawn, setFpSpawn] = useState([33.5, 22.0]);

  const focusLocation = useCallback(
    (locOrId) => {
      const loc = typeof locOrId === 'string' ? getLocationById(locOrId) : locOrId;
      if (!loc) return null;
      setSelectedLocation(loc);
      const y = getFloorY(loc.floorId, exploded) + 1.8;
      const [x, , z] = loc.position;
      setFocusTarget({
        position: [x + 14, y + 14, z + 20],
        target: [x, y, z],
        nonce: Date.now(),
      });
      return loc;
    },
    [exploded]
  );

  const enterFirstPerson = useCallback(
    (floorId) => {
      const targetFloor = floorId && floorId !== 'all' ? floorId : activeFloor === 'all' ? 'ground' : activeFloor;
      setActiveFloor(targetFloor);
      setExploded(false);
      setViewMode('3d');
      setFpSpawn(targetFloor === 'ground' ? [33.5, 22.0] : [13.5, 6.05]);
      setCameraMode('fp');
    },
    [activeFloor]
  );

  const handleNavigateTo = useCallback(
    (loc, useAccessible = accessibleOnly) => {
      if (!loc) return;
      const result = getNavigationRoute('main-entrance', loc.id, { accessibleOnly: useAccessible });
      setRoute(result);
      setSelectedLocation(loc);
      if (cameraMode !== 'fp') {
        if (result.ok && result.hasFloorChange && viewMode === '3d') {
          setActiveFloor('all');
          setExploded(true);
        } else if (result.ok) {
          setActiveFloor(loc.floorId);
        }
      }
      const y = getFloorY(loc.floorId, result.ok && result.hasFloorChange ? true : exploded) + 2;
      setFocusTarget({
        position: [loc.position[0] + 18, y + 20, loc.position[2] + 28],
        target: [loc.position[0], y, loc.position[2]],
        nonce: Date.now(),
      });
    },
    [accessibleOnly, cameraMode, exploded, viewMode]
  );

  const handleStepFloor = useCallback(
    (delta, connector) => {
      const currentId = activeFloor === 'all' ? 'ground' : activeFloor;
      const idx = floors.findIndex((f) => f.id === currentId);
      const nextIdx = Math.max(0, Math.min(floors.length - 1, idx + delta));
      if (nextIdx === idx) return;
      const nextFloor = floors[nextIdx];
      setActiveFloor(nextFloor.id);
      if (connector) {
        setFpSpawn([connector.x, connector.z + 2.6]);
      }
    },
    [activeFloor, floors]
  );

  const handleReset = useCallback(() => {
    setCameraMode('orbit');
    setViewMode('3d');
    setActiveFloor('all');
    setExploded(false);
    setResetSignal((s) => s + 1);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Expose chatbot-ready service API on window for future AI assistant integration
  useEffect(() => {
    window.__CAMPUS_API__ = {
      searchLocations,
      getLocationById,
      getRoomDetails,
      getFloor,
      getNavigationRoute,
      focusLocation,
      setActiveFloor,
      enterFirstPerson,
      setViewMode,
    };
    return () => {
      delete window.__CAMPUS_API__;
    };
  }, [focusLocation, enterFirstPerson]);

  const mapFloorId = activeFloor === 'all' ? playerPos?.floorId || 'ground' : activeFloor;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#dbe8f4] font-sans">
      {/* Main Viewport: 3D Scene OR 2D Game Map */}
      {viewMode === '3d' ? (
        <CampusCanvas
          activeFloor={activeFloor}
          exploded={exploded}
          selectedLocationId={selectedLocation?.id || null}
          route={route}
          showLabels={showLabels}
          focusTarget={focusTarget}
          resetSignal={resetSignal}
          cameraMode={cameraMode}
          fpSpawn={fpSpawn}
          onPlayerMove={setPlayerPos}
          onPointerLockChange={setPointerLocked}
          onStepFloor={handleStepFloor}
          onSelectRoom={focusLocation}
        />
      ) : (
        <div className="h-full w-full p-3 pt-20 sm:p-5 sm:pt-24">
          <Campus2DMap
            floorId={mapFloorId}
            selectedLocationId={selectedLocation?.id || null}
            route={route}
            playerPos={playerPos}
            onSelectRoom={(loc) => {
              setSelectedLocation(loc);
              setActiveFloor(loc.floorId);
            }}
          />
        </div>
      )}

      {/* First-Person Crosshair & HUD */}
      {viewMode === '3d' && cameraMode === 'fp' && (
        <>
          <div className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <div className="h-2.5 w-2.5 rounded-full border-2 border-white/90 bg-sky-400/50 shadow" />
          </div>
          <div className="fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2 text-center text-xs text-slate-100 shadow-xl backdrop-blur-md">
            <div className="font-semibold text-emerald-400">
              Walking · {getFloorLabel(activeFloor === 'all' ? 'ground' : activeFloor)}
              {playerPos?.nearestRoom ? ` · Near ${playerPos.nearestRoom.roomNumber} (${playerPos.nearestRoom.name})` : ''}
            </div>
            {playerPos?.nearConnector && (
              <div className="mt-1.5 flex items-center justify-center gap-2">
                <span className="text-[11px] font-semibold text-amber-300">
                  At {playerPos.nearConnector.label}:
                </span>
                <button
                  onClick={() => handleStepFloor(1, playerPos.nearConnector)}
                  className="rounded-md bg-sky-500 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-sky-400"
                >
                  [E] Go Up
                </button>
                <button
                  onClick={() => handleStepFloor(-1, playerPos.nearConnector)}
                  className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-white/25"
                >
                  [Q] Go Down
                </button>
              </div>
            )}
            <div className="mt-0.5 text-[11px] text-slate-300">
              {pointerLocked
                ? 'WASD/Arrows to walk · Shift to run · ESC to unlock mouse'
                : 'WASD/Arrows to walk · Drag (or double-click) to look · E/Q on stairs'}
            </div>
          </div>
        </>
      )}

      {/* Top-Left Title + Search */}
      <div className="pointer-events-none fixed left-4 top-4 z-20 flex flex-col gap-2.5 sm:left-5 sm:top-5">
        <div className="pointer-events-auto rounded-2xl border border-white/25 bg-slate-950/78 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-400">
            VPPCOE&amp;VA Campus Navigator
          </div>
          <h1 className="text-sm font-bold leading-tight sm:text-base">
            {building.shortName} · Sion, Mumbai
          </h1>
          <div className="mt-0.5 text-[11px] text-slate-300">
            Ground + 6 Floors · A &amp; B Wings · {building.totalAreaSqm.toLocaleString()} m²
          </div>
        </div>

        <div className="pointer-events-auto">
          <SearchPanel
            onSelectLocation={(loc) => {
              setActiveFloor(loc.floorId);
              if (cameraMode === 'fp') {
                const dx = (loc.doorPosition?.[0] ?? loc.position[0]) - loc.position[0];
                const dz = (loc.doorPosition?.[2] ?? loc.position[2]) - loc.position[2];
                const len = Math.hypot(dx, dz) || 1;
                const sx = (loc.doorPosition?.[0] ?? loc.position[0]) + (dx / len) * 1.15;
                const sz = (loc.doorPosition?.[2] ?? loc.position[2]) + (dz / len) * 1.15;
                setFpSpawn([sx, sz]);
                setSelectedLocation(loc);
              } else {
                focusLocation(loc);
              }
            }}
            onRouteTo={(loc) => handleNavigateTo(loc)}
          />
        </div>
      </div>

      {/* Right-Side Controls */}
      <div className="pointer-events-auto fixed right-4 top-4 z-20 sm:right-5 sm:top-5">
        <FloorSelector
          floors={floors}
          activeFloor={activeFloor}
          onSelectFloor={(fid) => {
            setActiveFloor(fid);
            if (fid !== 'all') setExploded(false);
            if (cameraMode === 'fp' && fid !== 'all') {
              setFpSpawn(fid === 'ground' ? [33.5, 22.0] : [13.5, 6.05]);
            }
          }}
          exploded={exploded}
          onToggleExploded={() => {
            setExploded((e) => {
              const next = !e;
              if (next) setActiveFloor('all');
              return next;
            });
          }}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((l) => !l)}
          viewMode={viewMode}
          onToggleViewMode={() => setViewMode((v) => (v === '3d' ? '2d' : '3d'))}
          cameraMode={cameraMode}
          onToggleCameraMode={() => {
            if (cameraMode === 'fp') {
              setCameraMode('orbit');
            } else {
              enterFirstPerson();
            }
          }}
          onOpenPlanViewer={() => setShowPlanModal(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onResetCamera={handleReset}
        />
      </div>

      {/* Bottom-Left Location Info / Route Overlay */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-20 flex flex-col gap-3 sm:bottom-5 sm:left-14 sm:flex-row sm:items-end">
        {route && (
          <div className="pointer-events-auto">
            <RouteOverlayPanel
              route={route}
              onClear={() => setRoute(null)}
              onJumpFloor={(fid) => {
                setExploded(false);
                setActiveFloor(fid);
                if (cameraMode === 'fp') {
                  setFpSpawn(fid === 'ground' ? [33.5, 9.6] : [13.5, 6.05]);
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
                setAccessibleOnly(next);
                if (route && selectedLocation) {
                  setRoute(getNavigationRoute('main-entrance', selectedLocation.id, { accessibleOnly: next }));
                }
              }}
              onNavigate={(loc) => handleNavigateTo(loc)}
              onClose={() => setSelectedLocation(null)}
            />
          </div>
        )}
      </div>

      {/* Live Synced Bottom-Right Minimap (in 3D mode) */}
      {viewMode === '3d' && (
        <div className="pointer-events-auto fixed bottom-4 right-4 z-20 hidden sm:block">
          <Campus2DMap
            floorId={mapFloorId}
            selectedLocationId={selectedLocation?.id || null}
            route={route}
            playerPos={playerPos}
            compact
            onExpand={() => setViewMode('2d')}
          />
        </div>
      )}

      {/* 2D Traced Floor Plan & PDF Scan Inspector */}
      {showPlanModal && (
        <PlanViewerModal
          activeFloor={activeFloor}
          onClose={() => setShowPlanModal(false)}
        />
      )}
    </main>
  );
}
