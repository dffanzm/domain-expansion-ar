"use client";
import { useEffect, useRef, useCallback } from "react";
import { useDomainStore } from "@/store/domainStore";

interface UsePoseOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled?: boolean;
}

export function usePose({ videoRef, enabled = true }: UsePoseOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const isRunningRef = useRef(false);
  const fpsCounterRef = useRef({ frames: 0, lastTime: performance.now() });

  const { setActiveDomain, setFps, setServerImage, setCameraStatus } = useDomainStore.getState();

  const connectWebSocket = useCallback(() => {
    if (wsRef.current) return;

    console.log("[usePose] Connecting to Python Backend (ws://localhost:8000/ws)...");
    const ws = new WebSocket("ws://localhost:8000/ws");

    ws.onopen = () => {
      console.log("[usePose] ✅ Connected to Python Backend!");
      setCameraStatus("active");
    };

    ws.onmessage = (event) => {
      if (!isRunningRef.current) return;
      try {
        const data = JSON.parse(event.data);
        
        // 1. Update Background Image (rendered by Python)
        if (data.image) {
          setServerImage(data.image);
        }

        // 2. Update Domain Expansion State
        if (data.detected) {
          setActiveDomain(data.detected);
        }

        // 3. Track FPS (UI Render FPS + Receive FPS)
        const fps = fpsCounterRef.current;
        fps.frames++;
        const now = performance.now();
        if (now - fps.lastTime >= 1000) {
          setFps(Math.round((fps.frames * 1000) / (now - fps.lastTime)));
          fps.frames = 0;
          fps.lastTime = now;
        }
      } catch (err) {
        console.error("[usePose] WS Parse Error:", err);
      }
    };

    ws.onclose = () => {
      console.warn("[usePose] Disconnected from Python Backend. Reconnecting in 3s...");
      setCameraStatus("error");
      wsRef.current = null;
      if (isRunningRef.current) {
        setTimeout(connectWebSocket, 3000);
      }
    };

    ws.onerror = (err) => {
      console.error("[usePose] WebSocket Error:", err);
      setCameraStatus("error");
      ws.close();
    };

    wsRef.current = ws;
  }, [setActiveDomain, setFps, setServerImage, setCameraStatus]);

  useEffect(() => {
    if (!enabled) return;

    isRunningRef.current = true;
    connectWebSocket();

    return () => {
      isRunningRef.current = false;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [enabled, connectWebSocket]);
}
