import { FilesetResolver, PoseLandmarker, HandLandmarker } from "@mediapipe/tasks-vision";
import type { LandmarkPoint } from "@/types";

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm";
const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const HAND_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

let poseLandmarker: PoseLandmarker | null = null;
let handLandmarker: HandLandmarker | null = null;
let isInitializing = false;

// Monkey-patch console.error to prevent Next.js from throwing errors on harmless WASM logs
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  if (
    typeof args[0] === "string" &&
    args[0].includes("Created TensorFlow Lite XNNPACK delegate")
  ) {
    return;
  }
  originalConsoleError(...args);
};

async function initModels() {
  if (poseLandmarker && handLandmarker) return true;
  if (isInitializing) return false;
  isInitializing = true;

  try {
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    
    const createPose = async (delegate: "GPU" | "CPU") =>
      PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

    const createHand = async (delegate: "GPU" | "CPU") =>
      HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

    try {
      const [p, h] = await Promise.all([createPose("GPU"), createHand("GPU")]);
      poseLandmarker = p;
      handLandmarker = h;
    } catch (e) {
      console.warn("[Worker] GPU failed, falling back to CPU", e);
      const [p, h] = await Promise.all([createPose("CPU"), createHand("CPU")]);
      poseLandmarker = p;
      handLandmarker = h;
    }
    
    self.postMessage({ type: "INIT_SUCCESS" });
    return true;
  } catch (error) {
    self.postMessage({ type: "INIT_ERROR", error });
    return false;
  } finally {
    isInitializing = false;
  }
}

self.onmessage = async (e: MessageEvent) => {
  const { type } = e.data;

  if (type === "INIT") {
    await initModels();
  } 
  else if (type === "DETECT") {
    const { bitmap, timestamp } = e.data;
    
    if (!poseLandmarker || !handLandmarker) {
      bitmap.close();
      return;
    }

    try {
      const poseResult = poseLandmarker.detectForVideo(bitmap, timestamp);
      const handResult = handLandmarker.detectForVideo(bitmap, timestamp);

      // Extract only the needed landmarks to avoid transferring complex MediaPipe classes
      const poseLandmarks =
        poseResult.landmarks?.[0]?.map((lm) => ({
          x: lm.x,
          y: lm.y,
          z: lm.z,
          visibility: lm.visibility ?? 0,
        } as LandmarkPoint)) ?? null;

      let leftHandLandmarks: LandmarkPoint[] | null = null;
      let rightHandLandmarks: LandmarkPoint[] | null = null;

      handResult.landmarks?.forEach((landmarks, index) => {
        const handedness = handResult.handedness?.[index]?.[0]?.categoryName;
        const mapped = landmarks.map((lm) => ({
          x: lm.x,
          y: lm.y,
          z: lm.z,
        } as LandmarkPoint));
        
        // Flipped for mirror mode
        if (handedness === "Right") {
          leftHandLandmarks = mapped;
        } else {
          rightHandLandmarks = mapped;
        }
      });

      self.postMessage({
        type: "DETECT_RESULT",
        poseLandmarks,
        leftHandLandmarks,
        rightHandLandmarks,
        timestamp
      });
    } catch (err) {
      console.error("[Worker] Detect error:", err);
    } finally {
      bitmap.close(); // IMPORTANT: Free memory
    }
  }
};
