"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ParticleSystem } from "@/effects/ParticleSystem";

function Sword({
  position,
  rotation,
  scale,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const fallSpeed = useMemo(() => Math.random() * 0.5 + 0.1, []);
  const startY = useMemo(() => position[1], [position]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.y -= fallSpeed * delta;
    if (groupRef.current.position.y < -8) {
      groupRef.current.position.y = startY + Math.random() * 10;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Blade */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.08, 2.5, 0.02]} />
        <meshStandardMaterial
          color="#c0a060"
          emissive="#ff8c00"
          emissiveIntensity={0.3}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      {/* Guard */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[0.5, 0.1, 0.08]} />
        <meshStandardMaterial color="#8b6914" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Handle */}
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[0.08, 0.9, 0.08]} />
        <meshStandardMaterial color="#5c3d11" roughness={0.9} />
      </mesh>
    </group>
  );
}

function SwordsField() {
  const swords = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        position: [
          (Math.random() - 0.5) * 30,
          Math.random() * 15 - 2,
          (Math.random() - 0.5) * 30,
        ] as [number, number, number],
        rotation: [
          Math.random() * 0.3,
          Math.random() * Math.PI * 2,
          Math.PI + Math.random() * 0.3,
        ] as [number, number, number],
        scale: 0.5 + Math.random() * 1.5,
      })),
    []
  );

  return (
    <>
      {swords.map((s) => (
        <Sword key={s.id} position={s.position} rotation={s.rotation} scale={s.scale} />
      ))}
    </>
  );
}

function BurningHorizon() {
  const meshRef = useRef<THREE.Mesh>(null);
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
      <planeGeometry args={[100, 100, 1, 1]} />
      <meshStandardMaterial color="#2c1b10" roughness={1} />
    </mesh>
  );
}

export default function UnlimitedBladeWorks() {
  return (
    <group>
      <color attach="background" args={["#2c1b10"]} />
      <fog attach="fog" args={["#2c1b10", 20, 60]} />

      <ambientLight intensity={0.2} color="#ff8c00" />
      <directionalLight position={[0, 20, 0]} intensity={2} color="#ffb347" castShadow />
      <pointLight position={[0, 5, 0]} intensity={3} color="#d9822b" distance={40} />
      <pointLight position={[-10, 2, -10]} intensity={1} color="#ff6600" distance={25} />
      <pointLight position={[10, 2, 10]} intensity={1} color="#ff4500" distance={25} />

      {/* Sky sphere */}
      <mesh scale={[80, 80, 80]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#3d1a00" side={THREE.BackSide} />
      </mesh>

      {/* Falling swords */}
      <SwordsField />

      {/* Ground with swords stuck in it */}
      <BurningHorizon />

      {/* Fire particles */}
      <ParticleSystem
        count={800}
        color="#ff6600"
        secondaryColor="#ffb347"
        size={0.06}
        spread={20}
        speed={0.4}
        turbulence={0.1}
        upward={true}
        gravity={-0.05}
      />

      {/* Ash particles */}
      <ParticleSystem
        count={400}
        color="#888888"
        secondaryColor="#555555"
        size={0.03}
        spread={25}
        speed={0.1}
        turbulence={0.15}
        upward={false}
      />

      {/* Heat shimmer plane */}
      <mesh position={[0, 1, -5]} rotation={[0, 0, 0]}>
        <planeGeometry args={[40, 20]} />
        <meshBasicMaterial color="#ff4500" transparent opacity={0.03} />
      </mesh>
    </group>
  );
}
