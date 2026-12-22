// "Falsework" on the page: what the app's sheet music (apps/web/src/sheet) reads in the file, against the score.
//   npx tsx scripts/falsework/sheet.ts [file.mid]
import { readFileSync } from 'node:fs';
import { parseMidi } from '../../apps/web/src/midi-file.ts';
import { buildScore, Q } from '../../apps/web/src/sheet/score.ts';
import { partsOf } from '../../apps/web/src/sheet/parts.ts';
import { planOf } from '../../apps/web/src/orchestra/assign.ts';
import { LINEUP, nm, ORDER } from './players.ts';
import { SYMPHONY } from './score.ts';

const buf = readFileSync(process.argv[2] ?? 'apps/web/public/pieces/opus-falsework.mid');
const song = parseMidi(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
const plan = planOf(LINEUP.map((voice, i) => ({ voice, lines: [i] })), song.lines);
const parts = partsOf(song, plan, null);
console.log(`${song.bars?.length} bars; parts: ${parts.map((p) => p.name).join(', ')}`);
for (const [k, tr] of ORDER.entries()) {
  const part = parts.find((p) => p.staves.length && p.staves.every((s) => s.lines.length === 1 && s.lines[0] === k))!;
  const score = buildScore(song, part.staves)!;
  const read = new Map<string, number>();
  for (const bar of score.bars)
    for (const staff of bar.staves)
      for (const e of staff) for (const p of e.pitches) if (!e.tied) read.set(`${e.start}:${p.midi}`, e.len);
  const mine = SYMPHONY.flatMap((m) => m.notes.filter((n) => n.tr === tr));
  let good = 0;
  const bad: string[] = [];
  for (const n of mine) {
    const u = Math.round(n.beat * Q);
    if (read.has(`${u}:${n.p}`)) good++;
    else {
      const m = SYMPHONY.find((x) => n.beat < x.end)!;
      const b = n.beat - m.start;
      const near = [-12, 12, -6, 6, -24, 24].find((d) => read.has(`${u + d}:${n.p}`));
      bad.push(`${m.name.split('.')[0]}:${Math.floor(b / m.num) + 1}.${+((b % m.num) + 1).toFixed(2)} ${nm(n.p)}${near === undefined ? ' ?' : ` ${near > 0 ? '+' : ''}${near / 12}/16`}`);
    }
  }
  console.log(`  ${tr}: ${good} of ${mine.length} where they are written${bad.length ? `; not: ${bad.slice(0, 10).join(', ')}` : ''}`);
}
