"use client";
import { useCallback } from "react";

export function useScreenshot() {
  const capture = useCallback(async () => {
    try {
      // Find the video element and canvas
      const video = document.querySelector("video") as HTMLVideoElement | null;
      const threeCanvas = document.querySelector("canvas") as HTMLCanvasElement | null;

      if (!video && !threeCanvas) {
        console.warn("[useScreenshot] No video or canvas found");
        return;
      }

      // Create a composite canvas
      const width = video?.videoWidth || threeCanvas?.width || 1280;
      const height = video?.videoHeight || threeCanvas?.height || 720;

      const compositeCanvas = document.createElement("canvas");
      compositeCanvas.width = width;
      compositeCanvas.height = height;
      const ctx = compositeCanvas.getContext("2d");

      if (!ctx) return;

      // Draw video frame (mirrored)
      if (video && video.readyState >= 2) {
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(video, -width, 0, width, height);
        ctx.restore();
      }

      // Draw Three.js canvas on top
      if (threeCanvas) {
        ctx.drawImage(threeCanvas, 0, 0, width, height);
      }

      // Add watermark
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = "bold 16px system-ui";
      ctx.textAlign = "right";
      ctx.fillText("DOMAIN EXPANSION AR", width - 16, height - 16);

      // Download
      const link = document.createElement("a");
      link.download = `domain-expansion-${Date.now()}.png`;
      link.href = compositeCanvas.toDataURL("image/png", 0.95);
      link.click();
    } catch (error) {
      console.error("[useScreenshot] Capture failed:", error);
    }
  }, []);

  return { capture };
}
