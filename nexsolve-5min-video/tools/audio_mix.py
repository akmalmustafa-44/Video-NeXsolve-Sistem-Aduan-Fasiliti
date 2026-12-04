#!/usr/bin/env python3
"""Campuran audio NeXsolve:

  1. SFX diletakkan tepat pada masa perkataan dalam audio_scenes/voiceover_manifest.json.
     Whoosh, impak, riser dan kilauan guna sampel ElevenLabs dalam assets/sfx/ jika ada;
     klik UI, tik, pop, ping dan loceng disintesis.
  2. BGM: lagu ElevenLabs (music/nexsolve_bgm_el_v3.mp3, seksyen ikut babak — lihat
     tools/music_plan.py). Jika fail tiada, BGM korporat 124 BPM disintesis sebagai sandaran.
  3. ffmpeg: VO dinormalkan, BGM di-duck dengan sidechaincompress (dikawal VO),
     dicampur bersama SFX, kemudian loudnorm dua laluan ke -14 LUFS / -1.5 dBTP.

Guna: python3 tools/audio_mix.py   -> audio_mix/mix_final.wav (+ stem)
"""
import json, subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio_mix'
SR = 48000
rng = np.random.default_rng(20261203)

man = json.loads((ROOT / 'audio_scenes/voiceover_manifest.json').read_text())
TOTAL = man['total_duration']
N = int((TOTAL + 1.0) * SR)
SC = man['scenes']


def norm(s):
    return ''.join(ch for ch in s.lower() if ch.isalnum())


def b(i, word, nth=0):
    """Masa mutlak perkataan ke-nth (padanan awalan, sama seperti makeBeats dalam lib.js)."""
    k, c = norm(word), 0
    for w in SC[i]['words']:
        if norm(w['word']).startswith(k):
            if c == nth:
                return SC[i]['start_time'] + w['start']
            c += 1
    raise KeyError(f'{word}#{nth} tiada dalam babak {i + 1}')


def S(i):
    return SC[i]['start_time']


def E(i):
    return SC[i]['start_time'] + SC[i]['scene_duration']


# ------------------------------------------------------------------ penjana bunyi
def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)


def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1, f2], 'band', fs=SR, output='sos'), x)


def whoosh(dur=0.5, lo=300, hi=5000, pan_sweep=True, peak=0.6):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    # sapuan jalur: campur 3 jalur dengan pemudaran silang mengikut masa
    bands = [bp(noise, lo, lo * 3), bp(noise, lo * 3, hi / 2), bp(noise, hi / 2, hi)]
    w = [np.clip(1 - np.abs(t - c) / 0.45, 0, 1) for c in (0.15, 0.5, 0.85)]
    x = sum(bb * ww for bb, ww in zip(bands, w))
    e = np.sin(np.pi * np.clip(t / peak, 0, 1) / 2) ** 2 * np.where(t < peak, 1, np.exp(-(t - peak) * 7))
    x = x * e
    x /= np.max(np.abs(x)) + 1e-9
    if pan_sweep:
        pan = np.linspace(-0.8, 0.8, n)
    else:
        pan = np.zeros(n)
    return np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1)


def click(level=1.0):
    n = int(0.05 * SR)
    noise = hp(rng.standard_normal(n), 2500) * env_exp(n, 0.002)
    tone = np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * env_exp(n, 0.008)
    x = 0.6 * noise + 0.5 * tone
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def tick(level=1.0, f=3200):
    n = int(0.03 * SR)
    x = bp(rng.standard_normal(n), f * 0.7, min(f * 1.5, 20000)) * env_exp(n, 0.003)
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def pop(f0=620, f1=320, level=1.0):
    n = int(0.16 * SR)
    tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt / 0.03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env_exp(n, 0.05)
    x[:200] *= np.linspace(0, 1, 200)
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def tone(freq, dur, tau, partials=((1, 1.0), (2, 0.25)), attack=0.004):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * freq * m * tt) for m, a in partials)
    e = env_exp(n, tau)
    na = int(attack * SR)
    e[:na] *= np.linspace(0, 1, na)
    return x * e


def ping(level=1.0, f1=1568.0, f2=2093.0):
    a = tone(f1, 0.6, 0.18)
    bb = tone(f2, 0.7, 0.22)
    n = int(0.09 * SR)
    x = np.zeros(len(bb) + n)
    x[:len(a)] += a
    x[n:n + len(bb)] += bb
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def bell(freq, level=1.0):
    x = tone(freq, 1.4, 0.45, partials=((1, 1.0), (2.76, 0.32), (5.4, 0.12), (2, 0.2)))
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def boom(level=1.0):
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    f = 44 + 70 * np.exp(-tt / 0.06)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.28)
    tr = lp(rng.standard_normal(n), 1800) * env_exp(n, 0.012) * 0.5
    x = x + tr
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def riser(dur=1.2, level=1.0):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    bands = [bp(noise, 300, 900), bp(noise, 900, 3000), bp(noise, 3000, 9000)]
    w = [np.clip(1 - t * 1.6, 0, 1), np.clip(1 - np.abs(t - 0.5) * 2.2, 0, 1), np.clip(t * 1.6 - 0.6, 0, 1)]
    x = sum(bb * ww for bb, ww in zip(bands, w)) * (t ** 2)
    x /= np.max(np.abs(x)) + 1e-9
    return np.stack([x, x], 1) * level


def shimmer(level=1.0, dur=1.0):
    n = int(dur * SR)
    x = np.zeros(n)
    notes = [2093, 2637, 3136, 3951, 4186, 3136, 2637]
    for k, f in enumerate(notes):
        st = int(k * 0.09 * SR)
        tn = tone(f, dur - k * 0.09, 0.25, partials=((1, 1.0),))
        x[st:st + len(tn)] += tn[: n - st] * (0.9 - k * 0.08)
    x /= np.max(np.abs(x))
    return np.stack([x * 0.9, x], 1) * level


def strike(level=1.0):
    n = int(0.22 * SR)
    t = np.linspace(0, 1, n)
    x = bp(rng.standard_normal(n), 1500, 5000) * np.sin(np.pi * t) ** 0.6
    x /= np.max(np.abs(x))
    return np.stack([x, x], 1) * level


def db(v):
    return 10 ** (v / 20)


# ------------------------------------------------------------------ sampel ElevenLabs (jika ada)
SFX_DIR = ROOT / 'assets/sfx'


def decode(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '2', '-ar', str(SR),
                                   '-f', 'f32le', '-'])
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(float)


def sample(name):
    p = SFX_DIR / f'{name}.mp3'
    if not p.exists():
        return None
    x = decode(p)
    pk = np.max(np.abs(x)) + 1e-9
    on = np.argmax(np.max(np.abs(x), 1) > pk * 0.01)          # buang senyap di depan
    x = x[max(0, on - int(0.002 * SR)):] / pk
    nf = int(0.01 * SR)
    x[-nf:] *= np.linspace(1, 0, nf)[:, None]
    return x


_S = {k: sample(k) for k in ('whoosh_fast', 'whoosh_deep', 'impact', 'riser', 'sparkle')}
_synth_boom, _synth_riser, _synth_shimmer = boom, riser, shimmer


def boom(level=1.0):
    return _S['impact'] * level if _S['impact'] is not None else _synth_boom(level)


def riser(dur=1.2, level=1.0):
    x = _S['riser']
    if x is None:
        return _synth_riser(dur, level)
    x = x[-int(dur * SR):].copy()                              # puncak riser di hujung
    nf = int(0.15 * SR)
    x[:nf] *= np.linspace(0, 1, nf)[:, None]
    return x * level


def shimmer(level=1.0, dur=1.0):
    x = _S['sparkle']
    if x is None:
        return _synth_shimmer(level, dur)
    x = x[:int(dur * SR)].copy()
    nf = int(0.12 * SR)
    x[-nf:] *= np.linspace(1, 0, nf)[:, None]
    return x * level


# ------------------------------------------------------------------ peletakan SFX
sfx = np.zeros((N, 2))


def put(t, snd, gain_db=0.0, center=False):
    if t is None:
        return
    st = int((t - (len(snd) / SR / 2 if center else 0)) * SR)
    if st < 0:
        snd = snd[-st:]
        st = 0
    en = min(N, st + len(snd))
    sfx[st:en] += snd[: en - st] * db(gain_db)


def typing(t0, t1, nchar, gain=-30):
    for k in range(nchar):
        put(t0 + (t1 - t0) * k / max(1, nchar), tick(1.0, 2600 + (k % 3) * 500), gain + (k % 2) * -2)


W = _S['whoosh_fast'] if _S['whoosh_fast'] is not None else whoosh(0.5)
WL = whoosh(0.4, 400, 6000)          # whoosh ringan (kerap) kekal sintesis supaya tidak berulang-ulang
WD = _S['whoosh_deep'] if _S['whoosh_deep'] is not None else whoosh(0.7, 150, 2500, pan_sweep=False, peak=0.5)

# Peralihan sebat (sempadan babak 1>2, 3>4, 5>6, 6>7, 7>8)
for i in (1, 3, 5, 6, 7):
    put(S(i), W, -15, center=True)

# Babak 1
HERO = b(0, 'Memperkenalkan') - 0.35
put(HERO - 1.2, riser(1.2), -24)
put(HERO, WD, -14)
put(HERO + 0.05, boom(), -16)
put(b(0, 'NeXsolve') + 0.5, pop(700, 350), -20)
put(b(0, 'Kumpulan') - 0.1, pop(560, 280), -21)
put(b(0, 'kepantasan') - 0.3, WL, -22)

# Babak 2
for w, d in (('borang', -0.2), ('Kelewatan', -0.2), ('risiko', -0.2)):
    put(b(1, w) + d, pop(480, 260), -22)
put(b(1, 'berselerak') + 0.45, strike(), -23)
put(b(1, 'pemantauan') + 0.5, strike(), -23)
put(b(1, 'Aduan', 1) - 0.35, WD, -18)
for w, d in (('tercicir', -0.1), ('status', -0.05), ('terjejas', -0.25)):
    put(b(1, w) + d, boom(), -22)
put(b(1, 'Persoalannya') - 0.3, W, -16)
put(b(1, 'ekosistem') - 0.25, shimmer(), -22)
for w in ('pantas', 'telus', 'berakauntabiliti'):
    put(b(1, w) - 0.1, pop(820, 420), -21)
put(E(1) - 0.62, WD, -17)

# Babak 3
put(b(2, 'diadaptasi'), WL, -24)
for w in ('pusat', 'pasar', 'taman'):
    put(b(2, w) - 0.25, pop(620, 300), -20)
put(b(2, 'Menara') - 0.45, WD, -17)
for k in range(7):
    put(b(2, 'tujuh') + k * 0.09, tick(1.0, 3000 + k * 150), -26)
put(b(2, 'dibina'), pop(760, 380), -19)

# Babak 4
put(b(3, 'pengadu') - 0.2, WL, -18)
put(b(3, 'QR') + 0.3, ping(1.0, 1318, 1760), -23)
typing(b(3, 'nexsolve.my') - 0.1, b(3, 'nexsolve.my') + 0.9, 11)
for w, nth in (('Pertama', 1), ('Kedua', 0), ('Ketiga', 0), ('Keempat', 0), ('Kelima', 0), ('Data', 0)):
    put(b(3, w, nth) - 0.3, WL, -25)
put(b(3, 'agensi'), click(), -20)
typing(b(3, 'lokasi'), b(3, 'lokasi') + 1.6, 21)
for w in ('paip', 'elektrik', 'penyaman', 'struktur', 'lain-lain'):
    put(b(3, w) - 0.1, pop(700, 350), -24)
typing(b(3, 'tulis'), b(3, 'tulis') + 0.9, 21)
put(b(3, 'muat') + 1.8, ping(1.0, 1568, 2093), -24)
typing(b(3, 'masukkan'), b(3, 'masukkan') + 0.9, 10)
typing(b(3, 'alamat'), b(3, 'alamat') + 0.9, 17)
put(b(3, 'dilindungi'), click(), -24)
put(b(3, 'PDPA') - 0.4, shimmer(), -22)
CLICK = b(3, 'Hantar') + 0.25
put(CLICK - 1.3, riser(1.3), -20)
put(CLICK, click(), -16)
put(CLICK + 0.05, WD, -13)
put(CLICK + 0.05, boom(), -13)
for w, nth in (('dua', 0), ('kosong', 0), ('dua', 1), ('enam', 1), ('satu', 0), ('tujuh', 0), ('lapan', 0)):
    put(b(3, w, nth) - 0.15, tick(1.0, 2200), -22)
dj = b(3, 'dijana') - 0.1
for k, f in enumerate((1047, 1319, 1568)):
    put(dj + k * 0.06, bell(f), -24)
put(b(3, 'terus', 1) + 0.1, ping(1.0, 1568, 2093), -19)
put(b(3, 'terus', 1) + 0.45, ping(1.0, 1760, 2349), -19)

# Babak 5
put(S(4) + 0.05, WD, -18)
typing(b(4, 'Pegawai') + 0.1, b(4, 'Pegawai') + 1.1, 10)
put(b(4, 'log'), click(), -19)
put(b(4, 'masuk'), WL, -22)
put(b(4, 'sembilan') - 0.6, riser(0.9), -26)
put(b(4, 'sembilan'), pop(640, 320), -22)
for k in range(6):
    put(b(4, 'seratus') + k * 0.07, tick(1.0, 2800 + k * 200), -24)
put(b(4, 'Setiap') - 0.4, WL, -20)
for k in range(5):
    put(b(4, 'lima') + k * 0.35, tick(1.0, 2400), -24)
put(b(4, 'Melalui'), pop(560, 300), -20)
put(b(4, 'Faiz') - 0.55, click(), -20)
put(b(4, 'menetapkan') + 0.75, click(), -20)
for w in ('Tinggi', 'Sederhana', 'Rendah'):
    put(b(4, w) - 0.05, pop(700, 380), -22)
put(b(4, 'e-mel'), ping(1.0, 1568, 2093), -19)
put(b(4, 'WhatsApp'), ping(1.0, 1760, 2349), -19)

# Babak 6
put(S(5) + 0.2, shimmer(dur=1.2), -26)
put(b(5, 'Selepas') - 0.2, WL, -19)
put(b(5, 'memuat') + 2.6, ping(1.0, 1568, 2093), -24)
put(b(5, 'mengesahkan') - 0.1, pop(760, 380), -20)
put(b(5, 'Eksekutif') - 0.3, WL, -19)
put(b(5, 'Tutup'), click(), -17)
put(b(5, 'Tutup') + 0.45, ping(1.0, 1319, 1760), -22)
put(b(5, 'Pengadu') - 0.35, WL, -19)
for k, f in enumerate((1047, 1175, 1319, 1568, 2093)):
    put(b(5, 'satu') + k * 0.17, bell(f), -21)
put(b(5, 'Setiap') - 0.3, WD, -18)
for w in ('seratus', 'purata', 'dua'):
    put(b(5, w) - 0.3, pop(680, 340), -21)

# Babak 7
put(b(6, 'NeXsolve') - 0.3, WD, -18)
put(b(6, 'tandatangan'), tick(1.0, 2000), -22)
put(b(6, 'klik'), click(), -16)
put(b(6, 'klik') + 0.3, pop(760, 380), -20)
put(b(6, 'paparan') - 0.3, W, -18)
put(b(6, 'Tab') - 0.3, WL, -21)
put(b(6, 'Tab', 1) - 0.3, WL, -21)
put(b(6, 'rekod') - 0.2, riser(1.0), -28)
put(b(6, 'seratus') - 0.2, shimmer(), -21)

# Babak 8
for w in ('mengurangkan', 'menghapuskan', 'sambil'):
    put(b(7, w) - 0.3, pop(520, 260), -18)
for w, nth in (('ESG', 0), ('sembilan', 1), ('belas', 0)):
    put(b(7, w, nth) - 0.1, tick(1.0, 3000), -23)
for w, nth in (('Digital', 1), ('Pantas', 0), ('Tepat', 0)):
    put(b(7, w, nth) - 0.3, WD, -17)
    put(b(7, w, nth) - 0.1, boom(), -14)
END = b(7, 'Layari') - 0.45
put(END, WD, -16)
put(END + 0.2, shimmer(dur=1.4), -20)
typing(b(7, 'www'), b(7, 'www') + 1.1, 15, -32)
put(b(7, 'NeXsolve', 1) - 0.2, bell(784), -24)

# ------------------------------------------------------------------ BGM 124 BPM
BGM_FILE = ROOT / 'music/nexsolve_bgm_el_v3.mp3'
if BGM_FILE.exists():
    bgm = np.zeros((N, 2))
    _m = decode(BGM_FILE)[:N]
    bgm[:len(_m)] = _m
    tt = np.arange(N) / SR
    bgm *= np.clip((TOTAL - tt) / 1.0, 0, 1)[:, None]   # pudar seiring kad hitam
else:
    BPM = 124
    BEAT = 60 / BPM
    BAR = 4 * BEAT
    bgm = np.zeros((N, 2))
    A4 = 440.0


    def hz(m):
        return A4 * 2 ** ((m - 69) / 12)


    # Am - F - C - G (i - VI - III - VII), suara pad dalam oktaf tengah
    CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 60, 64, 67], [55, 59, 62, 67]]
    ROOTS = [45, 41, 48, 43]


    def auto(points):
        """Automasi linear sepanjang garis masa: [(masa, nilai), ...] -> fungsi t -> nilai."""
        ts = np.array([p[0] for p in points]); vs = np.array([p[1] for p in points])
        return lambda t: np.interp(t, ts, vs)


    # Susunan ikut babak (0..1)
    PAD = auto([(0, .55), (S(1), .5), (S(2), .55), (S(7) + 17, .7), (E(7) - 2, .6), (E(7), 0)])
    PLUCK = auto([(0, 0), (HERO - 0.5, 0), (HERO, .55), (S(1) - .5, .5), (S(1), .15), (S(2) - 1, .15), (S(2), .6), (S(7) + 17, .7), (E(7) - 1.5, .4), (E(7), 0)])
    BASS = auto([(0, 0), (HERO, 0), (HERO + .5, .5), (S(1), .55), (S(2), .7), (E(7) - 3, .6), (E(7) - 1, 0)])
    KICK = auto([(0, 0), (S(2) - .3, 0), (S(2), .8), (S(4), .85), (S(5), .8), (S(7) + 17.2, .9), (S(7) + 21, .0), (E(7), 0)])
    HAT = auto([(0, 0), (S(2) - .3, 0), (S(2), .5), (S(7) + 17.2, .6), (S(7) + 21, 0), (E(7), 0)])

    nbars = int(np.ceil((TOTAL + 1) / BAR))
    for bi in range(nbars):
        t0 = bi * BAR
        ci = bi % 4
        # pad: 4 suara, harmonik terhad (lembut), serangan/lepasan bertindih
        n = int((BAR + 0.8) * SR)
        tt = np.arange(n) / SR
        env = np.minimum(1, tt / 0.35) * np.where(tt < BAR, 1, np.exp(-(tt - BAR) / 0.25))
        padv = np.zeros(n)
        for m in CHORDS[ci]:
            f = hz(m)
            for h, a in ((1, 1.0), (2, 0.32), (3, 0.14), (4, 0.06)):
                padv += a * np.sin(2 * np.pi * f * h * tt + h) * (1 + 0.003 * np.sin(2 * np.pi * 0.3 * tt))
        padv *= env / 4
        st = int(t0 * SR); en = min(N, st + n)
        g = PAD(t0) * 0.16
        bgm[st:en, 0] += padv[: en - st] * g
        bgm[st:en, 1] += padv[: en - st] * g * 0.92
        # bass: lapan-not punca, deraian pendek
        for k in range(8):
            ts = t0 + k * BEAT / 2
            if ts >= TOTAL:
                break
            m = ROOTS[ci] - (0 if k % 2 == 0 else -12)
            tn = tone(hz(m), BEAT / 2, 0.11, partials=((1, 1.0), (2, 0.35), (3, 0.1)))
            s2 = int(ts * SR); e2 = min(N, s2 + len(tn))
            bgm[s2:e2] += np.stack([tn, tn], 1)[: e2 - s2] * BASS(ts) * 0.13
        # pluck arpeggio 16-not
        arp = CHORDS[ci] + [CHORDS[ci][1] + 12, CHORDS[ci][2] + 12, CHORDS[ci][3] + 12, CHORDS[ci][2] + 12]
        for k in range(16):
            ts = t0 + k * BEAT / 4
            if ts >= TOTAL:
                break
            m = arp[(k * 3) % len(arp)] + 12
            tn = tone(hz(m), 0.3, 0.07, partials=((1, 1.0), (2, 0.4), (3, 0.12)))
            pan = 0.35 * (1 if k % 2 else -1)
            s2 = int(ts * SR); e2 = min(N, s2 + len(tn))
            gl = PLUCK(ts) * 0.07 * (1.0 if k % 4 == 0 else 0.7)
            bgm[s2:e2, 0] += tn[: e2 - s2] * gl * (1 - pan)
            bgm[s2:e2, 1] += tn[: e2 - s2] * gl * (1 + pan)
        # kick + hi-hat
        for k in range(4):
            ts = t0 + k * BEAT
            if ts >= TOTAL:
                break
            kv = KICK(ts)
            if kv > 0.01:
                nk = int(0.3 * SR); tk = np.arange(nk) / SR
                f = 48 + 90 * np.exp(-tk / 0.035)
                kx = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(nk, 0.12)
                s2 = int(ts * SR); e2 = min(N, s2 + nk)
                bgm[s2:e2] += np.stack([kx, kx], 1)[: e2 - s2] * kv * 0.32
            hv = HAT(ts + BEAT / 2)
            if hv > 0.01:
                nh = int(0.06 * SR)
                hx = hp(rng.standard_normal(nh), 7000) * env_exp(nh, 0.012)
                s2 = int((ts + BEAT / 2) * SR); e2 = min(N, s2 + nh)
                bgm[s2:e2, 0] += hx[: e2 - s2] * hv * 0.05
                bgm[s2:e2, 1] += hx[: e2 - s2] * hv * 0.06

    # pengepam lembut seiring kick (gaya sidechain dalaman)
    tt = np.arange(N) / SR
    pump = 1 - 0.18 * np.exp(-((tt % BEAT) / 0.09)) * KICK(tt)
    bgm *= pump[:, None]
    # pudar akhir seiring kad hitam
    fade = np.clip((TOTAL - tt) / 1.2, 0, 1)
    bgm *= fade[:, None]
    bgm = lp(bgm.T, 11000).T


# ------------------------------------------------------------------ tulis stem + ffmpeg
def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


OUT.mkdir(exist_ok=True)
pk = max(np.max(np.abs(sfx)), 1e-9)
if pk > 0.98:
    sfx *= 0.98 / pk
write_wav(OUT / 'sfx.wav', sfx)
bgm *= 0.5 / max(np.max(np.abs(bgm)), 1e-9)
write_wav(OUT / 'bgm.wav', bgm)
print('stem ditulis:', OUT / 'sfx.wav', OUT / 'bgm.wav')

VO = ROOT / 'audio_scenes/voiceover_master.mp3'
# Lagu ElevenLabs: muzik ~17 dB di bawah suara semasa VO, naik semula dengan ketara di jeda (diukur).
BG_I, SC_THR, SC_RATIO = (-19, 0.025, 4.5) if BGM_FILE.exists() else (-24, 0.015, 6)
# BGM: aras asas ~ -24 LUFS; sidechain menekan ~8 dB semasa VO (ruang muzik naik semasa jeda/penutup)
# apad: loudnorm dinamik menahan ~3 s lookahead; tanpa senyap tambahan selepas hujung input,
# 3 s terakhir suara (ayat penutup "... SSM Negeri Perak") belum keluar apabila -t TOTAL memotong.
graph = (
    f"[0:a]aresample={SR},aformat=channel_layouts=stereo,apad=pad_dur=5,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[vo][key];"
    f"[2:a]apad=pad_dur=5,loudnorm=I={BG_I}:TP=-6:LRA=12[bg];"
    f"[bg][key]sidechaincompress=threshold={SC_THR}:ratio={SC_RATIO}:attack=20:release=420:makeup=1[duck];"
    f"[1:a]volume=0dB[fx];"
    f"[vo][fx][duck]amix=inputs=3:normalize=0:duration=longest[mix]"
)
pre = OUT / 'mix_pre.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(VO), '-i', str(OUT / 'sfx.wav'), '-i', str(OUT / 'bgm.wav'),
                '-filter_complex', graph, '-map', '[mix]', '-t', f'{TOTAL:.3f}', '-ar', str(SR), str(pre)], check=True)
# loudnorm dua laluan -> -14 LUFS, -1.5 dBTP
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(pre), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True)
js = r.stderr[r.stderr.rindex('{'): r.stderr.rindex('}') + 1]
m = json.loads(js)
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', af, '-ar', str(SR), str(OUT / 'mix_final.wav')], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(OUT / 'mix_final.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True)
tail = r.stderr[r.stderr.rindex('Summary:'):]
print(tail)
