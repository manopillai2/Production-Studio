// Stage 1: get narration audio and timed text, from your recorded voice or from typed text.
//   voice: local Tamil speech recognition (faster-whisper) times every word of YOUR recording.
//   text : a narrator voice (edge-tts) reads each sentence; sentence clips give exact timing.
// Output: work/narration.wav (with a short quiet lead-in) and work/segments.json
//   [{ id, start, end, text, words:[{w,start,end}] }]  (edit text in segments.json to fix a caption typo, then re-run from "plan")
import fs from 'node:fs';
import path from 'node:path';
import { polishVoice } from './polish.mjs';
import { FFMPEG, PREROLL, PY, ROOT, duration, exists, log, pad, readJson, run, tokens, writeJson } from './util.mjs';

const AUDIO_EXT = ['.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac', '.opus', '.mp4', '.webm', '.wma'];

export function findVoice(P) {
  if (!exists(P.input)) return null;
  const f = fs.readdirSync(P.input).find((n) => AUDIO_EXT.includes(path.extname(n).toLowerCase()));
  return f ? path.join(P.input, f) : null;
}
export const findText = (P) => (exists(path.join(P.input, 'story.txt')) ? path.join(P.input, 'story.txt') : null);

/** One caption-sized word list per segment, timed from the recogniser's words when they line up, else by letters. */
function canonicalWords(text, start, end, rawWords) {
  const toks = tokens(text);
  if (rawWords?.length === toks.length) return toks.map((w, i) => ({ w, start: rawWords[i].start, end: rawWords[i].end }));
  const weights = toks.map((t) => Math.max(1, [...t].length));
  const total = weights.reduce((a, b) => a + b, 0);
  let t = start;
  return toks.map((w, i) => { const d = ((end - start) * weights[i]) / total; const o = { w, start: +t.toFixed(3), end: +(t + d).toFixed(3) }; t += d; return o; });
}

/** Long recognised segments are cut at the biggest pause near the middle, so one picture never has to cover a long stretch. */
function splitLong(seg, maxSeconds = 8.5, maxWords = 22) {
  const long = seg.end - seg.start > maxSeconds || seg.words.length > maxWords;
  if (!long || seg.words.length < 6) return [seg];
  const n = seg.words.length;
  let best = -1; let bestScore = -1;
  for (let i = 2; i < n - 2; i++) {
    const gap = seg.words[i].start - seg.words[i - 1].end;
    const centre = 1 - Math.abs(i - n / 2) / (n / 2);
    const score = gap + centre * 0.25 + (/[.!?।,]$/.test(seg.words[i - 1].w) ? 0.3 : 0);
    if (score > bestScore) { bestScore = score; best = i; }
  }
  const mk = (words) => ({ start: words[0].start, end: words.at(-1).end, text: words.map((w) => w.w).join(' '), words });
  return [...splitLong(mk(seg.words.slice(0, best))), ...splitLong(mk(seg.words.slice(best)))];
}

function finish(rawSegments, P) {
  const segments = [];
  for (const s of rawSegments) {
    const words = canonicalWords(s.text, s.start, s.end, s.words);
    if (!words.length) continue;
    segments.push(...splitLong({ start: s.start, end: s.end, text: s.text, words }));
  }
  segments.forEach((s, i) => { s.id = i; });
  writeJson(P.segments, { preroll: PREROLL, segments });
  return segments;
}

async function fromVoice(story, P, voiceFile) {
  fs.mkdirSync(P.work, { recursive: true });
  const raw = path.join(P.work, 'recognised.json');
  log(`Listening to ${path.basename(voiceFile)} (Tamil speech recognition, local; the first run downloads the model once)...`);
  await run(PY, [path.join(ROOT, 'engine', 'transcribe.py'), voiceFile, raw, story.whisperModel || 'large-v3', story.whisperDevice || 'auto'], { inherit: true });
  const rec = readJson(raw);
  // narration = your recording, with a short quiet lead-in; times shift with it
  await run(FFMPEG, ['-y', '-i', voiceFile, '-vn', '-ar', '48000', '-ac', '2', '-af', `adelay=${Math.round(PREROLL * 1000)}|${Math.round(PREROLL * 1000)}`, P.narration]);
  const shifted = rec.segments.map((s) => ({ ...s, start: s.start + PREROLL, end: s.end + PREROLL, words: s.words.map((w) => ({ ...w, start: w.start + PREROLL, end: w.end + PREROLL })) }));
  const segs = finish(shifted, P);
  if (await polishVoice(story, P, voiceFile)) return readJson(P.segments).segments;   // your voice, polished (default profile B2)
  return segs;
}

async function fromText(story, P, textFile) {
  const dir = path.join(P.work, 'tts');
  fs.mkdirSync(dir, { recursive: true });
  log(`Narrator voice ${story.voice} reading ${path.basename(textFile)}...`);
  await run(PY, [path.join(ROOT, 'engine', 'tts.py'), textFile, dir, story.voice, story.rate], { inherit: true });
  const sentences = readJson(path.join(dir, 'sentences.json'));
  const GAP = 0.45;
  const list = []; const raw = []; let t = PREROLL;
  for (const [i, s] of sentences.entries()) {
    const wav = path.join(dir, `${pad(i, 3)}.wav`);
    await run(FFMPEG, ['-y', '-i', s.file, '-ar', '48000', '-ac', '2', wav]);
    const d = await duration(wav);
    const padded = path.join(dir, `${pad(i, 3)}-p.wav`);
    await run(FFMPEG, ['-y', '-i', wav, '-af', `apad=pad_dur=${GAP}`, padded]);
    list.push(`file '${padded.replace(/\\/g, '/')}'`);
    raw.push({ start: +t.toFixed(3), end: +(t + d).toFixed(3), text: s.text, words: [] });
    t += d + GAP;
  }
  fs.writeFileSync(path.join(dir, 'list.txt'), list.join('\n'));
  const joined = path.join(dir, 'joined.wav');
  await run(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-c', 'copy', joined]);
  await run(FFMPEG, ['-y', '-i', joined, '-af', `adelay=${Math.round(PREROLL * 1000)}|${Math.round(PREROLL * 1000)}`, P.narration]);
  return finish(raw, P);
}

export async function narrate(story, P, { force = false } = {}) {
  if (!force && exists(P.segments) && exists(P.narration)) { log('narration: already done (use --force to redo)'); return readJson(P.segments).segments; }
  const voice = findVoice(P); const text = findText(P);
  const mode = story.input === 'auto' ? (voice ? 'voice' : 'text') : story.input;
  if (mode === 'voice' && !voice) throw new Error(`No recording found. Put your voice file (wav, mp3, m4a...) in ${P.input}`);
  if (mode === 'text' && !text) throw new Error(`No story text found. Put your Tamil text in ${path.join(P.input, 'story.txt')}`);
  const segments = mode === 'voice' ? await fromVoice(story, P, voice) : await fromText(story, P, text);
  const total = segments.at(-1).end;
  log(`narration: ${mode}, ${segments.length} lines, ${total.toFixed(1)} s`);
  return segments;
}
