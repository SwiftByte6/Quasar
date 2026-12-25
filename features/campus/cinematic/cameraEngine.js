import * as THREE from 'three';

export const MOVEMENT_TYPES = [
  { id: 'orbit-360', label: '360° Orbit', description: 'Full 360-degree aerial orbit with smooth speed curve' },
  { id: 'orbit-180', label: '180° Orbit', description: 'Sweeping half-circle arc across target elevation' },
  { id: 'dolly', label: 'Dolly In / Out', description: 'Linear push-in or pull-out along sightline' },
  { id: 'crane', label: 'Crane Up / Down', description: 'Vertical boom rise or descent with framing drift' },
  { id: 'side-track', label: 'Side Tracking', description: 'Parallel lateral tracking along facade or court' },
  { id: 'low-angle-track', label: 'Low-Angle Tracking', description: 'Upward-looking dramatic low architectural pass' },
  { id: 'fpv-flythrough', label: 'FPV Fly-through', description: 'Smooth spline fly-through with look-ahead target' },
  { id: 'smooth-flyover', label: 'Smooth Fly-over', description: 'Curved low-altitude drone glide over grounds' },
  { id: 'corridor-walk', label: 'First-Person Corridor Walk', description: '1.65m eye-level walk with natural look left/right' },
  { id: 'staircase-walk', label: 'Staircase Walkthrough', description: 'Multi-floor walk using real staircase flights' },
  { id: 'pan-tilt', label: 'Pan and Tilt', description: 'Slow tripod-style pan & tilt architectural reveal' },
  { id: 'cinematic-pullback', label: 'Cinematic Pullback', description: 'Rising wide establishing pullback reveal' },
];

export const EASING_TYPES = [
  { id: 'cinematicDrift', label: 'Cinematic Drift (Slow-Fast-Slow)' },
  { id: 'easeInOutCubic', label: 'Smooth Cubic' },
  { id: 'easeInOutSine', label: 'Gentle Sine' },
  { id: 'easeOutCubic', label: 'Decelerate Reveal' },
  { id: 'humanWalk', label: 'Natural Human Walk' },
  { id: 'linear', label: 'Constant Speed' },
];

export const EASINGS = {
  linear: (t) => t,
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeInQuad: (t) => t * t,
  cinematicDrift: (t) => {
    // Gradual acceleration, crisp mid-sweep, extended slow deceleration
    const s = t * t * (3 - 2 * t);
    return 0.65 * s + 0.35 * (1 - Math.pow(1 - t, 2.4));
  },
  humanWalk: (t) => {
    // Brief ramp-up (first 10%), steady walking pace, smooth stop (last 12%)
    if (t < 0.1) return (t * t) / 0.18;
    if (t > 0.88) {
      const u = (1 - t) / 0.12;
      return 1 - (u * u * 0.12) / 2 * (1 / 0.89);
    }
    return 0.055 + ((t - 0.1) / 0.78) * 0.88;
  },
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function applyEasing(name, t) {
  const fn = EASINGS[name] || EASINGS.cinematicDrift;
  return clamp01(fn(clamp01(t)));
}

const splineCache = new WeakMap();

function makeSpline(points) {
  let cached = splineCache.get(points);
  if (!cached) {
    const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    cached = new THREE.CatmullRomCurve3(vecs, false, 'centripetal', 0.45);
    cached.arcLengthDivisions = 120;
    splineCache.set(points, cached);
  }
  return cached;
}

function samplePiecewise(points, t) {
  if (!points || points.length === 0) return new THREE.Vector3();
  if (points.length === 1) return new THREE.Vector3(...points[0]);

  const segLens = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
      points[i][2] - points[i - 1][2]
    );
    segLens.push(d);
    total += d;
  }
  if (total < 1e-4) return new THREE.Vector3(...points[0]);

  let dist = clamp01(t) * total;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (dist <= len || i === segLens.length - 1) {
      const u = len > 1e-5 ? clamp01(dist / len) : 0;
      return new THREE.Vector3(
        THREE.MathUtils.lerp(points[i][0], points[i + 1][0], u),
        THREE.MathUtils.lerp(points[i][1], points[i + 1][1], u),
        THREE.MathUtils.lerp(points[i][2], points[i + 1][2], u)
      );
    }
    dist -= len;
  }
  return new THREE.Vector3(...points[points.length - 1]);
}

function sampleLookDirection(points, t, ahead = 0.04) {
  const p0 = samplePiecewise(points, clamp01(t));
  const p1 = samplePiecewise(points, clamp01(t + ahead));
  if (p1.distanceToSquared(p0) < 1e-5) {
    const pPrev = samplePiecewise(points, clamp01(t - ahead));
    return p0.clone().sub(pPrev).normalize();
  }
  return p1.sub(p0).normalize();
}

/**
 * Evaluates a single shot (or active sub-segment) at raw progress t in [0, 1].
 * Returns { position, target, fov, roll, lightingBlend }.
 */
export function evaluateShotPose(shot, rawProgress) {
  const t = clamp01(rawProgress);

  // Support multi-segment shots (e.g., Shot 07: 1st-person climb + 3rd-person overview + descent)
  if (Array.isArray(shot.segments) && shot.segments.length > 0) {
    let acc = 0;
    for (const seg of shot.segments) {
      const weight = seg.weight ?? 1 / shot.segments.length;
      if (t <= acc + weight || seg === shot.segments[shot.segments.length - 1]) {
        const localT = weight > 0 ? clamp01((t - acc) / weight) : 0;
        const merged = {
          ...shot,
          ...seg,
          heightOffset: (shot.heightOffset || 0) + (seg.heightOffset || 0),
          angleOffset: (shot.angleOffset || 0) + (seg.angleOffset || 0),
          segments: null,
        };
        return evaluateShotPose(merged, localT);
      }
      acc += weight;
    }
  }

  const eased = applyEasing(shot.easing || 'cinematicDrift', t);
  const pos = new THREE.Vector3();
  const target = new THREE.Vector3();
  const type = shot.movementType || 'orbit-360';
  let fov = shot.fov || 44;
  let roll = 0;

  const baseTarget =
    shot.target ||
    shot.startTarget ||
    (shot.targetWaypoints?.[0]) ||
    [4, 10, 4];
  const basePos =
    shot.position ||
    shot.startPosition ||
    (shot.waypoints?.[0]) ||
    [44, 34, 82];

  if (type === 'orbit-360' || type === 'orbit-180') {
    const span = type === 'orbit-360' ? Math.PI * 2 : Math.PI;
    const startAngle = shot.startAngle ?? Math.atan2(basePos[0] - baseTarget[0], basePos[2] - baseTarget[2]);
    const dir = shot.orbitDirection ?? 1;
    const angle = startAngle + dir * span * eased;
    const rStart = shot.orbitRadius ?? Math.max(24, Math.hypot(basePos[0] - baseTarget[0], basePos[2] - baseTarget[2]) || 80);
    const rEnd = shot.orbitEndRadius ?? rStart;
    const r = THREE.MathUtils.lerp(rStart, rEnd, eased);
    const yStart = shot.startHeight ?? Math.max(8, basePos[1]);
    const yMid = shot.peakHeight ?? yStart + 8;
    const yEnd = shot.endHeight ?? yStart;
    const y =
      eased < 0.5
        ? THREE.MathUtils.lerp(yStart, yMid, EASINGS.easeInOutSine(eased * 2))
        : THREE.MathUtils.lerp(yMid, yEnd, EASINGS.easeInOutSine((eased - 0.5) * 2));

    pos.set(baseTarget[0] + Math.sin(angle) * r, y, baseTarget[2] + Math.cos(angle) * r);
    target.set(baseTarget[0], baseTarget[1], baseTarget[2]);
  } else if (type === 'cinematic-pullback') {
    const startAngle = shot.startAngle ?? Math.atan2(basePos[0] - baseTarget[0], basePos[2] - baseTarget[2]);
    const span = shot.orbitSpan ?? Math.PI * 2;
    const angle = startAngle + span * eased;
    const r0 = shot.orbitRadius ?? Math.max(24, Math.hypot(basePos[0] - baseTarget[0], basePos[2] - baseTarget[2]) || 72);
    const r = THREE.MathUtils.lerp(r0, shot.orbitEndRadius ?? r0 + 44, eased);
    const y0 = shot.startHeight ?? Math.max(8, basePos[1]);
    const y = THREE.MathUtils.lerp(y0, shot.endHeight ?? y0 + 24, eased);
    pos.set(baseTarget[0] + Math.sin(angle) * r, y, baseTarget[2] + Math.cos(angle) * r);
    target.set(baseTarget[0], baseTarget[1], baseTarget[2]);
  } else if (type === 'dolly' || type === 'crane' || type === 'side-track' || type === 'low-angle-track') {
    const wps = shot.waypoints;
    const pStart = shot.startPosition || wps?.[0] || basePos;
    let pEnd = shot.endPosition || (wps && wps[wps.length - 1]);
    if (!pEnd) {
      if (type === 'crane') pEnd = [pStart[0], pStart[1] + 18, pStart[2] + 8];
      else if (type === 'side-track') pEnd = [pStart[0] - 28, pStart[1] + 4, pStart[2]];
      else if (type === 'low-angle-track') pEnd = [pStart[0] - 22, Math.max(3, pStart[1]), pStart[2] + 4];
      else {
        const dir = new THREE.Vector3(baseTarget[0] - pStart[0], baseTarget[1] - pStart[1], baseTarget[2] - pStart[2]).normalize();
        const shifted = new THREE.Vector3(...pStart).addScaledVector(dir, 18);
        pEnd = [shifted.x, Math.max(2.5, shifted.y), shifted.z];
      }
    }
    const tStart = shot.startTarget || shot.targetWaypoints?.[0] || baseTarget;
    const tEnd = shot.endTarget || (shot.targetWaypoints && shot.targetWaypoints[shot.targetWaypoints.length - 1]) || baseTarget;
    pos.set(
      THREE.MathUtils.lerp(pStart[0], pEnd[0], eased),
      THREE.MathUtils.lerp(pStart[1], pEnd[1], eased),
      THREE.MathUtils.lerp(pStart[2], pEnd[2], eased)
    );
    target.set(
      THREE.MathUtils.lerp(tStart[0], tEnd[0], eased),
      THREE.MathUtils.lerp(tStart[1], tEnd[1], eased),
      THREE.MathUtils.lerp(tStart[2], tEnd[2], eased)
    );
  } else if (type === 'pan-tilt') {
    const pStart = shot.startPosition || basePos;
    const pEnd = shot.endPosition || pStart;
    const tStart = shot.startTarget || [baseTarget[0] - 14, baseTarget[1] - 3, baseTarget[2]];
    const tEnd = shot.endTarget || [baseTarget[0] + 14, baseTarget[1] + 7, baseTarget[2]];
    pos.set(
      THREE.MathUtils.lerp(pStart[0], pEnd[0], eased),
      THREE.MathUtils.lerp(pStart[1], pEnd[1], eased),
      THREE.MathUtils.lerp(pStart[2], pEnd[2], eased)
    );
    target.set(
      THREE.MathUtils.lerp(tStart[0], tEnd[0], eased),
      THREE.MathUtils.lerp(tStart[1], tEnd[1], eased),
      THREE.MathUtils.lerp(tStart[2], tEnd[2], eased)
    );
  } else if (type === 'fpv-flythrough' || type === 'smooth-flyover') {
    const fallbackEnd = shot.endPosition || [baseTarget[0] + 10, Math.max(4, basePos[1] * 0.6), baseTarget[2] + 14];
    const wps = shot.waypoints && shot.waypoints.length >= 2 ? shot.waypoints : [basePos, fallbackEnd];
    const spline = makeSpline(wps);
    spline.getPointAt(eased, pos);

    if (shot.targetWaypoints && shot.targetWaypoints.length >= 2) {
      const tSpline = makeSpline(shot.targetWaypoints);
      tSpline.getPointAt(eased, target);
    } else if (shot.fixedTarget) {
      target.set(...shot.fixedTarget);
    } else {
      const tan = spline.getTangentAt(eased).normalize();
      target.copy(pos).addScaledVector(tan, 12);
      target.y -= 0.45;
    }
  } else if (type === 'corridor-walk' || type === 'staircase-walk') {
    // Strictly piecewise-linear centerline path so camera stays dead-center in corridors & staircases
    const wps = shot.waypoints && shot.waypoints.length >= 2 ? shot.waypoints : [basePos, baseTarget];
    const p = samplePiecewise(wps, eased);
    pos.copy(p);

    // Subtle realistic human stride head-bob (disabled at ends and on stairs unless gentle)
    const walkActivity = Math.sin(t * Math.PI);
    const bobAmp = shot.bobAmplitude ?? (type === 'corridor-walk' ? 0.028 : 0.016);
    const stepFreq = shot.stepCycles ?? 18;
    pos.y += Math.sin(eased * Math.PI * stepFreq) * bobAmp * walkActivity;

    // Smooth forward look vector smoothed across corners (prevents abrupt snapping at turns)
    const dirA = sampleLookDirection(wps, Math.max(0, eased - 0.03), 0.04);
    const dirB = sampleLookDirection(wps, eased, 0.045);
    const dir = dirA.lerp(dirB, 0.6).normalize();

    // Optional natural left/right architectural look swings (doors, windows, signs)
    let yawSwing = 0;
    let pitchSwing = 0;
    if (Array.isArray(shot.lookSwings)) {
      for (const sw of shot.lookSwings) {
        const dist = Math.abs(eased - sw.tCenter) / (sw.tWidth || 0.12);
        if (dist < 1) {
          const w = Math.cos(dist * Math.PI * 0.5);
          const bell = w * w;
          yawSwing += THREE.MathUtils.degToRad(sw.yawDeg || 0) * bell;
          pitchSwing += THREE.MathUtils.degToRad(sw.pitchDeg || 0) * bell;
        }
      }
    }

    if (yawSwing !== 0) {
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawSwing);
    }
    target.copy(pos).addScaledVector(dir, 6.0);
    target.y += Math.sin(pitchSwing) * 6.0 + (shot.basePitchOffset || -0.15);
    fov = shot.fov || 56;
  }

  // User-adjustable height offset & viewing angle tilt
  if (shot.heightOffset) {
    pos.y = Math.max(0.5, pos.y + shot.heightOffset);
    if (type !== 'corridor-walk' && type !== 'staircase-walk') {
      target.y += shot.heightOffset * 0.35;
    } else {
      target.y += shot.heightOffset;
    }
  }
  if (shot.angleOffset) {
    const horizDist = Math.max(2, Math.hypot(target.x - pos.x, target.z - pos.z));
    target.y += Math.tan(THREE.MathUtils.degToRad(shot.angleOffset)) * horizDist;
  }

  return { position: pos, target, fov, roll };
}
