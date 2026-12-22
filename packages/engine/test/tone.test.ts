import { expect, it } from 'vitest';
import { peakIn, spectrum } from '../src/analysis/index.ts';
import { renderInstrument, type InstrumentId } from '../src/core/index.ts';

function held(instrument: InstrumentId, sampleRate: number, midi: number, velocity: number) {
  const { left } = renderInstrument({
    instrument, sampleRate, duration: 0.82,
    events: [{ time: 0.02, event: { type: 'noteOn', midi, velocity } }],
  });
  const start = Math.round(sampleRate * 0.31);
  const n = Math.round(sampleRate * 0.48);
  const sp = spectrum(left, sampleRate, start, n, 2 ** Math.ceil(Math.log2(sampleRate)), 'hann');
  const f = 440 * 2 ** ((midi - 69) / 12);
  const top = peakIn(sp, 20, 10000)!.f / f;
  const cents = 1200 * Math.log2(top / Math.max(1, Math.round(top)));
  let energy = 0, moment = 0, power = 0;
  for (let k = 1; k * sp.binHz < 10000; k++) {
    energy += sp.mag[k] ** 2;
    moment += k * sp.binHz * sp.mag[k] ** 2;
  }
  for (let i = start; i < start + n; i++) power += left[i] ** 2;
  return { cents, top, centroid: moment / energy, db: 10 * Math.log10(power / n) };
}

const rates = [22050, 44100, 48000, 96000];

it('low flute speaks at pp and gains upper harmonics at ff', () => {
  for (const fs of rates) {
    for (const midi of [60, 61, 64]) {
      const pp = held('flute', fs, midi, 28);
      const ff = held('flute', fs, midi, 118);
      expect(pp.db).toBeGreaterThan(-48);
      expect(Math.abs(1200 * Math.log2(pp.top))).toBeLessThan(10);
      expect(ff.centroid).toBeGreaterThan(pp.centroid * 1.3);
      expect(ff.db).toBeGreaterThan(pp.db + 6);
    }
  }
});

it('a sustained violin entry gathers speed more gradually at piano and keeps the short stroke quick', () => {
  const fs = 44100;
  function entry(midi: number, velocity: number, dur: number) {
    const { left, right } = renderInstrument({
      instrument: 'violin', sampleRate: fs, dry: true, duration: dur,
      events: [
        { time: 0, event: { type: 'foresee', midi, velocity, dur } },
        { time: 0, event: { type: 'noteOn', midi, velocity } },
      ],
    });
    return left.map((v, i) => (v + right[i]) / 2);
  }
  // The body colours individual pitches differently. Compare the first
  // 100 ms to the settled note across the four strings.
  const power = (x: Float32Array, t: number) => x.slice(t * fs, (t + 0.1) * fs).reduce((p, v) => p + v * v, 0);
  const relative = (x: Float32Array) => 10 * Math.log10(power(x, 0) / power(x, 1));
  const notes = [57, 60, 64, 67, 71, 74, 77, 79];
  let contrast = 0;
  for (const m of notes) {
    const soft = entry(m, 35, 1.5);
    contrast += relative(entry(m, 110, 1.5)) - relative(soft);
    expect(power(entry(m, 35, 0.3), 0)).toBeGreaterThan(2 * power(soft, 0));
  }
  expect(contrast / notes.length).toBeGreaterThan(5);
});

it('low tenor trombone holds its pitch across dynamics at each rate', () => {
  for (const fs of rates) {
    for (const midi of [35, 36, 37]) {
      const pp = held('trombone', fs, midi, 28);
      const ff = held('trombone', fs, midi, 127);
      expect(Math.abs(ff.cents - pp.cents)).toBeLessThan(5);
      expect(ff.db).toBeGreaterThan(pp.db + 12);
    }
  }
});

it('the low trumpet centres its second partial at 22.05 kHz', () => {
  for (const midi of [52, 53, 54, 55, 56, 57, 58]) {
    for (const velocity of [28, 72, 118, 127]) {
      expect(Math.abs(held('trumpet', 22050, midi, velocity).cents)).toBeLessThan(16);
    }
  }
});
