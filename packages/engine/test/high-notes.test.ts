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

it('the violin’s top stopped notes at forte track the 44.1 kHz pitch at half rate', () => {
  for (const m of [98, 100]) {
    const ref = strongest('violin', 44100, m, 118);
    expect(Math.abs(ref)).toBeLessThan(8);
    expect(Math.abs(strongest('violin', 22050, m, 118) - ref)).toBeLessThan(1);
  }
});

it('an upper violin desk stays in register even with a hard bow', () => {
  const { left } = renderInstrument({
    instrument: 'violin', player: 7, sampleRate: 44100, duration: 1.3,
    events: [{ time: 0.07, event: { type: 'noteOn', midi: 100, velocity: 127 } }],
  });
  const { mag, binHz } = spectrum(left, 44100, 19404, 35280, 65536, 'hann');
  const peak = mag.indexOf(Math.max(...mag)) * binHz;
  expect(Math.abs(1200 * Math.log2(peak / 440) - 3100)).toBeLessThan(40);
});

it('a hard bow on the top cello A at 22.05 kHz keeps the note above the body resonance', () => {
  const fs = 22050;
  const { left } = renderInstrument({
    instrument: 'cello', sampleRate: fs, duration: 1.3,
    events: [{ time: 0.02, event: { type: 'noteOn', midi: 81, velocity: 127 } }],
  });
  const { mag, binHz } = spectrum(left, fs, Math.round(0.31 * fs), Math.round(0.77 * fs), 65536, 'hann');
  const peak = mag.indexOf(Math.max(...mag)) * binHz;
  expect(Math.abs(1200 * Math.log2(peak / 880))).toBeLessThan(30);
});
