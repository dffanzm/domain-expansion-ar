"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { randomInRange } from "@/lib/utils";

interface ParticleSystemProps {
  count?: number;
  color?: string;
  secondaryColor?: string;
  size?: number;
  spread?: number;
  speed?: number;
  turbulence?: number;
  upward?: boolean;
  gravity?: number;
}

export function ParticleSystem({
  count = 2000,
  color = "#4c7eff",
  secondaryColor,
  size = 0.05,
  spread = 20,
  speed = 0.3,
  turbulence = 0.1,
  upward = false,
  gravity = 0,
}: ParticleSystemProps) {
  const meshRef = useRef<THREE.Points>(null);

  const { positions, velocities, colors, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const c1 = new THREE.Color(color);
    const c2 = secondaryColor ? new THREE.Color(secondaryColor) : c1;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = randomInRange(-spread, spread);
      positions[i3 + 1] = randomInRange(-spread, spread);
      positions[i3 + 2] = randomInRange(-spread, spread);

      velocities[i3] = randomInRange(-1, 1) * turbulence;
      velocities[i3 + 1] = (upward ? Math.random() : randomInRange(-1, 1)) * speed * 0.01;
      velocities[i3 + 2] = randomInRange(-1, 1) * turbulence;

      const t = Math.random();
      const c = c1.clone().lerp(c2, t);
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = randomInRange(size * 0.5, size * 2);
    }
    return { positions, velocities, colors, sizes };
  }, [count, color, secondaryColor, size, spread, speed, turbulence, upward]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions.slice(), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [positions, colors, sizes]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      arr[i3] += velocities[i3] + Math.sin(Date.now() * 0.001 + i) * turbulence * 0.1;
      arr[i3 + 1] += velocities[i3 + 1] - gravity * delta;
      arr[i3 + 2] += velocities[i3 + 2];

      // Wrap particles
      if (Math.abs(arr[i3]) > spread) arr[i3] = randomInRange(-spread, spread);
      if (arr[i3 + 1] > spread) arr[i3 + 1] = -spread;
      if (arr[i3 + 1] < -spread) arr[i3 + 1] = spread;
      if (Math.abs(arr[i3 + 2]) > spread) arr[i3 + 2] = randomInRange(-spread, spread);
    }

    pos.needsUpdate = true;
    meshRef.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        size={size}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
