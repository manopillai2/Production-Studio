// Recall of the clipping gate against the reviewed v3 problems.   node recall.mjs <report.json> [ground-truth.json]
import fs from 'node:fs';
const [, , rep, gtFile = new URL('./ground-truth.json', import.meta.url)] = process.argv;
const R = JSON.parse(fs.readFileSync(rep, 'utf8')); const GT = JSON.parse(fs.readFileSync(gtFile, 'utf8'));
const m = (pat, name) => pat === '*' || pat.split('|').some((p) => p === name || (p === 'set' && (name === 'set' || name === 'ground')));
const rows = []; let vis = 0, hid = 0, miss = 0;
for (const g of GT) {
  const hits = R.findings.filter((f) => f.to >= g.from - 0.25 && f.from <= g.to + 0.25 && ((m(g.who[0], f.a) && m(g.who[1], f.b)) || (m(g.who[0], f.b) && m(g.who[1], f.a))));
  const v = hits.filter((f) => f.visible); const best = (v.length ? v : hits).sort((a, b) => b.depthCm - a.depthCm)[0];
  const st = v.length ? 'VISIBLE' : hits.length ? 'hidden only' : 'MISSED'; if (v.length) vis++; else if (hits.length) hid++; else miss++;
  rows.push(`| ${g.id} | ${g.from}-${g.to} | ${g.what} | ${st} | ${best ? `${best.a} ${best.aPart} / ${best.b} ${best.bPart} ${best.depthCm} cm, ${best.severity}, s${best.shot} ${best.from}-${best.to}` : ''} | ${hits.length} |`);
}
console.log('| id | time | item | result | best finding | findings |\n|---|---|---|---|---|---|\n' + rows.join('\n'));
console.log(`\nvisible ${vis}, hidden only ${hid}, missed ${miss} of ${GT.length}`);
