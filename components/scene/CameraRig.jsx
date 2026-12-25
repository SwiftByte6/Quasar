'use client';

import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { useGameSelector } from '@/features/campus/systems/GameStore';

export const DEFAULT_CAMERA_POS = [40, 26, 78];
export const DEFAULT_CAMERA_TARGET = [4, 10, 8];

export const CAMERA_VIEW_PRESETS = [
  {
    id: 'overview',
    label: 'Overview',
    position: DEFAULT_CAMERA_POS,
    target: DEFAULT_CAMERA_TARGET,
  },
  {
    id: 'far',
    label: 'Far View',
    position: [4, 24, 96],
    target: [4, 9, 4],
  },
  {
    id: 'courtyard',
    label: 'Quasar Stage',
    position: [4, 6.2, 23],
    target: [3.8, 2.4, 7.2],
  },
  {
    id: 'gate',
    label: 'Main Gate',
    position: [33.5, 7.8, 63],
    target: [33.5, 3.8, 44.5],
  },
];

export default function CameraRig({ focusTarget, resetSignal, enabled = true }) {
  const controlsRef = useRef(null);
  const wasEnabledRef = useRef(enabled);
  const keysRef = useRef(new Set());
  const fwdVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const fov = useGameSelector((s) => s.settings.fov);
  const reducedMotion = useGameSelector((s) => s.settings.reducedMotion);
  const gameState = useGameSelector((s) => s.gameState);

  // When returning from cinematic playback to normal OrbitControls, align target cleanly to avoid jumps
  useEffect(() => {
    if (enabled && !wasEnabledRef.current && controlsRef.current) {
      camera.getWorldDirection(fwdVec.current);
      controlsRef.current.target.copy(camera.position).addScaledVector(fwdVec.current, 12);
      controlsRef.current.update();
    }
    wasEnabledRef.current = enabled;
  }, [enabled, camera]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e) => {
      keysRef.current.delete(e.code);
    };
    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useFrame((state, delta) => {
    const targetFov = Math.max(36, Math.min(55, fov - 10));
    const cam = state.camera;
    if (cam && Math.abs(cam.fov - targetFov) > 0.25) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }

    const controls = controlsRef.current;
    if (!enabled || !controls || gameState === 'PAUSED' || gameState === 'SETTINGS') return;

    const keys = keysRef.current;
    if (keys.size === 0) return;

    const dt = Math.min(delta, 0.05);
    const fast = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.0 : 1.0;
    const panSpeed = 28 * fast * dt;

    let fwd = 0;
    let strafe = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;

    if (fwd !== 0 || strafe !== 0) {
      cam.getWorldDirection(fwdVec.current);
      fwdVec.current.y = 0;
      if (fwdVec.current.lengthSq() > 0.0001) fwdVec.current.normalize();
      rightVec.current.crossVectors(fwdVec.current, cam.up).normalize();

      const dx = (fwdVec.current.x * fwd + rightVec.current.x * strafe) * panSpeed;
      const dz = (fwdVec.current.z * fwd + rightVec.current.z * strafe) * panSpeed;

      const nextTx = THREE.MathUtils.clamp(controls.target.x + dx, -70, 75);
      const nextTz = THREE.MathUtils.clamp(controls.target.z + dz, -35, 75);
      const adx = nextTx - controls.target.x;
      const adz = nextTz - controls.target.z;

      controls.target.x = nextTx;
      controls.target.z = nextTz;
      cam.position.x += adx;
      cam.position.z += adz;
    }
  });

  useEffect(() => {
    if (!enabled || !focusTarget || !controlsRef.current) return;
    const { position, target } = focusTarget;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controlsRef.current.target);

    const duration = reducedMotion ? 0.1 : 0.85;
    gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration,
      ease: 'power2.out',
    });
    gsap.to(controlsRef.current.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration,
      ease: 'power2.out',
      onUpdate: () => controlsRef.current?.update(),
    });
  }, [focusTarget, camera, reducedMotion, enabled]);

  useEffect(() => {
    if (!enabled || resetSignal === 0 || !controlsRef.current) return;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controlsRef.current.target);

    const duration = reducedMotion ? 0.1 : 0.85;
    gsap.to(camera.position, {
      x: DEFAULT_CAMERA_POS[0],
      y: DEFAULT_CAMERA_POS[1],
      z: DEFAULT_CAMERA_POS[2],
      duration,
      ease: 'power2.out',
    });
    gsap.to(controlsRef.current.target, {
      x: DEFAULT_CAMERA_TARGET[0],
      y: DEFAULT_CAMERA_TARGET[1],
      z: DEFAULT_CAMERA_TARGET[2],
      duration,
      ease: 'power2.out',
      onUpdate: () => controlsRef.current?.update(),
    });
  }, [resetSignal, camera, reducedMotion, enabled]);

  const stopTweens = () => {
    gsap.killTweensOf(camera.position);
    if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={enabled && gameState !== 'PAUSED' && gameState !== 'SETTINGS'}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      zoomSpeed={1.0}
      panSpeed={1.15}
      screenSpacePanning={false}
      minDistance={1.5}
      maxDistance={190}
      maxPolarAngle={Math.PI / 2 - 0.03}
      target={DEFAULT_CAMERA_TARGET}
      onStart={stopTweens}
    />
  );
}
