import { expect, it } from 'vitest';
import { analyzeSustained } from '../src/analysis/index.ts';
import { renderInstrument, type InstrumentId, type TimedEvent } from '../src/core/index.ts';

function analyseTone(instrument: InstrumentId, midi: number, velocity: number, planned: boolean, sampleRate = 44100) {
  const events: TimedEvent[] = [];
  if (planned) events.push({ time: 0.1, event: { type: 'foresee', midi, velocity, dur: 2.6 } });
  events.push({ time: 0.1, event: { type: 'noteOn', midi, velocity } }, { time: 2.7, event: { type: 'noteOff', midi } });
  const { left, right } = renderInstrument({ instrument, sampleRate, dry: true, duration: 3.4, events });
  const mono = left.map((x, i) => (x + right[i]) / 2);
  return analyzeSustained(mono, sampleRate, { start: Math.round(0.1 * sampleRate), end: Math.round(2.7 * sampleRate) }, midi)!;
}

for (const [id, midi] of [['oboe', 67], ['bassoon', 50]] as const) {
  it(`a soft written long tone carries more air on the ${id}`, () => {
    const quiet = analyseTone(id, midi, 30, true);
    expect(quiet.hnrDb).toBeLessThan(analyseTone(id, midi, 30, false).hnrDb - 1);
    expect(Math.abs(quiet.cents)).toBeLessThan(10);
    expect(analyseTone(id, midi, 90, true).hnrDb).toBe(analyseTone(id, midi, 90, false).hnrDb);
  });
}

it('the bass hand moves less on a quiet written long note and opens up at forte', () => {
  const soft = analyseTone('bass', 36, 30, true).vibDepth;
  expect(soft).toBeGreaterThan(1);
  expect(soft).toBeLessThan(analyseTone('bass', 36, 30, false).vibDepth / 2);
  expect(analyseTone('bass', 36, 112, true).vibDepth).toBeGreaterThan(1.5 * soft);
});
