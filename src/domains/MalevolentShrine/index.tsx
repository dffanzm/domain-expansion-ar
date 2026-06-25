"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ParticleSystem } from "@/effects/ParticleSystem";
import { LightningField } from "@/effects/LightningEffect";

function ShrineGate({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Top beam */}
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[6, 0.4, 0.4]} />
        <meshStandardMaterial color="#5b0000" emissive="#a30000" emissiveIntensity={0.5} roughness={0.8} />
      </mesh>
      {/* Second beam */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[5.5, 0.25, 0.4]} />
        <meshStandardMaterial color="#5b0000" emissive="#a30000" emissiveIntensity={0.3} roughness={0.8} />
      </mesh>
      {/* Left pillar */}
      <mesh position={[-2.5, 1.5, 0]}>
        <boxGeometry args={[0.35, 3, 0.35]} />
        <meshStandardMaterial color="#3d0000" roughness={0.9} />
      </mesh>
      {/* Right pillar */}
      <mesh position={[2.5, 1.5, 0]}>
        <boxGeometry args={[0.35, 3, 0.35]} />
        <meshStandardMaterial color="#3d0000" roughness={0.9} />
      </mesh>
    </group>
  );
}

function EmberParticles() {
  const meshRef = useRef<THREE.Points>(null);
  const count = 800;

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 30;
      positions[i3 + 1] = Math.random() * 20 - 5;
      positions[i3 + 2] = (Math.random() - 0.5) * 30;
      velocities[i3] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 1] = Math.random() * 0.04 + 0.01;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    return { positions, velocities };
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions.slice(), 3));
    return geo;
  }, [positions]);

  useFrame(() => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      arr[i3] += velocities[i3];
      arr[i3 + 1] += velocities[i3 + 1];
      arr[i3 + 2] += velocities[i3 + 2];
      if (arr[i3 + 1] > 15) {
        arr[i3 + 1] = -5;
        arr[i3] = (Math.random() - 0.5) * 30;
        arr[i3 + 2] = (Math.random() - 0.5) * 30;
      }
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        color="#ff6600"
        size={0.06}
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function GroundFog() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.4 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
      <planeGeometry args={[60, 60, 1, 1]} />
      <meshBasicMaterial color="#5b0000" transparent opacity={0.4} depthWrite={false} />
    </mesh>
  );
}

export default function MalevolentShrine() {
  return (
    <group>
      <color attach="background" args={["#250000"]} />
      <fog attach="fog" args={["#250000", 15, 50]} />

      <ambientLight intensity={0.15} color="#ff2200" />
      <pointLight position={[0, 8, 0]} intensity={3} color="#ff4d4d" distance={40} />
      <pointLight position={[-5, 3, -5]} intensity={1.5} color="#a30000" distance={20} />
      <pointLight position={[5, 1, 5]} intensity={1.5} color="#ff6600" distance={20} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#250000" roughness={1} />
      </mesh>

      {/* Shrine gates at varying depths */}
      <ShrineGate position={[0, -3, -8]} />
      <ShrineGate position={[0, -3, -16]} />
      <ShrineGate position={[0, -3, -24]} />
      <ShrineGate position={[-8, -3, -4]} />
      <ShrineGate position={[8, -3, -4]} />

      {/* Lightning */}
      <LightningField count={8} color="#ff2200" spread={25} />

      {/* Embers */}
      <EmberParticles />

      {/* Ash/dust particles */}
      <ParticleSystem
        count={600}
        color="#ff4d4d"
        secondaryColor="#a30000"
        size={0.04}
        spread={20}
        speed={0.15}
        turbulence={0.08}
        upward={true}
      />

      <GroundFog />
    </group>
  );
}
