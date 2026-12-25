import buildingsData from '@/features/campus/data/buildings.json';
import floorsData from '@/features/campus/data/floors.json';
import locationsData from '@/features/campus/data/locations.json';

const FLOOR_SYNONYMS = {
  ground: 'ground floor g 0 zero',
  'floor-1': 'first floor 1st f1',
  'floor-2': 'second floor 2nd f2',
  'floor-3': 'third floor 3rd f3',
  'floor-4': 'fourth floor 4th f4',
  'floor-5': 'fifth floor 5th f5',
  'floor-6': 'sixth floor 6th f6',
};

/**
 * Search campus rooms, labs, offices, and facilities by number, name, type, wing, or floor.
 * Supports multi-word queries (e.g. "lab 105", "first floor library", "b wing").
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

  const tokens = q.split(/\s+/).filter(Boolean);

  return results
    .map((loc) => {
      const floorText = FLOOR_SYNONYMS[loc.floorId] || '';
      const roomNum = loc.roomNumber.toLowerCase();
      const name = loc.name.toLowerCase();
      const locType = loc.type.toLowerCase();
      const wing = (loc.wing || '').toLowerCase();
      const hay = `${roomNum} ${name} ${locType} wing ${wing} ${wing} wing ${wing}-wing ${loc.floorId} ${floorText} ${loc.description || ''}`.toLowerCase();

      if (!tokens.every((tok) => hay.includes(tok))) {
        return { loc, score: 0 };
      }

      let score = 15;
      if (roomNum === q) score += 120;
      else if (roomNum.startsWith(q)) score += 75;
      else if (tokens.some((t) => roomNum === t)) score += 65;

      if (name === q) score += 80;
      else if (name.includes(q)) score += 45;
      else if (tokens.every((t) => name.includes(t))) score += 30;

      if (locType.includes(q)) score += 25;
      if (hay.includes(q)) score += 15;
      if (loc.isVirtual) score -= 5;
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
