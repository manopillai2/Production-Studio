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
// locked recipe (config/narration.json) applies to every story; with no voice-cast.json the narrator speaks everything
const VC = path.join(SD, 'voice-cast.json');
const C = { ...readJson(path.join(ROOT, 'config', 'narration.json')), ...(fs.existsSync(VC) ? readJson(VC) : {}) };
const cfg = readJson(path.join(ROOT, 'config', 'tts.json')).engines['indic-speak'];
const py = (venv) => path.join(ROOT, venv, 'Scripts', 'python.exe');
const run = (venv, script, arg) => { const r = spawnSync(py(venv), [path.join(ROOT, 'engine', 'tts', script), arg], { stdio: 'inherit' }); if (r.status !== 0) throw new Error(`${script} failed`); };
const clean = (t) => t.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const ONE = !C.cast || new Set(Object.values(C.cast)).size === 1;
const voiceOf = (who) => (C.cast ? C.cast[who] : 'Arun');
// opt-in (22 Dec 2026, friendship-envy): voice-cast.json "exactPauses": true keeps a line's `after` to the millisecond when the line has exact: true (the author's own written silences), also after the tempo change
const exact = (l) => !!(C.exactPauses && l.exact);
// opt-in (22 Dec 2026, friendship-envy, author asked for human feeling): voice-cast.json "lineStyles": true voices a line with its own `style` label (HAPPY, SAD, SURPRISE, FEAR);
// labelled takes may sit further from the reference pitch and pace; "minTakes" and "temperature" give more, livelier takes to choose from
const styleOf = (l) => (C.lineStyles && l.style) || '';
// opt-in (22 Dec 2026, author's final refinement): a line may carry `say` = what the voice gets (English words in English letters) while `text` (Tamil letters) is used for the word check;
// "pin": {"1": {"16": "take-....wav"}} uses that recording and makes nothing new; "connect": true shortens silences that stand where the script has no mark (except lines in "untouched");
// "styleSemi" = how far a labelled take may sit from the reference pitch; a labelled line that keeps failing is tried without its label ("plainFallback")
const sayOf = (p) => p.say || p.text;
const TEMPO = { slow: 0.93, normal: 1, quick: 1.05 };
const ALL = readJson(path.join(SD, 'script', 'v2', 'takes.json'));

for (const n of nums.map(Number)) {
  const list = ALL[n];
  const dir = path.join(SD, 'work', 'voice2', `s${pad(n)}`); fs.mkdirSync(dir, { recursive: true });
  // a passage is what the voice says in one go: neighbouring sentences of the same speaker, up to maxPassageChars (longer ones lose the script)
  const wordsOf = (i) => list[i].shown.split(/\s+/).filter((w) => clean(w)).map((w, idx) => ({ line: i, idx, text: w }));
  const pieces = list.flatMap((t, i) => {
    if (t.text.length <= C.maxPassageChars) return [{ line: i, who: t.who, text: t.text, say: sayOf(t), words: wordsOf(i) }];
    const all = wordsOf(i); let at = 0; const parts = t.text.match(/[^.?!]+[.?!]*\s*/g) || [t.text]; // a very long line is split at sentence ends
    return parts.map((s, k) => { const n2 = k === parts.length - 1 ? all.length - at : s.trim().split(/\s+/).length; const words = all.slice(at, at + n2); at += n2; return { line: i, who: t.who, text: s.trim(), words }; });
  });
  const units = [];
  for (const p of pieces) {
    const u = units.at(-1);
    if (u && u.who === p.who && styleOf(list[u.last]) === styleOf(list[p.line]) && !(exact(list[u.last]) && u.last !== p.line) && `${u.text} ${p.text}`.length <= C.maxPassageChars && !C.keep?.[n]?.includes(p.line) && !C.keep?.[n]?.includes(u.last)) { u.text += ` ${p.text}`; u.say += ` ${sayOf(p)}`; u.words.push(...p.words); u.last = p.line; }
    else units.push({ n: units.length, first: p.line, last: p.line, who: p.who, text: p.text, say: sayOf(p), words: [...p.words] });
  }
  const jobs = units.map((u) => {
    const speaker = voiceOf(u.who); const style = styleOf(list[u.first]); const seed = 4040 + u.first + (C.retake?.[n]?.includes(u.first) ? 50000 : 0);
    const sig = crypto.createHash('sha1').update(JSON.stringify([speaker, style, u.say, seed, ...(C.temperature ? [C.temperature] : [])])).digest('hex').slice(0, 8);
    const id = u.first * 10 + units.filter((x) => x.first === u.first && x.n < u.n).length;
    return { id, unit: u, speaker, text: u.text, style_override: style, seed, wav: path.join(dir, `take-${pad(u.first)}-${sig}.wav`) };
  });
  const speak = (js, tag) => { const f = path.join(dir, `jobs-${tag}.json`); writeJson(f, { cfg: { ...cfg, ...(C.temperature ? { temperature: C.temperature } : {}), min_new_tokens_budget: 750, runawayRetries: 1 }, work: dir, jobs: js.map((j) => ({ ...j, text: j.unit.say })) }); run(cfg.venv, 'indicspeak.py', f); };
  const check = (js, tag) => { const f = path.join(dir, `gate-in-${tag}.json`), out = path.join(dir, `gate-${tag}.json`); writeJson(f, { blocks: js.map((j) => ({ id: j.id, wav: j.wav, text: j.text })), ref_f0: C.refF0 || null, out }); run('.venv-svc', 'gate.py', f); return readJson(out).blocks; };
  // one voice from start to end: a take is accepted only if it is clean, close to the reference pitch and not slower than the reference pace
  const judge = (b) => {
    const st = styleOf(list[Math.floor(b.id / 10)]); const maxSemi = st ? C.styleSemi || 4 : 1.5, minRate = st ? 0.7 : 0.8;
    const issues = b.issues.filter((x) => ONE || x.kind !== 'voice_change'); const fail = issues.filter((x) => x.severity === 'fail' || x.kind === 'long_pause').length;
    const semi = C.refF0 && b.f0_median_hz ? Math.abs(12 * Math.log2(b.f0_median_hz / C.refF0)) : 0;
    const rate = C.refRate && b.speech_s > 2.5 ? b.letters_per_s / C.refRate : 1; // very short lines have no meaningful rate
    const ok = !fail && semi <= maxSemi && rate >= minRate;
    return { issues, ok, semi: +semi.toFixed(2), rate: +rate.toFixed(2), score: b.word_coverage_mean - 0.5 * fail - 0.1 * (issues.length - fail) - 0.08 * Math.max(0, semi - (st ? Math.min(3, C.styleSemi || 3) : 1)) - 0.8 * Math.max(0, (st ? 0.75 : 0.9) - rate) + 0.04 * Math.min(b.f0_range_st || 0, C.lineStyles ? C.rangeCap || 9 : 4) };
  };
  const best = new Map();
  const take = (js, tag) => { for (const b of check(js, tag)) { const r = { ...judge(b), wav: js.find((j) => j.id === b.id).wav }; const cur = best.get(b.id); if (C.keep?.[n]?.includes(Math.floor(b.id / 10))) r.ok = true; /* a take the author praised stays */ if (!cur || (r.ok && !cur.ok) || (r.ok === cur.ok && r.score > cur.score)) best.set(b.id, r); } };
  const variant = (j, t) => (t ? { ...j, seed: j.seed + t * 7919, ...(C.plainFallback && t >= (C.minTakes || 2) && j.style_override ? { style_override: '', wav: j.wav.replace(/\.wav$/, `.try${t}p.wav`) } : { wav: j.wav.replace(/\.wav$/, `.try${t}.wav`) }) } : j);
  const pinned = (j) => C.pin?.[n]?.[j.unit.first];
  for (const j of jobs) if (pinned(j)) { const wav = path.join(dir, pinned(j)); if (!fs.existsSync(wav)) throw new Error(`pinned take missing: ${wav}`); best.set(j.id, { ok: true, issues: [], semi: 0, rate: 1, score: 9, wav }); }
  for (let t = 0; t <= 4; t++) {
    const open = jobs.filter((j) => !pinned(j)).filter((j) => !best.get(j.id)?.ok || t < (C.minTakes || 2)) /* two takes of every passage; keep the liveliest clean one */.map((j) => variant(j, t));
    if (!open.length) break;
    const todo = open.filter((j) => !fs.existsSync(j.wav)); // takes already on disk are judged again, not remade
    if (todo.length) { log(`scene ${n}: making ${todo.length} take(s), try ${t}`); speak(todo, `try${t}`); }
    take(open, `try${t}`);
  }
  if (C.connect) {
    const cj = jobs.filter((j) => !C.untouched?.[n]?.includes(j.unit.first)).map((j) => { const b = best.get(j.id); const o = { in: b.wav, out: b.wav.replace(/\.wav$/, '.connected.wav'), marks: (j.unit.text.trim().replace(/[,.?!]+$/, '').match(/[,.?!]+/g) || []).length }; b.wav = o.out; return o; });
    const f = path.join(dir, 'connect.json'); writeJson(f, cj); run('.venv-svc', 'connect.py', f);
  }
  let v = 2; while (fs.existsSync(path.join(SD, 'audio', `scene-${pad(n)}`, `v${v}`, 'words.json'))) v++;
  const out = path.join(SD, 'audio', `scene-${pad(n)}`, `v${v}`); fs.mkdirSync(out, { recursive: true });
  const gap = (u) => { const t = list[u.last], nx = units[u.n + 1]; if (exact(t) && nx?.first !== u.last) return Math.round(t.after * (C.tempo || 1)); if (!nx) return t.after; if (nx.who !== u.who && nx.who !== 'narrator') return Math.max(t.after, C.pauseBeforeQuoteMs); if (nx.who !== u.who) return Math.max(Math.min(t.after, 900), C.pauseAfterQuoteMs); return t.after; };
  const asm = { level: 0.09, blocks: jobs.map((j) => ({ id: j.id, who: j.unit.who, wav: best.get(j.id).wav, after_ms: gap(j.unit), words: j.unit.words })), out_wav: path.join(dir, 'performed.wav'), out_words: path.join(out, 'words.json'), align: true, lastTailMs: exact(list.at(-1)) ? 60000 : 1500 };
  writeJson(path.join(out, 'asm.json'), asm);
  run('.venv-svc', 'assemble.py', path.join(out, 'asm.json'));
  const wav = path.join(out, `scene-${pad(n)}.wav`);
  // same short lead-in as before, then one loudness for the whole scene
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', asm.out_wav, '-af', (C.tempo ? `rubberband=tempo=${C.tempo}:formant=preserved:pitchq=quality,` : '') + 'adelay=250|250,alimiter=limit=0.7:level=false,loudnorm=I=-16:TP=-2:LRA=11', '-ar', '48000', wav], { stdio: 'inherit' });
  spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '2', path.join(out, `scene-${pad(n)}.mp3`)], { stdio: 'inherit' });
  const w = readJson(path.join(out, 'words.json')); w.words.forEach((x) => { x.start = x.start / (C.tempo || 1) + 0.25; x.end = x.end / (C.tempo || 1) + 0.25; }); writeJson(path.join(out, 'words.json'), w);
  const bad = jobs.map((j) => ({ i: j.unit.first, who: j.unit.who, text: j.text, issues: best.get(j.id).issues, semitones: best.get(j.id).semi, rate: best.get(j.id).rate, ok: best.get(j.id).ok })).filter((x) => x.issues.length || !x.ok);
  writeJson(path.join(out, 'gate-report.json'), { takes: list.length, to_listen_to: bad });
  writeJson(path.join(out, 'cast.json'), list.map((t, i) => ({ i, who: t.who, voice: voiceOf(t.who), text: t.text })));
  log(`scene ${n}: audio v${v}, ${list.length} takes, ${bad.length} for a person to listen to`);
}
