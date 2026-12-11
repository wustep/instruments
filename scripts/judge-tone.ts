// Additional player comparisons. The ordinary judge hears human=0, without a part to read.
// node --import tsx scripts/judge-tone.ts .cache/base
import { resolve } from 'node:path';
import { analyzeSustained } from '../packages/engine/src/analysis/index.ts';
import { renderInstrument } from '../packages/engine/src/core/index.ts';
import { referenceNotes } from './ensemble-refs.ts';
import { DYN_VEL, harmErr, matchedParams, modelNote, useEngine } from './calibrate-ensemble.ts';
import { judge, printVerdict, sustainedErrors } from './judge.ts';

const baseline = resolve(process.argv[2], 'packages/engine/src/core/index.ts');
const before = (await import(baseline)) as typeof import('../packages/engine/src/core/index.ts');
const refs = await referenceNotes();
const fs = 44100;

for (const instrument of ['flute', 'violin', 'oboe', 'bassoon', 'bass'] as const) {
  if (process.argv[3] && process.argv[3] !== instrument) continue;
  const notes = refs.filter(r => r.instrument === instrument && (instrument !== 'flute' || r.midi < 72));
  if (!notes.length) throw Error('Missing Iowa recordings for ' + instrument);
  async function compare(old: boolean) {
    await useEngine(old ? baseline : undefined);
    const render = old ? before.renderInstrument : renderInstrument;
    const pairs = notes.map(ref => {
      const { dyn, midi } = ref;
      // The first octave of the non-vibrato flute set. Keep breath and tongue active.
      if (instrument === 'flute') return { ref, model: modelNote({ instrument, dyn, midi, params: { human: 1, vibrato: 0 } }) };
      // The same held note as in calibrate-ensemble, with advance notice. Use the
      // known interval so even a quiet attack counts from the scheduled onset.
      const velocity = DYN_VEL[dyn];
      const { left, right } = render({
        instrument, sampleRate: fs, dry: true, duration: 3.4, params: instrument === 'violin' ? { ...matchedParams(ref), human: 1 } : { human: 1 },
        events: [
          { time: 0.1, event: { type: 'foresee', midi, velocity, dur: 2.6 } },
          { time: 0.1, event: { type: 'noteOn', midi, velocity } },
          { time: 2.7, event: { type: 'noteOff', midi } },
        ],
      });
      const mono = left.map((x, i) => (x + right[i]) / 2);
      return { ref, model: analyzeSustained(mono, fs, { start: 4410, end: 119070 }, midi) };
    });
    if (pairs.some(p => !p.model)) throw Error('Missing model note for ' + instrument);
    const scores = sustainedErrors(pairs, harmErr);
    // The standard score has no term for the hand's pitch swing. Compare
    // depth in cents directly on the same odd pitches, including straight tones.
    const depth = pairs.map(({ ref, model }, i) => ({
      ...scores.errs[i], errs: { cents: model!.vibDepth - ref.vibDepth },
    }));
    return { ...scores, depth };
  }
  const a = await compare(true);
  const b = await compare(false);
  if (instrument === 'bass') {
    printVerdict(judge(a.depth, b.depth, [{ name: 'cents', spread: 1 }]), instrument + ' vibrato depth (cents)');
  }
  printVerdict(judge(a.errs, b.errs, a.measures), instrument + ' with player');
}
