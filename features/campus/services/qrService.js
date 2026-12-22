'use client';

import { getLocationById } from '@/features/campus/services/locationService';

/**
 * Resolves physical-to-digital QR URL parameters:
 *   ?from=room-113&to=room-216  or  ?loc=room-113
 */
export function parseCampusQRParams(searchString) {
  if (!searchString) return null;
  const params = new URLSearchParams(searchString);
  const fromId = params.get('from') || params.get('loc');
  const toId = params.get('to');
  const fromLoc = fromId ? getLocationById(fromId) : null;
  const toLoc = toId ? getLocationById(toId) : null;

  if (!fromLoc && !toLoc) return null;
  return {
    fromLocation: fromLoc,
    toLocation: toLoc,
  };
}

export function buildLocationQRUrl(locationId, originUrl = '') {
  const base = originUrl || (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/campus');
  return `${base}?loc=${encodeURIComponent(locationId)}`;
}
