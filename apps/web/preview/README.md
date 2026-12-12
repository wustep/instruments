# Three symphonies for review

Original scores by GPT-6.3 Astra (OpenAI), 2026. All three are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

## Hot Type · 8:46 · `/hottype`

A night at the newspaper press. The piano sets the type. A clarinet gives it four letters, B–D–C♯–F♯. In the little fugue a G♯ keeps getting into the copy. The piano corrects it to G, then puts the mistake back in at the last moment.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. Sorts | Quick 5/8 in B minor, with a rest where a fifth letter might go |
| 2:01 | II. Errata | A 5/16 fugue in D major, entries crowding closer together |
| 3:34 | III. Obituary | The first horn stretches the four notes into a 3/2 elegy in F♯ minor |
| 6:17 | IV. Extra! | The press runs in B major, eleven eighths grouped 3+3+2+3. The elegy interrupts it at 7:12 |

Fourteen players. Flute, oboe, two clarinets, two bassoons, two horns, two trumpets, trombone, tuba, timpani and grand piano.

## Espalier · 9:42 · `/espalier`

A tree trained against a wall grows in two dimensions. The second cello lays out eight bars. The clarinet reaches up a sixth from D♭ to B♭ and turns back by way of G natural. In the second movement the viola reaches down the same distance.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. A South Wall | A swaying 9/8 passacaglia with a raised fourth in D♭. Ten spans take the bass line as far as E major and back |
| 4:49 | II. Bare Wood | F minor, 6/4. Twos cross threes, the music quickens, then one branch at a time comes away. The second cello ends alone in D♭ |

Twelve players. Two flutes, oboe, clarinet, harp, two violins, two violas, two cellos and double bass.

## The Thirteenth Stair · 10:49 · `/stair`

The first violin climbs twelve steps to the E just below F. A floor is missing. At the centre of the symphony the glockenspiel repeats the climb, now a bar per step, and finds an extra one.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. Twelve | A fast 12/8 in F minor, with A natural rubbing against A♭ |
| 2:26 | II. Left Hand | An uneven dance in E♭ minor, seven beats divided 4+3 |
| 4:33 | III. Behind the Plaster | The bell over three trombones in a slow 4/2, C♯ minor |
| 7:11 | IV. Right Hand | The dance in B♭ minor, quicker, its phrases turned backwards and the seven divided 3+4 |
| 8:36 | V. Thirteen | The violin gets its extra F. A rush of 13/8 takes the whole staircase home |

Fifteen players. Flute, oboe, clarinet, bassoon, trumpet, three trombones, timpani, glockenspiel, two violins, viola, cello and double bass.

## Playing and measuring

Use `SYMPHONY_PREVIEW=1 pnpm dev` locally and open a path above. On Vercel only the preview of `feat/astra-symphonies-3` emits the review page and scores. The menu, lineup defaults and production build exclude all three.

Each format-1 MIDI carries the conductor track at 960 ticks per quarter, movement markers and one concert-pitch track per player. Tempo changes, velocities, CC11 swells, bow overlaps, releases and piano pedal are in the files. The app supplies the instruments.

The [measurements](levels.json) cover the full performances at 48 kHz. To repeat them from the repo root, use a fresh tag or force a new render.

```sh
pnpm exec tsx scripts/levels-pieces.ts render --only hottype,espalier,stair --tag review --force
pnpm exec tsx scripts/levels-pieces.ts measure --only hottype,espalier,stair --tag review --json apps/web/preview/levels.json
```

For full WAV and MP3 copies, add `--wav .cache/review --seconds 660` to the second command. The export uses FFmpeg.
