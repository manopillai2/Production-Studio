// One audio file set per scene (RULES 9).   node stories-ta/engine/scene-audio.mjs <slug> <from> <to> [--version 1]
// For each scene: build an engine story from script/spoken/scene-NN.txt (the author's words), carry over the author's explicit "Pause: Xs" notes as fixed pauses,
// run narrate + voice (Arun v5, local GPU, quality gate), then export audio/scene-NN/vK/ (wav + mp3 at -16 LUFS, gate report, passages, notes).
// Scenes run one after another (the GPU holds one speech model at a time). A finished scene version is never overwritten.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, FFMPEG, readJson, writeJson, pad, log } from './util.mjs';

const [slug, from, to] = process.argv.slice(2); const version = +(process.argv.includes('--version') ? process.argv[process.argv.indexOf('--version') + 1] : 1);
const SD = path.join(ROOT, 'stories', slug); const norm = (t) => t.replace(/[“”"\s]/g, '');
const cli = (args) => spawnSync('node', [path.join(ROOT, 'engine', 'cli.mjs'), ...args], { stdio: 'inherit' });
const scenes = readJson(path.join(SD, 'script', 'scenes.json')).scenes;
const base = readJson(path.join(SD, 'work', 'engine', 's01', 'story.json'));

for (let n = +from; n <= +to; n++) {
  const sc = scenes.find((s) => s.id === n); const out = path.join(SD, 'audio', `scene-${pad(n)}`, `v${version}`);
  if (fs.existsSync(path.join(out, 'scene-' + pad(n) + '.mp3'))) { log(`scene ${n}: v${version} already exists, skipped`); continue; }
  const es = path.join(SD, 'work', 'engine', `s${pad(n)}`); fs.mkdirSync(path.join(es, 'input'), { recursive: true });
  const rel = `${slug}/work/engine/s${pad(n)}`;
  fs.copyFileSync(path.join(SD, 'script', 'spoken', `scene-${pad(n)}.txt`), path.join(es, 'input', 'story.txt'));
  const story = { ...base, title: `Salary vs Worth, Scene ${n} audio`, fixedPauses: [] }; writeJson(path.join(es, 'story.json'), story);
  log(`\n=== scene ${n}: ${sc.title} ===`);
  if (cli(['run', rel, '--stage', 'narrate']).status !== 0) { log(`scene ${n}: narrate failed, moving on`); continue; }
  // carry the author's Pause notes: engine line index = last sentence of each script line
  const segs = readJson(path.join(es, 'work', fs.existsSync(path.join(es, 'work', 'segments.script.json')) ? 'segments.script.json' : 'segments.json')).segments;
  const fixed = []; let si = 0;
  for (const p of sc.passages) {
    let acc = ''; const want = norm(p.text);
    while (si < segs.length && acc.length < want.length) acc += norm(segs[si++].text);
    if (acc !== want) { log(`scene ${n}: pause mapping lost sync at ${p.id}; pauses after it are left to the director`); break; }
    if (p.pauseAfterMs >= 600) fixed.push({ after_line: segs[si - 1].id, ms: p.pauseAfterMs });
  }
  story.fixedPauses = fixed; writeJson(path.join(es, 'story.json'), story);
  if (cli(['run', rel]).status !== 0) { log(`scene ${n}: voice failed, moving on`); continue; }
  const W = path.join(es, 'work'); const nat = fs.readdirSync(W).find((d) => d.startsWith('native-indic-speak'));
  fs.mkdirSync(out, { recursive: true });
  const wav = path.join(out, `scene-${pad(n)}.wav`);
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', path.join(W, 'narration.wav'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', wav], { stdio: 'inherit' });
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '2', path.join(out, `scene-${pad(n)}.mp3`)], { stdio: 'inherit' });
  const gp = path.join(W, nat, 'gate-report.json'); let gate = null;
  if (fs.existsSync(gp)) { fs.copyFileSync(gp, path.join(out, 'gate-report.json')); gate = readJson(gp); }
  fs.copyFileSync(path.join(W, 'flow.json'), path.join(out, 'passages-and-feelings.json')); fs.copyFileSync(path.join(SD, 'script', 'spoken', `scene-${pad(n)}.txt`), path.join(out, 'script.txt'));
  const flow = readJson(path.join(W, 'flow.json')); const tags = (flow.passages || []).filter((p) => p.moment).map((p) => `${p.id}: ${p.moment.type} ${p.moment.intensity}`).join('; ');
  const review = gate ? gate.blocks.filter((b) => b.verdict !== 'pass').map((b) => `passage ${b.id} (${b.verdict}${b.issues ? ': ' + [].concat(b.issues).join(', ') : ''})`) : [];
  fs.writeFileSync(path.join(out, 'NOTES.md'), `# Scene ${n}, audio v${version} (Arun v5, native voice, local GPU)\n- ${sc.title}. Script untouched (author's master).\n- Passages: ${(flow.passages || []).length}. Gate: ${gate ? gate.blocks.length - review.length + ' pass' : 'not run'}${review.length ? '; for a person to listen to: ' + review.join(', ') : ''}.\n- Moments the director marked: ${tags || 'none'}.\n- Author pauses carried over: ${fixed.map((f) => f.ms + ' ms after line ' + f.after_line).join(', ') || 'none'}.\n`);
  log(`scene ${n}: exported to ${path.relative(ROOT, out)}`);
}
log('\nall requested scenes done');
