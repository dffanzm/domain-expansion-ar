"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface LightningProps {
  start?: [number, number, number];
  end?: [number, number, number];
  color?: string;
  segments?: number;
  jaggedness?: number;
  flickerSpeed?: number;
}

export function LightningEffect({
  start = [0, 10, 0],
  end = [0, -10, 0],
  color = "#ff4d4d",
  segments = 20,
  jaggedness = 2,
  flickerSpeed = 8,
}: LightningProps) {
  const timeRef = useRef(0);

  // Build points array
  const initialPoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      pts.push(
        new THREE.Vector3(
          THREE.MathUtils.lerp(start[0], end[0], t) + (Math.random() - 0.5) * jaggedness,
          THREE.MathUtils.lerp(start[1], end[1], t),
          THREE.MathUtils.lerp(start[2], end[2], t) + (Math.random() - 0.5) * jaggedness
        )
      );
    }
    return pts;
  }, [start, end, segments, jaggedness]);

  const lineObj = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(initialPoints);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Line(geo, mat);
  }, [initialPoints, color]);

  useFrame((_, delta) => {
    timeRef.current += delta * flickerSpeed;
    const pos = lineObj.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const i3 = i * 3;
      arr[i3] =
        THREE.MathUtils.lerp(start[0], end[0], t) +
        (Math.sin(timeRef.current + i * 2.3) + Math.cos(timeRef.current * 1.7 + i)) *
          jaggedness *
          0.5;
      arr[i3 + 2] =
        THREE.MathUtils.lerp(start[2], end[2], t) +
        Math.cos(timeRef.current + i * 1.7) * jaggedness * 0.5;
    }

    pos.needsUpdate = true;
    lineObj.visible = Math.sin(timeRef.current * 0.5) > -0.3;
  });

  return <primitive object={lineObj} />;
}

export function LightningField({
  count = 5,
  color = "#ff4d4d",
  spread = 20,
}: {
  count?: number;
  color?: string;
  spread?: number;
}) {
  const bolts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        start: [
          (Math.random() - 0.5) * spread,
          15,
          (Math.random() - 0.5) * spread,
        ] as [number, number, number],
        end: [
          (Math.random() - 0.5) * spread,
          -5,
          (Math.random() - 0.5) * spread,
        ] as [number, number, number],
      })),
    [count, spread]
  );

  return (
    <>
      {bolts.map((bolt) => (
        <LightningEffect
          key={bolt.id}
          start={bolt.start}
          end={bolt.end}
          color={color}
          flickerSpeed={5 + Math.random() * 10}
          jaggedness={1.5 + Math.random() * 2}
        />
      ))}
    </>
  );
}
