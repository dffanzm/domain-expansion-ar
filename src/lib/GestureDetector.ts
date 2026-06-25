import type { LandmarkPoint, PoseData, DomainGesture, GestureState } from "@/types";
import { distance2D } from "@/lib/utils";

const GESTURE_COOLDOWN_MS = 2000;
const HISTORY_SIZE = 10;
const STILLNESS_THRESHOLD = 0.02;
const STILLNESS_DURATION_MS = 400;

interface HistoryEntry {
  timestamp: number;
  leftWrist: LandmarkPoint | null;
  rightWrist: LandmarkPoint | null;
}

export class GestureDetector {
  private history: HistoryEntry[] = [];
  private lastGestureTime = 0;
  private stillnessStart: number | null = null;
  private currentGesture: DomainGesture | null = null;

  update(poseData: PoseData): GestureState {
    const now = poseData.timestamp;
    const { poseLandmarks, leftHandLandmarks, rightHandLandmarks } = poseData;

    // Get wrist positions
    const leftWrist = this.getWrist("left", poseLandmarks, leftHandLandmarks);
    const rightWrist = this.getWrist("right", poseLandmarks, rightHandLandmarks);

    // Record history
    this.history.push({ timestamp: now, leftWrist, rightWrist });
    if (this.history.length > HISTORY_SIZE) {
      this.history.shift();
    }

    // Skip if on cooldown
    if (now - this.lastGestureTime < GESTURE_COOLDOWN_MS) {
      return {
        detected: this.currentGesture,
        confidence: this.currentGesture ? 1 : 0,
        lastDetected: this.lastGestureTime,
      };
    }

    if (!leftWrist || !rightWrist || !poseLandmarks) {
      return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
    }

    const horizontalDist = Math.abs(rightWrist.x - leftWrist.x);
    const isCurrentlyStill = this.isStill(now);

    // Count fingers on both hands! (Python Repo approach)
    const leftFingers = this.countFingers(leftHandLandmarks);
    const rightFingers = this.countFingers(rightHandLandmarks);

    // --- Gesture 1: Infinite Void (Gojo) ---
    // Hand sign: Scissors (2 fingers up) on at least one hand
    if (leftFingers === 2 || rightFingers === 2) {
      if (isCurrentlyStill) return this.trigger("infinite_void", now, 0.9);
      return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
    }

    // --- Gesture 2: Malevolent Shrine (Sukuna) ---
    // Hand sign: Hands brought together (clapped) + Fists (0 fingers up)
    if (
      horizontalDist < 0.15 &&
      leftFingers === 0 &&
      rightFingers === 0
    ) {
      if (isCurrentlyStill) return this.trigger("malevolent_shrine", now, 0.95);
      return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
    }

    // --- Gesture 3: Unlimited Blade Works (Shirou) ---
    // Hand sign: Pointing (1 finger up) on at least one hand
    if (leftFingers === 1 || rightFingers === 1) {
      if (isCurrentlyStill) return this.trigger("unlimited_blade_works", now, 0.88);
      return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
    }

    // --- Gesture 4: Shadow Garden (Cid) ---
    // Hand sign: Both hands wide open (4 or 5 fingers up) "I AM ATOMIC"
    if (leftFingers >= 4 && rightFingers >= 4 && horizontalDist > 0.3) {
      if (isCurrentlyStill) return this.trigger("shadow_garden", now, 0.85);
      return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
    }

    this.stillnessStart = null;
    this.currentGesture = null;
    return { detected: null, confidence: 0, lastDetected: this.lastGestureTime };
  }

  // Uses MediaPipe 21 hand landmarks to count open fingers (similar to Python checkpoint5)
  private countFingers(handLandmarks: LandmarkPoint[] | null): number {
    if (!handLandmarks || handLandmarks.length < 21) return -1; // -1 means hand not fully detected
    
    let count = 0;
    
    // Index finger (TIP = 8, PIP = 6)
    if (handLandmarks[8].y < handLandmarks[6].y) count++;
    // Middle finger (TIP = 12, PIP = 10)
    if (handLandmarks[12].y < handLandmarks[10].y) count++;
    // Ring finger (TIP = 16, PIP = 14)
    if (handLandmarks[16].y < handLandmarks[14].y) count++;
    // Pinky finger (TIP = 20, PIP = 18)
    if (handLandmarks[20].y < handLandmarks[18].y) count++;
    
    // Thumb (TIP = 4, MCP = 2) - Check horizontal distance since thumb moves sideways
    const isLeftHand = handLandmarks[4].x > handLandmarks[17].x; // Simple check for handedness based on pinky (17) vs thumb (4)
    if (isLeftHand) {
      if (handLandmarks[4].x > handLandmarks[3].x) count++;
    } else {
      if (handLandmarks[4].x < handLandmarks[3].x) count++;
    }

    return count;
  }

  private trigger(gesture: DomainGesture, now: number, confidence: number): GestureState {
    this.lastGestureTime = now;
    this.currentGesture = gesture;
    this.stillnessStart = null;
    return { detected: gesture, confidence, lastDetected: now };
  }

  private getWrist(
    side: "left" | "right",
    poseLandmarks: LandmarkPoint[] | null,
    handLandmarks: LandmarkPoint[] | null
  ): LandmarkPoint | null {
    if (handLandmarks && handLandmarks.length > 0) {
      return handLandmarks[0];
    }
    if (poseLandmarks) {
      return poseLandmarks[side === "left" ? 15 : 16] ?? null;
    }
    return null;
  }

  private isStill(now: number): boolean {
    if (this.history.length < 5) return false;

    const recentEntries = this.history.slice(-5);
    let maxMovement = 0;

    for (let i = 1; i < recentEntries.length; i++) {
      const prev = recentEntries[i - 1];
      const curr = recentEntries[i];

      if (!prev.leftWrist || !curr.leftWrist || !prev.rightWrist || !curr.rightWrist) {
        return false;
      }

      const leftMove = distance2D(curr.leftWrist.x, curr.leftWrist.y, prev.leftWrist.x, prev.leftWrist.y);
      const rightMove = distance2D(curr.rightWrist.x, curr.rightWrist.y, prev.rightWrist.x, prev.rightWrist.y);
      maxMovement = Math.max(maxMovement, leftMove, rightMove);
    }

    if (maxMovement < STILLNESS_THRESHOLD) {
      if (this.stillnessStart === null) {
        this.stillnessStart = now;
      }
      return now - this.stillnessStart >= STILLNESS_DURATION_MS;
    } else {
      this.stillnessStart = null;
      return false;
    }
  }

  reset(): void {
    this.history = [];
    this.lastGestureTime = 0;
    this.stillnessStart = null;
    this.currentGesture = null;
  }
}
