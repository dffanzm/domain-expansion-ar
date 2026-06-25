// Shared TypeScript types for Domain Expansion AR

export type DomainGesture =
  | "infinite_void"
  | "malevolent_shrine"
  | "unlimited_blade_works"
  | "shadow_garden";

export type DomainId = DomainGesture;

export interface DomainConfig {
  id: DomainId;
  name: string;
  subtitle?: string;
  description: string;
  gesture: string;
  gestureDescription: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
  };
  previewImage?: string;
}

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseData {
  poseLandmarks: LandmarkPoint[] | null;
  leftHandLandmarks: LandmarkPoint[] | null;
  rightHandLandmarks: LandmarkPoint[] | null;
  timestamp: number;
}

export interface GestureState {
  detected: DomainGesture | null;
  confidence: number;
  lastDetected: number;
}

export type CameraStatus = "idle" | "requesting" | "active" | "error";

export interface DomainStore {
  activeDomain: DomainId | null;
  previousDomain: DomainId | null;
  isTransitioning: boolean;
  transitionProgress: number;
  gestureState: GestureState;
  poseData: PoseData | null;
  cameraStatus: CameraStatus;
  serverImage: string | null;
  fps: number;
  isMuted: boolean;
  volume: number;
  setActiveDomain: (domain: DomainId | null) => void;
  setGestureState: (state: GestureState) => void;
  setPoseData: (data: PoseData | null) => void;
  setCameraStatus: (status: CameraStatus) => void;
  setServerImage: (img: string | null) => void;
  setFps: (fps: number) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
}

export const DOMAINS: DomainConfig[] = [
  {
    id: "infinite_void",
    name: "Infinite Void",

    description: "A boundless cosmic expanse where stars are born and die in silence. The universe itself becomes your domain.",
    gesture: "Raise both hands wide apart",
    gestureDescription: "Extend both arms outward with hands raised above shoulder level",
    colors: {
      primary: "#4c7eff",
      secondary: "#152d73",
      accent: "#9ac5ff",
      bg: "#0b1026",
    },
  },
  {
    id: "malevolent_shrine",
    name: "Malevolent Shrine",

    description: "An ancient shrine of cursed power. Red lightning tears the sky as ash rains from above.",
    gesture: "Clap hands together",
    gestureDescription: "Bring both hands together rapidly toward the center",
    colors: {
      primary: "#ff4d4d",
      secondary: "#5b0000",
      accent: "#ff8080",
      bg: "#250000",
    },
  },
  {
    id: "unlimited_blade_works",
    name: "Unlimited Blade Works",

    description: "A reality forged from iron and steel. Every sword ever imagined stands pierced into the infinite horizon.",
    gesture: "Cross your arms",
    gestureDescription: "Cross both forearms in front of your chest",
    colors: {
      primary: "#d9822b",
      secondary: "#8b4513",
      accent: "#ffb347",
      bg: "#2c1b10",
    },
  },
  {
    id: "shadow_garden",
    name: "Shadow Garden",

    description: "The void between worlds. Shadows take form and dance as purple mist consumes all light.",
    gesture: "Lower both hands down",
    gestureDescription: "Lower both arms below hip level and hold still",
    colors: {
      primary: "#512da8",
      secondary: "#21103d",
      accent: "#b388ff",
      bg: "#0a0614",
    },
  },
];
