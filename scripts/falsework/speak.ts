// How each instrument answers, measured: for every note of its useful compass, at seven velocities and three
// lengths, its loudness at the bus (K-weighted, dB), how long it takes to speak (ms to half its first peak)
// and whether it is on its pitch. Seated as "Falsework" seats it, told the note ahead as a file playing tells
// it (foresee), each note from silence. The score is written in loudness; write.ts reads the velocities here.
//   npx tsx scripts/falsework/speak.ts [--only horn,volute] [--jobs 8]      → scripts/falsework/speak.json
// Prints what is off its pitch: those notes the score keeps away from, or gives to another player.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderInstrument } from '../../packages/engine/src/core/render.ts';
import { foresees, PLAYBACK_DB } from '../../packages/engine/src/core/instrument.ts';
import { playersOf, VOICE_INFO, type Voice } from '../../apps/web/src/orchestra/assign.ts';
import { busGain } from '../../apps/web/src/orchestra/mix.ts';
import { soundSeats } from '../../apps/web/src/orchestra/seats.ts';
import { kWeight } from '../audio-measure.ts';
import { LINEUP, nm } from './players.ts';

const FS = 48000;
export const VELS = [24, 40, 56, 72, 88, 104, 120];
export const LENS = [0.18, 0.5, 1.5];
const HERE = fileURLToPath(new URL('.', import.meta.url));
const CACHE = '.cache/falsework/speak';
/** the notes looked at: each instrument's useful band */
const BAND: Partial<Record<Voice, [number, number]>> = {
  flute: [62, 94], oboe: [60, 88], clarinet: [50, 88], bassoon: [34, 70], horn: [36, 76], trumpet: [54, 84], trombone: [36, 70], tuba: [26, 58],
  timpani: [38, 57], glockenspiel: [79, 105], harp: [28, 96], volute: [36, 84], violin: [55, 97], viola: [48, 84], cello: [36, 76], bass: [28, 58],
};

/** the note's pitch by autocorrelation, the shortest period that is nearly the best */
export function pitchOf(x: Float32Array, a: number, b: number, f0: number): number {
  const lo = Math.max(8, Math.floor(FS / (f0 * 2.5)));
  const hi = Math.min(b - a - 1, Math.ceil(FS / (f0 / 2.5)));
  const n = Math.min(b - a - hi, Math.round(0.2 * FS));
  if (n < 200) return 0;
  const vals: number[] = [];
  let bv = -1;
  for (let k = lo; k <= hi; k++) {
    let s = 0;
    let e0 = 0;
    let e1 = 0;
    for (let i = 0; i < n; i += 2) {
      s += x[a + i] * x[a + i + k];
      e0 += x[a + i] * x[a + i];
      e1 += x[a + i + k] * x[a + i + k];
    }
    const v = s / Math.sqrt(e0 * e1 + 1e-30);
    vals.push(v);
    if (v > bv) bv = v;
  }
  for (let k = lo; k <= hi; k++) {
    const v = vals[k - lo];
    if (v >= 0.93 * bv && v >= (vals[k - lo - 1] ?? -1) && v >= (vals[k - lo + 1] ?? -1)) return FS / k;
  }
  return 0;
}

const args = process.argv.slice(2);
const opt = (k: string, d: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const isMain = process.argv[1]?.endsWith('speak.ts');

function one(voice: Voice): void {
  const infos = LINEUP.map((v) => VOICE_INFO[v]);
  const seats = soundSeats(infos);
  const g = busGain(infos.map((v) => PLAYBACK_DB[v.instrument] ?? 0));
  const players = playersOf({ parts: LINEUP.map((v, i) => ({ voice: v, lines: [i] })), lines: LINEUP.map((_, i) => [{ part: i, shift: 0 }]) });
  const k = LINEUP.indexOf(voice);
  const info = infos[k];
  const [lo, hi] = BAND[voice]!;
  const struck = ['timpani', 'glockenspiel', 'harp'].includes(voice);
  const ring = struck || voice === 'volute';
  /** [length][note] = per velocity [dB, ms, off its pitch (cents, or 0)] */
  const out: Record<string, Record<number, [number, number, number][]>> = {};
  const off: string[] = [];
  for (const len of LENS) {
    out[len] = {};
    for (const vel of VELS) {
      const events: { time: number; event: never }[] = [];
      const at: number[] = [];
      let t = 0.2;
      for (let m = lo; m <= hi; m++) {
        at.push(t);
        if (foresees(info.instrument)) events.push({ time: t, event: { type: 'foresee', midi: m, velocity: vel, dur: len, dyn: 0 } as never });
        events.push({ time: t, event: { type: 'noteOn', midi: m, velocity: vel } as never });
        events.push({ time: t + len, event: { type: 'noteOff', midi: m } as never });
        t += len + (ring ? 1.8 : 0.7);
      }
      const r = renderInstrument({ sampleRate: FS, instrument: info.instrument, preset: info.preset, events, duration: t + 0.3, player: players[k], params: { seat: seats[k] }, bus: g });
      const n = r.left.length;
      const mono = new Float32Array(n);
      for (let i = 0; i < n; i++) mono[i] = 0.5 * (r.left[i] + r.right[i]);
      const kl = kWeight(r.left, FS);
      const kr = kWeight(r.right, FS);
      for (let m = lo; m <= hi; m++) {
        const a0 = Math.round(at[m - lo] * FS);
        const end = a0 + Math.round((struck ? 0.4 : len) * FS);
        const w = Math.round(0.006 * FS);
        const env: number[] = [];
        for (let j = a0; j < end; j += 48) {
          let e = 0;
          for (let q = j - w / 2; q < j + w / 2; q++) e += r.left[q] ** 2 + r.right[q] ** 2;
          env.push(Math.sqrt(e / w));
        }
        let pk = 0;
        for (let j = 0; j < Math.min(env.length, 350); j++) pk = Math.max(pk, env[j]);
        const half = Math.max(0, env.findIndex((v) => v >= env[0] + 0.5 * (pk - env[0])));
        const b0 = struck ? a0 : a0 + Math.round(Math.min(0.2, 0.35 * len) * FS);
        let s = 0;
        for (let j = b0; j < end; j++) s += kl[j] * kl[j] + kr[j] * kr[j];
        const db = -0.691 + 10 * Math.log10(s / (end - b0) + 1e-30) + 20 * Math.log10(g);
        let cents = 0;
        if (!struck && len >= 0.4) {
          const f0 = 440 * 2 ** ((m - 69) / 12);
          const f = pitchOf(mono, a0 + Math.round(Math.min(0.15, 0.3 * len) * FS), a0 + Math.round((len + (voice === 'volute' ? 0.1 : 0)) * FS), f0);
          cents = f > 0 ? Math.round(1200 * Math.log2(f / f0)) : 0;
          if (Math.abs(cents) < 35) cents = 0;
          else off.push(`${nm(m)} v${vel} ${len}s ${cents}c`);
        }
        (out[len][m] ??= []).push([+db.toFixed(1), half, cents]);
      }
    }
  }
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(`${CACHE}/${voice}.json`, JSON.stringify(out));
  console.log(`${voice}: ${off.length} off pitch${off.length ? `: ${off.join(', ')}` : ''}`);
}

if (isMain) {
  const only = opt('--only', '').split(',').filter(Boolean) as Voice[];
  if (args.includes('--one')) one(opt('--one', '') as Voice);
  else {
    const voices = (only.length ? only : [...new Set(LINEUP)]).slice();
    const jobs = Number(opt('--jobs', '8'));
    await Promise.all(
      Array.from({ length: jobs }, async () => {
        for (let v = voices.shift(); v; v = voices.shift()) {
          const c = spawn('npx', ['tsx', 'scripts/falsework/speak.ts', '--one', v], { stdio: 'inherit' });
          await new Promise((res) => c.on('exit', res));
        }
      }),
    );
    // one table: per voice, its lowest note and, per length, each note's [dB, ms] by velocity in a row
    const table: Record<string, { lo: number; db: number[][][]; ms: number[][][]; off: [number, number, number, number][] }> = {};
    for (const v of new Set(LINEUP)) {
      if (!existsSync(`${CACHE}/${v}.json`)) continue;
      const o = JSON.parse(readFileSync(`${CACHE}/${v}.json`, 'utf8')) as Record<string, Record<string, [number, number, number][]>>;
      const lo = Math.min(...Object.keys(o[LENS[0]]).map(Number));
      const rows = LENS.map((l) => Object.keys(o[l]).map(Number).sort((a, b) => a - b).map((m) => o[l][m]));
      table[v] = {
        lo,
        db: rows.map((r) => r.map((n) => n.map((x) => x[0]))),
        ms: rows.map((r) => r.map((n) => n.map((x) => x[1]))),
        off: rows.flatMap((r, li) => r.flatMap((n, i) => n.flatMap((x, vi) => (x[2] ? [[lo + i, VELS[vi], LENS[li], x[2]] as [number, number, number, number]] : [])))),
      };
    }
    writeFileSync(`${HERE}speak.json`, JSON.stringify({ vels: VELS, lens: LENS, table }));
  }
}
