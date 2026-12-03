import asyncio
import json
import math
import os
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
import edge_tts

FPS = 30
TRANSITION_FRAMES = 20
TARGET_TOTAL_SECONDS = 300.0  # Tepat 5 minit

VOICE = os.environ.get("VO_VOICE", "ms-MY-OsmanNeural")  # Tukar ke ms-MY-YasminNeural untuk suara wanita
VOICE_RATE = os.environ.get("VO_RATE", "+0%")
# Jika VO_RATE tidak ditetapkan, kelajuan suara dilaraskan automatik supaya video muat 5 minit.
AUTO_FIT_RATE = "VO_RATE" not in os.environ
MAX_AUTO_RATE_PCT = 25
VOICE_PITCH = os.environ.get("VO_PITCH", "+0Hz")

# Sokongan proksi (pilihan): jika HTTPS_PROXY ditetapkan, sambungan websocket edge-tts
# dihalakan melaluinya, dan sijil CA dalam SSL_CERT_FILE turut dipercayai.
# Tiada kesan pada komputer biasa yang tidak menetapkan pemboleh ubah ini.
TTS_PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy") or None
_EXTRA_CA = os.environ.get("SSL_CERT_FILE")
if TTS_PROXY and _EXTRA_CA and os.path.isfile(_EXTRA_CA):
    try:
        from edge_tts import network as _edge_network

        _edge_network.SSL_CTX.load_verify_locations(cafile=_EXTRA_CA)
    except Exception:  # noqa: BLE001
        pass

AUDIO_DIR = Path("public/audio")
TIMELINE_PATH = Path("src/data/timeline.json")

SCENES = [
    {
        "id": "scene01",
        "title": "Pengenalan NeXsolve",
        "badge": "01 • PENGENALAN",
        "text": (
            "Pernahkah anda berdepan tandas awam yang rosak, lantai licin yang membahayakan, "
            "atau kemudahan awam yang terbiar tanpa tindakan? Apabila kerja pembaikan fasiliti lewat "
            "dan gagal dipantau, bukan sahaja keselesaan pengunjung terganggu — keselamatan dan hak pengguna "
            "turut terjejas. Dibangunkan oleh Kumpulan Inovatif dan Kreatif ResolveX dari Menara SSM Perak, "
            "inilah NeXsolve: sebuah sistem aduan dan pengurusan tiket fasiliti digital yang pantas, telus, "
            "dan berpusat, direka khusus untuk melindungi kebajikan setiap pengguna."
        ),
    },
    {
        "id": "scene02",
        "title": "Cabaran Manual & Adaptasi Sektor",
        "badge": "02 • ADAPTASI SEKTOR",
        "text": (
            "Sebelum ini, pengurusan aduan penyelenggaraan dilaksanakan secara manual melalui panggilan telefon, "
            "borang kertas, dan mesej WhatsApp yang berselerak. Status tindakan sukar dijejaki, fail aduan mudah "
            "tercicir, dan pengadu dibiarkan tertanya-tanya. NeXsolve mengubah sepenuhnya landskap ini dengan "
            "platform digital yang mudah beradaptasi merentasi pelbagai persekitaran tumpuan ramai. Selain agensi "
            "awam dan bangunan korporat, NeXsolve boleh disesuaikan di pusat beli-belah untuk memantau "
            "penyelenggaraan tandas, di pasar basah awam bagi menangani isu lantai licin dengan pantas untuk "
            "mengelakkan kemalangan tergelincir, serta di taman tema untuk membaik pulih kemudahan rekreasi yang rosak."
        ),
    },
    {
        "id": "scene03",
        "title": "Aliran Pengadu 24/7 & PDPA",
        "badge": "03 • BORANG DIGITAL 24/7",
        "text": (
            "Mari kita telusuri cara kerja NeXsolve dari A hingga Z. Semuanya bermula dalam beberapa saat sahaja. "
            "Pengguna hanya perlu mengimbas kod QR di lokasi fasiliti atau melayari laman web NeXsolve yang "
            "beroperasi dua puluh empat jam sehari. Pada borang aduan digital yang mesra telefon pintar, pengadu "
            "memilih satu daripada tujuh kluster agensi strata termasuk SSM, MyIPO, JPPH, JANM, Jabatan Mufti, "
            "Koperasi SSM, atau kategori orang awam. Seterusnya, masukkan lokasi tepat kerosakan, pilih kategori "
            "seperti elektrik, paip dan saliran, penyaman udara, atau struktur, tuliskan ringkasan isu, dan muat "
            "naik gambar bukti terus daripada kamera telefon. Semua nombor telefon dan alamat e-mel pengadu "
            "dilindungi secara sulit selaras dengan Akta Perlindungan Data Peribadi dua ribu sepuluh."
        ),
    },
    {
        "id": "scene04",
        "title": "Pusat Kawalan & Meter Odometer SLA",
        "badge": "04 • INOVASI METER SLA",
        "text": (
            "Sebaik sahaja aduan dihantar, tiket direkodkan secara automatik ke dalam Pusat Kawalan NeXsolve. "
            "Di sinilah terletaknya inovasi teras kami: penjejak Perjanjian Tahap Perkhidmatan, atau SLA, "
            "berbentuk meter odometer visual masa nyata. Pihak pengurusan dapat memantau indeks pematuhan setiap "
            "agensi dengan jelas pada satu paparan berpusat. Melalui tetingkap pop-up interaktif, penyelia boleh "
            "mengagihkan tugasan terus kepada juruteknik bertugas serta menetapkan tahap kritikal aduan kepada tiga "
            "gred keutamaan: Tinggi dengan had masa penyelesaian satu jam, Sederhana dalam tempoh dua hari, dan "
            "Rendah dalam tempoh lima hari — memastikan tiada kes kecemasan yang terlepas pandang."
        ),
    },
    {
        "id": "scene05",
        "title": "Aliran 5 Peringkat & Kitaran Tertutup",
        "badge": "05 • ALIRAN CLOSED-LOOP",
        "text": (
            "Setiap tiket aduan, seperti kes tandas tersumbat, dipantau melalui lima peringkat aliran kerja yang "
            "sistematik — bermula daripada aduan diterima, agihan tugas dan SLA, pembaikan fizikal di tapak oleh "
            "pasukan pengurusan fasiliti, pemeriksaan fizikal oleh juruteknik, sehinggalah kelulusan penutupan kes "
            "oleh pihak eksekutif. Makluman dan perkembangan status aduan dihantar serta-merta melalui e-mel dan "
            "pesanan terus WhatsApp untuk tindakan pantas juruteknik di lokasi. Lebih meyakinkan, NeXsolve "
            "menerapkan mekanisme maklum balas kitaran tertutup yang mewajibkan muat naik bukti bergambar bagi "
            "setiap kerja yang disiapkan sebelum sebarang kes dibenarkan untuk ditutup."
        ),
    },
    {
        "id": "scene06",
        "title": "Indeks Kepuasan Pelanggan (CSI)",
        "badge": "06 • ANALISIS CSI",
        "text": (
            "Apabila pihak eksekutif meluluskan penutupan kes, NeXsolve secara automatik menghantar e-mel maklum "
            "balas rasmi berserta pautan penilaian satu hingga lima bintang terus kepada pengadu. Setiap undian "
            "disalurkan terus ke dalam Laporan Analisis Indeks Kepuasan Pelanggan, atau CSI, tanpa perlu pengiraan "
            "manual. Lihat impak sebenar pelaksanaannya: daripada dua ratus dua puluh aduan yang selesai dan "
            "dinilai, NeXsolve mencatatkan seratus peratus tahap kepuasan positif dengan purata skor cemerlang "
            "empat perpuluhan empat daripada lima bintang — membuktikan keyakinan tinggi warga dan pengunjung."
        ),
    },
    {
        "id": "scene07",
        "title": "Tadbir Urus PDF & Eksport Excel 1-Klik",
        "badge": "07 • TADBIR URUS & DATA",
        "text": (
            "Bagi memenuhi keperluan tadbir urus pentadbiran dan pelaporan data, NeXsolve menghapuskan kerja "
            "perkeranian yang lambat. Platform ini menjana borang aduan dan laporan siasatan lengkap secara "
            "automatik yang sedia dicetak atau disimpan sebagai PDF, lengkap dengan ruangan semakan fizikal dan "
            "pengesahan tandatangan pegawai. Selain itu, dengan satu klik sahaja, pihak pengurusan boleh "
            "mengeksport papan pemuka analitik bulanan serta senarai penuh dua ratus dua puluh empat rekod aduan "
            "ke fail Excel bagi tujuan pembentangan mesyuarat dan analisis trend kerosakan dengan jejak audit yang telus."
        ),
    },
    {
        "id": "scene08",
        "title": "Impak Keseluruhan & Penutup",
        "badge": "08 • IMPAK NEXSOLVE",
        "text": (
            "Satu platform digital, satu rekod berpusat, satu pusat kawalan. Secara keseluruhan, NeXsolve "
            "menawarkan penyelesaian digital yang cekap, pantas, dan telus dalam mempercepat masa tindak balas, "
            "memelihara kebajikan serta hak pengguna, dan memastikan ruang awam sentiasa selamat serta diselenggara "
            "dengan baik. NeXsolve — daripada satu sistem, lahir satu impak yang lebih besar. "
            "Layari www.nexsolve.my hari ini."
        ),
    },
]


def probe_duration_seconds(filepath: Path):
    if shutil.which("ffprobe") is None:
        return None
    try:
        out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(filepath),
            ],
            stderr=subprocess.DEVNULL,
            text=True,
        ).strip()
        return float(out)
    except Exception:
        return None


def make_communicate(text: str, rate: str):
    kwargs = {"voice": VOICE, "rate": rate, "pitch": VOICE_PITCH, "proxy": TTS_PROXY}
    try:
        # edge-tts >= 7 hanya menghantar SentenceBoundary secara lalai.
        return edge_tts.Communicate(text, boundary="WordBoundary", **kwargs)
    except TypeError:
        # edge-tts versi lama menghantar WordBoundary secara lalai.
        return edge_tts.Communicate(text, **kwargs)


async def stream_tts(text: str, out_path: Path, rate: str, retries: int = 4):
    for attempt in range(1, retries + 1):
        word_events = []
        try:
            communicate = make_communicate(text, rate)
            with open(out_path, "wb") as audio_file:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        audio_file.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start_s = chunk["offset"] / 10_000_000.0
                        dur_s = chunk["duration"] / 10_000_000.0
                        word_events.append(
                            {"text": chunk["text"], "start": start_s, "end": start_s + dur_s}
                        )
            return word_events
        except Exception as exc:  # noqa: BLE001
            if attempt == retries:
                raise
            wait = 2 ** attempt
            print(f"    ! TTS gagal ({exc.__class__.__name__}: {exc}); cuba semula dalam {wait}s")
            await asyncio.sleep(wait)
    return []


SENTENCE_END = (".", "?", "!", ":", "—")


def build_captions_from_words(text: str, word_events: list) -> list:
    """Bina sarikata daripada masa setiap perkataan, dipecah ikut ayat dalam teks asal."""
    captions = []
    cursor = 0
    seg_start_char = None
    seg_start_time = None
    seg_words = 0
    for i, w in enumerate(word_events):
        idx = text.find(w["text"], cursor)
        if idx < 0:
            idx = cursor
            end_idx = cursor
        else:
            end_idx = idx + len(w["text"])
        if seg_start_char is None:
            seg_start_char = idx
            seg_start_time = w["start"]
        seg_words += 1
        cursor = end_idx

        trailing = re.match(r"[\s]*([.,?!:;—]*)", text[end_idx:]).group(1)
        is_last = i == len(word_events) - 1
        sentence_end = trailing[:1] in SENTENCE_END if trailing else False
        comma_break = trailing.startswith(",") and seg_words >= 6
        too_long = seg_words >= 11

        if is_last or sentence_end or comma_break or too_long:
            seg_end_char = end_idx + len(trailing) if trailing and trailing[0] in ".?!" else end_idx
            seg_text = text[seg_start_char:seg_end_char].strip().rstrip(",;:—").strip()
            captions.append(
                {
                    "text": seg_text,
                    "startSec": round(seg_start_time, 2),
                    "endSec": round(w["end"] + 0.15, 2),
                }
            )
            seg_start_char = None
            seg_words = 0

    # Elakkan dua sarikata bertindih: tamatkan setiap segmen sebelum segmen seterusnya bermula.
    for cur, nxt in zip(captions, captions[1:]):
        cur["endSec"] = round(min(cur["endSec"], nxt["startSec"] - 0.02), 2)
    return captions


async def synthesize_scene_vo(scene: dict, out_path: Path, rate: str = VOICE_RATE):
    word_events = await stream_tts(scene["text"], out_path, rate)

    probed = probe_duration_seconds(out_path)
    if probed and probed > 1.0:
        duration_s = probed
    elif word_events:
        duration_s = word_events[-1]["end"] + 0.4
    else:
        words = len(scene["text"].split())
        duration_s = max(12.0, words / 2.25)

    captions = []
    if word_events:
        captions = build_captions_from_words(scene["text"], word_events)
    else:
        parts = [p.strip() for p in scene["text"].replace("?", ".").split(".") if p.strip()]
        total_chars = max(1, sum(len(p) for p in parts))
        cursor = 0.0
        for p in parts:
            seg = duration_s * (len(p) / total_chars)
            captions.append(
                {
                    "text": p,
                    "startSec": round(cursor, 2),
                    "endSec": round(cursor + seg, 2),
                }
            )
            cursor += seg

    return duration_s, captions


def generate_corporate_bgm_wav(out_wav: Path, duration_sec: float = 64.0, sr: int = 44100):
    """Jana muzik latar instrumental korporat-teknologi yang hangat, bersih & seamless loop."""
    n = int(duration_sec * sr)
    bpm = 112.0
    beat_dur = 60.0 / bpm
    bar_dur = beat_dur * 4.0

    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 392.00],  # G6
    ]
    bass_notes = [130.81, 110.00, 87.31, 98.00]

    signal = np.zeros(n, dtype=np.float64)
    total_bars = int(math.ceil(duration_sec / bar_dur))

    for bar_idx in range(total_bars):
        start_s = bar_idx * bar_dur
        end_s = min(duration_sec, (bar_idx + 1) * bar_dur)
        i0 = int(start_s * sr)
        i1 = int(end_s * sr)
        if i1 <= i0:
            break
        local_t = np.arange(i1 - i0, dtype=np.float64) / sr
        chord = chords[bar_idx % len(chords)]
        bass_f = bass_notes[bar_idx % len(bass_notes)]

        env = np.sin(np.pi * np.clip(local_t / bar_dur, 0.0, 1.0)) ** 0.55
        pad = np.zeros_like(local_t)
        for f in chord:
            pad += 0.14 * np.sin(2.0 * np.pi * f * local_t)
            pad += 0.05 * np.sin(2.0 * np.pi * (f * 1.003) * local_t)

        bass_env = np.exp(-1.5 * (local_t % (beat_dur * 2.0)))
        bass = 0.22 * bass_env * np.sin(2.0 * np.pi * bass_f * local_t)

        step_dur = beat_dur / 2.0
        arp = np.zeros_like(local_t)
        for step in range(8):
            s0 = int(step * step_dur * sr)
            s1 = min(len(local_t), int((step + 1) * step_dur * sr))
            if s1 <= s0:
                continue
            st = np.arange(s1 - s0, dtype=np.float64) / sr
            note_f = chord[step % len(chord)] * (2.0 if step in (3, 7) else 1.0)
            pluck_env = np.exp(-9.5 * st)
            arp[s0:s1] += 0.12 * pluck_env * (
                np.sin(2.0 * np.pi * note_f * st)
                + 0.25 * np.sin(2.0 * np.pi * (note_f * 2.0) * st)
            )

        kick = np.zeros_like(local_t)
        for beat in (0, 2):
            k0 = int(beat * beat_dur * sr)
            k1 = min(len(local_t), k0 + int(0.18 * sr))
            if k1 > k0:
                kt = np.arange(k1 - k0, dtype=np.float64) / sr
                kfreq = 95.0 * np.exp(-22.0 * kt) + 42.0
                phase = 2.0 * np.pi * np.cumsum(kfreq) / sr
                kick[k0:k1] += 0.18 * np.exp(-16.0 * kt) * np.sin(phase)

        signal[i0:i1] += pad * env + bass + arp + kick

    fade_len = int(0.8 * sr)
    signal[:fade_len] *= np.linspace(0.0, 1.0, fade_len)
    signal[-fade_len:] *= np.linspace(1.0, 0.0, fade_len)

    peak = np.max(np.abs(signal)) + 1e-9
    mono = (signal / peak) * 0.65
    delay = int(0.012 * sr)
    right = np.roll(mono, delay)
    stereo = np.stack([mono, right], axis=-1)
    wavfile.write(str(out_wav), sr, (stereo * 32767).astype(np.int16))


def generate_sfx_wavs(audio_dir: Path, sr: int = 44100):
    dur = 0.55
    t = np.arange(int(dur * sr), dtype=np.float64) / sr
    rng = np.random.default_rng(42)
    noise = rng.normal(0.0, 1.0, size=len(t))
    kernel = np.hanning(45)
    kernel /= kernel.sum()
    filtered = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * (t / dur)) ** 1.6
    tone = 0.25 * np.sin(2.0 * np.pi * (160.0 + 380.0 * (t / dur)) * t)
    whoosh = (filtered * 0.75 + tone) * env
    whoosh = (whoosh / (np.max(np.abs(whoosh)) + 1e-9)) * 0.6
    wavfile.write(str(audio_dir / "sfx_whoosh.wav"), sr, (whoosh * 32767).astype(np.int16))

    dur2 = 0.22
    t2 = np.arange(int(dur2 * sr), dtype=np.float64) / sr
    freq2 = 520.0 + 460.0 * (1.0 - np.exp(-18.0 * t2))
    phase2 = 2.0 * np.pi * np.cumsum(freq2) / sr
    pop = np.sin(phase2) * np.exp(-16.0 * t2)
    pop = (pop / (np.max(np.abs(pop)) + 1e-9)) * 0.55
    wavfile.write(str(audio_dir / "sfx_pop.wav"), sr, (pop * 32767).astype(np.int16))


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TIMELINE_PATH.parent.mkdir(parents=True, exist_ok=True)

    async def synth_all(rate: str):
        print(f"Menjana 8 fail voiceover Bahasa Melayu ({VOICE}, kelajuan {rate})...")
        scenes_out = []
        for idx, sc in enumerate(SCENES, start=1):
            mp3_name = f"vo_scene_{idx:02d}.mp3"
            out_mp3 = AUDIO_DIR / mp3_name
            vo_dur, captions = await synthesize_scene_vo(sc, out_mp3, rate)
            print(f"  ✓ {mp3_name}: {vo_dur:.2f}s ({len(captions)} segmen sarikata)")
            scenes_out.append(
                {
                    "id": sc["id"],
                    "title": sc["title"],
                    "badge": sc["badge"],
                    "audioFile": f"audio/{mp3_name}",
                    "voDurationSec": round(vo_dur, 2),
                    "captions": captions,
                }
            )
        return scenes_out

    transition_overlap_sec = (len(SCENES) - 1) * (TRANSITION_FRAMES / FPS)
    base_pad_per_scene = 2.8
    desired_sum_sec = TARGET_TOTAL_SECONDS + transition_overlap_sec
    vo_budget_sec = desired_sum_sec - base_pad_per_scene * len(SCENES) - 4.0

    raw_scenes = await synth_all(VOICE_RATE)
    vo_total = sum(s["voDurationSec"] for s in raw_scenes)
    if AUTO_FIT_RATE and vo_total > vo_budget_sec:
        speed_pct = min(MAX_AUTO_RATE_PCT, math.ceil((vo_total / vo_budget_sec - 1.0) * 100) + 1)
        print(
            f"\nJumlah suara {vo_total:.1f}s melebihi bajet {vo_budget_sec:.1f}s untuk video "
            f"{TARGET_TOTAL_SECONDS:.0f}s. Menjana semula pada kelajuan +{speed_pct}% "
            f"(tetapkan VO_RATE untuk kawal sendiri)."
        )
        raw_scenes = await synth_all(f"+{speed_pct}%")

    min_sum_sec = sum(s["voDurationSec"] + base_pad_per_scene for s in raw_scenes)

    extra_sec = max(0.0, desired_sum_sec - min_sum_sec)
    weights = [1.5, 1.1, 1.3, 1.3, 1.3, 1.1, 1.2, 1.8]
    w_sum = sum(weights)

    timeline_scenes = []
    global_cursor_frames = 0
    for idx, s in enumerate(raw_scenes):
        vo_delay_frames = 45 if idx == 0 else 24
        pad_s = base_pad_per_scene + (extra_sec * (weights[idx] / w_sum))
        scene_sec = s["voDurationSec"] + pad_s
        duration_frames = int(round(scene_sec * FPS))
        vo_duration_frames = int(round(s["voDurationSec"] * FPS))

        timeline_scenes.append(
            {
                **s,
                "startFrameGlobal": global_cursor_frames,
                "durationInFrames": duration_frames,
                "voDelayFrames": vo_delay_frames,
                "voDurationFrames": vo_duration_frames,
            }
        )
        global_cursor_frames += duration_frames - (
            TRANSITION_FRAMES if idx < len(raw_scenes) - 1 else 0
        )

    total_frames = global_cursor_frames

    # Betulkan ralat pembundaran supaya video tepat TARGET_TOTAL_SECONDS apabila ada ruang.
    target_frames = int(round(TARGET_TOTAL_SECONDS * FPS))
    if extra_sec > 0 and total_frames != target_frames:
        timeline_scenes[-1]["durationInFrames"] += target_frames - total_frames
        total_frames = target_frames

    custom_bgm = AUDIO_DIR / "custom_bgm.mp3"
    if custom_bgm.exists():
        bgm_file = "audio/custom_bgm.mp3"
        print("  ✓ Menggunakan muzik latar pilihan anda: public/audio/custom_bgm.mp3")
    else:
        bgm_wav = AUDIO_DIR / "bgm_master.wav"
        print("Menjana muzik latar instrumental korporat-teknologi (bgm_master.wav)...")
        # Jana sepanjang video penuh supaya tiada sambungan gelung yang kedengaran.
        generate_corporate_bgm_wav(bgm_wav, duration_sec=total_frames / FPS + 1.0)
        bgm_file = "audio/bgm_master.wav"
        print("  ✓ bgm_master.wav dijana.")

    print("Menjana SFX transisi (sfx_whoosh.wav & sfx_pop.wav)...")
    generate_sfx_wavs(AUDIO_DIR)

    timeline_data = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "transitionFrames": TRANSITION_FRAMES,
        "totalDurationInFrames": total_frames,
        "totalDurationSec": round(total_frames / FPS, 2),
        "bgmFile": bgm_file,
        "whooshFile": "audio/sfx_whoosh.wav",
        "popFile": "audio/sfx_pop.wav",
        "scenes": timeline_scenes,
    }

    TIMELINE_PATH.write_text(json.dumps(timeline_data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"\n✓ src/data/timeline.json dikemas kini! Jumlah durasi video: "
        f"{total_frames / FPS:.1f} saat ({total_frames} frames @ {FPS}fps)"
    )


if __name__ == "__main__":
    asyncio.run(main())
