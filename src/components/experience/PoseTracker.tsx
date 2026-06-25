"use client";
import { useRef, useCallback, useEffect } from "react";
import { useDomainStore } from "@/store/domainStore";

interface PoseTrackerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  showSkeleton?: boolean;
}

const POSE_CONNECTIONS = [
  [11, 12], // shoulders
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  [11, 23], [12, 24], // torso sides
  [23, 24], // hips
];

export function PoseTracker({ videoRef, showSkeleton = true }: PoseTrackerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  const drawSkeleton = useCallback(() => {
    if (!canvasRef.current || !showSkeleton) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const video = videoRef.current;
    if (video && video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    } else {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const poseData = useDomainStore.getState().poseData;
    const lm = poseData?.poseLandmarks;

    if (lm && lm.length > 0) {
      const w = canvas.width;
      const h = canvas.height;
      const mx = (x: number) => (1 - x) * w;
      const my = (y: number) => y * h;

      // Draw connections
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      POSE_CONNECTIONS.forEach(([a, b]) => {
        const la = lm[a];
        const lb = lm[b];
        if (!la || !lb) return;
        if ((la.visibility ?? 0) < 0.3 || (lb.visibility ?? 0) < 0.3) return;
        ctx.beginPath();
        ctx.moveTo(mx(la.x), my(la.y));
        ctx.lineTo(mx(lb.x), my(lb.y));
        ctx.stroke();
      });

      // Draw key joints
      lm.forEach((point, i) => {
        if (i < 11 || !point) return;
        if ((point.visibility ?? 0) < 0.3) return;
        ctx.beginPath();
        ctx.arc(mx(point.x), my(point.y), 4, 0, Math.PI * 2);
        ctx.fillStyle = i === 15 || i === 16 ? "rgba(255,200,0,0.8)" : "rgba(255,255,255,0.5)";
        ctx.fill();
      });

      // Draw hand landmarks
      const drawHand = (
        landmarks: NonNullable<typeof poseData>["leftHandLandmarks"],
        color: string
      ) => {
        if (!landmarks) return;
        landmarks.forEach((point) => {
          ctx.beginPath();
          ctx.arc(mx(point.x), my(point.y), 3, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
      };

      drawHand(poseData?.leftHandLandmarks ?? null, "rgba(0,200,255,0.7)");
      drawHand(poseData?.rightHandLandmarks ?? null, "rgba(0,255,150,0.7)");
    }

    rafRef.current = requestAnimationFrame(drawSkeleton);
  }, [showSkeleton, videoRef]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(drawSkeleton);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawSkeleton]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 5 }}
    />
  );
}
