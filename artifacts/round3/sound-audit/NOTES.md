# Sound audit

Each spectrogram shows the original above the correction, with the same time and frequency axes. The MP3s are short engine renders. Measurements use the uncompressed output.

## Flute at 22.05 kHz

[Before](flute-stop-before.mp3) · [After](flute-stop-after.mp3) · [Spectrum](flute-stop.png)

MIDI 76 at velocity 108 through the worklet, Stop at block 86 (128 frames each). Clearing twice lost the release between the clears. The last 4096 samples of the left channel dropped from −16.30 to −89.95 dBFS RMS. The 48 kHz control stayed at −96.03 dBFS.
