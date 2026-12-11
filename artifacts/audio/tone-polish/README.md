# Tone comparisons

Play each pair at the same volume. Both renders use the same MIDI events, player, room, limiter and unity gain. The baseline is `111c43b`. Each stereo MP3 is 48 kHz at 192 kb/s. Loudness is integrated LUFS before encoding. No clip was normalised.

| Instrument | Before | After | What to listen for | LUFS before → after |
|---|---|---|---|---|
| Flute · 7.10 s | [Play](flute-low-register-before.mp3) | [Play](flute-low-register-after.mp3) | The quiet opening C4 speaks earlier. The louder return has more upper harmonics. | −21.43 → −22.44 |
| Violin · 7.29 s | [Play](violin-bow-entry-before.mp3) | [Play](violin-bow-entry-after.mp3) | Hear the bow gather speed on the first two long notes. The short descending pair keeps its quick attack. | −19.31 → −20.03 |
| Tenor trombone · 6.98 s | [Play](trombone-low-intonation-before.mp3) | [Play](trombone-low-intonation-after.mp3) | Compare the pitch of the quiet opening B1 with its loud return. This change is subtle. | −19.78 → −19.86 |

[Measurements and stacked spectrograms](../../round3/tone-polish/README.md) · [Exact phrases and renderer](../../../scripts/render-tone.ts)
