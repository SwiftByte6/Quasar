'use client';

import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';

export const DEFAULT_CAMERA_POS = [44, 42, 82];
export const DEFAULT_CAMERA_TARGET = [2, 6, 12];

export default function CameraRig({ focusTarget, resetSignal }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!focusTarget || !controlsRef.current) return;
    const { position, target } = focusTarget;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controlsRef.current.target);

    gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration: 0.9,
      ease: 'power2.out',
    });
    gsap.to(controlsRef.current.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => controlsRef.current?.update(),
    });
  }, [focusTarget, camera]);

  useEffect(() => {
    if (resetSignal === 0 || !controlsRef.current) return;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controlsRef.current.target);

    gsap.to(camera.position, {
      x: DEFAULT_CAMERA_POS[0],
      y: DEFAULT_CAMERA_POS[1],
      z: DEFAULT_CAMERA_POS[2],
      duration: 0.85,
      ease: 'power2.out',
    });
    gsap.to(controlsRef.current.target, {
      x: DEFAULT_CAMERA_TARGET[0],
      y: DEFAULT_CAMERA_TARGET[1],
      z: DEFAULT_CAMERA_TARGET[2],
      duration: 0.85,
      ease: 'power2.out',
      onUpdate: () => controlsRef.current?.update(),
    });
  }, [resetSignal, camera]);

  const stopTweens = () => {
    gsap.killTweensOf(camera.position);
    if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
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
