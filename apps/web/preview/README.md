# Three symphonies for review

Original scores by GPT-6.3 Astra (OpenAI), 2026. All three are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

## Hot Type · 8:42 · `/hottype`

A night at the newspaper press. The piano sets the type. A clarinet gives it four letters, B–D–C♯–F♯. In the little fugue a G♯ keeps getting into the copy. The piano corrects it to G. After the orchestra plays its last chord, the piano puts the mistake back in.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. Sorts | Quick 5/8 in B minor, with a rest where a fifth letter might go |
| 2:00 | II. Errata | A 5/16 fugue in D major, entries crowding closer together |
| 3:32 | III. Obituary | The first horn stretches the four notes into a 3/2 elegy in F♯ minor. The trumpet takes it up an octave at the crest |
| 6:12 | IV. Extra! | The press runs in B major, eleven eighths grouped 3+3+2+3. The elegy interrupts it at 7:07 |

Fourteen players. Flute, oboe, two clarinets, two bassoons, two horns, two trumpets, trombone, tuba, timpani and grand piano.

## Espalier · 9:31 · `/espalier`

A tree trained against a wall grows in two dimensions. The second cello lays out eight bars. The clarinet reaches up a sixth from D♭ to B♭ and turns back by way of G natural. In the second movement the viola reaches down the same distance.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. A South Wall | A swaying 9/8 passacaglia with a raised fourth in D♭. Ten spans take the bass line as far as E major and back |
| 4:45 | II. Bare Wood | F minor, 6/4. Twos cross threes, the music quickens, then one branch at a time comes away. The second cello ends alone on a fading D♭ |

Twelve players. Two flutes, oboe, clarinet, harp, two violins, two violas, two cellos and double bass.

## The Thirteenth Stair · 10:45 · `/stair`

The first violin climbs twelve steps to the E just below F. A floor is missing. At the centre of the symphony the glockenspiel repeats the climb, now a bar per step, and finds an extra one.

| Start | Movement | Listen for |
| --- | --- | --- |
| 0:00 | I. Twelve | A fast 12/8 in F minor, with A natural rubbing against A♭ |
| 2:24 | II. Left Hand | An uneven dance in E♭ minor, seven beats divided 4+3 |
| 4:31 | III. Behind the Plaster | The bell over three trombones in a slow 4/2, C♯ minor. At 6:00 the strings wait for the thirteenth step |
| 7:08 | IV. Right Hand | The dance in B♭ minor, quicker, its phrases turned backwards and the seven divided 3+4 |
| 8:32 | V. Thirteen | The violin gets its extra F in 13/8. The cello runs down as the violin climbs. A high F rings on after the strings let go |

Fifteen players. Flute, oboe, clarinet, bassoon, trumpet, three trombones, timpani, glockenspiel, two violins, viola, cello and double bass.

## Playing and measuring

Use `SYMPHONY_PREVIEW=1 pnpm dev` locally and open a path above. On Vercel only the preview of `feat/astra-symphonies-3` emits the review page and scores. The menu, lineup defaults and production build exclude all three.

Each format-1 MIDI carries the conductor track at 960 ticks per quarter, movement markers and one concert-pitch track per player. Tempo changes, velocities, CC11 swells, bow overlaps, releases and piano pedal are in the files. The app supplies the instruments.

The [measurements](levels.json) cover all 41 parts and the three full mixes at 48 kHz. The bus limiter applied no gain reduction.

| Score | Integrated loudness | Loudness range | Sample peak |
| --- | ---: | ---: | ---: |
| Hot Type | −20.76 LUFS | 9.1 LU | −3.72 dBFS |
| Espalier | −20.80 LUFS | 10.1 LU | −3.16 dBFS |
| The Thirteenth Stair | −20.76 LUFS | 10.7 LU | −2.15 dBFS |

To repeat the measurements from the repo root, use a fresh tag or force a new render.

```sh
pnpm exec tsx scripts/levels-pieces.ts render --only hottype,espalier,stair --tag review --force
pnpm exec tsx scripts/levels-pieces.ts measure --only hottype,espalier,stair --tag review --json apps/web/preview/levels.json
```

For full WAV and MP3 copies, add `--wav .cache/review --seconds 660` to the second command. The export uses FFmpeg and allows four extra seconds for the sound to die away.

## Checking the strings

The dry check flagged none of the 2,047 bowed notes in *Espalier* or the 2,811 in *The Thirteenth Stair*. It flags a pitch error over 35 cents or pitch confidence below 0.5. *Hot Type* has no bowed strings.

```sh
check_strings() {
  file="apps/web/preview/astra-$1.mid"
  line=$2
  shift 2
  for voice in "$@"; do
    pnpm exec tsx scripts/strings-notes.ts --file "$file" --line "$line" --instrument "$voice" --to 660
    line=$((line + 1))
  done
}
check_strings espalier 5 violin violin viola viola cello cello bass
check_strings stair 10 violin violin viola cello bass
```
