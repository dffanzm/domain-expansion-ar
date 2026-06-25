import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { DomainStore, DomainId, GestureState, PoseData, CameraStatus } from "@/types";

export const useDomainStore = create<DomainStore>()(
  subscribeWithSelector((set) => ({
    activeDomain: null,
    previousDomain: null,
    isTransitioning: false,
    transitionProgress: 0,
    gestureState: {
      detected: null,
      confidence: 0,
      lastDetected: 0,
    },
    poseData: null,
    cameraStatus: "idle",
    serverImage: null,
    fps: 0,
    isMuted: false,
    volume: 0.7,

    setActiveDomain: (domain: DomainId | null) =>
      set((state) => ({
        previousDomain: state.activeDomain,
        activeDomain: domain,
        isTransitioning: true,
        transitionProgress: 0,
      })),

    setGestureState: (gestureState: GestureState) => set({ gestureState }),

    setPoseData: (poseData: PoseData | null) => set({ poseData }),

    setCameraStatus: (cameraStatus: CameraStatus) => set({ cameraStatus }),

    setServerImage: (serverImage: string | null) => set({ serverImage }),

    setFps: (fps: number) => set({ fps }),

    setMuted: (isMuted: boolean) => set({ isMuted }),

    setVolume: (volume: number) => set({ volume }),
  }))
);
