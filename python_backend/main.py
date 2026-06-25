import cv2
import mediapipe as mp
import asyncio
import base64
import json
import time
import math
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mp_pose = mp.solutions.pose
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

pose = mp_pose.Pose(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=2,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

def distance_2d(p1, p2):
    return math.hypot(p1.x - p2.x, p1.y - p2.y)

def count_fingers(hand_landmarks):
    if not hand_landmarks: return -1
    count = 0
    # Index 8 < 6
    if hand_landmarks.landmark[8].y < hand_landmarks.landmark[6].y: count += 1
    # Middle 12 < 10
    if hand_landmarks.landmark[12].y < hand_landmarks.landmark[10].y: count += 1
    # Ring 16 < 14
    if hand_landmarks.landmark[16].y < hand_landmarks.landmark[14].y: count += 1
    # Pinky 20 < 18
    if hand_landmarks.landmark[20].y < hand_landmarks.landmark[18].y: count += 1
    
    # Thumb 4 < 3 (x axis depending on hand)
    is_left = hand_landmarks.landmark[4].x > hand_landmarks.landmark[17].x
    if is_left:
        if hand_landmarks.landmark[4].x > hand_landmarks.landmark[3].x: count += 1
    else:
        if hand_landmarks.landmark[4].x < hand_landmarks.landmark[3].x: count += 1
    return count

history = []
last_gesture_time = 0
GESTURE_COOLDOWN = 2.0
STILLNESS_THRESHOLD = 0.05
STILLNESS_DURATION = 0.4
stillness_start = None
current_gesture = None

def is_still(now):
    global stillness_start
    if len(history) < 5: return False
    
    recent = history[-5:]
    max_move = 0
    for i in range(1, len(recent)):
        prev = recent[i-1]
        curr = recent[i]
        
        if not prev['l'] or not curr['l'] or not prev['r'] or not curr['r']:
            return False
            
        l_move = distance_2d(curr['l'], prev['l'])
        r_move = distance_2d(curr['r'], prev['r'])
        max_move = max(max_move, l_move, r_move)
        
    if max_move < STILLNESS_THRESHOLD:
        if stillness_start is None:
            stillness_start = now
        return now - stillness_start >= STILLNESS_DURATION
    else:
        stillness_start = None
        return False

def detect_domain(pose_landmarks, multi_hand_landmarks, multi_handedness):
    global last_gesture_time, current_gesture, stillness_start, history
    now = time.time()
    
    if now - last_gesture_time < GESTURE_COOLDOWN:
        return current_gesture
        
    if not pose_landmarks:
        return None
        
    left_wrist = pose_landmarks.landmark[15]
    right_wrist = pose_landmarks.landmark[16]
    
    history.append({ 't': now, 'l': left_wrist, 'r': right_wrist })
    if len(history) > 10:
        history.pop(0)
        
    horizontal_dist = abs(right_wrist.x - left_wrist.x)
    is_currently_still = is_still(now)
    
    left_fingers = -1
    right_fingers = -1
    
    if multi_hand_landmarks and multi_handedness:
        for idx, hand_lms in enumerate(multi_hand_landmarks):
            label = multi_handedness[idx].classification[0].label
            fingers = count_fingers(hand_lms)
            # OpenCV image is mirrored if we mirror it before, but MediaPipe assumes camera view.
            # Label 'Right' refers to the person's right hand (left side of screen).
            if label == 'Right':
                right_fingers = fingers
            else:
                left_fingers = fingers

    # Infinite Void: Scissors (2 fingers)
    if left_fingers == 2 or right_fingers == 2:
        if is_currently_still:
            last_gesture_time = now
            current_gesture = "infinite_void"
            stillness_start = None
            return current_gesture

    # Malevolent Shrine: Fists (0 fingers) + Wrists close
    if horizontal_dist < 0.15 and left_fingers == 0 and right_fingers == 0:
        if is_currently_still:
            last_gesture_time = now
            current_gesture = "malevolent_shrine"
            stillness_start = None
            return current_gesture

    # UBW: Pointing (1 finger)
    if left_fingers == 1 or right_fingers == 1:
        if is_currently_still:
            last_gesture_time = now
            current_gesture = "unlimited_blade_works"
            stillness_start = None
            return current_gesture

    # Shadow Garden: Open hands (4+ fingers)
    if left_fingers >= 4 and right_fingers >= 4 and horizontal_dist > 0.3:
        if is_currently_still:
            last_gesture_time = now
            current_gesture = "shadow_garden"
            stillness_start = None
            return current_gesture
            
    current_gesture = None
    stillness_start = None
    return None

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    # 0 is the default webcam, adjust if needed
    cap = cv2.VideoCapture(0)
    
    # Force 30 or 60 FPS on webcam if supported
    cap.set(cv2.CAP_PROP_FPS, 30)
    
    try:
        while True:
            success, image = cap.read()
            if not success:
                await asyncio.sleep(0.01)
                continue
                
            # Mirror the image
            image = cv2.flip(image, 1)
            
            # To improve performance, optionally mark the image as not writeable
            image.flags.writeable = False
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            pose_results = pose.process(image_rgb)
            hand_results = hands.process(image_rgb)
            
            image.flags.writeable = True
            
            # Draw landmarks for visual debugging directly on the python server video stream
            if pose_results.pose_landmarks:
                mp_drawing.draw_landmarks(
                    image,
                    pose_results.pose_landmarks,
                    mp_pose.POSE_CONNECTIONS,
                    landmark_drawing_spec=mp_drawing_styles.get_default_pose_landmarks_style())
                    
            if hand_results.multi_hand_landmarks:
                for hand_landmarks in hand_results.multi_hand_landmarks:
                    mp_drawing.draw_landmarks(
                        image,
                        hand_landmarks,
                        mp_hands.HAND_CONNECTIONS,
                        mp_drawing_styles.get_default_hand_landmarks_style(),
                        mp_drawing_styles.get_default_hand_connections_style())

            detected_domain = detect_domain(
                pose_results.pose_landmarks, 
                hand_results.multi_hand_landmarks,
                hand_results.multi_handedness
            )
            
            # Encode image to Base64
            _, buffer = cv2.imencode('.jpg', image, [cv2.IMWRITE_JPEG_QUALITY, 60])
            base64_img = base64.b64encode(buffer).decode('utf-8')
            
            await websocket.send_json({
                "image": f"data:image/jpeg;base64,{base64_img}",
                "detected": detected_domain
            })
            
            # Natively sleep a tiny bit to avoid saturating 100% CPU thread
            await asyncio.sleep(0.01)
            
    except Exception as e:
        print(f"Connection closed: {e}")
    finally:
        cap.release()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
