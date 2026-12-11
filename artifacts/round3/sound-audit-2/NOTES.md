# Sound audit, second pass

Each pair uses the same input and gain. The spectrograms show before above and after below, each relative to its own peak.

## Trumpet at 22.05 kHz

[Before](trumpet-before.mp3) · [After](trumpet-after.mp3) · [Spectrogram](trumpet.png)

MIDI 52, 55 and 58 at velocity 80, isolated attacks with the default player and room. The strongest harmonic from 310 to 1080 ms moved from −29.1, −34.0 and −32.5 cents to +12.8, +3.7 and +1.0. The same notes at 44.1 kHz measure +13.0, +4.1 and +1.6. The player leaves some valve sharpness on the first note. The model alone was 41 cents flat there.

The final correction uses a 22.05 kHz table measured as in scripts/tune-trumpet.ts at that rate, with a 65536-point FFT and three passes applying the accumulated corrections. RMS error across 35 dry notes at velocity 80 fell from 21.12 to 0.12 cents. An earlier 2× render put the two channels of a seated trumpet 18.5 host samples apart, where whole-sample correlation peaked a period later. The native-rate table preserves the seat test and avoids extra processing.

## Violin at 22.05 and 44.1 kHz

[Before](violin-before.mp3) · [After](violin-after.mp3) · [Spectrogram](violin.png)

MIDI 98 and 100 at velocity 118, isolated attacks at 22.05 kHz. The strongest peak from 310 to 1080 ms moved from −20.5 and −24.7 cents to −5.8 and −2.1. Stereo RMS in the same window moved from −10.58 and −21.34 to −11.78 and −22.52 dBFS. The 44.1 kHz loop is common to both rates. Its three highest stopped notes received a 6–15 cent correction measured across dynamics, limited so the short string stays in register when a player places the finger sharp.

## Cello at 22.05 kHz

[Before](cello22050-before.mp3) · [After](cello22050-after.mp3) · [Spectrogram](cello22050.png)

MIDI 81 at velocity 127. Between 310 and 1080 ms the dominant peak moved from 208.2 to 888.2 Hz, matching 44.1 kHz. Energy below 500 Hz fell from −4.84 to −25.88 dB relative to total energy. The original note was present under the low resonance.

## Reed radiation

Velocity 80 at 22.05 kHz, stereo RMS in dBFS from 310 to 1080 ms. Convert the flow difference to the time step of the nearest reference rate. This halves the signal at 22.05 kHz and doubles it at 96 kHz before limiting. The 44.1 and 48 kHz signals are unchanged.

| Instrument | MIDI | Before | After | 44.1 kHz | Spectrogram |
|---|---:|---:|---:|---:|---|
| Oboe | 67 | [−13.12](oboe22050-before.mp3) | [−19.14](oboe22050-after.mp3) | −20.51 | [Pair](oboe22050.png) |
| Clarinet | 72 | [−14.78](clarinet22050-before.mp3) | [−20.81](clarinet22050-after.mp3) | −21.27 | [Pair](clarinet22050.png) |
| Bassoon | 51 | [−10.34](bassoon22050-before.mp3) | [−16.36](bassoon22050-after.mp3) | −17.25 | [Pair](bassoon22050.png) |
