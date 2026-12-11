// Narration quality gate + selective regeneration for generative local speech models (user order, 10 Dec 2026).
// gate.py judges each generated passage (missing sentence or words, repeats, numbers, names, truncation, stalls, voice change, artefacts) as pass / review / fail.
// Only "fail" passages are regenerated, with a new seed, at most cfg.gateRetries times (default 2). If a passage still fails it is split ONCE into two halves at a
// sentence boundary (never smaller than a sentence, never single words) and the halves are generated and joined. The best-scoring take is kept; the first take is
// kept as *.try0.wav. The approved script is never changed. "review" findings and any remaining "fail" go to gate-report.json for a person to listen to.
import fs from 'node:fs';
import path from 'node:path';
import { FFMPEG, ROOT, exists, log, readJson, run, writeJson } from '../util.mjs';

const venvPy = (v) => path.join(ROOT, v, 'Scripts', 'python.exe');
async function gate(dir, tag, blocks, ref) {
  const spec = path.join(dir, `gate-in-${tag}.json`); const out = path.join(dir, `gate-out-${tag}.json`);
  writeJson(spec, { blocks, ref_f0: ref || null, out });
  await run(venvPy('.venv-svc'), [path.join(ROOT, 'engine', 'tts', 'gate.py'), spec], { inherit: true });
  return readJson(out);
}
const sentences = (t) => t.split(/(?<=[.?!][”"]?)\s+/).map((s) => s.trim()).filter(Boolean);

export async function qualityGate({ story, cfg, dir, jobs, generate }) {
  const names = story.gateNames || story.keepWords || []; const max = cfg.generative ? (story.gateRetries ?? cfg.gateRetries ?? 2) : 0;
  const B = (j, wav = j.wav) => ({ id: j.id, wav, text: j.text, names });
  const first = await gate(dir, 'try0', jobs.map((j) => B(j))); const ref = first.ref_f0;
  const best = new Map(first.blocks.map((b) => [b.id, { ...b, take: 'try0' }])); const history = first.blocks.map((b) => ({ id: b.id, take: 'try0', verdict: b.verdict, score: b.score, issues: b.issues.map((i) => i.kind) }));
  const failing = () => jobs.filter((j) => best.get(j.id).verdict === 'fail');
  const consider = (r, take) => { for (const b of r.blocks) { history.push({ id: b.id, take, verdict: b.verdict, score: b.score, issues: b.issues.map((i) => i.kind) }); const cur = best.get(b.id); const rank = { pass: 2, review: 1, fail: 0 }; if (rank[b.verdict] > rank[cur.verdict] || (rank[b.verdict] === rank[cur.verdict] && b.score > cur.score)) best.set(b.id, { ...b, take }); } };
  for (let t = 1; t <= max && failing().length; t++) {
    const again = failing().map((j) => ({ ...j, seed: (j.seed || 1000) + t * 7919, wav: j.wav.replace(/\.wav$/, `.try${t}.wav`) }));
    log(`gate: regenerating ${again.length} failed passage(s), attempt ${t} of ${max}: blocks ${again.map((j) => j.id).join(', ')}`);
    await generate(again); consider(await gate(dir, `try${t}`, again.map((j) => B(j)), ref), `try${t}`);
  }
  if (max) for (const j of failing()) {          // last resort: two smaller, semantically complete passages
    const ss = sentences(j.text); if (ss.length < 2) continue;
    let k = 1, bestGap = Infinity; const total = j.text.length; for (let i = 1, acc = 0; i < ss.length; i++) { acc += ss[i - 1].length + 1; if (Math.abs(acc - total / 2) < bestGap) { bestGap = Math.abs(acc - total / 2); k = i; } }
    const parts = [ss.slice(0, k).join(' '), ss.slice(k).join(' ')].map((text, n) => ({ ...j, text, seed: (j.seed || 1000) + 31337 + n, wav: j.wav.replace(/\.wav$/, `.split${n}.wav`) }));
    log(`gate: block ${j.id} still fails: generating it as two smaller passages (split after sentence ${k} of ${ss.length})`);
    await generate(parts); const joined = j.wav.replace(/\.wav$/, '.split.wav');
    await run(FFMPEG, ['-y', '-i', parts[0].wav, '-i', parts[1].wav, '-filter_complex', '[0]apad=pad_dur=0.28[a];[a][1]concat=n=2:v=0:a=1', joined]);
    consider(await gate(dir, `split-${j.id}`, [B(j, joined)], ref), 'split');
  }
  for (const j of jobs) {                       // adopt the best take as the block's audio; keep the first take
    const b = best.get(j.id); if (b.take === 'try0') continue;
    const keep = j.wav.replace(/\.wav$/, '.try0.wav'); if (!exists(keep)) fs.copyFileSync(j.wav, keep);
    fs.copyFileSync(b.wav, j.wav);
  }
  const report = { made: new Date().toISOString(), retries_allowed: max, ref_f0: ref, blocks: jobs.map((j) => { const b = best.get(j.id); return { id: j.id, verdict: b.verdict, take_used: b.take, score: b.score, f0_median_hz: b.f0_median_hz, duration_s: b.duration_s, numbers_expected: b.numbers_expected, numbers_heard: b.numbers_heard, issues: b.issues, transcript: b.transcript }; }), history,
    note: 'pass = no sign of a problem; review = uncertain (the recogniser is weak on colloquial Tamil), a person should listen; fail = strong evidence after all retries. The gate never judges whether the speech sounds natural.' };
  writeJson(path.join(dir, 'gate-report.json'), report);
  const c = (v) => report.blocks.filter((b) => b.verdict === v).map((b) => b.id);
  log(`gate: pass ${c('pass').length}, review ${c('review').length}${c('review').length ? ` (blocks ${c('review').join(', ')})` : ''}, fail ${c('fail').length}${c('fail').length ? ` (blocks ${c('fail').join(', ')}: NEEDS A PERSON)` : ''}; regenerated: ${report.blocks.filter((b) => b.take_used !== 'try0').map((b) => `${b.id}→${b.take_used}`).join(', ') || 'none'}`);
  return report;
}
