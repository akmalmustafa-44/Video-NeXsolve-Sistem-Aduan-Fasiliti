"""Procedural 128 BPM score + SFX for the NeXsolve film (120.000 s).

Reads the cue sheet exported from plan.js (same beat grid as the picture),
synthesises music and sound effects with numpy (seeded, fully deterministic),
and writes a 48 kHz stereo WAV. Loudness normalisation to -14 LUFS is done
afterwards with ffmpeg's two-pass loudnorm (see tools/build_audio.sh).

usage: python3 -I synth_score.py cues.json out_raw.wav
"""
import json, sys, wave
import numpy as np

SR = 48000
DUR = 120.0
N = int(SR * DUR)
BPM = 128
B = 60.0 / BPM
rng = np.random.default_rng(20261112)

L = np.zeros(N); R = np.zeros(N)            # dry master
RL = np.zeros(N); RR = np.zeros(N)          # reverb send
SC_KEYS = []                                # kick times for sidechain


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def add(t0, sig, pan=0.0, gain=1.0, send=0.0):
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    if sig.ndim == 1:
        sl, sr_ = sig, sig
    else:
        sl, sr_ = sig[0], sig[1]
    n = min(len(sl), N - i0)
    if i0 < 0:
        return
    gl = gain * np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    gr = gain * np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    L[i0:i0 + n] += sl[:n] * gl
    R[i0:i0 + n] += sr_[:n] * gr
    if send:
        RL[i0:i0 + n] += sl[:n] * gl * send
        RR[i0:i0 + n] += sr_[:n] * gr * send


def tt(d):
    return np.arange(int(d * SR)) / SR


def hp(x, k=8):
    """crude high-pass: x minus moving average"""
    if k <= 1:
        return x
    c = np.convolve(x, np.ones(k) / k, mode="same")
    return x - c


def lp(x, k=8):
    return np.convolve(x, np.ones(k) / k, mode="same")


# ------------------------------------------------------------------ instruments
def kick(gain=1.0, big=False):
    t = tt(0.55 if big else 0.38)
    f = 44 + (110 if big else 95) * np.exp(-t * (24 if big else 32))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * (4.5 if big else 7.5))
    s += 0.25 * hp(rng.standard_normal(len(t)), 4) * np.exp(-t * 180)
    return np.tanh(s * 1.6) * gain


def clap():
    t = tt(0.28)
    n = hp(rng.standard_normal(len(t)), 6)
    e = np.zeros(len(t))
    for d in (0.0, 0.011, 0.022):
        e += (t >= d) * np.exp(-(t - d).clip(0) * 90)
    e += 0.6 * np.exp(-t * 16)
    return lp(n, 3) * e * 0.5


def hat(open_=False):
    t = tt(0.16 if open_ else 0.05)
    n = hp(hp(rng.standard_normal(len(t)), 3), 3)
    return n * np.exp(-t * (26 if open_ else 85)) * 0.35


def pad_note(m, d, bright=1.0):
    t = tt(d + 0.9)
    f = mtof(m)
    att, rel = 0.28, 0.9
    env = np.minimum(1, t / att) * np.where(t < d, 1.0, np.exp(-(t - d) / rel * 3))
    out = []
    for det in (-0.0035, 0.0035):
        ff = f * (1 + det)
        s = (np.sin(2 * np.pi * ff * t) + 0.32 * bright * np.sin(4 * np.pi * ff * t + 0.5)
             + 0.14 * bright * np.sin(6 * np.pi * ff * t + 1.1) + 0.06 * bright * np.sin(8 * np.pi * ff * t))
        out.append(s * env)
    return np.array(out) * 0.06


def bass_note(m, d):
    t = tt(d)
    f = mtof(m)
    env = np.minimum(1, t / 0.008) * np.exp(-t * 3.0)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9)
    return np.tanh(s * 1.4) * env * 0.28


def pluck(m, gain=1.0):
    t = tt(0.5)
    f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 14)
         + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 22))
    return s * np.exp(-t * 9) * np.minimum(1, t / 0.003) * 0.07 * gain


def bell(m, d=1.6, gain=1.0):
    t = tt(d)
    f = mtof(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.5 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 5)
         + 0.28 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 8) + 0.16 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 11))
    return s * np.minimum(1, t / 0.002) * 0.16 * gain


def noise_sweep(d, rise=True, k0=40, k1=2):
    """band-ish noise whose smoothing kernel shrinks (= brighter) over time"""
    n = rng.standard_normal(int(d * SR))
    segs = 24
    out = np.zeros_like(n)
    for i in range(segs):
        a, b = i * len(n) // segs, (i + 1) * len(n) // segs
        p = i / (segs - 1)
        k = int(round(k0 + (k1 - k0) * (p if rise else 1 - p)))
        out[a:b] = lp(n, max(1, k))[a:b] * (1 + 0.6 * p)
    return out


# ------------------------------------------------------------------ SFX
def sfx(c):
    t0, typ = c["t"], c["type"]
    if typ == "pop":
        t = tt(0.12)
        f = 1150 + 700 * np.minimum(1, t / 0.04)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34)
        add(t0, s * 0.16, pan=0.15, send=0.25)
    elif typ == "spring":
        t = tt(0.22)
        f = 520 + 900 * (1 - np.exp(-t * 30)) + 40 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 10)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16)
        add(t0, s * 0.13, pan=-0.1, send=0.3)
    elif typ == "swish":
        d = 0.4
        n = noise_sweep(d, True, 30, 6)
        env = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
        add(t0 - 0.05, np.array([n * env, np.roll(n, 31) * env]) * 0.09, send=0.2)
    elif typ == "flood":
        d = 0.75
        n = noise_sweep(d, True, 60, 10)
        env = np.sin(np.pi * np.linspace(0, 1, len(n)) ** 0.7) ** 2
        pl = np.linspace(-0.6, 0.6, len(n))
        add(t0 - 0.05, np.array([n * env * (1 - pl) / 2, n * env * (1 + pl) / 2]) * 0.22, send=0.35)
    elif typ == "key":
        t = tt(0.03)
        g = 0.07 + 0.03 * ((c.get("i", 0) * 7919) % 11) / 10
        s = hp(rng.standard_normal(len(t)), 2) * np.exp(-t * 260) + 0.4 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t * 400)
        add(t0, s * g, pan=0.2 * (((c.get("i", 0)) % 3) - 1))
    elif typ == "click":
        t = tt(0.025)
        tr = hp(rng.standard_normal(len(t)), 2) * np.exp(-t * 400) + 0.5 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 300)
        add(t0 - 0.03, tr * 0.12); add(t0 + 0.05, tr * 0.08)
    elif typ == "tick":
        t = tt(0.05)
        add(t0, np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 90) * 0.08, pan=0.25, send=0.2)
    elif typ == "unlock":
        add(t0, bell(84, 0.8, 0.8), pan=-0.15, send=0.4)
        add(t0 + 0.09, bell(91, 1.0, 0.8), pan=0.15, send=0.4)
    elif typ == "chime":
        scale = [72, 74, 76, 79, 81, 84, 86, 88]
        add(t0, bell(scale[c.get("note", 0) % 8], 1.6, 1.0), pan=-0.3 + 0.08 * c.get("note", 0), send=0.55)
    elif typ == "riser":
        d = c.get("len", 1.875)
        n = noise_sweep(d, True, 70, 2)
        t = tt(d)[: len(n)]
        sw = np.sin(2 * np.pi * np.cumsum(220 + 1400 * (t / d) ** 2) / SR)
        env = (t / d) ** 2.2
        add(t0, np.array([(n * 0.7 + sw * 0.25) * env, (np.roll(n, 57) * 0.7 + sw * 0.25) * env]) * 0.22, send=0.3)
    elif typ == "drop":
        add(t0, kick(1.3, big=True), gain=0.9)
        t = tt(2.2)
        sub = np.sin(2 * np.pi * np.cumsum(30 + 30 * np.exp(-t * 3)) / SR) * np.exp(-t * 1.8)
        add(t0, sub * 0.55)
        crash = hp(rng.standard_normal(len(t)), 2) * np.exp(-t * 2.2)
        add(t0, np.array([crash, np.roll(crash, 113)]) * 0.12, send=0.5)
    elif typ == "hit":
        add(t0, kick(1.1, big=True), gain=0.8)
        t = tt(1.0)
        n = hp(rng.standard_normal(len(t)), 3) * np.exp(-t * 5)
        add(t0, np.array([n, np.roll(n, 77)]) * 0.08, send=0.5)
        add(t0, bell(60, 1.4, 0.7), send=0.5)
    elif typ == "print":
        d = c.get("len", 1.5)
        t = tt(d)
        s = np.sign(np.sin(2 * np.pi * 95 * t)) * 0.3 + hp(rng.standard_normal(len(t)), 4) * 0.5
        env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.1) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * t))
        add(t0, lp(s, 6) * env * 0.05, pan=0.1)
    elif typ == "boom":
        t = tt(3.0)
        sub = np.sin(2 * np.pi * np.cumsum(32 + 40 * np.exp(-t * 4)) / SR) * np.exp(-t * 1.4)
        n = lp(rng.standard_normal(len(t)), 20) * np.exp(-t * 1.8)
        add(t0, sub * 0.5 + n * 0.2, send=0.4)
    elif typ == "swell":
        d = 1.6
        n = noise_sweep(d, True, 30, 2)
        env = np.linspace(0, 1, len(n)) ** 3
        add(t0 - d + 0.05, np.array([n * env, np.roll(n, 91) * env]) * 0.16, send=0.4)
        add(t0, kick(1.0, big=True), gain=0.7)


# ------------------------------------------------------------------ arrangement
CHORDS = [  # (bass midi, pad midis)  IV – vi – V – I in C
    (41, [53, 57, 60, 64, 67]),
    (45, [57, 60, 64, 67, 71]),
    (43, [55, 59, 62, 69]),
    (48, [60, 64, 67, 74]),
]
BAR = 4 * B
NBARS = 64

def section(beat):
    if beat < 12: return "intro"
    if beat < 32: return "kin"
    if beat < 100: return "grooveA"
    if beat < 104: return "build"
    if beat < 176: return "full"
    if beat < 224: return "report"
    if beat < 240: return "impact"
    return "outro"

for bar in range(NBARS):
    b0 = bar * 4
    t0 = b0 * B
    bass, pad = CHORDS[bar % 4]
    sec = section(b0)
    last = bar == NBARS - 1
    # pad
    pd = BAR * (2.4 if last else 1.0)
    bright = {"intro": 0.4, "kin": 0.7, "build": 0.6, "outro": 1.0}.get(sec, 0.9)
    pg = {"intro": 0.8, "kin": 0.9, "outro": 1.25}.get(sec, 1.0)
    if last:
        pd = DUR - t0
    for m in pad:
        add(t0, pad_note(m, pd if not last else pd - 0.95, bright), gain=pg, send=0.6)
    if sec == "intro":
        add(t0, pad_note(bass, BAR, 0.2)[0] * 1.6, gain=1.0, send=0.3)
    # bass (offbeat 8ths, pumping)
    if sec in ("grooveA", "full", "report", "impact"):
        for k in range(8):
            if k % 2 == 1:
                add(t0 + k * B / 2, bass_note(bass - 12, B / 2 * 0.95), gain=1.0 if sec != "impact" else 0.8)
    # drums
    for beat in range(4):
        tb = t0 + beat * B
        gb = b0 + beat
        if sec in ("grooveA", "full", "report", "impact") or (sec == "outro" and gb < 241):
            add(tb, kick(0.95 if sec != "grooveA" else 0.8)); SC_KEYS.append(tb)
        if sec in ("full", "report") or (sec == "grooveA" and gb >= 48):
            if beat in (1, 3):
                add(tb, clap(), gain=0.9 if sec == "full" else 0.75, pan=0.05, send=0.25)
        if sec in ("kin",) and gb >= 16:
            add(tb + B / 2, hat(), gain=0.6, pan=0.3)
        if sec in ("grooveA", "report", "impact"):
            add(tb + B / 2, hat(open_=True), gain=0.7, pan=0.3)
            add(tb + B / 4, hat(), gain=0.35, pan=-0.3)
            add(tb + 3 * B / 4, hat(), gain=0.35, pan=-0.3)
        if sec == "full":
            for q in range(4):
                add(tb + q * B / 4, hat(open_=(q == 2)), gain=0.55 if q != 2 else 0.8, pan=0.3 if q % 2 else -0.25)
    # snare roll into the drop
    if sec == "build":
        for q in range(16):
            tq = t0 + q * B / 4
            add(tq, clap(), gain=0.25 + 0.5 * q / 15, send=0.3)
    # arps
    if sec in ("kin", "grooveA", "full", "report"):
        tones = [m + 12 for m in pad[:4]]
        patt = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 1, 0, 2]
        gain = {"kin": 0.7, "grooveA": 0.8, "full": 1.0, "report": 0.95}[sec]
        for q in range(16):
            if sec == "kin" and q % 2:
                continue
            add(t0 + q * B / 4, pluck(tones[patt[q]], gain), pan=-0.35 if q % 2 else 0.35, send=0.45)

# ------------------------------------------------------------------ sidechain on music bus
sc = np.ones(N)
for kt in SC_KEYS:
    i0 = int(kt * SR)
    t = tt(0.3)
    n = min(len(t), N - i0)
    sc[i0:i0 + n] = np.minimum(sc[i0:i0 + n], 1 - 0.42 * np.exp(-t[:n] * 9))
# apply sidechain to everything except the first few ms of each kick (kicks are on L/R too,
# so duck mostly the reverb + overall gently)
L *= (0.55 + 0.45 * sc); R *= (0.55 + 0.45 * sc)
RL *= sc; RR *= sc

# ------------------------------------------------------------------ SFX from cue sheet
cues = json.load(open(sys.argv[1]))
for c in cues:
    sfx(c)

# ------------------------------------------------------------------ reverb (FFT convolution)
irn = int(2.4 * SR)
ti = np.arange(irn) / SR
irL = rng.standard_normal(irn) * np.exp(-ti * 2.6)
irR = rng.standard_normal(irn) * np.exp(-ti * 2.6)
irL = lp(irL, 3); irR = lp(irR, 3)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
nfft = 1 << int(np.ceil(np.log2(N + irn)))
wetL = np.fft.irfft(np.fft.rfft(RL, nfft) * np.fft.rfft(irL, nfft), nfft)[:N]
wetR = np.fft.irfft(np.fft.rfft(RR, nfft) * np.fft.rfft(irR, nfft), nfft)[:N]
L += wetL * 0.55; R += wetR * 0.55

# ------------------------------------------------------------------ master
fade = np.ones(N)
fo = int(2.5 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
fi = int(0.01 * SR)
fade[:fi] = np.linspace(0, 1, fi)
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max())
L = np.tanh(L / peak * 1.3) / np.tanh(1.3) * 0.9
R = np.tanh(R / peak * 1.3) / np.tanh(1.3) * 0.9
pcm = (np.stack([L, R], axis=1) * 32767).astype(np.int16)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[2], f"{N / SR:.3f}s", len(cues), "cues")
