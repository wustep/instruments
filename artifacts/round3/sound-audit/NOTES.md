# Sound audit

Each spectrogram shows the original above the correction, with the same time and frequency axes. The MP3s are short engine renders. Measurements use the uncompressed output.

## Flute at 22.05 kHz

[Before](flute-stop-before.mp3) · [After](flute-stop-after.mp3) · [Spectrum](flute-stop.png)

MIDI 76 at velocity 108 through the worklet, Stop at block 86 (128 frames each). Clearing twice lost the release between the clears. The last 4096 samples of the left channel dropped from −16.30 to −89.95 dBFS RMS. The 48 kHz control stayed at −96.03 dBFS.

## Hard timpani strokes at 22.05 kHz

[Before](timpani-before.mp3) · [After](timpani-after.mp3) · [Spectrum](timpani.png)

The clip plays MIDI 48, 54 and 57 at velocity 118. Across all 22 drums' pitches at that velocity the largest contact force fell from 2238 to 139 N. At velocity 127 it went from 4058 to 190 N, matching 44.1 kHz. The hardest rebound went from 3.03 to 0.56 times the incoming speed. The model, fitted voicing and all rates at or above 32 kHz are unchanged.

## Trumpet at 96 kHz

[Before](trumpet-pitch-before.mp3) · [After](trumpet-pitch-after.mp3) · [Spectrum](trumpet-pitch.png)

The clip plays MIDI 52, 55 and 58 at velocity 80. The 96 kHz tuning table uses the harmonic sum in `scripts/tune-trumpet.ts`, starting with the original table and measuring three single passes in separate processes at 96 kHz with 131072 FFT points. Dry v80 RMS error fell from 33.2 cents to 0.2 by the third pass. With the player and room on, velocities 28, 72 and 118 across 35 pitches, the strongest harmonic was over 50 cents out on 22 of 105 notes before and zero after. Median absolute error fell from 28.7 to 7.0 cents. No other rate uses this table.

## Short violin string at 22.05 kHz

[Before](violin-pitch-before.mp3) · [After](violin-pitch-after.mp3) · [Spectrum](violin-pitch.png)

MIDI 98 and 100 at velocity 118. With the same 2× processing already used for the flute, the worst error of the strongest partial over 138 isolated violin notes at 22.05 kHz falls from 285.8 to 23.7 cents. The shortest string also failed at 24, 28 and 32 kHz. The violin above 32 kHz and the other strings use their existing paths.

## Flute register from the keys

[Before](flute-pitch-before.mp3) · [After](flute-pitch-after.mp3) · [Spectrum](flute-pitch.png)

MIDI 90 at velocity 118, starting at 20 ms at 48 kHz. At 44.1, 48 and 96 kHz, 11 pitches from D6, nine velocities from 90 to 127 and three start times, 21 of 891 attacks settled about five semitones high, all at 48 or 96 kHz. Opening the existing register vent as for file notes left none over 9 cents out (rounded). No change to the bare model, the lower two registers or file attacks.

## Glockenspiel stop

[Before](glockenspiel-stop-before.mp3) · [After](glockenspiel-stop-after.mp3) · [Spectrum](glockenspiel-stop.png)

Stop a ringing G5 at a crest (velocity 115, sample 9649 at 48 kHz). The first stopped sample differed from the uninterrupted stroke by −15.49 dBFS before and −71.23 dBFS after. All four rates reached zero active bars by 1.2 s. Ordinary key releases and the emergency hard reset stay unchanged.
