// "Falsework" played: the score's notes (score.ts) given to nineteen players, and the file written.
//   npx tsx scripts/falsework/write.ts [out.mid]        (default apps/web/public/pieces/opus-falsework.mid)
// The same score is the same file, byte for byte. What a player does here:
//  * loudness: the score says how loud each note is (dB at the bus); the velocity is the one that this
//    instrument reaches it at on this note (speak.json, measured), and what moves inside a note, a hairpin or
//    a line's arch over a long one, is expression (CC11), going on through a slur and set again in a rest;
//  * time: one tempo map for everyone; each player leads the beat by about what its instrument takes to speak
//    (steady within a line, so the line reads straight on the page), a slurred note less; a few milliseconds
//    of a hand's own;
//  * joins: slurred notes overlap by 22 ms (a bow or a breath carried over), others end as the next begins,
//    and a phrase's last note lets go in time for the breath before the next.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { VOICE_INFO } from '../../apps/web/src/orchestra/assign.ts';
import { Clock, rng, type Note } from './lib.ts';
import { BOWED, CHANNEL, nm, ORDER, STRUCK, TR, WIND, type Tr } from './players.ts';
import { SYMPHONY } from './score.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.argv[2] ?? 'apps/web/public/pieces/opus-falsework.mid';
const PPQ = 480;
/** expression at rest: 4 dB under all of it, so a swell has somewhere to go */
const REST = 100;
const REST_DB = 40 * Math.log10(REST / 127);
/** what is struck rings on under its next stroke: a passage of it is louder than its notes */
const OVER: Partial<Record<Tr, number>> = { ti: 5, gl: 1.5, hp: 3.5 };
/** what a slow speaker leads by, over the half of its rise (s) */
const SLOW: Partial<Record<Tr, number>> = { v1: 0.024, v2: 0.024, va: 0.026, vc: 0.02, cb: 0.026, h1: 0.012, h2: 0.014, tb: 0.014, tu: 0.036, bn: 0.012, fl: 0.006 };
const cc = (dB: number) => Math.max(1, Math.min(127, Math.round(REST * 10 ** (dB / 40))));

// ------------------------------------------------------------------ what each instrument gives
type Table = { lo: number; db: number[][][]; ms: number[][][] };
const SPEAK = JSON.parse(readFileSync(`${HERE}speak.json`, 'utf8')) as { vels: number[]; lens: number[]; table: Record<string, Table> };
/** softer than this an instrument does not speak surely (its last decibels are expression's), and louder is only noise */
const VMIN: Record<Tr, number> = { fl: 42, ob: 42, cl: 40, bn: 40, h1: 34, h2: 34, t1: 34, t2: 34, tb: 40, tu: 48, ti: 12, gl: 22, hp: 26, v1: 28, v2: 28, va: 28, vc: 28, cb: 28, vo: 30 };
const VMAX: Record<Tr, number> = { fl: 116, ob: 112, cl: 116, bn: 116, h1: 120, h2: 120, t1: 118, t2: 118, tb: 118, tu: 118, ti: 122, gl: 118, hp: 124, v1: 116, v2: 116, va: 116, vc: 116, cb: 114, vo: 118 };
/** dB at each measured velocity: mostly this note's, a little its neighbours' (an instrument is not ironed flat) */
function curve(tr: Tr, p: number, len: number, join: boolean): number[] {
  const t = SPEAK.table[TR[tr].voice];
  const i = Math.max(0, Math.min(t.db[0].length - 1, p - t.lo));
  const row = (l: number, vi: number) => {
    let near = 0;
    let n = 0;
    for (let j = Math.max(0, i - 3); j <= Math.min(t.db[l].length - 1, i + 3); j++) ((near += t.db[l][j][vi]), n++);
    return 0.72 * t.db[l][i][vi] + 0.28 * (near / n);
  };
  // (a note joined to the last has no silence to come out of: it is as a longer one)
  const L = STRUCK.has(tr) ? 1.5 : join ? Math.max(0.5, len) : len;
  const w: [number, number][] = L >= 1.2 ? [[2, 1]] : L >= 0.5 ? [[1, 1 - (L - 0.5) / 0.7], [2, (L - 0.5) / 0.7]] : L > 0.18 ? [[0, (0.5 - L) / 0.64], [1, 1 - (0.5 - L) / 0.64]] : [[0, 0.5], [1, 0.5]];
  return SPEAK.vels.map((_, vi) => w.reduce((s, [l, x]) => s + x * row(l, vi), 0));
}
/** the velocity at which this note is so loud, and how loud it is there */
function velFor(tr: Tr, p: number, len: number, join: boolean, dB: number): { vel: number; got: number } {
  const c = curve(tr, p, len, join);
  // (made to rise: a dip in one measured velocity is the bow's grain, not a rule)
  for (let i = 1; i < c.length; i++) c[i] = Math.max(c[i], c[i - 1] + 0.4);
  const V = SPEAK.vels;
  const at = (v: number) => {
    let i = 0;
    while (i < V.length - 2 && v > V[i + 1]) i++;
    return c[i] + ((v - V[i]) / (V[i + 1] - V[i])) * (c[i + 1] - c[i]);
  };
  let best = VMIN[tr];
  for (let v = VMIN[tr]; v <= VMAX[tr]; v++) {
    // the clarinet's middle notes carry a trace of the octave under them about here
    if (tr === 'cl' && p >= 70 && p <= 79 && v > 48 && v < 64) continue;
    if (Math.abs(at(v) - dB) < Math.abs(at(best) - dB)) best = v;
  }
  return { vel: best, got: at(best) };
}
/** what a line leads by: about half of what the instrument takes to speak at a middling strength */
function leadOf(tr: Tr, p: number): number {
  if (STRUCK.has(tr) || tr === 'vo') return tr === 'vo' ? 0.012 : 0;
  const t = SPEAK.table[TR[tr].voice];
  const all = t.ms[1].map((n) => n[3]).sort((a, b) => a - b);
  const med = all[all.length >> 1];
  const own = t.ms[1][Math.max(0, Math.min(t.ms[1].length - 1, p - t.lo))][3];
  return Math.min(0.1, (0.55 * (0.7 * med + 0.3 * Math.min(own, 1.5 * med))) / 1000 + (SLOW[tr] ?? 0));
}

// ------------------------------------------------------------------ the players
const beats = SYMPHONY[SYMPHONY.length - 1].end;
/** a breath in the tempo no one marks: under a hundredth, never the same bar twice */
const sway = (b: number) => 1 + 0.004 * Math.sin(b / 3.1 + 1) + 0.004 * Math.sin(b / 7.7);
const clock = new Clock(SYMPHONY.flatMap((m) => m.tempi), beats, sway);

/** never more than a share of the beat, so that a line still reads straight on the page (the sheet music reads
 *  a line to semiquavers after its own lead, half a semiquaver of it at most) */
const leadAt = (tr: Tr, n: Note) => {
  const beat = (clock.secOf(n.beat + 0.5) - clock.secOf(n.beat)) * 2;
  return Math.min(leadOf(tr, n.p), 0.12 * beat);
};
/** A bow holds so many seconds: at a soft dynamic longer. */
const bowOf = (dB: number, scherzo: boolean) => (scherzo ? 0.85 : Math.max(1.7, Math.min(3.6, 1.7 + (-34 - dB) * 0.13)));
/** The strings' bowing: what is written under one slur is one stroke; and where a line only goes on (no
 *  accent, no rest, another pitch) the stroke goes on too, as far as a bow lasts, changing at a bar line for
 *  choice. A bow changed on every crotchet of a sustained line is heard as a row of holes. */
function bowed(notes: Note[]): Set<Note> {
  const on = new Set<Note>();
  let began = -9;
  for (const [i, n] of notes.entries()) {
    const p = notes[i - 1];
    const t = clock.secOf(n.beat);
    const goes = p && !n.join && !p.last && p.hold === 1 && n.hold === 1 && p.p !== n.p && !n.accent && !n.exact && Math.abs(n.beat - p.beat - p.len) < 1e-6;
    const lasts = bowOf(n.level(n.beat), SYMPHONY[1].start <= n.beat && n.beat < SYMPHONY[1].end);
    const end = clock.secOf(n.beat + n.len);
    const m = SYMPHONY.find((x) => n.beat < x.end)!;
    const bar = Math.abs(((n.beat - m.start) / m.num) % 1) < 1e-6;
    if (goes && end - began <= lasts * (bar ? 0.72 : 1.1)) on.add(n);
    else if (!n.join) began = t;
  }
  return on;
}

export interface Played {
  tr: Tr;
  p: number;
  /** when it is meant to be heard, and the file's on and off, seconds */
  t: number;
  on: number;
  off: number;
  vel: number;
  join: boolean;
  lead: boolean;
  /** how loud it was meant to be (dB at the bus) */
  dB: number;
  beat: number;
  len: number;
}
const played: Played[] = [];
const bends: Record<string, [number, number][]> = {};
const faults: string[] = [];

for (const [k, tr] of ORDER.entries()) {
  const info = VOICE_INFO[TR[tr].voice];
  const { g } = rng(9000 + 77 * k);
  const notes = SYMPHONY.flatMap((m) => m.notes.filter((n) => n.tr === tr)).sort((a, b) => a.beat - b.beat || a.p - b.p);
  /** notes that begin together */
  const groups: Note[][] = [];
  for (const n of notes) {
    if (n.p < info.lo || n.p > info.hi) faults.push(`${tr} beat ${n.beat}: ${nm(n.p)} is outside the ${TR[tr].voice}`);
    const last = groups[groups.length - 1];
    if (last && Math.abs(last[0].beat - n.beat) < 1e-6) last.push(n);
    else groups.push([n]);
  }
  const mono = WIND.has(tr);
  const under = BOWED.has(tr) ? bowed(groups.map((x) => x[0])) : new Set<Note>();
  const joins = (n: Note) => n.join || under.has(n);
  let drift = 0;
  const ccs: [number, number][] = [];
  let prevEnd = -1;
  for (const [i, gr] of groups.entries()) {
    const n0 = gr[0];
    const next = groups[i + 1]?.[0];
    if (mono && gr.length > 1) faults.push(`${tr} beat ${n0.beat}: two notes at once (${gr.map((n) => nm(n.p)).join(' ')})`);
    if (next && !STRUCK.has(tr) && tr !== 'vo' && next.beat < n0.beat + n0.len - 1e-6) faults.push(`${tr} beat ${n0.beat}: ${nm(n0.p)} is still held when ${nm(next.p)} begins at ${next.beat}`);
    const t = clock.secOf(n0.beat);
    const written = clock.secOf(n0.beat + n0.len) - t;
    drift = 0.86 * drift + g() * 0.0016;
    const own = n0.exact ? 0 : Math.max(-0.008, Math.min(0.008, g() * 0.0024 + drift));
    const lead = leadAt(tr, n0);
    const early = joins(n0) ? Math.max(0.004, lead - 0.03) : lead;
    const on = Math.max(0, t - early + own);

    // when it ends
    let off = t + written * n0.hold - 0.5 * early;
    if (next) {
      const nt = clock.secOf(next.beat);
      const nlead = leadAt(tr, next);
      const non = nt - (joins(next) ? Math.max(0.004, nlead - 0.03) : nlead);
      const touches = Math.abs(next.beat - (n0.beat + n0.len)) < 1e-6;
      if (!STRUCK.has(tr) && touches && n0.hold === 1) {
        if (joins(next)) off = non + 0.022;
        // the phrase's last note, and another phrase at once: a breath, or the bow's
        else if (n0.last) off = non - Math.min(BOWED.has(tr) ? 0.07 : 0.11, 0.2 * written);
        // the same phrase, a new stroke or tongue: up to the next
        else off = non - (next.p === n0.p ? 0.03 : 0.003);
      } else if (!STRUCK.has(tr) && tr !== 'vo') off = Math.min(off, non - 0.03);
      if (next && gr.some((n) => n.p === next.p)) off = Math.min(off, non - 0.03);
    }
    off = Math.max(on + 0.05, off);

    // how loud: the velocity takes the note's own level, expression what moves in it
    const many = gr.length > 1 ? -7 * Math.log10(gr.length) : 0;
    const swell = (u: number) => (n0.shape === '<' ? -4 + 7 * u : n0.shape === '>' ? -7.5 * Math.max(0, (u - 0.25) / 0.75) ** 1.2 : n0.shape === 'o' ? -4 + 6 * Math.sin(Math.PI * u) : 0);
    // (a held note is never quite still)
    const life = (u: number) => (written > 1.1 && !n0.shape ? 1.1 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 0.5 : 0);
    const L = (sec: number) => {
      const u = Math.max(0, Math.min(1, (sec - t) / Math.max(0.05, written)));
      return n0.level(clock.beatOf(sec)) + swell(u) + life(u);
    };
    let mean = 0;
    for (let q = 0; q < 8; q++) mean += L(t + ((q + 0.5) / 8) * written * (STRUCK.has(tr) ? 0.05 : 1)) / 8;
    const want = mean + n0.accent + many + g() * (n0.exact ? 0.2 : 0.45);
    let first = 0;
    for (const [j, n] of gr.entries()) {
      const over = STRUCK.has(tr) ? (OVER[tr] ?? 0) : REST_DB;
      const { vel, got } = velFor(tr, n.p, written * n0.hold, joins(n0), want - over);
      if (!j) first = got + over;
      const roll = n.roll ? n.rank * n.roll : tr === 'hp' && gr.length > 1 ? n.rank * 0.006 : 0;
      played.push({ tr, p: n.p, t: t + roll, on: on + roll, off: Math.max(off, on + roll + 0.05), vel, join: joins(n0), lead: n0.lead, dB: want, beat: n0.beat, len: n0.len });
    }
    if (!STRUCK.has(tr)) {
      // what the velocity cannot reach is expression's too, as far as it goes
      const left = Math.max(-9, Math.min(3, want - first));
      const from = i && on - prevEnd < 0.02 ? on : on - 0.03;
      for (let s = from; s < off; s += 0.025) ccs.push([Math.max(0, s), left + Math.max(-12, Math.min(4, L(Math.max(t, s)) - mean))]);
    }
    prevEnd = off;
  }
  bends[tr] = ccs;
}
if (faults.length) {
  console.log(faults.join('\n'));
  if (!process.argv.includes('--anyway')) process.exit(1);
}

// ------------------------------------------------------------------ the file
type Ev = { tick: number; order: number; data: number[] };
const vlq = (n: number): number[] => {
  const out = [n & 0x7f];
  for (let v = n >> 7; v > 0; v >>= 7) out.unshift((v & 0x7f) | 0x80);
  return out;
};
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const meta = (type: number, data: number[]) => [0xff, type, ...vlq(data.length), ...data];
const chunk = (id: string, body: number[]) => [...ascii(id), ...u32(body.length), ...body];
const track = (evs: Ev[], end: number) => {
  evs.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const body: number[] = [];
  let at = 0;
  for (const e of evs) {
    body.push(...vlq(e.tick - at));
    for (const d of e.data) body.push(d);
    at = e.tick;
  }
  body.push(...vlq(Math.max(0, end - at)), 0xff, 0x2f, 0);
  return chunk('MTrk', body);
};
const tick = (sec: number) => Math.max(0, Math.round(clock.beatOf(sec) * PPQ));
const END = beats * PPQ;

const conductor: Ev[] = [
  { tick: 0, order: 0, data: meta(0x03, ascii('Falsework, a symphony in four movements')) },
  { tick: 0, order: 0, data: meta(0x02, ascii('Claude Opus 5.6 (Anthropic), 2026. CC0 1.0: no rights reserved')) },
];
for (const m of SYMPHONY) {
  conductor.push({ tick: m.start * PPQ, order: 1, data: meta(0x58, [m.num, 2, 24, 8]) });
  conductor.push({ tick: m.start * PPQ, order: 4, data: meta(0x06, ascii(m.name)) });
  for (const [b, f, minor] of m.keys) conductor.push({ tick: b * PPQ, order: 2, data: meta(0x59, [f & 255, minor ? 1 : 0]) });
}
let us = -1;
for (const [i, v] of clock.us.entries()) {
  if (v === us) continue;
  us = v;
  conductor.push({ tick: i * Clock.STEP * PPQ, order: 3, data: meta(0x51, [(v >> 16) & 255, (v >> 8) & 255, v & 255]) });
}
const tracks = [track(conductor, END)];
for (const tr of ORDER) {
  const [port, ch] = CHANNEL[tr];
  const evs: Ev[] = [
    { tick: 0, order: 0, data: meta(0x03, ascii(TR[tr].name)) },
    { tick: 0, order: 0, data: meta(0x21, [port]) },
    { tick: 0, order: 1, data: [0xc0 | ch, TR[tr].prog] },
    { tick: 0, order: 1, data: [0xb0 | ch, 7, 127] },
  ];
  if (!STRUCK.has(tr)) evs.push({ tick: 0, order: 1, data: [0xb0 | ch, 11, REST] });
  let v = REST;
  let at = -1;
  for (const [t, d] of bends[tr].sort((a, b) => a[0] - b[0])) {
    const nv = cc(d);
    const k = tick(t);
    if (nv === v || k === at) continue;
    v = nv;
    at = k;
    evs.push({ tick: k, order: 2, data: [0xb0 | ch, 11, v] });
  }
  for (const n of played) {
    if (n.tr !== tr) continue;
    const a = tick(n.on);
    evs.push({ tick: a, order: 3, data: [0x90 | ch, n.p, n.vel] });
    evs.push({ tick: Math.max(a + 1, tick(n.off)), order: 2, data: [0x80 | ch, n.p, 64] });
  }
  tracks.push(track(evs, END));
}
const bytes = Uint8Array.from([...chunk('MThd', [0, 1, 0, tracks.length, (PPQ >> 8) & 255, PPQ & 255]), ...tracks.flat()]);
writeFileSync(OUT, bytes);

// what was meant, for the check
mkdirSync('.cache/falsework', { recursive: true });
const sections = SYMPHONY.flatMap((m, i) => m.sections.map(([b, name]) => ({ name: `${['I', 'II', 'III', 'IV'][i]} ${name}`, t: +clock.secOf(b).toFixed(3) })));
writeFileSync('.cache/falsework/meant.json', JSON.stringify({ end: clock.secOf(beats), sections, starts: SYMPHONY.map((m) => ({ name: m.name, t: clock.secOf(m.start), beat: m.start, num: m.num })), notes: played.map((n) => ({ ...n, t: +n.t.toFixed(4), on: +n.on.toFixed(4), off: +n.off.toFixed(4), dB: +n.dB.toFixed(1) })) }));
const mmss = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
console.log(`${OUT}: ${bytes.length} bytes, ${played.length} notes, ${mmss(clock.secOf(beats))}`);
for (const m of SYMPHONY) console.log(`  ${m.name.padEnd(26)} from ${mmss(clock.secOf(m.start))}, ${mmss(clock.secOf(m.end) - clock.secOf(m.start))}, ${m.bars} bars`);
if (process.argv.includes('--levels'))
  for (const tr of ORDER) {
    const vs = played.filter((n) => n.tr === tr).map((n) => n.vel).sort((a, b) => a - b);
    const ps = played.filter((n) => n.tr === tr).map((n) => n.p);
    const top = played.filter((n) => n.tr === tr && n.vel >= VMAX[tr] - 1).length;
    const low = played.filter((n) => n.tr === tr && n.vel <= VMIN[tr]).length;
    console.log(`  ${TR[tr].name.padEnd(13)} ${String(vs.length).padStart(4)} notes ${nm(Math.min(...ps)).padEnd(4)}–${nm(Math.max(...ps)).padEnd(4)} velocity ${vs[0]}/${vs[vs.length >> 2]}/${vs[vs.length >> 1]}/${vs[(vs.length * 3) >> 2]}/${vs[vs.length - 1]}, at its top ${top}, at its floor ${low}`);
  }
