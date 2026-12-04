"""Ketatkan jeda voiceover supaya video kekal bawah 5 minit, tanpa menjana semula suara.

Langkah:
  1. Setiap jeda antara perkataan yang lebih panjang daripada MAX_GAP dipendekkan
     (hanya bahagian yang benar-benar senyap dipotong, dengan fade 8 ms).
  2. Jeda yang terlalu rapat antara ayat (MIN_GAP) dipanjangkan dengan senyap; masa itu diambil
     daripada pad hujung babak, jadi sempadan babak tidak berubah.
  3. Jika jumlah masih melebihi TARGET, tempo boleh dinaikkan sedikit (TEMPO_MAX; kini 1.0 = pace asli).
  4. Cap masa perkataan dalam manifest dianjak dan diskala mengikut potongan yang sama,
     jadi animasi dan kapsyen kekal segerak.

Audio asal ElevenLabs disimpan di audio_scenes/raw_elevenlabs/ (sekali sahaja) dan sentiasa menjadi
sumber, jadi skrip ini boleh dijalankan berulang kali dengan tetapan berbeza.

Guna:  python3 tools/vo_tighten.py
"""
import json
import shutil
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VO = ROOT / "audio_scenes"
RAW = VO / "raw_elevenlabs"
SR = 44100

TARGET = 298.0          # jumlah durasi sasaran (saat)
# Jeda maksimum ikut tanda baca selepas perkataan (irama semula jadi):
GAP_SENTENCE = 0.65     # selepas . ! ?
GAP_CLAUSE = 0.45       # selepas , — : ;
MAX_GAP = 0.35          # di tengah frasa
KEEP_GAP = {            # jeda dramatik yang dikekalkan lebih panjang: (babak, perkataan sebelum jeda)
    ("scene_01_intro", "NeXsolve"): 0.85,
}
MIN_GAP = {             # ayat yang disambung terlalu rapat oleh suara: tambah senyap sehingga jeda ini
    ("scene_04_langkah1_pengadu", "awam"): 0.40,     # "... atau orang awam. | Kedua, ..."
    ("scene_04_langkah1_pengadu", "2010"): 0.40,     # "... PDPA 2010. | Tekan Hantar Aduan"
    ("scene_08_impak_outro", "Tepat"): 0.60,         # "Digital. Pantas. Tepat. | Layari ..."
}
# Senyap yang ditambah diambil daripada pad hujung babak, jadi sempadan babak (dan muzik) kekal.
PAD = {"scene_01_intro": 1.0, "scene_08_impak_outro": 2.0}  # senyap selepas babak
PAD_DEFAULT = 0.9
TEMPO_MAX = 1.0         # pace asli suara (tiada percepatan)
SIL_DB = -42.0          # bawah paras ini (relatif puncak) dikira senyap
FADE = 0.008


def load(p: Path) -> np.ndarray:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR),
                                   "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).copy()


def save(x: np.ndarray, p: Path, tempo: float):
    af = f"atempo={tempo:.5f}" if abs(tempo - 1) > 1e-4 else "anull"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", af, "-c:a", "libmp3lame", "-b:a", "192k", str(p)],
                   input=x.astype(np.float32).tobytes(), check=True)


def silent_mask(x: np.ndarray) -> tuple:
    hop = int(SR * 0.005)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (np.max(np.abs(x)) + 1e-9))
    return db < SIL_DB, hop


def gap_limits(scene: dict) -> list:
    """Had jeda selepas setiap perkataan, berdasarkan tanda baca dalam tts_text.
    Token sebutan (cth. "Next Solve") digabung semula seperti dalam generate_voiceover."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("gv", ROOT / "generate_voiceover.py")
    gv = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gv)
    toks = scene["tts_text"].split()
    pseudo = []
    for i, t in enumerate(toks):
        if any(ch.isalnum() for ch in t):
            pseudo.append({"word": t, "start": i, "end": i})
        elif pseudo:                       # token tanda baca sahaja (cth. "—")
            pseudo[-1]["dash"] = True
    merged = gv.pulihkan_ejaan(pseudo)
    lims = []
    for m in merged:
        last = toks[int(m["end"])]
        if last[-1] in ".!?":
            lims.append(GAP_SENTENCE)
        elif last[-1] in ",:;" or m.get("dash"):
            lims.append(GAP_CLAUSE)
        else:
            lims.append(MAX_GAP)
    if len(lims) != len(scene["words"]):
        raise SystemExit(f"{scene['id']}: {len(lims)} token vs {len(scene['words'])} perkataan")
    return lims


def plan_cuts(scene: dict, x: np.ndarray) -> list:
    """Pulangkan senarai (mula, tamat) dalam saat untuk dibuang."""
    sil, hop = silent_mask(x)
    w = scene["words"]
    lims = gap_limits(scene)
    cuts = []
    for i in range(len(w) - 1):
        a, b = w[i]["end"], w[i + 1]["start"]
        keep = KEEP_GAP.get((scene["id"], w[i]["word"]), lims[i])
        if b - a <= keep + 0.02:
            continue
        # larian senyap terpanjang di dalam jeda
        fa, fb = int(a * SR / hop), int(b * SR / hop)
        best, run_s = (0, 0), None
        for f in range(fa, min(fb, len(sil))):
            if sil[f]:
                run_s = f if run_s is None else run_s
                if f - run_s + 1 > best[1] - best[0]:
                    best = (run_s, f + 1)
            else:
                run_s = None
        s0, s1 = best[0] * hop / SR, best[1] * hop / SR
        avail = (s1 - s0) - 0.06            # tinggalkan 30 ms senyap di setiap tepi
        remove = min((b - a) - keep, avail)
        if remove <= 0.02:
            continue
        mid = (s0 + s1) / 2
        cuts.append((mid - remove / 2, mid + remove / 2))
    return cuts


def plan_inserts(scene: dict, x: np.ndarray) -> list:
    """Pulangkan senarai (kedudukan, durasi, indeks perkataan) senyap yang perlu ditambah."""
    sil, hop = silent_mask(x)
    w = scene["words"]
    out = []
    for i in range(len(w) - 1):
        want = MIN_GAP.get((scene["id"], w[i]["word"].strip(".,")))
        if want is None:
            continue
        # cap masa penjajaran kurang tepat di sempadan perkataan: cari senyap antara
        # separuh akhir perkataan ini dan awal perkataan seterusnya
        fa = int((w[i]["start"] + 0.5 * (w[i]["end"] - w[i]["start"])) * SR / hop)
        fb = min(int((w[i + 1]["start"] + 0.03) * SR / hop), len(sil))
        best, run_s = (fa, fa), None
        for f in range(fa, fb):
            if sil[f]:
                run_s = f if run_s is None else run_s
                if f - run_s + 1 > best[1] - best[0]:
                    best = (run_s, f + 1)
            else:
                run_s = None
        s0, s1 = best[0] * hop / SR, best[1] * hop / SR
        add = round(want - (s1 - s0), 3)
        if add > 0.02:
            out.append(((s0 + s1) / 2, add, i))
    return out


def apply_cuts(x: np.ndarray, cuts: list, inserts: list = ()) -> np.ndarray:
    nf = int(FADE * SR)
    ramp = np.linspace(1, 0, nf, dtype=np.float32)
    parts, pos = [], 0
    ops = sorted([(c0, c1, 0.0) for c0, c1 in cuts] + [(p, p, d) for p, d, _ in inserts])
    for c0, c1, add in ops:
        i0, i1 = int(c0 * SR), int(c1 * SR)
        seg = x[pos:i0].copy()
        if len(seg) > nf:
            seg[-nf:] *= ramp
        parts.append(seg)
        if add:
            parts.append(np.zeros(int(round(add * SR)), dtype=np.float32))
        pos = i1
        nxt = x[pos:pos + nf].copy()
        x = x.copy()
        x[pos:pos + nf] = nxt * ramp[::-1][: len(nxt)]
    parts.append(x[pos:])
    return np.concatenate(parts)


def remap(t: float, cuts: list, tempo: float) -> float:
    removed = 0.0
    for c0, c1 in cuts:
        if t >= c1:
            removed += c1 - c0
        elif t > c0:
            removed += t - c0
    return round((t - removed) / tempo, 3)


def main():
    man_p = VO / "voiceover_manifest.json"
    # Manifest terus daripada generate_voiceover.py (belum diketatkan) -> simpan sebagai audio asal baharu.
    fresh = "jeda≤" not in json.loads(man_p.read_text()).get("voice", "")
    if fresh or not RAW.exists():
        shutil.rmtree(RAW, ignore_errors=True)
        RAW.mkdir(parents=True)
        for f in VO.glob("scene_*.mp3"):
            shutil.copy2(f, RAW / f.name)
        shutil.copy2(man_p, RAW / man_p.name)
    man = json.loads((RAW / man_p.name).read_text())

    work = []
    for sc in man["scenes"]:
        x = load(RAW / Path(sc["audio_file"]).name)
        cuts = plan_cuts(sc, x)
        ins = plan_inserts(sc, x)
        y = apply_cuts(x, cuts, ins)
        work.append((sc, cuts, ins, y))

    def pad_of(sc, ins):
        return max(0.3, PAD.get(sc["id"], PAD_DEFAULT) - sum(d for _, d, _ in ins))

    speech = sum(len(y) / SR for *_, y in work)
    pads = sum(pad_of(sc, ins) for sc, _, ins, _ in work)
    tempo = min(TEMPO_MAX, max(1.0, speech / (TARGET - pads)))
    print(f"Ucapan selepas potong jeda: {speech:.2f}s · pad {pads:.1f}s · tempo {tempo:.4f}")

    cursor, scenes = 0.0, []
    for sc, cuts, ins, y in work:
        out = VO / Path(sc["audio_file"]).name
        save(y, out, tempo)
        dur = round(float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)])), 3)
        pad = pad_of(sc, ins)
        # Senyap tambahan menganjak setiap perkataan SELEPAS perkataan i (ikut susunan, bukan masa:
        # cap masa penjajaran boleh bermula beberapa ms sebelum titik sisipan sebenar).
        words = []
        for k, w in enumerate(sc["words"]):
            add = sum(d for _, d, i in ins if k > i) / tempo
            words.append({"word": w["word"], "start": round(remap(w["start"], cuts, tempo) + add, 3),
                          "end": round(remap(w["end"], cuts, tempo) + add, 3)})
        for p, d, i in ins:                       # perkataan sebelum senyap tamat sebelum senyap itu
            at = remap(p, cuts, tempo) + sum(dd for _, dd, j in ins if j < i) / tempo
            words[i]["end"] = round(min(words[i]["end"], at), 3)
            words[i + 1]["start"] = round(max(words[i + 1]["start"], at + d / tempo), 3)
        total = round(dur + pad, 3)
        scenes.append({**sc, "speech_duration": dur, "scene_duration": total,
                       "start_time": round(cursor, 3), "end_time": round(cursor + total, 3), "words": words})
        extra = f" · +{sum(d for _, d, _ in ins):.2f}s jeda ditambah" if ins else ""
        print(f"  {sc['id']:<36} {len(cuts):>2} jeda dipendekkan{extra} · {sc['speech_duration']:6.2f}s → {dur:6.2f}s")
        cursor = round(cursor + total, 3)

    # trek induk: setiap babak dipad tepat kepada scene_duration
    inputs, fp = [], []
    for i, sc in enumerate(scenes):
        inputs += ["-i", str(ROOT / sc["audio_file"])]
        fp.append(f"[{i}:a]apad=whole_dur={int(round(sc['scene_duration'] * 1000))}ms[a{i}]")
    fc = ";".join(fp) + ";" + "".join(f"[a{i}]" for i in range(len(scenes))) + \
        f"concat=n={len(scenes)}:v=0:a=1[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[o]",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(VO / "voiceover_master.mp3")], check=True)

    man.update({"total_duration": round(cursor, 3), "scenes": scenes,
                "voice": man.get("voice", "") + f" · jeda≤{GAP_SENTENCE}/{GAP_CLAUSE}/{MAX_GAP}s · tempo {tempo:.3f}"})
    man_p.write_text(json.dumps(man, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Jumlah: {cursor:.2f}s ({cursor / 60:.2f} minit)")


if __name__ == "__main__":
    main()
