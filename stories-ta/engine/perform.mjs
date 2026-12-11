// Performance renderer v4 (10 Dec 2026): turns the Voice Director's plan (work/performance.json, made of BLOCKS) into narration audio and exact caption timing.
// Opt-in per story with "voiceMode": "performance" in story.json; the older directed-lines voice stage is untouched.
// Rules (gap shaping, optional, default on from 10 Dec 2026: only SILENCE between two lines of a block is trimmed, never speech; set "gapShaping": false to keep V4 behaviour): ONE speech request per block (a whole thought, often several sentences), so the engine keeps its own coarticulation, rhythm and intonation across
// the words. Nothing is cut out of a sentence, nothing is re-shaped afterwards, no crossfades: the only joins are the silences the director chose, between
// blocks. Inside a block the engine's own punctuation does the small pauses (comma about 0.27 s, full stop / ? / ! about 0.81 s, none 0.01 s), chosen by
// the director per link. Speed can change once inside a block (a second <prosody> span); pitch and volume are fixed per block (verified: a per-span pitch
// shifts the whole request and a per-span volume is ignored). Optionally converted to a narration voice (voiceProfile); for text stories the native voice is kept.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { FFMPEG, PREROLL, PY, ROOT, exists, log, readJson, run, writeJson } from './util.mjs';
import { ENGINE_FACTS, direct, lineWords } from './direct.mjs';
import { convertNarration, profileSig } from './polish.mjs';

const sgn = (n, unit) => { const r = Math.round(n) || 0; return `${r >= 0 ? '+' : '-'}${Math.abs(r)}${unit}`; };   // the engine insists on an explicit sign, also for 0
const clampv = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const END = /[.,;:!?…]+$/;

/** One request per block. Returns the list of requests the renderer sends (also used by the report). */
export function buildRequests(segments, perf, baseline = ENGINE_FACTS.baseline, { gapShaping = true } = {}) {
  const byId = new Map(segments.map((s) => [s.id, s]));
  return perf.blocks.map((b, bi) => {
    const toks = []; let g = 0;   // every word of the block, in order: { line, idx, text (as spoken) }
    b.lines.forEach((id, k) => {
      const ws = lineWords(byId.get(id).text);
      const breaths = new Set(b.breaths.filter((x) => x.line === id).map((x) => x.after_word));
      const runOn = new Set((b.run_on || []).filter((x) => x.line === id).map((x) => x.after_word));
      ws.forEach((w, idx) => {
        let t = w.replace(/[“”"]/g, '');
        if (breaths.has(idx) && !END.test(t)) t += ',';
        if (runOn.has(idx)) t = t.replace(/,+$/, '');                           // the director lets this sentence run through the author's comma
        toks.push({ line: id, idx, text: t, g: g++, first: idx === 0, last: idx === ws.length - 1, lineK: k });
      });
    });
    // how each line ends inside the block (the link to the next line), and how the block ends
    b.lines.forEach((id, k) => {
      const lastTok = [...toks].reverse().find((t) => t.line === id && t.text); if (!lastTok) return;
      if (k < b.lines.length - 1) {
        const link = b.links[k];
        if (/\?$/.test(lastTok.text)) { if (gapShaping) lastTok.gapTo = link; return; }   // a question keeps its mark (its lift); with gap shaping the silence after it is trimmed to the director's link, without it the engine's full-stop gap stays
        if (link === 'full') { if (!/[.!]$/.test(lastTok.text)) lastTok.text = lastTok.text.replace(END, '') + '.'; }
        else if (link === 'breath') lastTok.text = lastTok.text.replace(END, '') + ',';
        else lastTok.text = lastTok.text.replace(END, '');                      // run: no mark, no gap at all
      } else if (b.end_mark === '!') lastTok.text = lastTok.text.replace(/\.+$/, '!');
    });
    const spoken = toks.filter((t) => t.text);
    const GAP = { run: 0.05, breath: 0.25 };   // seconds of silence kept between two lines of a block; 'full' keeps whatever the engine made
    const gapMap = new Map();
    if (gapShaping) spoken.forEach((t, i) => { if (t.gapTo && GAP[t.gapTo] != null) gapMap.set(i, GAP[t.gapTo]); });
    if (gapShaping) (b.joins || []).forEach((j) => { const i = spoken.findIndex((t) => t.line === j.line && t.idx === j.after_word); if (i >= 0 && i < spoken.length - 1) gapMap.set(i, j.keep_ms / 1000); });   // conversational flow: per-word silence kept at a punctuation mark
    const gaps = [...gapMap].map(([after, keep]) => ({ after, keep }));                                   // a stray quote mark alone would leave nothing to say
    const gi = b.shift ? Math.max(1, spoken.findIndex((t) => t.g >= b.shift.global)) : -1;
    const rate1 = clampv(baseline.rate + b.rate, -30, 20); const rate2 = b.shift ? clampv(baseline.rate + b.shift.rate, -30, 20) : null;
    const regions = gi > 0 && gi < spoken.length
      ? [{ text: spoken.slice(0, gi).map((t) => t.text).join(' '), rate: sgn(rate1, '%') }, { text: spoken.slice(gi).map((t) => t.text).join(' '), rate: sgn(rate2, '%') }]
      : [{ text: spoken.map((t) => t.text).join(' '), rate: sgn(rate1, '%') }];
    return {
      id: bi, lines: b.lines, pitch: sgn(baseline.pitch + b.pitch, 'Hz'), volume: sgn(baseline.volume + b.volume, '%'), regions,
      gaps, n_words: spoken.length, words: spoken.map((t) => ({ line: t.line, idx: t.idx })), all_words: toks.map((t) => ({ line: t.line, idx: t.idx })),
      gain_db: +(0.2 * b.volume).toFixed(2),   // the engine's own volume setting moves loudness only ~0.1 dB per percent; this adds the rest (0.2 dB per percent) as a plain gain on the whole block
      after_ms: b.after.ms, emotion: b.emotion, speaker: b.speaker,
    };
  });
}

export async function performVoice(story, P, segments, { force = false, perf: perfOverride = null } = {}) {
  const dir = path.join(P.work, 'perform'); fs.mkdirSync(dir, { recursive: true });
  const perf = perfOverride || await direct(story, P, segments, { force: false });
  if (story.endTailMs != null) { const lastB = perf.blocks.at(-1); lastB.after = { ...lastB.after, ms: Math.min(lastB.after.ms, story.endTailMs) }; }   // a scene preview does not need the silence meant for the next scene
  const baseline = { ...ENGINE_FACTS.baseline, ...(story.performanceBaseline || {}) };
  const requests = buildRequests(segments, perf, baseline, { gapShaping: story.gapShaping !== false });
  const sig = crypto.createHash('sha1').update(JSON.stringify([story.voice, requests, profileSig(story), segments.map((s) => s.text), 'v4', story.gapShaping !== false])).digest('hex');
  const stateFile = path.join(dir, 'state.json');
  if (!force && exists(stateFile) && readJson(stateFile).sig === sig && exists(P.narration)) { log('voice: performance already made for this direction (use --force to redo)'); return readJson(P.segments).segments; }
  const raw = path.join(dir, 'performed.wav'); const wordsFile = path.join(dir, 'words.json');
  writeJson(path.join(dir, 'jobs.json'), { voice: story.voice, out_wav: raw, out_words: wordsFile, work: dir, requests });
  log(`voice: performing ${segments.length} lines as ${requests.length} speech requests (director: ${perf.model || 'unknown'})...`);
  await run(PY, [path.join(ROOT, 'engine', 'perform.py'), path.join(dir, 'jobs.json')], { inherit: true });
  const { words, stats } = readJson(wordsFile);
  const ms = Math.round(PREROLL * 1000);
  await run(FFMPEG, ['-y', '-i', raw, '-ar', '48000', '-ac', '2', '-af', `adelay=${ms}|${ms}`, P.narration]);
  const out = segments.map((s) => {
    const ws = lineWords(s.text);
    const times = ws.map((w, k) => words.find((x) => x.line === s.id && x.idx === k)).map((x, k, arr) => x || arr[k - 1] || arr.find(Boolean));
    const ow = ws.map((w, k) => ({ w, start: +(times[k].start + PREROLL).toFixed(3), end: +(times[k].end + PREROLL).toFixed(3) }));
    return { ...s, start: ow[0].start, end: ow.at(-1).end, words: ow };
  });
  writeJson(P.segments, { preroll: PREROLL, voice: { backend: 'performance-v4', name: story.voice }, segments: out });
  if (story.voiceProfile !== 'none') await convertNarration(story, P, { dynamic: true });
  writeJson(stateFile, { sig, made: new Date().toISOString(), requests: requests.length, stats });
  writeJson(path.join(dir, 'requests.json'), requests);
  const dur = out.at(-1).end - PREROLL; const sil = stats.after_s + stats.inner_s;
  log(`voice: performance done: ${requests.length} speech requests, ${stats.joins} audio joins (crossfades), narration ${out.at(-1).end.toFixed(1)} s`);
  log(`voice: silence = ${stats.after_s.toFixed(1)} s the director chose between blocks + ${stats.inner_s.toFixed(1)} s of the engine's own punctuation gaps inside blocks = ${sil.toFixed(1)} s of ${dur.toFixed(1)} s (${(100 * sil / dur).toFixed(0)} %)`);
  return out;
}
