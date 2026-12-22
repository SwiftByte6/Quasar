'use client';

import { Component } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import CampusScene from '@/components/scene/CampusScene';
import { DEFAULT_CAMERA_POS } from '@/components/scene/CameraRig';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'WebGL failed to initialize.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-900 p-6 text-center text-slate-100">
          <div className="max-w-md rounded-xl border border-white/10 bg-slate-800/80 p-6">
            <h2 className="text-lg font-semibold">3D View Unavailable</h2>
            <p className="mt-2 text-sm text-slate-300">{this.state.message}</p>
            <p className="mt-3 text-xs text-slate-400">
              Try enabling hardware acceleration or refreshing the page.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function CampusCanvas(props) {
  return (
    <WebGLErrorBoundary>
      <div className="h-full w-full">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: DEFAULT_CAMERA_POS, fov: 40, near: 0.5, far: 420 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
        >
          <CampusScene {...props} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
