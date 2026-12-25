'use client';

import { useEffect, useMemo } from 'react';
import { createCampusMaterials, disposeMaterials } from '@/lib/three/materials';
import { getAllFloors, getBuildingInfo, getLocationsByFloor } from '@/features/campus/services/locationService';
import { getFloorY } from '@/features/campus/utils/coordinates';
import { useGameSelector } from '@/features/campus/systems/GameStore';
import CampusLighting from '@/components/scene/CampusLighting';
import CampusLandscape from '@/components/scene/CampusLandscape';
import CampusLandmarks from '@/components/scene/CampusLandmarks';
import ExteriorModel from '@/components/scene/ExteriorModel';
import FloorGroup from '@/components/scene/FloorGroup';
import RouteOverlay from '@/components/scene/RouteOverlay';
import CameraRig from '@/components/scene/CameraRig';
import PlayerController from '@/components/scene/PlayerController';
import CinematicCameraController from '@/components/scene/CinematicCameraController';
import { useCinematicSelector } from '@/features/campus/cinematic/cinematicStore';

export default function CampusScene({ onSelectRoom, onSelectKiosk, onFilmComplete }) {
  const building = useMemo(() => getBuildingInfo(), []);
  const floors = useMemo(() => getAllFloors(), []);
  const materials = useMemo(() => createCampusMaterials(), []);

  const activeFloor = useGameSelector((s) => s.activeFloor);
  const exploded = useGameSelector((s) => s.exploded);
  const selectedLocationId = useGameSelector((s) => s.selectedLocation?.id || null);
  const nearPlayerRoomId = useGameSelector((s) => s.interactionTarget?.locationId || null);
  const nearKioskId = useGameSelector((s) =>
    s.interactionTarget?.type === 'kiosk' ? s.interactionTarget.id : null
  );
  const route = useGameSelector((s) => s.route);
  const showLabels = useGameSelector((s) => s.showLabels);
  const focusTarget = useGameSelector((s) => s.focusTarget);
  const resetSignal = useGameSelector((s) => s.resetSignal);
  const cameraMode = useGameSelector((s) => s.cameraMode);
  const cinematicPlaying = useCinematicSelector((s) => s.playing);
  const directorOpen = useCinematicSelector((s) => s.directorOpen);

  useEffect(() => {
    return () => {
      disposeMaterials(materials);
    };
  }, [materials]);

  const routeTargetIds = useMemo(() => {
    const ids = new Set();
    if (route?.from?.id) ids.add(route.from.id);
    if (route?.to?.id) ids.add(route.to.id);
    return ids;
  }, [route]);

  const isIsolating = activeFloor !== 'all' && cameraMode !== 'fp';

  const currentFloorRooms = useMemo(() => {
    const target = activeFloor === 'all' ? 'ground' : activeFloor;
    return getLocationsByFloor(target).filter((r) => !r.isVirtual);
  }, [activeFloor]);

  const roomsByFloor = useMemo(() => {
    const map = {};
    for (const fl of floors) {
      map[fl.id] = getLocationsByFloor(fl.id).filter((r) => !r.isVirtual);
    }
    return map;
  }, [floors]);

  return (
    <>
      <CampusLighting materials={materials} />

      {/* Campus surroundings & iconic landmarks (Gate, Turf, Temple, Visual Arts Mural) */}
      <CampusLandscape materials={materials} />
      <CampusLandmarks materials={materials} />

      {/* Main VPPCOE&VA Building */}
      <group name="CampusBuilding">
        <ExteriorModel
          building={building}
          materials={materials}
          showRoof={!isIsolating}
          exploded={cameraMode === 'fp' ? false : exploded}
        />

        {floors.map((floor) => {
          const visible =
            cameraMode === 'fp'
              ? true
              : activeFloor === 'all' || activeFloor === floor.id;
          const yPos = getFloorY(floor.id, cameraMode === 'fp' ? false : exploded);

          return (
            <FloorGroup
              key={floor.id}
              floor={floor}
              rooms={roomsByFloor[floor.id] || []}
              building={building}
              materials={materials}
              yPosition={yPos}
              isIsolated={cameraMode === 'fp' ? false : isIsolating || exploded}
              visible={visible}
              selectedLocationId={selectedLocationId}
              nearPlayerRoomId={cameraMode === 'fp' ? nearPlayerRoomId : null}
              nearKioskId={cameraMode === 'fp' ? nearKioskId : null}
              routeTargetIds={routeTargetIds}
              showRoomLabels={cameraMode === 'fp' || cinematicPlaying || directorOpen ? false : showLabels && activeFloor === floor.id}
              onSelectRoom={onSelectRoom}
              onSelectKiosk={onSelectKiosk}
            />
          );
        })}
      </group>

      {/* Active Navigation Route */}
      <RouteOverlay
        route={route}
        exploded={cameraMode === 'fp' ? false : exploded}
        activeFloor={activeFloor}
      />

      {/* Camera Controller: Cinematic Director vs First-Person Walk vs Orbit Overview */}
      <CinematicCameraController onFilmComplete={onFilmComplete} />
      {cameraMode === 'fp' && !cinematicPlaying && !directorOpen ? (
        <PlayerController building={building} roomsOnFloor={currentFloorRooms} />
      ) : (
        <CameraRig focusTarget={focusTarget} resetSignal={resetSignal} enabled={!cinematicPlaying && !directorOpen} />
      )}
    </>
  );
}
