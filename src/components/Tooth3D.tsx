'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * A molar built from primitives: a rounded crown with four cusps and a shallow
 * occlusal groove, a defined neck, and two tapered roots. No model file, no textures.
 */
function molarGeometry() {
  // Front silhouette of a lower molar, extruded with a soft bevel:
  // wide crown with two gentle cusps, tapered neck, two thick splayed roots.
  const s = new THREE.Shape();
  s.moveTo(-0.95, 0.5);
  s.bezierCurveTo(-0.98, 1.2, -0.62, 1.6, -0.38, 1.5);
  s.bezierCurveTo(-0.2, 1.42, -0.1, 1.28, 0, 1.3);
  s.bezierCurveTo(0.1, 1.28, 0.2, 1.42, 0.38, 1.5);
  s.bezierCurveTo(0.62, 1.6, 0.98, 1.2, 0.95, 0.5);
  s.bezierCurveTo(0.93, 0.28, 0.78, 0.18, 0.7, 0.06);
  s.bezierCurveTo(0.64, -0.06, 0.66, -0.2, 0.7, -0.42);
  s.bezierCurveTo(0.82, -0.85, 0.7, -1.22, 0.48, -1.34);
  s.bezierCurveTo(0.3, -1.38, 0.2, -1.26, 0.19, -1.0);
  s.bezierCurveTo(0.2, -0.86, 0.12, -0.52, 0, -0.52);
  s.bezierCurveTo(-0.12, -0.52, -0.2, -0.86, -0.19, -1.0);
  s.bezierCurveTo(-0.2, -1.26, -0.3, -1.38, -0.46, -1.3);
  s.bezierCurveTo(-0.7, -1.22, -0.82, -0.85, -0.7, -0.42);
  s.bezierCurveTo(-0.66, -0.2, -0.64, -0.06, -0.7, 0.06);
  s.bezierCurveTo(-0.78, 0.18, -0.93, 0.28, -0.95, 0.5);
  s.closePath();

  const geometry = new THREE.ExtrudeGeometry(s, {
    depth: 0.92,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 6,
    curveSegments: 32,
    steps: 1
  });
  geometry.translate(0, 0, -0.46);
  geometry.computeVertexNormals();
  return geometry;
}

function Molar({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(molarGeometry, []);
  const [hovered, setHovered] = useState(false);

  const enamel = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fdfbf6',
        roughness: 0.34,
        metalness: 0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.5,
        sheen: 0.55,
        sheenColor: '#fff2e4',
        transmission: 0.05,
        thickness: 0.8,
        envMapIntensity: 0.55
      }),
    []
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!still) group.current.rotation.y += delta * 0.2;
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -state.pointer.x * 0.1, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.12, 0.05);
    const target = hovered ? 1.03 : 1;
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, target, 0.08));
  });

  return (
    <group
      ref={group}
      position={[0, 0.06, 0]}
      rotation={[0.06, -0.34, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh geometry={geometry} material={enamel} castShadow receiveShadow />
    </group>
  );
}

export default function Tooth3D({ height = 300 }: { height?: number }) {
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setStill(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return (
    <div style={{ height }} className="relative w-full">
      <Canvas
        dpr={[1, 2]}
        shadows
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0.05, 7.0], fov: 34 }}
        frameloop={still ? 'demand' : 'always'}
      >
        <ambientLight intensity={1.05} />
        <directionalLight position={[3.2, 4.6, 3.2]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3.4, 2, -2.2]} intensity={0.85} color="#e6efff" />
        <directionalLight position={[0, -1.2, 3.4]} intensity={0.5} color="#fff6ec" />
        <pointLight position={[0, -2.6, 2]} intensity={0.5} color="#eaf4ff" />
        <Molar still={still} />
        <ContactShadows position={[0, -1.45, 0]} opacity={0.3} scale={5} blur={2.6} far={2.8} color="#1f4f8a" />
      </Canvas>
    </div>
  );
}
