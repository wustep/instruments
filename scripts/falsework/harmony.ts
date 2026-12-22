// "Falsework"'s harmony, proof-read: what sounds on every half of a beat, and the places where two parts hold
// notes a semitone (or a minor ninth) apart, which should all be ones that were meant.
//   npx tsx scripts/falsework/harmony.ts [I|II|III|IV] [--all]
import { nm, ORDER, type Tr } from './players.ts';
import { SYMPHONY } from './score.ts';

const which = process.argv[2] ?? '';
for (const m of SYMPHONY) {
  if (which && which !== '--all' && m.name.split('.')[0] !== which) continue;
  console.log(`\n${m.name}`);
  const N = m.notes.filter((n) => n.tr !== 'ti');
  for (let b = m.start; b < m.end; b += 1) {
    const on = N.filter((n) => n.beat <= b + 1e-6 && n.beat + n.len * (n.hold < 1 ? n.hold : 1) > b + 1e-6);
    const pcs = new Map<number, Set<Tr>>();
    for (const n of on) pcs.set(n.p % 12, (pcs.get(n.p % 12) ?? new Set()).add(n.tr));
    const rubs: string[] = [];
    const seen = new Set<string>();
    for (const x of on)
      for (const y of on) {
        const d = y.p - x.p;
        if (d <= 0 || (d !== 1 && d !== 13 && d !== 25) || x.tr === y.tr) continue;
        // held against each other for half a beat or more
        const over = Math.min(x.beat + x.len, y.beat + y.len) - Math.max(x.beat, y.beat);
        if (over < 0.75) continue;
        const key = `${x.p}-${y.p}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rubs.push(`${nm(x.p)}(${[...new Set(on.filter((n) => n.p === x.p).map((n) => n.tr))].join('+')})/${nm(y.p)}(${[...new Set(on.filter((n) => n.p === y.p).map((n) => n.tr))].join('+')})`);
      }
    const bar = Math.floor((b - m.start) / m.num) + 1;
    const beat = ((b - m.start) % m.num) + 1;
    const low = Math.min(...on.map((n) => n.p));
    if (rubs.length || process.argv.includes('--all')) console.log(`  ${bar}.${beat} ${on.length ? `[${[...pcs.keys()].sort((x, y) => ((x - low + 120) % 12) - ((y - low + 120) % 12)).map((p) => nm(p + 60).replace(/\d/, '')).join(' ')}]` : '—'}  ${rubs.join('  ')}`);
  }
}
void ORDER;
