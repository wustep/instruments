# Sound audit

Each spectrogram shows the original above the correction, with the same time and frequency axes. The MP3s are short engine renders. Measurements use the uncompressed output.

## Flute at 22.05 kHz

[Before](flute-stop-before.mp3) · [After](flute-stop-after.mp3) · [Spectrum](flute-stop.png)

MIDI 76 at velocity 108 through the worklet, Stop at block 86 (128 frames each). Clearing twice lost the release between the clears. The last 4096 samples of the left channel dropped from −16.30 to −89.95 dBFS RMS. The 48 kHz control stayed at −96.03 dBFS.

## Hard timpani strokes at 22.05 kHz

[Before](timpani-before.mp3) · [After](timpani-after.mp3) · [Spectrum](timpani.png)

The clip plays MIDI 48, 54 and 57 at velocity 118. Across all 22 drums' pitches at that velocity the largest contact force fell from 2238 to 139 N. At velocity 127 it went from 4058 to 190 N, matching 44.1 kHz. The hardest rebound went from 3.03 to 0.56 times the incoming speed. The model, fitted voicing and all rates at or above 32 kHz are unchanged.
