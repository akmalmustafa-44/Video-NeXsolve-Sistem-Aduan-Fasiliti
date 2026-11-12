#!/usr/bin/env bash
# Build audio/score.wav: export cues from plan.js -> synth -> two-pass loudnorm to -14 LUFS.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p audio build
node -e 'process.stdout.write(JSON.stringify(require("./plan.js").cues))' > build/cues.json
python3 -I tools/synth_score.py build/cues.json build/score_raw.wav
# pass 1: measure
M=$(ffmpeg -hide_banner -nostats -i build/score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | python3 -I -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
# pass 2: linear normalisation to exactly -14 LUFS integrated
ffmpeg -hide_banner -loglevel error -y -i build/score_raw.wav -af \
  "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -ar 48000 -c:a pcm_s16le audio/score.wav
ffmpeg -hide_banner -nostats -i audio/score.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:|LRA:)" | head -4
