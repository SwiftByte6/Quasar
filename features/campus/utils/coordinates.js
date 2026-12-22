import floorsData from '@/features/campus/data/floors.json';

export const FLOOR_HEIGHT = 3.6;
export const SLAB_THICKNESS = 0.28;
export const CLEAR_HEIGHT = FLOOR_HEIGHT - SLAB_THICKNESS;

export function getFloorY(floorId, exploded = false) {
  const fl = floorsData.find((f) => f.id === floorId);
  if (!fl) return 0;
  return exploded ? fl.explodedOffset : fl.elevation;
}

export function getWorldPosition(position, floorId, exploded = false) {
  const [x, , z] = position;
  const y = getFloorY(floorId, exploded);
  return [x, y, z];
}

export function getFloorLabel(floorId) {
  const fl = floorsData.find((f) => f.id === floorId);
  return fl ? fl.label : floorId;
}

export function getFloorShortLabel(floorId) {
  const fl = floorsData.find((f) => f.id === floorId);
  return fl ? fl.shortLabel : '?';
}
