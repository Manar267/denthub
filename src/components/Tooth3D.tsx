'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function buildToothGeometry() {
  // Lathe profile from the root tip up to the crown: a single-rooted tooth silhouette.
  const profile: [number, number][] = [
    [0.03, -1.24],
    [0.17, -1.19],
    [0.26, -1.0],
    [0.31, -0.78],
    [0.335, -0.55],
    [0.35, -0.34],
    [0.42, -0.16],
    [0.54, 0.04],
    [0.64, 0.3],
    [0.675, 0.56],
    [0.65, 0.79],
    [0.55, 0.95],
    [0.35, 1.04],
    [0.15, 1.07],
    [0.0, 1.08]
  ];

  const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
  const geometry = new THREE.LatheGeometry(points, 64);
  geometry.computeVertexNormals();
  return geometry;
}

function Tooth({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(buildToothGeometry, []);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!still) group.current.rotation.y += delta * 0.28;
    const px = state.pointer.x;
    const py = state.pointer.y;
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -px * 0.12, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, py * 0.16, 0.05);
    const target = hovered ? 1.04 : 1;
    const s = THREE.MathUtils.lerp(group.current.scale.x, target, 0.08);
    group.current.scale.setScalar(s);
  });

  return (
    <group
      ref={group}
      position={[0, 0.2, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#fbfcfe"
          roughness={0.34}
          metalness={0}
          clearcoat={0.35}
          clearcoatRoughness={0.5}
          sheen={0.6}
          sheenColor="#dce9f8"
          envMapIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

export default function Tooth3D({ height = 340 }: { height?: number }) {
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
        camera={{ position: [0, 0.12, 4.55], fov: 32 }}
        frameloop={still ? 'demand' : 'always'}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[3.5, 4.5, 3]} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3.5, 1.8, -2]} intensity={0.9} color="#e4efff" />
        <directionalLight position={[0, -1.5, 3.5]} intensity={0.55} color="#ffffff" />
        <pointLight position={[0, -2.6, 2.2]} intensity={0.6} color="#eaf4ff" />
        <Tooth still={still} />
        <ContactShadows position={[0, -1.32, 0]} opacity={0.3} scale={5} blur={2.4} far={2.6} color="#1f4f8a" />
      </Canvas>
    </div>
  );
}
