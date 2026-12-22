'use client';

import { Component, Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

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
}) {
  const { scene } = useGLTF(url);

  const { cloned, normalizedScale, groundOffset } = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = true;
      }
    });

    // Measure exact world bounding box so arbitrary Sketchfab/GLB scales sit flush on y = 0
    c.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = new THREE.Vector3();
    box.getSize(size);

    let s = typeof scale === 'number' ? scale : 1;
    if (targetHeight && size.y > 0.0001) {
      s = (targetHeight / size.y) * (typeof scale === 'number' ? scale : 1);
    } else if (targetLength) {
      const horiz = Math.max(size.x, size.z);
      if (horiz > 0.0001) {
        s = (targetLength / horiz) * (typeof scale === 'number' ? scale : 1);
      }
    }

    const offsetY = Number.isFinite(box.min.y) ? -box.min.y * s : 0;
    const centerX = Number.isFinite(box.min.x) ? -((box.min.x + box.max.x) / 2) * s : 0;
    const centerZ = Number.isFinite(box.min.z) ? -((box.min.z + box.max.z) / 2) * s : 0;

    return {
      cloned: c,
      normalizedScale: Array.isArray(scale) ? scale : [s, s, s],
      groundOffset: [centerX, offsetY, centerZ],
    };
  }, [scene, scale, targetHeight, targetLength, castShadow]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={cloned} position={groundOffset} scale={normalizedScale} />
    </group>
  );
}

/**
 * Reusable safe GLTF/GLB prop loader with automatic bounding-box scaling, ground-snapping,
 * cloning, shadow flags, Suspense & error boundary.
 */
export default function GLTFProp(props) {
  return (
    <PropErrorBoundary>
      <Suspense fallback={null}>
        <GLTFPropInner {...props} />
      </Suspense>
    </PropErrorBoundary>
  );
}
