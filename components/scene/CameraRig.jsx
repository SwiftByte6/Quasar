'use client';

import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useGameSelector } from '@/features/campus/systems/GameStore';

export const DEFAULT_CAMERA_POS = [44, 42, 82];
export const DEFAULT_CAMERA_TARGET = [2, 6, 12];

export default function CameraRig({ focusTarget, resetSignal }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();
  const fov = useGameSelector((s) => s.settings.fov);
  const reducedMotion = useGameSelector((s) => s.settings.reducedMotion);
  const gameState = useGameSelector((s) => s.gameState);

  useFrame((state) => {
    const targetFov = Math.max(36, Math.min(55, fov - 10));
    const cam = state.camera;
    if (cam && Math.abs(cam.fov - targetFov) > 0.25) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }
  });

  useEffect(() => {
    if (!focusTarget || !controlsRef.current) return;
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
  }, [focusTarget, camera, reducedMotion]);

  useEffect(() => {
    if (resetSignal === 0 || !controlsRef.current) return;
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
  }, [resetSignal, camera, reducedMotion]);

  const stopTweens = () => {
    gsap.killTweensOf(camera.position);
    if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={gameState !== 'PAUSED' && gameState !== 'SETTINGS'}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      zoomSpeed={1.0}
      panSpeed={1.15}
      screenSpacePanning={false}
      minDistance={8}
      maxDistance={185}
      maxPolarAngle={Math.PI / 2 - 0.03}
      target={DEFAULT_CAMERA_TARGET}
      onStart={stopTweens}
    />
  );
}
