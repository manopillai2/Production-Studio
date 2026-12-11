// Stage 2b: the voice. Text stories only (your own recording is never replaced).
// Reads plan.voice (the director's delivery for each line: emotion, pace, pitch, volume, pause, style), speaks each line that way,
// then re-times the whole film to the new narration. Backends: "edge" (default, Microsoft neural voice, prosody carries the emotion)
// and "parler" (local Indic Parler-TTS, plain-English emotion descriptions; needs .venv-parler).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { FFMPEG, PREROLL, PY, ROOT, duration, exists, log, pad, readJson, run, tokens, writeJson } from './util.mjs';
import { findVoice } from './narrate.mjs';
import { convertNarration, profileSig } from './polish.mjs';
import { performVoice } from './perform.mjs';
import { performNative } from './tts/index.mjs';
import { performConversational } from './flow.mjs';

const RATE = { slow: '+2%', normal: '+14%', fast: '+24%' };   // a real storyteller speaks about 2.6 words/s inside a phrase (measured on the user's reference recording)
const PHRASE_PAUSE = 0.3;
const phrasesOf = (text) => text.split(/(?<=,)\s+/).map((t) => t.trim()).filter(Boolean);
const PITCH = { low: '-28Hz', normal: '-10Hz', high: '+2Hz' };
// opt-in per story (story.rateShift in %, story.pitchHz in Hz, story.voiceEq = an ffmpeg filter): move the whole directed delivery to suit a chosen voice
const shiftPct = (v, d) => `${parseInt(v, 10) + d >= 0 ? '+' : ''}${parseInt(v, 10) + d}%`;
const shiftHz = (v, d) => `${parseInt(v, 10) + d >= 0 ? '+' : ''}${parseInt(v, 10) + d}Hz`;
const VOLUME = { soft: '-12%', normal: '+0%', strong: '+8%' };
// Indic Parler-TTS understands plain descriptions: speaker name, emotion, speed, pitch, recording quality.
const P_EMOTION = { calm: 'a calm narration', routine: 'a plain, steady narration', pressure: 'a serious, slightly worried narration', worry: 'a worried, sad tone', hunger: 'a sad, quiet tone', comfort: 'a tender, gentle narration', determination: 'a focused, determined narration', hope: 'a hopeful, gently brightening narration', joy: 'a happy, slightly amazed tone', pride: 'a warm, proud and happy tone', relief: 'a soft, moved, happy tone' };
const P_PACE = { slow: 'slow', normal: 'moderate', fast: 'fairly fast' };
const P_PITCH = { low: 'slightly low', normal: 'natural', high: 'slightly high' };
const P_VOL = { soft: ' and soft', normal: '', strong: ' and firm' };
export function parlerDescription(speaker, d) {
  return `${speaker || 'Jaya'}'s voice is ${P_EMOTION[d.emotion] || 'a calm narration'}, with a ${P_PACE[d.pace] || 'moderate'} speed and ${P_PITCH[d.pitch] || 'natural'} pitch${P_VOL[d.volume] || ''}. The recording is of very high quality, with the speaker's voice sounding clear and very close up.`;
}
export const DEFAULT_DELIVERY = { emotion: 'calm', pace: 'normal', pitch: 'normal', volume: 'normal', pause_after: 0.35, style: 'A warm male Tamil storyteller, calm and clear, very clear close recording.' };

export async function voice(story, P, segments, plan, { force = false } = {}) {
  const mode = story.input === 'auto' ? (findVoice(P) ? 'voice' : 'text') : story.input;
  if (mode === 'voice') { log('voice: using your own recording (no synthetic voice)'); return segments; }
  if (story.voiceMode === 'conversational') return performConversational(story, P, segments, { force });   // V4.2: conversational flow layer first, light delivery second
  if (story.voiceMode === 'native') return performNative(story, P, segments, { force });   // interchangeable expressive speech engines (config/tts.json), same Voice Director
  if (story.voiceMode === 'performance') return performVoice(story, P, segments, { force });   // Text-to-Performance (opt-in per story): the Voice Director plans, perform.mjs renders
  if (!plan.voice?.length) { log('voice: plan has no "voice" directions, keeping the plain narrator'); return segments; }
  const backend = story.voiceBackend || 'edge';
  const dir = path.join(P.work, 'voice'); fs.mkdirSync(dir, { recursive: true });
  const neutralFile = path.join(P.work, 'segments.neutral.json');
  if (!exists(neutralFile)) fs.copyFileSync(P.segments, neutralFile);   // the plain-narrator timing, kept so the voice can be redone any time
  const base = readJson(neutralFile).segments;
  const byId = new Map(plan.voice.map((v) => [v.id, { ...DEFAULT_DELIVERY, ...v }]));
  const sig = crypto.createHash('sha1').update(JSON.stringify([backend, story.voice, story.speaker, story.rateShift, story.pitchHz, story.voiceEq, profileSig(story), [...byId.values()], base.map((s) => s.text)])).digest('hex');
  const stateFile = path.join(dir, 'state.json');
  if (!force && exists(stateFile) && readJson(stateFile).sig === sig && exists(P.narration)) { log('voice: already made for these directions (use --force to redo)'); return readJson(P.segments).segments; }

  // short phrases (split at commas) with a small breath between them: the rhythm of a real storyteller
  const items = [];
  base.forEach((s, i) => {
    const d = byId.get(s.id) || DEFAULT_DELIVERY;
    phrasesOf(s.text).forEach((text, j) => items.push({ i, j, text, out: path.join(dir, `${pad(s.id, 3)}-${j}.${backend === 'edge' ? 'mp3' : 'wav'}`),
      rate: shiftPct(RATE[d.pace] || RATE.normal, story.rateShift || 0), pitch: shiftHz(PITCH[d.pitch] || PITCH.normal, story.pitchHz || 0), volume: VOLUME[d.volume] || VOLUME.normal,
      description: backend === 'parler' ? parlerDescription(story.speaker, d) : d.style }));
  });
  const jobsFile = path.join(dir, 'jobs.json');
  writeJson(jobsFile, { backend, voice: story.voice, jobs: items });
  const py = backend === 'parler' ? path.join(ROOT, '.venv-parler', 'Scripts', 'python.exe') : PY;
  log(`voice: speaking ${items.length} phrases of ${base.length} lines with the directed delivery (${backend})...`);
  await run(py, [path.join(ROOT, 'engine', 'speak.py'), jobsFile], { inherit: true });

  const list = []; const out = []; let t = PREROLL; let added = 0;
  for (const [i, s] of base.entries()) {
    const d = byId.get(s.id) || DEFAULT_DELIVERY;
    const mine = items.filter((it) => it.i === i);
    const toks = tokens(s.text); let wi = 0; const words = []; let segStart = null; let segEnd = t;
    for (const [k, it] of mine.entries()) {
      const wav = path.join(dir, `${pad(s.id, 3)}-${it.j}-n.wav`);
      await run(FFMPEG, ['-y', '-i', it.out, '-ar', '48000', '-ac', '2', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', wav]);
      const dur = await duration(wav);
      const last = k === mine.length - 1;
      const pause = last ? Math.min(2.5, Math.max(0.2, d.pause_after)) : PHRASE_PAUSE;
      const padded = path.join(dir, `${pad(s.id, 3)}-${it.j}-p.wav`);
      await run(FFMPEG, ['-y', '-i', wav, '-af', `apad=pad_dur=${pause}`, padded]);
      list.push(`file '${padded.replace(/\\/g, '/')}'`);
      const n = tokens(it.text).length; const chunk = toks.slice(wi, wi + n);
      const wts = chunk.map((w) => Math.max(1, [...w].length)); const tot = wts.reduce((x, y) => x + y, 0); let tt = t;
      chunk.forEach((w, q) => { const dd = (dur * wts[q]) / tot; words.push({ w, start: +tt.toFixed(3), end: +(tt + dd).toFixed(3) }); tt += dd; });
      wi += n; segStart ??= t; segEnd = t + dur; t += dur + pause; added += pause;
    }
    out.push({ ...s, start: +segStart.toFixed(3), end: +segEnd.toFixed(3), words });
  }
  fs.writeFileSync(path.join(dir, 'list.txt'), list.join('\n'));
  const joined = path.join(dir, 'joined.wav');
  await run(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-c', 'copy', joined]);
  await run(FFMPEG, ['-y', '-i', joined, '-af', `${story.voiceEq ? story.voiceEq + ',' : ''}adelay=${Math.round(PREROLL * 1000)}|${Math.round(PREROLL * 1000)}`, P.narration]);
  writeJson(P.segments, { preroll: PREROLL, voice: { backend, name: story.voice, speaker: story.speaker || null }, segments: out });
  await convertNarration(story, P);   // the finalised narration voice (default profile B2); timing is not touched
  writeJson(stateFile, { sig, backend, made: new Date().toISOString() });
  log(`voice: done, narration now ${out.at(-1).end.toFixed(1)} s (plain narrator was ${base.at(-1).end.toFixed(1)} s)`);
  return out;
}
