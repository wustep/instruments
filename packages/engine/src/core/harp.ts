// Harp (the concert pedal harp, 47 strings, C1–G7): strings plucked with the fingers and left to ring, on a
// long thin soundboard, seven pedals setting the scale.
//
// The strings. A harp has one string for each note of a diatonic scale, seven to the octave, tuned in C♭
// major: its lowest is a C, its highest a G, six and a half octaves above. The top nine are nylon, the middle
// twenty-six gut, the lowest twelve wire wound on a core (the standard concert stringing). Every C is dyed
// red and every F black or dark blue, so the hand finds its place. Nothing damps a string but the player's
// hand: plucked, it rings until it has died away (laissez vibrer is the harp's ordinary state), and the
// strings beside it, free too, answer through the soundboard.
//
// The pedals. Seven pedals, one for each note name, the left foot's D, C and B and the right foot's E, F, G
// and A, each with three notches: up (flat), middle (natural), down (sharp). A pedal turns the fourchettes
// (forked discs) on the neck against every string of its name, shortening them all by a semitone (natural)
// or two (sharp). So the seven pedals are the key: a note not in it needs a pedal moved first, and a
// glissando, the hand drawn across the strings, plays whatever scale or chord the pedals spell (set B♯ and
// E♯, F♭ and C♭ and half the strings double the other half: the harp's whole-tone and diminished glissandi).
// Here a note asked for by its pitch finds its string; if no string is at that pitch the pedal that reaches
// it is moved, as a harpist's foot would move it, chosen so that no ringing string is retuned and so that the
// notes known to be coming (a file playing says them ahead) stay playable; a glissando's notes (the hand
// drawn across the keys) are strings, not pitches: each white key its string, at the pitch its pedal gives.
//
// The model. A string fixed at both ends and plucked at a point is, exactly, a sum of its modes: partial n at
// fₙ = n·f₀·√(1 + B·n²) (B: the stiffness, small on gut and nylon, Fletcher & Rossing 1998, "The Physics of
// Musical Instruments" §2.18), set going by the pluck with a displacement ∝ sin(nπβ)/n² (β: where along the
// string the finger takes it; the force on the soundboard is its slope there, ∝ sin(nπβ)/n), rounded off by
// the finger's flesh as it lets go (a low-pass: a harder pluck lets go quicker, and is brighter), each
// partial dying away at its own rate (Valette 1995, "The mechanics of vibrating strings", in "Mechanics of
// Musical Instruments": air's drag, the string's inner friction, largest in gut and nylon and rising with
// frequency, and what the soundboard takes). So each string is a bank of two-pole resonators, one a partial,
// started by the pluck and left alone: nothing is filtered in a loop, the decays are each partial's own, and
// a pedal moved under a ringing string simply retunes them. The soundboard and the soundbox colour the sum
// (a harp's lowest strings sound mostly through the board's resonances near 200–400 Hz: their fundamentals,
// at 30–100 Hz, are hardly radiated at all: Firth 1977, "On the acoustics of the harp", Acustica 37, 148; Le
// Carrou, Gautier & Badeau 2009, "Sympathetic string modes in the concert harp", Acta Acustica 95, 744), a few
// of the board's own modes are knocked by each pluck, and the other strings' partials that lie on the plucked
// string's take a little of its motion (sympathetic vibration: Le Carrou et al. 2009).
//
// The voicing (HARP_VOICE) is fitted to the concert harp of the Versilian Community Sample Library (CC0;
// scripts/harp-refs.ts: twenty-three strings, each plucked at two dynamics): the partials' levels and decays,
// how long each string rings, its brightness at the pluck and later, and how all of that changes with the
// pluck's strength, on every second recorded string; the others are held out for the judge (scripts/judge.ts
// --instrument harp).
//
// A harder pluck is not the same pluck louder. The recordings' f against their mf on one string: up to 0.9
// of an octave brighter and an attack 1–7 dB stronger. The finger lets go of a string it has drawn further
// more abruptly (its upper partials stronger: `slopeVel`), the board is knocked and the fingertip's release
// heard more than in proportion (`knockVel`: the knock, and a moment's noise of skin leaving the string, more
// of it on the wound wire strings, where it is the scrape across the winding), and a wire string swung
// wide enough rattles against its disc on the neck (`buzz`: where its motion passes a limit it is cut short
// each cycle, a rasp at its own pitch that dies as the string does; a soft pluck has none).
//
// The player (`human`, 1 by default; 0 is the voicing itself, what is fitted and judged). No two plucks are
// alike: the finger takes the string a little nearer or further from the board, with more or less of its pad
// (the thumb plays rounder and stronger than the fourth finger: four fingers in turn, as the line moves), a
// little harder or softer, a moment late; the notes of a chord are never plucked on one instant, but from
// the bottom up, some milliseconds apart; and a string that still rings is touched before it is plucked again:
// told the notes to come (a file playing), the finger is on it a twentieth of a second early and stops it
// (on a wire string with the small rattle of a finger meeting a swinging string).

import { Pump } from './pump.ts';
import type { KeySummary } from '../api/messages.ts';
import type { ExciteTrace, InstrumentCore } from './instrument.ts';
import { BiquadChain, Limiter, Room, type Seat } from './post.ts';
import { biquadHighpass, biquadHighShelf, biquadPeaking } from './filters.ts';
import type { PianoEvent } from './piano-core.ts';
import { clamp, Human, mulberry32, playerCents, playerSeed } from './util.ts';

export interface HarpParams {
  /** where along the string the finger takes it, from the soundboard (0.08: by the board, près de la table,
   *  thin and guitar-like … 0.5: the middle, round and hollow); the fitted place when not given */
  pluck: number;
  /** the finger: × the brightness of its release (0.5: the soft pad of the finger … 2: the nail) */
  finger: number;
  /** what a key let go does: 0 nothing (laissez vibrer: the string rings on) … 1 the hand stops it (étouffé) */
  damp: number;
  /** how much the other strings answer (× the fitted sympathetic coupling) */
  resonance: number;
  /** the player's hands: 0 the voicing itself (every pluck at one place, as hard as asked, on the instant;
   *  what is fitted and judged) … 1 a player's */
  human: number;
  /** this harp's own strings: 0 the voicing's one string made 47 times over (each partial's two polarisations
   *  all but at one pitch: what is fitted and judged) … 1 each string's partials with their own split and
   *  their own share of the slow polarisation, so each wavers as it falls in its own way (HarpVoice.polSplit) */
  own: number;
  /** the pedals, each −1 (up: flat), 0 (middle: natural) or 1 (down: sharp); a note that needs another moves it */
  pedalD: number;
  pedalC: number;
  pedalB: number;
  pedalE: number;
  pedalF: number;
  pedalG: number;
  pedalA: number;
  room: number;
  volume: number;
  /** orchestra mode: where it sits on the stage (post.ts Seat); none, the single instrument's place */
  seat?: Seat | null;
  /** fitting only (scripts/fit-harp.ts): the voicing below, overridden */
  voice?: Partial<HarpVoice>;
}

/** the strings: 47, C1 (0) to G7 (46) */
export const HARP_STRINGS = 47;
/** the compass as its strings sound with every pedal in the middle: C1–G7 (flat or sharp, C♭1–G♯7) */
export const HARP_LO = 24;
export const HARP_HI = 103;
/** the pedals in their order at the harpist's feet, left to right: the left foot's D, C, B, the right foot's
 *  E, F, G, A */
export const HARP_PEDALS = ['D', 'C', 'B', 'E', 'F', 'G', 'A'] as const;
export type HarpPedal = (typeof HARP_PEDALS)[number];
/** a string's letter (C = 0 … B = 6) → its pedal's place in HARP_PEDALS */
const PEDAL_OF = [1, 0, 3, 4, 5, 6, 2];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/** the naturals' semitones above C */
const NAT = [0, 2, 4, 5, 7, 9, 11];
/** A stiff string's nth partial over n times its fundamental: fₙ = n·f₁·√((1 + B·n²)/(1 + B)). The string is
 *  tuned by its fundamental, so that is at pitch whatever the stiffness, and the partials above it are sharp. */
const stretch = (B: number, n: number): number => Math.sqrt((1 + B * n * n) / (1 + B));
/** a letter's place (C … B) among the sharps of the key signatures (F C G D A E B) and among the flats (B E A D G C F) */
const SHARP_RANK = [2, 4, 6, 1, 3, 5, 7];
const FLAT_RANK = [6, 4, 2, 7, 5, 3, 1];
const PARAM_OF: (keyof HarpParams)[] = ['pedalD', 'pedalC', 'pedalB', 'pedalE', 'pedalF', 'pedalG', 'pedalA'];

const et = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** The strings' vibrating lengths (m), C1 … G7: the scale of a concert grand harp (after the string charts
 *  of the Lyon & Healy and Salvi concert grands: 1.54 m at the bottom, 6.6 cm at the top; the treble nearly
 *  halves with each octave, the bass is foreshortened and made up for with heavier, wound strings) */
const LENGTHS = [
  1.544, 1.524, 1.501, 1.476, 1.448, 1.417, 1.384, // C1 … B1
  1.349, 1.311, 1.27, 1.229, 1.184, 1.135, 1.087, // C2 … B2
  1.036, 0.981, 0.925, 0.869, 0.813, 0.757, 0.704, // C3 … B3
  0.653, 0.605, 0.559, 0.516, 0.475, 0.437, 0.401, // C4 … B4
  0.366, 0.335, 0.305, 0.279, 0.255, 0.231, 0.211, // C5 … B5
  0.192, 0.173, 0.157, 0.144, 0.131, 0.119, 0.109, // C6 … B6
  0.099, 0.09, 0.082, 0.074, 0.066, // C7 … G7
];

export interface HarpString {
  /** 0 (C1) … 46 (G7) */
  index: number;
  /** 'C' … 'B', and the octave of its natural (C1: 1) */
  letter: string;
  octave: number;
  /** its natural's MIDI note (the pedal in the middle) */
  midi: number;
  /** its vibrating length open (the pedal up), m */
  length: number;
  /** wire wound on a core (the lowest twelve), gut (the middle), nylon (the top nine) */
  material: 'wire' | 'gut' | 'nylon';
  /** every C is red, every F black; the rest are the string's own colour */
  colour: 'red' | 'black' | 'plain';
}

/** the harp's 47 strings, low to high */
export function harpStrings(): HarpString[] {
  return Array.from({ length: HARP_STRINGS }, (_, i) => {
    const li = i % 7;
    const octave = 1 + Math.floor(i / 7);
    return { index: i, letter: LETTERS[li], octave, midi: 12 * (octave + 1) + NAT[li], length: LENGTHS[i], material: i < 12 ? 'wire' : i < 38 ? 'gut' : 'nylon', colour: li === 0 ? 'red' : li === 3 ? 'black' : 'plain' };
  });
}
const STRINGS = harpStrings();

/** the string whose natural is the MIDI note m (a white key), or −1 */
export function harpStringOf(m: number): number {
  const li = NAT.indexOf(((m % 12) + 12) % 12);
  if (li < 0) return -1;
  const i = (Math.floor(m / 12) - 2) * 7 + li;
  return i >= 0 && i < HARP_STRINGS ? i : -1;
}

/** Can the pedals `acc` (by letter, C … B: −1, 0, 1) play the MIDI note m? The string that does, or −1 (two
 *  may: B♯ and C; the one nearer its natural, then the lower string). */
export function harpStringFor(m: number, acc: ArrayLike<number>): number {
  let best = -1;
  for (let li = 0; li < 7; li++) {
    const i = harpStringOf(m - acc[li]);
    if (i < 0 || i % 7 !== li) continue;
    if (best < 0 || Math.abs(acc[li]) < Math.abs(acc[best % 7])) best = i;
  }
  return best;
}

/** The pedals a set of pitch classes asks for: the setting (each of the seven letters flat, natural or sharp)
 *  whose strings sound only those notes, as many different ones of them as can be, with the fewest pedals off
 *  the middle notch (a scale's seven notes, one to a letter: D major is F♯ and C♯; a chord's glissando
 *  setting: C, E♭, G♭, A give D♯ C♮ B♯ | E♭ F♯ G♭ A♮, every string on a note of the chord). A letter that can
 *  spell none of them stays natural. In HARP_PEDALS' order: D C B E F G A. */
export function harpPedalsFor(pitchClasses: readonly number[]): number[] {
  const want = new Set(pitchClasses.map((p) => ((p % 12) + 12) % 12));
  let best: number[] = [0, 0, 0, 0, 0, 0, 0];
  let bestScore = -Infinity;
  const acc = [0, 0, 0, 0, 0, 0, 0];
  for (let code = 0; code < 2187; code++) {
    let c = code;
    let off = 0;
    let stray = 0;
    const seen = new Set<number>();
    for (let li = 0; li < 7; li++) {
      const a = (c % 3) - 1;
      c = Math.floor(c / 3);
      acc[li] = a;
      const pc = (NAT[li] + a + 12) % 12;
      if (want.has(pc)) seen.add(pc);
      // (a string on none of the notes: only where its letter can spell none, and then natural)
      else stray += a === 0 && ![-1, 1].some((x) => want.has((NAT[li] + x + 12) % 12)) ? 0 : 1;
      off += Math.abs(a);
    }
    const score = -100 * stray + 10 * seen.size - off;
    if (score > bestScore) {
      bestScore = score;
      best = acc.slice();
    }
  }
  const out = new Array<number>(7).fill(0);
  for (let li = 0; li < 7; li++) out[PEDAL_OF[li]] = best[li];
  return out;
}

/** The voicing: the pluck, the strings' losses, the soundboard's colour. Fitted to the VSCO 2 CE harp
 *  (scripts/fit-harp.ts) on every second recorded string, judged on the others (scripts/judge.ts);
 *  artifacts/round3/harp/NOTES.md. "Middle C" below is the C4 string; a value "per octave" is a factor. */
export interface HarpVoice {
  /** where the finger takes the string, from the soundboard (a fraction of its length), at C1 and at G7 */
  beta: number;
  betaTop: number;
  /** a harder pluck is taken further from the string's middle: the place less by this per unit of the
   *  velocity/127 over mezzo-forte's 0.55 (a string drawn further is let go off its middle, and its even
   *  partials, all but absent from a soft pluck there, come up: the recordings' forte second partial stands
   *  8 dB nearer the first than their mezzo-forte's, their fourth 7 dB) */
  betaVel: number;
  /** the pluck's force on the board falls as n^−slope up the partials (1: the ideal pluck of a point) */
  slope: number;
  /** the finger letting go: a low-pass on the pluck, its corner (Hz) at middle C, × cornerOct per octave up,
   *  its order; and how the corner follows the dynamic (× (0.45 + v)^cornerVel, v the velocity/127) */
  corner: number;
  cornerOct: number;
  order: number;
  cornerVel: number;
  /** a partial's decay (dB/s): d0 + d1·(f/1 kHz)^dPow, d0 and d1 at middle C and × per octave up, for the gut
   *  and nylon strings … */
  d0: number;
  d0Oct: number;
  d1: number;
  d1Oct: number;
  dPow: number;
  /** … and for the wire strings of the bass (d0 at C2, × per octave) */
  w0: number;
  w0Oct: number;
  w1: number;
  wPow: number;
  /** the wire strings' pluck: × the corner, and their level against the gut (dB) */
  wCorner: number;
  wGain: number;
  /** the stiffness B (fₙ = n·f₁·√((1 + B·n²)/(1 + B)): the fundamental at pitch) at and below C5, and × per octave above it; the wire strings' */
  stiff: number;
  stiffOct: number;
  stiffWire: number;
  /** the level across the compass, dB an octave (the treble's short strings move the board less) */
  tilt: number;
  /** the soundboard and the soundbox: a high-pass (Hz, 24 dB an octave: the board radiates little below it), two resonances
   *  (Hz, dB, Q) and a shelf above shelfF (dB) */
  hp: number;
  f1: number;
  g1: number;
  q1: number;
  f2: number;
  g2: number;
  q2: number;
  shelfF: number;
  shelfG: number;
  /** Each pluck knocks the board: the finger's pull on it is let go at once, and the board's own modes ring
   *  for a few hundredths of a second (KNOCK_F: the recorded harp's). `knock`: how hard (re the pluck);
   *  `knockF`, `knockTop`: the middle (Hz) of the modes a string knocks, at C1 and at G7 (a string moves the
   *  board where it is fastened to it: the long strings its wide foot and low modes, the top strings its
   *  narrow head: under the recorded D6–F7 the modes from 460 to 800 Hz stand 2–10 dB under the tone itself
   *  for the first 30 ms); `knockTau`: how long they ring (s, a time constant); `knockPow`: how it follows
   *  the dynamic, × (velocity/127 over 0.55)^knockPow re the pluck's force (the recorded knock grows by half
   *  the decibels the tone does from the softer pluck to the forte: −1) */
  knock: number;
  knockF: number;
  knockTop: number;
  knockTau: number;
  knockPow: number;
  /** the other strings answering: the share of a partial's motion a string's partial on the same pitch takes */
  symp: number;
  /** the octave the string's own tension adds: it swings twice a cycle, whatever the pluck's place, and pulls
   *  the board along the string at twice the fundamental (the second partial's level re the first at
   *  mezzo-forte, growing with the pluck: Legge & Fletcher 1984, "Nonlinear generation of missing modes on a
   *  vibrating string", JASA 76, 5). Without it a string plucked at its middle has no even partials at all;
   *  the recordings' second lies 16–20 dB under the first while their fourth and sixth are 30–45 dB under */
  octave: number;
  /** The string's other polarisation. A string swings in two planes: across the soundboard it moves the
   *  board, is heard at once and is soon spent; along the board it hardly moves it and rings on, and the two
   *  are never quite at one pitch, so the note falls fast, then slowly, and wavers (Weinreich 1977, "Coupled
   *  piano strings", JASA 62, 1474: the two-stage decay; Woodhouse 2004, "Plucked guitar transients", Acta
   *  Acustica 90, 945: a plucked string's two polarisations). `pol`: the slow one's share of a partial at the
   *  pluck (the first eight partials); `polDecay`: its decay as a share of the other's; `polCents`: how far
   *  from it (cents). The strings that answer a pluck ring in it. */
  pol: number;
  polDecay: number;
  polCents: number;
  /** … and how far apart the two lie on each string and partial of this harp (cents: what the board's give
   *  does to the pitch of the swing across it; each string's partials have their own share of it, most a
   *  small one and a few three times it, some sharp and some flat, never over POL_MOST). So a partial is two
   *  near pitches dying at two rates: it wavers as it falls, each string in its own way (the recorded
   *  strings' partials stand 1.7 dB from a straight fall, a median: scripts/harp-waver.ts). In cents, so
   *  that no string is heard off its pitch: the top strings waver a few times a second, the long ones
   *  hardly within their note. `own` 0: none of it. */
  polSplit: number;
  /** the velocity's curve: the pluck's force ∝ (velocity/127)^velPow */
  velPow: number;
  /** a harder pluck is brighter: the slope less by this per unit of the velocity/127 over mezzo-forte's 0.55 */
  slopeVel: number;
  /** … and its transients stronger than in proportion: the knock and the pluck's noise go as the pluck's
   *  force × (velocity/127 over 0.55)^knockVel */
  knockVel: number;
  /** the finger leaving the string: a moment's noise, its level (re the pluck's force), its band's centre
   *  (Hz) and how long it lasts (s, a time constant); × this on the wound wire strings (the winding's scrape) */
  noise: number;
  noiseF: number;
  noiseTau: number;
  wNoise: number;
  /** a wire string rattling against its disc: how much of what its swing passes the limit by is heard (0:
   *  none), and the limit (× a mezzo-forte pluck's swing) */
  buzz: number;
  buzzAt: number;
  /** the level (dB) */
  gainDb: number;
}

/** The fitted voicing (scripts/fit-harp.ts on every second recorded string: the search from three seeds, then
 *  its coordinate polish; the fit half 1.63 → 0.91 in the judge's units, each measure about as far from the
 *  recording as its neighbouring strings are from each other). The level is not the library's (its gain is
 *  its session's): it is set beside the piano's as the piano is played (its dry level and 6 dB: PLAYBACK_GAIN_DB),
 *  a mezzo-forte middle C 1.4 dB under the piano's over its first half second (−31.8 dBFS RMS; the piano's
 *  −30.4), a mezzo-forte walk C3–G5 6 LU under. (As first shipped it was matched to the piano's dry level by
 *  mistake, and was 9.4 dB and 14 LU under: 8 dB too quiet.) */
export const HARP_VOICE: HarpVoice = {
  beta: 0.485,
  betaTop: 0.485,
  betaVel: 0.08,
  slope: 0.8814,
  corner: 4036,
  cornerOct: 1.754,
  order: 0.7863,
  cornerVel: 0.9,
  d0: 19.23,
  d0Oct: 1.413,
  d1: 12.91,
  d1Oct: 1.164,
  dPow: 1.59,
  w0: 2.787,
  w0Oct: 1.238,
  w1: 21.68,
  wPow: 2.308,
  wCorner: 0.25,
  // (−8.82 as fitted with everything else; set by its own measure since: the wire strings' plucks then stood
  // 3.2 dB further under their recordings than the gut strings' did, mean level error −0.1 dB against +3.1,
  // a step of 9 dB down from A2 to G2 where the recorded harp's is 5–6: scripts/calibrate-harp.ts --table;
  // the judge: NO CLEAR CHANGE, held-out level error 3.50 → 3.43)
  wGain: -5.6,
  stiff: 0.000109,
  stiffOct: 2.816,
  stiffWire: 4.69e-05,
  tilt: -0.07282,
  hp: 108.4,
  f1: 195.4,
  g1: -5.659,
  q1: 0.4,
  f2: 280,
  g2: 7.079,
  q2: 0.4,
  shelfF: 9000,
  shelfG: -0.6206,
  knock: 0.026,
  knockF: 230,
  knockTop: 620,
  knockTau: 0.026,
  knockPow: 0.5,
  // (0.01419 until 2026-11-15: the recordings' partials waver 1.7 dB about their fall (the other strings
  // beating through the board), the model's 1.0; at 2.5 times this coupling 1.4 (the gut strings 1.4 against
  // 1.5), at five times 1.9, but a top string then read 6 ¢ off its pitch and a damped note's halo stood 4 dB
  // too near the string: scripts/harp-waver.ts, harp.test.ts. The decays polished again with it on the fit
  // half did not move. The judge: see docs/CALIBRATION.md)
  symp: 0.0355,
  octave: 0.09671,
  pol: 0.2671,
  polDecay: 0.4045,
  polCents: 0.3029,
  polSplit: 1.8,
  velPow: 2,
  slopeVel: 0.6,
  knockVel: 2,
  noise: 0.1,
  noiseF: 2500,
  noiseTau: 0.006,
  wNoise: 2,
  buzz: 4,
  buzzAt: 2.2,
  // (−18 until each string had its own polarisations: apart in pitch they are no longer summed in step, and
  // the harp as played stood 0.5 dB lower: scripts/render-polish.ts, −22.5 → −23.1 LUFS on one phrase)
  gainDb: -17.5,
};

/** the most partials a string is given: the wire strings of the bass (a C1's 64th is at 2.1 kHz), the rest */
const MAXP_WIRE = 64;
const MAXP = 40;
/** the partials that have a second, slower polarisation (see HarpVoice.pol) */
const NPOL = 8;
/** no partial above this (Hz), or above 0.45 of the sample rate */
const F_TOP = 14000;
/** a partial this far under a hard pluck (−90 dB; −116 dBFS at the output) is dropped: nothing hears it, and a
 *  piece left to ring keeps forty strings sounding at once */
const QUIET = 1e-5;
/** the most a partial's two polarisations stand apart (cents) */
const POL_MOST = 2.5;
/** a pedal's travel from notch to notch, and the string's retuning under its disc (s, time constants) */
const PEDAL_TAU = 0.035;
const RETUNE_TAU = 0.012;
/** a disc closing on a ringing string takes this much of its motion */
const DISC_LOSS = 0.8;
/** the hand stopping a string: dB/s at damp 1 */
const STOP_RATE = 500;
/** the finger on a string already ringing, before it plucks it again: what it leaves of the old motion */
const REPLUCK_KEEP = 0.12;
/** The player's hands (`human` 1). From one pluck to the next: where the finger takes the string (a share of
 *  the pluck's place, a standard deviation), how much of its pad (octaves of the release's corner), how hard
 *  (dB). A harp has no recorded set of one string plucked many times to measure these on (the library has two
 *  plucks a string, at two dynamics), so they are a player's known scatter kept small: the spread of the
 *  recorded strings about the fitted voicing is 7 dB a partial, and this is a third of it. */
const PLACE_SD = 0.07;
const PAD_SD = 0.22;
const HAND_SD = 0.9;
/** the four fingers, thumb first: each one's place on the string (a share more or less), its pad (octaves:
 *  the thumb's is the roundest) and its strength (dB: the thumb the strongest, the fourth finger the weakest) */
const FINGER_PLACE = [0.03, 0, 0, -0.02];
const FINGER_PAD = [-0.12, 0.05, 0.03, 0.08];
const FINGER_DB = [0.6, 0, -0.2, -0.7];
/** how late a pluck is (ms, a standard deviation), and a chord's notes from the bottom up: this far apart (ms) */
const LATE_MS = 1.5;
const SPREAD_MS = 7;
/** the finger on a ringing string before it plucks it again, when the note is known to be coming: this long
 *  before (s), and what it takes from the string meanwhile (dB/s) */
const PLACE_AHEAD = 0.045;
const PLACE_RATE = 380;
/** the most notes of one instant taken as a chord */
const NCHORD = 12;
/** The rattle: each time the string meets the disc or leaves it, its excess over the limit turns a corner,
 *  and that corner is a tap on the board (the excess's second derivative: an impulse as large as the corner
 *  is sharp, whatever the sample rate). Scaled so that a tone at this frequency (Hz) would pass at its own
 *  size, and rounded off above this one (the disc is brass on a wound string, not a knife). */
const BUZZ_REF = 1500;
const BUZZ_TOP = 3500;
/** notes known to be coming are kept this long and this many (a file playing: `foresee`) */
const AHEAD = 4;
const NAHEAD = 24;
/** The board's own modes a pluck knocks (Hz): the peaks of the VCSL harp's first 80 ms that are no partial of
 *  the plucked string, the same from string to string (scripts/harp-knock.ts --modes: each seen under nine to
 *  sixteen of the plucks from G3 up; under the wire strings the partials stand too close to see between). */
const KNOCK_F = [216, 324, 372, 408, 468, 552, 612, 660, 720, 804, 912, 1008];
/** how wide the band of modes a string knocks is (octaves, a standard deviation) */
const KNOCK_WIDE = 0.45;
const TRACE = 2048;
/** the strings whose shapes the pictures are given (the loudest) */
const NSHAPE = 8;
const SHAPE_POINTS = 32;

/** the wire strings: the lowest twelve */
const WIRES = 12;
/** the core's own events: a pluck on its way (a chord's notes, a hand's lateness), a finger placed on a
 *  string a moment before a note known to be coming */
type Own = { type: 'pluck'; string: number; velocity: number } | { type: 'place'; midi: number };

export class HarpCore implements InstrumentCore {
  readonly id = 'harp' as const;
  readonly fs: number;
  params: HarpParams;
  frame = 0;
  sustain = 0;
  soft = 0;
  maxVoices = HARP_STRINGS;
  sympatheticAllowed = true;
  dry: boolean;
  private V: HarpVoice;
  private queue: { frame: number; ev: PianoEvent | { type: 'control'; cc: number; value: number } | Own }[] = [];
  /** the player's hands, and the noise's own stream */
  private hum: Human;
  private nrng: () => number;
  /** the pluck's noise: its level now (it dies by itself) and its band (a resonator's two states and its
   *  coefficients) */
  private nEnv = 0;
  private nDecay = 0;
  private n1 = 0;
  private n2 = 0;
  private nc1 = 0;
  private nc2 = 0;
  private ng = 0;
  /** the wire strings' rattle against their discs: each one's swing (low-passed) and its excess over the
   *  limit a sample ago, the limit, how much of this pluck's excess is heard, the low-pass's coefficient */
  private bz = new Float64Array(WIRES);
  private bzE = new Float64Array(WIRES);
  private bzE2 = new Float64Array(WIRES);
  private bzL = new Float64Array(WIRES);
  private bzAt = new Float64Array(WIRES);
  private bzGain = new Float64Array(WIRES);
  private bzK = new Float64Array(WIRES);
  /** the plucks of this instant (a chord is taken from the bottom up): their strings and velocities */
  private chordS = new Int8Array(NCHORD);
  private chordV = new Float64Array(NCHORD);
  private chordN = 0;
  /** the finger that took the last string (0 the thumb … 3 the fourth), and that string */
  private finger = 1;
  private fingered = -1;
  /** the pedals as they are set, by letter (C … B: −1, 0, 1), and where each pedal is on its way there */
  private acc = new Int8Array(7);
  private pedalAt = new Float64Array(7);
  /** every string's partials, MAXP_WIRE to a string: the resonators' two states and two coefficients */
  private y1 = new Float64Array(HARP_STRINGS * MAXP_WIRE);
  private y2 = new Float64Array(HARP_STRINGS * MAXP_WIRE);
  private c1 = new Float64Array(HARP_STRINGS * MAXP_WIRE);
  private c2 = new Float64Array(HARP_STRINGS * MAXP_WIRE);
  /** the other polarisation's resonators: each string's first NPOL partials, and how many of them ring */
  private z1 = new Float64Array(HARP_STRINGS * NPOL);
  private z2 = new Float64Array(HARP_STRINGS * NPOL);
  private s1 = new Float64Array(HARP_STRINGS * NPOL);
  private s2 = new Float64Array(HARP_STRINGS * NPOL);
  private liveP = new Int32Array(HARP_STRINGS);
  /** each string's partials' own share of the polarisations' split (POL_OWN: this harp's, the same every time) */
  private polOwn = new Float32Array(HARP_STRINGS * NPOL);
  /** the pluck's first twelve partials as they were set going (what the other strings take their share of) */
  private set = new Float64Array(12);
  private give = new Float64Array(12);
  /** per string: its partials in use (those under F_TOP), those still ringing, its pitch now and where it is
   *  going (semitones: MIDI), its level and that level's peak since the pluck, its pan */
  private np = new Int32Array(HARP_STRINGS);
  private live = new Int32Array(HARP_STRINGS);
  private pitch = new Float64Array(HARP_STRINGS);
  private pitchTo = new Float64Array(HARP_STRINGS);
  private level = new Float64Array(HARP_STRINGS);
  private peak = new Float64Array(HARP_STRINGS);
  private gL = new Float64Array(HARP_STRINGS);
  private gR = new Float64Array(HARP_STRINGS);
  /** when it was last plucked (frame; −1: never), how hard, and whether a key holds it; the hand stopping it */
  private pluckedAt = new Float64Array(HARP_STRINGS).fill(-1);
  private vel = new Float64Array(HARP_STRINGS);
  /** where the finger took it at that pluck (a share of its length from the soundboard): for the pictures */
  private took = new Float32Array(HARP_STRINGS);
  private held = new Uint8Array(HARP_STRINGS);
  /** the hand on it: this much more decay (dB/s; 0: none) */
  private stopRate = new Float64Array(HARP_STRINGS);
  /** which string each key (MIDI note) plucked (−1: none): its note-off finds it though a pedal has moved */
  private keyString = new Int8Array(128).fill(-1);
  /** the board's modes knocked by the plucks */
  private k1 = new Float64Array(KNOCK_F.length);
  private k2 = new Float64Array(KNOCK_F.length);
  private kc1 = new Float64Array(KNOCK_F.length);
  private kc2 = new Float64Array(KNOCK_F.length);
  /** notes known to be coming: frames and MIDI notes, in order */
  private aheadAt = new Float64Array(NAHEAD);
  private aheadM = new Int16Array(NAHEAD);
  private aheadN = 0;
  private last = 21;
  private tune = 0;
  private bend = 0;
  private eq = new BiquadChain();
  private room: Room;
  private limiter: Limiter;
  private pump = new Pump(64);
  private oL = new Float64Array(64);
  private oR = new Float64Array(64);
  private buf = new Float64Array(64);
  private contact: Float64Array[];
  private contactLeft = new Int32Array(HARP_STRINGS);
  private gain = 1;
  /** the last plucked string's pull on the board, since its pluck */
  private tr = new Float32Array(TRACE);
  private trN = 0;
  private modeFreqs = new Float64Array(16);
  private scratch = new Int8Array(7);
  /** the pictures' scratch: a string's partials a quarter cycle on */
  private q = new Float64Array(24);

  constructor(opts: { sampleRate: number; params?: Partial<HarpParams>; dry?: boolean; player?: number }) {
    this.fs = opts.sampleRate;
    this.contact = Array.from({ length: HARP_STRINGS }, () => new Float64Array(Math.round(0.003 * this.fs)));
    this.dry = !!opts.dry;
    this.V = { ...HARP_VOICE, ...opts.params?.voice };
    this.params = { pluck: this.V.beta, finger: 1, damp: 0, resonance: 1, human: 1, own: 1, pedalD: 0, pedalC: 0, pedalB: 0, pedalE: 0, pedalF: 0, pedalG: 0, pedalA: 0, room: 0.3, volume: 1, ...opts.params };
    this.tune = playerCents(opts.player) / 100;
    this.hum = new Human(47, opts.player);
    this.nrng = mulberry32(playerSeed(4747, opts.player));
    // this harp's strings: each partial's two polarisations stand apart by its own share of the split, sharp
    // or flat (a quarter of it to twice it); the instrument's, not the player's: the same on every desk
    const own = mulberry32(0x48415250);
    for (let k = 0; k < this.polOwn.length; k++) {
      const m = 0.03 + 3.5 * Math.pow(own(), 4);
      this.polOwn[k] = own() < 0.5 ? -m : m;
    }
    this.room = new Room(this.fs);
    this.limiter = new Limiter(this.fs);
    for (let li = 0; li < 7; li++) this.acc[li] = this.pedalParam(li);
    for (let li = 0; li < 7; li++) this.pedalAt[li] = this.acc[li];
    for (let i = 0; i < HARP_STRINGS; i++) {
      this.pitch[i] = this.pitchTo[i] = STRINGS[i].midi + this.acc[i % 7];
      // (the bass strings stand farthest from the player's right ear: a little of the instrument's width)
      const pan = 0.14 * (i / (HARP_STRINGS - 1) - 0.5);
      this.gL[i] = 1 - pan;
      this.gR[i] = 0.94 * (1 + pan);
    }
    this.voiced();
    this.freqsOf(this.last);
  }

  /** a pedal as the parameters set it (−1, 0, 1), by its string letter */
  private pedalParam(li: number): number {
    return clamp(Math.round(Number(this.params[PARAM_OF[PEDAL_OF[li]]]) || 0), -1, 1);
  }

  /** everything the voicing fixes: the board's colour, its modes, the level */
  private voiced(): void {
    const fs = this.fs;
    const V = this.V;
    // (the board's low cut twice over: 24 dB an octave, a C1's fundamental 40 dB and more under its third)
    this.eq.set([biquadHighpass(V.hp, 0.7, fs), biquadHighpass(V.hp, 0.7, fs), biquadPeaking(V.f1, V.q1, V.g1, fs), biquadPeaking(V.f2, V.q2, V.g2, fs), biquadHighShelf(Math.min(0.4 * fs, V.shelfF), V.shelfG, fs)]);
    this.room.configure(this.params.room, this.params.seat);
    for (let k = 0; k < KNOCK_F.length; k++) {
      const w = (2 * Math.PI * Math.min(0.4 * fs, KNOCK_F[k])) / fs;
      const r = Math.exp(-1 / (Math.max(0.003, V.knockTau) * fs));
      this.kc1[k] = 2 * r * Math.cos(w);
      this.kc2[k] = r * r;
    }
    this.gain = Math.pow(10, V.gainDb / 20) * this.params.volume;
    // the pluck's noise: its band (a resonator an octave or so wide, unit gain at its centre) and its dying
    const wn = (2 * Math.PI * Math.min(0.4 * fs, V.noiseF)) / fs;
    const rn = Math.exp(-wn / 2);
    this.nc1 = 2 * rn * Math.cos(wn);
    this.nc2 = rn * rn;
    // (… and what makes the band's output as loud as the level asked: evenly spread samples of ±e have a
    // third of e²'s power, and the band lets through π/2 of its centre's share of the spectrum)
    this.ng = (1 - rn) * Math.sqrt(1 - 2 * rn * Math.cos(2 * wn) + rn * rn) * Math.sqrt(3 / Math.min(1, (Math.PI * V.noiseF) / fs));
    this.nDecay = Math.exp(-1 / (Math.max(0.0005, V.noiseTau) * fs));
  }

  /** how much each string is its own (0 … 1) */
  private get strung(): number {
    return clamp(Number(this.params.own) || 0, 0, 1);
  }
  /** how much of a player there is (0 … 1) */
  private get human(): number {
    return clamp(Number(this.params.human) || 0, 0, 1);
  }

  /** a string's stiffness B */
  private stiffOf(i: number): number {
    const V = this.V;
    if (i < 12) return V.stiffWire;
    return V.stiff * Math.pow(V.stiffOct, Math.max(0, STRINGS[i].midi - 72) / 12);
  }

  /** A string's resonators for its pitch now: each partial's frequency and decay (and, with `count`, how many
   *  it has under the top). Nothing is allocated. */
  private coeffs(i: number, count = false): void {
    const fs = this.fs;
    const V = this.V;
    const f0 = et(this.pitch[i] + this.tune + this.bend);
    const B = this.stiffOf(i);
    const wire = i < 12;
    const oct = (STRINGS[i].midi - 60) / 12;
    const d0 = wire ? V.w0 * Math.pow(V.w0Oct, (STRINGS[i].midi - 36) / 12) : V.d0 * Math.pow(V.d0Oct, oct);
    const d1 = wire ? V.w1 : V.d1 * Math.pow(V.d1Oct, oct);
    const pw = wire ? V.wPow : V.dPow;
    const stop = this.stopRate[i];
    const top = Math.min(0.45 * fs, F_TOP);
    const max = wire ? MAXP_WIRE : MAXP;
    const o = i * MAXP_WIRE;
    const op = i * NPOL;
    let n = count ? max : this.np[i];
    for (let k = 0; k < n; k++) {
      const h = k + 1;
      const f = h * f0 * stretch(B, h);
      if (f > top) {
        if (count) n = k;
        else {
          // (a partial carried over the top by a pedal or a bend: let it die)
          this.c1[o + k] = 0;
          this.c2[o + k] = 0;
          if (k < NPOL) this.s1[op + k] = this.s2[op + k] = 0;
          continue;
        }
        break;
      }
      const own = d0 + d1 * Math.pow(f / 1000, pw);
      const r = Math.pow(10, -(own + stop) / (20 * fs));
      this.c1[o + k] = 2 * r * Math.cos((2 * Math.PI * f) / fs);
      this.c2[o + k] = r * r;
      if (k < NPOL) {
        // the other polarisation: a little off the pitch, losing less to the board
        const rs = Math.pow(10, -(own * V.polDecay + stop) / (20 * fs));
        this.s1[op + k] = 2 * rs * Math.cos((2 * Math.PI * f * this.split(i, k)) / fs);
        this.s2[op + k] = rs * rs;
      }
    }
    if (count) this.np[i] = n;
  }

  /** the other polarisation's pitch over the first's, for string i's partial k at f (Hz) */
  private split(i: number, k: number): number {
    const V = this.V;
    const base = Math.pow(2, V.polCents / 1200);
    const own = this.strung;
    if (!(V.polSplit > 0) || !(own > 0)) return base;
    return base * Math.pow(2, clamp(own * V.polSplit * this.polOwn[i * NPOL + k], -POL_MOST, POL_MOST) / 1200);
  }

  private freqsOf(i: number): void {
    const f0 = et(this.pitch[i] + this.tune + this.bend);
    const B = this.stiffOf(i);
    for (let k = 0; k < 16; k++) this.modeFreqs[k] = (k + 1) * f0 * stretch(B, k + 1);
  }

  schedule(ev: unknown, frame?: number): void {
    const f = frame === undefined ? this.frame : Math.max(this.frame, Math.floor(frame));
    const fe = ev as { type?: string; midi: number };
    // a note to come is not an event: it is known at once (the pedals are chosen with it)
    if (fe.type === 'foresee') {
      // (the player, told the note: the finger will be on its string a moment before; when the same note
      // has only just been played, no more than a third of the way back to it: a quick repeat is not choked)
      let since = Infinity;
      for (let k = 0; k < this.aheadN; k++) if (this.aheadM[k] === fe.midi && this.aheadAt[k] < f) since = Math.min(since, f - this.aheadAt[k]);
      this.foresee(f, fe.midi);
      const at = f - Math.round(Math.min((PLACE_AHEAD + 0.01 * this.hum.even()) * this.fs, 0.33 * since));
      if (this.human > 0 && at > this.frame) this.own(at, { type: 'place', midi: fe.midi });
      return;
    }
    const q = this.queue;
    let i = q.length;
    while (i > 0 && q[i - 1].frame > f) i--;
    q.splice(i, 0, { frame: f, ev: ev as PianoEvent });
  }

  /** one of the core's own events, in its place in the queue */
  private own(frame: number, ev: Own): void {
    const q = this.queue;
    let i = q.length;
    while (i > 0 && q[i - 1].frame > frame) i--;
    q.splice(i, 0, { frame, ev });
  }
  /** the core's own events of a kind (or all) are dropped: the notes they were for will not come */
  private disown(kind?: Own['type']): void {
    let kept = 0;
    for (const e of this.queue) if (!((e.ev.type === 'pluck' || e.ev.type === 'place') && (!kind || e.ev.type === kind))) this.queue[kept++] = e;
    this.queue.length = kept;
  }

  /** a note known to be coming (kept in order; the earliest dropped when there is no room) */
  private foresee(at: number, midi: number): void {
    let n = this.aheadN;
    if (n === NAHEAD) {
      for (let k = 1; k < n; k++) {
        this.aheadAt[k - 1] = this.aheadAt[k];
        this.aheadM[k - 1] = this.aheadM[k];
      }
      n--;
    }
    let k = n;
    while (k > 0 && this.aheadAt[k - 1] > at) {
      this.aheadAt[k] = this.aheadAt[k - 1];
      this.aheadM[k] = this.aheadM[k - 1];
      k--;
    }
    this.aheadAt[k] = at;
    this.aheadM[k] = midi;
    this.aheadN = n + 1;
  }

  /** what was foreseen is forgotten (the file paused or stopped) */
  forget(): void {
    this.aheadN = 0;
    this.disown('place');
  }

  /** the finger that takes string i: the next one along the hand as the line moves (up the strings towards
   *  the thumb, 4 3 2 1 and over; down them from it, 1 2 3 4), the hand set again on a leap */
  private fingerFor(i: number): number {
    const last = this.fingered;
    let f = this.finger;
    if (last < 0 || Math.abs(i - last) > 7) f = i >= last ? 3 : 0;
    else if (i > last) f = f > 0 ? f - 1 : 3;
    else if (i < last) f = f < 3 ? f + 1 : 0;
    else f = f > 0 ? f - 1 : 1;
    this.finger = f;
    this.fingered = i;
    return f;
  }

  /** is a string ringing loud enough for a retuning to be heard? */
  private rings(i: number): boolean {
    // (a string a finger plucked, still within 34 dB of its start: one that only answers another, 40–55 dB
    // under a pluck, may be retuned unheard, and must not keep a pedal from the spelling the music wants)
    return this.pluckedAt[i] >= 0 && this.live[i] > 0 && this.level[i] > 0.02 * Math.max(this.peak[i], 1e-9) && this.level[i] > 1e-4;
  }

  /** Move a pedal (by its letter, C … B) to an accidental: every string of that name is retuned, and a
   *  ringing one loses a little under the disc. */
  private setPedal(li: number, a: number): void {
    if (this.acc[li] === a) return;
    this.acc[li] = a;
    (this.params as unknown as Record<string, number>)[PARAM_OF[PEDAL_OF[li]]] = a;
    for (let i = li; i < HARP_STRINGS; i += 7) {
      this.pitchTo[i] = STRINGS[i].midi + a;
      if (this.live[i] > 0) {
        const o = i * MAXP_WIRE;
        for (let k = 0; k < this.live[i]; k++) {
          this.y1[o + k] *= DISC_LOSS;
          this.y2[o + k] *= DISC_LOSS;
        }
        for (let k = 0; k < this.liveP[i]; k++) {
          this.z1[i * NPOL + k] *= DISC_LOSS;
          this.z2[i * NPOL + k] *= DISC_LOSS;
        }
      } else this.pitch[i] = this.pitchTo[i];
    }
  }

  /** The string for a note asked for by its pitch: one already there, else the pedal that reaches it is
   *  moved (the one that retunes no ringing string, keeps the notes known to be coming playable, and travels
   *  least). −1: out of the compass. */
  private stringFor(m: number): number {
    const now = harpStringFor(m, this.acc);
    if (now >= 0) return now;
    let best = -1;
    let bestA = 0;
    let bestCost = Infinity;
    const sc = this.scratch;
    let lean = 0;
    for (let li = 0; li < 7; li++) lean += this.acc[li];
    for (let li = 0; li < 7; li++)
      for (let a = -1; a <= 1; a++) {
        if (a === this.acc[li]) continue;
        const i = harpStringOf(m - a);
        if (i < 0 || i % 7 !== li) continue;
        // (of two spellings as near, the one that comes first among the key signatures' sharps or flats:
        // B♭ before A♯, F♯ before G♭; and the side the pedals already lean to)
        let cost = 0.3 * Math.abs(a - this.acc[li]) + 0.1 * Math.abs(a) + 0.02 * (a > 0 ? SHARP_RANK[li] : a < 0 ? FLAT_RANK[li] : 0) + (a * lean < 0 ? 0.01 : 0);
        for (let s = li; s < HARP_STRINGS; s += 7) if (this.rings(s)) cost += 3;
        // the notes to come: one this move would take away costs, one it gives is worth a little
        for (let l2 = 0; l2 < 7; l2++) sc[l2] = this.acc[l2];
        sc[li] = a;
        const until = this.frame + AHEAD * this.fs;
        for (let k = 0; k < this.aheadN; k++) {
          if (this.aheadAt[k] <= this.frame) continue;
          if (this.aheadAt[k] > until) break;
          const was = harpStringFor(this.aheadM[k], this.acc) >= 0;
          const will = harpStringFor(this.aheadM[k], sc) >= 0;
          // (sooner notes weigh more)
          const w = 1 - 0.5 * ((this.aheadAt[k] - this.frame) / (AHEAD * this.fs));
          if (was && !will) cost += 2 * w;
          else if (!was && will) cost -= 0.5 * w;
        }
        if (cost < bestCost) {
          bestCost = cost;
          best = i;
          bestA = a;
        }
      }
    if (best >= 0) this.setPedal(best % 7, bestA);
    return best;
  }

  /** The finger takes up the old vibration over 3 ms. Let the part it absorbs
   *  finish those few samples at its own pitch, including both polarisations. */
  private catchString(i: number): void {
    const out = this.contact[i];
    const n = out.length;
    const left = this.contactLeft[i];
    if (left) out.copyWithin(0, n - left);
    out.fill(0, left);
    for (let p = 0; p < 2; p++) {
      const count = p ? this.liveP[i] : this.live[i];
      const o = i * (p ? NPOL : MAXP_WIRE);
      const a = p ? this.s1 : this.c1, b = p ? this.s2 : this.c2;
      for (let j = o; j < o + count; j++) {
        let x = p ? this.z1[j] : this.y1[j];
        let y = p ? this.z2[j] : this.y2[j];
        for (let t = 0; t < n; t++) {
          const next = a[j] * x - b[j] * y;
          y = x;
          x = next;
          const u = t / n;
          out[t] += x * (1 - REPLUCK_KEEP) * (1 - u * u * (3 - 2 * u));
        }
      }
    }
    this.contactLeft[i] = n;
  }

  /** Pluck a string: its partials are set going (on top of a little of what it was doing: the finger on it). */
  private pluck(i: number, velocity: number): void {
    const V = this.V;
    const P = this.params;
    const fs = this.fs;
    if (this.live[i]) this.catchString(i);
    // (a string plucked on its way to another pitch is plucked there: the disc has closed)
    this.pitch[i] = this.pitchTo[i];
    this.stopRate[i] = 0;
    this.coeffs(i, true);
    const v = clamp(velocity, 1, 127) / 127;
    const u = i / (HARP_STRINGS - 1);
    // the player's hand on this pluck: which finger, where on the string, how much of its pad, how hard
    const H = this.human;
    const hum = this.hum;
    const fg = this.fingerFor(i);
    const place = H > 0 ? clamp(1 + H * (PLACE_SD * hum.near() + FINGER_PLACE[fg]), 0.7, 1.3) : 1;
    const pad = H > 0 ? Math.pow(2, H * (PAD_SD * hum.near() + FINGER_PAD[fg])) : 1;
    const hard = H > 0 ? H * (HAND_SD * hum.near() + FINGER_DB[fg]) : 0;
    const beta = clamp((P.pluck + (V.betaTop - V.beta) * u - V.betaVel * (v - 0.55)) * place, 0.04, 0.5);
    const wire = i < WIRES;
    const oct = (STRINGS[i].midi - 60) / 12;
    const fc = V.corner * Math.pow(V.cornerOct, oct) * Math.pow(0.45 + v, V.cornerVel) * clamp(P.finger, 0.1, 10) * (wire ? V.wCorner : 1) * pad;
    const A = Math.pow(v, V.velPow) * Math.pow(10, (V.tilt * oct + (wire ? V.wGain : 0) + hard) / 20);
    // (a harder pluck lets go more abruptly: its upper partials stronger)
    const slope = Math.max(0.2, V.slope - V.slopeVel * (v - 0.55));
    // (… and its transients stronger than in proportion)
    const sharp = Math.pow(v / 0.55, V.knockVel);
    const f0 = et(this.pitch[i] + this.tune + this.bend);
    const B = this.stiffOf(i);
    const o = i * MAXP_WIRE;
    const op = i * NPOL;
    const n = this.np[i];
    const was = this.live[i];
    const wasP = this.liveP[i];
    const pol = clamp(V.pol, 0, 0.95);
    let last = 0;
    let lastP = 0;
    for (let k = 0; k < n; k++) {
      const h = k + 1;
      const f = h * f0 * stretch(B, h);
      let a = (A * Math.sin(h * Math.PI * beta)) / Math.pow(h, slope) / Math.sqrt(1 + Math.pow(f / fc, 2 * V.order));
      // (the tension's octave, on the second partial)
      if (k === 1) a += (V.octave * A * v) / 0.55;
      if (k < 12) this.set[k] = a;
      const w = (2 * Math.PI * f) / fs;
      const r = Math.sqrt(this.c2[o + k]) || 1;
      // (the board answers the string's pull with its velocity: each partial of what is heard starts from
      // nothing, a sine from now, while the string itself starts at its crest: getVisual's shapes)
      const keep = k < was ? REPLUCK_KEEP : 0;
      // (the two polarisations share the pluck: together they begin as the one string they are)
      const af = k < NPOL ? a * (1 - pol) : a;
      this.y1[o + k] = keep * this.y1[o + k] - (af * Math.sin(w)) / r;
      this.y2[o + k] = keep * this.y2[o + k] - (af * Math.sin(2 * w)) / (r * r);
      if (Math.abs(a) > QUIET) last = k + 1;
      if (k < NPOL) {
        const as = a * pol;
        const ws = w * this.split(i, k);
        const rs = Math.sqrt(this.s2[op + k]) || 1;
        const keepP = k < wasP ? REPLUCK_KEEP : 0;
        this.z1[op + k] = keepP * this.z1[op + k] - (as * Math.sin(ws)) / rs;
        this.z2[op + k] = keepP * this.z2[op + k] - (as * Math.sin(2 * ws)) / (rs * rs);
        if (Math.abs(as) > QUIET) lastP = k + 1;
      }
    }
    for (let k = n; k < 12; k++) this.set[k] = 0;
    for (let k = n; k < was; k++) this.y1[o + k] = this.y2[o + k] = 0;
    for (let k = Math.min(n, NPOL); k < wasP; k++) this.z1[op + k] = this.z2[op + k] = 0;
    this.liveP[i] = lastP;
    this.live[i] = Math.max(last, 1);
    this.peak[i] = 0;
    this.level[i] = Math.abs(A);
    this.pluckedAt[i] = this.frame;
    this.vel[i] = velocity;
    this.took[i] = beta;
    this.last = i;
    this.trN = 0;
    this.freqsOf(i);
    // the board knocked where the string is fastened to it: the modes about its place's own pitch, one up and
    // the next down (their shapes change sign along the board), together as hard as the pluck asks
    const kn = V.knock * A * Math.pow(v / 0.55, V.knockPow) * Math.pow(10, (-V.tilt * oct) / 40);
    const mid = Math.log2(V.knockF) + u * Math.log2(V.knockTop / V.knockF);
    let wsum = 0;
    for (let k = 0; k < KNOCK_F.length; k++) wsum += Math.exp(-Math.pow((Math.log2(KNOCK_F[k]) - mid) / KNOCK_WIDE, 2));
    for (let k = 0; k < KNOCK_F.length; k++) {
      const wk = Math.exp(-0.5 * Math.pow((Math.log2(KNOCK_F[k]) - mid) / KNOCK_WIDE, 2)) / Math.sqrt(wsum);
      this.k1[k] += (k & 1 ? -kn : kn) * wk;
    }
    // the finger leaving the string: a moment's noise (the winding's scrape on a wire string)
    if (V.noise > 0) this.nEnv += V.noise * A * sharp * (wire ? V.wNoise : 1) * (H > 0 ? Math.pow(2, 0.4 * H * hum.near()) : 1);
    if (wire) {
      // the rattle against the disc: where the string's swing passes the limit (a mezzo-forte pluck's swing
      // × buzzAt); each pluck swings in its own plane, and meets the disc more or less
      this.bzAt[i] = V.buzzAt * Math.pow(0.55, V.velPow) * Math.pow(10, (V.tilt * oct + V.wGain) / 20);
      this.bzGain[i] = V.buzz * Math.pow(fs / (2 * Math.PI * BUZZ_REF), 2) * (H > 0 ? clamp(1 + 0.5 * H * hum.near(), 0, 2.2) : 1);
      this.bzK[i] = 1 - Math.exp((-2 * Math.PI * Math.min(0.2 * fs, 3 * f0)) / fs);
    }
    this.answer(i, f0, B, A);
  }

  /** A key's pluck: at once (`human` 0), or taken with the instant's other notes as a chord (settle). */
  private strike(i: number, velocity: number): void {
    if (!(this.human > 0)) return this.pluck(i, velocity);
    if (this.chordN < NCHORD) {
      this.chordS[this.chordN] = i;
      this.chordV[this.chordN++] = velocity;
    } else this.pluck(i, velocity);
  }

  /** The instant's plucks, as a player's hands take them: each a moment late, a chord's notes from the bottom
   *  string up, some milliseconds apart. */
  private settle(): void {
    const n = this.chordN;
    if (!n) return;
    this.chordN = 0;
    const H = this.human;
    const S = this.chordS;
    const Vv = this.chordV;
    // (the bottom string first: a few notes, sorted in place)
    for (let a = 1; a < n; a++) {
      const s = S[a];
      const v = Vv[a];
      let b = a - 1;
      while (b >= 0 && S[b] > s) {
        S[b + 1] = S[b];
        Vv[b + 1] = Vv[b];
        b--;
      }
      S[b + 1] = s;
      Vv[b + 1] = v;
    }
    let t = 0;
    for (let k = 0; k < n; k++) {
      if (k > 0) t += SPREAD_MS * H * (1 + 0.35 * this.hum.even());
      const late = Math.round(((t + Math.abs(this.hum.near()) * LATE_MS * H) * this.fs) / 1000);
      if (late <= 0) this.landed(S[k], Vv[k]);
      else this.own(this.frame + late, { type: 'pluck', string: S[k], velocity: Vv[k] });
    }
  }

  /** a pluck on its way has come: the string is plucked; its key already let go and the hand damping, stopped */
  private landed(i: number, velocity: number): void {
    this.pluck(i, velocity);
    if (!this.held[i] && this.params.damp > 0 && this.sustain < 0.5) this.stop(i);
  }

  /** The finger set on a string a moment before a note known to be coming: a string still ringing is stopped
   *  under it (and a wire string rattles a little against it as it is). */
  private placeFinger(midi: number): void {
    let pm = Math.round(midi);
    while (pm < HARP_LO) pm += 12;
    while (pm > HARP_HI) pm -= 12;
    const i = harpStringFor(pm, this.acc);
    if (i < 0 || !this.rings(i)) return;
    this.stopRate[i] = PLACE_RATE * this.human;
    this.coeffs(i);
    if (i < WIRES && this.V.noise > 0) this.nEnv += 0.6 * this.level[i] * this.V.noise * this.V.wNoise;
  }

  /** The other strings answer a pluck: a partial of theirs within a few cents of one of the plucked string's
   *  first twelve takes a share of it (their first eight; Le Carrou et al. 2009: the octaves, twelfths and
   *  double octaves below and above carry most of it). */
  private answer(i: number, f0: number, B: number, A: number): void {
    const eps = this.V.symp * clamp(this.params.resonance, 0, 4);
    if (!(eps > 0) || !this.sympatheticAllowed) return;
    const fs = this.fs;
    const top = Math.min(0.45 * fs, F_TOP);
    const give = this.give;
    give.fill(0);
    for (let s = 0; s < HARP_STRINGS; s++) {
      if (s === i) continue;
      const g0 = et(this.pitch[s] + this.tune + this.bend);
      const Bs = this.stiffOf(s);
      let fresh = this.live[s] === 0;
      const os = s * MAXP_WIRE;
      const ops = s * NPOL;
      for (let k = 0; k < NPOL; k++) {
        const fk = (k + 1) * g0 * stretch(Bs, k + 1);
        if (fk > top) break;
        // the plucked string's partial nearest it
        const h = Math.round(fk / f0);
        if (h < 1 || h > 12) continue;
        const fh = h * f0 * stretch(B, h);
        const off = Math.abs(1200 * Math.log2(fk / fh));
        if (off > 12) continue;
        if (fresh) {
          // (a string at rest set going: its resonators made for its pitch, the rest of them silent)
          this.coeffs(s, true);
          for (let q = 0; q < this.np[s]; q++) this.y1[os + q] = this.y2[os + q] = 0;
          for (let q = 0; q < NPOL; q++) this.z1[ops + q] = this.z2[ops + q] = 0;
          this.liveP[s] = 0;
          this.peak[s] = 0;
          fresh = false;
        }
        if (k >= this.np[s]) break;
        // (its share of the plucked string's partial as that was set going: a partial the pluck's place
        // leaves out has nothing to hand on)
        const a = eps * this.set[h - 1] * (1 - off / 12);
        if (a === 0) continue;
        give[h - 1] += a;
        const w = (2 * Math.PI * fk * this.split(s, k)) / fs;
        // (it starts from rest, as the plucked string's partial does; no finger holds it to the board's
        // plane: it rings on in its slow polarisation)
        this.z1[ops + k] -= a * Math.sin(w);
        this.z2[ops + k] -= a * Math.sin(2 * w);
        if (k + 1 > this.liveP[s]) this.liveP[s] = k + 1;
        if (this.live[s] === 0) this.live[s] = 1;
      }
    }
    // What the others took, the plucked string has not: its partial begins that much the less (never under
    // half of itself), so nothing is added at the pluck. The answer is heard as the two drift apart and the
    // plucked string dies under it: the halo blooms after the pluck, and the partial wavers against it.
    const o = i * MAXP_WIRE;
    for (let k = 0; k < Math.min(12, this.np[i]); k++) {
      if (give[k] === 0) continue;
      const g = Math.abs(give[k]) > 0.5 * Math.abs(this.set[k]) ? 0.5 * this.set[k] : give[k];
      const w = (2 * Math.PI * (k + 1) * f0 * stretch(B, k + 1)) / fs;
      const r = Math.sqrt(this.c2[o + k]) || 1;
      this.y1[o + k] += (g * Math.sin(w)) / r;
      this.y2[o + k] += (g * Math.sin(2 * w)) / (r * r);
    }
    void A;
  }

  private apply(ev: PianoEvent | { type: 'control'; cc: number; value: number } | Own): void {
    switch (ev.type) {
      case 'pluck':
        this.landed(ev.string, ev.velocity);
        break;
      case 'place':
        this.placeFinger(ev.midi);
        break;
      case 'noteOn': {
        if (ev.velocity <= 0) return this.release(ev.midi);
        const m = Math.round(ev.midi);
        const gliss = ev.gliss === true;
        // a glissando's notes are strings (a white key's, at the pitch its pedal gives; a black key is no
        // string); any other note is a pitch, and finds its string
        // (a pitch outside the compass is played in its nearest octave inside it)
        let pm = m;
        while (pm < HARP_LO) pm += 12;
        while (pm > HARP_HI) pm -= 12;
        const i = gliss ? harpStringOf(m) : this.stringFor(pm);
        if (i < 0) return;
        if (m >= 0 && m < 128) this.keyString[m] = i;
        this.held[i] = 1;
        this.strike(i, ev.velocity);
        break;
      }
      case 'noteOff':
        this.release(ev.midi);
        break;
      case 'sustain':
        // (a pedal held lets everything ring whatever `damp` says; let go, the strings no key holds are stopped)
        this.sustain = clamp(ev.value, 0, 1);
        if (this.sustain < 0.5 && this.params.damp > 0) for (let i = 0; i < HARP_STRINGS; i++) if (!this.held[i] && this.live[i] > 0) this.stop(i);
        break;
      case 'bend':
        this.bend = clamp(ev.value, -12, 12);
        for (let i = 0; i < HARP_STRINGS; i++) if (this.live[i] > 0) this.coeffs(i);
        break;
      case 'allNotesOff':
        for (let i = 0; i < HARP_STRINGS; i++) {
          this.held[i] = 0;
          if (this.live[i] > 0) this.stop(i, 1);
        }
        this.keyString.fill(-1);
        this.chordN = 0;
        this.disown();
        break;
      default:
        break;
    }
  }

  /** a key let go: its string rings on, or (damp) the hand stops it */
  private release(midi: number): void {
    const m = Math.round(midi);
    if (m < 0 || m > 127) return;
    const i = this.keyString[m];
    if (i < 0) return;
    this.keyString[m] = -1;
    this.held[i] = 0;
    if (this.params.damp > 0 && this.sustain < 0.5 && this.live[i] > 0) this.stop(i);
  }

  /** the hand on a string (`damp` 0 … 1: how firmly) */
  private stop(i: number, damp = this.params.damp): void {
    if (!(damp > 0)) return;
    this.stopRate[i] = STOP_RATE * damp * damp;
    this.coeffs(i);
  }

  setParams(p: Record<string, unknown>): void {
    const old = this.params;
    this.params = { ...old, ...(p as Partial<HarpParams>) };
    if (this.params.voice !== old.voice) {
      this.V = { ...HARP_VOICE, ...this.params.voice };
      this.voiced();
      for (let i = 0; i < HARP_STRINGS; i++) if (this.live[i] > 0) this.coeffs(i);
    } else if (this.params.room !== old.room || this.params.volume !== old.volume) this.voiced();
    else if (this.params.seat !== old.seat) this.room.configure(this.params.room, this.params.seat);
    // the pedals set by hand
    for (let li = 0; li < 7; li++) {
      const k = PARAM_OF[PEDAL_OF[li]];
      if (p[k] !== undefined) this.setPedal(li, this.pedalParam(li));
    }
  }

  /** the strings ringing (their pitches as the pedals have them), loudest first */
  sounding(): number[] {
    const out: number[] = [];
    const ls: number[] = [];
    for (let i = 0; i < HARP_STRINGS; i++)
      if (this.pluckedAt[i] >= 0 && this.live[i] > 0 && this.peak[i] > 0 && this.level[i] > 0.05 * this.peak[i] && this.level[i] > 2e-4) {
        out.push(Math.round(this.pitchTo[i]));
        ls.push(this.level[i]);
      }
    if (out.length < 2) return out;
    return out.map((m, k) => [m, ls[k]] as const).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  }

  allSoundOff(): void {
    this.y1.fill(0);
    this.y2.fill(0);
    this.z1.fill(0);
    this.z2.fill(0);
    this.contactLeft.fill(0);
    this.liveP.fill(0);
    this.live.fill(0);
    this.level.fill(0);
    this.peak.fill(0);
    this.held.fill(0);
    this.stopRate.fill(0);
    this.keyString.fill(-1);
    this.pluckedAt.fill(-1);
    this.k1.fill(0);
    this.k2.fill(0);
    this.aheadN = 0;
    this.chordN = 0;
    this.disown();
    this.nEnv = this.n1 = this.n2 = 0;
    this.bz.fill(0);
    this.bzE.fill(0);
    this.bzE2.fill(0);
    this.bzL.fill(0);
    this.bzGain.fill(0);
    for (let i = 0; i < HARP_STRINGS; i++) this.pitch[i] = this.pitchTo[i];
    this.room.reset();
    this.eq.reset();
    this.limiter.reset();
  }

  get activeVoiceCount(): number {
    let n = 0;
    for (let i = 0; i < HARP_STRINGS; i++) if (this.live[i] > 0 && this.pluckedAt[i] >= 0) n++;
    return n;
  }
  /** strings ringing that no finger plucked: the ones answering */
  get activeSympatheticCount(): number {
    let n = 0;
    for (let i = 0; i < HARP_STRINGS; i++) if (this.live[i] > 0 && this.pluckedAt[i] < 0) n++;
    return n;
  }
  get modeFrequencies(): Float64Array {
    return this.modeFreqs;
  }

  /** Render `frames` samples into outL/outR. Internal blocks (≤ 64, cut at events) do not depend on `frames`
   *  (see Pump). */
  process(outL: Float32Array | Float64Array, outR: Float32Array | Float64Array, frames: number): void {
    this.pump.pull(outL, outR, frames, (L, R) => {
      const q = this.queue;
      while (q.length && q[0].frame <= this.frame) this.apply(q.shift()!.ev);
      // the instant's notes, as the hands take them (a chord from the bottom up); what is due at once is plucked
      this.settle();
      let n = 64;
      if (q.length) n = Math.max(1, Math.min(n, q[0].frame - this.frame));
      this.render(n);
      for (let t = 0; t < n; t++) {
        L[t] = this.oL[t];
        R[t] = this.oR[t];
      }
      return n;
    });
  }

  /** the frame now leaving process() */
  get outputFrame(): number {
    return this.frame - this.pump.pending;
  }

  private render(n: number): void {
    const dt = n / this.fs;
    const oL = this.oL;
    const oR = this.oR;
    const buf = this.buf;
    for (let t = 0; t < n; t++) oL[t] = oR[t] = 0;
    // the notes foreseen that have come
    while (this.aheadN > 0 && this.aheadAt[0] <= this.frame) {
      for (let k = 1; k < this.aheadN; k++) {
        this.aheadAt[k - 1] = this.aheadAt[k];
        this.aheadM[k - 1] = this.aheadM[k];
      }
      this.aheadN--;
    }
    // the pedals on their way (for the pictures), the strings under their discs
    const kp = 1 - Math.exp(-dt / PEDAL_TAU);
    for (let li = 0; li < 7; li++) {
      this.pedalAt[li] += (this.acc[li] - this.pedalAt[li]) * kp;
      if (Math.abs(this.acc[li] - this.pedalAt[li]) < 1e-4) this.pedalAt[li] = this.acc[li];
    }
    const kr = 1 - Math.exp(-dt / RETUNE_TAU);
    const y1 = this.y1;
    const y2 = this.y2;
    const c1 = this.c1;
    const c2 = this.c2;
    for (let i = 0; i < HARP_STRINGS; i++) {
      let lv = this.live[i];
      if (lv === 0) continue;
      if (this.pitch[i] !== this.pitchTo[i]) {
        this.pitch[i] += (this.pitchTo[i] - this.pitch[i]) * kr;
        if (Math.abs(this.pitchTo[i] - this.pitch[i]) < 1e-3) this.pitch[i] = this.pitchTo[i];
        this.coeffs(i);
        if (i === this.last) this.freqsOf(i);
      }
      const o = i * MAXP_WIRE;
      for (let t = 0; t < n; t++) buf[t] = 0;
      for (let k = 0; k < lv; k++) {
        const a1 = c1[o + k];
        const a2 = c2[o + k];
        let u1 = y1[o + k];
        let u2 = y2[o + k];
        for (let t = 0; t < n; t++) {
          const u = a1 * u1 - a2 * u2;
          u2 = u1;
          u1 = u;
          buf[t] += u;
        }
        y1[o + k] = u1;
        y2[o + k] = u2;
      }
      let lp = this.liveP[i];
      if (lp > 0) {
        const op = i * NPOL;
        for (let k = 0; k < lp; k++) {
          const a1 = this.s1[op + k];
          const a2 = this.s2[op + k];
          let u1 = this.z1[op + k];
          let u2 = this.z2[op + k];
          for (let t = 0; t < n; t++) {
            const u = a1 * u1 - a2 * u2;
            u2 = u1;
            u1 = u;
            buf[t] += u;
          }
          this.z1[op + k] = u1;
          this.z2[op + k] = u2;
        }
        while (lp > 0 && Math.abs(this.z1[op + lp - 1]) + Math.abs(this.z2[op + lp - 1]) < QUIET) {
          this.z1[op + lp - 1] = this.z2[op + lp - 1] = 0;
          lp--;
        }
        this.liveP[i] = lp;
      }
      const left = this.contactLeft[i];
      if (left) {
        const tail = this.contact[i];
        for (let t = 0; t < n && t < left; t++) buf[t] += tail[tail.length - left + t];
        this.contactLeft[i] = Math.max(0, left - n);
      }
      if (i < WIRES && this.bzGain[i] > 0) {
        // the rattle against the disc: the string's swing (its low partials) past the limit is cut short
        // each cycle, and each corner of that (meeting the disc, leaving it) is a tap on the board
        let z = this.bz[i];
        let e1 = this.bzE[i];
        let e2 = this.bzE2[i];
        let lp = this.bzL[i];
        const kz = this.bzK[i];
        const kl = 1 - Math.exp((-2 * Math.PI * Math.min(0.4 * this.fs, BUZZ_TOP)) / this.fs);
        const at = this.bzAt[i];
        const g = this.bzGain[i];
        for (let t = 0; t < n; t++) {
          z += kz * (buf[t] - z);
          const e = z > at ? z - at : z < -at ? z + at : 0;
          lp += kl * (g * (e - 2 * e1 + e2) - lp);
          buf[t] += lp;
          e2 = e1;
          e1 = e;
        }
        this.bz[i] = z;
        this.bzE[i] = e1;
        this.bzE2[i] = e2;
        this.bzL[i] = Math.abs(lp) < 1e-12 ? 0 : lp;
      }
      let pk = 0;
      const gl = this.gL[i];
      const gr = this.gR[i];
      for (let t = 0; t < n; t++) {
        const s = buf[t];
        oL[t] += gl * s;
        oR[t] += gr * s;
        const a = s < 0 ? -s : s;
        if (a > pk) pk = a;
      }
      if (i === this.last && this.trN < TRACE) for (let t = 0; t < n && this.trN < TRACE; t++) this.tr[this.trN++] = buf[t];
      this.level[i] = Math.max(pk, this.level[i] * Math.exp(-dt / 0.05));
      if (this.level[i] > this.peak[i]) this.peak[i] = this.level[i];
      // the partials that have died away are dropped, from the top
      // (the string is live while either polarisation rings: its first partial's place is kept)
      const least = lp > 0 ? 1 : 0;
      while (lv > least && Math.abs(y1[o + lv - 1]) + Math.abs(y2[o + lv - 1]) < QUIET) {
        y1[o + lv - 1] = y2[o + lv - 1] = 0;
        lv--;
      }
      this.live[i] = lv;
      if (lv === 0) {
        // died away: at rest again (should it answer another string later, no finger plucked it)
        this.level[i] = 0;
        this.stopRate[i] = 0;
        this.pitch[i] = this.pitchTo[i];
        this.pluckedAt[i] = -1;
      }
    }
    // the board's own modes
    for (let k = 0; k < KNOCK_F.length; k++) {
      let u1 = this.k1[k];
      let u2 = this.k2[k];
      if (u1 === 0 && u2 === 0) continue;
      const a1 = this.kc1[k];
      const a2 = this.kc2[k];
      for (let t = 0; t < n; t++) {
        const u = a1 * u1 - a2 * u2;
        u2 = u1;
        u1 = u;
        oL[t] += u;
        oR[t] += 0.94 * u;
      }
      if (Math.abs(u1) + Math.abs(u2) < QUIET) u1 = u2 = 0;
      this.k1[k] = u1;
      this.k2[k] = u2;
    }
    // the fingers leaving the strings: a moment's noise in its band, through the board with the strings
    if (this.nEnv > QUIET || this.n1 !== 0 || this.n2 !== 0) {
      let e = this.nEnv;
      let u1 = this.n1;
      let u2 = this.n2;
      const a1 = this.nc1;
      const a2 = this.nc2;
      const g = this.ng;
      const d = this.nDecay;
      for (let t = 0; t < n; t++) {
        const u = g * e * (2 * this.nrng() - 1) + a1 * u1 - a2 * u2;
        u2 = u1;
        u1 = u;
        e *= d;
        oL[t] += u;
        oR[t] += 0.94 * u;
      }
      if (e < QUIET) {
        e = 0;
        if (Math.abs(u1) + Math.abs(u2) < QUIET) u1 = u2 = 0;
      }
      this.nEnv = e;
      this.n1 = u1;
      this.n2 = u2;
    }
    const gn = this.gain;
    for (let t = 0; t < n; t++) {
      oL[t] *= gn;
      oR[t] *= gn;
    }
    this.eq.process(oL, oR, n);
    if (!this.dry) {
      this.room.process(oL, oR, n, 1, this.params.room * 0.7);
      this.limiter.process(oL, oR, n);
    }
    this.frame += n;
  }

  keySummary(): KeySummary[] {
    const out: KeySummary[] = [];
    const nat = new Int8Array(7);
    for (let m = HARP_LO; m <= HARP_HI; m++) {
      // each key's string with the pedals in the middle (a black key: the string below it, its pedal down)
      let i = harpStringFor(m, nat);
      let how = 'natural';
      if (i < 0) {
        i = harpStringOf(m - 1);
        how = 'sharp';
      }
      const s = STRINGS[Math.max(0, i)];
      out.push({ midi: m, f1: et(m), B: this.stiffOf(s.index), nStrings: 1, lengthM: s.length * (how === 'sharp' ? Math.pow(2, -2 / 12) : Math.pow(2, -1 / 12)), hasDamper: false, preparation: `${s.letter}${s.octave} string (${s.material}), ${how}` });
    }
    return out;
  }

  /** the pedals as they are set, in HARP_PEDALS' order (D C B E F G A): −1, 0, 1 */
  get pedals(): number[] {
    return HARP_PEDALS.map((_, k) => this.acc[PEDAL_OF.indexOf(k)]);
  }

  getVisual(points = 160): object {
    const i = this.last;
    const o = i * MAXP_WIRE;
    // A string's shape, the soundboard at 0 and the neck at 1. What is heard of a partial is a sine from the
    // pluck; the string's own motion is that partial a quarter cycle on (a cosine: at its crest as the finger
    // lets go, so the first shape is the plucked triangle), and its displacement its pull on the board over
    // its number.
    const q = this.q;
    const quad = (s: number, nk: number): void => {
      const os = s * MAXP_WIRE;
      for (let k = 0; k < nk; k++) {
        const r = Math.sqrt(Math.max(this.c2[os + k], 1e-12));
        const cw = clamp(this.c1[os + k] / (2 * r), -1, 1);
        const sw = Math.sqrt(Math.max(1e-9, 1 - cw * cw));
        q[k] = (this.y1[os + k] * cw - r * this.y2[os + k]) / sw / (k + 1);
      }
      const op = s * NPOL;
      for (let k = 0; k < Math.min(nk, this.liveP[s]); k++) {
        const r = Math.sqrt(Math.max(this.s2[op + k], 1e-12));
        const cw = clamp(this.s1[op + k] / (2 * r), -1, 1);
        const sw = Math.sqrt(Math.max(1e-9, 1 - cw * cw));
        q[k] += (this.z1[op + k] * cw - r * this.z2[op + k]) / sw / (k + 1);
      }
    };
    const shapeOf = (s: number, pts: number): Float32Array => {
      const sh = new Float32Array(pts);
      const nk = Math.min(this.live[s], 24);
      quad(s, nk);
      for (let p = 1; p < pts - 1; p++) {
        const th = (Math.PI * p) / (pts - 1);
        const c2 = 2 * Math.cos(th);
        let s0 = 0;
        let s1 = Math.sin(th);
        let y = 0;
        for (let k = 0; k < nk; k++) {
          y += q[k] * s1;
          const s2 = c2 * s1 - s0;
          s0 = s1;
          s1 = s2;
        }
        sh[p] = y;
      }
      return sh;
    };
    const shape = shapeOf(i, points);
    const modes = new Float32Array(16);
    for (let k = 0; k < Math.min(16, this.live[i]); k++) {
      const c = 0.5 * this.c1[o + k];
      modes[k] = Math.sqrt(Math.max(0, (this.y1[o + k] ** 2 + this.y2[o + k] ** 2 - 2 * c * this.y1[o + k] * this.y2[o + k]) / Math.max(1e-9, 1 - c * c)));
    }
    const len = Math.max(16, Math.min(this.trN, TRACE));
    const s0 = STRINGS[i];
    const excite: ExciteTrace = {
      title: 'String',
      unit: '',
      rate: this.fs,
      trace: this.tr.slice(0, len),
      caption: 'The plucked string’s pull on the soundboard since the finger let it go.',
      meta: `${s0.letter}${s0.octave} string · ${s0.material}`,
    };
    // every string's swing now (0…1 of a hard pluck's), and the loudest few's shapes
    const amp = new Float32Array(HARP_STRINGS);
    const order: number[] = [];
    for (let s = 0; s < HARP_STRINGS; s++) {
      if (this.live[s] === 0) continue;
      const oct = (STRINGS[s].midi - 60) / 12;
      amp[s] = clamp(this.level[s] / (1.4 * Math.pow(10, (this.V.tilt * oct) / 20)), 0, 1);
      order.push(s);
    }
    order.sort((a, b) => amp[b] - amp[a]);
    const shapes = order.slice(0, NSHAPE).map((s) => ({ string: s, shape: shapeOf(s, SHAPE_POINTS) }));
    const u = i / (HARP_STRINGS - 1);
    return {
      frame: this.frame,
      voices: this.activeVoiceCount,
      sympathetic: this.activeSympatheticCount,
      focus: {
        midi: Math.round(this.pitchTo[i]),
        nStrings: 1,
        shapes: [shape],
        hammerAt: clamp(this.params.pluck + (this.V.betaTop - this.V.beta) * u, 0.04, 0.5),
        prepAt: -1,
        lengthM: s0.length,
        f1: et(this.pitch[i]),
        B: this.stiffOf(i),
        damper: 0,
      },
      strike: null,
      excite,
      modes,
      harp: {
        pedals: HARP_PEDALS.map((_, k) => this.pedalAt[PEDAL_OF.indexOf(k)]),
        set: this.pedals,
        amp,
        last: i,
        ago: (this.frame - this.pluckedAt[i]) / this.fs,
        vel: this.vel[i],
        plucked: Array.from(this.pluckedAt, (f) => (f < 0 ? -1 : (this.frame - f) / this.fs)),
        where: Array.from(this.took),
        shapes,
      },
      sustain: this.sustain,
      soft: 0,
      gainReduction: this.dry ? 1 : this.limiter.reduction,
    };
  }
}
