#!/usr/bin/env bash
# Voice + music + picture -> out/future-me-line.mp4, and a version without the voice
# Needs: ffmpeg, node with playwright, python3 with numpy and scipy.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p seg out; rm -f seg/*.mp4
python3 vo.py
python3 snd.py
seq 0 102 3468 | xargs -P4 -I{} sh -c 'a={}; b=$((a+102)); [ $b -gt 3492 ] && b=3492; node render.cjs $a $b seg/$(printf %04d $a).mp4'
for f in seg/*.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
sound=(-af "volume=-0.9dB,afade=t=out:st=57.7:d=0.5" -c:a aac -b:a 256k -movflags +faststart -t 58.2)
ffmpeg -y -v error -f concat -safe 0 -i seg/list.txt -i audio/mix.wav -c:v libx264 -preset veryfast -crf 21 -maxrate 10M -bufsize 20M "${sound[@]}" out/future-me-line.mp4
ffmpeg -y -v error -i out/future-me-line.mp4 -i audio/novoice.wav -map 0:v -map 1:a -c:v copy "${sound[@]}" out/future-me-line-no-voice.mp4
