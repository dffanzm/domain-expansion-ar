# Domain Expansion AR 🌌

> **Perform a gesture. Enter another world.**

A browser-based AR experience where users trigger immersive 3D anime-inspired environments through real-time gesture recognition. 

> [!WARNING]
> **Catatan Pengembang:**
> Saat ini sistem deteksi AI dan optimasi performa *belum terlalu optimal*. Jika ada teman-teman yang ingin berdiskusi, memberi masukan, atau ikut berkontribusi untuk menyempurnakan project ini, *kita diskusikan sajaa!* Silakan buka Issue atau kirim Pull Request. Hahaha suren wkwkwkwk 🙏

![Domain Expansion AR](./public/previews/infinite_void.png)

---

## ✨ Features

- 🎥 **Dual-Architecture** — AI processing runs on a native Python Backend for maximum performance, while AR graphics render on Next.js 185Hz frontend!
- 🤖 **MediaPipe AI (Native)** — Real-time pose + hand landmark detection powered by Python OpenCV.
- 🌌 **4 Domain Environments** — Unique Three.js scenes with shaders, particles, and effects.
- 🤜 **Gesture Engine** — Advanced finger-counting gesture detection.
- 🎵 **Procedural Audio** — Web Audio API ambient drones synthesized per domain.
- ⌨️ **Keyboard Fallback** — Press 1-4 to trigger any domain for testing.

---

## 🎮 Gesture Controls

| Domain | Gesture | How |
|---|---|---|
| 🌌 Infinite Void | ✌️ (2 Jari) | Bentuk tangan seperti gunting/peace (2 jari terbuka) |
| 🔴 Malevolent Shrine | ✊ + ✊ (Kepalan) | Kepalkan kedua tangan dan dekatkan pergelangan tangan |
| ⚔️ Unlimited Blade Works | ☝️ (1 Jari) | Tunjuk menggunakan 1 jari telunjuk |
| 🌑 Shadow Garden | 🖐️ + 🖐️ (Terbuka) | Buka lebar kedua tangan dan rentangkan berjauhan |

**Keyboard shortcuts:** `1` `2` `3` `4` to trigger domains, `ESC` or `0` to exit.

---

## 🚀 Quick Start (Local Development)

Sistem ini sekarang membutuhkan **2 buah server** yang berjalan bersamaan: Python Backend dan Next.js Frontend.

### 1. Start the Python AI Server
The Python server handles the webcam, MediaPipe AI processing, and gesture detection.

```bash
cd python_backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate # Mac/Linux
pip install -r requirements.txt
python main.py
```
*The server will start on `ws://localhost:8000/ws` and your webcam light should turn on.*

### 2. Start the Next.js Frontend
The frontend connects to the Python server via WebSockets and renders the AR 3D Graphics.

```bash
# Buka tab terminal baru
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 + React 19 |
| 3D Rendering | Three.js + React Three Fiber v9 + Drei |
| Backend Server | Python + FastAPI + WebSockets |
| Computer Vision | OpenCV + MediaPipe (Python) |
| State Management | Zustand |

---

## 🔒 Privacy

- No camera data is ever uploaded to the public internet.
- The Python server runs completely **locally** on your machine via `localhost:8000`.

---

## 📜 License

MIT — build your own domain.
