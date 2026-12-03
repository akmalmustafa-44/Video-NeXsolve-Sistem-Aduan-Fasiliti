#!/usr/bin/env bash
set -e
echo "========================================================"
echo "  NEXSOLVE 5-MINUTE VIDEO GENERATOR (ONE-CLICK RUN)"
echo "========================================================"
echo "[1/3] Memasang kebergantungan Python..."
python3 -m pip install -q gdown edge-tts numpy scipy
echo "[2/3] Memasang pakej Node/Remotion..."
npm install
echo "[3/3] Menjalankan pipeline penuh (Drive -> Voiceover + BGM + SFX -> Render MP4)..."
npm run build:video
