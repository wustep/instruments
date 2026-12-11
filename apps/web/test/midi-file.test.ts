import { describe, expect, it } from 'vitest';
import { parseMidi } from '../src/midi-file.ts';
import { express } from '../src/expression.ts';
import { smf } from './smf.ts';

describe('MIDI file reader', () => {
  it('a controller reset lifts all three pedals once, leaving other channels alone', () => {
    const bytes = smf(480, [[
      [0, 0xb0, 64, 96], [0, 0xb0, 66, 127], [0, 0xb0, 67, 127], [0, 0xb1, 64, 127],
      [0, 0x90, 60, 90], [0, 0x91, 64, 80], [240, 0x80, 60, 0], [0, 0x81, 64, 0],
      [240, 0xb0, 121, 0], [480, 0xb0, 121, 0],
    ]]);
    const song = parseMidi(bytes.buffer as ArrayBuffer);
    const pedals = song.events.filter(e => e.kind === 'pedal' && e.value === 0);
    expect(pedals.map(e => e.kind === 'pedal' && [e.line, e.cc])).toEqual([[0, 64], [0, 66], [0, 67]]);
    expect(song.duration).toBe(0.5);
  });

  it('routes pedals from a separate controller track to the lines on that channel', () => {
    const bytes = smf(480, [
      [[0, 0xb1, 64, 127], [960, 0xb1, 64, 0]],
      [[0, 0x90, 48, 80], [480, 0x80, 48, 0]],
      [[0, 0x91, 72, 80], [480, 0x81, 72, 0]],
    ]);
    const pedals = parseMidi(bytes.buffer as ArrayBuffer).events.filter(e => e.kind === 'pedal');
    expect(pedals.map(e => [e.line, e.value])).toEqual([[1, 1], [1, 0]]);
  });

  it('releases a zero-tick tap after its own attack and an earlier note before its re-strike', () => {
    const bytes = smf(480, [[
      [0, 0x90, 72, 90], [0, 72, 0],
      [480, 72, 90], [480, 72, 90], [0, 0x80, 72, 0], [480, 72, 0],
    ]]);
    const song = parseMidi(bytes.buffer as ArrayBuffer);
    for (const events of [song.events, express(song).events]) {
      const notes = events.filter(e => e.kind === 'on' || e.kind === 'off');
      expect(notes.map(e => e.kind)).toEqual(['on', 'off', 'on', 'off', 'on', 'off']);
      expect(notes[1].t).toBe(notes[0].t);
      expect(notes.map(e => e.div)).toEqual([0, 0, 0, 0, 0, 0]);
    }
  });

  it('skips the length and payload of SysEx and escape events without changing the next delta', () => {
    const bytes = smf(480, [[
      [0, 0xf0, 5, 0x7e, 0x7f, 9, 1, 0xf7],
      [0, 0x90, 72, 94],
      [240, 0xf7, 0x81, 0, ...new Array(128).fill(1)],
      [240, 0x80, 72, 0],
    ]]);
    expect(parseMidi(bytes.buffer as ArrayBuffer).events.map(e => [e.kind, e.t])).toEqual([['on', 0], ['off', 0.5]]);
  });

  it('merges tracks, applies the tempo map, pedals, running status; skips drums', () => {
    const bytes = smf(480, [
      // conductor: 120 bpm, then 60 bpm from beat 2
      [[0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20], [960, 0xff, 0x51, 3, 0x0f, 0x42, 0x40]],
      [
        [0, 0xb0, 64, 127], // sustain down
        [0, 0x90, 60, 100], // C4 on
        [480, 64, 90], //       running status: E4 on (t = 0.5 s)
        [480, 60, 0], //        velocity 0 = C4 off (t = 1.0 s)
        [480, 0x80, 64, 0], //  E4 off at tick 1440 = 1.0 s + 480 ticks at 1 s/beat = 2.0 s
        [0, 0x99, 36, 100], //  drum channel: skipped
        [0, 0xb0, 64, 0], //    sustain up
      ],
    ]);
    const s = parseMidi(bytes.buffer as ArrayBuffer);
    const on = s.events.filter((e) => e.kind === 'on');
    expect(on.map((e) => (e.kind === 'on' ? [e.midi, e.vel, +e.t.toFixed(3)] : null))).toEqual([
      [60, 100, 0],
      [64, 90, 0.5],
    ]);
    const off = s.events.filter((e) => e.kind === 'off').map((e) => [e.kind === 'off' && e.midi, +e.t.toFixed(3)]);
    expect(off).toEqual([
      [60, 1],
      [64, 2],
    ]);
    const ped = s.events.filter((e) => e.kind === 'pedal').map((e) => [e.kind === 'pedal' && e.value, +e.t.toFixed(3)]);
    expect(ped).toEqual([
      [1, 0],
      [0, 2],
    ]);
    expect(s.duration).toBeCloseTo(2, 6);
  });

  it('keeps each line apart: a track per part (format 1), a channel per part (format 0), names, programs, ranges', () => {
    const name = (t: string) => [0xff, 0x03, t.length, ...[...t].map((c) => c.charCodeAt(0))];
    const fmt1 = smf(480, [
      [[0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20]],
      [[0, ...name('Violin I')], [0, 0xc0, 40], [0, 0x90, 76, 90], [480, 0x80, 76, 0], [0, 0x90, 79, 90], [480, 0x80, 79, 0]],
      [[0, ...name('Piano')], [0, 0xc1, 0], [0, 0x91, 48, 80], [0, 0x91, 52, 80], [0, 0x91, 55, 80], [960, 0x81, 48, 0], [0, 0x81, 52, 0], [0, 0x81, 55, 0]],
    ]);
    const a = parseMidi(fmt1.buffer as ArrayBuffer);
    expect(a.lines.map((l) => [l.track, l.name, l.program, l.notes, l.lo, l.hi, l.poly])).toEqual([
      [1, 'Violin I', 40, 2, 76, 79, 1],
      [2, 'Piano', 0, 3, 48, 55, 3],
    ]);
    expect(a.events.filter((e) => e.kind === 'on').map((e) => e.line)).toEqual([0, 1, 1, 1, 0]);
    // format 0: two channels in one track are two lines
    const fmt0 = smf(480, [[[0, 0xc0, 73], [0, 0xc1, 42], [0, 0x90, 72, 80], [0, 0x91, 40, 80], [480, 0x80, 72, 0], [0, 0x81, 40, 0]]]);
    const b = parseMidi(fmt0.buffer as ArrayBuffer);
    expect(b.lines.map((l) => [l.channel, l.program, l.median])).toEqual([
      [0, 73, 72],
      [1, 42, 40],
    ]);
  });

  it('uses the program in force at the first note, even across tracks', () => {
    const bytes = smf(480, [
      [[720, 0xc0, 73]],
      [[0, 0xc0, 40], [960, 0x90, 72, 80], [480, 0x80, 72, 0]],
      [[0, 0x91, 60, 80], [480, 0x81, 60, 0], [1, 0xc1, 73]],
    ]);
    expect(parseMidi(bytes.buffer as ArrayBuffer).lines.map(l => l.program)).toEqual([73, -1]);
  });

  it('a program written after the first attack on its tick cannot change that attack', () => {
    const bytes = smf(480, [[[0, 0xc0, 73], [0, 0x90, 72, 90], [0, 0xc0, 40], [480, 0x80, 72, 0]]]);
    expect(parseMidi(bytes.buffer as ArrayBuffer).lines[0].program).toBe(73);
  });

  for (const cc of [120, 123]) {
    it(`CC${cc} ends overlapping notes across tracks on just its channel`, () => {
      const bytes = smf(480, [
        [[0, 0xb0, 64, 127], [480, 0xb0, cc, 0]],
        [[0, 0x90, 72, 80], [120, 0x90, 72, 90]],
        [[0, 0x90, 60, 80], [0, 0x91, 67, 90], [960, 0x81, 67, 0]],
      ]);
      const { events } = parseMidi(bytes.buffer as ArrayBuffer);
      expect(events.filter(e => e.kind === 'off').map(e => [e.midi, e.t])).toEqual([
        [72, 0.5], [72, 0.5], [60, 0.5], [67, 1],
      ]);
      expect(events.filter(e => e.kind === 'pedal' && !e.value)).toHaveLength(cc === 120 ? 2 : 0);
    });
  }

  it('a channel release keeps a same-tick tap paired and spares the following strike', () => {
    const bytes = smf(480, [[[0, 0x90, 60, 90], [0, 0xb0, 123, 0], [0, 0x90, 60, 80], [480, 0x80, 60, 0]]]);
    const { events } = parseMidi(bytes.buffer as ArrayBuffer);
    expect(events.map(e => [e.kind, e.t])).toEqual([['on', 0], ['on', 0], ['off', 0], ['off', 0.5]]);
    expect(events[2]).toMatchObject({ tap: true });
  });

  it('rejects files that are not MIDI', () => {
    expect(() => parseMidi(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]).buffer)).toThrow();
  });
});
