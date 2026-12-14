// Scene narration, one take per speaker turn. Local GPU only (Indic-Speak native voices), no network.
// 13 Dec 2026 (author): ONE voice for everything. When voice-cast.json maps everyone to the same voice, a quoted line keeps that voice, takes no
// style tag, and is set apart only by silence (pauseBeforeQuoteMs before it, pauseAfterQuoteMs before the narrator resumes).
//   node stories-ta/engine/scene-voice.mjs <story> <scene...>
// Reads script/v2/takes.json (made from the segment annotations: speaker, emotion, pace, pause, style tag) and voice-cast.json { "cast": { "narrator": "Arun", ... } }.
// Every quoted line “...” becomes its own take in that character's voice; the narrator's words stay with the narrator; a clear pause separates the two.
// Each take is checked against the script (gate.py); a failed take is made again with another seed. Writes audio/scene-NN/vK/ (wav, mp3, words.json, asm.json, gate report).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ROOT, FFMPEG, readJson, writeJson, pad, log } from './util.mjs';

const [slug, ...nums] = process.argv.slice(2);
const SD = path.join(ROOT, 'stories', slug);
const C = readJson(path.join(SD, 'voice-cast.json'));
const cfg = readJson(path.join(ROOT, 'config', 'tts.json')).engines['indic-speak'];
const py = (venv) => path.join(ROOT, venv, 'Scripts', 'python.exe');
const run = (venv, script, arg) => { const r = spawnSync(py(venv), [path.join(ROOT, 'engine', 'tts', script), arg], { stdio: 'inherit' }); if (r.status !== 0) throw new Error(`${script} failed`); };
const clean = (t) => t.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const ONE = new Set(Object.values(C.cast)).size === 1;
const TEMPO = { slow: 0.93, normal: 1, quick: 1.05 };
const ALL = readJson(path.join(SD, 'script', 'v2', 'takes.json'));

for (const n of nums.map(Number)) {
  const list = ALL[n];
  const dir = path.join(SD, 'work', 'voice2', `s${pad(n)}`); fs.mkdirSync(dir, { recursive: true });
  const jobs = list.map((t, i) => {
    const speaker = C.cast[t.who]; const style = ONE && t.who !== 'narrator' ? '' : t.style || ''; const seed = 4040 + i;
    const sig = crypto.createHash('sha1').update(JSON.stringify([speaker, style, t.text, seed])).digest('hex').slice(0, 8);
    return { id: i, speaker, text: t.text, style_override: style, seed, wav: path.join(dir, `take-${pad(i)}-${sig}.wav`) };
  });
  const speak = (js, tag) => { const f = path.join(dir, `jobs-${tag}.json`); writeJson(f, { cfg: { ...cfg, min_new_tokens_budget: 750, runawayRetries: 1 }, work: dir, jobs: js }); run(cfg.venv, 'indicspeak.py', f); };
  const check = (js, tag) => { const f = path.join(dir, `gate-in-${tag}.json`), out = path.join(dir, `gate-${tag}.json`); writeJson(f, { blocks: js.map((j) => ({ id: j.id, wav: j.wav, text: j.text })), ref_f0: null, out }); run('.venv-svc', 'gate.py', f); return readJson(out).blocks; };
  const todo = jobs.filter((j) => !fs.existsSync(j.wav)); if (todo.length) speak(todo, 'first');
  // voices differ on purpose, so the pitch-against-the-others finding of the gate does not apply here
  const judge = (b) => { const issues = b.issues.filter((x) => ONE || x.kind !== 'voice_change'); const fail = issues.filter((x) => x.severity === 'fail' || x.kind === 'long_pause').length; /* a stall inside a line is redone too */ return { issues, fail, score: b.word_coverage_mean - 0.5 * fail - 0.1 * (issues.length - fail) }; };
  const best = new Map(check(jobs, 'first').map((b) => [b.id, { ...judge(b), wav: jobs[b.id].wav }]));
  for (let t = 1; t <= 3; t++) {
    const again = jobs.filter((j) => best.get(j.id).fail).map((j) => ({ ...j, seed: j.seed + t * 7919, wav: j.wav.replace(/\.wav$/, `.try${t}.wav`) }));
    if (!again.length) break;
    log(`scene ${n}: making ${again.length} take(s) again (try ${t})`); speak(again, `try${t}`);
    for (const b of check(again, `try${t}`)) { const r = { ...judge(b), wav: again.find((j) => j.id === b.id).wav }; const cur = best.get(b.id); if (r.fail < cur.fail || (r.fail === cur.fail && r.score > cur.score)) best.set(b.id, r); }
  }
  let v = 2; while (fs.existsSync(path.join(SD, 'audio', `scene-${pad(n)}`, `v${v}`, 'words.json'))) v++;
  const out = path.join(SD, 'audio', `scene-${pad(n)}`, `v${v}`); fs.mkdirSync(out, { recursive: true });
  const paced = (t, i) => { const f = TEMPO[t.pace] || 1; const src = best.get(i).wav; if (f === 1) return src; const out2 = src.replace(/\.wav$/, `.x${Math.round(f * 100)}.wav`); spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, '-af', `atempo=${f}`, out2], { stdio: 'inherit' }); return out2; };
  const gap = (t, i) => { const nx = list[i + 1]; if (!ONE || !nx) return t.after; if (nx.who !== 'narrator' && nx.who !== t.who) return Math.max(t.after, C.pauseBeforeQuoteMs); if (t.who !== 'narrator' && nx.who !== t.who) return Math.max(t.after, C.pauseAfterQuoteMs); return t.after; };
  const asm = { level: 0.09, blocks: list.map((t, i) => ({ id: i, who: t.who, wav: paced(t, i), after_ms: gap(t, i), words: t.shown.split(/\s+/).filter((w) => clean(w)).map((w, idx) => ({ line: i, idx, text: w })) })), out_wav: path.join(dir, 'performed.wav'), out_words: path.join(out, 'words.json'), align: true, lastTailMs: 1500 };
  writeJson(path.join(out, 'asm.json'), asm);
  run('.venv-svc', 'assemble.py', path.join(out, 'asm.json'));
  const wav = path.join(out, `scene-${pad(n)}.wav`);
  // same short lead-in as before, then one loudness for the whole scene
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', asm.out_wav, '-af', 'adelay=250|250,alimiter=limit=0.7:level=false,loudnorm=I=-16:TP=-2:LRA=11', '-ar', '48000', wav], { stdio: 'inherit' });
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '2', path.join(out, `scene-${pad(n)}.mp3`)], { stdio: 'inherit' });
  const w = readJson(path.join(out, 'words.json')); w.words.forEach((x) => { x.start += 0.25; x.end += 0.25; }); writeJson(path.join(out, 'words.json'), w);
  const bad = list.map((t, i) => ({ i, who: t.who, text: t.text, issues: best.get(i).issues })).filter((x) => x.issues.length);
  writeJson(path.join(out, 'gate-report.json'), { takes: list.length, to_listen_to: bad });
  writeJson(path.join(out, 'cast.json'), list.map((t, i) => ({ i, who: t.who, voice: C.cast[t.who], text: t.text })));
  log(`scene ${n}: audio v${v}, ${list.length} takes, ${bad.length} for a person to listen to`);
}
