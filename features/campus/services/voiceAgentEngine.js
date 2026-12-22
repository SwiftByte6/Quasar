import { getAllFloors, getBuildingInfo, getLocationById, getLocationsByFloor, searchLocations } from '@/features/campus/services/locationService';
import { getNavigationRoute } from '@/features/campus/services/navigationService';
import { getFeaturedTouchpoints, getTouchpointById, getTouchpointsAlongRoute } from '@/features/campus/services/touchpointService';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

/**
 * Authoritative Campus Guide Conversational & Tool Engine.
 * Executes deterministic lookups against locations.json, touchpoints.json, and navigation-graph.json.
 * Never fabricates room numbers, floors, or routes.
 */
export function executeCampusTool(toolName, args = {}, context = {}) {
  const startLocationId = context.startLocationId || 'main-entrance';
  const startLabel = context.startLabel || null;
  const startFloorId = context.startFloorId || 'ground';
  const destinationLocationId = context.destinationLocationId || null;
  const accessibleOnly = Boolean(context.accessibleOnly);
  const activeStepIndex = Number(context.activeStepIndex || 0);

  switch (toolName) {
    case 'resolve_destination': {
      const q = (args.query || '').trim();
      const matches = searchLocations(q, { limit: 6 });
      return {
        ok: matches.length > 0,
        matches: matches.map((m) => ({
          id: m.id,
          roomNumber: m.roomNumber,
          name: m.name,
          floorId: m.floorId,
          floorLabel: getFloorLabel(m.floorId),
          wing: m.wing,
          type: m.type,
        })),
      };
    }

    case 'get_current_position': {
      const loc = getLocationById(startLocationId);
      const floorId = loc?.floorId || startFloorId || 'ground';
      return {
        locationId: startLocationId,
        locationName: loc ? `${loc.roomNumber} · ${loc.name}` : startLabel || 'Main Entrance',
        floorId,
        floorLabel: getFloorLabel(floorId),
        source: context.startSource || 'default',
        verified: Boolean(context.startVerified),
        confidence: context.startVerified ? 'high (QR / manual)' : 'unverified (default main entrance)',
      };
    }

    case 'set_starting_location': {
      const tp = getTouchpointById(args.location_id);
      const loc = getLocationById(args.location_id) || (tp?.locationId ? getLocationById(tp.locationId) : null);
      if (!loc && !tp) return { ok: false, error: 'Starting location not found in verified campus directory.' };
      const floorId = loc?.floorId || tp.floorId || 'ground';
      return {
        ok: true,
        startLocationId: loc?.id || tp.graphNodeId,
        label: loc ? `${loc.roomNumber} · ${loc.name} (${getFloorLabel(floorId)})` : `${tp.title} (${getFloorLabel(floorId)})`,
      };
    }

    case 'start_navigation': {
      const fromId = args.start_location_id || startLocationId;
      const toId = args.destination_id || destinationLocationId;
      const route = getNavigationRoute(fromId, toId, {
        accessibleOnly: Boolean(args.accessible_only ?? accessibleOnly),
        startLabel: args.start_location_id ? null : startLabel,
      });
      if (!route.ok) return { ok: false, error: route.error };
      const touchpoints = getTouchpointsAlongRoute(route);
      return {
        ok: true,
        route,
        touchpoints,
        firstInstruction: route.steps[1]?.text || route.steps[0]?.text,
      };
    }

    case 'get_next_instruction': {
      if (!destinationLocationId) return { ok: false, error: 'No active destination.' };
      const route = getNavigationRoute(startLocationId, destinationLocationId, { accessibleOnly, startLabel });
      if (!route.ok) return { ok: false, error: route.error };
      const nextIdx = Math.min(route.steps.length - 1, activeStepIndex + 1);
      return { ok: true, stepIndex: nextIdx, instruction: route.steps[nextIdx] };
    }

    case 'get_route_status': {
      if (!destinationLocationId) return { ok: false, active: false };
      const route = getNavigationRoute(startLocationId, destinationLocationId, { accessibleOnly, startLabel });
      if (!route.ok) return { ok: false, error: route.error };
      return {
        ok: true,
        active: true,
        destination: `${route.to.roomNumber} · ${route.to.name}`,
        totalDistance: route.totalDistance,
        estimatedMinutes: route.estimatedMinutes,
        currentStep: route.steps[activeStepIndex] || route.steps[0],
        stepsRemaining: Math.max(0, route.steps.length - 1 - activeStepIndex),
      };
    }

    case 'find_nearby_facilities': {
      const floorId = args.floor_id || getLocationById(startLocationId)?.floorId || 'ground';
      const facilities = getLocationsByFloor(floorId)
        .filter((l) => !l.isVirtual && ['Amenity', 'Library', 'Admin', 'Entrance'].includes(l.type))
        .slice(0, 6);
      return { ok: true, floorId, facilities };
    }

    case 'switch_to_accessible_route': {
      if (!destinationLocationId) return { ok: true, accessibleOnly: true, route: null };
      const route = getNavigationRoute(startLocationId, destinationLocationId, { accessibleOnly: true, startLabel });
      return { ok: route.ok, accessibleOnly: true, route, error: route.error };
    }

    case 'repeat_instruction': {
      if (!destinationLocationId) return { ok: false, error: 'No active route to repeat.' };
      const route = getNavigationRoute(startLocationId, destinationLocationId, { accessibleOnly, startLabel });
      if (!route.ok) return { ok: false, error: route.error };
      return { ok: true, instruction: route.steps[activeStepIndex] || route.steps[0] };
    }

    case 'stop_navigation':
      return { ok: true, stopped: true };

    default:
      return { ok: false, error: `Unknown tool: ${toolName}` };
  }
}

export function processCampusUtterance(rawText, context = {}) {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();
  const lang = context.language || 'en';

  const startLocationId = context.startLocationId || 'main-entrance';
  const startLabel = context.startLabel || null;
  const destinationLocationId = context.destinationLocationId || null;
  const activeStepIndex = Number(context.activeStepIndex || 0);
  const accessibleOnly = Boolean(context.accessibleOnly);
  const startVerified = Boolean(context.startVerified);

  if (!text) {
    return {
      reply: 'I did not catch that. Please say a room number, lab, or facility name.',
      action: 'none',
    };
  }

  // 1. Stop / cancel navigation
  if (/\b(stop|cancel|end|exit|band|thamba)\b/.test(lower) && /\b(nav|navigation|route|guide|chalu|band)\b/.test(lower) || /^(stop|cancel|end navigation)$/.test(lower)) {
    return {
      reply: 'Navigation stopped. Tell me anytime if you need directions to another room.',
      action: 'stop_navigation',
      toolUsed: 'stop_navigation',
    };
  }

  // 2. Repeat instruction
  if (/\b(repeat|say again|pardon|dobara|phir se|punha)\b/.test(lower)) {
    const res = executeCampusTool('repeat_instruction', {}, context);
    if (res.ok) {
      return {
        reply: res.instruction.text,
        action: 'repeat_instruction',
        toolUsed: 'repeat_instruction',
      };
    }
    return {
      reply: 'There is no active route right now. Tell me where you want to go.',
      action: 'none',
    };
  }

  // 3. Where am I / current position
  if (/\b(where am i|current location|my location|kahan hoon|kuthe aahe)\b/.test(lower)) {
    const pos = executeCampusTool('get_current_position', {}, context);
    return {
      reply: pos.verified
        ? `Your verified starting point is ${pos.locationName} on ${pos.floorLabel}.`
        : `Your current starting point is set to ${pos.locationName} (${pos.floorLabel}) by default. Scan a nearby campus QR code or select your starting location if you are somewhere else.`,
      action: 'position_reported',
      toolUsed: 'get_current_position',
    };
  }

  // 4. How far / route status
  if (/\b(how far|distance|how long|remaining|kitna dur|kiti vel)\b/.test(lower)) {
    const st = executeCampusTool('get_route_status', {}, context);
    if (st.ok && st.active) {
      return {
        reply: `${st.destination} is about ${st.totalDistance} metres away, roughly ${st.estimatedMinutes} minute walk. Next: ${st.currentStep.text}`,
        action: 'route_status',
        toolUsed: 'get_route_status',
      };
    }
    return {
      reply: 'No route is active yet. Say a destination like "Take me to Library 113".',
      action: 'none',
    };
  }

  // 5. Switch to lift / accessible route
  if (/\b(use lift|take lift|use the lift|elevator|avoid stairs|wheelchair|step-free|lift chahiye|lift se)\b/.test(lower)) {
    if (!destinationLocationId) {
      return {
        reply: 'Step-free lift routing is now enabled. Where would you like to go?',
        action: 'enable_accessible',
        accessibleOnly: true,
        toolUsed: 'switch_to_accessible_route',
      };
    }
    const res = executeCampusTool('switch_to_accessible_route', {}, context);
    if (res.ok && res.route) {
      const nextInstr = res.route.steps[1]?.text || res.route.steps[0]?.text;
      return {
        reply: `Updated your route to use the Main Lifts. ${nextInstr}`,
        action: 'update_route',
        accessibleOnly: true,
        route: res.route,
        touchpoints: getTouchpointsAlongRoute(res.route),
        toolUsed: 'switch_to_accessible_route',
      };
    }
    return {
      reply: res.error || 'Could not find a lift-only route for that destination.',
      action: 'none',
    };
  }

  // 6. Stair vs Lift question while navigating
  if (/\b(should i take the stairs|stairs|staircase)\b/.test(lower) && destinationLocationId && !/\bfind\b/.test(lower)) {
    const route = getNavigationRoute(startLocationId, destinationLocationId, { accessibleOnly, startLabel });
    const stairStep = route.steps?.find((s) => s.type === 'stair' || s.type === 'lift');
    if (stairStep) {
      return {
        reply: `${stairStep.text}. Say "use the lift" anytime if you prefer step-free elevator access.`,
        action: 'none',
      };
    }
    return {
      reply: 'Your current destination is on the same floor, so no stairs are needed.',
      action: 'none',
    };
  }

  // 7. Next step prompt ("next", "arrived here", "reached junction")
  if (/^(next|next step|okay|ok|done|i am there|reached|aage)$/i.test(lower) && destinationLocationId) {
    const res = executeCampusTool('get_next_instruction', {}, context);
    if (res.ok) {
      return {
        reply: res.instruction.text,
        action: 'advance_step',
        stepIndex: res.stepIndex,
        toolUsed: 'get_next_instruction',
      };
    }
  }

  // 8. Check if user is stating their starting location ("I am at the main entrance", "I'm near Library 113")
  if (/\b(i am at|i'm at|starting from|start from|i am near|near the)\b/.test(lower) && !/\b(go to|take me|reach)\b/.test(lower)) {
    const cleanedStart = lower
      .replace(/.*\b(i am at|i'm at|starting from|start from|i am near|near the)\b/i, '')
      .replace(/\b(the|room|a|an)\b/g, ' ')
      .trim();
    const startMatches = searchLocations(cleanedStart, { limit: 3 });
    const chosenStart = startMatches[0] || (/main|entrance|gate|porch/.test(cleanedStart) ? getLocationById('main-entrance') : null);
    if (chosenStart) {
      if (destinationLocationId) {
        const route = getNavigationRoute(chosenStart.id, destinationLocationId, { accessibleOnly });
        if (route.ok) {
          const firstStep = route.steps[1]?.text || route.steps[0]?.text;
          return {
            reply: `Got it. Starting from ${chosenStart.roomNumber} · ${chosenStart.name}. ${firstStep}`,
            action: 'set_start_and_route',
            startLocationId: chosenStart.id,
            route,
            touchpoints: getTouchpointsAlongRoute(route),
            toolUsed: 'set_starting_location',
          };
        }
      }
      return {
        reply: `Starting location set to ${chosenStart.roomNumber} · ${chosenStart.name} on ${getFloorLabel(chosenStart.floorId)}. Where would you like to go?`,
        action: 'set_start',
        startLocationId: chosenStart.id,
        toolUsed: 'set_starting_location',
      };
    }
  }

  // 9. Lift / Nearest Lift lookup
  if (/\b(nearest lift|where is the lift|find.*lift|elevator)\b/.test(lower)) {
    const building = getBuildingInfo();
    const lift = building.verticalConnectors.find((v) => v.type === 'lift');
    return {
      reply: lift
        ? `The ${lift.label} are in the Central Core Hub connecting Ground through Floor 6. Would you like to route using the lift?`
        : 'Main lifts are located in the central core hub.',
      action: 'none',
      toolUsed: 'find_nearby_facilities',
    };
  }

  // 10. Destination resolution & route start
  const cleanedDest = lower
    .replace(/\b(i want to go to|take me to|i need to go to|how do i reach|how to reach|where is|find|locate|navigate to|route to|instead|please|can you|show me|the|room|kahan hai|kaha hai|kuthe aahe)\b/gi, ' ')
    .replace(/[?!.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Map common campus department aliases to verified locations in locations.json
  const aliasMap = {
    admission: '012',
    admissions: '012',
    principal: '010',
    library: '113',
    canteen: '006-B',
    workshop: '001',
    placement: '215',
    seminar: '216',
    exam: '003',
    accounts: '014',
    computer: '019',
  };

  let queryTerm = cleanedDest;
  for (const [alias, roomNum] of Object.entries(aliasMap)) {
    if (cleanedDest === alias || cleanedDest === `${alias} office` || cleanedDest === `${alias} department`) {
      queryTerm = roomNum;
      break;
    }
  }

  const matches = searchLocations(queryTerm || cleanedDest || text, { limit: 5 });

  // Off-topic guard if no campus intent keywords or matching location
  if (matches.length === 0) {
    const isNavIntent = /\b(room|lab|floor|wing|office|hall|stair|lift|campus|toilet|canteen|library)\b/.test(lower);
    return {
      reply: isNavIntent
        ? `I could not find "${cleanedDest || text}" in the VPPCOE&VA 111-room directory. Try saying a room number like 203, 113, 216, or a facility like Library or Canteen.`
        : 'I am the VPPCOE&VA Campus Guide, focused on helping you find rooms and navigate the campus. Tell me a classroom, lab, or facility you want to reach.',
      action: 'none',
    };
  }

  // If ambiguous (multiple top hits with distinct floors and not an exact roomNumber match)
  const exactRoom = matches.find((m) => m.roomNumber.toLowerCase() === queryTerm.toLowerCase());
  const top = exactRoom || matches[0];

  if (!exactRoom && matches.length > 1 && matches[0].name.toLowerCase() !== matches[1].name.toLowerCase() && !/\d/.test(queryTerm)) {
    const opts = matches
      .slice(0, 3)
      .map((m) => `${m.roomNumber} (${m.name}, ${getFloorLabel(m.floorId)})`)
      .join(', or ');
    return {
      reply: `I found multiple matches: ${opts}. Which one would you like?`,
      action: 'clarify',
      candidates: matches.slice(0, 3),
      toolUsed: 'resolve_destination',
    };
  }

  // Confirm destination; if starting location isn't verified yet and user hasn't picked one, prompt or route cleanly from Main Entrance
  const route = getNavigationRoute(startLocationId, top.id, { accessibleOnly, startLabel });
  if (!route.ok) {
    return {
      reply: `I found ${top.roomNumber} · ${top.name} on ${getFloorLabel(top.floorId)} (Wing ${top.wing}), but ${route.error}`,
      action: 'select_destination_only',
      destination: top,
    };
  }

  const startLoc = getLocationById(startLocationId);
  const firstInstr = route.steps[1]?.text || route.steps[0]?.text;
  const startDisplay = startLoc?.roomNumber || startLabel || 'your location';
  const startPrefix = startVerified
    ? `Starting from ${startDisplay}, `
    : `Starting from Main Entrance (say your current room or scan a QR if you are elsewhere): `;

  const langHint =
    lang === 'hi'
      ? ` ${top.roomNumber} ${top.name} (${getFloorLabel(top.floorId)}) ke liye rasta taiyar hai.`
      : lang === 'mr'
      ? ` ${top.roomNumber} ${top.name} (${getFloorLabel(top.floorId)}) kade marg tayar aahe.`
      : '';

  return {
    reply: `Found ${top.roomNumber} · ${top.name} in Wing ${top.wing}, ${getFloorLabel(top.floorId)}. ${startPrefix}${firstInstr}${langHint}`,
    action: 'start_navigation',
    destination: top,
    route,
    touchpoints: getTouchpointsAlongRoute(route),
    toolUsed: 'start_navigation',
  };
}
