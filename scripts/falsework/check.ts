// "Falsework" listened to by numbers, each part as the page plays it: the app's own reading of the file, every
// line on its seat of the nineteen, notes told ahead (foresee), automatic expression if a line is flat (none
// should be), the file's expression as gains, each part's own limiter told of the bus.
//   npx tsx scripts/falsework/write.ts out.mid && npx tsx scripts/falsework/check.ts out.mid [--jobs 10]
//        [--only fl,ob] [--notes] [--mix out.wav] [--leads]
// Per part: how near its notes come to the loudness the score asked for, when fresh notes speak against the
// instant meant, how deep the sound falls where two notes should join (the "choppy" measure), and every note
// that is not on its own register. Then loudness by section, part by part, and the whole: LUFS, the range,
// the peak. A part whose events have not changed is not rendered again (.cache/falsework/parts).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderInstrument, type TimedEvent } from '../../packages/engine/src/core/render.ts';
import { encodeWav } from '../../packages/engine/src/analysis/wav.ts';
import { foresees, PLAYBACK_DB } from '../../packages/engine/src/core/instrument.ts';
import { notesAhead, parseMidi } from '../../apps/web/src/midi-file.ts';
import { express, modLines, PartLevels, volumeRef } from '../../apps/web/src/expression.ts';
import { deskOf, placeNote, planOf, playersOf, playsNote, VOICE_INFO } from '../../apps/web/src/orchestra/assign.ts';
import { busGain } from '../../apps/web/src/orchestra/mix.ts';
import { soundSeats } from '../../apps/web/src/orchestra/seats.ts';
import { kWeight } from '../audio-measure.ts';
import { LINEUP, nm, ORDER, STRUCK, TR, type Tr } from './players.ts';
import type { Played } from './write.ts';

const FS = 48000;
const OFF = 0.05;
/** loudness is kept in blocks of 10 ms */
const HOP = 480;
const DIR = '.cache/falsework/parts';
const args = process.argv.slice(2);
const opt = (k: string, d: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const file = args[0];
const buf = readFileSync(file);
const song = parseMidi(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
const meant = JSON.parse(readFileSync('.cache/falsework/meant.json', 'utf8')) as { end: number; sections: { name: string; t: number }[]; starts: { name: string; t: number; beat: number; num: number }[]; notes: Played[] };
const plan = planOf(LINEUP.map((voice, i) => ({ voice, lines: [i] })), song.lines);
const infos = plan.parts.map((p) => VOICE_INFO[p.voice]);
const g = busGain(infos.map((v) => PLAYBACK_DB[v.instrument] ?? 0));
const dur = song.duration + 3;
const N = Math.ceil(dur * FS);
const dB = (x: number) => 10 * Math.log10(Math.max(1e-14, x));
/** where a beat is, in the score's own words */
const place = (beat: number) => {
  const m = [...meant.starts].reverse().find((s) => beat >= s.beat - 1e-6)!;
  const b = beat - m.beat;
  return `${m.name.split('.')[0]}:${Math.floor(b / m.num + 1e-6) + 1}.${+((b % m.num) + 1).toFixed(2)}`;
};

interface Report {
  hash: string;
  notes: { t: number; dBerr: number | null; late: number | null; dip: number | null; off: string }[];
  limiter: number;
}

function one(k: number): void {
  const tr = ORDER[k];
  const info = infos[k];
  const ex = express(song);
  const ahead = notesAhead(ex.events);
  const lv = new PartLevels(volumeRef(song), modLines(song));
  const events: TimedEvent[] = [];
  const gains: [number, number][] = [];
  for (const [i, e] of ex.events.entries()) {
    if (e.line !== k) continue;
    const time = e.t + OFF;
    if (e.kind === 'cc' || e.kind === 'dyn') {
      if (!lv.take(e)) continue;
      const prev = lv.sent;
      const next = lv.next([k]);
      if (next && next.gain !== (prev?.gain ?? 1)) gains.push([time, next.gain]);
      continue;
    }
    if ((e.kind === 'on' || e.kind === 'off') && !playsNote(e, deskOf(plan, song.lines, k, k))) continue;
    const sh = plan.lines[k].find((r) => r.part === k)?.shift ?? 0;
    if (e.kind === 'on') {
      const midi = placeNote(e.midi, sh, LINEUP[k]);
      if (ahead.len[i] > 0 && foresees(info.instrument)) events.push({ time, event: { type: 'foresee', midi, velocity: e.vel, dur: ahead.len[i], dyn: ahead.dyn[i] } as never });
      events.push({ time, event: { type: 'noteOn', midi, velocity: e.vel } });
    } else if (e.kind === 'off') events.push({ time, event: { type: 'noteOff', midi: placeNote(e.midi, sh, LINEUP[k]) } });
  }
  const mine = meant.notes.filter((n) => n.tr === tr).sort((a, b) => a.on - b.on || a.p - b.p);
  const hash = createHash('sha1').update(JSON.stringify([events, gains, mine])).digest('hex');
  const out = `${DIR}/${tr}`;
  if (existsSync(`${out}.json`) && existsSync(`${out}.f32`) && (JSON.parse(readFileSync(`${out}.json`, 'utf8')) as Report).hash === hash) return;
  const seats = soundSeats(infos);
  const r = renderInstrument({ sampleRate: FS, instrument: info.instrument, preset: info.preset, events, duration: dur, player: playersOf(plan)[k], params: { seat: seats[k] }, bus: g });
  const kg = 1 - Math.exp(-1 / (0.02 * FS));
  let gi = 0;
  let target = 1;
  let cur = 1;
  const both = new Float32Array(2 * N);
  for (let i = 0; i < N; i++) {
    while (gi < gains.length && gains[gi][0] * FS <= i) target = gains[gi++][1];
    cur += (target - cur) * kg;
    r.left[i] *= cur * g;
    r.right[i] *= cur * g;
    both[2 * i] = r.left[i];
    both[2 * i + 1] = r.right[i];
  }
  const kl = kWeight(r.left, FS);
  const kr = kWeight(r.right, FS);
  // running energy, K-weighted: any window's loudness is a difference
  const E = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) E[i + 1] = E[i] + kl[i] * kl[i] + kr[i] * kr[i];
  const loud = (a: number, b: number) => {
    const i0 = Math.max(0, Math.min(N, Math.round((a + OFF) * FS)));
    const i1 = Math.max(i0 + 1, Math.min(N, Math.round((b + OFF) * FS)));
    return -0.691 + dB((E[i1] - E[i0]) / (i1 - i0));
  };
  const blocks = new Float32Array(Math.ceil(N / HOP));
  for (let b = 0; b < blocks.length; b++) blocks[b] = (E[Math.min(N, (b + 1) * HOP)] - E[b * HOP]) / HOP;

  const struck = STRUCK.has(tr);
  const harmonic = (a: number, n: number, f: number) => {
    let best = 0;
    for (const c of [-14, 0, 14]) {
      const w = (2 * Math.PI * f * 2 ** (c / 1200)) / FS;
      let re = 0;
      let im = 0;
      for (let i = 0; i < n; i++) {
        const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
        const x = win * 0.5 * (r.left[a + i] + r.right[a + i]);
        re += x * Math.cos(w * i);
        im += x * Math.sin(w * i);
      }
      best = Math.max(best, re * re + im * im);
    }
    return best;
  };
  const rep: Report = { hash, notes: [], limiter: 0 };
  for (const [i, n] of mine.entries()) {
    const len = n.off - n.on;
    const prev = mine[i - 1];
    const chord = mine[i + 1]?.on - n.on < 0.004 || (prev && n.on - prev.on < 0.004);
    const lev = struck ? loud(n.on, n.on + 0.4) : loud(n.on + Math.min(0.2, 0.35 * len), n.off);
    let late: number | null = null;
    let dip: number | null = null;
    let off = '';
    const gap = prev ? n.on - Math.max(...mine.slice(Math.max(0, i - 6), i).map((x) => x.off)) : 9;
    if (!struck && tr !== 'vo' && !chord) {
      if (gap > 0.06) {
        const env: number[] = [];
        for (let s = n.on - 0.03; s < n.on + Math.min(len, 0.4); s += 0.002) env.push(10 ** (loud(s - 0.004, s + 0.004) / 20));
        const pk = Math.max(...env);
        const at = env.findIndex((v) => v >= env[0] + 0.5 * (pk - env[0]));
        late = Math.round((n.on - 0.03 + 0.002 * at - n.t) * 1000);
      } else if (gap < 0.03 && prev && len > 0.1 && prev.off - prev.on > 0.1) {
        const was = loud(Math.max(prev.on + 0.3 * (prev.off - prev.on), n.on - 0.2), n.on - 0.02);
        const is = loud(n.on + Math.min(0.15, 0.45 * len), n.off - 0.02);
        let min = 99;
        for (let s = n.on - 0.03; s < n.on + Math.min(0.16, 0.6 * len); s += 0.004) min = Math.min(min, loud(s, s + 0.012));
        dip = +(min - Math.min(was, is)).toFixed(1);
      }
      if (len >= 0.15) {
        const a = Math.round((n.on + OFF + Math.min(0.14, 0.4 * len)) * FS);
        const m = Math.min(Math.round((n.off + OFF) * FS) - a, Math.round(0.35 * FS));
        const f0 = 440 * 2 ** ((n.p - 69) / 12);
        const hs = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((h) => h * f0 < 12000).map((h) => harmonic(a, m, h * f0));
        const all = hs.reduce((x, y) => x + y, 0);
        const without = (q: number) => dB(hs.reduce((s, x, j) => s + ((j + 1) % q ? x : 0), 0) / all);
        const sub = m > (3 * FS) / f0 ? dB((harmonic(a, m, 0.5 * f0) + harmonic(a, m, 1.5 * f0)) / all) : -99;
        // how much of the note is on its own pitch at all
        const w = m / FS;
        const e = (E[a + m] - E[a]) / m;
        const x2 = without(2);
        const x3 = without(3);
        if (x2 < -27) off = `×2 (${x2.toFixed(0)})`;
        else if (x3 < -24) off = `×3 (${x3.toFixed(0)})`;
        else if (sub > -13 && w > 0.1) off = `×½ (${sub.toFixed(0)})`;
        else if (e <= 1e-9) off = 'silent';
      }
    }
    rep.notes.push({ t: n.t, dBerr: chord ? null : +(lev - n.dB).toFixed(1), late, dip, off });
  }
  writeFileSync(`${out}.f32`, Buffer.from(both.buffer));
  writeFileSync(`${out}.k`, Buffer.from(blocks.buffer));
  writeFileSync(`${out}.json`, JSON.stringify(rep));
}

if (args.includes('--one')) one(Number(opt('--one', '0')));
else {
  mkdirSync(DIR, { recursive: true });
  const t0 = Date.now();
  const jobs = Number(opt('--jobs', '10'));
  const todo = ORDER.map((_, k) => k).sort((a, b) => (ORDER[b] === 'hp' ? 1 : 0) - (ORDER[a] === 'hp' ? 1 : 0));
  await Promise.all(
    Array.from({ length: jobs }, async () => {
      for (let k = todo.shift(); k !== undefined; k = todo.shift()) {
        const c = spawn('npx', ['tsx', 'scripts/falsework/check.ts', file, '--one', String(k)], { stdio: 'inherit' });
        await new Promise((res) => c.on('exit', res));
      }
    }),
  );
  const ex = express(song);
  const flat = ex.shapes.map((s, i) => (s.flat ? song.lines[i].name : '')).filter(Boolean);
  console.log(`${file}: ${song.duration.toFixed(1)} s, ${song.lines.length} lines, bus ${(20 * Math.log10(g)).toFixed(1)} dB; flat lines: ${flat.join(', ') || 'none'}; shaped ${ex.shaped}, timed ${ex.timed}, tempo ${ex.tempo}; rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const med = (a: number[]) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN);
  const q = (a: number[], p: number) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))] : NaN);
  const only = opt('--only', '').split(',').filter(Boolean);
  for (const [k, l] of song.lines.entries()) {
    const v = infos[k];
    if (l.lo < v.lo || l.hi > v.hi || l.poly > v.poly) console.log(`  !! ${l.name}: ${nm(l.lo)}–${nm(l.hi)} poly ${l.poly} is outside the ${LINEUP[k]}`);
  }
  console.log(`\n${'part'.padEnd(13)} loudness against asked   late, fresh notes     fall at a join (dB)     off its register`);
  const blocks = new Map<Tr, Float32Array>();
  const noteOf = new Map<Tr, Played[]>();
  for (const tr of ORDER) {
    const kb = readFileSync(`${DIR}/${tr}.k`);
    blocks.set(tr, new Float32Array(kb.buffer, kb.byteOffset, kb.byteLength / 4));
    const rep = JSON.parse(readFileSync(`${DIR}/${tr}.json`, 'utf8')) as Report;
    const mine = meant.notes.filter((n) => n.tr === tr).sort((a, b) => a.on - b.on || a.p - b.p);
    noteOf.set(tr, mine);
    if (only.length && !only.includes(tr)) continue;
    const errs = rep.notes.flatMap((n) => (n.dBerr === null ? [] : [n.dBerr]));
    const late = rep.notes.flatMap((n) => (n.late === null ? [] : [n.late]));
    const dips = rep.notes.flatMap((n) => (n.dip === null ? [] : [n.dip]));
    const offs = rep.notes.flatMap((n, i) => (n.off ? [`${place(mine[i].beat)} ${nm(mine[i].p)} v${mine[i].vel} ${n.off}`] : []));
    console.log(
      `${TR[tr].name.padEnd(13)} ${med(errs).toFixed(1).padStart(5)} (${q(errs, 0.1).toFixed(0)} … ${q(errs, 0.9).toFixed(0)})`.padEnd(38) +
        `${late.length ? `${med(late).toFixed(0).padStart(4)} (${q(late, 0.1).toFixed(0)} … ${q(late, 0.9).toFixed(0)}) of ${late.length}` : '—'}`.padEnd(24) +
        `${dips.length ? `${med(dips).toFixed(1)} (${q(dips, 0.1).toFixed(0)}), under −9: ${dips.filter((d) => d < -9).length} of ${dips.length}` : '—'}`.padEnd(34) +
        `${offs.length}${offs.length ? `: ${offs.slice(0, args.includes('--notes') ? 99 : 6).join(', ')}` : ''}`,
    );
    if (args.includes('--notes')) {
      const deep = rep.notes.flatMap((n, i) => (n.dip !== null && n.dip < -9 ? [`${place(mine[i].beat)} ${nm(mine[i - 1].p)}→${nm(mine[i].p)}${mine[i].join ? '~' : ''} ${n.dip.toFixed(0)}`] : []));
      if (deep.length) console.log(`    falls: ${deep.slice(0, 60).join(', ')}`);
      const wide = rep.notes.flatMap((n, i) => (n.dBerr !== null && Math.abs(n.dBerr - med(errs)) > 7 ? [`${place(mine[i].beat)} ${nm(mine[i].p)} v${mine[i].vel} ${n.dBerr > 0 ? '+' : ''}${n.dBerr}`] : []));
      if (wide.length) console.log(`    far from asked: ${wide.slice(0, 60).join(', ')}`);
    }
  }
  // by section: each part's loudness there while it plays, and the whole's
  const nb = blocks.get('fl')!.length;
  const sum = new Float64Array(nb);
  for (const b of blocks.values()) for (let i = 0; i < nb; i++) sum[i] += b[i];
  const S = meant.sections.map((s, i) => [s.t, meant.sections[i + 1]?.t ?? meant.end] as const);
  const gated = (b: ArrayLike<number>, a: number, z: number) => {
    let s = 0;
    let n = 0;
    let mx = 0;
    for (let i = Math.floor((a + OFF) * 100); i < Math.min(nb, (z + OFF) * 100); i++) mx = Math.max(mx, b[i]);
    for (let i = Math.floor((a + OFF) * 100); i < Math.min(nb, (z + OFF) * 100); i++) if (b[i] > mx * 1e-3) ((s += b[i]), n++);
    return n ? -0.691 + dB(s / n) : -99;
  };
  console.log(`\nloudness by section (LUFS while it plays), the whole first`);
  for (const [i, [a, z]] of S.entries()) {
    const cells = ORDER.map((tr) => [tr, gated(blocks.get(tr)!, a, z)] as const).filter(([tr, v]) => v > -75 && noteOf.get(tr)!.some((n) => n.t < z && n.t + n.off - n.on > a));
    console.log(`  ${meant.sections[i].name.padEnd(18)} ${gated(sum, a, z).toFixed(0).padStart(4)}   ${cells.sort((x, y) => y[1] - x[1]).map(([tr, v]) => `${tr} ${v.toFixed(0)}`).join('  ')}`);
  }
  // the tune in the whole: every leading note against everything else sounding then (all who carry it counted as one)
  const leads = new Map<string, { place: string; under: number; who: Set<string>; p: number }>();
  const byBeat = new Map<number, Played[]>();
  for (const n of meant.notes) if (n.lead) byBeat.set(n.beat, [...(byBeat.get(n.beat) ?? []), n]);
  for (const [beat, ns] of byBeat) {
    const a = Math.min(...ns.map((n) => n.t));
    const z = Math.min(...ns.map((n) => n.off));
    const who = new Set(ns.map((n) => n.tr));
    // (the unison doublings count as the tune)
    for (const n of meant.notes) if (Math.abs(n.beat - beat) < 1e-6 && ns.some((x) => (x.p - n.p) % 12 === 0)) who.add(n.tr);
    let lead = 0;
    let rest = 0;
    for (let i = Math.floor((a + OFF) * 100); i < (Math.max(z, a + 0.05) + OFF) * 100 && i < nb; i++) for (const tr of ORDER) who.has(tr) ? (lead += blocks.get(tr)![i]) : (rest += blocks.get(tr)![i]);
    leads.set(String(beat), { place: place(beat), under: dB(lead / (rest + 1e-14)), who, p: ns[0].p });
  }
  const ls = [...leads.values()];
  const unders = ls.map((l) => l.under);
  console.log(`\nthe tune against everything else sounding: median ${med(unders).toFixed(1)} dB; under −6 dB: ${unders.filter((u) => u < -6).length} of ${unders.length}`);
  if (args.includes('--leads')) console.log('  ' + ls.filter((l) => l.under < -5).map((l) => `${l.place} ${[...l.who].join('+')} ${nm(l.p)} ${l.under.toFixed(0)}`).join(', '));
  // the whole
  if (args.includes('--mix')) {
    const L = new Float32Array(N);
    const R = new Float32Array(N);
    for (const tr of ORDER) {
      const f = readFileSync(`${DIR}/${tr}.f32`);
      const x = new Float32Array(f.buffer, f.byteOffset, f.byteLength / 4);
      for (let i = 0; i < N; i++) ((L[i] += x[2 * i]), (R[i] += x[2 * i + 1]));
    }
    const kl = kWeight(L, FS);
    const kr = kWeight(R, FS);
    const st: number[] = [];
    const mo: number[] = [];
    const E = new Float64Array(N + 1);
    for (let i = 0; i < N; i++) E[i + 1] = E[i] + kl[i] ** 2 + kr[i] ** 2;
    for (let i = 0; i + 3 * FS < N; i += FS / 10) st.push(-0.691 + dB((E[i + 3 * FS] - E[i]) / (3 * FS)));
    for (let i = 0; i + 0.4 * FS < N; i += FS / 10) mo.push(dB((E[i + 0.4 * FS] - E[i]) / (0.4 * FS)) - 0.691);
    const mean = (a: number[]) => dB(a.reduce((s, v) => s + 10 ** (v / 10), 0) / a.length);
    const abs = mo.filter((v) => v > -70);
    const int = mean(abs.filter((v) => v > mean(abs) - 10));
    const ga = st.filter((v) => v > -70);
    const rel = ga.filter((v) => v > mean(ga) - 20);
    let pk = 0;
    let where = 0;
    for (let i = 0; i < N; i++) {
      const v = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (v > pk) ((pk = v), (where = i / FS));
    }
    console.log(`\nthe whole at the bus: ${int.toFixed(1)} LUFS, range ${(q(rel, 0.95) - q(rel, 0.1)).toFixed(1)} LU (3 s windows from ${Math.min(...ga).toFixed(0)} to ${Math.max(...st).toFixed(0)} LUFS), peak ${(20 * Math.log10(pk)).toFixed(1)} dBFS at ${where.toFixed(1)} s`);
    const w = opt('--mix', '');
    if (w.endsWith('.wav')) writeFileSync(w, encodeWav({ sampleRate: FS, channels: [L, R] }));
  }
}
