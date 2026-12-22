// "Falsework", a symphony in four movements for nineteen players. Claude Opus 5.6 (Anthropic), 2026. CC0 1.0.
//
// Falsework is the timber that holds an arch up until the arch can hold itself. Leonardo wrote that an arch is
// "nothing else than a strength caused by two weaknesses": each half would fall alone, and leaning on each other
// neither can. A key is made the same way. Its leading note wants to rise and the fourth above it wants to fall;
// alone, each is only unfinished; together they can go to one place. The symphony is built on that.
//
// Two themes, one from each bank, each the other's mirror image, step for step:
//   A, the left bank, rising:   E  F# G | B  A | G  A  B | C# D | D#   and there it stops, wanting E
//   B, the right bank, falling: G  F# E | C  D | E  D  C | B  Bb| A    and there it stops, wanting G#
// In E minor and G major, where they live, they cannot be played together: the fourth note of one is a semitone
// from the fourth of the other. With four sharps, the same notes on the same lines, they can.
// Their ends close on each other a step at a time (C#–B, D–Bb, D#–A) and the bass that carries that walks down
// A G F to E: the cadence the whole piece is waiting for.
// G, the falsework: a ground of ten notes, E C A B C F# A G F F, hammered "knock, tap-tap".
//
//   I.   Two Banks             each theme on its own side of a river; one attempt to join them, which fails
//   II.  Centering             the scaffolding goes up: a scherzo on the ground, with a trio for the carpenters
//   III. The Gap               the two halves lean out over the water, twelve semitones apart, ten, eight, six;
//                              the keystone (the volute, silent until then) is let down between them
//   IV.  Striking the Centres  variations on the ground; it is knocked away, blow by blow; and what it held up is
//                              left to stand by itself
import { Movement, type Opts, type Role } from './lib.ts';

// ================================================================== I. Two Banks
export const I = new Movement('I. Two Banks', 0, 4, 80);
{
  const m = I;
  const p = (who: string, a: number | [number, number], s: string, r?: Role, o?: Opts) => m.p(who, a, s, r, o);
  m.key(1, 1, true);
  m.key(27, 1);
  m.key(45, 1, true);
  m.tempo([1, 98], [5, 101], [15, 103], [17, 106], [21, 104], [23, 98], [26, 90], [27, 94], [32, 92], [33, 97], [38, 96], [39, 102], [43, 98], [44, 92], [45, 92], [50, 84], [52, 74], [53, 96], [57, 102], [61, 110], [65, 119], [66, 112], [67, 104], [68, 104], [69, 88], [75, 84], [78, 74], [80, 64], [80, 88]);
  m.dyn([1, 'pp'], [4, 'pp'], [5, 'p'], [10, 'p'], [11, 'mp'], [14, 'mf'], [15, 'mf'], [17, 'f'], [20, 'f'], [21, 'ff'], [22, 'mf'], [23, 'p'], [26, 'pp'], [27, 'p'], [31, 'mp'], [32, 'p'], [33, 'mp'], [36, 'mp'], [37, 'p'], [38, 'mp'], [39, 'mf'], [41, 'f'], [43, 'f'], [44, 'mp'], [45, '!mp'], [47, 'p'], [51, 'p'], [[52, 4], 'ppp'], [53, '!pp'], [57, 'p'], [60, 'mf'], [63, 'f'], [65, 'ff'], [68, 'ff'], [69, '!pp'], [73, 'p'], [76, 'pp'], [79, 'ppp'], [80, 'ppp']);
  m.section(1, 'river');
  m.section(5, 'A');
  m.section(17, 'A tutti');
  m.section(23, 'across');
  m.section(27, 'B');
  m.section(39, 'B tutti');
  m.section(45, 'calls');
  m.section(53, 'attempt');
  m.section(69, 'river again');

  // --- the river (1–4): a ninth on E, turning over
  const EM9 = 'E3e B3e F#4e G4e B4e G4e F#4e B3e';
  p('hp', 1, `${EM9} | ${EM9} | E3e C4e G4e B4e E5e B4e G4e C4e | ${EM9}`, 'second');
  p('cb', 1, 'E1w+w\\ | E2w+w', 'bass');
  p('va', 3, 'C4w~ | B3w\\', 'inner');
  p('v2', 3, 'G4w~ | F#4w\\', 'inner');
  p('ti', 1, 'E2q_', 'touch');
  p('gl', [2, 3], 'B6h | rh. F#6q', 'touch');

  // --- the left bank (5–16)
  p('vc', 5, 'E3q.~ F#3e~ G3h | B3h.~ A3q | G3q.~ A3e~ B3h | C#4h~ D4h~ | D#4w+h.\\');
  p('bn', 5, 'E3q.~ F#3e~ G3h | B3h.~ A3q | G3q.~ A3e~ B3h | C#4h~ D4h~ | D#4w+h.\\', 'with', { lv: -2 });
  p('hp', 5, 'E3e B3e E4e F#4e G4e F#4e E4e B3e | E3e D4e G4e A4e B4e A4e G4e D4e | E3e C4e E4e G4e B4e G4e E4e C4e | E3e C#4e E4e A4e D4e F#4e B4e F#4e | E3e B3e D#4e F#4e B4e F#4e D#4e B3e | E3e B3e D#4e A4e B4e A4e F#4e D#4e', 'inner', { lv: 1.5 });
  p('cb', 5, 'E2w+w | E2w+w | E2w~ | B1w\\', 'bass');
  p('v2', [9, 3], 'F#4h~ | A4h~ F#4h\\', 'bed');
  p('va', [9, 3], 'B3h+w\\', 'bed');

  p('vc h1', 11, 'G3q.~ A3e~ B3h | D4h.~ C#4q | B3q.~ D4e~ E4h | F#4h.~ E4q | E4h~ D4h~ | D#4w');
  p('cb', 11, 'G2w~ | F#2w | E2w~ | D2w | C2w~ | B1w<', 'bass');
  p('bn', 11, 'G2w~ | F#2w | E2w~ | D2w | C2w~ | B1w', 'inner');
  p('v2', 11, 'E4w~ | F#4w~ | G4w~ | A4w~ | G4h~ F#4h+w<', 'inner');
  p('va', 11, 'B3w~ | A3w~ | B3h~ C4h+w~ | A3w~ | B3w<', 'inner');
  p('cl', 13, 'G4w~ | A4w~ | G4h~ F#4h+w<', 'bed', { lv: 1 });
  p('hp', 11, 'G2e D3e G3e B3e E4e B3e G3e D3e | F#2e D3e F#3e B3e D4e B3e F#3e D3e | E2e B2e G3e B3e C4e E4e G4e E4e | D2e A2e F#3e C4e E4e C4e F#3e A2e | C2e G2e E3e A3e D3e F#3e A3e C4e | B1e F#2e B2e D#3e F#3e B3e D#4e F#4e', 'inner', { lv: 1.5 });
  p('v1', [16, 3], 'B4e~ C#5e~ D#5e~ F#5e', 'second');
  m.roll(16, 4, 'B2', -1);

  // --- the left bank, all of it (17–22)
  const LEFT = 'E3q.~ F#3e~ G3h | B3h.~ A3q | G3q.~ A3e~ B3h | C#4h~ D4h~';
  p('h1', 17, `${LEFT} | D#4w+w+h.\\`);
  p('h2 tb', 17, `${LEFT} | D#4w+w\\`, 'with');
  p('bn vc', 17, `${LEFT} | D#4w+w\\`, 'with', { lv: -1 });
  p('tu cb', 17, 'E2w | G2h.~ D2q | C2w | A1h~ B1h | B1w+w\\', 'bass', { lv: 1 });
  p('v1', 17, 'E5s~ F#5s~ G5s~ F#5s E5s~ B4s~ G4s~ B4s E5s~ F#5s~ G5s~ F#5s E5s~ B4s~ G4s~ B4s | D5s~ E5s~ G5s~ E5s D5s~ B4s~ G4s~ B4s D5s~ E5s~ G5s~ E5s F#5s~ D5s~ A4s~ D5s | E5s~ F#5s~ G5s~ F#5s E5s~ C5s~ G4s~ C5s E5s~ G5s~ B5s~ G5s E5s~ C5s~ B4s~ C5s | C#5s~ E5s~ A5s~ E5s C#5s~ A4s~ E4s~ A4s D5s~ F#5s~ B5s~ F#5s D5s~ B4s~ F#4s~ B4s | D#5s~ F#5s~ B5s~ F#5s D#5s~ B4s~ F#4s~ B4s D#5s~ F#5s~ B5s~ F#5s D#5s~ B4s~ F#4s~ B4s | D#5s~ F#5s~ B5s~ F#5s D#5s~ B4s~ F#4s~ B4s Eb5s~ G5s~ Bb5s~ G5s Eb5s~ Bb4s~ G4s~ Bb4s', 'second', { lv: -1.5 });
  p('v2', 17, 'G4e~ B4e E4e~ B4e G4e~ B4e E4e~ B4e | G4e~ B4e D4e~ B4e F#4e~ A4e D4e~ A4e | G4e~ C5e E4e~ C5e G4e~ B4e E4e~ B4e | E4e~ A4e C#4e~ A4e F#4e~ B4e D4e~ B4e | F#4e~ B4e D#4e~ B4e F#4e~ B4e D#4e~ B4e | F#4h~ G4h~', 'inner');
  p('va', 17, 'B3e~ E4e G3e~ E4e B3e~ E4e G3e~ E4e | B3e~ D4e G3e~ D4e A3e~ D4e F#3e~ D4e | C4e~ E4e G3e~ E4e C4e~ E4e G3e~ E4e | A3e~ E4e A3e~ C#4e B3e~ F#4e B3e~ D4e | B3e~ F#4e B3e~ D#4e B3e~ F#4e B3e~ D#4e | B3h~ Bb3h~', 'inner');
  p('ob', 17, 'B4w~ | D5w~ | E5w+h~ F#5h+w+h\\', 'inner');
  p('cl', 17, 'G4w~ | B4w~ | C5w~ | C#5h~ D5h~ | D#5w+h\\', 'inner');
  p('fl', 17, 'E5w~ | G5h.~ A5q~ | B5w~ | A5h~ B5h+w+h\\', 'inner');
  p('t1', 20, 'C#5h~ D5h~ | D#5w+h.\\', 'with', { lv: 1 });
  p('t2', 20, 'A4h~ B4h+w+h\\', 'second');
  p('ti', 17, 'E2q> rh E2e E2e | rw | E2q> rh. | rh B2e B2e B2q', 'touch', { lv: 2 });
  m.roll(21, 7, 'B2', 0);
  p('hp', 21, 'B2e F#3e B3e D#4e F#4e B4e D#5e F#5e | D#5e B4e F#4e D#4e Eb4e Bb3e G3e Eb3e', 'touch');

  // --- across (23–26): D# is Eb, seen from the other side
  p('cb', 23, 'Eb2w~ | C2w~ | D2w+w\\', 'bass');
  p('bn', 23, 'Bb2w~ | Eb3w~ | D3w+w\\', 'bed');
  p('va', 23, 'Bb3w+w~ | A3w+w\\', 'bed', { lv: 1 });
  p('v2', 23, 'G4w+w | G4w~ | F#4w\\', 'bed', { lv: 1 });
  p('cl', 23, 'rq Bb4q~ Eb5q.~ D5e~ | C5h.~ D5q | G4q.~ A4e~ C5h~ | A4w\\', 'lead', { lv: 1 });
  p('hp', 23, 'Eb3e Bb3e F4e G4e Bb4e G4e F4e Bb3e | C3e G3e D4e Eb4e G4e Eb4e D4e G3e | D3e A3e C4e G4e A4e G4e C4e A3e | D3e F#3e A3e C4e D4s F#4s A4s C5s D5s F#5s A5s C6s', 'second', { lv: 1 });

  // --- the right bank (27–38)
  const RIGHT = 'G5q.~ F#5e~ E5h | C5h.~ D5q | E5q.~ D5e~ C5h | B4h~ Bb4h~';
  p('v1', 27, `${RIGHT} | A4w+h.\\`);
  p('fl', 27, 'G5q.~ F#5e~ E5h | C5h.~ D5q | E5q.~ D5e~ C5h\\', 'with', { lv: -2 });
  p('v2', 27, 'B4h~ G4h~ | E4h.~ G4q | G4h~ E4h~ | D4w+w~ | C4w\\', 'inner');
  p('va', 27, 'D4h~ B3h~ | C4h.~ D4q~ | E4h~ C4h~ | G3w~ | A3w+w\\', 'inner');
  p('vc', 27, 'G2h~ E2h~ | A2h.~ B2q~ | C3h~ A2h~ | G2w~ | F#2w+w\\', 'bass', { lv: -1 });
  p('hp', 27, 'G3e D4e G4e B4e E3e B3e E4e G4e | A3e C4e E4e G4e A4e E4e B3e D4e | C4e E4e G4e C5e A3e C4e E4e A4e | G3e B3e D4e G4e G3e Bb3e D4e G4e | F#3e A3e D4e F#4e A4e F#4e D4e A3e | F#3e A3e C4e D4e F#4e A4e C5e D5e', 'second', { lv: -1 });
  p('gl', 27, 'G6h rh | rw | E6h rh | rw | rh A6h', 'touch');

  p('ob', 33, 'E5q.~ D5e~ C5h | A4h.~ B4q | C5q.~ A4e~ G4h~ | F4h.~ G4q | G4h~ A4h~ | Ab4w');
  p('cl', 33, 'C5q.~ B4e~ A4h | F#4h.~ G4q | A4q.~ F#4e~ E4h~ | C4h.~ D4q | Eb4h~ F4h~ | Eb4w', 'second');
  p('v1', 33, 'G5w~ | F#5h.~ G5q~ | E5w~ | F5w~ | Eb5w+w<', 'second', { lv: -2 });
  p('v2', 33, 'E4w~ | D4w~ | C4h~ B3h~ | A3w~ | Bb3h~ C4h+w<', 'inner');
  p('va', 33, 'G3h~ A3h+h.~ B3q~ | A3h~ G3h~ | F3w~ | G3h~ F3h~ | Ab3w<', 'inner');
  p('vc', 33, 'C3h~ A2h~ | D3h.~ G2q | A2h~ E2h~ | F2w~ | Eb2h~ F2h~ | C2w', 'bass', { lv: -1 });
  p('cb', 33, 'C2h~ A1h~ | D2w~ | C2h~ E2h~ | F2w~ | Eb2h~ F2h~ | C2w', 'bass');
  p('h1', 36, 'C4w~ | Bb3h~ C4h+w<', 'bed', { lv: 1 });
  p('h2', 36, 'F3w~ | G3h~ A3h~ | Ab3w<', 'bed', { lv: 1 });
  p('hp', 33, 'C3e G3e E4e G4e A2e E3e C4e E4e | D3e A3e C4e F#4e A4e F#4e G3e B3e | A2e E3e A3e C4e E3e G3e B3e E4e | F2e C3e A3e C4e F4e C4e A3e C3e | Eb3e Bb3e Eb4e G4e F3e C4e F4e A4e | C3e Ab3e C4e Eb4e Ab4e C5e Eb5e Ab5e', 'inner', { lv: 2 });

  // --- the right bank, all of it (39–44)
  p('v1', 39, `${RIGHT} | A4w+h.\\`);
  p('ob', 39, `${RIGHT} | A4w+h.\\`, 'with');
  p('fl', 39, `${RIGHT} | A4w+h.\\`, 'with', { tp: 12, lv: -1.5 });
  p('t1', 42, 'B4h~ Bb4h~ | A4w+h.\\', 'with', { lv: -1.5 });
  p('v2', 39, 'B4q.~ A4e~ G4h~ | E4h.~ F#4q~ | G4q.~ F#4e~ E4h~ | D4w | D4w+h.\\', 'inner', { lv: 1 });
  p('va', 39, 'G3e~ D4e B3e~ D4e G3e~ B3e E4e~ B3e | A3e~ E4e C4e~ E4e A3e~ C4e D4e~ A3e | G3e~ C4e E4e~ C4e A3e~ C#4e E4e~ C#4e | G3e~ B3e D4e~ B3e G3e~ Bb3e D4e~ Bb3e | A3e~ D4e F#4e~ D4e A3e~ D4e F#4e~ D4e | A3e~ C4e F#4e~ C4e A3e~ C4e D4q\\', 'inner');
  p('h1', 39, 'D4h~ E4h | E4h.~ D4q~ | C4h~ C#4h~ | D4w | D4w+h.\\', 'second', { lv: -2 });
  p('h2', 39, 'G3w~ | A3w~ | G3h~ A3h~ | B3h~ Bb3h~ | A3w+h.\\', 'inner');
  p('vc bn', 39, 'G2h~ E2h~ | A2h.~ D3q~ | C3h~ C#3h~ | D3w | D3w+h.\\', 'bass', { lv: -1 });
  p('cb', 39, 'G2h~ E2h~ | A1h.~ D2q~ | C2h~ C#2h~ | D2w | D2w+h.\\', 'bass');
  p('tb', 42, 'D3w | D3w+h.\\', 'inner');
  p('gl', 39, 'G6q. F#6e E6h | C6h. D6q | E6q. D6e C6h | B5h Bb5h | A5w', 'touch', { lv: 1 });
  p('ti', 39, 'G2q rh. | rw | rw | D3q rh.', 'touch', { lv: 1 });
  m.roll(43, 6, 'D3', -3);
  p('hp', 39, 'G2e D3e G3e B3e E2e B2e G3e B3e | A2e E3e A3e C4e E4e C4e D3e F#3e | C3e G3e C4e E4e C#3e G3e A3e E4e | D3e G3e B3e D4e D3e G3e Bb3e D4e | D3e A3e D4e F#4e A4e F#4e D4e A3e | D3e A3e C4e F#4e A4e F#4e C4e A3e', 'touch', { lv: 1 });

  // --- calls across the water (45–52), and the two last notes held against each other
  p('h1', 45, 'E3q.~ F#3e~ G3h\\ | rw | G3q.~ A3e~ B3h\\ | rw | C#4h~ D4h\\ | rw | D#4w+h.\\', 'lead', { lv: 1 });
  p('tb', 45, 'E3q.~ F#3e~ G3h\\ | rw | G3q.~ A3e~ B3h\\', 'with', { lv: -2 });
  p('t1', 46, 'G5q.~ F#5e~ E5h\\ | rw | E5q.~ D5e~ C5h\\ | rw | B4h~ Bb4h~ | A4w+h.\\', 'lead', { lv: 0 });
  p('ob', 46, 'G5q.~ F#5e~ E5h\\ | rw | E5q.~ D5e~ C5h\\', 'with', { lv: -2 });
  p('vc', 45, 'E2w~ | C2w~ | D2w~ | A2w~ | C#3h~ D3h~ | B2h~ Bb2h\\', 'bed', { lv: 2 });
  p('va', 45, 'B3w+w | B3w~ | A3w+w~ | G3w\\', 'bed');
  p('v2', 45, 'G4w+w | G4w~ | E4w+h~ F#4h~ | D4w\\', 'bed');
  p('hp', 45, `${EM9} | E3e C4e F#4e G4e B4e G4e F#4e C4e | D3e B3e F#4e G4e B4e G4e F#4e B3e | A2e E3e C4e E4e A4e E4e C4e E3e | C#3e A3e E4e G4e D3e A3e F#4e A4e | G2e D3e B3e G4e G2e D3e Bb3e G4e`, 'inner', { lv: 1 });
  m.roll(51, 7, 'B2', -5);

  // --- an attempt (53–68): the bass climbs by semitones, the banks reach for each other, and they meet a semitone out
  p('vc bn', 53, 'E3q.~ F#3e~ G3h | F#3q.~ G3e~ A3h | G3q.~ A3e~ B3h | G#3q.~ A3e~ B3h | A3q.~ B3e~ C4h | A#3q.~ B3e~ C#4h | B3q.~ C#4e~ D4h | C4q.~ D4e~ E4h', 'lead');
  p('h1', 57, 'A3q.~ B3e~ C4h | A#3q.~ B3e~ C#4h | B3q.~ C#4e~ D4h | C4q.~ D4e~ E4h', 'with');
  p('tb h2', 59, 'B3q.~ C#4e~ D4h | C4q.~ D4e~ E4h', 'with', { lv: -1 });
  p('v1', [53, 3], 'A5q.~ G5e~ | F#5h D6q.~ C6e~ | B5h B5q.~ A5e~ | G#5h E6q.~ D6e~ | C6h C6q.~ B5e~ | A#5h C#6q.~ E6e~ | D6h D6q.~ C6e~ | B5h rh', 'with');
  p('ob', [57, 3], 'C6q.~ B5e~ | A#5h C#6q.~ E6e~ | D6h D6q.~ C6e~ | B5h rh', 'with', { lv: -1 });
  p('fl', [59, 3], 'D6q.~ C6e~ | B5h rh', 'with', { lv: -2 });
  p('cl', 57, 'A4q.~ B4e~ C5h | A#4q.~ B4e~ C#5h | B4q.~ C#5e~ D5h | C5q.~ D5e~ E5h', 'second');
  p('cb', 53, 'E2w~ | F#2w | G2w~ | G#2w | A2w~ | Bb2w | B2w~ | C3w', 'bass', { lv: 1 });
  p('tu', 57, 'A1w~ | Bb1w | B1w~ | C2w', 'bass');
  p('va', 53, 'G3e~ B3e E4e~ B3e G3e~ B3e E4e~ B3e | A3e~ D4e F#4e~ D4e A3e~ D4e F#4e~ D4e | B3e~ D4e G4e~ D4e B3e~ D4e G4e~ D4e | B3e~ D4e E4e~ D4e B3e~ D4e E4e~ D4e | C4e~ E4e A4e~ E4e C4e~ E4e A4e~ E4e | C#4e~ E4e F#4e~ E4e C#4e~ E4e F#4e~ E4e | D4e~ F#4e B4e~ F#4e D4e~ F#4e B4e~ F#4e | E4e~ G4e C5e~ G4e E4e~ G4e C5e~ G4e', 'inner', { lv: 1 });
  p('v2', 55, 'D5e~ B4e G4e~ B4e D5e~ B4e G4e~ B4e | D5e~ B4e G#4e~ B4e D5e~ B4e G#4e~ B4e | E5e~ C5e A4e~ C5e E5e~ C5e A4e~ C5e | E5e~ C#5e A#4e~ C#5e E5e~ C#5e A#4e~ C#5e | F#5e~ D5e B4e~ D5e F#5e~ D5e B4e~ D5e | G5e~ E5e C5e~ E5e G5e~ E5e C5e~ E5e', 'inner', { lv: 1 });

  const CLIMB = 'C#4e.~ D4s~ E4q D4e.~ E4s~ F#4q | D#4e.~ E4s~ F#4q E4e.~ F#4s~ G4q | F3e.~ G3s~ A3q F#3e.~ G3s~ A3q | G3e.~ A3s~ B3q G#3e.~ A3s~ B3q | A3e.~ B3s~ C4q A#3e.~ B3s~ C#4q';
  p('vc bn h1 h2 tb', 61, CLIMB, 'with');
  p('v1', 61, 'G5e.~ F#5s~ E5q A5e.~ G5s~ F#5q | A5e.~ G5s~ F#5q B5e.~ A5s~ G5q | C6e.~ Bb5s~ A5q C6e.~ B5s~ A5q | D6e.~ C6s~ B5q D6e.~ C6s~ B5q | E6e.~ D6s~ C6q E6e.~ D6s~ C#6q', 'lead');
  p('fl ob', 61, 'G5e.~ F#5s~ E5q A5e.~ G5s~ F#5q | A5e.~ G5s~ F#5q B5e.~ A5s~ G5q | C6e.~ Bb5s~ A5q C6e.~ B5s~ A5q | D6e.~ C6s~ B5q D6e.~ C6s~ B5q | E6e.~ D6s~ C6q E6e.~ D6s~ C#6q', 'with', { lv: -1.5 });
  p('t1', 63, 'C5e.~ Bb4s~ A4q C5e.~ B4s~ A4q | D5e.~ C5s~ B4q D5e.~ C5s~ B4q | E5e.~ D5s~ C5q E5e.~ D5s~ C#5q', 'with');
  p('t2', 63, 'A4q F4q A4q F#4q | B4q G4q B4q G#4q | C5q A4q C#5q A#4q', 'second');
  p('cl', 61, 'E4e~ G4e B4e~ G4e F#4e~ A4e C5e~ A4e | F#4e~ A4e C5e~ A4e G4e~ B4e E5e~ B4e | A4q C5q A4q E5q | B4q D5q B4q F5q | C5q E5q C#5q G5q', 'inner', { lv: 1 });
  p('cb', 61, 'C#2h~ D2h | D#2h~ E2h | F2h~ F#2h | G2h~ G#2h | A2h~ Bb2h', 'bass', { lv: 1 });
  p('tu', 61, 'C#2h~ D2h | D#2h~ E2h | F1h~ F#1h | G1h~ G#1h | A1h~ Bb1h', 'bass', { lv: 1 });
  p('v2', 61, 'G4e~ B4e E5e~ B4e A4e~ C5e F#5e~ C5e | A4e~ C5e F#5e~ C5e B4e~ E5e G5e~ E5e | A4s~ C5s~ F5s~ C5s A4s~ C5s~ F5s~ C5s A4s~ C5s~ E5s~ C5s A4s~ C5s~ E5s~ C5s | B4s~ D5s~ G5s~ D5s B4s~ D5s~ G5s~ D5s B4s~ D5s~ F5s~ D5s B4s~ D5s~ F5s~ D5s | C5s~ E5s~ A5s~ E5s C5s~ E5s~ A5s~ E5s C#5s~ E5s~ G5s~ E5s C#5s~ E5s~ G5s~ E5s', 'inner', { lv: 2 });
  p('va', 61, 'E4e~ G4e B4e~ G4e F#4e~ A4e C5e~ A4e | F#4e~ A4e C5e~ A4e G4e~ B4e E5e~ B4e | F4s~ A4s~ C5s~ A4s F4s~ A4s~ C5s~ A4s E4s~ F#4s~ A4s~ F#4s E4s~ F#4s~ A4s~ F#4s | G4s~ B4s~ D5s~ B4s G4s~ B4s~ D5s~ B4s F4s~ G#4s~ B4s~ G#4s F4s~ G#4s~ B4s~ G#4s | E4s~ A4s~ C5s~ A4s E4s~ A4s~ C5s~ A4s E4s~ G4s~ A#4s~ G4s E4s~ G4s~ A#4s~ G4s', 'inner', { lv: 2 });
  p('ti', 61, 'rh. E2e E2e | rh. E2e E2e | E2q rq B2q rq | E2q rq B2q E2e E2e', 'touch', { lv: 1 });
  m.roll(65, 4, 'B2', 1);

  // 66: the two themes begin together, as they are; 67: their fourth notes are B and C
  p('tb h1 h2 vc bn', 66, 'E3q.~ F#3e~ G3h~ | B3w+q', 'with', { arch: 0 });
  p('v1 t1 ob', 66, 'G5q.~ F#5e~ E5h~ | C5w+q', 'lead', { arch: 0 });
  p('fl', 66, 'G6q.~ F#6e~ E6h~ | C6w+q', 'with', { arch: 0, lv: -1 });
  p('t2', 66, 'B4q.~ A4e~ G4h~ | B4w+q', 'second', { arch: 0, lv: 1.5 });
  p('cl', 66, 'E5q.~ D5e~ B4h~ | F#5w+q', 'second', { arch: 0 });
  p('v2', 66, 'E5q.~ D5e~ B4h~ | B5w+q', 'second', { arch: 0, lv: 1 });
  p('va', 66, 'G4q.~ F#4e~ G4h~ | F#5w+q', 'second', { arch: 0, lv: 1 });
  p('tu cb', 66, 'E2w | C2w+q', 'bass', { arch: 0, lv: 2 });
  p('hp', 66, '[E2 E3 G3 B3]q> rh. | [C2 C3 G3 B3 E4]q>', 'touch', { lv: 2, roll: 0.012 });
  p('ti', 66, 'E2q^ rq E2e E2e E2q', 'touch', { lv: 3 });
  m.roll(67, 4, 'E2', 3);
  p('ti', 68, 'E2q^', 'touch', { lv: 3 });

  // --- the river, which has not noticed (69–81)
  p('hp', 69, `${EM9} | ${EM9} | E3e C#4e E4e A4e D4e F#4e B4e F#4e | E3e B3e D#4e F#4e B4e F#4e D#4e B3e | E3e B3e E4e G4e E3e Bb3e E4e G4e | E3e A3e C4e F4e A4e F4e C4e A3e | E3q B3q D#4q A4q | E3q B3q D#4q A4q | ${EM9} | E3q B3q F#4q G4q | E3h F#4h`, 'second');
  p('cb', 69, 'E2w+w | E2w+w | E2w+w | E2w+w | E1w+w+w\\', 'bass');
  p('ti', 69, 'E2q_', 'touch');
  p('vc', 71, 'C#4h~ D4h~ | D#4w+h.\\', 'lead', { lv: 2 });
  p('bn', 71, 'C#4h~ D4h~ | D#4w+h.\\', 'with', { lv: -1 });
  p('fl', 73, 'B5h~ Bb5h~ | A5w+w\\', 'lead', { lv: 0 });
  p('v1', 73, 'B5h~ Bb5h~ | A5w+w\\', 'with', { lv: -2 });
  p('h1', 75, 'D#4w+h.\\', 'lead', { lv: 0 });
  p('v2', 71, 'E4h~ F#4h+w~ | G4w~ | F4w\\', 'bed', { lv: 1 });
  p('va', 71, 'A3h~ B3h+w\\ | G3w~ | A3w\\', 'bed', { lv: 1 });
  p('gl', 77, 'rh B6h | rw | rh F#6h', 'touch');
}

// ================================================================== II. Centering
export const II = new Movement('II. Centering', I.end, 3, 114);
{
  const m = II;
  const p = (who: string, a: number | [number, number], s: string, r?: Role, o?: Opts) => m.p(who, a, s, r, o);
  const bars = (...b: string[]) => b.join(' | ');
  m.key(1, 1, true);
  m.key(51, 0);
  m.key(81, 1, true);
  m.tempo([1, 206], [31, 210], [41, 213], [49, 210], [50, 194], [51, 176], [60, 172], [61, 178], [70, 172], [71, 180], [79, 174], [80, 160], [81, 208], [93, 216], [103, 216], [108, 210], [111, 196], [112, 170], [113, 140], [114, 140], [114, 100]);
  m.dyn([1, 'p'], [10, 'p'], [11, 'mp'], [20, 'mp'], [21, 'mp'], [30, 'mf'], [31, 'mf'], [40, 'f'], [41, 'f'], [47, 'ff'], [49, 'f'], [50, 'mp'], [51, '!mp'], [57, 'mp'], [60, 'p'], [61, 'mp'], [66, 'mf'], [70, 'mp'], [71, 'mf'], [77, 'mf'], [80, 'mp'], [81, '!p'], [83, 'pp'], [88, 'p'], [92, 'f'], [93, 'ff'], [102, 'ff'], [103, 'ff'], [107, 'f'], [108, '!mp'], [110, 'p'], [112, 'pp'], [113, 'pp']);
  for (const [b, n] of [[1, 'ground'], [21, 'tune'], [41, 'tutti'], [51, 'trio'], [81, 'ground again'], [93, 'tutti again'], [103, 'last nails']] as const) m.section(b, n);

  // --- the ground, a note to a bar, knocked in: knock, tap-tap, knock
  const VC = bars("E2q, E3e' E3e' B2q'", "C2q, C3e' C3e' G2q'", "A2q, A3e' A3e' E3q'", "B2q, B3e' B3e' F#3q'", "C3q, C4e' C4e' G3q'", "F#2q, F#3e' F#3e' C3q'", "A2q, A3e' A3e' E3q'", "G2q, G3e' G3e' D3q'", "F2q, F3e' F3e' C3q'", "F2q, F3e' F3e' B2q'");
  const CB = bars('E2q, rh', 'C2q, rh', 'A1q, rh', 'B1q, rh', 'C2q, rh', 'F#2q, rh', 'A1q, rh', 'G2q, rh', 'F2q, rh', "F2q, rq B1q'");
  const HP = bars('E2q [G3 B3]e [G3 B3]e [E3 B3]q', 'C2q [G3 C4]e [G3 C4]e [E3 C4]q', 'A2q [A3 C4]e [A3 C4]e [E3 C4]q', 'B2q [A3 D#4]e [A3 D#4]e [F#3 B3]q', 'C3q [G3 E4]e [G3 E4]e [E3 C4]q', 'F#2q [A3 E4]e [A3 E4]e [F#3 C4]q', 'A2q [A3 E4]e [A3 E4]e [E3 C4]q', 'G2q [Bb3 D4]e [Bb3 D4]e [G3 D4]q', 'F2q [A3 C4]e [A3 C4]e [F3 C4]q', 'F2q [A3 D#4]e [A3 D#4]e [B3 D#4]q');
  const at = [1, 11, 21, 31, 41, 83, 93] as const;
  const HPW = HP.replace('A2q [A3 E4]e [A3 E4]e [E3 C4]q', 'A2q [A3 E4]e [A3 E4]e [E3 C#4]q');
  for (const [i, b] of at.entries()) {
    p('vc', b, VC, i ? 'bass' : 'with', { lv: i ? 0 : -1 });
    p('cb', b, CB, 'bass');
    p('hp', b, b === 41 || b === 93 ? HPW : HP, 'touch', { lv: i === 0 || i === 5 ? 3 : 1 });
  }
  // (the tuba holds what the others knock: a short low note of its own would only be late)
  for (const b of [31, 41, 93]) p('tu', b, bars('E2h.~', 'C2h.~', 'A1h.~', 'B1h.', 'C2h.~', 'F#2h.~', 'A1h.~', 'G1h.~', 'F1h.+h rq'), 'bass', { lv: -1.5 });
  const TI = bars('E2q> rh', 'rh.', 'rq E2e E2e E2q', 'rq B2e B2e B2q', 'rh.', 'rh.', 'rq E2e E2e E2q', 'rh.', 'rh.', 'rq B2e B2e B2q');
  for (const b of [1, 21, 83]) p('ti', b, TI, 'touch', { lv: 1 });
  for (const b of [31, 41, 93]) p('ti', b, bars('E2q> E2e E2e B2q', 'rh.', 'E2q rq E2q', 'B2q B2e B2e B2q', 'rh.', 'rq E2e E2e E2q', 'E2q rh', 'rq G2e G2e G2q', 'rh.', 'B2q B2e B2e B2q'), 'touch', { lv: 2 });
  p('gl', 1, bars('rh.', 'rh G6q', 'rh.', 'rh F#6q', 'rh.', 'rh A6q', 'rh.', 'rq G6q rq', 'rh.', 'rq B6e B6e F6q'), 'touch');

  // --- cross-bracing: half notes laid across the bars, three to two
  const BRACE2 = 'B4h~ G4q+q~ E4h | C5h~ A4q+q~ F#4h | G4h~ A4q+q~ C5h+h~ A4q+q~ Bb4h~ | A4h~ F4q+q~ A4h\\';
  const BRACEA = 'E4h~ B3q+q~ C4h | E4h~ C4q+q~ B3h | C4h~ E4q+q~ F#4h~ | E4h~ C4q+q~ D4h~ | C4h~ A3q+q~ B3h\\';
  for (const b of [11, 21, 83]) {
    p('v2', b, BRACE2, 'inner', { lv: 1.5 });
    p('va', b, BRACEA, 'inner', { lv: 1.5 });
  }

  // --- the tune, which is the left bank's in a hurry; and under it the right bank's, going the other way
  const T6 = ['E5e~ F#5e G5q, B5q,', 'A5e~ G5e E5q, C5q,', 'A4e~ B4e C5q, E5q,', 'D#5e~ E5e F#5q, B4q,', 'G5e~ A5e B5q, G5q,', 'C6e~ B5e A5q, F#5q,'];
  const U6 = ['B3e~ A3e G3q, E3q,', 'G3e~ A3e C4q, E4q,', 'E4e~ D4e C4q, A3q,', 'F#3e~ G3e A3q, D#4q,', 'E4e~ D4e C4q, G3q,', 'A3e~ B3e C4q, E4q,'];
  const T = bars(...T6, 'A5q.~ B5e~ C6q~', 'Bb5q.~ A5e~ G5q', 'A5h.', 'rq B4e~ D#5e F5q,');
  const TW = bars(...T6, 'B5q.~ A5e~ B5q~', 'Bb5q.~ A5e~ Bb5q~', 'A5h.', 'rq B4e~ D#5e F5q,');
  const U = bars(...U6, 'C4q.~ B3e~ A3q~', 'Bb3q.~ A3e~ G3q~', 'A3h.~', 'B3h.\\');
  const UW = bars(...U6, 'C#4h.~', 'D4h.~', 'D#4h.', 'D#4h rq');
  p('bn', 11, U, 'lead');
  p('cl', 21, T, 'lead');
  p('ob', 25, bars(...T6.slice(4), 'A5q.~ B5e~ C6q~', 'Bb5q.~ A5e~ G5q', 'A5h.', 'rq B4e~ D#5e F5q,'), 'with', { lv: -1 });
  p('bn', 27, bars('C4q.~ B3e~ A3q~', 'Bb3q.~ A3e~ G3q~', 'A3h.~', 'B3h.'), 'second');
  p('gl', 24, bars('rh F#6q', 'rh.', 'rh A6q', 'rh.', 'rh G6q', 'rh.', 'rq B6e B6e F6q'), 'touch');
  const VAR = bars('E4e~ B3e G3e~ B3e E4e~ B3e', 'E4e~ C4e G3e~ C4e E4e~ C4e', 'E4e~ C4e A3e~ C4e E4e~ C4e', 'D#4e~ B3e A3e~ B3e D#4e~ B3e', 'E4e~ C4e G3e~ C4e E4e~ C4e', 'E4e~ C4e A3e~ C4e F#4e~ C4e');
  p('v1 fl', 31, T, 'lead', { lv: -1 });
  p('bn h1', 31, U, 'second', { lv: 0.5 });
  p('v2', 31, BRACE2, 'inner', { lv: 1 });
  p('va', 31, `${VAR} | E4e~ C4e A3e~ C4e E4e~ C4e | D4e~ Bb3e G3e~ Bb3e D4e~ Bb3e | C4e~ A3e F3e~ A3e C4e~ A3e | D#4e~ B3e A3e~ B3e D#4e~ B3e`, 'inner', { lv: 1 });
  p('h2', 35, bars('E3h.~', 'F#3h.', 'E3h.~', 'D3h.~', 'C3h.', 'B2h.'), 'inner');
  p('cl', 31, bars('G4h. ', 'E4h.~', 'C4h.~', 'D#4h.~', 'E4h.~', 'F#4h.', 'E4h.~', 'D4h.~', 'C4h.~', 'B3h.'), 'inner');

  const R1 = bars("rq B4e' B4e' E5q'", "rq C5e' C5e' E5q'", "rq C5e' C5e' A4q'", "rq B4e' B4e' F#4q'", "rq C5e' C5e' G4q'", "rq C5e' C5e' A4q'", "rq C#5e' C#5e' A4q'", "rq D5e' D5e' Bb4q'", "rq C5e' C5e' A4q'");
  const R2 = bars("rq G4e' G4e' B4q'", "rq G4e' G4e' C5q'", "rq A4e' A4e' E4q'", "rq F#4e' F#4e' D#4q'", "rq G4e' G4e' E4q'", "rq F#4e' F#4e' E4q'", "rq G4e' G4e' E4q'", "rq Bb4e' Bb4e' G4q'", "rq A4e' A4e' F4q'");
  for (const [b, end] of [[41, 'rq B4e~ D5e F5q,'], [93, 'rq B4e~ D#5e F5q,']] as const) {
    const top = TW.replace('rq B4e~ D#5e F5q,', end);
    p('v1 ob', b, top, 'lead');
    p('cl', b, top, 'with', { lv: -1 });
    p('fl', b, top, 'with', { tp: 12, lv: -3 });
    p('h1 h2 tb', b, UW, 'with', { lv: -0.5 });
    p('bn', b, UW, 'second');
    p('t1', b, `${R1} | rh.`, 'second', { lv: -1.5 });
    p('t2', b, `${R2} | rh.`, 'second', { lv: -2.5 });
    p('va', b, `${VAR} | E4e~ C#4e A3e~ C#4e E4e~ C#4e | D4e~ Bb3e G3e~ Bb3e D4e~ Bb3e | C4e~ A3e F3e~ A3e C4e~ A3e | ${b === 41 ? 'D4e~ B3e A3e~ B3e D4e~ B3e' : 'D#4e~ B3e A3e~ B3e D#4e~ B3e'}`, 'inner', { lv: 2 });
    p('v2', b, bars('G4e~ B4e E5e~ B4e G4e~ B4e', 'G4e~ C5e E5e~ C5e G4e~ C5e', 'A4e~ C5e E5e~ C5e A4e~ C5e', 'F#4e~ B4e D#5e~ B4e F#4e~ B4e', 'G4e~ C5e E5e~ C5e G4e~ C5e', 'A4e~ C5e E5e~ C5e A4e~ C5e', 'G4e~ C#5e E5e~ C#5e G4e~ C#5e', 'G4e~ Bb4e D5e~ Bb4e G4e~ Bb4e', 'F4e~ A4e C5e~ A4e F4e~ A4e', 'F4e~ A4e B4e~ A4e F4e~ A4e'), 'inner', { lv: 2 });
    p('gl', b, bars('E6q rh', 'rh C6q', 'rh.', 'rh F#6q', 'G6q rh', 'C7q rh', 'B6q rh', 'Bb6q rh', 'A6q rh', 'rh.'), 'touch', { lv: 1 });
  }

  // --- the carpenters' song (51–80), in C: the right bank's tune for two horns, the left's for the tuba, then both
  const drone = 'C2h.+h. | C2h.+h. | C2h.+h. | C2h.+h. | C2h.+h.';
  for (const b of [51, 61, 71]) {
    p('cb', b, drone, 'bass', { lv: -1 });
    p('vc', b, b === 71 ? 'G2h.+h. | G2h.+h. | G2h.+h. | G2h.+h. | G2h.+h.' : 'G2h.+h. | G2h.+h. | G2h.+h. | G2h.+h. | G2h.+h.', 'inner');
  }
  const HORN1 = bars('C5q.~ B4e~ A4q', 'F4h~ G4q', 'A4q.~ G4e~ F4q', 'E4h.~', 'Eb4h.~', 'D4h.', 'F4q.~ E4e~ D4q', 'G4h~ F4q', 'E4h~ D4q~', 'C4h.\\');
  const HORN2 = bars('E4q.~ G4e~ F4q', 'D4h~ E4q', 'F4q.~ E4e~ D4q~', 'C4h.', 'C4h.~', 'B3h.', 'D4q.~ C4e~ B3q', 'D4h~ B3q~', 'C4h~ B3q~', 'G3h.\\');
  const TUBA = bars('C3q.~ D3e~ E3q', 'G3h~ F3q', 'E3q.~ F3e~ G3q', 'A3h.~', 'Bb3h.~', 'B3h.', 'G3q.~ A3e~ B3q~', 'C4h~ G3q', 'G3h~ G2q', 'C3h.\\');
  const LAND = bars('C3q [G3 E4]q [G3 E4]q', 'C3q [F3 D4]q [G3 E4]q', 'C3q [A3 F4]q [A3 F4]q', 'C3q [G3 E4]q [G3 E4]q', 'C3q [G3 Eb4]q [G3 Eb4]q', 'B2q [G3 D4]q [G3 D4]q', 'G2q [F3 D4]q [F3 B3]q', 'G2q [G3 D4]q [F3 B3]q', 'C3q [G3 E4]q [G3 D4]q', 'C3q [G3 C4 E4]q rq');
  p('h1', 51, HORN1, 'lead', { lv: 1 });
  p('h2', 51, HORN2, 'second', { lv: 0.5 });
  p('hp', 51, LAND, 'touch', { lv: 1 });
  p('tu', 61, TUBA, 'lead', { lv: 1 });
  p('bn', 61, TUBA, 'with', { lv: -2 });
  p('hp', 61, LAND, 'touch', { lv: 1 });
  p('fl', 61, bars('rh.', "rq B5e~ C6e D6q'", 'rh.', "rq C6e~ A5e F5q'", "rq D6e~ Bb5e G5q'", "rq D6e~ B5e G5q'", 'rh.', "rq G5e~ C6e E6q'", 'rh.', "rq E6e' E6e' C6q'"), 'second', { lv: -1 });
  p('gl', 61, bars('rh.', 'rh D7q', 'rh.', 'rh F6q', 'rh G6q', 'rh G6q', 'rh.', 'rh E7q', 'rh.', 'rq E7e E7e C7q'), 'touch');
  p('v1 ob', 71, HORN1, 'lead', { lv: -0.5 });
  p('h1', 71, HORN1, 'with', { lv: -1.5 });
  p('v2 cl', 71, HORN2, 'second');
  p('tu bn', 71, TUBA, 'with', { lv: 0.5 });
  p('tb', 74, bars('A3h.~', 'Bb3h.~', 'B3h.', 'G3q.~ A3e~ B3q~', 'C4h~ G3q', 'G3h~ G2q', 'C3h.\\'), 'second');
  p('va', 71, bars('G3q E4e~ C4e E4q', 'G3q D4e~ B3e E4q', 'A3q F4e~ C4e F4q', 'G3q E4e~ C4e E4q', 'G3q Eb4e~ C4e Eb4q', 'G3q D4e~ B3e D4q', 'G3q D4e~ B3e D4q', 'G3q D4e~ C4e B3q~', 'C4h~ B3q~', 'C4h.\\'), 'inner', { lv: 1 });
  p('hp', 71, LAND, 'touch', { lv: 2 });
  p('fl', 71, bars("rq G5e~ C6e E6q'", 'rh.', "rq A5e~ C6e F6q'", "rq C6e~ E6e A5q'", "rq Bb5e~ Eb6e G5q'", "rq B5e~ D6e G5q'", 'rh.', "rq G5e~ C6e E6q'", 'rh.', "rq E6e' E6e' C6q'"), 'second', { lv: -2 });
  p('ti', 81, bars('E2q E2e E2e E2q', 'E2q E2e E2e E2q'), 'touch', { lv: 3 });
  p('gl', 81, bars('rh.', 'rq B6e B6e G6q'), 'touch');

  // --- the ground again, from nothing (83–92), and everyone (93–102)
  p('ob', 87, bars(...T6.slice(4), 'A5q.~ B5e~ C6q~', 'Bb5q.~ A5e~ G5q', 'A5h.<', 'rq B4e~ D#5e F5q,'), 'lead', { lv: 1 });
  p('cl', 89, bars('A5q.~ B5e~ C6q~', 'Bb5q.~ A5e~ G5q', 'A5h.<', 'rq B4e~ D#5e F5q,'), 'with');
  p('bn', 83, U, 'second', { lv: 1 });
  p('h1 h2', 91, 'A3h.~ | B3h.<', 'inner', { lv: 2 });

  // --- the last nails (103–113)
  const hit = (b: number, notes: Partial<Record<string, string>>, lv = 0) => {
    for (const [who, s] of Object.entries(notes)) p(who, b, `${s}q,^ ${s}e' ${s}e' ${s}q'`, 'with', { lv, exact: true, arch: 0 });
  };
  hit(103, { fl: 'E6', ob: 'B5', cl: 'G5', v1: 'E5', v2: 'B4', va: 'G4', t1: 'E5', t2: 'B4', h1: 'G4', h2: 'E4', tb: 'B3', bn: 'E3', vc: 'E3', cb: 'E2', tu: 'E2', ti: 'E2' }, -1.5);
  hit(105, { fl: 'E6', ob: 'A5', cl: 'E5', v1: 'C6', v2: 'E5', va: 'A4', t1: 'E5', t2: 'C5', h1: 'A4', h2: 'E4', tb: 'C4', bn: 'A3', vc: 'A2', cb: 'A1', tu: 'A1', ti: 'A2' }, -1.5);
  hit(107, { ob: 'G5', cl: 'E5', v1: 'C6', v2: 'G4', va: 'E4', h1: 'G4', h2: 'E4', bn: 'C3', vc: 'C3', cb: 'C2', ti: 'C3' }, -2.5);
  p('hp', 104, 'C2q [G3 C4]e [G3 C4]e [E3 C4]q', 'touch', { lv: 0 });
  p('hp', 106, 'B2q [A3 D#4]e [A3 D#4]e [F#3 B3]q', 'touch', { lv: 0 });
  p('vc', 104, "C2q, C3e' C3e' G2q'", 'bass', { lv: -6 });
  p('vc', 106, "B2q, B3e' B3e' F#3q'", 'bass', { lv: -6 });
  p('hp', 108, 'F#2q [A3 E4]e [A3 E4]e [F#3 C4]q | A2q [A3 E4]e [A3 E4]e [E3 C4]q | G2q [Bb3 D4]e [Bb3 D4]e [G3 D4]q', 'touch', { lv: 3 });
  p('vc', 108, "F#2q, F#3e' F#3e' C3q' | A2q, A3e' A3e' E3q' | G2q, G3e' G3e' D3q'", 'bass');
  p('gl', 111, 'F6q A6e A6e B6q', 'touch', { lv: 1 });
  p('hp', 111, 'F2q rh | [F2 F3]h.', 'touch', { lv: 2 });
  p('cb', 111, 'F2h.+h.\\', 'bass', { lv: 1 });
  p('gl', 112, 'rq rq D#7q_', 'touch', { lv: 0 });
}

// ================================================================== III. The Gap
export const III = new Movement('III. The Gap', II.end, 4, 41);
{
  const m = III;
  const p = (who: string, a: number | [number, number], s: string, r?: Role, o?: Opts) => m.p(who, a, s, r, o);
  m.key(1, 0);
  m.key(11, 3);
  m.key(17, -2);
  m.key(28, 1, true);
  m.key(34, 4);
  m.tempo([1, 52], [3, 55], [6, 58], [8, 55], [10, 49], [11, 56], [14, 59], [16, 56], [18, 50], [19, 57], [22, 60], [24, 63], [25, 60], [26, 55], [27, 48], [28, 48], [31, 46], [[32, 3], 44], [[32, 3], 92], [34, 92], [34, 50], [36, 53], [38, 50], [40, 46], [41, 46], [41, 92]);
  m.dyn([1, 'ppp'], [3, 'pp'], [5, 'p'], [6, 'mp'], [8, 'p'], [10, 'pp'], [11, 'p'], [13, 'mp'], [15, 'mp'], [16, 'p'], [18, 'pp'], [19, 'p'], [21, 'mp'], [22, 'mf'], [23, 'f'], [24, 'ff'], [25, 'ff'], [26, 'f'], [27, 'mp'], [[27, 3], 'p'], [28, 'p'], [29, 'pp'], [31, 'pp'], [33, 'pppp'], [34, 'pp'], [36, 'p'], [37, 'p'], [38, 'pp'], [40, 'ppp']);
  for (const [b, n] of [[1, 'twelve'], [11, 'ten'], [19, 'eight'], [28, 'six'], [34, 'keystone']] as const) m.section(b, n);

  // --- twelve: two Cs, four octaves apart, and the left bank's song (cello)
  p('v1', 1, 'C6w+w\\', 'second');
  p('cb', 1, 'C2w+w', 'bass');
  p('hp', 1, '[C2 C3]w', 'touch', { lv: 3 });
  p('gl', [2, 3], 'G6h', 'touch');
  p('vc', 3, 'C4q.~ D4e~ E4q~ G4q | A4h~ F4q.~ E4e | D4q.~ E4e~ G4q~ B4q | A4h.~ G4q | F4q.~ E4e~ D4q~ F4q | E4h~ D4q~ C4q~ | C#4h.~ D4q~ | E4h~ C#4h\\', 'lead', { lv: 1.5 });
  p('cb', 3, 'C2w~ | F2w~ | E2w~ | F2w~ | D2w~ | A1w~ | C#2w~ | F#2w\\', 'bass');
  p('va', 3, 'G3w~ | A3w~ | G3w~ | C4w~ | A3w~ | G3w~ | A3w+w\\', 'bed', { lv: 1 });
  p('v2', 3, 'B4w~ | C5w~ | B4w~ | C5w+w | C5w~ | A4w+w\\', 'bed', { lv: 1 });
  p('v1', 3, 'E5w+w~ | D5w~ | E5w~ | F5w~ | E5w+w | E5w\\', 'bed', { lv: 1 });
  p('hp', 3, 'C3e G3e D4e E4e G4h | F2e C3e A3e E4e C5h | E2e B2e G3e D4e B4h | F2e C3e A3e E4e G4h | D2e A2e F3e C4e E4h | A1e E2e C3e G3e C4h | C#3e A3e E4e G4e A4h | F#2e C#3e A3e E4e C#5h', 'touch', { lv: 1 });

  // --- ten: the right bank's answer, the same song upside down (flute)
  p('fl', 11, 'B5q.~ A5e~ G#5q~ E5q~ | D5h~ F#5q.~ G#5e~ | A5q.~ G#5e~ E5q~ C#5q~ | D5h.~ E5q~ | F#5q.~ G#5e~ A5q~ F#5q | G#5h~ A5q~ B5q~ | Bb5h.~ A5q~ | G5h~ Bb5h\\', 'lead', { lv: 1 });
  p('cb', 11, 'A1w~ | D2w~ | F#2w~ | D2w~ | B1w | G#2w~ | Eb2w~ | F2w\\', 'bass');
  p('vc', 11, 'E3w~ | A2w~ | C#3w~ | A2w~ | F#3w~ | E3w~ | Bb2w~ | Eb3w\\', 'bed', { lv: 1 });
  p('va', 11, 'C#4w+w~ | A3w~ | F#3w~ | A3w~ | B3w~ | G3w+w\\', 'bed', { lv: 1 });
  p('v2', 11, 'E4w~ | F#4w~ | E4w~ | C#4w~ | D4w~ | E4w~ | D4w~ | C4w\\', 'bed', { lv: 1 });
  p('cl', 14, 'rh A4q.~ G#4e~ | F#4h rh | rh E4q.~ F#4e~ | G4h rh', 'inner', { lv: 2 });
  p('h1', 17, 'G3w~ | F3w\\', 'bed', { lv: 1 });
  p('hp', 11, 'A2e E3e C#4e G#4e B4h | D3e A3e F#4e C#5e G#4h | F#2e C#3e A3e E4e G#4h | D3e A3e F#4e C#5e E5h | B2e F#3e D4e A4e F#4h | G#2e E3e B3e E4e B4h | Eb2e Bb2e G3e D4e F4h | F2e C3e G3e Eb4e G4h', 'touch', { lv: 1 });
  p('gl', 12, 'rh G#6h | rw | rh E7h', 'touch', { lv: -1 });

  // --- eight: the violins take the cello's song; everyone leans
  p('v1', 19, 'Bb4q.~ C5e~ D5q~ F5q | G5h~ Eb5q.~ D5e | C5q.~ D5e~ F5q~ A5q | G5h.~ A5q | Bb5q.~ C6e~ D6q~ F6q | Eb6h~ D6q.~ C6e | D6q.~ C6e~ Bb5q~ D6q | C6h.~ Bb5q | Bb5h~ A5h+w\\', 'lead');
  p('ob', 19, 'Bb4q.~ C5e~ D5q~ F5q | G5h~ Eb5q.~ D5e | C5q.~ D5e~ F5q~ A5q | G5h.~ A5q | Bb5q.~ C6e~ D6q~ C6q~ | Bb5h~ A5q.~ G5e | Bb5w~ | A5h.~ G5q~ | G5h\\', 'with', { lv: -2 });
  p('fl', 23, 'Bb5q.~ C6e~ D6q~ F6q | Eb6h~ D6q.~ C6e | D6q.~ C6e~ Bb5q~ D6q | C6h.~ Bb5q | Bb5h\\', 'with', { lv: -2 });
  p('v2', 19, 'D4h~ F4h~ | Eb4h~ G4h~ | A4h~ C5h~ | Bb4h~ C5h~ | D5h~ F5h~ | G5h~ Eb5h | G5h~ D5h~ | Eb5h.~ G5q | D5h\\', 'inner', { lv: 1.5 });
  p('cl', 21, 'A4h~ C5h~ | Bb4h~ C5h~ | D5h~ F5h~ | G5h~ Eb5h | G5h~ D5h~ | Eb5h.~ G5q | D5h\\', 'inner');
  p('va', 19, 'F3h~ Bb3h~ | G3h~ Bb3h~ | C4h~ Eb4h~ | Bb3h~ C4h~ | F4h~ Bb4h~ | Eb4h~ G4h~ | D4h~ G4h~ | Bb3h~ Eb4h~ | G4h\\', 'inner', { lv: 1.5 });
  p('vc', 19, 'Bb2q.~ C3e~ D3h~ | Eb3h~ G3h~ | F3q.~ G3e~ A3h~ | Bb3h~ C4h~ | D4q.~ Eb4e~ F4h~ | G4h.~ F4q~ | D4q.~ Eb4e~ G4h | G4h~ C4h~ | D4h~ D#4h+w\\', 'second', { lv: 1.5 });
  p('cb', 19, 'Bb1w~ | Eb2w | F2w | Eb2h~ F2h~ | D2w | C2w~ | G2w~ | Eb2h~ C2h~ | D2h\\', 'bass');
  p('bn', 19, 'Bb2w~ | Eb3w~ | F2w | Eb2h~ F2h~ | D2w | C2w~ | G2w~ | Eb2h~ C2h~ | D2h\\', 'inner', { lv: 1.5 });
  p('h1', 21, 'C4w~ | Eb4h~ C4h~ | D4w~ | Eb4w~ | D4w~ | Eb4w~ | D4h\\', 'inner', { lv: 1 });
  p('h2', 21, 'A3w~ | Bb3h~ A3h~ | Bb3w+w+w~ | G3w+h\\', 'inner', { lv: 1 });
  p('tb', 23, 'F3w~ | G3w | Bb3w~ | C4h~ Bb3h+h\\', 'inner', { lv: 1 });
  p('t1', [24, 3], 'Eb5h~ | D5w~ | C5w~ | Bb4h\\', 'second', { lv: -2 });
  p('t2', [24, 3], 'C5h~ | Bb4w~ | G4w+h\\', 'second', { lv: -3 });
  p('tu', 23, 'D2w | C2w~ | G1w~ | Eb2h~ C2h~ | D2h\\', 'bass');
  p('hp', 19, 'Bb1e F2e D3e F3e Bb3e D4e F4e Bb4e | Eb2e Bb2e G3e Bb3e Eb4e G4e Bb4e G4e | F2e C3e A3e C4e Eb4e A4e C5e A4e | Eb2e Bb2e G3e D4e F2e C3e A3e Eb4e | D2e Bb2e F3e Bb3e D4e F4e Bb4e D5e | C2e G2e Eb3e Bb3e Eb4e G4e Bb4e Eb5e | G1e D2e Bb2e G3e D4e G4e Bb4e D5e | Eb2e Bb2e G3e Bb3e C3e Eb3e G3e C4e | [D2 D3 G3]h', 'touch', { lv: 1.5 });
  m.roll([24, 3], 9, 'G2', 1);
  p('ti', 27, 'D3q_', 'touch');

  // --- six: an arm's length (28–33). Nobody else.
  p('vc', 29, 'rq D4q~ D#4h\\', 'lead', { lv: 0 });
  p('v1', 30, 'rq Bb5q~ A5h\\', 'lead', { lv: 0 });
  p('vc', 31, 'D#4w+h\\', 'lead', { arch: 0 });
  p('v1', 31, 'A5w+h\\', 'lead', { arch: 0 });
  m.roll(31, 4, 'B2', -4);

  // --- four: the keystone (the volute's first sound)
  p('vo', 34, '[E3 B3 E4 G#4 B4]w+w | [C#3 G#3 C#4 E4 G#4]w | [A2 E3 A3 C#4 E4]w | [E3 B3 E4 G#4 B4]w+w+h\\', 'lead', { lv: -4, arch: 0.8 });
  p('vc', 34, 'E4w+w | E4q.~ F#4e~ G#4h~ | A4h~ G#4h~ | E4w+w\\', 'lead', { lv: -1 });
  p('v1', 34, 'G#5w+w | G#5q.~ F#5e~ E5h~ | C#5h~ E5h~ | G#5w+w\\', 'lead', { lv: 0 });
  p('hp', 34, '[E2 B2 E3 G#3 B3 E4 G#4 B4]w | rw | C#3e G#3e E4e B4e G#4h | A2e E3e C#4e A4e E4h | E2e B2e G#3e E4e G#4e B4e E5e G#5e | B5w', 'touch', { lv: 3, roll: 0.07 });
  p('gl', [34, 2], 'B6h. | rw | rw | rw | rh E7h', 'touch', { lv: 1 });
  p('cb', 34, 'E1w+w | C#2w~ | A1w~ | E1w+w+w\\', 'bass');
  p('ti', 34, 'E2q_', 'touch');
  p('h1', 36, 'G#3w~ | A3w~ | B3w+w\\', 'bed', { lv: 1 });
  p('h2', 36, 'E3w | E3w | E3w+w\\', 'bed', { lv: 1 });
  p('v2', 36, 'G#4w~ | E4w~ | B4w+w\\', 'bed', { lv: 1 });
  p('va', 36, 'B3w~ | C#4w~ | E4w+w\\', 'bed', { lv: 1 });
}

// ================================================================== IV. Striking the Centres
export const IV = new Movement('IV. Striking the Centres', III.end, 4, 81);
{
  const m = IV;
  const p = (who: string, a: number | [number, number], s: string, r?: Role, o?: Opts) => m.p(who, a, s, r, o);
  const bars = (...b: string[]) => b.join(' | ');
  m.key(1, 1, true);
  m.key(37, 4);
  m.tempo([1, 104], [6, 107], [16, 110], [21, 112], [26, 115], [30, 110], [31, 110], [34, 104], [35, 96], [36, 84], [37, 72], [39, 78], [41, 66], [42, 62], [43, 78], [46, 82], [48, 72], [49, 78], [53, 74], [54, 76], [55, 80], [58, 84], [59, 74], [60, 64], [61, 76], [63, 82], [65, 94], [71, 88], [73, 90], [76, 86], [77, 72], [78, 80], [79, 66], [81, 60]);
  m.dyn([1, 'p'], [6, 'mp'], [11, 'mf'], [15, 'mf'], [16, 'mf'], [20, 'f'], [21, 'f'], [25, 'ff'], [30, 'fff'], [31, 'ff'], [35, 'ff'], [37, '!p'], [39, 'mp'], [41, 'p'], [42, 'p'], [43, 'p'], [46, 'mp'], [47, 'mp'], [48, 'f'], [49, 'ff'], [53, 'ff'], [54, 'f'], [55, 'f'], [58, 'ff'], [60, 'fff'], [62, 'fff'], [64, 'mf'], [65, 'mp'], [68, 'p'], [72, 'pp'], [73, 'pp'], [75, 'mp'], [76, 'mf'], [77, 'f'], [78, 'ff'], [79, 'fff'], [81, 'ff']);
  for (const [b, n] of [[1, 'ground'], [11, 'A over it'], [16, 'B over it'], [21, 'both'], [26, 'changed over'], [31, 'struck'], [37, 'alone'], [43, 'winds'], [49, 'crossing'], [61, 'bells'], [65, 'river under'], [73, 'close']] as const) m.section(b, n);

  // --- the ground: ten notes, two to a bar, five bars and round again
  const VC = bars("E2q, E3e' E3e' C2q, C3e' C3e'", "A2q, A3e' A3e' B2q, B3e' B3e'", "C3q, C4e' C4e' F#2q, F#3e' F#3e'", "A2q, A3e' A3e' G2q, G3e' G3e'", "F2q, F3e' F3e' F2q, F3e' F3e'");
  const CB = bars('E2q, rq C2q, rq', 'A1q, rq B1q, rq', 'C2q, rq F#2q, rq', 'A1q, rq G2q, rq', 'F2q, rq F2q, rq');
  const TU = bars('E2h~ C2h~', 'A1h~ B1h', 'C2h~ F#1h~', 'A1h~ G1h~', 'F1h.\\ rq');
  const HP = bars('E2q [G3 B3]e [G3 B3]e C2q [G3 C4]e [G3 C4]e', 'A2q [A3 C4]e [A3 C4]e B2q [A3 D#4]e [A3 D#4]e', 'C3q [G3 E4]e [G3 E4]e F#2q [A3 E4]e [A3 E4]e', 'A2q [A3 E4]e [A3 E4]e G2q [Bb3 D4]e [Bb3 D4]e', 'F2q [A3 C4]e [A3 C4]e F2q [A3 D#4]e [A3 D#4]e');
  for (const b of [1, 6, 11, 16, 21, 26]) {
    if (b < 21) p('vc', b, VC, b === 1 ? 'with' : 'bass', { lv: b === 1 ? -1 : -0.5 });
    // (the right bank's tune is the bass from 26: under its C the ground steps to G)
    const last = b === 26;
    p('cb', b, last ? CB.replace('B1q', 'G2q') : CB, 'bass', { lv: 1 });
    p('hp', b, last ? HP.replace('B2q [A3 D#4]e [A3 D#4]e', 'G2q [G3 E4]e [G3 E4]e') : HP, 'touch', { lv: b === 1 ? 2 : 1 });
  }
  for (const b of [16, 21, 26]) p('tu', b, b === 26 ? TU.replace('B1h', 'G1h') : TU, 'bass', { lv: -0.5 });
  p('ti', 1, bars('E2q rh.', 'rh B2q rq', 'rw', 'rw', 'rh rq B2e B2e'), 'touch', { lv: 1 });
  p('ti', 6, bars('E2q rh.', 'rh B2q rq', 'rw', 'rw', 'rh rq B2e B2e'), 'touch', { lv: 1 });
  for (const b of [11, 16, 21, 26]) p('ti', b, bars('E2q E2e E2e rh', 'rh B2q B2e B2e', 'rw', 'A2q A2e A2e G2q G2e G2e', 'F2q rq F2q B2e B2e'), 'touch', { lv: b < 21 ? 1 : 2.5 });

  // a line laid over it (6–10), which will fit whatever comes
  const OVER = 'B4q.~ A4e~ G4h | E4q.~ F#4e~ D#4h~ | E4q.~ G4e~ F#4q~ A4q~ | C#5q.~ B4e~ Bb4h~ | A4q.~ C5e~ B4h';
  p('cl', 6, `${OVER}\\`, 'lead');
  p('va', 6, `${OVER}\\`, 'with', { lv: -1 });
  p('bn', 6, bars('G3h~ E3h~', 'C3h~ D#3h', 'G3h~ A3h~', 'C#4h~ Bb3h~', 'A3h~ B3h\\'), 'inner');

  // the left bank over it (11–15)
  const LEFT = 'E3q.~ F#3e~ G3h | B3h.~ A3q | G3q.~ A3e~ B3h | C#4h~ D4h~ | D#4w';
  const RIGHT = 'G5q.~ F#5e~ E5h | C5h.~ D5q | E5q.~ D5e~ C5h | B4h~ Bb4h~ | A4w';
  p('h1', 11, LEFT, 'lead');
  p('h2 bn', 11, LEFT, 'with', { lv: -1.5 });
  p('v1 ob', 11, OVER, 'second');
  p('v2', 11, bars('G4e~ B4e E4e~ B4e G4e~ C5e E4e~ C5e', 'A4e~ C5e E4e~ C5e F#4e~ B4e D#4e~ B4e', 'G4e~ C5e E4e~ C5e F#4e~ A4e E4e~ A4e', 'G4e~ A4e E4e~ A4e G4e~ Bb4e D4e~ Bb4e', 'F4e~ A4e C4e~ A4e F4e~ A4e B3e~ A4e'), 'inner', { lv: 0.5 });
  p('va', 11, bars('B3e~ E4e G3e~ E4e C4e~ E4e G3e~ E4e', 'C4e~ E4e A3e~ E4e B3e~ D#4e A3e~ D#4e', 'C4e~ E4e G3e~ E4e C4e~ E4e A3e~ E4e', 'C#4e~ E4e A3e~ E4e Bb3e~ D4e G3e~ D4e', 'A3e~ C4e F3e~ C4e B3e~ D#4e A3e~ D#4e'), 'inner', { lv: 0.5 });

  // the right bank over it (16–20)
  const RUN2 = bars('E4s~ G4s~ B4s~ G4s E4s~ G4s~ B4s~ G4s E4s~ G4s~ C5s~ G4s E4s~ G4s~ C5s~ G4s', 'E4s~ A4s~ C5s~ A4s E4s~ A4s~ C5s~ A4s D4s~ G4s~ B4s~ G4s D4s~ G4s~ B4s~ G4s', 'E4s~ G4s~ C5s~ G4s E4s~ G4s~ C5s~ G4s E4s~ A4s~ C5s~ A4s E4s~ A4s~ C5s~ A4s', 'E4s~ G4s~ A4s~ G4s E4s~ G4s~ A4s~ G4s D4s~ G4s~ Bb4s~ G4s D4s~ G4s~ Bb4s~ G4s', 'F4s~ A4s~ C5s~ A4s F4s~ A4s~ C5s~ A4s F4s~ A4s~ B4s~ A4s F4s~ A4s~ B4s~ A4s');
  const RUNA = bars('G3e~ B3e E4e~ B3e G3e~ C4e E4e~ C4e', 'A3e~ C4e E4e~ C4e G3e~ B3e D4e~ B3e', 'G3e~ C4e E4e~ C4e A3e~ C4e F#4e~ C4e', 'A3e~ C#4e E4e~ C#4e G3e~ Bb3e D4e~ Bb3e', 'F3e~ A3e C4e~ A3e A3e~ B3e D#4e~ B3e');
  p('v1 t1', 16, RIGHT, 'lead', { lv: -1 });
  p('ob', 16, RIGHT, 'with');
  p('v2', 16, RUN2, 'inner', { lv: 1 });
  p('va', 16, RUNA, 'inner', { lv: 1 });
  p('h1', 16, bars('B3h~ C4h~', 'E4h~ D4h~', 'C4w~', 'C#4h~ D4h~', 'C4h~ B3h'), 'inner', { lv: 1 });
  p('h2', 16, bars('G3w~', 'A3h~ G3h', 'G3h~ A3h', 'G3w~', 'A3w'), 'inner', { lv: 1 });
  p('cl', 16, bars('E5h~ C5h~', 'A4h~ G4h~', 'C5h~ A4h~', 'G4w~', 'F4w'), 'inner', { lv: 1 });
  p('bn tb', 16, bars('E3q, rq C3q, rq', 'A2q, rq B2q, rq', 'C3q, rq F#2q, rq', 'A2q, rq G2q, rq', 'F2q, rq F2q, rq'), 'bass', { lv: -1 });

  // both at once, where they are (21–25): the ground holds up what grates
  p('h1 h2 tb', 21, LEFT, 'with', { lv: 0.5 });
  p('vc bn', 21, LEFT, 'with', { lv: -0.5 });
  p('v1 t1', 21, RIGHT, 'lead', { lv: -0.5 });
  p('ob', 21, RIGHT, 'with');
  p('fl', 21, RIGHT, 'with', { tp: 12, lv: -2 });
  p('t2', 21, bars('B4q.~ A4e~ G4h', 'E4h.~ G4q', 'G4q.~ F#4e~ A4h', 'G4w~', 'F4w'), 'second', { lv: -1 });
  p('cl', 21, bars('E5h~ C5h~', 'A4h~ G4h~', 'C5h~ A4h~', 'G4w~', 'F4w'), 'inner', { lv: 1 });
  p('v2', 21, RUN2, 'inner', { lv: 2 });
  p('va', 21, RUNA, 'inner', { lv: 2 });

  // changed over (26–30): the left bank's theme on top, the right's underneath
  p('v1 fl ob', 26, 'E5q.~ F#5e~ G5h | B5h.~ A5q | G5q.~ A5e~ B5h | C#6h~ D6h~ | D#6w', 'lead', { lv: -0.5 });
  p('t1', 26, 'E5q.~ F#5e~ G5h | B5h.~ A5q | G5q.~ A5e~ B5h | A5h~ Bb5h~ | B5w', 'with', { lv: -1 });
  p('t2', 26, 'B4q.~ D5e~ E5h | E5h.~ F#5q | E5q.~ F#5e~ E5h | E5h~ G5h~ | F5w', 'second', { lv: -1 });
  p('h1 h2 tb vc', 26, 'G3q.~ F#3e~ E3h | C3h.~ D3q | E3q.~ D3e~ C3h | B2h~ Bb2h~ | A2w', 'with');
  p('bn', 26, 'G3q.~ F#3e~ E3h | C3h.~ D3q | E3q.~ D3e~ C3h | B2h~ Bb2h~ | A2w', 'with', { lv: -1 });
  p('v2', 26, RUN2.replaceAll('A4', 'A4'), 'inner', { lv: 3 });
  p('va', 26, RUNA, 'inner', { lv: 3 });
  p('cl', 26, bars('B4h~ C5h~', 'E5h~ D5h', 'E5h~ C5h~', 'E5h~ D5h~', 'D#5w'), 'inner', { lv: 2 });

  // --- struck (31–36): a blow to each of the ground's bars, and less of it left standing each time
  const blow = (a: number, len: string, notes: Record<string, string>, lv = 0) => {
    for (const [who, s] of Object.entries(notes)) p(who, a, `${s}${len}^`, 'with', { lv, exact: true, arch: 0 });
  };
  blow(31, "q'", { fl: 'E6', ob: 'B5', cl: 'G5', h1: 'G4', h2: 'E4', t1: 'E5', t2: 'B4', tb: 'B3', tu: 'E2', ti: 'E2', v1: 'E5', v2: 'B4', va: 'G4', hp: '[E2 B2 E3 G3 B3]' });
  p('vc', 31, "E2q^ E3e' E3e' C2q, C3e' C3e' | A2q^ rq B2q,_ B3e'_ B3e'_ | C3q^ rh. | A2q^ rh.", 'bass', { lv: -3 });
  p('cb', 31, 'E2q^ rq C2q, rq | A1q^ rq B1q,_ rq | C2q^ rh. | A1q^ rh.', 'bass', { lv: -1 });
  p('bn', 31, "E3q^ E3e' E3e' C3q' C3e' C3e' | A2q^ rh. | C3q^ rh. | A2q^ rh.", 'bass', { lv: -3 });
  p('hp', 31, 'rq [G3 B3]e [G3 B3]e C2q [G3 C4]e [G3 C4]e', 'touch', { lv: -2 });
  blow(32, "q'", { fl: 'E6', ob: 'C6', cl: 'A5', h1: 'A4', h2: 'E4', t1: 'E5', t2: 'C5', tb: 'C4', tu: 'A1', ti: 'A2', v1: 'C6', v2: 'E5', va: 'A4', hp: '[A2 E3 A3 C4 E4]' });
  p('hp', 32, 'rh B2q_ [A3 D#4]e_ [A3 D#4]e_', 'touch', { lv: -2 });
  blow(33, "q'", { fl: 'G6', ob: 'C6', cl: 'G5', h1: 'G4', h2: 'E4', t1: 'G5', t2: 'C5', tb: 'E4', tu: 'C2', ti: 'C3', v1: 'E6', v2: 'G5', va: 'C5', hp: '[C3 G3 C4 E4 G4]' });
  p('hp', 33, 'rh F#2q_ [A3 E4]e_ [A3 E4]e_', 'touch', { lv: -4 });
  blow(34, "q'", { fl: 'E6', ob: 'C#6', cl: 'A5', h1: 'G4', h2: 'E4', t1: 'E5', t2: 'C#5', tb: 'C#4', tu: 'A1', ti: 'A2', v1: 'C#6', v2: 'G5', va: 'E5', hp: '[A2 E3 G3 C#4 E4]' });
  p('ti', 34, 'rh G2q_ G2e_ G2e_', 'touch', { lv: -4 });
  blow(35, 'h', { fl: 'D#6', ob: 'B5', cl: 'A5', h1: 'F4', h2: 'A3', t1: 'D#5', t2: 'B4', tb: 'D#4', bn: 'F2', tu: 'F1', cb: 'F2', v1: 'D#6', v2: 'A5', va: 'F5', hp: '[F2 A2 F3 A3 B3 D#4]' }, 0.5);
  p('vc', 35, '[F2 B2]h^', 'with', { exact: true, arch: 0 });
  m.roll(35, 2, 'F2', 6);

  // --- alone (37–42): two players, and nothing under them
  p('vc', 37, 'E3q.~ F#3e~ G#3h | B3h.~ A3q | G#3q.~ A3e~ B3h | C#4h~ D4h~ | D#4w~ | E4w+h\\');
  p('v1', 37, 'G#5q.~ F#5e~ E5h | C#5h.~ D#5q | E5q.~ D#5e~ C#5h | B4h~ A#4h~ | A4w~ | G#4w+h\\');
  p('vo', 42, '[E3 B3 E4]w\\', 'second', { lv: -3, arch: 0 });
  p('hp', 42, '[E2 B2 E3 G#3 B3]w', 'touch', { roll: 0.06 });

  // --- the winds believe it (43–48)
  p('ob', 43, 'E5q.~ D#5e~ C#5h | A4h.~ B4q | C#5q.~ A4e~ G#4h~ | F#4h.~ E4q\\', 'lead');
  p('fl', 43, 'E5q.~ D#5e~ C#5h', 'with', { lv: -2 });
  p('h1', 43, 'G#3q.~ A3e~ B3h | D#4h.~ C#4q | B3q.~ D#4e~ E4h~ | F#4h.~ G#4q~ | A4h~ B4h+w<', 'with');
  p('cl', 43, 'G#3q.~ A3e~ B3h | D#4h.~ C#4q | B3q.~ D#4e~ E4h~ | F#4h.~ G#4q~ | A4h~ B4h+w<', 'with', { lv: -1 });
  p('v2', 46, 'F#4h.~ E4q | E4h~ D#4h~ | E4h~ D#4h<', 'second');
  p('bn', 43, 'C#3h~ A2h~ | B2h.~ A2q | A2q.~ B2e~ E3h~ | D3h.~ E3q~ | F#3h~ B2h | B2w<', 'bass', { lv: -1 });
  p('vc', 44, 'B2h.~ A2q | A2q.~ B2e~ E3h~ | D3h.~ E3q~ | F#3h~ B2h | B2w<', 'bass', { lv: -2 });
  p('cb', 43, 'C#2h~ A1h~ | B1h.~ A1q | A1q.~ B1e~ E2h~ | D2h.~ E2q~ | F#2h~ B1h | B1w<', 'bass');
  p('va', 43, 'C#4w~ | B3h.~ A3q | A3q.~ F#3e~ G#3h~ | A3h.~ B3q~ | C#4h~ A3h | A3w<', 'inner', { lv: 1 });
  p('v1', 46, 'A5h.~ G#5q~ | C#6h~ B5h+w<', 'second');
  p('hp', 43, 'C#3e G#3e E4e G#4e A2e E3e C#4e E4e | B2e F#3e D#4e F#4e A4e F#4e C#4e E4e | A2e E3e C#4e D#4e E3e B3e G#4e B4e | D3e A3e F#4e A4e D5e A4e B3e E4e | F#3e C#4e E4e A4e B2e F#3e A3e D#4e | B2e E3e B3e E4e D#4e F#4e B4e D#5e', 'touch', { lv: 2 });
  p('t1 t2', 48, 'rh F#4h<', 'inner');
  p('tb', 47, 'rh B2h | B2w<', 'inner');
  m.roll(48, 4, 'B2', 1);

  // --- the crossing (49–60): the arch entire; then the two lines pass through each other and change sides
  const LEFTE = 'E3q.~ F#3e~ G#3h | B3h.~ A3q | G#3q.~ A3e~ B3h | C#4h~ D4h~ | D#4w~ | E4w';
  const RIGHTE = 'G#5q.~ F#5e~ E5h | C#5h.~ D#5q | E5q.~ D#5e~ C#5h | B4h~ A#4h~ | A4w~ | G#4w';
  p('v1 t1', 49, RIGHTE, 'lead', { lv: -0.5 });
  p('ob', 49, RIGHTE, 'with');
  p('fl', 49, RIGHTE, 'with', { tp: 12, lv: -2 });
  p('gl', 49, 'G#6q. F#6e E6h | C#6h. D#6q | E6q. D#6e C#6h | B5h Bb5h | A5w | G#5w', 'touch', { lv: 1 });
  p('h1 h2 tb', 49, LEFTE, 'with', { lv: 1 });
  p('vc bn', 49, LEFTE, 'with', { lv: -0.5 });
  p('tu', 49, 'E2h~ C#2h~ | A1h.~ B1q~ | C#2h~ F#1h~ | A1h~ G1h~ | F1w~ | E1w', 'bass', { lv: 2 });
  p('cb', 49, 'E2h~ C#2h~ | A1h.~ B1q~ | C#2h~ F#2h~ | A1h~ G2h~ | F2w~ | E2w', 'bass', { lv: 2 });
  p('t2', 49, 'B4q.~ A4e~ G#4h | E4h.~ F#4q~ | G#4q.~ F#4e~ A4h~ | G4w~ | F4w~ | E4w', 'second');
  p('v2', 49, 'B4q.~ A4e~ G#4h | E4h.~ F#4q~ | G#4h~ A4h~ | G4w~ | F4w~ | E4w', 'second', { lv: -1 });
  p('va', 49, bars('E4e~ B3e G#3e~ B3e E4e~ C#4e G#3e~ C#4e', 'C#4e~ A3e E3e~ A3e C#4e~ A3e D#4e~ B3e', 'E4e~ C#4e G#3e~ C#4e E4e~ C#4e A3e~ C#4e', 'E4e~ C#4e G3e~ C#4e D4e~ Bb3e G3e~ Bb3e', 'D#4e~ B3e A3e~ B3e D#4e~ B3e F3e~ A3e', 'E4e~ B3e G#3e~ B3e E4e~ B3e G#3e~ B3e'), 'inner', { lv: 2 });
  p('cl', 49, bars('B4e~ E5e G#5e~ E5e G#4e~ C#5e E5e~ C#5e', 'A4e~ C#5e E5e~ C#5e A4e~ C#5e F#5e~ B4e', 'G#4e~ C#5e E5e~ C#5e A4e~ C#5e F#5e~ C#5e', 'A4e~ C#5e G5e~ C#5e Bb4e~ D5e G5e~ D5e', 'A4e~ B4e F5e~ B4e A4e~ B4e D#5e~ B4e', 'B4e~ E5e G#5e~ E5e B4e~ E5e G#5e~ E5e'), 'inner', { lv: 2 });
  p('hp', 49, bars('E2e B2e G#3e B3e C#3e G#3e C#4e E4e', 'A2e E3e A3e C#4e E4e C#4e B2e F#3e', 'C#3e G#3e C#4e E4e F#2e C#3e A3e E4e', 'A2e E3e G3e C#4e G2e D3e Bb3e D4e', 'F2e A2e B3e D#4e A4e D#4e B3e A3e', 'E2e B2e E3e G#3e B3e E4e G#4e B4e'), 'touch', { lv: 2 });
  p('vo', 49, '[E3 B3 E4 G#4]h [C#3 G#3 C#4 E4]h | [A2 E3 A3 C#4]h. [B2 F#3 A3 D#4]q | [C#3 G#3 C#4 E4]h [F#2 C#3 A3 E4]h | [A2 E3 G3 C#4]h [G2 D3 G3 Bb3]h | [F2 A3 B3 D#4]w | [E2 B2 E3 G#3 B3 E4]w', 'inner', { lv: 3 });
  p('ti', 49, 'E2q> rq E2e E2e rq | rh. B2q | rw | A2q rq G2q rq', 'touch', { lv: 2.5 });
  m.roll(53, 4, 'F2', 1.5);
  p('ti', 54, 'E2q> rh B2e B2e', 'touch', { lv: 3 });

  p('v1 ob', 55, 'G#4q.~ A4e~ B4h | D#5h.~ C#5q~ | B4q.~ D#5e~ E5h~ | F#5h~ G#5q~ B5q~ | C#6w~ | D6h~ D#6h~ | E6w+w+h\\', 'lead', { arch: 1 });
  p('t1', 55, 'G#4q.~ A4e~ B4h | D#5h.~ C#5q~ | B4q.~ D#5e~ E5h~ | F#5h~ G#5q~ B5q~ | A5w~ | Bb5h~ B5h | B5w+w+q\\', 'with', { arch: 1 });
  p('fl', 57, 'B4q.~ D#5e~ E5h~ | F#5h~ G#5q~ B5q~ | C#6w~ | D6h~ D#6h~ | E6w+w+h\\', 'with', { arch: 1 });
  p('h1 h2 tb', 55, 'E4q.~ D#4e~ C#4h | A3h.~ B3q~ | C#4q.~ A3e~ G#3h~ | F#3h.~ E3q | B3w~ | A#3h~ A3h~ | G#3h\\', 'with', { lv: 1, arch: 1 });
  p('vc bn', 55, 'E4q.~ D#4e~ C#4h | A3h.~ B3q~ | C#4q.~ A3e~ G#3h~ | F#3h.~ E3q | B3w~ | A#3h~ A3h~ | G#3w+w\\', 'with', { lv: -0.5, arch: 1 });
  p('v2', 55, 'E5q.~ D#5e~ C#5h | A4h.~ B4q~ | C#5q.~ A4e~ G#4h~ | F#4h.~ E5q | E5w~ | G5h~ F5h~ | G#5w+w\\', 'with', { arch: 1 });
  p('t2', 55, 'E4w~ | F#4h.~ E4q | E4q.~ F#4e~ G#4h~ | A4h.~ B4q~ | G5w+h~ F5h~ | E5w+w+q\\', 'second', { arch: 1 });
  p('tu', 55, 'C#2h~ A1h~ | B1h.~ A1q | A1q.~ B1e~ E2h~ | D2h.~ E2q~ | A1w~ | G1h~ F1h~ | E1w+w\\', 'bass', { lv: 2, arch: 1 });
  p('cb', 55, 'C#2h~ A1h~ | B1h.~ A1q | A1q.~ B1e~ E2h~ | D2h.~ E2q~ | A1w~ | G2h~ F2h~ | E2w | E2w+w\\', 'bass', { lv: 2, arch: 1 });
  p('va', 55, bars('E4e~ C#4e G#3e~ C#4e E4e~ C#4e A3e~ C#4e', 'D#4e~ B3e F#3e~ B3e D#4e~ B3e E4e~ A3e', 'E4e~ C#4e A3e~ B3e E4e~ B3e G#3e~ B3e', 'D4e~ A3e F#3e~ A3e D4e~ A3e E4e~ B3e', 'E4e~ C#4e A3e~ C#4e G4e~ E4e C#4e~ E4e', 'D4e~ Bb3e G3e~ Bb3e D#4e~ B3e A3e~ B3e', 'E4e~ B3e G#3e~ B3e E4e~ B3e G#3e~ B3e', 'E4e~ B3e G#3e~ B3e E4e~ B3e G#3e~ B3e', 'E4e~ C#4e A3e~ C#4e E4e~ C#4e A3e~ C#4e', 'E4e~ B3e G#3e~ B3e E4e~ B3e G#3e~ B3e'), 'inner', { lv: 2 });
  p('cl', 55, bars('G#4e~ C#5e E5e~ C#5e A4e~ C#5e E5e~ C#5e', 'F#4e~ B4e D#5e~ B4e F#4e~ B4e E5e~ C#5e', 'E4e~ A4e C#5e~ B4e G#4e~ B4e E5e~ B4e', 'F#4e~ A4e D5e~ A4e F#4e~ A4e B4e~ E5e', 'A4e~ C#5e E5e~ G5e C#5e~ E5e G5e~ E5e', 'Bb4e~ D5e G5e~ D5e B4e~ D#5e A5e~ F5e', 'G#5e~ E5e B4e~ E5e G#5e~ E5e B4e~ E5e', 'G#5e~ E5e B4e~ E5e G#5e~ E5e B4e~ E5e', 'A5e~ E5e C#5e~ E5e A5e~ E5e C#5e~ E5e', 'G#5e~ E5e B4e~ E5e G#5h\\'), 'inner', { lv: 2 });
  p('hp', 55, bars('C#3e G#3e C#4e E4e A2e E3e A3e C#4e', 'B2e F#3e B3e D#4e F#4e D#4e A2e E3e', 'A2e E3e C#4e D#4e E3e B3e E4e G#4e', 'D3e A3e D4e F#4e A4e F#4e E3e B3e', 'A2e E3e G3e C#4e E4e G4e C#5e E5e', 'G2e D3e Bb3e D4e F2e A3e B3e D#4e'), 'touch', { lv: 2 });
  p('vo', 55, '[C#3 G#3 C#4 E4]h [A2 E3 A3 C#4]h | [B2 F#3 A3 D#4]h. [A2 E3 A3 C#4]q | [A2 E3 C#4]q. [B2 F#3 D#4]e [E3 B3 E4 G#4]h | [D3 A3 D4 F#4]h. [E3 B3 E4]q | [A2 E3 G3 C#4 E4]w | [G2 D3 G3 Bb3 D4]h [F2 A3 B3 D#4]h | [E2 B2 E3 G#3 B3 E4 G#4]w+w | [E3 A3 C#4 E4 A4]h. rq | [E3 G#3 B3 E4 G#4]w\\', 'inner', { lv: 3 });
  p('ti', 55, 'rw | B2q rh. | rw | rh. E2q', 'touch', { lv: 2 });
  m.roll(59, 4, 'A2', 0);
  m.roll([60, 3], 2, 'B2', 3);

  // --- bells (61–64)
  p('ti', 61, 'E2q^ rh E2e E2e | E2q> rh.', 'touch', { lv: 4 });
  p('gl', 61, bars('E7q B6q G#6q E6q', 'B6q G#6q E6q B5q', 'C#7q A6q E6q C#6q', 'B6q G#6q E6h'), 'touch', { lv: 1 });
  p('hp', 61, bars('E2e B2e G#3e E4e B4e G#5e E5e B4e', 'E2e B2e G#3e E4e B4e G#5e E5e B4e', 'E2e C#3e A3e E4e C#5e A5e E5e C#5e', 'E2e B2e G#3e E4e B4e G#5e E5e B4e'), 'touch', { lv: 2.5 });
  p('h1', [61, 4], 'B3q~ | E4q.~ F#4e~ G#4h~ | A4h.~ G#4q~ | E4w\\', 'with');
  p('h2', [61, 4], 'B3q~ | E4q.~ D#4e~ C#4h~ | E4h.~ E4q | B3w\\', 'second');
  p('tb', [61, 4], 'E3q | E3w | E3w | E3w\\', 'inner', { lv: 1 });

  // --- the river goes on under it (65–72); the ends of the two themes come home
  const EMAJ9 = 'E3e B3e F#4e G#4e B4e G#4e F#4e B3e';
  p('hp', 65, bars(EMAJ9, 'E3e C#4e E4e A4e D4e G4e Bb4e G4e', 'E3e B3e D#4e A4e E4e G#4e B4e E5e', EMAJ9, EMAJ9, 'E3e A3e C#4e E4e F#4e B3e D#4e F#4e', EMAJ9, 'E3e B3e F#4e G#4e B4h'), 'second', { lv: 1 });
  p('cb', 65, 'E2w+w | E2w+w | E2w+w | E2w+w\\', 'bass');
  p('h1', 66, 'C#4h~ D4h~ | D#4h~ E4h+w\\', 'lead');
  p('fl', 66, 'B5h~ A#5h~ | A5h~ G#5h+w\\', 'lead');
  p('v2', 66, 'E4h~ G4h~ | F#4h~ E4h+w\\', 'bed', { lv: 2 });
  p('va', 66, 'A3h~ Bb3h~ | B3w+w\\', 'bed', { lv: 2 });
  p('ob', 69, 'G#5q.~ F#5e~ E5h | C#5h.~ D#5q~ | E5w\\', 'lead', { lv: 0 });
  p('bn', 69, 'E3q.~ F#3e~ G#3h | B3h.~ A3q~ | G#3w\\', 'with');
  p('vo', 71, '[E3 B3 E4 G#4 B4]w+w\\', 'second', { lv: -2, arch: 0 });
  p('gl', 72, 'rh B6h', 'touch');

  // --- close (73–81)
  p('cb', 73, 'E2w+h~ C#2h~ | A1h~ F#2h~ | A1h~ B1h+w<', 'bass', { lv: 1 });
  p('vc', 73, 'E3q.~ F#3e~ G#3h~ | B3h~ G#3h~ | A3h~ C#4h~ | E3h~ F#3h~ | B2w<', 'second', { lv: 1 });
  p('bn', 74, 'G#3h~ E3h~ | C#3h~ F#2h~ | A2h~ B2h+w<', 'inner', { lv: 1 });
  p('va', 73, 'B3w+h~ C#4h~ | E4h~ C#4h~ | E4h~ D#4h~ | A3w<', 'inner', { lv: 2 });
  p('v2', 73, 'rh G#4h~ | B4h~ G#4h~ | C#5h~ F#4h~ | A4h~ B4h~ | E5h~ D#5h<', 'inner', { lv: 2 });
  p('v1', 74, 'G#5q.~ F#5e~ E5h | E5q.~ G#5e~ C#6h+h~ B5h+w<', 'lead');
  p('fl', 74, 'G#5q.~ F#5e~ E5h | E5q.~ G#5e~ C#6h+h~ B5h+w<', 'with', { lv: -1 });
  p('h1', 74, 'E3q.~ F#3e~ G#3h~ | C#4q.~ B3e~ A3h~ | C#4h~ D#4h~ | F#4w<', 'with');
  p('h2', 75, 'E3h~ F#3h~ | E3h~ F#3h~ | A3w<', 'inner', { lv: 2 });
  p('cl', 75, 'C#5q.~ B4e~ A4h~ | E4h~ F#4h~ | A4w<', 'inner', { lv: 2 });
  p('ob', 76, 'A5h~ F#5h~ | A5w<', 'second');
  p('t1', 76, 'rh D#5h~ | E5h~ D#5h<', 'second');
  p('t2', 76, 'rh B4h+w<', 'second', { lv: -1 });
  p('tb', 76, 'A2h~ B2h~ | F#3w<', 'second');
  p('tu', 76, 'A1h~ B1h+w<', 'bass', { lv: 2 });
  p('hp', 73, bars(EMAJ9, 'E3e B3e G#4e B4e C#3e G#3e C#4e E4e', 'A2e E3e C#4e E4e F#2e C#3e A3e C#4e', 'A2e E3e C#4e E4e B2e F#3e D#4e F#4e', 'B1e F#2e B2e E3e A3e D#4e F#4e B4e'), 'touch', { lv: 2 });
  m.roll(76, 8, 'B2', 1);
  // the hammer's rhythm, once more, for a last chord
  const LAST = { fl: 'E6', ob: 'G#5', cl: 'B5', h1: 'G#4', h2: 'E4', t1: 'E5', t2: 'B4', tb: 'G#3', bn: 'B2', tu: 'E1', v1: 'E6', v2: 'G#5', va: 'B4', vc: 'E3', cb: 'E2', ti: 'E2' };
  for (const [who, s] of Object.entries(LAST)) p(who, 78, who === 'ti' ? `${s}q,^ ${s}e ${s}e ${s}h>` : `${s}q,^ ${s}e, ${s}e, ${s}h, | ${s}w+h.\\`, 'with', { exact: true, arch: 0 });
  p('hp', 78, '[E2 B2 E3 G#3 B3 E4]q rq [E3 G#3 B3 E4 G#4]h | [E1 E2 B2 E3 G#3 B3 E4 G#4 B4 E5]w', 'touch', { lv: 3, roll: 0.03 });
  p('vo', 79, '[E2 B2 E3 G#3 B3 E4 G#4 B4]w+h.\\', 'second', { lv: 0, arch: 0 });
  p('gl', 78, '[E6 B6]q rh. | [E6 G#6 B6 E7]w', 'touch', { lv: 2 });
  m.roll(79, 6, 'E2', 3);
  p('ti', [80, 3], 'E2q', 'touch', { lv: 0 });
}

export const SYMPHONY = [I, II, III, IV];
