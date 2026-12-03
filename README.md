# NeXsolve 5-Minute Motion Graphics Video (A-Z One-Click Pipeline)

Projek ini membina video penuh **5 minit (1920x1080, 30fps)** sistem **NeXsolve (KIK ResolveX, Menara SSM Perak)** dalam **satu kali jalan**:
1. Muat turun automatik semua 27 fail gambar & video daripada Google Drive ke `public/assets/` (`scripts/download_assets.py`).
2. Jana **Voiceover Bahasa Melayu Neural** (`edge-tts`: `ms-MY-OsmanNeural` atau `ms-MY-YasminNeural`) + sarikata segerak ikut perkataan (`src/data/timeline.json`).
3. Jana **Muzik Latar (BGM) korporat-teknologi + SFX whoosh/pop** dengan **auto-ducking** automatik.
4. Render terus fail akhir **`out/NeXsolve_5Min_Final.mp4`**.

## Keperluan
- Node.js 18 atau lebih baharu, dan Python 3.9 atau lebih baharu.
- Sambungan internet (Google Drive, perkhidmatan suara Microsoft Edge, dan muat turun Chrome Headless Shell oleh Remotion pada render pertama).

## Cara Run (Sekali Jalan)
- **Windows:** Klik dua kali `run_all.bat` (atau jalankan `npm install && npm run build:video` di terminal).
- **Mac / Linux:** Jalankan `bash run_all.sh`.

## Pilihan Penyesuaian Pantas
- **Tukar suara wanita:** Set pemboleh ubah `VO_VOICE=ms-MY-YasminNeural` sebelum jalankan `npm run build:video`.
- **Kelajuan suara:** Secara lalai, jika suara terlalu panjang untuk 5 minit, kelajuan dinaikkan secara automatik (maksimum +25%). Untuk kawal sendiri, set `VO_RATE` (contoh `VO_RATE=+10%`); video akan lebih panjang daripada 5 minit jika suara tidak muat.
- **Guna lagu latar sendiri:** Letakkan fail MP3 anda sebagai `public/audio/custom_bgm.mp3` (auto-ducking akan berjalan secara automatik).
- **Pratonton interaktif sebelum render:** Jalankan `npm run studio`.

## Struktur Ringkas
- `scripts/download_assets.py`: muat turun aset Google Drive (tukar folder dengan `GDRIVE_URL`).
- `scripts/generate_audio_bundle.py`: skrip suara 8 adegan, BGM, SFX dan `src/data/timeline.json`.
- `src/scenes/`: 8 adegan motion graphics. `src/data/assets.ts`: nama fail aset, tempoh klip video dan potongan tangkapan skrin.
