// The pieces that come with the stage: public-domain typesettings from the Mutopia Project
// (mutopiaproject.org), each placed in the public domain by its typesetter (the oboe's alone is Creative
// Commons Attribution 3.0: its credit says so), compositions long out of
// copyright. The MIDI files in public/pieces/ are Mutopia's own (sha256 below), byte for byte but for
// five that came with no dynamics (the Haydn, the Brandenburg finale, La Réjouissance, the Air, the
// Fifth's first movement: every note at one velocity, the Air's at 127): those have their scores' dynamics
// written into them as velocities and expression (CC11), from the marks in scripts/score-dynamics/marks
// (`npx tsx scripts/score-dynamics/build.ts`), their notes, timing and everything else Mutopia's. What
// plays what is set here, as a player would set out the parts. Two kinds, one catalogue: the
// ensemble's pieces (PIECES, the pieces menu), and each instrument's own short piece (DEMOS), which the
// player's play icon plays when nothing is loaded.
//
// Soundings (/soundings) is an original symphony by GPT-6.3 Astra (OpenAI), CC0 1.0.
// Falsework (/falsework) is an original symphony by Claude Opus 5.6 (Anthropic), CC0 1.0: its score is text in
// scripts/falsework, and the file is what that writes.
// Four other files are originals: "Toward Morning", a symphonic movement, "Everything So Far", a
// movement in 7/8, "Pass It On", a scherzo for all sixteen acoustic instruments, and "After You", a tango for
// twelve, written for them by Fable 5.2 (Anthropic's Claude) in 2026 and given to the public domain
// (CC0 1.0). Each has an address of its own, /symphony, /everything, /passiton and /tango (address.ts),
// which opens its orchestra with the piece loaded. And one piece has no file at all: "Seeds" (orchestra/
// seeds.ts), made as it plays from a word, with no end; its address is /seeds (and its seed's:
// /seeds?seed=kelumo). Its `generate` stands where a file's bytes would.
import type { InstrumentId } from '@piano-model/engine';
import type { FileEvent, MidiSong } from '../midi-file.ts';
import { capParts, planOf, shiftKey, type LineInfo, type Plan, type Shifts, type Voice } from './assign.ts';
import { SEEDS_VOICES, seedsExcerpt, seedsSong } from './seeds.ts';

export interface Piece {
  id: string;
  /** short, for the menu */
  composer: string;
  title: string;
  /** public/pieces/<file> */
  file: string;
  /** where it is from, with its credit and licence: the Mutopia page; an original's, this repository's */
  source: string;
  credit: string;
  sha256: string;
  /** the instruments in seating order, the lines each plays (others are silent), and any line's own
   *  transposition (semitones) on that instrument. Two winds of a kind on one line (a pair on one staff)
   *  divide it: the first plays its top voice (assign.ts deskOf) */
  parts: { voice: Voice; lines: number[]; shift?: Record<number, number>; gain?: number }[];
  /** tempo, × the file's (a tempo the score marks, where the file has another) */
  rate?: number;
  /** the piece's level, dB, on the ensemble's bus: every piece played at about one loudness, and a
   *  part's `gain` (dB, its engine's volume) where it stands out of the balance the score asks for
   *  (scripts/levels-pieces.ts measures both) */
  gain?: number;
  /** a short address of its own (/symphony, /everything, /passiton, /tango, /seeds, /soundings, /falsework): the page opens on its orchestra, the piece loaded
   *  (address.ts PIECE_PATHS; vercel.json rewrites it to the page) */
  path?: string;
  /** a piece with no file, made as it plays from a seed (orchestra/seeds.ts; `file` and `sha256` are
   *  empty): its song for a seed, with no end; and a stretch of it as a file would hold it (`seconds` from
   *  `from`), which is what is measured and rendered: `measured`, the seed and the stretch its level is
   *  taken on (scripts/levels-pieces.ts) */
  generate?: (seed: string) => MidiSong;
  excerpt?: (seed: string, seconds: number, from?: number) => MidiSong;
  measured?: { seed: string; seconds: number };
}

/** the symphony's orchestra, in the score's order: two each of flutes, oboes, clarinets, bassoons, horns
 *  and trumpets on their staff's two voices, the timpani, the first and second violins, the violas, the
 *  cellos and the basses (Mutopia's files: one staff, one line each, in this order). The files write the
 *  basses where they are read, in unison with the cellos (at 416 of the 503 onsets they share in the
 *  first movement, 436 of 538 in the second): they sound an octave under.
 *  Each part's level, measured (scripts/levels-pieces.ts: how far under the whole a part stands while it
 *  plays, first movement then second, before → after): each string part stands for a section of eight to
 *  fourteen against winds one to a part, 3 dB up (the first violins −11.2 and −8.2 dB → −9.9 and −7.4,
 *  level with the first flute's −9.7 and −9.5); the basses, an octave down, 5 dB up (−22.1 and −20.8 →
 *  −15.5 and −13.2: under the cellos, no longer lost in them); the timpani 10 dB up (−23.7 and −26.4,
 *  at their loudest −22.4 and −24.1: not heard → −15.2 and −18.3, at their loudest −13.9 and −16.2);
 *  the second trumpet, low in its compass under the first, 3 dB (−22.5 → −21.0 in the first movement). */
const BEETHOVEN_5: Piece['parts'] = [
  { voice: 'flute', lines: [0] },
  { voice: 'flute', lines: [0] },
  { voice: 'oboe', lines: [1] },
  { voice: 'oboe', lines: [1] },
  { voice: 'clarinet', lines: [2] },
  { voice: 'clarinet', lines: [2] },
  { voice: 'bassoon', lines: [3] },
  { voice: 'bassoon', lines: [3] },
  { voice: 'horn', lines: [4] },
  { voice: 'horn', lines: [4] },
  { voice: 'trumpet', lines: [5] },
  { voice: 'trumpet', lines: [5], gain: 3 },
  { voice: 'timpani', lines: [6], gain: 10 },
  { voice: 'violin', lines: [7], gain: 3 },
  { voice: 'violin', lines: [8], gain: 3 },
  { voice: 'viola', lines: [9], gain: 3 },
  { voice: 'cello', lines: [10], gain: 3 },
  { voice: 'bass', lines: [11], shift: { 11: -12 }, gain: 5 },
];

export const PIECES: Piece[] = [
  {
    id: 'haydn',
    composer: 'Haydn',
    title: 'Emperor Quartet, II',
    file: 'haydn-op76-3-ii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=385',
    credit: 'String Quartet in C, Op. 76 No. 3, II. Poco adagio, cantabile (the "Kaiserhymne" and four variations: the tune passes from the first violin to the second, the cello and the viola). Typeset by Maurizio Tomasi from the Kalmus edition; Mutopia-2015/10/16-385; public domain. The file came with almost no dynamics: the score’s (piano, the fz on the tune’s last line, pianissimo at the close) are written into it here, and the tune’s own rise and fall, which is an editor’s.',
    sha256: 'bed9a3ef39737f86dc2700167a8696dca3de85e2d62f4739daf99fcfe5b11852',
    gain: 2,
    parts: [
      { voice: 'violin', lines: [0] },
      { voice: 'violin', lines: [1] },
      { voice: 'viola', lines: [2] },
      { voice: 'cello', lines: [3] },
    ],
  },
  {
    id: 'bach',
    composer: 'Bach',
    title: 'Brandenburg No. 5, III',
    file: 'bach-bwv1050-iii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=548',
    credit: 'Brandenburg Concerto No. 5 in D, BWV 1050, III. Allegro: flute, solo violin and harpsichord (here a grand piano) with violin, viola and cello; the violone doubles the cello and is left out. Typeset by Joshua Koo from the Bach-Gesellschaft edition; Mutopia-2015/09/29-548; public domain. The file came with no dynamics: the edition’s terraces in the middle section (piano, pianissimo, forte, cantabile) are written into it here; the outer sections, unmarked, are forte.',
    sha256: '884bb1abcda3871afe9b29424b668e9d65bfee284b1ca6024f8f2ec82deda488',
    parts: [
      { voice: 'flute', lines: [0] },
      { voice: 'violin', lines: [1] },
      { voice: 'violin', lines: [2] },
      { voice: 'viola', lines: [3] },
      { voice: 'cello', lines: [4] },
      { voice: 'grand', lines: [6, 7] },
    ],
  },
  {
    id: 'handel',
    composer: 'Handel',
    title: 'La Réjouissance',
    file: 'handel-hwv351-rejouissance.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1864',
    credit: 'La Réjouissance from the Music for the Royal Fireworks, HWV 351, for trumpet and organ (here a grand piano). The file gives the B♭ trumpet its written pitch, a tone above the organ; it plays a tone lower here, at concert pitch. Typeset by Cyprien Lecourt from IMSLP; Mutopia-2013/09/01-1864; public domain. Handel’s score has no dynamics, and the file had none: its forte and its phrasing here are an editor’s.',
    sha256: 'a5ff3d9ae71779e768fe4af829ede50239442a146130f9277d5d6691c770412e',
    gain: -4,
    parts: [
      { voice: 'trumpet', lines: [0], shift: { 0: -2 } },
      { voice: 'grand', lines: [1, 2] },
    ],
  },
  {
    id: 'air',
    composer: 'Bach',
    title: 'Air, for four trombones',
    file: 'bach-bwv1068-air-trombones.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=461',
    credit: 'Air from the Orchestral Suite No. 3 in D, BWV 1068, arranged for trombone quartet: alto, two tenors and bass trombone, each seat the size of its line. Arranged and typeset by Ross Keenum; Mutopia-2008/10/28-461; public domain. Neither Bach nor the arrangement marks a dynamic, and the file played every note at full force: its mezzo-piano and its phrasing here are an editor’s.',
    sha256: '310be87b30e693839e522432c58098b957b10516b84cf9fc47d513e9a106f051',
    gain: 3.5,
    parts: [
      { voice: 'trombone', lines: [0] },
      { voice: 'trombone', lines: [1] },
      { voice: 'trombone', lines: [2] },
      { voice: 'trombone', lines: [3] },
    ],
  },
  {
    id: 'beethoven5-i',
    composer: 'Beethoven',
    title: 'Symphony No. 5, I',
    file: 'beethoven-op67-i.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=941',
    credit: 'Symphony No. 5 in C minor, Op. 67, I. Allegro con brio, for two each of flutes, oboes, clarinets in B♭, bassoons, horns in E♭ and trumpets in C, timpani and strings. Each wind staff of the file holds its pair, divided here between two players; the file names its staves "one" to "twelve" and calls its horns and trumpets "english horn", and gives the basses their written pitch, in unison with the cellos: they play an octave lower here, where they sound. Played at Beethoven’s own metronome mark (half note = 108; the file’s 96), without the exposition’s repeat. Typeset by Stelios Samelis (adapted by Johannes Heinecke) from the Breitkopf & Härtel edition (1862–1865); Mutopia-2017/11/05-941; public domain. The file was made with its dynamics left out: the edition’s, as the typesetting has them staff by staff (ff, p, cresc., sf), are written into it here.',
    sha256: 'c6511b9233493c24766a671224e086f2e3f8bdc5ea782b1a14c069ce3b8abf43',
    gain: -4.5,
    parts: BEETHOVEN_5,
    rate: 108 / 96,
  },
  {
    id: 'beethoven5-ii',
    composer: 'Beethoven',
    title: 'Symphony No. 5, II',
    file: 'beethoven-op67-ii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1437',
    credit: 'Symphony No. 5 in C minor, Op. 67, II. Andante con moto, for the same orchestra, its horns and trumpets in C. The file gives the horns their written pitch, an octave above their sound (the horn in C basso), and the basses theirs; both play an octave lower here. Played at Beethoven’s own metronome mark (eighth note = 92; the file’s 62). Typeset by Stelios Samelis (adapted by Johannes Heinecke) from the Breitkopf & Härtel edition (1862–1865); Mutopia-2017/12/08-1437; public domain.',
    sha256: '3f360acfb2e3c4608fb396d0b2ca82d06921ea9fc3946ece46294f24461d7bac',
    parts: BEETHOVEN_5.map((p) => (p.voice === 'horn' ? { ...p, shift: { 4: -12 } } : p)),
    rate: 92 / 62,
  },
  {
    id: 'toward-morning',
    composer: 'Fable 5.2',
    title: 'Toward Morning',
    file: 'fable-toward-morning.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Toward Morning, a symphonic movement in D minor that ends in D major (Adagio, Allegro appassionato, a coda marked Maestoso; four minutes and twenty seconds), for one each of flute, oboe, clarinet, bassoon, horn, trumpet and trombone, timpani and strings: thirteen parts, one to a seat, all at concert pitch, with their own dynamics. Written for these instruments by Fable 5.2 (Anthropic’s Claude), 2026, each note chosen for what its instrument’s model plays well. CC0 1.0: given to the public domain.',
    sha256: 'ab73e45a117f3499e34cd7ca0e50ceb2ee8051e44cb302cc4d9a8ca9c34ae352',
    gain: 2.5,
    // (levels, measured, how far under the whole a part stands while it plays: the trombone, written
    // fortissimo throughout and played 9 dB over its session, stood 7.7 dB under, over the violins' 9.7 and
    // 8 dB over the horn and trumpet; 4 dB down, 11.2. The bass, the line under everything, 16.7; 3 dB up,
    // 13.4, by the cellos' 12.9)
    parts: (['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'timpani', 'violin', 'violin', 'viola', 'cello', 'bass'] as Voice[]).map((voice, i) => ({ voice, lines: [i], gain: ({ trombone: -4, bass: 3 } as Partial<Record<Voice, number>>)[voice] })),
    path: 'symphony',
  },
  {
    id: 'everything-so-far',
    composer: 'Fable 5.2',
    title: 'Everything So Far',
    file: 'fable-everything-so-far.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Everything So Far, a movement in 7/8 that begins in A major, slips to F major and to D♭ major, and finds its way home to A (three minutes), for flute, clarinet, horn, glockenspiel, harp, piano, two violins, viola, cello and double bass: eleven parts, one to a seat, all at concert pitch, with their own dynamics. Written for these instruments by Fable 5.2 (Anthropic’s Claude), 2026, each note chosen for what its instrument’s model plays well. CC0 1.0: given to the public domain.',
    sha256: '813274507e7c0708fe45498b95ca7727fae0969b52e189224e934871fdbf6dc9',
    gain: 7.5,
    parts: (['flute', 'clarinet', 'horn', 'glockenspiel', 'harp', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'] as Voice[]).map((voice, i) => ({ voice, lines: [i] })),
    path: 'everything',
  },
  {
    id: 'pass-it-on',
    composer: 'Fable 5.2',
    title: 'Pass It On',
    file: 'fable-pass-it-on.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Pass It On, a scherzo in G major on a tune of sixteen notes that nobody can play alone at first: each of the sixteen instruments owns one note of it, and the piece is the orchestra learning to play it whole (one note each across the stage; closer, twice as fast; a round, a family to a voice; a trio in E♭ for the tuba, the harp and the glockenspiel; everyone; and one note each once more, as a run: three minutes and eight seconds), for flute, oboe, clarinet, bassoon, horn, trumpet, trombone, tuba, timpani, glockenspiel, harp, piano, two violins, viola, cello and double bass: seventeen parts, one to a seat, all at concert pitch, with their own dynamics. Written for these instruments by Fable 5.2 (Anthropic’s Claude), 2026, each note chosen for what its instrument’s model plays well and placed ahead of its beat by the time that instrument takes to speak. CC0 1.0: given to the public domain.',
    sha256: '6619c59e89906e511a7f52d5ca671295bc4abae48400b6187f477a878650ac17',
    gain: 7,
    parts: (['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'tuba', 'timpani', 'glockenspiel', 'harp', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'] as Voice[]).map((voice, i) => ({ voice, lines: [i] })),
    path: 'passiton',
  },
  {
    id: 'after-you',
    composer: 'Fable 5.2',
    title: 'After You',
    file: 'fable-after-you.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'After You, a tango in C minor in which every phrase is led by one player and followed by another, a step behind: the violin and the clarinet a bar apart; the cello and the horn a beat apart; a slower strain in the major (the tune turned upside down) where the followers lead; the piano alone, its left hand a beat behind its right; and a last strain, with its variación, where the couples move at the same instant (two minutes and fifty-six seconds, in 2/4), for oboe, clarinet, bassoon, horn, trumpet, trombone, piano, two violins, viola, cello and double bass: twelve parts, one to a seat, all at concert pitch, with their own dynamics (each note its own velocity, and a hairpin inside every held one). Written for these instruments by Fable 5.2 (Anthropic’s Claude), 2026, each note chosen for what its instrument’s model plays well and placed ahead of its beat by the time that instrument takes to speak. CC0 1.0: given to the public domain.',
    sha256: 'f5b7c594fe6833e037647f639c368555dd7f33c04bd542d5a918a445cb9ff81a',
    gain: 9.5,
    parts: (['oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'] as Voice[]).map((voice, i) => ({ voice, lines: [i] })),
    path: 'tango',
  },
  {
    id: 'seeds',
    composer: 'Fable 5.2',
    title: 'Seeds',
    file: '',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Seeds, a piece with no end and no score: ten players (flute, clarinet, horn, glockenspiel, harp, piano, violin, viola, cello and double bass) are each given a phrase of one to five notes and a loop of their own length to come back to it on, between seventeen and fifty-nine seconds, no two lengths sharing a measure, so what is heard together drifts and does not come round again. A phrase is under a third of its loop; the rest is silence. The harmony is five notes that move one at a time over minutes, taken up by each player at their own next entry. All of it grows from a word, the seed, which the address carries: the same word, the same music. After Brian Eno’s Music for Airports and his talk “Generative Music” (1996), Steve Reich’s “Music as a Gradual Process” (1968) and Terry Riley’s In C (1964). Made for these instruments by Fable 5.2 (Anthropic’s Claude), 2026. CC0 1.0: given to the public domain.',
    sha256: '',
    // (played between pianissimo and mezzo-piano, it stood at −40.8 LUFS: 19.5 dB up, with the others)
    gain: 19.5,
    // (levels, measured over the stretch below: every player's loudness as it reaches the bus within 3 LU
    // of the others' by its expression, which the piece carries itself (seeds.ts `top`); the piano, whose
    // strokes then stood 7.9 dB under the whole while it played, the others 4.4–6.2: 3 dB up)
    parts: SEEDS_VOICES.map((voice, i) => ({ voice, lines: [i], gain: voice === 'grand' ? 3 : undefined })),
    path: 'seeds',
    generate: seedsSong,
    excerpt: seedsExcerpt,
    measured: { seed: 'kelumo', seconds: 300 },
  },
  {
    id: 'soundings',
    composer: 'GPT-6.3 Astra',
    title: 'Soundings',
    file: 'astra-soundings.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Soundings, a symphony in three movements for fourteen players (8 minutes 51 seconds). Cross Sea sets a horn call against the unequal beats of 5/4. Below the Keel draws it out into a song for the cello, a tritone away. Landfall brings the two together in a dance in 6/8. Four woodwinds, two horns, trumpet, trombone, timpani and five string parts. Written for these instruments by GPT-6.3 Astra (OpenAI), 2026. CC0 1.0: given to the public domain.',
    sha256: '9812e63f55faaf7b4cac3d3aa35f21f945ae0ab07fef8408bc71e6f97c285047',
    gain: 8.6,
    path: 'soundings',
    parts: [
      { voice: 'flute', lines: [0] },
      { voice: 'oboe', lines: [1] },
      { voice: 'clarinet', lines: [2] },
      { voice: 'bassoon', lines: [3] },
      { voice: 'horn', lines: [4], gain: 3 },
      { voice: 'horn', lines: [5], gain: 2.5 },
      { voice: 'trumpet', lines: [6] },
      { voice: 'trombone', lines: [7], gain: 3 },
      { voice: 'timpani', lines: [8], gain: 4 },
      { voice: 'violin', lines: [9], gain: -1.5 },
      { voice: 'violin', lines: [10] },
      { voice: 'viola', lines: [11] },
      { voice: 'cello', lines: [12] },
      { voice: 'bass', lines: [13], gain: 2 },
    ],
  },
  {
    id: 'falsework',
    composer: 'Claude Opus 5.6',
    title: 'Falsework',
    file: 'opus-falsework.mid',
    source: 'https://github.com/wustep/instruments#license',
    credit: 'Falsework, a symphony in four movements for nineteen players (11 minutes 45 seconds). Falsework is the timber that holds up an arch until the arch can hold itself. Two Banks gives each side of a river its own theme, one the other’s mirror image, and tries once to join them. Centering puts up the scaffolding: a scherzo on a hammered ground of ten notes. In The Gap the two sides lean out until a tritone is left between them, and the volute, silent until then, is the keystone. Striking the Centres knocks the ground away, blow by blow, and what it held up stands in E major. Every acoustic instrument here but the piano, with the volute. Written for these instruments by Claude Opus 5.6 (Anthropic), 2026. CC0 1.0: given to the public domain.',
    sha256: 'e6306985094a16f83ad0ce0b0c92b54251fbfd1a1de321d5f84cf9678071b8f9',
    // (measured at −27.1 LUFS on the bus. The score is written in loudness, part by part, from each
    // instrument as measured here (scripts/falsework/speak.json): no part needs a level of its own)
    gain: 5.6,
    path: 'falsework',
    parts: (['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'horn', 'trumpet', 'trumpet', 'trombone', 'tuba', 'timpani', 'glockenspiel', 'harp', 'violin', 'violin', 'viola', 'cello', 'bass', 'volute'] as const).map((voice, i) => ({ voice, lines: [i] })),
  },
];

/** a piece's song from its file's bytes, or (a piece with no file) the stretch of it that is measured */
export const fileless = (p: Piece): MidiSong | null => (p.excerpt && p.measured ? p.excerpt(p.measured.seed, p.measured.seconds) : null);

/** a piece's file as it plays: at its tempo (`rate`); its lines, notes and voices as written */
export function pieceSong(song: MidiSong, piece: Piece | null): MidiSong {
  const r = piece?.rate ?? 1;
  if (r === 1) return song;
  return { ...song, events: song.events.map((e) => ({ ...e, t: e.t / r })), duration: song.duration / r, bars: song.bars?.map((b) => b / r), ...(song.quarter ? { quarter: song.quarter / r } : {}), ...(song.score ? { score: { ...song.score, rate: song.score.rate * r } } : {}) };
}

/** a piece's own plan for its lines, fitted to the stage's room (`cap` instruments) */
export function piecePlan(piece: Piece, lines: LineInfo[], cap: number): Plan {
  const shifts: Shifts = new Map();
  for (const p of piece.parts) for (const [k, v] of Object.entries(p.shift ?? {})) shifts.set(shiftKey(Number(k), p.voice), v);
  const parts = capParts(
    piece.parts.map((p) => ({ voice: p.voice, lines: p.lines.filter((i) => i < lines.length) })).filter((p) => p.lines.length),
    lines,
    cap,
  );
  return planOf(parts, lines, shifts);
}

/** dB as a gain */
export const dbGain = (db: number | undefined): number => Math.pow(10, (db ?? 0) / 20);

/** each of a plan's parts' own level in a piece (× its engine's volume): the piece's part of the same
 *  voice on its lines (the second of two on one line, the second's), else 1 */
export function pieceTrims(piece: Piece, plan: Plan): number[] {
  return plan.parts.map((q, k) => {
    const on = (s: Piece['parts'][number]) => s.voice === q.voice && s.lines.some((l) => q.lines.includes(l));
    const mine = piece.parts.filter(on);
    const before = plan.parts.slice(0, k).filter((r) => r.voice === q.voice && r.lines.some((l) => q.lines.includes(l))).length;
    return dbGain(mine[Math.min(before, mine.length - 1)]?.gain);
  });
}

/** the built-in piece whose instruments best match a lineup (the play icon, in an ensemble with
 *  nothing loaded): the most instruments in common, over the instruments of both (ties: the first) */
export function pieceForLineup(lineup: Voice[]): number {
  let best = 0;
  let bestScore = -1;
  PIECES.forEach((pc, i) => {
    const left = pc.parts.map((p) => p.voice);
    let common = 0;
    for (const v of lineup) {
      const k = left.indexOf(v);
      if (k >= 0) {
        common++;
        left.splice(k, 1);
      }
    }
    const score = common / (lineup.length + pc.parts.length - common);
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  });
  return best;
}

// ------------------------------------------------------------- each instrument's own piece
/** a short piece for one instrument alone, played as written but for the corrections a player would
 *  make, set here (the file stays Mutopia's): which of its lines, a transposition, a tempo where the
 *  file has none, where it stops, how hard it is played */
export interface Demo {
  instrument: InstrumentId;
  composer: string;
  title: string;
  /** public/pieces/<file> */
  file: string;
  /** the Mutopia page (credit and licence) */
  source: string;
  credit: string;
  sha256: string;
  /** the lines it plays (default: all of them) */
  lines?: number[];
  /** semitones */
  shift?: number;
  /** tempo, × the file's */
  rate?: number;
  /** where it begins (seconds of the file, at its own tempo; default its first note): notes begun before
   *  it are left out (an entry after a long rest, the other instruments' answer) */
  start?: number;
  /** where it stops (seconds of the file, at its own tempo): notes begun before it play out */
  end?: number;
  /** velocity, × the file's */
  vel?: number;
  /** its level, dB (the engine's volume while it is loaded): every piece played at about one loudness
   *  (scripts/levels-pieces.ts) */
  gain?: number;
}

export const DEMOS: Record<InstrumentId, Demo> = {
  piano: {
    instrument: 'piano',
    composer: 'Chopin',
    title: 'Prelude in C minor, Op. 28 No. 20',
    file: 'chopin-op28-20.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=472',
    credit: 'Prelude in C minor, Op. 28 No. 20 (Largo): thirteen bars of chords, fortissimo to pianissimo, with the pedal as marked. Typeset by Magnus Lewis-Smith from the Peters edition; Mutopia-2011/06/19-472; public domain.',
    sha256: '9cc6c417d4bb261644f6bd3d00033025e675a25694fd172be2f98e93efc1fcfe',
    gain: -1.5,
  },
  violin: {
    instrument: 'violin',
    composer: 'Anon.',
    title: 'Greensleeves to a Ground',
    file: 'greensleeves-division-violin.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1730',
    credit: 'Greensleeves to a Ground, from Playford’s The Division Violin (4th edition, 1705), for violin alone: the tune and its first division, of fourteen. The file plays every note at full force; here at about mezzo-forte. Typeset by Allen Garvin from the facsimile at the Royal College of Music; Mutopia-2009/12/15-1730; public domain.',
    sha256: '000a8e3b934c5df618c2da830340e93889704326c3cb3b1f5b2f91b13f7526c4',
    // the end of the second variation, on G (each variation is eight bars of 3/2, 18 s here)
    end: 36,
    vel: 0.65,
  },
  viola: {
    instrument: 'viola',
    composer: 'Bach',
    title: 'Cello Suite No. 1, Menuet I',
    file: 'bach-bwv1007-menuet-viola.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=517',
    credit: 'Cello Suite No. 1 in G, BWV 1007, Menuet I, in the edition’s own transposition for viola (an octave up, as violists play the suites). Typeset by Andreas Scherer from the Schirmer edition (1916); Mutopia-2018/01/19-517; public domain.',
    sha256: 'cca8de104e409f9a5fc5566e01328ce99620b8d63738c831da000824ee74209c',
  },
  cello: {
    instrument: 'cello',
    composer: 'Bach',
    title: 'Cello Suite No. 1, Prélude',
    file: 'bach-bwv1007-prelude.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=517',
    credit: 'Cello Suite No. 1 in G, BWV 1007, Prélude. Typeset by Andreas Scherer from the Schirmer edition (1916); Mutopia-2018/01/19-517; public domain.',
    sha256: 'c55a2eae5e8d2e7a9570fe7ec8325c8825656893249878b946e6a2ead288a272',
    gain: 2,
  },
  bass: {
    instrument: 'bass',
    composer: 'Bach',
    title: 'Cello Suite No. 1, Menuet II',
    file: 'bach-bwv1007-menuet2.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=517',
    credit: 'Cello Suite No. 1 in G, BWV 1007, Menuet II, as bassists play the suites: read an octave down in solo tuning, which sounds a tone higher (here, a seventh below the cello, in A minor, from the open E). A little slower than the file. Typeset by Andreas Scherer from the Schirmer edition (1916); Mutopia-2018/01/19-517; public domain.',
    sha256: '9c752a6b0df99982f2e9002ba9c72b3558e95f8fb9f10f7a1255a159f802e152',
    gain: 5.5,
    shift: -10,
    rate: 0.9,
  },
  harp: {
    instrument: 'harp',
    composer: 'Bach',
    title: 'Cello Suite No. 1, Prélude (on the harp)',
    file: 'bach-bwv1007-prelude.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=517',
    credit: 'Cello Suite No. 1 in G, BWV 1007, Prélude, as harpists play it: an octave above the cello, every string left to ring (its broken chords are the harp’s own figure, and the pedals move for its accidentals as they come). Typeset by Andreas Scherer from the Schirmer edition (1916); Mutopia-2018/01/19-517; public domain.',
    sha256: 'c55a2eae5e8d2e7a9570fe7ec8325c8825656893249878b946e6a2ead288a272',
    gain: 7,
    shift: 12,
    vel: 0.8,
  },
  glockenspiel: {
    instrument: 'glockenspiel',
    composer: 'Bach',
    title: 'Partita in A minor, Bourrée anglaise (on the glockenspiel)',
    file: 'bach-bwv1013-bourree.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1528',
    credit: 'Partita in A minor for flute alone, BWV 1013, Bourrée anglaise, a twelfth above the flute (in E minor: the whole of it inside the glockenspiel’s two and a half octaves), its bars left to ring over each other. The file has no tempo (LilyPond’s default, ♩ = 60); it is played at ♩ = 78. Typeset by Jacob Shapiro from the manuscript (c. 1722–23, via IMSLP); Mutopia-2017/10/31-1528; public domain.',
    sha256: 'dd000c559a8b62a92306187d20353213362201651338a689626571bd62ec4725',
    gain: -3.5,
    shift: 19,
    rate: 1.3,
    vel: 0.8,
  },
  flute: {
    instrument: 'flute',
    composer: 'Bach',
    title: 'Partita in A minor, Bourrée anglaise',
    file: 'bach-bwv1013-bourree.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1528',
    credit: 'Partita in A minor for flute alone, BWV 1013, Bourrée anglaise. The file has no tempo (LilyPond’s default, ♩ = 60); it is played at ♩ = 96. Typeset by Jacob Shapiro from the manuscript (c. 1722–23, via IMSLP); Mutopia-2017/10/31-1528; public domain.',
    sha256: 'dd000c559a8b62a92306187d20353213362201651338a689626571bd62ec4725',
    gain: -3.5,
    rate: 1.6,
  },
  oboe: {
    instrument: 'oboe',
    composer: 'Bach',
    title: 'Brandenburg Concerto No. 1, Adagio (the oboe’s line)',
    file: 'bach-bwv1046-adagio-oboe.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1577',
    credit: 'Brandenburg Concerto No. 1 in F, BWV 1046, II. Adagio: the first oboe’s line alone, its solo that opens the movement and the long notes it holds under the violino piccolo’s answer. The file plays every note at full force (here at about mezzo-forte) at ♩ = 60 (here ♩ = 51). Typeset by Ben Stewart from the Bach-Gesellschaft edition (Rust, 1871, vol. 19); Mutopia-2008/10/29-1577; Creative Commons Attribution 3.0.',
    sha256: '4cf21a61e66770577cac40ad388a58f59d32dbe9be52e617ca60a8ba343b2a82',
    gain: -2,
    // to the end of the tenth bar, the oboe's three answering figures after its held A (each bar of 3/4
    // is 3 s in the file)
    end: 33,
    vel: 0.6,
    rate: 0.85,
  },
  clarinet: {
    instrument: 'clarinet',
    composer: 'Mozart',
    title: 'Clarinet Quintet, Larghetto (the clarinet’s line)',
    file: 'mozart-k581-ii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=337',
    credit: 'Clarinet Quintet in A, K. 581, II. Larghetto: the clarinet’s line alone, the melody that opens the movement over the muted strings, to the close of its thirteenth bar. The file plays every note at full force (here at about mezzo-forte); the clarinet in A sounds a minor third below its part, as the file has it. Typeset by Maurizio Tomasi from the Breitkopf & Härtel edition (1883); Mutopia-2008/06/09-337; public domain.',
    sha256: 'a696d72d9a1baa84a68a236ae996964de3f23ca83be223dfbc5164f91a008c1a',
    gain: 11.5,
    lines: [0],
    // to the end of bar 13, the phrase's close on B (each bar of 3/4 is 3.27 s in the file, ♩ = 55)
    end: 42.4,
    vel: 0.55,
  },
  bassoon: {
    instrument: 'bassoon',
    composer: 'Mozart',
    title: 'Bassoon Concerto, Andante ma adagio (the bassoon’s line)',
    file: 'mozart-k191-ii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=686',
    credit: 'Concerto for Bassoon in B♭, K. 191, II. Andante ma adagio: the solo bassoon’s line alone, from its entry after the strings’ introduction through its first two phrases, down to the low F and up to the held G. The file plays every note at full force (here at about mezzo-forte). Typeset by Liang Seng from the Breitkopf & Härtel edition (1880s); Mutopia-2006/02/25-686; public domain.',
    sha256: 'e542a8c274b8744970f093553ffe7b1da86caf80693c436c6a2f2745940da755',
    lines: [2],
    // to the end of bar 14, the second phrase's held G (each bar is 4 s in the file)
    end: 56,
    vel: 0.55,
  },
  horn: {
    instrument: 'horn',
    composer: 'Beethoven',
    title: 'Horn Sonata, Allegro moderato (the horn’s line)',
    file: 'beethoven-op17.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=919',
    credit: 'Sonata for Piano with Horn in F, Op. 17, I. Allegro moderato: the horn’s line alone, from its second call (after the piano has answered the first) through the theme that follows, down to the low C. The file gives the horn in F its sounding pitch, a fifth below its part, and plays every note at full force (here at about mezzo-forte, with the file’s own swells). Typeset by Jay Anderson from the Mollo edition (1801); Mutopia-2007/02/01-919; public domain.',
    sha256: '0afbde78131c6523cbbcec4f26cf79382edf35c3cf6f7cd904f1ae6888160538',
    gain: 3.5,
    lines: [0],
    // from bar 11, the call again (each bar of 4/4 is 2 s in the file), to the end of bar 29, the phrase's
    // close on the low C
    start: 20,
    end: 58,
    vel: 0.6,
  },
  trumpet: {
    instrument: 'trumpet',
    composer: 'Handel',
    title: 'La Réjouissance (the trumpet’s line)',
    // the ensemble's piece, its trumpet alone
    file: 'handel-hwv351-rejouissance.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1864',
    credit: 'La Réjouissance from the Music for the Royal Fireworks, HWV 351: the trumpet’s line alone, at concert pitch (the file gives the B♭ trumpet its written pitch), from its first note (the organ’s two bars of introduction left out). The ensemble’s piece of the same name plays it with the organ. Typeset by Cyprien Lecourt from IMSLP; Mutopia-2013/09/01-1864; public domain.',
    sha256: 'a5ff3d9ae71779e768fe4af829ede50239442a146130f9277d5d6691c770412e',
    gain: -6,
    lines: [0],
    shift: -2,
  },
  trombone: {
    instrument: 'trombone',
    composer: 'Bach',
    title: 'Air (the alto trombone’s line, on the tenor)',
    file: 'bach-bwv1068-air-trombones.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=461',
    credit: 'Air from the Orchestral Suite No. 3 in D, BWV 1068, in an arrangement for trombone quartet: its top line (the tune) alone, both strains, with the dynamics given to the ensemble’s piece (an editor’s: the score has none). Arranged and typeset by Ross Keenum; Mutopia-2008/10/28-461; public domain.',
    sha256: '310be87b30e693839e522432c58098b957b10516b84cf9fc47d513e9a106f051',
    gain: -6,
    lines: [0],
  },
  tuba: {
    instrument: 'tuba',
    composer: 'Bach',
    title: 'Air (the bass line, an octave down)',
    file: 'bach-bwv1068-air-trombones.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=461',
    credit: 'Air from the Orchestral Suite No. 3 in D, BWV 1068, in an arrangement for trombone quartet: its bass line alone (the walking bass in octaves, written for the bass trombone), an octave lower, where a tuba plays it: D♭1 to D3, with the dynamics given to the ensemble’s piece (an editor’s: the score has none). Arranged and typeset by Ross Keenum; Mutopia-2008/10/28-461; public domain.',
    sha256: '310be87b30e693839e522432c58098b957b10516b84cf9fc47d513e9a106f051',
    gain: 4.5,
    lines: [3],
    shift: -12,
  },
  timpani: {
    instrument: 'timpani',
    composer: 'Mozart',
    title: 'Requiem, Dies irae (the timpani’s line)',
    file: 'mozart-k626-dies-irae.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=364',
    credit: 'Requiem in D minor, K. 626, Sequentia, Dies irae: the timpani’s line alone, a pair of drums tuned to the tonic and the dominant (D3 and A2), from the first bar to the end of bar 27 (the strokes on every beat, the measured rolls of sixteenths). Typeset by Martin Norbäck from the Breitkopf & Härtel edition (1877); Mutopia-2014/03/24-364; public domain.',
    sha256: '988faf187f2a661bfbfe7d6ef5a53241b96c21394969f23c01d000dc9796a399',
    gain: 2.5,
    lines: [3],
    // (bars of 4/4 are 1.33 s in the file: to the end of bar 27, after the second roll on A)
    end: 36,
  },
  volute: {
    instrument: 'volute',
    composer: 'Haydn',
    title: 'Emperor Quartet, II: the hymn (on the volute)',
    file: 'haydn-op76-3-ii.mid',
    source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=385',
    credit: 'String Quartet in C, Op. 76 No. 3, II. Poco adagio, cantabile: the "Kaiserhymne" as Haydn sets it before the variations, its four parts on one volute (every note inside its compass, C2–C6), each key a string, a pipe and a bar at once. Nothing was ever written for an instrument that does not exist. Typeset by Maurizio Tomasi from the Kalmus edition; Mutopia-2015/10/16-385; public domain. The file came with almost no dynamics: the score’s (piano, the fz on the tune’s last line, pianissimo at the close) are written into it here, and the tune’s own rise and fall, which is an editor’s.',
    sha256: 'bed9a3ef39737f86dc2700167a8696dca3de85e2d62f4739daf99fcfe5b11852',
    gain: -3,
    // (the hymn's twenty bars: the viola and the cello rest from 97.5 s, where the violins' duet begins)
    end: 99,
  },
};

/**
 * An instrument's piece as it plays: the demo's lines (renumbered from 0), from its first note (or its
 * first after the demo's start), at its
 * tempo, transposed, played as hard as it says, stopping at its end (notes begun before it play out; a
 * pedal still down is lifted with the last of them).
 */
export function demoSong(song: MidiSong, d: Demo): MidiSong {
  const lineOf = (l: number | undefined) => (d.lines ? d.lines.indexOf(l ?? 0) : (l ?? 0));
  const rate = d.rate ?? 1;
  const shift = d.shift ?? 0;
  const vel = d.vel ?? 1;
  // (a hair early: a note on the stop itself belongs to what follows)
  const end = (d.end ?? Infinity) - 1e-6;
  const start = (d.start ?? -Infinity) - 1e-6;
  const mine = song.events.filter((e) => lineOf(e.line) >= 0);
  const t0 = mine.find((e) => e.kind === 'on' && e.t >= start)?.t ?? 0;
  const at = (t: number) => Math.max(0, t - t0) / rate;
  const events: FileEvent[] = [];
  /** notes begun (per pitch, how many) and pedals down (per controller) */
  const begun = new Map<number, number>();
  const down = new Map<number, number>();
  for (const e of mine) {
    const line = lineOf(e.line);
    if (e.kind === 'on') {
      if (e.t >= end || e.t < start) continue;
      const m = e.midi + shift;
      begun.set(m, (begun.get(m) ?? 0) + 1);
      events.push({ t: at(e.t), kind: 'on', midi: m, vel: Math.max(1, Math.min(127, Math.round(e.vel * vel))), line });
    } else if (e.kind === 'off') {
      const m = e.midi + shift;
      const n = begun.get(m) ?? 0;
      if (!n) continue;
      begun.set(m, n - 1);
      events.push({ t: at(e.t), kind: 'off', midi: m, line });
    } else if (e.kind === 'pedal') {
      if (e.t >= end) continue;
      down.set(e.cc, e.value);
      events.push({ t: at(e.t), kind: 'pedal', cc: e.cc, value: e.value, line });
    } else if (e.kind === 'cc') {
      // the file's volume, expression and mod wheel, as written
      if (e.t >= end) continue;
      events.push({ t: at(e.t), kind: 'cc', cc: e.cc, value: e.value, line });
    }
  }
  const last = events.length ? events[events.length - 1].t : 0;
  for (const [cc, v] of down) if (v > 0) events.push({ t: last, kind: 'pedal', cc: cc as 64 | 66 | 67, value: 0, line: 0 });
  const lines = d.lines ? d.lines.map((i) => song.lines[i]).filter(Boolean) : song.lines;
  // (the bar lines from the first note on, for phrasing: expression.ts)
  const bars = song.bars?.map(at).filter((b, i, all) => b <= last + 1e-9 && (b > 0 || all[i + 1] === undefined || all[i + 1] > 0));
  // (the written grid kept, for the score: this song's time is the file's from its first note, at its rate)
  const score = song.score ? { ...song.score, from: song.score.from + song.score.rate * t0, rate: song.score.rate * rate, shift: (song.score.shift ?? 0) + shift } : undefined;
  return { events, duration: last, lines, bars, ...(song.quarter ? { quarter: song.quarter / rate } : {}), ...(score ? { score } : {}) };
}
