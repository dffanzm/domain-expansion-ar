"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AuraEffectProps {
  color?: string;
  secondaryColor?: string;
  radius?: number;
  rings?: number;
  speed?: number;
}

export function AuraEffect({
  color = "#4c7eff",
  secondaryColor = "#9ac5ff",
  radius = 1.2,
  rings = 3,
  speed = 1,
}: AuraEffectProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * speed;
    groupRef.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const scale = 1 + Math.sin(t + i * (Math.PI * 2) / rings) * 0.15;
      mesh.scale.setScalar(scale);
      mesh.rotation.z = t * 0.5 + i;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.3 + Math.sin(t * 2 + i) * 0.2;
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, -0.1]}>
      {Array.from({ length: rings }, (_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, (i * Math.PI * 2) / rings]}>
          <torusGeometry args={[radius + i * 0.4, 0.02, 16, 100]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? color : secondaryColor}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
