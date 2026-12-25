#!/usr/bin/env bash
# Voice + music + picture -> out/future-me-signature.mp4
# Needs: ffmpeg, node with playwright, python3 with numpy and scipy.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p seg out; rm -f seg/*.mp4
python3 vo.py
python3 snd.py
seq 0 195 2925 | xargs -P4 -I{} sh -c 'a={}; node render.cjs $a $((a+195)) seg/$(printf %04d $a).mp4'
for f in seg/*.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
ffmpeg -y -v error -f concat -safe 0 -i seg/list.txt -i audio/mix.wav -c:v libx264 -preset fast -crf 22 -maxrate 10M -bufsize 20M \
  -c:a aac -b:a 256k -movflags +faststart -shortest out/future-me-signature.mp4
