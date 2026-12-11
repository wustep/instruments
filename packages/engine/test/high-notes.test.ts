import { expect, it } from 'vitest';
import { spectrum } from '../src/analysis/fft.ts';
import { renderInstrument, type InstrumentId } from '../src/core/index.ts';

// Search the whole band. A peak near the requested pitch can survive under a much louder wrong note.
function strongest(instrument: InstrumentId, sampleRate: number, midi: number, velocity: number): number {
  const { left } = renderInstrument({
    instrument, sampleRate, duration: 0.8,
    events: [{ time: 0.02, event: { type: 'noteOn', midi, velocity } }],
  });
  const { mag, binHz } = spectrum(left, sampleRate, Math.round(0.31 * sampleRate), Math.round(0.48 * sampleRate), 65536);
  const peak = mag.indexOf(Math.max(...mag)) * binHz;
  return 1200 * Math.log2(peak / (440 * 2 ** ((midi - 69) / 12)));
}

it('the violin’s highest notes stay on pitch at low sample rates', () => {
  for (const fs of [22050, 24000, 32000]) {
    for (const m of [98, 100]) expect(Math.abs(strongest('violin', fs, m, 118)), `${fs} Hz, ${m}`).toBeLessThan(50);
  }
});

it('a flute played from the keys stays in the third register at forte', () => {
  expect(Math.abs(strongest('flute', 48000, 90, 118))).toBeLessThan(50);
  expect(Math.abs(strongest('flute', 96000, 87, 105))).toBeLessThan(50);
});
