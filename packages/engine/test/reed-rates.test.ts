import { expect, it } from 'vitest';
import { renderInstrument } from '../src/core/index.ts';

for (const [instrument, midi] of [['oboe', 67], ['clarinet', 72], ['bassoon', 51]] as const) {
  it(`${instrument} radiation level follows the note across sample rates`, () => {
    const level = (sampleRate: number) => {
      const { left, right } = renderInstrument({
        instrument, sampleRate, duration: 1.1,
        events: [{ time: 0.02, event: { type: 'noteOn', midi, velocity: 80 } }],
      });
      const first = Math.round(0.31 * sampleRate);
      let power = 0;
      for (let i = first; i < left.length; i++) power += left[i] ** 2 + right[i] ** 2;
      return 10 * Math.log10(power / (2 * (left.length - first)));
    };
    expect(Math.abs(level(22050) - level(44100))).toBeLessThan(3);
    expect(Math.abs(level(96000) - level(48000))).toBeLessThan(3);
  });
}
