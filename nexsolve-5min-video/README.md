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

## 2. Jana suara latar (di komputer anda)

Perlu Python 3.10+ dan `ffmpeg`/`ffprobe` dalam PATH.

```bash
pip install edge-tts requests
python generate_voiceover.py
```

Output: `audio_scenes/scene_*.mp3`, `audio_scenes/voiceover_master.mp3` dan
`audio_scenes/voiceover_manifest.json` (masa mula/tamat setiap babak + cap masa setiap perkataan,
digunakan untuk mengunci animasi pada narasi). Skrip memaparkan durasi setiap babak dan memberi amaran
jika jumlahnya lari lebih 15 s daripada 5:00. Kini: 300.5 s (naskhah 635 perkataan, RATE +15%).

Sebutan: "NeXsolve" disebut **"Next Solve"** (jadual `SEBUTAN` dalam skrip). Ejaan di skrin dan
dalam manifest kekal NeXsolve.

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
