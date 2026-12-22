'use client';

import { Component, Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useGameSelector } from '@/features/campus/systems/GameStore';

// Cache bounding-box metrics per URL so repeated props never recompute Box3 traversal
const boundsCache = new Map();

class PropErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function GLTFPropInner({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  targetHeight = null,
  targetLength = null,
  castShadow = true,
  quality = 'medium',
}) {
  const { scene } = useGLTF(url);

  const { cloned, normalizedScale, groundOffset } = useMemo(() => {
    const c = scene.clone(true);
    const allowShadow = castShadow && quality !== 'low';
    c.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = allowShadow;
        obj.receiveShadow = quality !== 'low';
      }
    });

    let metrics = boundsCache.get(url);
    if (!metrics) {
      c.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(c);
      const size = new THREE.Vector3();
      box.getSize(size);
      metrics = {
        sizeX: size.x,
        sizeY: size.y,
        sizeZ: size.z,
        minY: box.min.y,
        centerX: (box.min.x + box.max.x) / 2,
        centerZ: (box.min.z + box.max.z) / 2,
      };
      boundsCache.set(url, metrics);
    }

    let s = typeof scale === 'number' ? scale : 1;
    if (targetHeight && metrics.sizeY > 0.0001) {
      s = (targetHeight / metrics.sizeY) * (typeof scale === 'number' ? scale : 1);
    } else if (targetLength) {
      const horiz = Math.max(metrics.sizeX, metrics.sizeZ);
      if (horiz > 0.0001) {
        s = (targetLength / horiz) * (typeof scale === 'number' ? scale : 1);
      }
    }

    const offsetY = Number.isFinite(metrics.minY) ? -metrics.minY * s : 0;
    const offsetX = Number.isFinite(metrics.centerX) ? -metrics.centerX * s : 0;
    const offsetZ = Number.isFinite(metrics.centerZ) ? -metrics.centerZ * s : 0;

    return {
      cloned: c,
      normalizedScale: Array.isArray(scale) ? scale : [s, s, s],
      groundOffset: [offsetX, offsetY, offsetZ],
    };
  }, [scene, url, scale, targetHeight, targetLength, castShadow, quality]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={cloned} position={groundOffset} scale={normalizedScale} />
    </group>
  );
}

/**
 * Reusable safe GLTF/GLB prop loader with cached bounding-box scaling, ground-snapping,
 * quality-aware shadow flags, Suspense & error boundary.
 */
export default function GLTFProp({ importance = 'primary', ...props }) {
  const quality = useGameSelector((s) => s.settings.quality);

  if (quality === 'low' && importance === 'decorative') {
    return null;
  }

  return (
    <PropErrorBoundary>
      <Suspense fallback={null}>
        <GLTFPropInner {...props} quality={quality} />
      </Suspense>
    </PropErrorBoundary>
  );
}
