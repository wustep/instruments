# Sound audit, second pass

Each pair uses the same input and gain. The spectrograms show before above and after below, each relative to its own peak.

## Trumpet at 22.05 kHz

[Before](trumpet-before.mp3) · [After](trumpet-after.mp3) · [Spectrogram](trumpet.png)

MIDI 52, 55 and 58 at velocity 80, isolated attacks with the default player and room. The strongest harmonic from 310 to 1080 ms moved from −29.1, −34.0 and −32.5 cents to +13.0, +4.1 and +1.6. The same notes at 44.1 kHz measure +13.0, +4.1 and +1.6. The player leaves some valve sharpness on the first note. The model alone was 41 cents flat there.

## Violin at 22.05 and 44.1 kHz

[Before](violin-before.mp3) · [After](violin-after.mp3) · [Spectrogram](violin.png)

MIDI 98 and 100 at velocity 118, isolated attacks at 22.05 kHz. The strongest peak from 310 to 1080 ms moved from −20.5 and −24.7 cents to −5.8 and −2.1. Stereo RMS in the same window moved from −10.58 and −21.34 to −11.78 and −22.52 dBFS. The 44.1 kHz loop is common to both rates. Its three highest stopped notes received a 6–15 cent correction measured across dynamics, limited so the short string stays in register when a player places the finger sharp.

## Cello at 22.05 kHz

[Before](cello22050-before.mp3) · [After](cello22050-after.mp3) · [Spectrogram](cello22050.png)

MIDI 81 at velocity 127. Between 310 and 1080 ms the dominant peak moved from 208.2 to 888.2 Hz, matching 44.1 kHz. Energy below 500 Hz fell from −4.84 to −25.88 dB relative to total energy. The original note was present under the low resonance.
