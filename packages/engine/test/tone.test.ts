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
