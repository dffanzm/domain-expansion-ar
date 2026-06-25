"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ParticleSystem } from "@/effects/ParticleSystem";
import { AuraEffect } from "@/effects/AuraEffect";

function ShadowTendril({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => index * 0.7 + Math.random(), [index]);
  const baseX = useMemo(() => (Math.random() - 0.5) * 16, []);
  const baseZ = useMemo(() => (Math.random() - 0.5) * 16, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.position.x = baseX + Math.sin(t * 0.3 + phase) * 1.5;
    meshRef.current.position.y = -3 + Math.sin(t * 0.5 + phase * 2) * 3 + 3;
    meshRef.current.scale.y = 1 + Math.sin(t * 0.7 + phase) * 0.3;
    meshRef.current.rotation.z = Math.sin(t * 0.4 + phase) * 0.2;
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.4 + Math.sin(t + phase) * 0.2;
  });

  return (
    <mesh ref={meshRef} position={[baseX, 0, baseZ]}>
      <capsuleGeometry args={[0.15 + Math.random() * 0.2, 3 + Math.random() * 4, 8, 8]} />
      <meshBasicMaterial
        color="#512da8"
        transparent
        opacity={0.5}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function DarknessWave() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.scale.setScalar(1 + Math.sin(t * 0.5) * 0.05);
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.15 + Math.sin(t * 0.7) * 0.05;
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <ringGeometry args={[0, 15, 64]} />
      <meshBasicMaterial
        color="#21103d"
        transparent
        opacity={0.2}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function ShadowGarden() {
  const tendrils = useMemo(
    () => Array.from({ length: 18 }, (_, i) => i),
    []
  );

  return (
    <group>
      <color attach="background" args={["#0a0614"]} />
      <fog attach="fog" args={["#0a0614", 10, 40]} />

      <ambientLight intensity={0.05} color="#512da8" />
      <pointLight position={[0, 5, 0]} intensity={2} color="#512da8" distance={30} />
      <pointLight position={[-5, -2, -5]} intensity={1} color="#b388ff" distance={15} />
      <pointLight position={[5, -2, 5]} intensity={1} color="#21103d" distance={15} />

      {/* Sky sphere */}
      <mesh scale={[70, 70, 70]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#0a0614" side={THREE.BackSide} />
      </mesh>

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#0a0614" roughness={1} />
      </mesh>

      {/* Shadow tendrils */}
      {tendrils.map((i) => (
        <ShadowTendril key={i} index={i} />
      ))}

      {/* Darkness waves */}
      <DarknessWave />

      {/* Purple mist particles */}
      <ParticleSystem
        count={1200}
        color="#512da8"
        secondaryColor="#b388ff"
        size={0.08}
        spread={18}
        speed={0.15}
        turbulence={0.06}
        upward={false}
      />

      {/* Deeper shadow particles */}
      <ParticleSystem
        count={600}
        color="#21103d"
        secondaryColor="#512da8"
        size={0.12}
        spread={20}
        speed={0.08}
        turbulence={0.04}
      />

      {/* Center aura */}
      <AuraEffect
        color="#512da8"
        secondaryColor="#b388ff"
        radius={1.8}
        rings={5}
        speed={0.3}
      />
    </group>
  );
}
