# NeXsolve — Video A-hingga-Z (~5 minit, 1920×1080 @ 60fps)

```
nexsolve-5min-video/
├── assets/                 # 24 fail dari Google Drive "Claude Code Hyperframe"
├── footage/
│   ├── video_3.mp4         # Rakaman dron Menara SSM Perak (Drive: Video_3.mp4, 1024x576, 21.7 s)
│   └── video_2.mp4         # B-roll manual & pasukan Resolve-X (Drive: Video_1.mp4) — tidak di-commit
├── music/
│   └── bgm_corporate.mp3   # (Pilihan) muzik latar korporat 120-128 BPM
├── audio_scenes/           # Dijana oleh generate_voiceover.py
└── generate_voiceover.py   # Penjana suara latar Bahasa Melayu (8 babak)
```

## 1. Letak aset

Cara paling mudah: `pip install gdown` kemudian `python fetch_assets.py` (muat turun dari folder
Google Drive "Claude Code Hyperframe"). Nota: di Drive, `Video_1.mp4` ialah B-roll dan `Video_2.mp4`
ialah draf 2 minit lama — skrip memetakannya dengan betul.

`assets/` — 24 imej (sambungan `.png`/`.jpg` apa pun boleh, nama tidak sensitif huruf besar/kecil):

| Kumpulan | Fail |
|---|---|
| Jenama & bangunan | `Bangunan SSM Perak`, `Bangunan SSM Perak 1`, `Logo Nexsolve (Transparent)`, `LOGO RESOLVE X (TEAM)` |
| Pengadu | `Loading System Aduan`, `Homepage Borang Aduan System NeXsolve`, `1. Nama Agensi`, `2. Lokasi Kerosakan`, `3. Kategori Kerosakan`, `4. Ringkasan Isu`, `4. Nombor Telefon Pengadu`, `6. Alamat emel Pengadu`, `PDPA ACT 2010 Shinjuru` |
| Admin | `Login User ID`, `Admin Dashboard NeXsolve`, `Progress Flow Status Aduan`, `Agih Tugasan ke Juruteknik`, `Agih Tugasan ke Juruteknik (Identify SLA)`, `Bukti Pembaikan Facilities Management`, `Kelulusan Penutupan Kes` |
| Laporan | `Cetak Borang Aduan`, `Laporan Analisis Indeks Kepuasan Pelanggan (CSI)`, `Excel File 1st Tab`, `Excel File 2nd Tab Rekod Senarai Aduan Kerosakan Penuh` |

## 2. Jana suara latar

Perlu Python 3.10+ dan `ffmpeg`/`ffprobe` dalam PATH.

**Suara semasa: ElevenLabs — "Daud M - Malay Influencer"** (`dNnVzcebCLVAswzGKvfO`,
Eleven Multilingual v2, speed 1.0 = pace normal, style 0.3). Naskhah ~575 perkataan (isi penting dipulihkan untuk ~5 minit), suara tidak dipercepatkan; "Suruhanjaya Syarikat Malaysia" disebut **SSM**. Skrip guna endpoint `/with-timestamps`, jadi setiap perkataan
ada cap masa untuk mengunci animasi dan kapsyen.

```bash
pip install requests numpy
ELEVENLABS_API_KEY=sk_... ELEVENLABS_VOICE_ID=dNnVzcebCLVAswzGKvfO ELEVENLABS_SPEED=1.0 python generate_voiceover.py
```

```bash
python3 tools/vo_tighten.py
```

`vo_tighten.py` hanya memendekkan jeda yang terlalu panjang (≤0.65 s selepas ayat, ≤0.45 s selepas koma,
≤0.35 s di tengah frasa) dan memanjangkan beberapa jeda antara ayat yang terlalu rapat (`MIN_GAP`, masa diambil
daripada pad hujung babak); tempo tidak diubah (TEMPO_MAX 1.0). Kini: **293.1 s (4:53)**.

Sebelum mengubah naskhah, semak semua beat animasi/SFX/muzik masih wujud:

```bash
python3 tools/check_beats.py
```
Audio asal ElevenLabs disimpan dalam `audio_scenes/raw_elevenlabs/` supaya skrip boleh diulang tanpa menjana semula.

Tanpa `ELEVENLABS_API_KEY`, skrip guna edge-tts percuma (`ms-MY-OsmanNeural`). Naskhah sedia tampal
untuk laman ElevenLabs: `VOICEOVER_ELEVENLABS.md`.

Output: `audio_scenes/scene_*.mp3`, `audio_scenes/voiceover_master.mp3` dan
`audio_scenes/voiceover_manifest.json` (masa mula/tamat setiap babak + cap masa setiap perkataan).

Sebutan: "NeXsolve" disebut **"Next Solve"** dan "2010" disebut "dua ribu sepuluh" (jadual `SEBUTAN`).
Ejaan di skrin dan dalam manifest kekal NeXsolve / 2010.

## 3. Hantar ke repo

GitHub menolak fail melebihi 100 MB (muat naik melalui laman web pula terhad 25 MB), jadi
gunakan `git push`, dan mampatkan rakaman yang besar dahulu, contohnya:

```bash
ffmpeg -i video_3_asal.mp4 -vf scale=1920:-2 -c:v libx264 -crf 20 -preset slow -an footage/video_3.mp4
```

```bash
ffmpeg -i video_2_asal.mov -vf scale=1920:-2 -c:v libx264 -crf 20 -an footage/video_2.mov
```

(Jangan potong `video_2` — storyboard merujuk masa asal 00:25–00:44 dan 00:52–01:08.)

## 4. Bina video (render deterministik 1080p60)

Prasyarat: Node + Playwright (Chromium), ffmpeg, Python 3 dengan `numpy`, `scipy`, `Pillow`.

```bash
python3 tools/prep_assets.py
```

```bash
ffmpeg -i footage/video_3.mp4 -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.55:5:5:0" -q:v 2 cache/frames/drone/%04d.jpg
```

```bash
G="scale=1920:1080:flags=lanczos,eq=contrast=1.06:saturation=1.04,unsharp=5:5:0.4:5:5:0"; mkdir -p cache/frames/brollA cache/frames/brollB && ffmpeg -ss 26.3 -t 18 -i footage/video_2.mp4 -an -vf "$G" -q:v 3 cache/frames/brollA/%04d.jpg && ffmpeg -ss 52.0 -t 4.2 -i footage/video_2.mp4 -an -vf "$G" -q:v 3 cache/frames/brollB/%04d.jpg
```

Imej pratonton (contoh) dan video penuh:

```bash
node src/render.mjs --still 21.5,74.1,167.3,236.0 --out renders/previews
```

```bash
node src/render.mjs --video renders/video_only.mp4 --fps 60
```

Muzik: lagu instrumental ElevenLabs Music (`music/nexsolve_bgm_el_v4.mp3`, gaya penarik perhatian: hook dari saat pertama). Setiap seksyen lagu
bermula tepat pada sempadan babak / beat narasi (hook di awal, *drop* pada "NeXsolve", ketegangan di
babak masalah, klimaks pada "Digital. Pantas. Tepat."). Pelan dijana daripada manifest:

```bash
python3 tools/music_plan.py
```

Kesan bunyi sinematik (whoosh, impak, riser, kilauan) dijana dengan ElevenLabs Sound Effects dalam
`assets/sfx/`; klik UI, menaip dan loceng disintesis. Jika ada perubahan masa VO, jana semula pelan dan
lagu, kemudian campur (sidechain ducking: muzik ~17 dB di bawah suara, naik semula di jeda;
loudnorm -14 LUFS / -1.5 dBTP):

```bash
python3 tools/audio_mix.py
```

```bash
ffmpeg -i renders/video_only.mp4 -i audio_mix/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -shortest NeXsolve_A_to_Z_5Min_1080p60.mp4
```

Data peribadi pengadu (telefon/e-mel) dalam tangkapan skrin papan pemuka, PDF dan Excel dikaburkan
secara lalai (`BLUR_PII = true` dalam `src/lib.js`). Babak dibina dalam `src/scenes/act1.js` … `act8.js`.
