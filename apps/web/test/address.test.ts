// The page's address (address.ts): every tab its own path, the Orchestra's setup in a short, readable,
// versioned query that round-trips, old addresses still opening where they did, and anything that
// cannot be read left out rather than failing.
import { describe, expect, it } from 'vitest';
import { emptyAddress, formatAddress, ownSetup, parseAddress, PIECE_PATHS, tabOf, type Address } from '../src/address.ts';
import { keysOnScreen } from '../src/look.ts';
import type { LineRule } from '../src/orchestra/rules.ts';
import { ELEVEN, QUINTET, SEVENTEEN, THIRTEEN, TWELVE } from './presets.ts';

const at = (url: string, hash = '') => {
  const u = new URL(url, 'https://instruments-wustep.vercel.app');
  return parseAddress(u.pathname, u.search, hash || u.hash);
};

describe('the address', () => {
  it('ignores unknown paths and keeps long line names safe to encode again', () => {
    for (const path of ['/constructor', '/__proto__']) expect(at(path)).toEqual(emptyAddress());
    const name = 'x'.repeat(79);
    const a = at('/orchestra?seats=violin&lines=' + name + '🎻:1');
    expect(a.orchestra?.lines?.[0].name).toBe(name);
    expect(at(formatAddress(a))).toEqual(a);
  });

  it('round-trips an Orchestra setup: duplicates, many to many, by name, program or place, silent lines, the keys, the look, the expression', () => {
    const a: Address = {
      ...emptyAddress(),
      orchestra: {
        seats: ['flute', 'violin', 'violin', 'viola', 'cello', 'cello', 'bass', 'grand'],
        lines: [
          { name: 'Violin I', program: 40, seats: [1] },
          // (the tune doubled on the flute)
          { name: 'Violin II', program: 40, seats: [0, 2] },
          { name: '', program: 41, seats: [3] },
          // a line known only by its place, on both cellos
          { name: '', program: -1, seats: [4, 5] },
          { name: 'Contrabass', program: 43, seats: [6] },
          // the characters the format uses, in a name
          { name: 'Piano, r.h. (8va) ~ 1:2 + ½', program: 0, seats: [7] },
          { name: 'Oboe', program: 68, seats: [] },
        ],
        keys: [0, 7],
      },
      look: '3d',
      expr: false,
      rest: ['debug'],
    };
    const url = formatAddress(a);
    expect(url).toBe(
      '/orchestra?v=1&seats=flute,violin,violin,viola,cello,cello,bass,grand' +
        '&lines=Violin+I~40:2,Violin+II~40:1.3,~41:4,:5.6,Contrabass~43:7,Piano%2C+r.h.+%288va%29+%7E+1%3A2+%2B+%C2%BD~0:8,Oboe~68:-' +
        '&keys=1.8&view=3d&expr=off&debug',
    );
    expect(at(url)).toEqual(a);
    // the split keys too
    const b: Address = { ...a, orchestra: { ...a.orchestra!, keys: 'split' } };
    expect(at(formatAddress(b))).toEqual(b);
  });

  it('the horn: /horn and /french-horn open it; four horns seated and routed by name in the Orchestra round-trip', () => {
    for (const path of ['/horn', '/french-horn']) expect(at(path).instrument, path).toBe('horn');
    expect(formatAddress({ ...emptyAddress(), instrument: 'horn' })).toBe('/horn');
    const a: Address = {
      ...emptyAddress(),
      orchestra: {
        seats: ['horn', 'horn', 'horn', 'horn', 'violin', 'viola', 'cello'],
        lines: [
          { name: 'Corno I in Es', program: 60, seats: [0, 2] },
          { name: 'Corno II in Es', program: 60, seats: [1, 3] },
          { name: 'Violino', program: 40, seats: [4] },
          { name: 'Viola', program: 41, seats: [5] },
          { name: 'Basso', program: 42, seats: [6] },
        ],
        keys: null,
      },
    };
    const url = formatAddress(a);
    expect(url).toContain('seats=horn,horn,horn,horn,violin,viola,cello');
    expect(at(url)).toEqual(a);
  });

  it('the quintet preset reads as five seats, each line on its own by name and program', () => {
    const a = at(QUINTET);
    expect(a.page).toBe('stage');
    expect(a.orchestra).toEqual({
      seats: ['violin', 'violin', 'viola', 'cello', 'bass'],
      lines: [
        { name: 'Violin I', program: 40, seats: [0] },
        { name: 'Violin II', program: 40, seats: [1] },
        { name: 'Viola', program: 41, seats: [2] },
        { name: 'Cello', program: 42, seats: [3] },
        { name: 'Contrabass', program: 43, seats: [4] },
      ],
      keys: null,
    });
    // (the look and the expression are left to the device)
    expect([a.look, a.expr]).toEqual([null, null]);
    expect(formatAddress(a)).toBe(QUINTET);
  });

  it('every tab has a path: the instruments, the piano’s kind, the Orchestra, the measurements, the notes', () => {
    for (const id of ['violin', 'viola', 'cello', 'bass', 'flute', 'trumpet'] as const) {
      const a = at(`/${id}`);
      expect([a.page, a.instrument, a.preset]).toEqual(['stage', id, null]);
      expect(formatAddress(a)).toBe(`/${id}`);
    }
    expect(at('/piano')).toMatchObject({ instrument: 'piano', preset: 'grand' });
    expect(at('/piano/upright')).toMatchObject({ instrument: 'piano', preset: 'upright' });
    expect(formatAddress(at('/piano/upright'))).toBe('/piano/upright');
    expect(formatAddress(at('/upright'))).toBe('/piano/upright');
    expect(at('/orchestra').orchestra).toEqual({ seats: [], lines: null, keys: null });
    expect(at('/measurements').page).toBe('measurements');
    expect(at('/notes/').page).toBe('notes');
    // the home page: the instrument this device last had
    expect(at('/')).toMatchObject({ page: 'stage', instrument: null, orchestra: null });
    // tabs: a change of any of these is a new entry in the history
    expect(['/violin', '/piano', '/piano/upright', QUINTET, '/notes'].map((u) => tabOf(at(u)))).toEqual(['violin', 'piano/grand', 'piano/upright', 'orchestra', 'notes']);
  });

  it('an instrument’s address shows the look only when it is not the plain stage; the pages none', () => {
    expect(formatAddress({ ...emptyAddress(), instrument: 'cello', look: '2d' })).toBe('/cello');
    expect(formatAddress({ ...emptyAddress(), instrument: 'cello', look: 'vector', expr: true })).toBe('/cello?view=vector');
    expect(formatAddress({ ...emptyAddress(), page: 'notes', instrument: 'cello', look: '3d' })).toBe('/notes');
    expect(at('/flute?view=3d').look).toBe('3d');
  });

  it('old addresses open where they did: #/notes, #/measurements, #/, #/play, #/inside, ?style=', () => {
    expect(at('/', '#/notes').page).toBe('notes');
    expect(at('/', '#/measurements?style=vector')).toMatchObject({ page: 'measurements', look: 'vector' });
    for (const h of ['#/', '#/play', '#/inside']) expect(at('/', h)).toMatchObject({ page: 'stage', instrument: null });
    expect(at('/?style=vector').look).toBe('vector');
    expect(at('/', '#/?style=classic').look).toBe('2d');
    expect(formatAddress({ ...at('/?style=vector'), instrument: 'piano', preset: 'grand' })).toBe('/piano?view=vector');
    // (a hash that is not an old route is not one)
    expect(at('/violin', '#top').instrument).toBe('violin');
  });

  it('keeps parameters that are not the app’s, and leaves out what it cannot read', () => {
    expect(at('/violin?debug&utm_source=x%20y').rest).toEqual(['debug', 'utm_source=x%20y']);
    expect(formatAddress(at('/?debug'))).toBe('/?debug');
    // an unknown instrument is left out (the seats after it keep their numbers), seat numbers past
    // the stage and malformed ones are dropped, a program out of range is none
    const a = at('/orchestra?seats=violin,kazoo,cello&lines=A:1.2.9,B~999:x,%E0%A4%A:3,~42&keys=0.2.7&view=4d&expr=maybe');
    expect(a.orchestra).toEqual({
      seats: ['violin', 'cello'],
      lines: [
        { name: 'A', program: -1, seats: [0] },
        { name: 'B', program: -1, seats: [] },
        { name: '%E0%A4%A', program: -1, seats: [1] },
        { name: '', program: 42, seats: [] },
      ],
      keys: null,
    });
    expect([a.look, a.expr]).toEqual([null, null]);
    // another format: the Orchestra opens as it was
    expect(at('/orchestra?v=2&seats=violin&lines=x:1').orchestra).toEqual({ seats: [], lines: null, keys: null });
    // the Orchestra's parameters on an instrument's address mean nothing there
    expect(formatAddress(at('/violin?seats=cello&lines=A:1'))).toBe('/violin');
    // a path it does not know: the stage
    expect(at('/kazoo/x')).toMatchObject({ page: 'stage', instrument: null, orchestra: null });
    // nothing throws, whatever comes
    const junk = ['%', '%%', '=&=&', '?seats=,,,&lines=:::,~~~,', '?v=&seats=%ZZ', `?lines=${'a:1,'.repeat(500)}`, '?keys=split.1', '?seats=violin&keys=1e9'];
    for (const j of junk) expect(() => formatAddress(at(`/orchestra${j.startsWith('?') ? j : `?${j}`}`))).not.toThrow();
    expect(at(`/orchestra?seats=violin&lines=${'a:1,'.repeat(500)}`).orchestra!.lines!.length).toBe(128);
  });
});

describe('a piece’s own address: /symphony', () => {
  const tm = PIECE_PATHS.symphony;
  const seats = ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'timpani', 'violin', 'violin', 'viola', 'cello', 'bass'];
  /** the piece's lines as the ensemble knows them once its file is loaded: each on its own seat */
  const lines: LineRule[] = ['Flute~73', 'Oboe~68', 'Clarinet~71', 'Bassoon~70', 'Horn~60', 'Trumpet~56', 'Trombone~57', 'Timpani~47', 'Violin I~40', 'Violin II~40', 'Viola~41', 'Cello~42', 'Double Bass~43'].map((x, i) => ({ name: x.split('~')[0], program: Number(x.split('~')[1]), seats: [i] }));

  it('opens Toward Morning’s orchestra, thirteen seats, with the piece named; the look, the expression and the keys are still the address’s', () => {
    expect(tm.id).toBe('toward-morning');
    const a = at('/symphony');
    expect(a).toEqual({ ...emptyAddress(), piece: 'toward-morning', orchestra: { seats, lines: null, keys: null } });
    expect(tabOf(a)).toBe('orchestra');
    // as loosely as any path: a capital, a slash after it
    expect(at('/Symphony/')).toEqual(a);
    const b = at('/symphony?view=3d&expr=off&keys=9.10&debug');
    expect(b).toEqual({ ...a, look: '3d', expr: false, orchestra: { seats, lines: null, keys: [8, 9] }, rest: ['debug'] });
    expect(formatAddress(b)).toBe('/symphony?keys=9.10&view=3d&expr=off&debug');
    // seats in its query are not read: the address is the piece's orchestra
    expect(at('/symphony?v=1&seats=violin,cello').orchestra!.seats).toEqual(seats);
    // an Orchestra address names no piece
    expect(at('/orchestra').piece).toBe(null);
    expect(at(THIRTEEN).piece).toBe(null);
  });

  it('is written for as long as the piece is on its own orchestra as it came: before its file has come, once loaded, with the keys chosen; reorganised, the Orchestra’s own address', () => {
    const own = (o: Partial<Address> = {}): Address => ({ ...emptyAddress(), piece: 'toward-morning', orchestra: { seats: seats as never, lines: null, keys: null }, ...o });
    expect(formatAddress(own())).toBe('/symphony');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: '2d', expr: true }))).toBe('/symphony?view=2d&expr=on');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: 'split' } }))).toBe('/symphony?keys=split');
    expect(ownSetup({ seats: seats as never, lines, keys: [0] }, tm)).toBe(true);
    // the same orchestra with no piece, or another's: the Orchestra's address (it is THIRTEEN, the preset)
    const general = formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: null });
    expect(general).toBe(THIRTEEN);
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: 'beethoven5-i' })).toBe(THIRTEEN);
    // a line moved to another seat, a line silenced, an instrument off the stage: no longer the piece's own
    const moved = lines.map((r, i) => (i === 0 ? { ...r, seats: [1] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).toMatch(/^\/orchestra\?v=1&seats=flute,oboe,.*&lines=Flute~73:2,/);
    const silent = lines.map((r, i) => (i === 7 ? { ...r, seats: [] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: silent, keys: null } }))).toMatch(/Timpani~47:-/);
    expect(formatAddress(own({ orchestra: { seats: seats.slice(0, 12) as never, lines: null, keys: null } }))).toBe(`/orchestra?v=1&seats=${seats.slice(0, 12).join(',')}`);
    expect(ownSetup({ seats: [...seats.slice(1), 'flute'] as never, lines: null, keys: null }, tm)).toBe(false);
    expect(ownSetup({ seats: seats as never, lines: lines.slice(0, 12), keys: null }, tm)).toBe(false);
  });
});

describe('a piece’s own address: /everything', () => {
  const es = PIECE_PATHS.everything;
  const seats = ['flute', 'clarinet', 'horn', 'glockenspiel', 'harp', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'];
  /** the piece's lines as the ensemble knows them once its file is loaded: each on its own seat */
  const lines: LineRule[] = ['Flute~73', 'Clarinet~71', 'Horn~60', 'Glockenspiel~9', 'Harp~46', 'Grand Piano~0', 'Violin I~40', 'Violin II~40', 'Viola~41', 'Cello~42', 'Double Bass~43'].map((x, i) => ({ name: x.split('~')[0], program: Number(x.split('~')[1]), seats: [i] }));

  it('opens Everything So Far’s orchestra, eleven seats, with the piece named; the look, the expression and the keys are still the address’s', () => {
    expect(es.id).toBe('everything-so-far');
    const a = at('/everything');
    expect(a).toEqual({ ...emptyAddress(), piece: 'everything-so-far', orchestra: { seats, lines: null, keys: null } });
    expect(tabOf(a)).toBe('orchestra');
    expect(at('/Everything/')).toEqual(a);
    const b = at('/everything?view=3d&expr=off&keys=6&debug');
    expect(b).toEqual({ ...a, look: '3d', expr: false, orchestra: { seats, lines: null, keys: [5] }, rest: ['debug'] });
    expect(formatAddress(b)).toBe('/everything?keys=6&view=3d&expr=off&debug');
    // seats in its query are not read: the address is the piece's orchestra
    expect(at('/everything?v=1&seats=violin,cello').orchestra!.seats).toEqual(seats);
    // the other piece's address is still its own
    expect(at('/symphony').piece).toBe('toward-morning');
    expect(at(ELEVEN).piece).toBe(null);
  });

  it('is written for as long as the piece is on its own orchestra as it came; reorganised, the Orchestra’s own address', () => {
    const own = (o: Partial<Address> = {}): Address => ({ ...emptyAddress(), piece: 'everything-so-far', orchestra: { seats: seats as never, lines: null, keys: null }, ...o });
    expect(formatAddress(own())).toBe('/everything');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: '2d', expr: true }))).toBe('/everything?view=2d&expr=on');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: 'split' } }))).toBe('/everything?keys=split');
    expect(ownSetup({ seats: seats as never, lines, keys: [5] }, es)).toBe(true);
    // the same orchestra with no piece, or another's: the Orchestra's address (it is ELEVEN, the preset)
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: null })).toBe(ELEVEN);
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: 'toward-morning' })).toBe(ELEVEN);
    // a line moved to another seat, a line silenced, an instrument off the stage: no longer the piece's own
    const moved = lines.map((r, i) => (i === 0 ? { ...r, seats: [1] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).toMatch(/^\/orchestra\?v=1&seats=flute,clarinet,.*&lines=Flute~73:2,/);
    const silent = lines.map((r, i) => (i === 3 ? { ...r, seats: [] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: silent, keys: null } }))).toMatch(/Glockenspiel~9:-/);
    expect(formatAddress(own({ orchestra: { seats: seats.slice(0, 10) as never, lines: null, keys: null } }))).toBe(`/orchestra?v=1&seats=${seats.slice(0, 10).join(',')}`);
    expect(ownSetup({ seats: [...seats.slice(1), 'flute'] as never, lines: null, keys: null }, es)).toBe(false);
    expect(ownSetup({ seats: seats as never, lines: lines.slice(0, 10), keys: null }, es)).toBe(false);
    // Toward Morning's thirteen are not this piece's orchestra
    expect(ownSetup({ seats: PIECE_PATHS.symphony.parts.map((q) => q.voice), lines: null, keys: null }, es)).toBe(false);
  });
});

describe('a piece’s own address: /passiton', () => {
  const po = PIECE_PATHS.passiton;
  const seats = ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'tuba', 'timpani', 'glockenspiel', 'harp', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'];
  /** the piece's lines as the ensemble knows them once its file is loaded: each on its own seat */
  const lines: LineRule[] = ['Flute~73', 'Oboe~68', 'Clarinet~71', 'Bassoon~70', 'Horn~60', 'Trumpet~56', 'Trombone~57', 'Tuba~58', 'Timpani~47', 'Glockenspiel~9', 'Harp~46', 'Grand Piano~0', 'Violin I~40', 'Violin II~40', 'Viola~41', 'Cello~42', 'Double Bass~43'].map((x, i) => ({ name: x.split('~')[0], program: Number(x.split('~')[1]), seats: [i] }));

  it('opens Pass It On’s orchestra, seventeen seats, with the piece named; the look, the expression and the keys are still the address’s', () => {
    expect(po.id).toBe('pass-it-on');
    const a = at('/passiton');
    expect(a).toEqual({ ...emptyAddress(), piece: 'pass-it-on', orchestra: { seats, lines: null, keys: null } });
    expect(tabOf(a)).toBe('orchestra');
    expect(at('/PassItOn/')).toEqual(a);
    const b = at('/passiton?view=3d&expr=off&keys=12&debug');
    expect(b).toEqual({ ...a, look: '3d', expr: false, orchestra: { seats, lines: null, keys: [11] }, rest: ['debug'] });
    expect(formatAddress(b)).toBe('/passiton?keys=12&view=3d&expr=off&debug');
    // seats in its query are not read: the address is the piece's orchestra
    expect(at('/passiton?v=1&seats=violin,cello').orchestra!.seats).toEqual(seats);
    // the other pieces' addresses are still their own
    expect(at('/symphony').piece).toBe('toward-morning');
    expect(at('/everything').piece).toBe('everything-so-far');
    expect(at(SEVENTEEN).piece).toBe(null);
    expect(at(SEVENTEEN).orchestra!.seats).toEqual(seats);
  });

  it('is written for as long as the piece is on its own orchestra as it came; reorganised, the Orchestra’s own address', () => {
    const own = (o: Partial<Address> = {}): Address => ({ ...emptyAddress(), piece: 'pass-it-on', orchestra: { seats: seats as never, lines: null, keys: null }, ...o });
    expect(formatAddress(own())).toBe('/passiton');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: 'vector', expr: true }))).toBe('/passiton?view=vector&expr=on');
    expect(ownSetup({ seats: seats as never, lines, keys: [11] }, po)).toBe(true);
    // the same orchestra with no piece, or another's: the Orchestra's address (it is SEVENTEEN, the preset)
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: null })).toBe(SEVENTEEN);
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: 'everything-so-far' })).toBe(SEVENTEEN);
    // a line moved to another seat, a line silenced, an instrument off the stage: no longer the piece's own
    const moved = lines.map((r, i) => (i === 7 ? { ...r, seats: [6] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).toMatch(/^\/orchestra\?v=1&seats=flute,oboe,.*Tuba~58:7,/);
    const silent = lines.map((r, i) => (i === 9 ? { ...r, seats: [] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: silent, keys: null } }))).toMatch(/Glockenspiel~9:-/);
    expect(formatAddress(own({ orchestra: { seats: seats.slice(0, 16) as never, lines: null, keys: null } }))).toBe(`/orchestra?v=1&seats=${seats.slice(0, 16).join(',')}`);
    expect(ownSetup({ seats: seats as never, lines: lines.slice(0, 16), keys: null }, po)).toBe(false);
    // the other pieces' orchestras are not this one's, nor this one theirs
    expect(ownSetup({ seats: PIECE_PATHS.symphony.parts.map((q) => q.voice), lines: null, keys: null }, po)).toBe(false);
    expect(ownSetup({ seats: seats as never, lines: null, keys: null }, PIECE_PATHS.everything)).toBe(false);
  });
});

describe('a piece’s own address: /tango', () => {
  const po = PIECE_PATHS.tango;
  const seats = ['oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'grand', 'violin', 'violin', 'viola', 'cello', 'bass'];
  /** the piece's lines as the ensemble knows them once its file is loaded: each on its own seat */
  const lines: LineRule[] = ['Oboe~68', 'Clarinet~71', 'Bassoon~70', 'Horn~60', 'Trumpet~56', 'Trombone~57', 'Grand Piano~0', 'Violin I~40', 'Violin II~40', 'Viola~41', 'Cello~42', 'Double Bass~43'].map((x, i) => ({ name: x.split('~')[0], program: Number(x.split('~')[1]), seats: [i] }));

  it('opens After You’s orchestra, twelve seats, with the piece named; the look, the expression and the keys are still the address’s', () => {
    expect(po.id).toBe('after-you');
    const a = at('/tango');
    expect(a).toEqual({ ...emptyAddress(), piece: 'after-you', orchestra: { seats, lines: null, keys: null } });
    expect(tabOf(a)).toBe('orchestra');
    expect(at('/Tango/')).toEqual(a);
    const b = at('/tango?view=3d&expr=off&keys=7&debug');
    expect(b).toEqual({ ...a, look: '3d', expr: false, orchestra: { seats, lines: null, keys: [6] }, rest: ['debug'] });
    expect(formatAddress(b)).toBe('/tango?keys=7&view=3d&expr=off&debug');
    // seats in its query are not read: the address is the piece's orchestra
    expect(at('/tango?v=1&seats=violin,cello').orchestra!.seats).toEqual(seats);
    // the other pieces' addresses are still their own
    expect(at('/symphony').piece).toBe('toward-morning');
    expect(at('/everything').piece).toBe('everything-so-far');
    expect(at('/passiton').piece).toBe('pass-it-on');
    expect(at(TWELVE).piece).toBe(null);
    expect(at(TWELVE).orchestra!.seats).toEqual(seats);
  });

  it('is written for as long as the piece is on its own orchestra as it came; reorganised, the Orchestra’s own address', () => {
    const own = (o: Partial<Address> = {}): Address => ({ ...emptyAddress(), piece: 'after-you', orchestra: { seats: seats as never, lines: null, keys: null }, ...o });
    expect(formatAddress(own())).toBe('/tango');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: 'vector', expr: true }))).toBe('/tango?view=vector&expr=on');
    expect(ownSetup({ seats: seats as never, lines, keys: [6] }, po)).toBe(true);
    // the same orchestra with no piece, or another's: the Orchestra's address (it is TWELVE, the preset)
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: null })).toBe(TWELVE);
    expect(formatAddress({ ...own({ orchestra: { seats: seats as never, lines, keys: null } }), piece: 'pass-it-on' })).toBe(TWELVE);
    // a line moved to another seat, a line silenced, an instrument off the stage: no longer the piece's own
    const moved = lines.map((r, i) => (i === 5 ? { ...r, seats: [4] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).toMatch(/^\/orchestra\?v=1&seats=oboe,clarinet,.*Trombone~57:5,/);
    const silent = lines.map((r, i) => (i === 4 ? { ...r, seats: [] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: silent, keys: null } }))).toMatch(/Trumpet~56:-/);
    expect(formatAddress(own({ orchestra: { seats: seats.slice(0, 11) as never, lines: null, keys: null } }))).toBe(`/orchestra?v=1&seats=${seats.slice(0, 11).join(',')}`);
    expect(ownSetup({ seats: seats as never, lines: lines.slice(0, 11), keys: null }, po)).toBe(false);
    // the other pieces' orchestras are not this one's, nor this one theirs
    expect(ownSetup({ seats: PIECE_PATHS.symphony.parts.map((q) => q.voice), lines: null, keys: null }, po)).toBe(false);
    expect(ownSetup({ seats: seats as never, lines: null, keys: null }, PIECE_PATHS.passiton)).toBe(false);
  });
});

// Two parameters no control sets (look.ts): keys=0, no keys on the screen; ui=0, the stage and nothing
// else (the keys stay under a piano drawn flat; keys=1 keeps them on one instrument). Each is read on any
// address and written back on every one, so the page keeps it as it goes.
describe('keys=0 and ui=0: less of the page round the stage', () => {
  it('keys=0 on an instrument, the Orchestra, a piece and a page; with the look, in either order', () => {
    expect(at('/piano').keysOff).toBe(false);
    for (const url of ['/piano?keys=0', '/violin?view=3d&keys=0', '/symphony?view=3d&keys=0', '/symphony?keys=0&view=3d', '/orchestra?keys=0', '/notes?keys=0', '/?keys=0']) expect(at(url).keysOff, url).toBe(true);
    expect(formatAddress(at('/piano?keys=0'))).toBe('/piano?keys=0');
    expect(formatAddress(at('/piano/upright?view=3d&keys=0'))).toBe('/piano/upright?keys=0&view=3d');
    expect(formatAddress(at('/violin?view=vector&keys=0'))).toBe('/violin?keys=0&view=vector');
    expect(formatAddress(at('/notes?keys=0'))).toBe('/notes?keys=0');
    // (a piece's own address stays its own)
    const sym = at('/symphony?view=3d&keys=0');
    expect(sym.piece).toBe('toward-morning');
    expect(sym.orchestra?.keys).toBeNull();
    expect(formatAddress(sym)).toBe('/symphony?keys=0&view=3d');
    // the address is not the app's parameter left over: it is read, not kept as written
    expect(at('/piano?keys=0').rest).toEqual([]);
  });

  it('the Orchestra’s keys are still chosen beside it: a 0 among the seats (they count from 1)', () => {
    const a = at(`${QUINTET}&keys=0.1.3`);
    expect(a.keysOff).toBe(true);
    expect(a.orchestra?.keys).toEqual([0, 2]);
    expect(formatAddress(a).endsWith('&keys=0.1.3')).toBe(true);
    const split = at('/orchestra?v=1&seats=violin,cello&keys=0.split');
    expect(split.keysOff).toBe(true);
    expect(split.orchestra?.keys).toBe('split');
    expect(formatAddress(split)).toBe('/orchestra?v=1&seats=violin,cello&keys=0.split');
    // without the 0 the keys are on the screen, as ever
    const shown = at(`${QUINTET}&keys=1.3`);
    expect(shown.keysOff).toBe(false);
    expect(shown.orchestra?.keys).toEqual([0, 2]);
    expect(formatAddress(shown)).not.toContain('keys=0');
    // a piece's address, its keys chosen
    const sym = at('/symphony?keys=0.9');
    expect(sym.keysOff).toBe(true);
    expect(sym.orchestra?.keys).toEqual([8]);
    expect(formatAddress(sym)).toBe('/symphony?keys=0.9');
  });

  it('ui=0 on any address, beside every other parameter; anything else is not it', () => {
    for (const url of ['/piano?ui=0', '/symphony?view=3d&ui=0', '/orchestra?ui=off', '/notes?ui=0']) expect(at(url).uiOff, url).toBe(true);
    for (const url of ['/piano', '/piano?ui=1', '/piano?ui=', '/piano?ui=on']) expect(at(url).uiOff, url).toBe(false);
    expect(formatAddress(at('/symphony?view=3d&ui=0'))).toBe('/symphony?view=3d&ui=0');
    expect(formatAddress(at('/symphony?ui=0&view=3d&expr=off'))).toBe('/symphony?view=3d&expr=off&ui=0');
    expect(formatAddress(at('/piano/upright?ui=0&view=3d&debug'))).toBe('/piano/upright?view=3d&ui=0&debug');
    expect(formatAddress(at('/cello?ui=0&keys=0'))).toBe('/cello?keys=0&ui=0');
    expect(formatAddress(at('/notes?ui=0'))).toBe('/notes?ui=0');
    expect(at('/piano?ui=0').rest).toEqual([]);
    // the setup of an Orchestra is read as ever beside it
    const q = at(`${QUINTET}&ui=0`);
    expect(q.orchestra?.seats).toEqual(['violin', 'violin', 'viola', 'cello', 'bass']);
    expect(formatAddress(q).endsWith('&ui=0')).toBe(true);
  });

  it('keys=1 on an instrument’s address: the keys with ui=0 too; on the Orchestra’s and a piece’s, 1 is still a seat', () => {
    for (const url of ['/piano?ui=0&keys=1', '/piano?keys=on&ui=0', '/violin?view=3d&keys=1', '/piano/upright?keys=1', '/notes?keys=1', '/?keys=1']) {
      const a = at(url);
      expect(a.keysOn, url).toBe(true);
      expect(a.keysOff, url).toBe(false);
      expect(a.orchestra, url).toBeNull();
      expect(a.rest, url).toEqual([]);
    }
    for (const url of ['/piano', '/piano?ui=0', '/piano?keys=', '/piano?keys=2', '/piano?keys=off']) expect(at(url).keysOn, url).toBe(false);
    // written back as 1, beside the look and ui=0, in the order the others are
    expect(formatAddress(at('/piano?ui=0&keys=1'))).toBe('/piano?keys=1&ui=0');
    expect(formatAddress(at('/piano?keys=on&view=3d&ui=0'))).toBe('/piano?keys=1&view=3d&ui=0');
    expect(formatAddress(at('/violin?ui=0&view=vector&keys=1'))).toBe('/violin?keys=1&view=vector&ui=0');
    expect(formatAddress(at('/notes?keys=1'))).toBe('/notes?keys=1');
    // the 0 is stronger: keys=0.1 is no keys
    expect(at('/piano?keys=0.1&ui=0')).toMatchObject({ keysOff: true, keysOn: false });
    expect(formatAddress(at('/piano?keys=0.1&ui=0'))).toBe('/piano?keys=0&ui=0');
    // the Orchestra counts its seats from 1: keys=1 is the first seat's, as ever
    const q = at(`${QUINTET}&keys=1&ui=0`);
    expect(q.keysOn).toBe(false);
    expect(q.orchestra?.keys).toEqual([0]);
    expect(formatAddress(q)).toBe(`${QUINTET}&keys=1&ui=0`);
    const sym = at('/symphony?keys=1&ui=0');
    expect(sym.keysOn).toBe(false);
    expect(sym.orchestra?.keys).toEqual([0]);
    expect(formatAddress(sym)).toBe('/symphony?keys=1&ui=0');
    // an Orchestra on the stage with the page's keys=1: not written there (it would be a seat)
    const orch: Address = { ...emptyAddress(), orchestra: { seats: ['violin', 'cello'], lines: null, keys: null }, keysOn: true, uiOff: true };
    expect(formatAddress(orch)).toBe('/orchestra?v=1&seats=violin,cello&ui=0');
    expect(parseAddress('/orchestra', '?v=1&seats=violin,cello&ui=0').orchestra?.keys).toBeNull();
  });

  it('the keys on the screen: with the page round the stage always; with ui=0 under a piano drawn flat, or as keys=1 asks; never with keys=0', () => {
    const on = (o: Partial<Parameters<typeof keysOnScreen>[0]>) => keysOnScreen({ keys: true, ui: true, keysOn: false, solo: 'piano', look: '2d', ...o });
    // the page as it is: the keys, under every instrument and the Orchestra, in every look
    for (const solo of ['piano', 'violin', 'harp', null] as const) for (const look of ['2d', 'vector', '3d'] as const) expect(on({ solo, look }), `${solo} ${look}`).toBe(true);
    // ui=0: the 2D pianos keep them (both styles); the 3D piano, another instrument and the Orchestra do not
    expect(on({ ui: false, look: '2d' })).toBe(true);
    expect(on({ ui: false, look: 'vector' })).toBe(true);
    expect(on({ ui: false, look: '3d' })).toBe(false);
    for (const solo of ['violin', 'cello', 'harp', 'glockenspiel', 'timpani'] as const) expect(on({ ui: false, solo }), solo).toBe(false);
    expect(on({ ui: false, solo: null })).toBe(false);
    // keys=1: one instrument keeps them, in any look; the Orchestra does not (its 1 is a seat)
    expect(on({ ui: false, look: '3d', keysOn: true })).toBe(true);
    expect(on({ ui: false, solo: 'violin', keysOn: true })).toBe(true);
    expect(on({ ui: false, solo: null, keysOn: true })).toBe(false);
    // keys=0: never
    for (const ui of [true, false]) for (const look of ['2d', 'vector', '3d'] as const) expect(on({ keys: false, ui, look, keysOn: true })).toBe(false);
  });
});

describe('a piece’s own address: /seeds', () => {
  const sd = PIECE_PATHS.seeds;
  const seats = ['flute', 'clarinet', 'horn', 'glockenspiel', 'harp', 'grand', 'violin', 'viola', 'cello', 'bass'];
  const lines: LineRule[] = ['Flute~73', 'Clarinet~71', 'Horn~60', 'Glockenspiel~9', 'Harp~46', 'Piano~0', 'Violin~40', 'Viola~41', 'Cello~42', 'Double Bass~43'].map((x, i) => ({ name: x.split('~')[0], program: Number(x.split('~')[1]), seats: [i] }));

  it('opens the ten of Seeds with the piece named, and the seed the address carries: the word, cleaned; none, none (a new one is taken)', () => {
    expect(sd.id).toBe('seeds');
    const a = at('/seeds');
    expect(a).toEqual({ ...emptyAddress(), piece: 'seeds', seed: null, orchestra: { seats, lines: null, keys: null } });
    expect(tabOf(a)).toBe('orchestra');
    const b = at('/seeds?seed=kelumo&view=3d&expr=off&keys=6&debug');
    expect(b).toEqual({ ...a, seed: 'kelumo', look: '3d', expr: false, orchestra: { seats, lines: null, keys: [5] }, rest: ['debug'] });
    expect(formatAddress(b)).toBe('/seeds?seed=kelumo&keys=6&view=3d&expr=off&debug');
    // any word: lower case, letters, digits and hyphens, 24 at most; what is none of those is no seed
    expect(at('/seeds?seed=Stephen+Wu').seed).toBe('stephenwu');
    expect(at('/seeds?seed=2026-11-15').seed).toBe('2026-11-15');
    expect(at(`/seeds?seed=${'x'.repeat(60)}`).seed).toBe('x'.repeat(24));
    expect(at('/seeds?seed=%E2%99%AA').seed).toBe(null);
    expect(at('/seeds?seed=').seed).toBe(null);
    // a moment of a seed: whole seconds, with its seed (with none there is no moment to be at)
    expect(at('/seeds?seed=kelumo&at=754').at).toBe(754);
    expect(formatAddress(at('/seeds?seed=kelumo&at=754&view=3d'))).toBe('/seeds?seed=kelumo&at=754&view=3d');
    for (const bad of ['0', '-5', '12.5', 'soon', '99999999', '']) expect(at(`/seeds?seed=kelumo&at=${bad}`).at, bad).toBe(null);
    expect(at('/seeds?at=754').at).toBe(null);
    expect(at('/seeds?at=754').rest).toEqual([]);
    expect(at('/tango?at=754').rest).toEqual(['at=754']);
    // a seed is the seeds': on any other address the word is not the app's, and is kept as written
    expect(at('/tango?seed=kelumo')).toEqual({ ...at('/tango'), rest: ['seed=kelumo'] });
    expect(at('/violin?seed=kelumo').rest).toEqual(['seed=kelumo']);
    expect(at('/violin?seed=kelumo').seed).toBe(null);
    // the other pieces' addresses are still their own
    expect(at('/tango').piece).toBe('after-you');
    expect(at('/symphony').seed).toBe(null);
  });

  it('is written with its seed for as long as the piece is on its own ten as they came; reorganised, the Orchestra’s own address, with no seed', () => {
    const own = (o: Partial<Address> = {}): Address => ({ ...emptyAddress(), piece: 'seeds', seed: 'kelumo', orchestra: { seats: seats as never, lines: null, keys: null }, ...o });
    expect(formatAddress(own())).toBe('/seeds?seed=kelumo');
    expect(formatAddress(own({ seed: null }))).toBe('/seeds');
    expect(formatAddress(own({ at: 754.9 }))).toBe('/seeds?seed=kelumo&at=754');
    expect(formatAddress(own({ seed: null, at: 754 }))).toBe('/seeds');
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: 'vector', expr: true }))).toBe('/seeds?seed=kelumo&view=vector&expr=on');
    expect(formatAddress(own({ uiOff: true, keysOff: true, look: '3d' }))).toBe('/seeds?seed=kelumo&keys=0&view=3d&ui=0');
    expect(ownSetup({ seats: seats as never, lines, keys: [5] }, sd)).toBe(true);
    // it round-trips
    const url = formatAddress(own({ orchestra: { seats: seats as never, lines, keys: null }, look: '3d', expr: true }));
    expect(formatAddress({ ...at(url), orchestra: { seats: seats as never, lines, keys: null } })).toBe(url);
    // a line moved, an instrument off the stage: the Orchestra's address (a seed is the piece's, not a lineup's)
    const moved = lines.map((r, i) => (i === 0 ? { ...r, seats: [1] } : r));
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).toMatch(/^\/orchestra\?v=1&seats=flute,clarinet,horn,glockenspiel,harp,grand,violin,viola,cello,bass&lines=Flute~73:2,/);
    expect(formatAddress(own({ orchestra: { seats: seats as never, lines: moved, keys: null } }))).not.toMatch(/seed/);
    expect(formatAddress(own({ orchestra: { seats: seats.slice(0, 9) as never, lines: null, keys: null } }))).toBe(`/orchestra?v=1&seats=${seats.slice(0, 9).join(',')}`);
    // the same ten with another piece or none: not the seeds' address
    expect(formatAddress({ ...own(), piece: null })).toBe(`/orchestra?v=1&seats=${seats.join(',')}`);
    // the other pieces' orchestras are not this one's
    expect(ownSetup({ seats: PIECE_PATHS.everything.parts.map((q) => q.voice), lines: null, keys: null }, sd)).toBe(false);
    expect(ownSetup({ seats: seats as never, lines: null, keys: null }, PIECE_PATHS.everything)).toBe(false);
  });
});

describe('a piece’s own address: /soundings', () => {
  it('keeps its address with all fourteen lines in place, until a horn takes the other horn’s line', () => {
    const pc = PIECE_PATHS.soundings;
    const seats = pc.parts.map((p) => p.voice);
    const a = at('/soundings?keys=5&view=3d&expr=off');
    expect(a.piece).toBe('soundings');
    expect(a.orchestra!.seats).toEqual(seats);
    expect(seats).toHaveLength(14);
    const lines = seats.map((name, i) => ({ name, program: -1, seats: [i] }));
    a.orchestra!.lines = lines;
    expect(formatAddress(a)).toBe('/soundings?keys=5&view=3d&expr=off');
    lines[4].seats = [5];
    expect(formatAddress(a)).toMatch(/^\/orchestra\?v=1&seats=/);
    expect(at(formatAddress(a)).orchestra!.lines![4].seats).toEqual([5]);
  });
});

describe('a piece’s own address: /falsework', () => {
  it('keeps its address with all nineteen lines in place, until the volute is sent home', () => {
    const pc = PIECE_PATHS.falsework;
    const seats = pc.parts.map((p) => p.voice);
    const a = at('/falsework?view=vector&expr=off');
    expect(a.piece).toBe('falsework');
    expect(a.orchestra!.seats).toEqual(seats);
    expect(seats).toHaveLength(19);
    a.orchestra!.lines = seats.map((name, i) => ({ name, program: -1, seats: [i] }));
    expect(formatAddress(a)).toBe('/falsework?view=vector&expr=off');
    a.orchestra!.seats = seats.slice(0, 18);
    a.orchestra!.lines = a.orchestra!.lines.map((l, i) => (i === 18 ? { ...l, seats: [] } : l));
    expect(formatAddress(a)).toMatch(/^\/orchestra\?v=1&seats=/);
    expect(at(formatAddress(a)).orchestra!.seats).toEqual(seats.slice(0, 18));
  });
});
