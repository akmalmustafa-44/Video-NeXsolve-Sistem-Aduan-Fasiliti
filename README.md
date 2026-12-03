# NeXsolve 5-Minute Motion Graphics Video (A-Z One-Click Pipeline)

Projek ini membina video penuh **5 minit (1920x1080, 30fps)** sistem **NeXsolve (KIK ResolveX, Menara SSM Perak)** dalam **satu kali jalan**:
1. Muat turun automatik semua 27 fail gambar & video daripada Google Drive ke `public/assets/`.
2. Jana **Voiceover Bahasa Melayu Neural** (`edge-tts`: `ms-MY-OsmanNeural` atau `ms-MY-YasminNeural`) + sarikata segerak (`src/data/timeline.json`).
3. Jana **Muzik Latar (BGM) korporat-teknologi + SFX whoosh/pop** dengan **auto-ducking** automatik.
4. Render terus fail akhir **`out/NeXsolve_5Min_Final.mp4`**.

## Cara Run (Sekali Jalan)
- **Windows:** Klik dua kali `run_all.bat` (atau jalankan `npm install && npm run build:video` di terminal).
- **Mac / Linux:** Jalankan `bash run_all.sh`.

## Pilihan Penyesuaian Pantas
- **Tukar suara wanita:** Set pemboleh ubah `VO_VOICE=ms-MY-YasminNeural` sebelum jalankan `npm run build:video`.
- **Guna lagu latar sendiri:** Letakkan fail MP3 anda sebagai `public/audio/custom_bgm.mp3` (auto-ducking akan berjalan secara automatik).
- **Pratonton interaktif sebelum render:** Jalankan `npm run studio`.
