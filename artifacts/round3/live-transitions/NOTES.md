# Live transitions and low trumpet pitch

Compare [before](before.mp3) (82bcd43) and [after](after.mp3) at the same volume.
Everything here was synthesized locally. Each plot shows the original above the change,
with time increasing to the right and frequency upwards. Measurements use the original
floating-point output. The MP3s have short fades at the joins.

## What to listen for

| Start | Signal at 48 kHz | Measurement | Before | After |
| --- | --- | --- | ---: | ---: |
| 0 s | [Harp](harp-48000.png), MIDI 29 | Largest step at a key event | −21.95 dBFS | −36.07 dBFS |
| 2.5 s | [Volute](volute-48000.png), MIDI 41 | Largest step at a key event | −7.37 dBFS | −33.29 dBFS |
| 5 s | [Grand lid](lid.png), open, shut, open | Peak absolute second difference | 0.07311 | 0.00190 |
| 8 s | [Grand volume](volume.png), full, mute, full | Peak absolute second difference | 0.04097 | 0.00160 |
| 11 s | [Grand room sweep](room.png) | Peak absolute second difference | 0.00317 | 0.00314 |
| 14 s | [440 Hz room sweep](sine.png) | Excess at 64-sample boundaries | 17.18 dB | 0.22 dB |

The first two tests repeat a note 16 times from 0.1 s, every 120 ms, held for 85 ms,
alternating velocities 104 and 84. The largest adjacent-sample difference in either channel
from one sample before to 14 samples after each event catches the abrupt loss of the old
harp vibration and the abrupt change in the pipe jet. The harp now damps that vibration
over 3 ms. The volute takes 2 ms to reopen the jet and interpolates its release. At 44.1 kHz
the same steps fell from −21.69 to −34.22 dBFS and from −7.96 to −28.22 dBFS respectively.

The grand holds MIDI 48, 55, 60, 64 and 67 at velocity 92. Lid and gain change at
the first 512-frame update after 0.5 and 1.5 s, with a 10 ms ramp in the new engine.
The room grows from 0.3 to 1 over 0.5 s and returns over 1.5–2 s. The sine probe
isolates the reflections with amplitude 0.16 in both channels, wet 0.55 and room
0.25 to 1 and back. The delay reads now move throughout each block. Over 0.5–2.2 s,
compare the mean square of the left channel's second difference at the first two
samples of each block against the other 62. At 44.1 kHz the excess fell from 17.35
to 0.25 dB. The plots cover the first 2.2 s to 12 kHz.

## Trumpet at 22.05 kHz

[Before](trumpet-before.mp3) and [after](trumpet-after.mp3) play MIDI 52, 54 and 58
at velocities 28, 72 and 118. The [plot](trumpet.png) covers 0–1.8 kHz.
The rate-specific bore table already corrects the low register. Removing a second
correction in the player reduced the worst absolute error from **42.87 to 15.55 cents**
over MIDI 52–58 at velocities 28, 44, 60, 72, 90, 105, 118 and 127. Each note is
0.82 s with onset at 0.02 s. Compare the strongest spectral peak from 0.31 to 0.79 s
with its nearest harmonic of the nominal pitch. Other sample rates retain their pitch law.

Across the full MIDI 52–86 compass at velocities 28, 72 and 118, median absolute
error fell from 12.63 to 1.82 cents. 102 of 105 readings improved. The three
exceptions on MIDI 85 and 86 stayed within 3.2 cents of the target.

## Checks

Run `pnpm exec vitest run packages/engine/test/{transitions,tone,blocksize,golden}.test.ts`
for the regression checks. Run `node --import tsx scripts/audio-audit.ts --fs 48000 --out /tmp/audit48`
and repeat at 44100 in a separate directory for the broader checks. The 288 standard
renders span 18 instrument choices and 2,905.88 s. Peak was −1.01 dBFS, worst tail
DC was −76.9 dBFS and there were no non-finite samples. All 36 register walks rose
in integrated loudness from pp through mf to ff. At 48 kHz the repeat stimulus
kept the same loudness to 0.1 LU (harp −21.9 LUFS, volute −22.3 LUFS).

These are signal and tuning tests. Calibration settings and recorded references
were unchanged. A transient detector can also flag intentional attacks, particularly
mallet strikes, so its count alone was never a reason to soften an attack.
