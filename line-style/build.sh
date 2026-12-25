#!/usr/bin/env bash
# Voice + music + picture -> out/line-style.mp4
# Needs: ffmpeg, node with playwright, python3 with numpy and scipy.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p seg out; rm -f seg/*.mp4
python3 vo.py
python3 snd.py
seq 0 102 2346 | xargs -P4 -I{} sh -c 'a={}; b=$((a+102)); [ $b -gt 2400 ] && b=2400; node render.cjs $a $b seg/$(printf %04d $a).mp4'
for f in seg/*.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
ffmpeg -y -v error -f concat -safe 0 -i seg/list.txt -i audio/mix.wav -c:v libx264 -preset veryfast -crf 20 -maxrate 10M -bufsize 20M \
  -af "volume=-0.9dB,afade=t=out:st=39.5:d=0.5" -c:a aac -b:a 256k -movflags +faststart -t 40 out/line-style.mp4
