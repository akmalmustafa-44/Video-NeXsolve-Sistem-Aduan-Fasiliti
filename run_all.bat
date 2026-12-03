@echo off
echo ========================================================
echo   NEXSOLVE 5-MINUTE VIDEO GENERATOR (ONE-CLICK RUN)
echo ========================================================
echo.
echo [1/3] Memasang kebergantungan Python (gdown, edge-tts, numpy, scipy)...
pip install -q gdown edge-tts numpy scipy
echo.
echo [2/3] Memasang pakej Node/Remotion...
call npm install
echo.
echo [3/3] Menjalankan pipeline penuh (Drive -> Voiceover + BGM + SFX -> Render MP4)...
call npm run build:video
echo.
pause
