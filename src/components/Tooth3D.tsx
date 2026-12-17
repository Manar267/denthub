'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * A molar built from primitives: a rounded crown with four cusps and a shallow
 * occlusal groove, a defined neck, and two tapered roots. No model file, no textures.
 */
function Molar({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!still) group.current.rotation.y += delta * 0.22;
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -state.pointer.x * 0.1, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.12, 0.05);
    const target = hovered ? 1.03 : 1;
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, target, 0.08));
  });

  const enamel = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fdfcf7',
        roughness: 0.38,
        metalness: 0,
        clearcoat: 0.28,
        clearcoatRoughness: 0.55,
        sheen: 0.5,
        sheenColor: '#fff3e6',
        transmission: 0.04,
        thickness: 0.6,
        envMapIntensity: 0.5
      }),
    []
  );

  const cusps: [number, number, number, number][] = [
    [0.44, 0.86, 0.38, 0.3],
    [-0.44, 0.86, 0.38, 0.3],
    [0.44, 0.86, -0.38, 0.3],
    [-0.44, 0.86, -0.38, 0.3]
  ];

  return (
    <group
      ref={group}
      position={[0, 0.12, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* crown */}
      <RoundedBox args={[1.42, 0.82, 1.24]} radius={0.26} smoothness={6} position={[0, 0.5, 0]} castShadow receiveShadow>
        <primitive object={enamel} attach="material" />
      </RoundedBox>

      {/* cusps on the occlusal surface */}
      {cusps.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 28, 28]} />
          <primitive object={enamel} attach="material" />
        </mesh>
      ))}

      {/* occlusal groove: two shallow ridges between the cusps */}
      <mesh position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.06, 0.5, 6, 12]} />
        <meshPhysicalMaterial color="#eef3fb" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.42, 6, 12]} />
        <meshPhysicalMaterial color="#eef3fb" roughness={0.6} />
      </mesh>

      {/* neck */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.5, 0.3, 40]} />
        <primitive object={enamel} attach="material" />
      </mesh>

      {/* two tapered roots */}
      <mesh position={[0.28, -0.62, 0.05]} rotation={[0, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.3, 0.1, 1.1, 32]} />
        <primitive object={enamel} attach="material" />
      </mesh>
      <mesh position={[-0.28, -0.62, -0.05]} rotation={[0, 0, -0.12]} castShadow>
        <cylinderGeometry args={[0.3, 0.1, 1.1, 32]} />
        <primitive object={enamel} attach="material" />
      </mesh>

      {/* rounded root tips */}
      <mesh position={[0.34, -1.16, 0.05]} castShadow>
        <sphereGeometry args={[0.11, 20, 20]} />
        <primitive object={enamel} attach="material" />
      </mesh>
      <mesh position={[-0.34, -1.16, -0.05]} castShadow>
        <sphereGeometry args={[0.11, 20, 20]} />
        <primitive object={enamel} attach="material" />
      </mesh>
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
        camera={{ position: [0, 0.35, 4.6], fov: 34 }}
        frameloop={still ? 'demand' : 'always'}
      >
        <ambientLight intensity={1.05} />
        <directionalLight position={[3.2, 4.6, 3.2]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3.4, 2, -2.2]} intensity={0.85} color="#e6efff" />
        <directionalLight position={[0, -1.2, 3.4]} intensity={0.5} color="#fff6ec" />
        <pointLight position={[0, -2.6, 2]} intensity={0.5} color="#eaf4ff" />
        <Molar still={still} />
        <ContactShadows position={[0, -1.32, 0]} opacity={0.32} scale={5.4} blur={2.4} far={2.6} color="#1f4f8a" />
      </Canvas>
    </div>
  );
}
