// Calibration constants derived from public/AICTE Architect Plan.pdf (Page 13 — Sixth Floor Plan)
// See docs/model-assumptions.md for verification notes.

export const PLAN_CALIBRATION = {
  sourcePdf: '/AICTE Architect Plan.pdf',
  calibrationFloor: 'floor-6',
  calibrationImage: '/plans/aligned/floor-6.jpg',
  pixelsPerMetre: 36.1,
  metresPerPixel: 1 / 36.1,
  verifiedSamples: [
    { room: '612', dimension: '10.47 m × 12.87 m', measuredPx: '378 × 464', ratio: 36.08 },
    { room: '613', dimension: '5.16 m × 12.79 m', measuredPx: '186 × 462', ratio: 36.05 },
    { room: '614', dimension: '5.13 m × 13.05 m', measuredPx: '186 × 471', ratio: 36.26 },
  ],
  floorHeightMetres: 3.6,
  floorHeightStatus: 'provisional',
  wingBendAngleDeg: 31.0,
};

export function pixelsToMetres(px) {
  return px * PLAN_CALIBRATION.metresPerPixel;
}
