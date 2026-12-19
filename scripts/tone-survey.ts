// node --import tsx scripts/tone-survey.ts 48000 [flute,cello,...] [engine root] > sweep.jsonl
// Each note starts on a fresh instrument, with its usual room, player and limiter.
import { resolve } from 'node:path';
import { peakIn, spectrum } from '../packages/engine/src/analysis/index.ts';
import type { InstrumentId } from '../packages/engine/src/core/instrument.ts';

const [rate, only, root = '.'] = process.argv.slice(2);
const fs = Number(rate);
const { INSTRUMENT_IDS, INSTRUMENT_INFO, renderInstrument } =
  await import(resolve(root, 'packages/engine/src/core/index.ts')) as typeof import('../packages/engine/src/core/index.ts');
const voices = only ? only.split(',') : ['grand', 'upright', ...INSTRUMENT_IDS.slice(1)];
const db = (power: number) => 10 * Math.log10(power + 1e-20);
const ix = (seconds: number) => Math.round(seconds * fs);
for (const voice of voices) {
  const preset = voice === 'grand' || voice === 'upright' ? voice : undefined;
  const instrument = preset ? 'piano' : voice as InstrumentId;
  const { lo, hi, family } = INSTRUMENT_INFO[instrument];
  const struck = ['piano', 'plucked', 'percussion', 'mallet'].includes(family);
  for (let midi = lo; midi <= hi; midi++) for (const velocity of [28, 72, 118]) {
    const { left, right } = renderInstrument({
      instrument, preset, sampleRate: fs, duration: 1.17,
      events: [
        { time: 0.02, event: { type: 'noteOn', midi, velocity } },
        { time: 0.82, event: { type: 'noteOff', midi } },
      ],
    });
    let sum = 0, peak = 0;
    const env: number[] = [];
    for (let ms = 0; ms < 1170; ms += 10) {
      let power = 0;
      const a = ix(ms / 1000), b = ix((ms + 10) / 1000);
      for (let i = a; i < b; i++) {
        peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
        power += (left[i] ** 2 + right[i] ** 2) / 2;
      }
      sum += power;
      env.push(db(power / (b - a)));
    }
    if (!Number.isFinite(sum)) throw Error(`${voice} ${midi} ${velocity}`);
    const max = Math.max(...env);
    const attack = 10 * (env.findIndex(v => v >= max - 6) - 2);
    const tail = Math.max(...env.slice(-10)) - max;
    const sp = spectrum(left, fs, ix(struck ? 0.07 : 0.31), ix(0.48), 2 ** Math.ceil(Math.log2(fs)), 'hann');
    const f = 440 * 2 ** ((midi - 69) / 12);
    const top = peakIn(sp, 20, 10000)!;
    const fund = peakIn(sp, f / 1.06, f * 1.06);
    const h = Math.max(1, Math.round(top.f / f));
    let weight = 0, moment = 0;
    for (let i = 1; i * sp.binHz <= 10000; i++) {
      weight += sp.mag[i] ** 2;
      moment += sp.mag[i] ** 2 * i * sp.binHz;
    }
    console.log(JSON.stringify({ voice, fs, midi, velocity, rms: db(sum / left.length), peak, attack, tail,
      centroid: moment / weight, cents: fund && 1200 * Math.log2(fund.f / f),
      relative: fund && db((fund.mag / top.mag) ** 2), h, error: 1200 * Math.log2(top.f / (h * f)) }));
  }
}
