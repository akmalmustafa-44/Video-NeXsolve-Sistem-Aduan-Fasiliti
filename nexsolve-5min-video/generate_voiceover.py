import asyncio
import json
import os
import re
import subprocess
from pathlib import Path

# Pasang dahulu: pip install edge-tts requests
import edge_tts

# Output sentiasa di sebelah skrip ini (nexsolve-5min-video/audio_scenes/),
# walau dari folder mana pun skrip dijalankan.
OUTPUT_DIR = Path(__file__).resolve().parent / "audio_scenes"
OUTPUT_DIR.mkdir(exist_ok=True)

# Sasaran panjang video (saat) — amaran dipaparkan jika jumlah durasi lari > 15 s.
# Naskhah diringkaskan (769 -> 635 perkataan) + RATE +15% untuk muat 5 minit.
TARGET_DURATION = 300.0

# Pilihan suara Edge-TTS (Percuma & Berkualiti):
# "ms-MY-OsmanNeural" (Lelaki - Tegas, korporat & bertenaga)
# "ms-MY-YasminNeural" (Wanita - Ramah, jelas & mesra juri)
VOICE_NAME = "ms-MY-OsmanNeural"
RATE = "+15%"
PITCH = "+1Hz"

# Pilihan ElevenLabs (Jika ada API key, tetapkan env ELEVENLABS_API_KEY)
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY", "")
# Suara pilihan pengguna: https://elevenlabs.io/voices/dNnVzcebCLVAswzGKvfO
ELEVENLABS_VOICE_ID = os.getenv("ELEVENLABS_VOICE_ID", "dNnVzcebCLVAswzGKvfO")
# Model: eleven_multilingual_v2 (stabil untuk bacaan panjang, sokong Bahasa Melayu) atau eleven_v3.
ELEVENLABS_MODEL_ID = os.getenv("ELEVENLABS_MODEL_ID", "eleven_multilingual_v2")
# speed 0.7–1.2: naikkan sedikit (cth. 1.08) jika jumlah durasi melebihi 5 minit.
ELEVENLABS_SPEED = float(os.getenv("ELEVENLABS_SPEED", "1.0"))
ELEVENLABS_STABILITY = float(os.getenv("ELEVENLABS_STABILITY", "0.5"))
ELEVENLABS_STYLE = float(os.getenv("ELEVENLABS_STYLE", "0.3"))
ELEVENLABS_OUTPUT_FORMAT = os.getenv("ELEVENLABS_OUTPUT_FORMAT", "mp3_44100_128")

# Jadual sebutan: teks di skrin / kapsyen kekal seperti dalam SCENES_SCRIPT, tetapi
# enjin TTS menerima "cara sebut". NeXsolve disebut "Next Solve".
# Dipadan tanpa mengira huruf besar/kecil, ikut turutan (letak frasa panjang dahulu).
# Jika suara masih tersasul, cuba ejaan lain di sini (cth. "Neks Solv") tanpa ubah naskhah.
SEBUTAN = [
    ("www.nexsolve.my", "www dot Next Solve dot my"),
    ("nexsolve.my", "Next Solve dot my"),
    ("NeXsolve", "Next Solve"),
    # Nombor dieja supaya ElevenLabs tidak membacanya dalam bahasa Inggeris.
    ("2010", "dua ribu sepuluh"),
]


def teks_untuk_tts(text: str) -> str:
    for asal, sebut in SEBUTAN:
        text = re.sub(re.escape(asal), sebut, text, flags=re.IGNORECASE)
    return text


def _norm(word: str) -> str:
    return re.sub(r"[^\w]", "", word).lower()


def pulihkan_ejaan(words: list) -> list:
    """Gabung semula perkataan sebutan (cth. "Next" + "Solve") kepada ejaan asal "NeXsolve"
    dalam senarai cap masa perkataan, supaya kapsyen/animasi memaparkan jenama yang betul."""
    for asal, sebut in SEBUTAN:
        target = [_norm(w) for w in sebut.split()]
        n = len(target)
        out, i = [], 0
        while i < len(words):
            if [_norm(w["word"]) for w in words[i:i + n]] == target:
                out.append({"word": asal, "start": words[i]["start"], "end": words[i + n - 1]["end"]})
                i += n
            else:
                out.append(words[i])
                i += 1
        words = out
    return words

SCENES_SCRIPT = [
    {
        "id": "scene_01_intro",
        "title": "Pengenalan Sinematik & Visi NeXsolve",
        "pad_after": 1.5,
        "text": (
            "Selamat datang ke Menara Suruhanjaya Syarikat Malaysia Negeri Perak. "
            "Di sebalik kelancaran operasi sesebuah bangunan awam, ada satu tanggungjawab besar yang sering dipandang ringan — "
            "kepantasan penyelenggaraan fasiliti demi keselamatan setiap pengguna. "
            "Memperkenalkan NeXsolve — "
            "sistem aduan dan pengurusan tiket fasiliti digital generasi baharu, hasil inovasi Kumpulan Inovatif dan Kreatif Resolve-X, SSM Negeri Perak."
        ),
    },
    {
        "id": "scene_02_masalah",
        "title": "Pernyataan Masalah & Risiko Keselamatan Awam",
        "pad_after": 1.2,
        "text": (
            "Sebelum ini, aduan kerosakan diurus secara manual melalui borang kertas dan mesej yang berselerak. "
            "Kelewatan pembaikan dan ketiadaan pemantauan menimbulkan kesulitan serta risiko keselamatan kepada pengguna. "
            "Aduan mudah tercicir, status sukar dijejaki, malah hak pengguna terhadap kemudahan awam yang selamat turut terjejas. "
            "Persoalannya, bagaimana menukar kelemahan manual ini kepada ekosistem digital yang pantas, telus dan berakauntabiliti?"
        ),
    },
    {
        "id": "scene_03_adaptasi",
        "title": "Kebolehsuaian Multi-Sektor (Skop Abstrak)",
        "pad_after": 1.2,
        "text": (
            "NeXsolve bukan sekadar untuk satu bangunan, tetapi platform fleksibel yang mudah diadaptasi di mana-mana lokasi tumpuan ramai. "
            "Di pusat beli-belah, ia memantau penyelenggaraan tandas dan kemudahan pengunjung secara masa nyata. "
            "Di pasar basah, aduan lantai licin ditangani pantas bagi mengelakkan kemalangan. "
            "Di taman tema, kemudahan rekreasi yang rosak dibaik pulih segera. "
            "Dan di Menara SSM Perak, NeXsolve menyatukan tujuh kluster agensi strata serta orang awam di bawah satu bumbung digital — "
            "dibina seratus peratus secara dalaman, dengan kos pembangunan sifar ringgit."
        ),
    },
    {
        "id": "scene_04_langkah1_pengadu",
        "title": "Langkah 1: Pengadu Menghantar Aduan Digital 24/7",
        "pad_after": 1.2,
        "text": (
            "Mari lihat tatacara penggunaan NeXsolve dari awal hingga akhir. "
            "Langkah pertama, pengadu. "
            "Tanpa memuat turun sebarang aplikasi, pengguna hanya mengimbas kod QR atau melayari nexsolve."
            "my, kemudian melengkapkan enam maklumat ringkas. "
            "Pertama, pilih nama agensi atau kategori orang awam. "
            "Kedua, nyatakan lokasi dan aras kerosakan, contohnya Tandas Lelaki Tingkat Sembilan. "
            "Ketiga, pilih kategori fasiliti — "
            "paip, elektrik, penyaman udara, struktur atau lain-lain. "
            "Keempat, tulis ringkasan isu dan muat naik gambar bukti terus dari telefon pintar. "
            "Kelima dan keenam, masukkan nombor telefon serta alamat e-mel untuk kemas kini masa nyata. "
            "Data peribadi dilindungi sepenuhnya di bawah Akta Perlindungan Data Peribadi, PDPA 2010. "
            "Tekan Hantar Aduan, dan tiket digital unik seperti nombor dua kosong dua enam, satu tujuh lapan, terus dijana."
        ),
    },
    {
        "id": "scene_05_langkah2_admin_sla",
        "title": "Langkah 2: Pusat Kawalan Admin, Meter Odometer SLA & Agihan",
        "pad_after": 1.2,
        "text": (
            "Langkah kedua membawa kita ke nadi inovasi NeXsolve — "
            "Pusat Kawalan Pentadbir. "
            "Pegawai fasiliti log masuk dengan ID sah untuk mengakses papan pemuka berpusat. "
            "Keunikan utamanya ialah penjejak Perjanjian Tahap Perkhidmatan, atau SLA, berbentuk meter odometer visual, yang memantau pematuhan kesemua tujuh agensi secara langsung — "
            "antara sembilan puluh sembilan hingga seratus peratus. "
            "Setiap tiket memaparkan aliran kemajuan lima peringkat, bersama popup interaktif untuk penyelia. "
            "Melalui popup ini, penyelia mengagihkan tugasan kepada juruteknik bertugas seperti Faiz Afnan, dan menetapkan had masa SLA: "
            "Keutamaan Tinggi dalam satu jam, Sederhana dua hari, dan Rendah lima hari. "
            "Notifikasi tugasan dihantar serta-merta melalui e-mel dan WhatsApp kepada juruteknik untuk tindakan segera."
        ),
    },
    {
        "id": "scene_06_langkah3_closed_loop_csi",
        "title": "Langkah 3: Kitaran Tertutup, Bukti Bergambar & Penilaian CSI",
        "pad_after": 1.2,
        "text": (
            "Langkah ketiga menjamin kualiti kerja melalui maklum balas kitaran tertutup, atau closed-loop. "
            "Selepas pembaikan, pasukan pengurusan fasiliti wajib memuat naik ulasan serta gambar bukti hasil kerja ke dalam sistem. "
            "Juruteknik penilai mengesahkan kualiti kerja, sebelum Eksekutif Fasiliti, Munir Effendy, meluluskan penutupan kes melalui butang Tutup Kes Selesai dan Auto-Emel. "
            "Pengadu terus menerima e-mel makluman siap kerja berserta pautan penilaian satu hingga lima bintang. "
            "Setiap penilaian disalurkan ke Laporan Analisis Indeks Kepuasan Pelanggan, atau CSI — "
            "kini mencatatkan seratus peratus kepuasan positif, purata empat perpuluhan empat bintang, daripada dua ratus dua puluh aduan yang dinilai."
        ),
    },
    {
        "id": "scene_07_tadbir_urus_pdf_excel",
        "title": "Tadbir Urus Pintar: Borang PDF Automatik & Eksport Excel 1-Klik",
        "pad_after": 1.2,
        "text": (
            "Bagaimana pula dengan keperluan audit dan pelaporan? "
            "NeXsolve menjana borang aduan dan laporan siasatan rasmi dalam format PDF secara automatik, sedia untuk semakan fizikal dan tandatangan. "
            "Dengan satu klik, keseluruhan data dieksport ke fail Excel dengan dua paparan: "
            "Tab pertama, papan pemuka analisis trend kerosakan bulanan dan kategori bagi dua ratus dua puluh empat kes yang direkodkan. "
            "Tab kedua, rekod penuh aduan sebagai jejak audit digital yang seratus peratus telus."
        ),
    },
    {
        "id": "scene_08_impak_outro",
        "title": "Rumusan Impak, Kelestarian & Penutup",
        "pad_after": 2.0,
        "text": (
            "Secara keseluruhannya, NeXsolve membuktikan transformasi digital mampu mengurangkan tempoh henti sehingga sembilan puluh dua perpuluhan tujuh peratus, menghapuskan seratus peratus penggunaan kertas selaras agenda ESG serta SDG sembilan dan dua belas, sambil memelihara keselamatan setiap pengguna ruang awam. "
            "Digital. "
            "Pantas. "
            "Tepat. "
            "Layari www."
            "nexsolve."
            "my hari ini. "
            "NeXsolve — "
            "Inovasi KIK Resolve-X, Suruhanjaya Syarikat Malaysia Negeri Perak."
        ),
    },
]


def get_duration(mp3_path: Path) -> float:
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(mp3_path)
    ]
    out = subprocess.check_output(cmd).decode().strip()
    return round(float(out), 3)


async def generate_edge_tts(text: str, out_mp3: Path) -> list:
    """Jana MP3 dan pulangkan cap masa setiap perkataan (saat, relatif kepada klip).

    Cap masa perkataan membolehkan animasi (cth. "Pertama", "Kedua", "Hantar Aduan")
    dikunci tepat pada saat ia disebut.
    """
    # edge-tts menggunakan sijil certifi sendiri dan mengabaikan proksi sistem. Jika
    # SSL_CERT_FILE / HTTPS_PROXY ditetapkan (cth. rangkaian korporat atau pelayan awan
    # dengan proksi), gunakan kedua-duanya. Di komputer biasa tiada apa yang berubah.
    extra = {}
    ca_file = os.getenv("SSL_CERT_FILE")
    if ca_file and Path(ca_file).is_file():
        import ssl
        import aiohttp
        extra["connector"] = aiohttp.TCPConnector(ssl=ssl.create_default_context(cafile=ca_file))
    proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
    if proxy:
        extra["proxy"] = proxy
    communicate = edge_tts.Communicate(
        text, VOICE_NAME, rate=RATE, pitch=PITCH, boundary="WordBoundary", **extra
    )
    words = []
    with open(out_mp3, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7  # unit 100ns -> saat
                words.append({
                    "word": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + chunk["duration"] / 1e7, 3),
                })
    return words


_TANDA = ".,!?;:\"'()[]{}…—–-«»“”‘’"


def perkataan_daripada_alignment(al: dict) -> list:
    """Tukar penjajaran per-aksara ElevenLabs kepada cap masa per-perkataan
    (format sama seperti WordBoundary edge-tts: {word, start, end} dalam saat)."""
    words, cur, s0, e0 = [], "", 0.0, 0.0

    def flush():
        w = cur.strip(_TANDA)
        if re.search(r"\w", w):
            words.append({"word": w, "start": round(s0, 3), "end": round(e0, 3)})

    for c, s, e in zip(al["characters"], al["character_start_times_seconds"],
                       al["character_end_times_seconds"]):
        if c.isspace():
            flush()
            cur = ""
        else:
            if not cur:
                s0 = s
            cur += c
            e0 = e
    flush()
    return words


def generate_elevenlabs(text: str, out_mp3: Path, previous_text: str = "", next_text: str = "") -> list:
    """Jana MP3 melalui endpoint /with-timestamps supaya setiap perkataan ada cap masa
    (animasi & kapsyen dikunci pada perkataan yang disebut)."""
    import base64
    import requests
    url = (f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_VOICE_ID}/with-timestamps"
           f"?output_format={ELEVENLABS_OUTPUT_FORMAT}")
    headers = {"xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json"}
    payload = {
        "text": text,
        "model_id": ELEVENLABS_MODEL_ID,
        "voice_settings": {
            "stability": ELEVENLABS_STABILITY,
            "similarity_boost": 0.78,
            "style": ELEVENLABS_STYLE,
            "use_speaker_boost": True,
            "speed": ELEVENLABS_SPEED,
        },
    }
    # Sambungan intonasi antara babak (tidak disokong oleh model v3).
    if not ELEVENLABS_MODEL_ID.startswith("eleven_v3"):
        if previous_text:
            payload["previous_text"] = previous_text
        if next_text:
            payload["next_text"] = next_text
    r = requests.post(url, json=payload, headers=headers, timeout=300)
    if not r.ok:
        raise SystemExit(f"ElevenLabs gagal ({r.status_code}): {r.text[:400]}")
    data = r.json()
    out_mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    al = data.get("alignment") or data.get("normalized_alignment")
    if not al:
        raise SystemExit("ElevenLabs tidak memulangkan penjajaran perkataan (alignment).")
    return perkataan_daripada_alignment(al)


async def main():
    manifest = []
    cursor = 0.0

    for i, scene in enumerate(SCENES_SCRIPT):
        out_mp3 = OUTPUT_DIR / f"{scene['id']}.mp3"
        print(f"Menjana suara: {scene['id']}...")
        tts_text = teks_untuk_tts(scene["text"])
        if ELEVENLABS_API_KEY:
            prev_t = teks_untuk_tts(SCENES_SCRIPT[i - 1]["text"]) if i > 0 else ""
            next_t = teks_untuk_tts(SCENES_SCRIPT[i + 1]["text"]) if i + 1 < len(SCENES_SCRIPT) else ""
            words = generate_elevenlabs(tts_text, out_mp3, prev_t, next_t)
        else:
            words = await generate_edge_tts(tts_text, out_mp3)
        words = pulihkan_ejaan(words)

        dur = get_duration(out_mp3)
        total_scene_dur = round(dur + scene["pad_after"], 3)
        manifest.append({
            "id": scene["id"],
            "title": scene["title"],
            "audio_file": str(out_mp3.relative_to(OUTPUT_DIR.parent)),
            "speech_duration": dur,
            "scene_duration": total_scene_dur,
            "start_time": round(cursor, 3),
            "end_time": round(cursor + total_scene_dur, 3),
            "script": scene["text"],      # ejaan untuk skrin/kapsyen (NeXsolve)
            "tts_text": tts_text,         # teks sebenar yang disebut (Next Solve)
            # Cap masa perkataan relatif kepada start_time babak ini.
            "words": words,
        })
        cursor = round(cursor + total_scene_dur, 3)

    # Cantum semua audio + pad senyap kepada satu trek induk voiceover_master.mp3.
    # apad=whole_dur memaksa setiap babak tepat sama dengan scene_duration dalam manifest,
    # jadi start_time setiap babak sepadan dengan audio sebenar (tiada drift kumulatif).
    filter_parts = []
    inputs = []
    for idx, item in enumerate(manifest):
        inputs.extend(["-i", str(OUTPUT_DIR.parent / item["audio_file"])])
        whole_ms = int(round(item["scene_duration"] * 1000))
        filter_parts.append(f"[{idx}:a]apad=whole_dur={whole_ms}ms[a{idx}]")
    concat_in = "".join(f"[a{i}]" for i in range(len(manifest)))
    filter_complex = ";".join(filter_parts) + f";{concat_in}concat=n={len(manifest)}:v=0:a=1[outa]"

    master_mp3 = OUTPUT_DIR / "voiceover_master.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", filter_complex, "-map", "[outa]",
         "-c:a", "libmp3lame", "-b:a", "192k", str(master_mp3)],
        check=True
    )

    manifest_path = OUTPUT_DIR / "voiceover_manifest.json"
    manifest_path.write_text(
        json.dumps({
            "voice": f"elevenlabs:{ELEVENLABS_VOICE_ID} model={ELEVENLABS_MODEL_ID} speed={ELEVENLABS_SPEED}" if ELEVENLABS_API_KEY else f"edge-tts:{VOICE_NAME} rate={RATE} pitch={PITCH}",
            "total_duration": round(cursor, 3),
            "master_audio": str(master_mp3.relative_to(OUTPUT_DIR.parent)),
            "scenes": manifest,
        }, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )

    print("\nRingkasan durasi setiap babak:")
    print(f"  {'Babak':<36} {'Mula':>8} {'Suara':>8} {'Babak':>8}")
    for item in manifest:
        m, s = divmod(item["start_time"], 60)
        print(f"  {item['id']:<36} {int(m):>2}:{s:05.2f} {item['speech_duration']:>7.2f}s {item['scene_duration']:>7.2f}s")
    print(f"\nSIAP! Jumlah durasi video + suara: {cursor:.2f} saat ({cursor/60:.2f} minit)")
    diff = cursor - TARGET_DURATION if TARGET_DURATION else 0.0
    if abs(diff) > 15:
        arah = "melebihi" if diff > 0 else "kurang daripada"
        print(f"AMARAN: {abs(diff):.1f}s {arah} sasaran {TARGET_DURATION:.0f}s. "
              f"Laraskan RATE (edge-tts) / ELEVENLABS_SPEED, atau ringkaskan teks babak.")
    print(f"Master audio : {master_mp3}")
    print(f"Manifest     : {manifest_path}")


if __name__ == "__main__":
    asyncio.run(main())
