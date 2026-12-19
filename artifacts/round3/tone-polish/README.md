# Tone measurements

[Play the fourteen MP3s](../../audio/tone-polish/README.md). In each plot the baseline is above the new render. Time runs left to right, frequency runs from 50 Hz to 6 kHz on a log scale. Each panel is relative to its own peak. Use the audio for level comparisons.

| Spectrogram | Independent check | Result |
|---|---|---|
| [Flute](flute-low-register.png) | C4 at velocity 28, 48 / 96 kHz, stereo RMS over 1.17 s | −64.43 / −75.29 → −42.29 / −41.81 dBFS. Across C4–B4 at four rates, median centroid at velocity 118 rose from 468 to 791 Hz. |
| [Violin](violin-bow-entry.png) | 46 pitches, 1.4 s planned notes at 48 kHz. First 100 ms compared with 0.7–1.3 s of the render | Median gap at velocities 28 / 118 went from 6.0 / 6.7 to 15.8 / 9.2 dB. The gradual start applies to sustained entries from rest. |
| [Tenor trombone](trombone-low-intonation.png) | B1–F2, three players, four rates, six velocities. Compare the strongest harmonic at velocities 28 and 127 within each player and pitch | Mean absolute pitch change fell from 8.48 to 1.20 cents. Worst absolute error across 504 renders fell from 22.27 to 11.88 cents. |
| [Double bass](bass-vibrato.png) | 56 held-out Iowa notes, absolute vibrato depth error | 10.53 → 5.60 cents. The scored duration controls the change from 1.2 to 1.8 s. Short strokes and the modulation wheel keep their response. |
| [Oboe](oboe-soft-air.png) | 50 held-out Iowa notes, absolute harmonic-to-noise ratio error | 6.63 → 5.53 dB. Player score BETTER, 2.48 → 2.38. |
| [Bassoon](bassoon-soft-air.png) | 55 held-out Iowa notes, absolute harmonic-to-noise ratio error | 4.43 → 3.72 dB. Player score BETTER, 2.24 → 2.16. |
| [Trumpet](trumpet-low-rate.png) | 518 notes in nine played excerpts at 22.05 kHz, median absolute pitch error | 11.2 → 4.4 cents. Nine notes more than 35 cents out fell to zero. Three notes still fell below the detector’s level or purity threshold. |

The stock Iowa judge runs without the player and returned NO CLEAR CHANGE for all seven. The [additional comparison](../../../scripts/judge-tone.ts) uses the same scoring, odd-pitch holdout and guards with the player enabled. Low flute scored BETTER (6.50 → 4.60, 19 held-out notes) and planned violin scored BETTER (2.79 → 2.48, 41). The double bass scored NO CLEAR CHANGE on the general player comparison (1.89 → 1.90). The separate depth comparison scored BETTER, with a paired drop of 4.93 ± 0.92 cents (standard error). The trombone check targets the difference between dynamics. The trumpet check targets the 22.05 kHz player. No guard broke. No recording is used for synthesis.

## Reproduce from the repo root

```sh
mkdir -p .cache/base
git archive 111c43b packages/engine package.json | tar -x -C .cache/base
node --import tsx scripts/render-tone.ts .cache/base
node --import tsx scripts/tone-survey.ts 48000 flute,trombone .cache/base > .cache/before.jsonl
node --import tsx scripts/tone-survey.ts 48000 flute,trombone > .cache/after.jsonl
node --import tsx scripts/tone-survey.ts 22050 trumpet
node --import tsx scripts/winds-midi-measure.ts --part trumpet --fs 22050 --seconds 32 --engine .cache/base/packages/engine/src/core/index.ts --json .cache/tpt-before.json
node --import tsx scripts/winds-midi-measure.ts --part trumpet --fs 22050 --seconds 32 --json .cache/tpt-after.json
node --import tsx scripts/render-orchestra.ts --piece toward-morning --played --seconds 360 --stems --wav --out .cache/played-tone
node --import tsx scripts/mechanical.ts --stems .cache/played-tone
pnpm refs:ensemble
node --import tsx scripts/judge-tone.ts .cache/base
```

Omit the voice list to survey all voices. For the other rates use 22050, 44100 and 96000. The survey sends live notes. The violin, double bass, oboe and bassoon changes need advance notice, as in the phrase renderer and the additional judge. On the double reeds air builds with note length from 0.3 to 1.2 seconds. It falls back to the original amount by velocity 70. The played checks use the file player’s automatic expression. The pairs use controlled phrases with matching note lengths and velocities.

With all changes together, 11 ensemble programs at 48 kHz moved by at most 0.05 LU from the baseline and 0.03 LU from round one. All 16 demo levels matched round one to 0.01 LU. The largest demo shift since the baseline remains the flute at −0.15 LU. No gain table changed.
