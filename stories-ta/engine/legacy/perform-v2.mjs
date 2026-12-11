// Performance renderer: turns the Voice Director's plan (work/performance.json) into narration audio and exact caption timing.
// Opt-in per story with "voiceMode": "performance" in story.json; the older directed-lines voice stage is untouched.
// Rules it applies (v2, 10 Dec 2026): continuity first. One TTS request per RUN; a run ends only where the delivery really changes (a new stage inside a
// sentence, a leant-on word) or where the director asked for a breath or a pause; lines that flow together stay in one run, across line ends. Natural
// punctuation is kept (the sentence-final fall and the question rise are what make it sound native); the engine's own long punctuation pauses are cut
// to 0.12 s, and the director's pauses are the only silence added. Runs that follow each other without a pause are joined with a 25 ms crossfade.
// Optionally (voiceProfile) converted to a narration voice; for text stories the native voice is kept by default (conversion costs fluency).
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { FFMPEG, PREROLL, PY, ROOT, exists, log, readJson, run, tokens, writeJson } from './util.mjs';
import { ENGINE_FACTS, direct, lineWords } from './direct.mjs';
import { convertNarration, profileSig } from './polish.mjs';

const sgn = (n, unit) => { const r = Math.round(n) || 0; return `${r >= 0 ? '+' : '-'}${Math.abs(r)}${unit}`; };   // the engine insists on an explicit sign, also for 0
const lerp = (a, b, t) => a + (b - a) * t;
const clean = (w) => w.replace(/[,.;:!?…“”"'‘’()\-–—،]/g, '');

// A run = one request to the TTS engine. Runs end only where the performance really changes (a new stage, a leant-on word) or where the director put a
// pause or a breath. Everything else, also across line ends, stays in ONE run so the engine keeps the natural flow of the sentence.
const EMPH_RUN = { 2: { rate: -6, pitch: 6, volume: 3 }, 3: { rate: -12, pitch: 11, volume: 6 } };   // a leant-on word: slower, lifted, a little louder (2 = the word and the one after it as one beat; 3 = the word alone)
const STAGE_JOIN = 3;     // a stage change of this size or more (rate %, pitch Hz, volume %) starts a new run; smaller drift stays in one flow
const MAX_RUN_WORDS = 24;

export function buildPhrases(segments, perf, baseline = ENGINE_FACTS.baseline, gain = 1, { keepPunctuation = true } = {}) {
  const W = [];
  segments.forEach((s, i) => {
    const L = perf.lines[i]; const ws = lineWords(s.text); const n = ws.length;
    const stage = (k) => { let cur = L.stages[0]; for (const st of L.stages) if (st.from_word <= k) cur = st; return cur; };
    const emph = new Map((L.emphasis || []).map((e) => [e.word, e.strength]));
    const brk = new Map((L.breaks || []).map((b) => [b.after_word, b.ms]));
    ws.forEach((w, k) => {
      const st = stage(k);
      W.push({
        line: s.id, idx: k, raw: w, emph: emph.get(k) || 0, stageKey: `${i}:${L.stages.indexOf(st)}`,
        rate: gain * st.rate, pitch: gain * st.pitch, volume: gain * st.volume,
        pauseMs: k === n - 1 ? L.pause_after.ms : (brk.get(k) || 0), lineEnd: k === n - 1, last: i === segments.length - 1 && k === n - 1,
      });
    });
  });
  const clean = (w) => (keepPunctuation ? w.replace(/[“”"]/g, '').replace(/\.{2,}|…/g, '…') : w.replace(/[,.;:!?…“”"'‘’()\-–—،]/g, ''));
  const differs = (a, b) => Math.abs(a.rate - b.rate) >= STAGE_JOIN || Math.abs(a.pitch - b.pitch) >= STAGE_JOIN || Math.abs(a.volume - b.volume) >= STAGE_JOIN;
  const runs = []; let cur = [];
  const flush = (gapMs) => { if (cur.length) runs.push({ words: cur, gapMs }); cur = []; };
  W.forEach((w, i) => {
    const nx = W[i + 1]; const pv = W[i - 1];
    const lead = w.emph >= 2 && !(pv && pv.emph === 2 && pv.line === w.line && cur.length === 1 && cur[0] === pv);   // starts a leant-on beat
    if (lead && cur.length) flush(0);
    cur.push(w);
    if (!nx) { flush(w.pauseMs); return; }
    const inBeat = cur[0].emph >= 2 && cur.length >= (cur[0].emph === 3 ? 1 : 2);            // the beat is complete
    if (w.pauseMs > 0) flush(w.pauseMs);                                // the director's breath or pause: the only places silence is added
    else if (inBeat) flush(0);                                          // join straight out of the leant-on beat
    else if (nx.emph >= 2 && !(cur[0].emph >= 2)) flush(0);             // join straight into the next leant-on word
    else if (differs(w, nx) && w.stageKey !== nx.stageKey) flush(0);    // a real change of delivery: a new run, no gap
    else if (cur.length >= MAX_RUN_WORDS) flush(0);
  });
  return runs.map((r, id) => {
    const ws = r.words; const n = ws.length;
    const avg = (k) => ws.reduce((a, x) => a + x[k], 0) / n;
    const e = ws[0].emph >= 2 && ws.length <= 2 ? EMPH_RUN[ws[0].emph] : { rate: 0, pitch: 0, volume: 0 };
    let text = ws.map((x) => clean(x.raw)).join(' ');
    const joined = r.gapMs === 0 && !ws.at(-1).last;
    if (keepPunctuation && joined) {
      // flowing straight on: a full stop or '!' would drop the voice; a comma keeps it leaning forward. A question mark stays (the rise is meaningful).
      text = text.replace(/[.!…]+$/, ',');
      if (!/[,?]$/.test(text)) text += ',';
    }
    return { id, text, rate: sgn(baseline.rate + avg('rate') + e.rate, '%'), pitch: sgn(baseline.pitch + avg('pitch') + e.pitch, 'Hz'), volume: sgn(baseline.volume + avg('volume') + e.volume, '%'),
      gap_after_ms: r.gapMs > 0 ? Math.max(0, r.gapMs - 60) : 0, join: r.gapMs === 0 && !ws.at(-1).last, words: ws.map((x) => ({ line: x.line, idx: x.idx, emph: x.emph })) };
  });
}

export async function performVoice(story, P, segments, { force = false } = {}) {
  const dir = path.join(P.work, 'perform'); fs.mkdirSync(dir, { recursive: true });
  const perf = await direct(story, P, segments, { force: false });
  if (story.endTailMs != null) { const lastL = perf.lines.at(-1); lastL.pause_after = { ...lastL.pause_after, ms: Math.min(lastL.pause_after.ms, story.endTailMs) }; }   // a scene preview does not need the silence meant for the next scene
  const baseline = { ...ENGINE_FACTS.baseline, ...(story.performanceBaseline || {}) };
  const gain = story.performanceGain ?? 1.0;   // how far the director's curves are pushed (1 = as planned)
  const phrases = buildPhrases(segments, perf, baseline, gain, { keepPunctuation: story.keepPunctuation !== false });
  const sig = crypto.createHash('sha1').update(JSON.stringify([story.voice, phrases, profileSig(story), segments.map((s) => s.text), story.emphasisShaping])).digest('hex');
  const stateFile = path.join(dir, 'state.json');
  if (!force && exists(stateFile) && readJson(stateFile).sig === sig && exists(P.narration)) { log('voice: performance already made for this direction (use --force to redo)'); return readJson(P.segments).segments; }
  const raw = path.join(dir, 'performed.wav'); const wordsFile = path.join(dir, 'words.json');
  writeJson(path.join(dir, 'jobs.json'), { voice: story.voice, out_wav: raw, out_words: wordsFile, work: dir, emphasis: story.emphasisShaping === true, phrases });
  log(`voice: performing ${phrases.length} phrases of ${segments.length} lines (director: ${perf.model || 'unknown'})...`);
  await run(PY, [path.join(ROOT, 'engine', 'perform.py'), path.join(dir, 'jobs.json')], { inherit: true });
  const { words } = readJson(wordsFile);
  const ms = Math.round(PREROLL * 1000);
  await run(FFMPEG, ['-y', '-i', raw, '-ar', '48000', '-ac', '2', '-af', `adelay=${ms}|${ms}`, P.narration]);
  const out = segments.map((s) => {
    const ws = lineWords(s.text);
    const times = ws.map((w, k) => words.find((x) => x.line === s.id && x.idx === k)).map((x, k, arr) => x || arr[k - 1] || arr.find(Boolean));
    const ow = ws.map((w, k) => ({ w, start: +(times[k].start + PREROLL).toFixed(3), end: +(times[k].end + PREROLL).toFixed(3) }));
    return { ...s, start: ow[0].start, end: ow.at(-1).end, words: ow };
  });
  writeJson(P.segments, { preroll: PREROLL, voice: { backend: 'performance', name: story.voice }, segments: out });
  await convertNarration(story, P, { dynamic: true });
  writeJson(stateFile, { sig, made: new Date().toISOString() });
  log(`voice: performance done, narration ${out.at(-1).end.toFixed(1)} s`);
  return out;
}
