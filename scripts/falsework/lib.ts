// What the score of "Falsework" is written with: a line of notes as text, loudness as a curve over bars, and
// time as a tempo map. The music is in score.ts; what the players make of it is in write.ts.
import { nm, STRUCK, type Tr } from './players.ts';

// ------------------------------------------------------------------ notes
const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "Eb5" → 75 */
export function midiOf(s: string): number {
  const m = /^([A-G])(#|b)?(\d)$/.exec(s);
  if (!m) throw new Error(`not a note: ${s}`);
  return STEP[m[1]] + 12 * (Number(m[3]) + 1) + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const LEN: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, t: 0.125 };
/** "h.", "w+q", "e3" (one of a triplet's three) → quarter notes */
export function beatsOf(s: string): number {
  return s.split('+').reduce((sum, p) => {
    const m = /^([whqest])(\.{0,2})(3?)$/.exec(p);
    if (!m) throw new Error(`not a length: ${s}`);
    return sum + LEN[m[1]] * (m[2].length === 2 ? 1.75 : m[2].length ? 1.5 : 1) * (m[3] ? 2 / 3 : 1);
  }, 0);
}

export interface Note {
  tr: Tr;
  /** where it begins and how long it is written, quarter notes from the symphony's start */
  beat: number;
  len: number;
  /** the share of it that sounds */
  hold: number;
  p: number;
  /** its loudness at a beat (dB, K-weighted, at the bus), and what its own accent adds */
  level: (beat: number) => number;
  accent: number;
  /** slurred from the note before */
  join: boolean;
  /** a chord's note: how many are under it (a harp's or a volute's is rolled from the bottom) */
  rank: number;
  roll: number;
  /** struck or attacked with everyone, on the instant */
  exact: boolean;
  /** a hairpin inside the note */
  shape: '' | '<' | '>' | 'o';
  /** the last of its phrase: let go softly */
  last: boolean;
  /** this is the tune: a check on its place in the whole (check.ts) */
  lead: boolean;
}

/** how loud one leading voice is at each mark (dB, K-weighted, at the bus) */
export const MARK = { pppp: -56, ppp: -52, pp: -48.5, p: -45, mp: -42, mf: -39, f: -36, ff: -33, fff: -30.5 };
export type Mark = keyof typeof MARK;
/** where a voice stands under the leading one */
export const ROLE = { lead: 0, with: -1.5, second: -3, inner: -6.5, bed: -9, bass: -3.5, touch: -4 };
export type Role = keyof typeof ROLE;

export interface Opts {
  /** dB over what the role and the mark say */
  lv?: number;
  /** semitones */
  tp?: number;
  /** the phrase's own arch, dB (peak to ends) */
  arch?: number;
  exact?: boolean;
  /** how long a staccato note sounds, of its written length */
  short?: number;
  /** a chord rolled from the bottom, seconds a note */
  roll?: number;
}

type At = number | [number, number];

/** One movement: bars numbered from 1, its own meter; everything it says is put on the symphony's clock. */
export class Movement {
  readonly notes: Note[] = [];
  readonly tempi: [number, number][] = [];
  readonly keys: [number, number, boolean][] = [];
  readonly sections: [number, string][] = [];
  private curve: [number, number][] = [];
  constructor(
    readonly name: string,
    readonly start: number,
    readonly num: number,
    readonly bars: number,
  ) {}
  /** the beat a bar (and a beat in it, from 1) begins on */
  at(a: At): number {
    const [bar, b] = typeof a === 'number' ? [a, 1] : a;
    return this.start + (bar - 1) * this.num + (b - 1);
  }
  get end(): number {
    return this.start + this.bars * this.num;
  }
  /** quarters a minute: straight between the points; a point given twice is a jump */
  tempo(...pts: [At, number][]): void {
    for (const [a, v] of pts) this.tempi.push([this.at(a), v]);
  }
  key(bar: number, fifths: number, minor = false): void {
    this.keys.push([this.at(bar), fifths, minor]);
  }
  /** the movement's dynamics: a mark at each place, a hairpin between; "!" before a mark: suddenly there */
  dyn(...pts: [At, string][]): void {
    for (const [a, s] of pts) {
      const beat = this.at(a);
      const m = MARK[s.replace('!', '') as Mark];
      if (m === undefined) throw new Error(`no such mark: ${s}`);
      if (s.startsWith('!') && this.curve.length) this.curve.push([beat - 0.02, this.curve[this.curve.length - 1][1]]);
      this.curve.push([beat, m]);
    }
  }
  loud(beat: number): number {
    const c = this.curve;
    if (beat <= c[0][0]) return c[0][1];
    for (let i = 0; i < c.length - 1; i++) if (beat < c[i + 1][0]) return c[i][1] + ((beat - c[i][0]) / (c[i + 1][0] - c[i][0] || 1)) * (c[i + 1][1] - c[i][1]);
    return c[c.length - 1][1];
  }
  section(bar: number, name: string): void {
    this.sections.push([this.at(bar), name]);
  }

  /**
   * A line for one player or several in unison ("h1 h2"): tokens with a note, its length and its marks,
   * "G#4q.~"; "[E3 G3]h" a chord; "rq" a rest; "|" a bar line, checked; "/" the end of a phrase.
   *   ~ slurred to the next    ' short    , a little short    > leaned on    ^ struck    _ held back
   *   < grows   \ fades   o swells   (inside the note)
   */
  p(who: string, a: At, src: string, role: Role = 'lead', o: Opts = {}): void {
    for (const tr of who.split(' ') as Tr[]) {
      type T = { beat: number; len: number; ps: number[]; marks: string; slur: boolean };
      const phrases: T[][] = [[]];
      let beat = this.at(a);
      for (const tok of src.trim().split(/\s+(?![^[]*\])/)) {
        if (tok === '|') {
          const off = (beat - this.start) / this.num;
          if (Math.abs(off - Math.round(off)) > 1e-6) throw new Error(`${this.name} ${tr}: a bar line at bar ${(off + 1).toFixed(3)} in "${src.slice(0, 60)}"`);
          continue;
        }
        if (tok === '/') {
          phrases.push([]);
          continue;
        }
        const m = /^(r|[A-G][#b]?\d|\[[^\]]+\])([whqest+.3]+)([~',>^_<\\o]*)$/.exec(tok);
        if (!m) throw new Error(`${this.name} ${tr}: not a token: ${tok} in "${src.slice(0, 60)}"`);
        const len = beatsOf(m[2]);
        if (m[1] === 'r') phrases.push([]);
        else {
          const ps = (m[1][0] === '[' ? m[1].slice(1, -1).split(/\s+/) : [m[1]]).map((s) => midiOf(s) + (o.tp ?? 0));
          phrases[phrases.length - 1].push({ beat, len, ps, marks: m[3], slur: m[3].includes('~') });
        }
        beat += len;
      }
      const lead = role === 'lead';
      const arch = o.arch ?? (STRUCK.has(tr) ? 0.6 : lead ? 2.2 : 1.2);
      for (const ph of phrases) {
        if (!ph.length) continue;
        const from = ph[0].beat;
        const to = ph[ph.length - 1].beat + ph[ph.length - 1].len;
        const mean = ph.reduce((s, t) => s + t.ps[0], 0) / ph.length;
        const base = ROLE[role] + (o.lv ?? 0);
        ph.forEach((t, i) => {
          const prev = ph[i - 1];
          const k = t.marks;
          const inBar = (t.beat - this.start) % this.num;
          const metric = Math.abs(inBar) < 1e-6 ? 0.7 : Math.abs(inBar - Math.round(inBar)) > 1e-6 ? -0.6 : this.num === 4 && Math.abs(inBar - 2) < 1e-6 ? 0.2 : -0.2;
          const contour = lead ? Math.max(-1.5, Math.min(1.5, 0.14 * (t.ps[t.ps.length - 1] - mean))) : 0;
          const own = metric + contour;
          const level = (b: number) => {
            const u = to > from ? Math.max(0, Math.min(1, (b - from) / (to - from))) : 0.5;
            return this.loud(b) + base + own + (ph.length > 1 || t.len > 3 ? arch * (Math.sin(Math.PI * u ** 0.85) - 0.62) : 0);
          };
          t.ps
            .slice()
            .sort((x, y) => x - y)
            .forEach((p, rank) =>
              this.notes.push({
                tr,
                beat: t.beat,
                len: t.len,
                hold: k.includes("'") ? (o.short ?? 0.45) : k.includes(',') ? 0.75 : 1,
                p,
                level,
                accent: (k.includes('^') ? 4.5 : 0) + (k.includes('>') ? 2.5 : 0) - (k.includes('_') ? 3 : 0),
                join: !!prev?.slur && prev.ps.length === 1 && t.ps.length === 1 && prev.ps[0] !== p,
                rank,
                roll: o.roll ?? 0,
                exact: !!o.exact,
                shape: k.includes('<') ? '<' : k.includes('\\') ? '>' : k.includes('o') ? 'o' : '',
                last: i === ph.length - 1,
                lead,
              }),
            );
        });
      }
    }
  }

  /** a drum roll: single strokes at a thirty-second each, from a bar and beat for so many quarters */
  roll(a: At, beats: number, note: string, lv = 0): void {
    const from = this.at(a);
    const n = Math.round(beats / 0.125);
    for (let i = 0; i < n; i++) {
      const beat = from + i * 0.125;
      this.notes.push({ tr: 'ti', beat, len: 0.125, hold: 1, p: midiOf(note), level: (b) => this.loud(b) + ROLE.touch - 5 + lv, accent: i === 0 ? 1.5 : i % 2 ? -0.8 : 0, join: false, rank: 0, roll: 0, exact: false, shape: '', last: false, lead: false });
    }
  }
}

// ------------------------------------------------------------------ chance, the same every time
export function rng(seed: number): { u: () => number; g: () => number } {
  let a = seed >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { u, g: () => Math.max(-2.2, Math.min(2.2, Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u()))) };
}

// ------------------------------------------------------------------ time
/** The tempo map: quarters a minute at each point, straight between, set at every eighth note in whole
 *  microseconds (what the file says), so a time here is the file's to the microsecond. */
export class Clock {
  static STEP = 0.5;
  readonly us: number[] = [];
  private sec: number[] = [0];
  constructor(points: [number, number][], beats: number, sway: (beat: number) => number = () => 1) {
    // (stable: two points on one beat are a jump, in the order given)
    const pts = points.map((p, i) => [p[0], p[1], i] as const).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    const at = (beat: number) => {
      if (beat <= pts[0][0]) return pts[0][1];
      for (let i = 0; i < pts.length - 1; i++) if (beat >= pts[i][0] && beat < pts[i + 1][0]) return pts[i][1] + ((beat - pts[i][0]) / (pts[i + 1][0] - pts[i][0])) * (pts[i + 1][1] - pts[i][1]);
      return pts[pts.length - 1][1];
    };
    for (let i = 0; i < Math.ceil(beats / Clock.STEP); i++) {
      const mid = (i + 0.5) * Clock.STEP;
      this.us.push(Math.round(60e6 / (at(mid) * sway(mid))));
      this.sec.push(this.sec[i] + (Clock.STEP * this.us[i]) / 1e6);
    }
  }
  secOf(beat: number): number {
    const i = Math.max(0, Math.min(this.us.length - 1, Math.floor(beat / Clock.STEP)));
    return this.sec[i] + ((beat - i * Clock.STEP) * this.us[i]) / 1e6;
  }
  beatOf(s: number): number {
    let a = 0;
    let b = this.us.length - 1;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (this.sec[m] <= s) a = m;
      else b = m - 1;
    }
    return a * Clock.STEP + ((s - this.sec[a]) * 1e6) / this.us[a];
  }
}

export { nm };
