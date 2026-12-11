// node --import tsx scripts/render-tone.ts <baseline root> [instrument]
// git archive origin/main packages/engine package.json | tar -x -C .cache/base
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { encodeWav } from '../packages/engine/src/analysis/index.ts';
import { renderInstrument, type InstrumentId, type TimedEvent } from '../packages/engine/src/core/index.ts';
import { lufs, peakDb } from './audio-measure.ts';
import { spectrogramPng, type Mono } from './spectrogram.ts';

const [baseline, only] = process.argv.slice(2);
const before = (await import(resolve(baseline, 'packages/engine/src/core/index.ts'))) as typeof import('../packages/engine/src/core/index.ts');
const audio = 'artifacts/audio/tone-polish';
const figures = 'artifacts/round3/tone-polish';
for (const path of [audio, figures]) mkdirSync(path, { recursive: true });

async function pair(instrument: InstrumentId, topic: string, notes: number[][], planned = false, fs = 48000) {
  if (only && only !== instrument) return;
  const name = instrument + '-' + topic;
  const events: TimedEvent[] = [];
  let time = 0.08;
  for (const [midi, velocity, dur, gap] of notes) {
    if (planned) events.push({ time, event: { type: 'foresee', midi, velocity, dur } });
    events.push({ time, event: { type: 'noteOn', midi, velocity } }, { time: time + dur, event: { type: 'noteOff', midi } });
    time += dur + gap;
  }
  const duration = time + 0.55;
  const panels: Mono[] = [];
  for (const [label, render] of [['before', before.renderInstrument], ['after', renderInstrument]] as const) {
    const { left, right } = render({ instrument, sampleRate: fs, events, duration });
    const peak = peakDb(left, right);
    if (!(peak < 0)) throw Error(name + ' clipped');
    console.log(name, label, duration.toFixed(2), 's', lufs(left, right, fs).toFixed(2), 'LUFS', peak.toFixed(2), 'dBFS');
    const wav = encodeWav({ sampleRate: fs, channels: [left, right] }, 32);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '192k', '-ar', '48000', join(audio, name + '-' + label + '.mp3')], { input: wav });
    panels.push({ data: left.map((x, i) => (x + right[i]) / 2), fs });
  }
  spectrogramPng(join(figures, name + '.png'), panels, { dur: duration, height: 220, hop: 320, win: 2048, fmax: 6000, log: true });
}

// [sounding MIDI, velocity, seconds held, rest]. Same player, room, limiter and unity gain.
await pair('flute', 'low-register', [
  [60, 28, 0.79, 0.2], [62, 38, 0.68, 0.16], [63, 55, 0.68, 0.15],
  [67, 83, 0.85, 0.16], [65, 92, 0.59, 0.16], [63, 102, 0.59, 0.16], [60, 112, 1.3, 0],
]);

await pair('violin', 'bow-entry', [
  [67, 35, 1.42, 0.26], [71, 54, 1.22, 0.25], [74, 78, 1.12, 0.22],
  [72, 88, 0.31, 0.02], [71, 86, 0.31, 0.18], [67, 107, 1.35, 0],
], true);

await pair('trombone', 'low-intonation', [
  [35, 34, 0.95, 0.18], [38, 52, 0.72, 0.13], [40, 75, 0.72, 0.13],
  [38, 95, 0.72, 0.13], [36, 112, 0.94, 0.18], [35, 124, 1.55, 0],
]);

// Render at the affected rate. Only the encoder resamples to 48 kHz.
await pair('trumpet', 'low-rate', [
  [52, 58, 1.15, 0.12], [55, 66, 0.72, 0.1], [57, 72, 0.62, 0.08],
  [59, 78, 0.56, 0.08], [60, 91, 1.1, 0.18], [55, 70, 0.62, 0.1], [52, 58, 1.18, 0],
], true, 22050);

await pair('oboe', 'soft-air', [
  [67, 30, 1.36, 0.16], [69, 38, 1.23, 0.12], [71, 46, 0.28, 0.04],
  [71, 46, 0.28, 0.05], [72, 76, 1.04, 0.21], [69, 32, 1.42, 0],
], true);

await pair('bassoon', 'soft-air', [
  [50, 32, 1.42, 0.16], [53, 36, 1.24, 0.1], [55, 53, 0.24, 0.06],
  [55, 53, 0.24, 0.06], [57, 76, 1.08, 0.2], [53, 30, 1.44, 0],
], true);

await pair('bass', 'vibrato', [
  [36, 48, 1.88, 0.1], [40, 67, 0.68, 0.06], [41, 80, 0.3, 0.06],
  [41, 80, 0.3, 0.06], [45, 106, 1.86, 0.16], [40, 60, 1.88, 0],
], true);
