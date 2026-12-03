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
    (0.0, "Cold Open Hook",
     ["airy cinematic synth pad", "catchy plucked synth motif introduced immediately", "soft pulsing 8th-note bass",
      "gentle riser building anticipation", "drone-shot wonder", "no drums yet, light ticking percussion"],
     ["heavy drums", "dark horror", "long silence"]),
    (b(0, "Memperkenalkan"), "Brand Reveal Drop",
     ["beat drops in on the downbeat", "punchy four-on-the-floor kick", "bright full synth chords",
      "the plucked hook motif played confidently", "uplifting and modern", "short impact hit at the start"],
     ["slow build", "ambient", "sad"]),
    (S[1], "Problem Tension",
     ["minor key", "filtered muted groove", "tense ticking hi-hats", "low pulsing sub bass", "subtle suspense",
      "sparse and serious", "leaves space for narration"],
     ["happy", "full drums", "busy lead melody", "loud"]),
    (b(1, "Persoalannya"), "Turn Toward Hope",
     ["harmony brightens from minor to major", "reverse cymbal swell", "rising arpeggio", "building riser into the next section",
      "anticipation"],
     ["dark", "abrupt stop", "drop"]),
    (S[2], "Solution Lift",
     ["bright major key", "light groove returns", "marimba and pluck arpeggios", "warm pads", "optimistic, flexible, airy",
      "steady momentum"],
     ["aggressive", "heavy bass drop", "dense"]),
    (S[3], "Step One Driving Groove",
     ["upbeat driving groove", "tight claps on 2 and 4", "bouncy bassline", "playful plucks and mallets",
      "catchy hook motif returns", "energetic but not cluttered, sits under voiceover"],
     ["vocals", "distorted guitars", "breakdown"]),
    (S[4], "Step Two Tech Pulse",
     ["futuristic tech pulse", "sequenced 16th-note synth arpeggio", "sidechained pads", "crisp electronic percussion",
      "dashboard and data vibe", "confident momentum"],
     ["slow", "orchestral", "ambient drone"]),
    (S[5], "Step Three Warm Momentum",
     ["warm satisfying groove", "soft piano chords layered with plucks", "rewarding, quality and trust feeling",
      "steady kick and shaker", "positive lift every 8 bars"],
     ["tense", "dark", "harsh"]),
    (S[6], "Governance Focus",
     ["focused minimal groove", "tight rimshots", "clean bass pulse", "precise and professional", "subtle build toward the finale",
      "light ticking percussion"],
     ["big drop", "loud", "busy melody"]),
    (S[7], "Impact Build",
     ["anthemic build", "bigger chord voicings", "snare roll building", "rising energy", "inspiring and proud",
      "the hook motif in a higher octave"],
     ["sparse", "sad", "quiet"]),
    (b(7, "Digital", 1), "Triumphant Finale and Button",
     ["three bold stabs then full triumphant groove", "peak energy", "heroic bright synth brass", "final hook reprise",
      "clean confident ending hit with short tail"],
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
    "positive_global_styles": ["instrumental", "modern corporate tech", "upbeat electronic pop", "120 BPM steady tempo",
                               "catchy recurring synth hook", "polished and premium", "mixed to sit under a voiceover",
                               "Malaysian government innovation showcase"],
    "negative_global_styles": ["vocals", "vocal chops", "spoken word", "lo-fi", "heavy metal", "tempo changes",
                               "muddy low end"],
    "sections": sections,
}
out = ROOT / "music" / "composition_plan.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(plan, indent=2, ensure_ascii=False))
for s in sections:
    print(f"{s['section_name']:<30} {s['duration_ms'] / 1000:6.2f}s")
print("jumlah", sum(s["duration_ms"] for s in sections) / 1000, "s")
