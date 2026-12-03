"""Pelan komposisi muzik ElevenLabs — setiap seksyen bermula tepat pada sempadan babak / beat VO.

Guna:  python3 tools/music_plan.py   (tulis music/composition_plan.json)
Kemudian jana dengan POST /v1/music (lihat README, bahagian Audio).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
man = json.loads((ROOT / "audio_scenes/voiceover_manifest.json").read_text())
SC = man["scenes"]
TOTAL = man["total_duration"]


def b(i, word, nth=0):
    k = 0
    for w in SC[i]["words"]:
        if w["word"].lower().startswith(word.lower()):
            if k == nth:
                return SC[i]["start_time"] + w["start"]
            k += 1
    raise KeyError(word)


S = [s["start_time"] for s in SC]
CUTS = [
    (0.0, "Instant Hook Intro",
     ["attention-grabbing from the very first second", "punchy filtered drums already playing", "catchy whistle-like synth lead hook",
      "pulsing sub bass", "snare build and riser into the drop", "high energy anticipation"],
     ["quiet ambient intro", "slow fade in", "long silence"]),
    (b(0, "Memperkenalkan"), "Big Brand Reveal Drop",
     ["huge drop exactly at the start", "full punchy drums and sub bass", "bright euphoric synth chords",
      "the catchy lead hook played loud and proud", "impact hit on the downbeat", "modern festival-pop energy"],
     ["slow build", "ambient", "sad"]),
    (S[1], "Dark Problem Switch",
     ["sudden switch to dark minor key", "half-time heavy drums", "ticking clock percussion", "tense pulsing bass",
      "glitchy stutter effects", "suspense that keeps viewers watching", "leaves space for narration"],
     ["happy", "major key", "busy lead melody"]),
    (b(1, "Persoalannya"), "Hope Build-Up",
     ["harmony shifts from minor to major", "snare roll and big riser", "rising arpeggio", "anticipation peak",
      "short stop-down silence right at the end before the next section"],
     ["dark", "flat energy", "drop"]),
    (S[2], "Bright Solution Bounce",
     ["bright uplifting future bass chords", "bouncy groove", "playful plucks and marimba", "fresh optimistic energy",
      "new variation every 8 bars"],
     ["aggressive", "dark", "dense"]),
    (S[3], "Step One Driving Groove",
     ["energetic four-on-the-floor groove", "claps and shakers", "the catchy lead hook returns", "bouncy bassline",
      "short drum fills every 8 bars", "keeps momentum high but sits under voiceover"],
     ["vocals", "distorted guitars", "long breakdown"]),
    (S[4], "Step Two Futuristic Tech Pulse",
     ["rhythmic switch-up to futuristic tech-house pulse", "sequenced 16th-note arpeggios", "glitch fx and stutters",
      "sidechained pads", "confident data-dashboard vibe"],
     ["slow", "orchestral", "ambient drone"]),
    (S[5], "Step Three Feel-Good Momentum",
     ["feel-good uplifting groove", "piano chords layered with bright plucks", "rewarding success feeling",
      "steady kick and claps", "lift every 8 bars"],
     ["tense", "dark", "harsh"]),
    (S[6], "Governance Suspense Groove",
     ["tight minimal groove", "ticking hi-hats and rimshots", "pulsing bass", "suspense slowly rising",
      "build that never fully releases"],
     ["big drop", "loud", "busy melody"]),
    (S[7], "Epic Build",
     ["epic anthemic build", "bigger chords", "snare roll accelerating", "huge riser", "inspiring and proud",
      "hook motif in a higher octave"],
     ["sparse", "sad", "quiet"]),
    (b(7, "Digital", 1), "Triumphant Final Drop",
     ["three massive stabs then the biggest drop of the track", "peak energy", "heroic bright synth brass",
      "final hook reprise", "clean confident ending hit with short tail"],
     ["fade out too early", "dark ending", "abrupt cut"]),
]

sections = []
for k, (t0, name, pos, neg) in enumerate(CUTS):
    t1 = CUTS[k + 1][0] if k + 1 < len(CUTS) else TOTAL
    sections.append({"section_name": name, "positive_local_styles": pos, "negative_local_styles": neg,
                     "duration_ms": int(round((t1 - t0) * 1000)), "lines": []})
# betulkan pembundaran supaya jumlah tepat
sections[-1]["duration_ms"] += int(round(TOTAL * 1000)) - sum(s["duration_ms"] for s in sections)

plan = {
    "positive_global_styles": ["instrumental", "high-energy modern electronic pop", "cinematic hybrid trailer hits",
                               "126 BPM steady tempo", "catchy recurring whistle-like synth lead hook",
                               "punchy modern drums", "fresh twist every 8 bars to hold attention",
                               "polished and premium", "mixed to sit under a voiceover"],
    "negative_global_styles": ["vocals", "vocal chops", "spoken word", "lo-fi", "heavy metal", "tempo changes",
                               "muddy low end", "boring repetition"],
    "sections": sections,
}
out = ROOT / "music" / "composition_plan.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(plan, indent=2, ensure_ascii=False))
for s in sections:
    print(f"{s['section_name']:<30} {s['duration_ms'] / 1000:6.2f}s")
print("jumlah", sum(s["duration_ms"] for s in sections) / 1000, "s")
