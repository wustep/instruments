import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import levels from '../preview/levels.json';
import { PREVIEWS } from '../preview/pieces.ts';
import { symphonyPreview } from '../preview/plugin.ts';
import { PIECE_PATHS } from '../src/address.ts';
import { express } from '../src/expression.ts';
import { parseMidi, type MidiSong } from '../src/midi-file.ts';
import { autoPlan, fitsStage, lineupOf, VOICE_INFO, voiceFromName } from '../src/orchestra/assign.ts';
import { PIECES, pieceForLineup, piecePlan, type Piece } from '../src/orchestra/pieces.ts';
import { timeAtTick } from '../src/sheet/score.ts';

const read = (p: Piece) => {
  const b = readFileSync(new URL(`../preview/${p.file}`, import.meta.url));
  expect(createHash('sha256').update(b).digest('hex')).toBe(p.sha256);
  return parseMidi(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer);
};

it('only this review branch or an explicit local build can emit the extra scores', () => {
  try {
    vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'feat/astra-symphonies-3');
    vi.stubEnv('VERCEL_ENV', undefined);
    vi.stubEnv('SYMPHONY_PREVIEW', undefined);
    expect(symphonyPreview()).toBe(false);
    vi.stubEnv('SYMPHONY_PREVIEW', '1');
    expect(symphonyPreview()).toBeTruthy();
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(symphonyPreview()).toBe(false);
    vi.stubEnv('SYMPHONY_PREVIEW', undefined);
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(symphonyPreview()).toBeTruthy();
    vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'unrelated');
    expect(symphonyPreview()).toBe(false);
  } finally {
    vi.unstubAllEnvs();
  }
});

it('direct links have both rewrites and never become menu choices or lineup defaults', () => {
  const { rewrites } = JSON.parse(readFileSync(new URL('../../../vercel.json', import.meta.url), 'utf8'));
  expect(PREVIEWS.map((p) => p.path)).toEqual(['hottype', 'espalier', 'stair']);
  for (const p of PREVIEWS) {
    expect(existsSync(new URL(`../public/pieces/${p.file}`, import.meta.url))).toBe(false);
    expect(PIECE_PATHS[p.path!]).toBeUndefined();
    expect(PIECES.some((q) => q.id === p.id || q.file === p.file)).toBe(false);
    expect(PIECES[pieceForLineup(p.parts.map((q) => q.voice))].id).not.toBe(p.id);
    for (const path of [`/${p.path}`, `/${p.path}/x`]) {
      const route = rewrites.find((r: { source: string }) => new RegExp(`^${r.source}$`).test(path));
      expect(route?.destination, path).toBe('/symphonies.html');
    }
  }
});

describe('the symphonies as played', () => {
  it('the three full renders match the seat gains and clear the bus limiter', () => {
    const bundled: { lufs: number }[] = JSON.parse(readFileSync(new URL('../../../artifacts/round3/rebalance/levels.json', import.meta.url), 'utf8'));
    const loudness = bundled.map((r) => r.lufs);
    const middle = (Math.min(...loudness) + Math.max(...loudness)) / 2;
    expect(levels.map((r) => r.id)).toEqual(PREVIEWS.map((p) => p.id));
    for (const [i, row] of levels.entries()) {
      const p = PREVIEWS[i];
      expect(row.seconds).toBeCloseTo(read(p).duration, 1);
      expect(row.gainDb).toBe(p.gain);
      expect(row.parts.map(({ voice, lines, trimDb }) => ({ voice, lines, gain: trimDb }))).toEqual(p.parts);
      expect(Math.abs(row.lufs - middle), p.id).toBeLessThanOrEqual(1.5);
      expect(row.prePeakDb, p.id).toBeLessThan(-2);
      expect(row.peakDb, p.id).toBeLessThan(0);
      expect(row.busLimDb, p.id).toBe(0);
    }
  });

  for (const piece of PREVIEWS) {
    it(`${piece.title} seats every line at concert pitch on a phone and keeps its own phrasing`, () => {
      const song = read(piece);
      const voices = piece.parts.map((p) => p.voice);
      expect(fitsStage(voices, 6)).toBe(true);
      const plan = piecePlan(piece, song.lines, voices.length);
      expect(lineupOf(plan)).toEqual(voices);
      expect(plan.lines).toEqual(voices.map((_, part) => [{ part, shift: 0 }]));
      expect(song.lines.map((line) => voiceFromName(line.name))).toEqual(voices);
      expect(autoPlan(song.lines, { cap: voices.length }).lines).toEqual(plan.lines);
      expect(song.score!.ppq).toBe(960);
      expect(express(song)).toMatchObject({ shaped: false, tempo: false, timed: false });
      for (const [i, line] of song.lines.entries()) {
        const instrument = VOICE_INFO[voices[i]];
        expect(line.lo, line.name).toBeGreaterThanOrEqual(instrument.lo);
        expect(line.hi, line.name).toBeLessThanOrEqual(instrument.hi);
        expect(line.poly, line.name).toBeLessThanOrEqual(instrument.poly);
        const events = song.events.filter((e) => e.line === i);
        const notes = events.filter((e) => e.kind === 'on');
        expect(notes.length).toBe(events.filter((e) => e.kind === 'off').length);
        expect(new Set(notes.map((e) => e.vel)).size, line.name).toBeGreaterThan(10);
        expect(new Set(events.flatMap((e) => e.kind === 'cc' && e.cc === 11 ? [e.value] : [])).size, line.name).toBeGreaterThan(10);
      }
    });
  }
});

function opening(song: MidiSong, movement: number, line: number, n: number) {
  const grid = song.score!;
  const start = timeAtTick(grid, grid.meters[movement].tick);
  return song.events.filter((e) => e.kind === 'on').filter((e) => e.line === line && e.t >= start - 0.08).slice(0, n).map((e) => e.midi);
}
const meters = (s: MidiSong) => s.score!.meters.map((m) => `${m.num}/${m.den}`);

it('Hot Type turns the opening third from minor to major and lets the piano put the G♯ back', () => {
  const song = read(PREVIEWS[0]);
  expect(meters(song)).toEqual(['5/8', '5/16', '3/2', '11/8']);
  expect(opening(song, 0, 2, 4)).toEqual([71, 74, 73, 66]);
  expect(opening(song, 3, 2, 4)).toEqual([71, 75, 73, 66]);
  const last = song.events.filter((e) => e.kind === 'on' || e.kind === 'off').slice(-3);
  expect(last[0].kind).toBe('off');
  expect(last[1].t - last[0].t).toBeGreaterThan(0.5);
  expect(last[1]).toMatchObject({ kind: 'on', line: 13, midi: 80 });
});

it('Espalier inverts the clarinet’s sixth in the first viola and leaves the second cello alone', () => {
  const song = read(PREVIEWS[1]);
  expect(meters(song)).toEqual(['9/8', '6/4']);
  expect(opening(song, 0, 3, 5)).toEqual([61, 70, 68, 67, 68]);
  expect(opening(song, 1, 7, 5)).toEqual([70, 61, 63, 64, 63]);
  expect(new Set(song.events.filter((e) => e.kind === 'on' && e.t > song.duration - 11).map((e) => e.line))).toEqual(new Set([10]));
  expect(song.events.filter((e) => e.kind === 'off').at(-1)).toMatchObject({ line: 10, midi: 49 });
});

it('The Thirteenth Stair completes the twelve-note climb in the glockenspiel, then in the violin', () => {
  const song = read(PREVIEWS[2]);
  expect(meters(song)).toEqual(['12/8', '7/4', '4/2', '7/4', '13/8']);
  const stairs = opening(song, 0, 10, 12);
  expect(stairs).toEqual([65, 66, 69, 65, 68, 72, 70, 73, 72, 70, 73, 76]);
  expect(opening(song, 2, 9, 13)).toEqual([...stairs, 77].map((p) => p + 20));
  expect(opening(song, 4, 10, 13)).toEqual([...stairs, 77]);
  const [strings, bell] = song.events.filter((e) => e.kind === 'off').slice(-2);
  expect(bell).toMatchObject({ line: 9, midi: 89 });
  expect(bell.t - strings.t).toBeGreaterThan(0.5);
});
