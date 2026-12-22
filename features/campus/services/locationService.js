import buildingsData from '@/features/campus/data/buildings.json';
import floorsData from '@/features/campus/data/floors.json';
import locationsData from '@/features/campus/data/locations.json';

/**
 * Search campus rooms, labs, offices, and facilities by number, name, type, wing, or floor.
 * Exposed for both UI search and future chatbot tool calls.
 */
export function searchLocations(query, options = {}) {
  const { floorId = null, type = null, limit = 25 } = options;
  const q = (query || '').trim().toLowerCase();

  let results = locationsData;
  if (floorId && floorId !== 'all') {
    results = results.filter((loc) => loc.floorId === floorId);
  }
  if (type && type !== 'all') {
    results = results.filter((loc) => loc.type.toLowerCase() === type.toLowerCase());
  }
  if (!q) return results.slice(0, limit);

  return results
    .map((loc) => {
      const hay = `${loc.roomNumber} ${loc.name} ${loc.type} wing ${loc.wing} ${loc.floorId}`.toLowerCase();
      let score = 0;
      if (loc.roomNumber.toLowerCase() === q) score += 100;
      else if (loc.roomNumber.toLowerCase().startsWith(q)) score += 60;
      if (loc.name.toLowerCase().includes(q)) score += 40;
      if (loc.type.toLowerCase().includes(q)) score += 20;
      if (hay.includes(q)) score += 10;
      return { loc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.loc);
}

export function getLocationById(id) {
  if (!id) return null;
  return locationsData.find((loc) => loc.id === id) || null;
}

export function getRoomDetails(locationId) {
  const loc = getLocationById(locationId);
  if (!loc) return null;
  const floor = getFloor(loc.floorId);
  return {
    ...loc,
    floorLabel: floor ? floor.label : loc.floorId,
    floorLevel: floor ? floor.level : 0,
    building: buildingsData[0].shortName,
  };
}

export function getFloor(floorId) {
  return floorsData.find((f) => f.id === floorId) || null;
}

export function getAllFloors() {
  return floorsData;
}

export function getLocationsByFloor(floorId) {
  if (!floorId || floorId === 'all') return locationsData;
  return locationsData.filter((loc) => loc.floorId === floorId);
}

export function getBuildingInfo() {
  return buildingsData[0];
}
