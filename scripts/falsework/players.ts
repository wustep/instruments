// "Falsework"'s nineteen players: the score's names for them, their lines, channels and seats, and what each
// may be asked for. Shared by the score (score.ts), the writing of the file (write.ts), the measuring of the
// instruments (speak.ts) and the check (check.ts).
import type { Voice } from '../../apps/web/src/orchestra/assign.ts';

export const TR = {
  fl: { name: 'Flute', voice: 'flute', prog: 73 },
  ob: { name: 'Oboe', voice: 'oboe', prog: 68 },
  cl: { name: 'Clarinet', voice: 'clarinet', prog: 71 },
  bn: { name: 'Bassoon', voice: 'bassoon', prog: 70 },
  h1: { name: 'Horn I', voice: 'horn', prog: 60 },
  h2: { name: 'Horn II', voice: 'horn', prog: 60 },
  t1: { name: 'Trumpet I', voice: 'trumpet', prog: 56 },
  t2: { name: 'Trumpet II', voice: 'trumpet', prog: 56 },
  tb: { name: 'Trombone', voice: 'trombone', prog: 57 },
  tu: { name: 'Tuba', voice: 'tuba', prog: 58 },
  ti: { name: 'Timpani', voice: 'timpani', prog: 47 },
  gl: { name: 'Glockenspiel', voice: 'glockenspiel', prog: 9 },
  hp: { name: 'Harp', voice: 'harp', prog: 46 },
  v1: { name: 'Violin I', voice: 'violin', prog: 40 },
  v2: { name: 'Violin II', voice: 'violin', prog: 40 },
  va: { name: 'Viola', voice: 'viola', prog: 41 },
  vc: { name: 'Cello', voice: 'cello', prog: 42 },
  cb: { name: 'Double Bass', voice: 'bass', prog: 43 },
  // (no General MIDI program is a volute: it is known by its name, and is a harp to anything else that reads the file)
  vo: { name: 'Volute', voice: 'volute', prog: 46 },
} as const satisfies Record<string, { name: string; voice: Voice; prog: number }>;
export type Tr = keyof typeof TR;
/** the score's order, which is the file's lines' and the seats' */
export const ORDER = Object.keys(TR) as Tr[];
export const LINEUP: Voice[] = ORDER.map((t) => TR[t].voice);

/** [port, channel]: fifteen channels hold fifteen programs, so a second player shares the first's channel
 *  number on a second port (a program is the channel's), and the volute the harp's */
export const CHANNEL: Record<Tr, [number, number]> = {
  fl: [0, 0], ob: [0, 1], cl: [0, 2], bn: [0, 3], h1: [0, 4], h2: [1, 4], t1: [0, 5], t2: [1, 5], tb: [0, 6], tu: [0, 7],
  ti: [0, 8], gl: [0, 10], hp: [0, 11], v1: [0, 12], v2: [1, 12], va: [0, 13], vc: [0, 14], cb: [0, 15], vo: [1, 11],
};

export const STRUCK = new Set<Tr>(['ti', 'gl', 'hp']);
export const WIND = new Set<Tr>(['fl', 'ob', 'cl', 'bn', 'h1', 'h2', 't1', 't2', 'tb', 'tu']);
export const BOWED = new Set<Tr>(['v1', 'v2', 'va', 'vc', 'cb']);

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
export const nm = (m: number): string => `${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
