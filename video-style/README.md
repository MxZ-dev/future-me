# Future Me signature video style

The source for "See You at Thirty", the first film in the Future Me style. The look is explained in [style-guide.jpg](style-guide.jpg).

## Rules

- The small dot is you, now. The ring is Future You, and it narrates.
- The ring's pupil opens into a window. Outside is now, before dawn. Inside is the future, at sunrise. Shapes stay the same and their meaning changes.
- A blink is a cut. To change place, the world slides past.
- Words rise from behind a horizon. The full stop is always the dot.
- Music is muffled now and opens up in the future. D then A plays when the ring opens.
- End with the dot rolling into the ring to make the logo, then the sunrise.

## Files

| File | What it does |
|---|---|
| `film/film.js` | The whole picture. Every frame depends only on the time |
| `vo.py` | Places the narration and writes `film/env.js`, which moves the ring as it talks |
| `snd.py` | Composes the music and effects, then mixes them with the voice |
| `render.cjs` | Renders a range of frames with motion blur |
| `stills.cjs` | Makes a contact sheet for checking |
| `build.sh` | Runs everything |

## Make a new film

1. Record new narration as `audio/v1.mp3`, then set the pauses in `vo.py`.
2. In `film/film.js`, change the scenes in `V`, the ring moves in `RK` and the words at the end of `frame`.
3. Match the cue times in `snd.py`.
4. Run `./build.sh`.

## Credits

Voice: ElevenLabs ("Jamie"), made on the free plan. Check their terms before commercial use. Font: Inter Tight (SIL Open Font License).
