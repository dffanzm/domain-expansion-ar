"use client";
import { useEffect, useRef, useCallback } from "react";
import { useDomainStore } from "@/store/domainStore";

interface CameraFeedProps {
  className?: string;
  onVideoReady?: (video: HTMLVideoElement) => void;
}

export function CameraFeed({ className, onVideoReady }: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { setCameraStatus } = useDomainStore();

  const startCamera = useCallback(async () => {
    setCameraStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
          frameRate: { ideal: 60 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraStatus("active");
          onVideoReady?.(videoRef.current!);
        };
      }
    } catch (err) {
      console.error("[CameraFeed] Camera access failed:", err);
      setCameraStatus("error");
    }
  }, [setCameraStatus, onVideoReady]);

  useEffect(() => {
    startCamera();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      setCameraStatus("idle");
    };
  }, [startCamera, setCameraStatus]);

  return (
    <video
      ref={videoRef}
      className={className}
      playsInline
      muted
      autoPlay
      style={{ transform: "scaleX(-1)" }}
    />
  );
}

export { type CameraFeedProps };
export const cameraVideoRef = { current: null as HTMLVideoElement | null };
