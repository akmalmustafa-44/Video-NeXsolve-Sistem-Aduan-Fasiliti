"""Semak setiap beat animasi/SFX/muzik terhadap naskhah dalam generate_voiceover.py.

Beat ialah panggilan b('perkataan', nth) dalam src/scenes/actN.js, serta b(i, 'perkataan', nth)
dalam tools/audio_mix.py dan tools/music_plan.py. Padanan = awalan perkataan (huruf kecil,
tanpa tanda baca) seperti makeBeats dalam src/lib.js.

Guna:
  python3 tools/check_beats.py                 # semak naskhah semasa
  python3 tools/check_beats.py --banding X.json  # bandingkan konteks dengan manifest lama
"""
import importlib.util
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    return "".join(ch for ch in w if ch.isalnum())


def tokens_from_text(text):
    out = []
    for t in text.split():
        t = t.strip(".,!?;:\"'()[]{}…—–-«»“”‘’")
        if re.search(r"\w", t):
            out.append(t)
    return out


def find(tokens, q, nth=0):
    k, c = norm(q), 0
    for i, t in enumerate(tokens):
        if norm(t).startswith(k):
            if c == nth:
                return i
            c += 1
    return None


def beat_calls_all():
    calls = []
    for f in sorted((ROOT / "src/scenes").glob("act*.js")):
        i = int(re.search(r"act(\d)", f.name).group(1)) - 1
        src = f.read_text()
        for m in re.finditer(r"(?<![\w.])b(?:\.end)?\(\s*'([^']+)'\s*(?:,\s*(\d+))?\s*\)", src):
            calls.append((i, m.group(1), int(m.group(2) or 0), f.name))
        for m in re.finditer(r"beat:\s*'([^']+)'", src):
            calls.append((i, m.group(1), 0, f.name))
    for f in (ROOT / "tools/audio_mix.py", ROOT / "tools/music_plan.py"):
        src = f.read_text()
        for m in re.finditer(r"\bb\(\s*(\d)\s*,\s*'([^']+)'\s*(?:,\s*(\d+))?\s*\)", src):
            calls.append((int(m.group(1)), m.group(2), int(m.group(3) or 0), f.name))
        # gelung: for w, nth in (('Pertama', 1), ...) / for w in ('a', 'b')  -> b(i, w[, nth])
        for m in re.finditer(r"for w(?:, (?:nth|d))? in \((.*?)\):\n\s+put\(b\((\d), w(, nth)?\)", src, re.S):
            i = int(m.group(2))
            for t in re.finditer(r"\('([^']+)',\s*(-?[\d.]+)\)|'([^']+)'", m.group(1)):
                if t.group(1):
                    nth = int(float(t.group(2))) if m.group(3) else 0
                    calls.append((i, t.group(1), nth, f.name))
                else:
                    calls.append((i, t.group(3), 0, f.name))
    return sorted(set(calls))


def load_script():
    spec = importlib.util.spec_from_file_location("gv", ROOT / "generate_voiceover.py")
    gv = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gv)
    return [tokens_from_text(s["text"]) for s in gv.SCENES_SCRIPT]


def ctx(tokens, i, r=3):
    return " ".join(tokens[max(0, i - r):i]) + " [" + tokens[i] + "] " + " ".join(tokens[i + 1:i + 1 + r])


def main():
    new = load_script()
    old = None
    if "--banding" in sys.argv:
        man = json.loads(Path(sys.argv[sys.argv.index("--banding") + 1]).read_text())
        old = [[w["word"] for w in s["words"]] for s in man["scenes"]]
    bad = 0
    for i, q, nth, src in beat_calls_all():
        j = find(new[i], q, nth)
        line = f"babak {i + 1} {q!r}#{nth} ({src}): "
        if j is None:
            bad += 1
            print("TIADA  " + line)
            continue
        if old is not None:
            jo = find(old[i], q, nth)
            co = ctx(old[i], jo) if jo is not None else "-"
            cn = ctx(new[i], j)
            if jo is None or old[i][jo].lower() != new[i][j].lower() or \
                    [norm(x) for x in old[i][jo - 1:jo + 2]] != [norm(x) for x in new[i][j - 1:j + 2]]:
                print("UBAH   " + line + f"\n         lama: {co}\n         baru: {cn}")
    print(f"\n{len(beat_calls_all())} beat disemak, {bad} tiada.")
    for i, t in enumerate(new):
        print(f"babak {i + 1}: {len(t)} perkataan")
    return bad


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
