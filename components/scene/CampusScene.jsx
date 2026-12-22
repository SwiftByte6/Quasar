'use client';

import { useEffect, useMemo } from 'react';
import { Environment } from '@react-three/drei';
import { createCampusMaterials, disposeMaterials } from '@/lib/three/materials';
import { getAllFloors, getBuildingInfo, getLocationsByFloor } from '@/features/campus/services/locationService';
import { getFloorY } from '@/features/campus/utils/coordinates';
import CampusLandscape from '@/components/scene/CampusLandscape';
import CampusLandmarks from '@/components/scene/CampusLandmarks';
import ExteriorModel from '@/components/scene/ExteriorModel';
import FloorGroup from '@/components/scene/FloorGroup';
import RouteOverlay from '@/components/scene/RouteOverlay';
import CameraRig from '@/components/scene/CameraRig';
import FirstPersonRig from '@/components/scene/FirstPersonRig';

export default function CampusScene({
  activeFloor,
  exploded,
  selectedLocationId,
  route,
  showLabels,
  focusTarget,
  resetSignal,
  cameraMode,
  fpSpawn,
  onPlayerMove,
  onPointerLockChange,
  onStepFloor,
  onSelectRoom,
}) {
  const building = useMemo(() => getBuildingInfo(), []);
  const floors = useMemo(() => getAllFloors(), []);
  const materials = useMemo(() => createCampusMaterials(), []);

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

  return (
    <>
      {/* Daylight sky background & soft atmospheric depth */}
      <color attach="background" args={['#dbe8f4']} />
      <fog attach="fog" args={['#dbe8f4', 125, 250]} />

      {/* Balanced daylight + crisp shadows optimized for integrated GPUs */}
      <ambientLight intensity={0.48} />
      <hemisphereLight args={['#eef6ff', '#8b7e6b', 0.62]} />
      <directionalLight
        position={[58, 82, 56]}
        intensity={1.55}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0004}
      />
      <Environment preset="city" environmentIntensity={0.35} />

      {/* Campus surroundings & iconic landmarks (Gate, Turf, Temple, Visual Arts Mural) */}
      <CampusLandscape materials={materials} />
      <CampusLandmarks materials={materials} />

      {/* Main VPPCOE&VA Building */}
      <group name="CampusBuilding">
        <ExteriorModel
          building={building}
          materials={materials}
          showRoof={!isIsolating}
          exploded={exploded}
        />

        {floors.map((floor) => {
          const rooms = getLocationsByFloor(floor.id).filter((r) => !r.isVirtual);
          const visible =
            cameraMode === 'fp'
              ? true
              : activeFloor === 'all' || activeFloor === floor.id;
          const yPos = getFloorY(floor.id, cameraMode === 'fp' ? false : exploded);

          return (
            <FloorGroup
              key={floor.id}
              floor={floor}
              rooms={rooms}
              building={building}
              materials={materials}
              yPosition={yPos}
              isIsolated={cameraMode === 'fp' ? false : isIsolating || exploded}
              visible={visible}
              selectedLocationId={selectedLocationId}
              routeTargetIds={routeTargetIds}
              showRoomLabels={cameraMode === 'fp' ? false : showLabels && activeFloor === floor.id}
              onSelectRoom={onSelectRoom}
            />
          );
        })}
      </group>

      {/* Active Navigation Route */}
      <RouteOverlay route={route} exploded={cameraMode === 'fp' ? false : exploded} activeFloor={activeFloor} />

      {/* Camera Controller: Orbit vs First-Person Game Mode */}
      {cameraMode === 'fp' ? (
        <FirstPersonRig
          building={building}
          activeFloor={activeFloor}
          roomsOnFloor={currentFloorRooms}
          spawnPosition={fpSpawn}
          onPlayerMove={onPlayerMove}
          onPointerLockChange={onPointerLockChange}
          onStepFloor={onStepFloor}
        />
      ) : (
        <CameraRig focusTarget={focusTarget} resetSignal={resetSignal} />
      )}
    </>
  );
}
