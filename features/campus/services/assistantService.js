import { getBuildingInfo, searchLocations } from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

/**
 * Grounded Campus Directory & Navigation Assistant.
 * Uses only verified records from locations.json, buildings.json, and navigation-graph.json.
 */
export function answerCampusQuery(rawQuery, { startLocationId = 'main-entrance', accessibleOnly = false } = {}) {
  const q = (rawQuery || '').trim();
  const lower = q.toLowerCase();

  if (!q) {
    return {
      answer: 'Ask about any room number, lab, library, lift, staircase, or directions at VPPCOE&VA.',
      matches: [],
      route: null,
    };
  }

  const building = getBuildingInfo();

  // Lift / elevator / accessibility queries
  if (/\b(lift|elevator|wheelchair|step-free|accessible)\b/.test(lower)) {
    const lift = building.verticalConnectors.find((v) => v.type === 'lift');
    return {
      answer: lift
        ? `The ${lift.label} are located at the Central Core Hub connecting Ground through Sixth Floor (verified in ${lift.evidence}). You can enable "Step-Free (Lifts Only)" in any room panel to route exclusively via lifts.`
        : 'Lift information is not available.',
      matches: [],
      route: null,
    };
  }

  // Staircase queries
  if (/\b(stair|staircase|stairs)\b/.test(lower)) {
    const stairs = building.verticalConnectors.filter((v) => v.type === 'stair');
    return {
      answer: `There are ${stairs.length} staircases modeled from the AICTE plan: ${stairs.map((s) => s.label).join(', ')}.`,
      matches: [],
      route: null,
    };
  }

  // Floor count / building overview queries
  if (/\b(how many floors|floors|area|wings|building)\b/.test(lower) && !/\b(which floor|what floor)\b/.test(lower)) {
    return {
      answer: `${building.name} (${building.shortName}) has ${building.floorCount} modeled floors (Ground + 6 Upper Floors) across ${building.wings.join(', ')}, totaling ${building.totalAreaSqm.toLocaleString()} sq.m.`,
      matches: [],
      route: null,
    };
  }

  // Strip common conversational prefixes to isolate room/facility query
  const cleaned = lower
    .replace(/^(where is|how do i reach|how to reach|take me to|route to|navigate to|find|locate|which floor is|what floor is)\s+/i, '')
    .replace(/\b(located|on|the|room|please)\b/gi, ' ')
    .replace(/[?!.]/g, '')
    .trim();

  const wantsRoute = /\b(reach|route|take me|navigate|go to|directions|how do i get)\b/.test(lower);
  const stepFree = accessibleOnly || /\b(lift|accessible|step-free|wheelchair)\b/.test(lower);

  const matches = searchLocations(cleaned || q, { limit: 5 });

  if (matches.length === 0) {
    return {
      answer: `I couldn't find a verified room or facility matching "${q}" in the 111-location campus directory. Try a room number like 113, 216, 001, or a keyword like Library, Canteen, or Seminar Hall.`,
      matches: [],
      route: null,
    };
  }

  const top = matches[0];
  const floorName = getFloorLabel(top.floorId);

  if (wantsRoute) {
    const route = getNavigationRoute(startLocationId, top.id, { accessibleOnly: stepFree });
    return {
      answer: route.ok
        ? `${top.roomNumber} · ${top.name} is on ${floorName} (Wing ${top.wing}). Route distance: ${route.totalDistance} m (~${route.estimatedMinutes} min).`
        : `${top.roomNumber} · ${top.name} is on ${floorName}, but ${route.error}`,
      matches,
      route: route.ok ? route : null,
      primaryLocation: top,
    };
  }

  return {
    answer: `${top.roomNumber} · ${top.name} is on ${floorName} in Wing ${top.wing}${top.areaSqm > 0 ? ` (${top.areaSqm} sq.m)` : ''}. Evidence: ${top.evidence}.`,
    matches,
    route: null,
    primaryLocation: top,
  };
}
