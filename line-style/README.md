# Line Style

A video style with no branding, for any project. The whole film is one line that never breaks: it turns into each thing in the story, then moves on. The look is explained in [style-guide.jpg](style-guide.jpg).

## Rules

- Open on a gap in the line. Close it in red at the end.
- The red dot is the pen. The camera follows it and never cuts.
- Finish a drawing, then stamp flat colour behind it, slightly off the line.
- Every picture causes the next.
- The line can act: pluck, wag, rattle, ring.
- The tune stays unresolved until the gap closes. Then the line relaxes into a circle.

## Files

| File | What it does |
|---|---|
| `film/path.js` | The drawings. Each one is a single stroke, and they are joined into one line |
| `film/film.js` | Camera, pen timing, colours and words. Every frame depends only on the time |
| `vo.py` | Places the narration |
| `snd.py` | Composes the music and effects, then mixes them with the voice |
| `render.cjs` | Renders a range of frames with motion blur |
| `stills.cjs` | Makes a contact sheet for checking |
| `build.sh` | Runs everything |

## Make a new film

1. Record new narration as `audio/v1.mp3`, then set the pauses in `vo.py`.
2. Draw the new pictures in `PICS` in `film/path.js`, one stroke each.
3. In `film/film.js`, set the camera (`CAM`), the pen (`HD`), the words (`T`), the colour blocks (`BL`) and any movement (`pos`).
4. Match the cue times in `snd.py`. If the length changes, update the frame count in `build.sh`.
5. Run `./build.sh`.

## Credits

Voice: ElevenLabs ("Amara"), made on the free plan. Check their terms before commercial use. Font: Bricolage Grotesque (SIL Open Font License).

## Films

- [The Bit You Haven't Drawn Yet](films/future-me): Future Me, 58 seconds
