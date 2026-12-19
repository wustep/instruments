# Tone comparisons

Play each pair at the same volume. Both renders use the same MIDI events, player, room, limiter and unity gain. The baseline is `111c43b`. Each stereo MP3 is 48 kHz at 192 kb/s. Loudness is integrated LUFS before encoding. No clip was normalised. The trumpet pair uses the 22.05 kHz model and is resampled only at encoding. The other six use the 48 kHz model.

| Instrument | Before | After | What to listen for | LUFS before → after |
|---|---|---|---|---|
| Flute · 7.10 s | [Play](flute-low-register-before.mp3) | [Play](flute-low-register-after.mp3) | The quiet opening C4 speaks earlier. The louder return has more upper harmonics. | −21.43 → −22.44 |
| Violin · 7.29 s | [Play](violin-bow-entry-before.mp3) | [Play](violin-bow-entry-after.mp3) | Hear the bow gather speed on the first two long notes. The short descending pair keeps its quick attack. | −19.31 → −20.03 |
| Tenor trombone · 6.98 s | [Play](trombone-low-intonation-before.mp3) | [Play](trombone-low-intonation-after.mp3) | Compare the pitch of the quiet opening B1 with its loud return. This change is subtle. | −19.78 → −19.86 |
| Double bass · 7.97 s | [Play](bass-vibrato-before.mp3) | [Play](bass-vibrato-after.mp3) | The opening C2 has less vibrato. Listen for the wider swing at forte and the quieter hand on the last E2. | −26.80 → −27.28 |
| Oboe · 6.82 s | [Play](oboe-soft-air-before.mp3) | [Play](oboe-soft-air-after.mp3) | Listen for air around the first two soft notes and its return on the last A4. | −22.16 → −22.18 |
| Bassoon · 6.87 s | [Play](bassoon-soft-air-before.mp3) | [Play](bassoon-soft-air-after.mp3) | The quiet D3 and F3 carry more breath. Listen for how the sound fills out toward the stronger A3. | −21.96 → −22.08 |
| Trumpet · 7.24 s | [Play](trumpet-low-rate-before.mp3) | [Play](trumpet-low-rate-after.mp3) | Compare the low E3 on both sides of the arch. The difference is specific to the 22.05 kHz engine. | −26.31 → −25.81 |

## Toward Morning, whole piece

Fable 5.2's symphonic movement (`/symphony`, 4 min 23 s) through the played path (`scripts/render-orchestra.ts --piece toward-morning --played`), thirteen parts with seats, limiters and the bus, rendered offline at 48 kHz, 192 kb/s, identical settings. Before is `111c43b`; after is this branch. The render is deterministic (the baseline re-rendered byte for byte). The mix went from −27.1 to −27.0 dBFS RMS and −8.1 to −7.5 dBFS peak.

| Render | Before | After |
|---|---|---|
| Whole piece · 4:23 | [Play](toward-morning/toward-morning-before.mp3) | [Play](toward-morning/toward-morning-after.mp3) |
| Excerpt · 1:40 to 2:40 | [Play](toward-morning/toward-morning-before-excerpt.mp3) | [Play](toward-morning/toward-morning-after-excerpt.mp3) |

[Measurements and stacked spectrograms](../../round3/tone-polish/README.md) · [Exact phrases and renderer](../../../scripts/render-tone.ts)
