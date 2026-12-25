'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateShotPose } from '@/features/campus/cinematic/cameraEngine';
import {
  cinematicTelemetry,
  emitCinematicTelemetry,
  getCinematicState,
  setCinematicState,
  updateShot,
  useCinematicSelector,
} from '@/features/campus/cinematic/cinematicStore';
import { setGameState } from '@/features/campus/systems/GameStore';

export default function CinematicCameraController({ onFilmComplete }) {
  const { camera, invalidate } = useThree();
  const captureNonce = useCinematicSelector((s) => s.captureNonce);

  const lastShotIdxRef = useRef(-1);
  const wasPlayingRef = useRef(false);
  const lastCaptureNonceRef = useRef(captureNonce);
  const lookAtVec = useRef(new THREE.Vector3());

  // Expose deterministic frame-stepping API for automated MP4 export
  useEffect(() => {
    window.__CINEMATIC_API__ = {
      getShots: () => {
        const st = getCinematicState();
        return st.shots.map((s) => ({
          id: s.id,
          title: s.title,
          duration: s.duration,
          speed: s.speed || 1,
          effectiveDuration: Math.max(0.8, (s.duration || 8) / Math.max(0.2, s.speed || 1)),
          lightingPreset: s.lightingPreset,
        }));
      },
      setCleanExportMode: (enabled) => {
        const on = Boolean(enabled);
        cinematicTelemetry.manualScrub = on;
        setCinematicState({
          directorOpen: on,
          playing: false,
          exporting: on,
          hideAllUi: on,
        });
        setGameState({
          viewMode: '3d',
          cameraMode: 'orbit',
          activeFloor: 'all',
          exploded: false,
          showLabels: !on,
          showMinimap: !on,
          showWelcomeBanner: false,
        });
      },
      seekFrame: (shotIndex, progress = 0) => {
        const st = getCinematicState();
        const shots = st.shots;
        if (!shots || !shots.length) return null;
        const clampedIdx = Math.max(0, Math.min(shots.length - 1, shotIndex));
        const p = Math.max(0, Math.min(1, progress));
        const shot = shots[clampedIdx];

        let elapsed = 0;
        for (let i = 0; i < clampedIdx; i++) {
          elapsed += Math.max(0.8, (shots[i].duration || 8) / Math.max(0.2, shots[i].speed || 1));
        }
        elapsed += Math.max(0.8, (shot.duration || 8) / Math.max(0.2, shot.speed || 1)) * p;

        cinematicTelemetry.manualScrub = true;
        cinematicTelemetry.shotIndex = clampedIdx;
        cinematicTelemetry.shotProgress = p;
        cinematicTelemetry.elapsedTotal = elapsed;
        cinematicTelemetry.lightingFrom = shot.transitionFrom || shot.lightingPreset || 'daylight';
        cinematicTelemetry.lightingTo = shot.lightingPreset || 'daylight';
        cinematicTelemetry.lightingFactor = shot.transitionFrom ? p : 1;

        const pose = evaluateShotPose(shot, p);
        camera.position.copy(pose.position);
        lookAtVec.current.copy(pose.target);
        camera.lookAt(lookAtVec.current);
        if (Math.abs(camera.fov - pose.fov) > 0.25) {
          camera.fov = pose.fov;
          camera.updateProjectionMatrix();
        }
        camera.updateMatrixWorld();
        invalidate();

        return {
          shotIndex: clampedIdx,
          progress: p,
          elapsedTotal: elapsed,
        };
      },
      setViewState: (patch) => {
        if (patch && typeof patch === 'object') {
          setGameState(patch);
          invalidate();
        }
      },
      setCustomCamera: (pos, target, fov = 44) => {
        if (Array.isArray(pos) && pos.length === 3) {
          camera.position.set(pos[0], pos[1], pos[2]);
        }
        if (Array.isArray(target) && target.length === 3) {
          lookAtVec.current.set(target[0], target[1], target[2]);
          camera.lookAt(lookAtVec.current);
        }
        if (Math.abs(camera.fov - fov) > 0.25) {
          camera.fov = fov;
          camera.updateProjectionMatrix();
        }
        camera.updateMatrixWorld();
        invalidate();
      },
    };
    return () => {
      delete window.__CINEMATIC_API__;
    };
  }, [camera, invalidate]);

  // Handle "Capture Current Camera" button in Cinematic Director
  useEffect(() => {
    if (captureNonce === lastCaptureNonceRef.current) return;
    lastCaptureNonceRef.current = captureNonce;

    const st = getCinematicState();
    const shot = st.shots.find((s) => s.id === st.selectedShotId) || st.shots[st.activeShotIndex];
    if (!shot) return;

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const tgt = camera.position.clone().addScaledVector(dir, 18);
    const posArr = [+camera.position.x.toFixed(2), +camera.position.y.toFixed(2), +camera.position.z.toFixed(2)];
    const tgtArr = [+tgt.x.toFixed(2), +tgt.y.toFixed(2), +tgt.z.toFixed(2)];

    const patch = { position: posArr, target: tgtArr };
    if (
      shot.movementType === 'fpv-flythrough' ||
      shot.movementType === 'smooth-flyover' ||
      shot.movementType === 'corridor-walk' ||
      shot.movementType === 'staircase-walk'
    ) {
      const nextWps = [...(shot.waypoints || [])];
      if (nextWps.length === 0) nextWps.push(posArr, tgtArr);
      else nextWps[0] = posArr;
      patch.waypoints = nextWps;
    } else if (
      shot.movementType === 'dolly' ||
      shot.movementType === 'crane' ||
      shot.movementType === 'side-track' ||
      shot.movementType === 'low-angle-track' ||
      shot.movementType === 'pan-tilt'
    ) {
      patch.startPosition = posArr;
      patch.startTarget = tgtArr;
    }
    updateShot(shot.id, patch);
  }, [captureNonce, camera]);

  useFrame((state, delta) => {
    const st = getCinematicState();
    if (!st.directorOpen && !st.playing) {
      wasPlayingRef.current = false;
      lastShotIdxRef.current = -1;
      return;
    }

    const shots = st.shots;
    if (!shots || shots.length === 0) return;

    let idx = Math.max(0, Math.min(shots.length - 1, cinematicTelemetry.shotIndex));
    let shot = shots[idx];
    if (!shot) return;

    if (st.playing) {
      cinematicTelemetry.manualScrub = false;
      const dt = Math.min(delta, 0.05);
      const effectiveDur = Math.max(0.8, (shot.duration || 8) / Math.max(0.2, shot.speed || 1));
      const justStarted = !wasPlayingRef.current;
      wasPlayingRef.current = true;

      let nextProg = justStarted
        ? cinematicTelemetry.shotProgress
        : cinematicTelemetry.shotProgress + dt / effectiveDur;

      if (nextProg >= 1) {
        if (st.playingMode === 'shot') {
          nextProg = 0;
          cinematicTelemetry.shotProgress = 0;
          setCinematicState({ playing: false, controlsHidden: false });
          return;
        }

        if (idx < shots.length - 1) {
          idx += 1;
          nextProg = 0;
          shot = shots[idx];
          cinematicTelemetry.shotIndex = idx;
          cinematicTelemetry.shotProgress = 0;
          setCinematicState({
            activeShotIndex: idx,
            selectedShotId: shot.id,
          });
        } else if (st.loopFilm && !st.exporting) {
          idx = 0;
          nextProg = 0;
          shot = shots[0];
          cinematicTelemetry.shotIndex = 0;
          cinematicTelemetry.shotProgress = 0;
          setCinematicState({
            activeShotIndex: 0,
            selectedShotId: shot.id,
          });
        } else {
          cinematicTelemetry.shotProgress = 1;
          setCinematicState({ playing: false, controlsHidden: false });
          onFilmComplete?.();
          return;
        }
      } else {
        cinematicTelemetry.shotProgress = nextProg;
      }

      let elapsed = 0;
      for (let i = 0; i < idx; i++) {
        elapsed += (shots[i].duration || 8) / Math.max(0.2, shots[i].speed || 1);
      }
      elapsed += effectiveDur * nextProg;
      cinematicTelemetry.elapsedTotal = elapsed;

      cinematicTelemetry.lightingFrom = shot.transitionFrom || shot.lightingPreset || 'daylight';
      cinematicTelemetry.lightingTo = shot.lightingPreset || 'daylight';
      cinematicTelemetry.lightingFactor = shot.transitionFrom ? nextProg : 1;

      // Apply exact eased curve position & target directly (no secondary lerp fighting!)
      const cam = state.camera;
      const pose = evaluateShotPose(shot, nextProg);
      lastShotIdxRef.current = idx;

      cam.position.copy(pose.position);
      lookAtVec.current.copy(pose.target);
      cam.lookAt(lookAtVec.current);

      if (Math.abs(cam.fov - pose.fov) > 0.25) {
        cam.fov = pose.fov;
        cam.updateProjectionMatrix();
      }

      cinematicTelemetry.cameraPos = [cam.position.x, cam.position.y, cam.position.z];
      cinematicTelemetry.cameraTarget = [lookAtVec.current.x, lookAtVec.current.y, lookAtVec.current.z];
      emitCinematicTelemetry();
    } else {
      wasPlayingRef.current = false;
      lastShotIdxRef.current = -1;
      if (cinematicTelemetry.manualScrub) {
        const pose = evaluateShotPose(shot, cinematicTelemetry.shotProgress);
        state.camera.position.copy(pose.position);
        lookAtVec.current.copy(pose.target);
        state.camera.lookAt(lookAtVec.current);
        if (Math.abs(state.camera.fov - pose.fov) > 0.25) {
          state.camera.fov = pose.fov;
          state.camera.updateProjectionMatrix();
        }
      }
    }
  });

  return null;
}
