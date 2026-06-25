"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { ParticleSystem } from "@/effects/ParticleSystem";
import { AuraEffect } from "@/effects/AuraEffect";

// Nebula cloud shader
const nebulaVertexShader = `
  varying vec3 vPosition;
  varying vec2 vUv;
  void main() {
    vPosition = position;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const nebulaFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  varying vec3 vPosition;
  varying vec2 vUv;

  float noise(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float smoothNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(noise(i), noise(i+vec3(1,0,0)), f.x),
          mix(noise(i+vec3(0,1,0)), noise(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(noise(i+vec3(0,0,1)), noise(i+vec3(1,0,1)), f.x),
          mix(noise(i+vec3(0,1,1)), noise(i+vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 p = vPosition * 0.15 + vec3(uTime * 0.05, 0.0, 0.0);
    float n = smoothNoise(p) * 0.5 + smoothNoise(p * 2.0) * 0.25 + smoothNoise(p * 4.0) * 0.125;
    float alpha = smoothstep(0.3, 0.7, n) * 0.4;
    vec3 col = mix(uColor1, uColor2, n);
    gl_FragColor = vec4(col, alpha);
  }
`;

function NebulaMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color("#152d73") },
    uColor2: { value: new THREE.Color("#4c7eff") },
  }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh ref={meshRef} scale={[60, 60, 60]}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        vertexShader={nebulaVertexShader}
        fragmentShader={nebulaFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.BackSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function FloatingFragment({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const speed = useMemo(() => Math.random() * 0.5 + 0.2, []);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.position.y = position[1] + Math.sin(t * speed + phase) * 0.5;
    meshRef.current.rotation.x = t * 0.3;
    meshRef.current.rotation.z = t * 0.2;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <octahedronGeometry args={[Math.random() * 0.15 + 0.05, 0]} />
      <meshBasicMaterial
        color={Math.random() > 0.5 ? "#4c7eff" : "#9ac5ff"}
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export default function InfiniteVoid() {
  const fragments = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        position: [
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 20,
        ] as [number, number, number],
      })),
    []
  );

  return (
    <group>
      {/* Background */}
      <color attach="background" args={["#0b1026"]} />
      <fog attach="fog" args={["#0b1026", 30, 80]} />
      <ambientLight intensity={0.1} color="#4c7eff" />
      <pointLight position={[0, 10, 0]} intensity={2} color="#4c7eff" distance={50} />
      <pointLight position={[10, -5, -10]} intensity={1} color="#9ac5ff" distance={30} />

      {/* Stars */}
      <Stars radius={80} depth={60} count={5000} factor={4} saturation={0.5} fade speed={1.5} />

      {/* Nebula */}
      <NebulaMesh />

      {/* Particles */}
      <ParticleSystem
        count={1500}
        color="#4c7eff"
        secondaryColor="#9ac5ff"
        size={0.04}
        spread={25}
        speed={0.2}
        turbulence={0.05}
      />
      <ParticleSystem
        count={500}
        color="#ffffff"
        size={0.02}
        spread={15}
        speed={0.1}
        turbulence={0.02}
      />

      {/* Floating light fragments */}
      {fragments.map((f) => (
        <FloatingFragment key={f.id} position={f.position} />
      ))}

      {/* Center aura */}
      <AuraEffect
        color="#4c7eff"
        secondaryColor="#9ac5ff"
        radius={2}
        rings={4}
        speed={0.5}
      />

      {/* Galaxy disk */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <ringGeometry args={[5, 20, 64]} />
        <meshBasicMaterial
          color="#152d73"
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
