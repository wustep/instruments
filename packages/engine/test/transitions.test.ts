// Check the output samples, including the room, on both sides of a change.
import { describe, expect, it } from 'vitest';
import { createCore, renderInstrument } from '../src/core/index.ts';
import { Room } from '../src/core/post.ts';

for (const fs of [44100, 48000]) describe(`live transitions at ${fs} Hz`, () => {
  it('moving the room does not put a train of clicks at the block rate', () => {
    const room = new Room(fs);
    const L = new Float64Array(64), R = new Float64Array(64);
    let x1 = 0, x2 = 0, boundary = 0, inside = 0;
    for (let i = 0; i < 2 * fs; i += 64) {
      if (i % 512 === 0) room.configure(0.25 + 0.75 * Math.max(0, Math.min(1, 2 * i / fs - 1, 4 - 2 * i / fs)));
      for (let j = 0; j < 64; j++) L[j] = R[j] = 0.16 * Math.sin(2 * Math.PI * 440 * (i + j) / fs);
      room.process(L, R, 64, 1, 0.55);
      for (let j = 0; j < 64; j++) {
        const d = L[j] - 2 * x1 + x2;
        if (i >= fs / 2) {
          if (j < 2) boundary += d * d;
          else inside += d * d;
        }
        x2 = x1;
        x1 = L[j];
      }
    }
    expect(inside).toBeGreaterThan(0);
    expect(10 * Math.log10(31 * boundary / inside)).toBeLessThan(3);
  });

  it('the grand can close its lid and change level over a ringing chord', () => {
    const p = createCore({ instrument: 'piano', sampleRate: fs, params: { lid: 1, room: 0.3 } });
    for (const midi of [48, 55, 60, 64, 67]) p.schedule({ type: 'noteOn', midi, velocity: 92 });
    const L = new Float32Array(512), R = new Float32Array(512);
    for (let i = 0; i <= fs / 2; i += L.length) p.process(L, R, L.length);
    for (const change of [{ lid: 0 }, { lid: 1 }, { volume: 0 }, { volume: 1 }]) {
      let x1 = L[511], x2 = L[510], peak = 0;
      p.setParams(change);
      p.process(L, R, L.length);
      for (const x of L) {
        peak = Math.max(peak, Math.abs(x - 2 * x1 + x2));
        x2 = x1;
        x1 = x;
      }
      expect(peak).toBeLessThan(0.01);
    }
  });

  for (const [instrument, midi] of [['harp', 29], ['volute', 41]] as const) {
    it(`${instrument} repeats a low note without a step at the attack or release`, () => {
      const events = Array.from({ length: 16 }, (_, i) => [
        { time: 0.1 + i * 0.12, event: { type: 'noteOn' as const, midi, velocity: i % 2 ? 84 : 104 } },
        { time: 0.185 + i * 0.12, event: { type: 'noteOff' as const, midi } },
      ]).flat();
      const { left, right } = renderInstrument({ instrument, sampleRate: fs, events, duration: 2.5 });
      for (const x of [left, right]) {
        let peak = 0, step = 0, dc = 0;
        for (const y of x) {
          peak = Math.max(peak, Math.abs(y));
          dc += y;
        }
        expect(peak).toBeGreaterThan(0.01);
        expect(peak).toBeLessThan(0.9);
        expect(Math.abs(dc / x.length)).toBeLessThan(0.001);
        for (const e of events) {
          const at = Math.round(e.time * fs);
          for (let i = at - 1; i <= at + 14; i++) step = Math.max(step, Math.abs(x[i] - x[i - 1]));
        }
        expect(step).toBeLessThan(0.06);
      }
    });
  }
});
