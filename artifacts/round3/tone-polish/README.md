# Tone measurements

[Play the six MP3s](../../audio/tone-polish/README.md). In each plot the baseline is above the new render. Time runs left to right, frequency runs from 50 Hz to 6 kHz on a log scale. Each panel is relative to its own peak. Use the audio for level comparisons.

| Spectrogram | Independent check | Result |
|---|---|---|
| [Flute](flute-low-register.png) | C4 at velocity 28, 48 / 96 kHz, stereo RMS over 1.17 s | −64.43 / −75.29 → −42.29 / −41.81 dBFS. Across C4–B4 at four rates, median centroid at velocity 118 rose from 468 to 791 Hz. |
| [Violin](violin-bow-entry.png) | 46 pitches, 1.4 s planned notes at 48 kHz. First 100 ms compared with 0.7–1.3 s of the render | Median gap at velocities 28 / 118 went from 6.0 / 6.7 to 15.8 / 9.2 dB. The gradual start applies to sustained entries from rest. |
| [Tenor trombone](trombone-low-intonation.png) | B1–F2, three players, four rates, six velocities. Compare the strongest harmonic at velocities 28 and 127 within each player and pitch | Mean absolute pitch change fell from 8.48 to 1.20 cents. Worst absolute error across 504 renders fell from 22.27 to 11.88 cents. |

The stock Iowa judge runs without the player and returned NO CLEAR CHANGE for all three. The [additional comparison](../../../scripts/judge-tone.ts) uses the same scoring, odd-pitch holdout and guards with the player enabled. Low flute scored BETTER (6.50 → 4.60, 19 held-out notes) and planned violin scored BETTER (2.79 → 2.48, 41). The trombone check targets the difference between dynamics. No recording is used for synthesis.

## Reproduce from the repo root

```sh
mkdir -p .cache/base
git archive 111c43b packages/engine package.json | tar -x -C .cache/base
node --import tsx scripts/render-tone.ts .cache/base
node --import tsx scripts/tone-survey.ts 48000 flute,trombone .cache/base > .cache/before.jsonl
node --import tsx scripts/tone-survey.ts 48000 flute,trombone > .cache/after.jsonl
pnpm refs:ensemble
node --import tsx scripts/judge-tone.ts .cache/base
```

Omit the voice list to survey all voices. For the other rates use 22050, 44100 and 96000. The survey sends live notes. The violin comparison needs advance notice, as in the phrase renderer and the additional judge.
