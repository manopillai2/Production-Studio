// Interchangeable speech-engine adapters (10 Dec 2026). The Voice Director (direct.mjs) plans BLOCKS with plain-language "native" direction; an adapter turns a block
// into speech with a model that understands that direction natively. Opt-in per story: "voiceMode": "native", "ttsEngine": "<name>" (config/tts.json).
// Nothing here holds a key: tokens come from the environment or stories-ta/.env (util.env) and are never printed. Cloud adapters were written from the vendors'
// public documentation and have NOT been run (no keys here); the local adapters need gated weights (licence + token). `tts-status` says exactly what is missing.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { FFMPEG, PREROLL, ROOT, env, exists, log, readJson, run, writeJson } from '../util.mjs';
import { direct, lineWords } from '../direct.mjs';
import { conversationalPlan } from '../flow.mjs';
import { convertNarration, profileSig } from '../polish.mjs';
import { qualityGate } from './quality.mjs';

export const ttsConfig = () => readJson(path.join(ROOT, 'config', 'tts.json'));
const venvPy = (v) => path.join(ROOT, v, 'Scripts', 'python.exe');
const cleanText = (t) => t.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();

/** The text of a block exactly as the author wrote it (only the quotation marks are dropped; they are not spoken). */
export const blockText = (segments, b) => b.lines.map((id) => cleanText(segments.find((s) => s.id === id).text)).join(' ');

const plain = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const first = (s) => (plain(s).match(/^[^.!?]*[.!?]?/) || [''])[0];

/** English description a local model reads (Parler): speaker + the director's direction + the emotion words + audio quality. Gender, age and accent come from the model's own speaker. */
export function parlerDescription(b, cfg) {
  const n = b.native || {}; const w = (n.words || []).join(', ');
  return plain(`${cfg.speaker ? `${cfg.speaker}'s voice.` : (cfg.lead || 'A male speaker with a deep, warm voice.')} ${n.direction || b.delivery || ''} ${w ? `The feeling is ${w}.` : ''} ${cfg.descriptionTail || ''}`);
}

/** Are the model's weights already downloaded to this PC's Hugging Face cache? */
export function hfCached(repo) {
  const base = path.join(process.env.HF_HOME || path.join(process.env.USERPROFILE || process.env.HOME || '', '.cache', 'huggingface'), 'hub', `models--${repo.replace('/', '--')}`, 'snapshots');
  return exists(base) && fs.readdirSync(base).some((d) => exists(path.join(base, d, 'model.safetensors')));
}
async function hfProbe(repo) {   // is the gated model readable with the token we have? (HEAD with the token; the token is never printed)
  const tok = env('HF_TOKEN') || env('HUGGING_FACE_HUB_TOKEN');
  if (!tok) return { ok: false, why: 'no HF_TOKEN in stories-ta/.env or the environment' };
  try {
    const r = await fetch(`https://huggingface.co/${repo}/resolve/main/config.json`, { method: 'HEAD', headers: { Authorization: `Bearer ${tok}` } });
    if (r.status === 200 || r.status === 302) return { ok: true, why: 'token accepted, the model files are readable' };
    if (r.status === 401) return { ok: false, why: 'the token is not valid (401)' };
    if (r.status === 403) return { ok: false, why: 'the token is valid but this account has not accepted the model licence yet (403)' };
    return { ok: false, why: `unexpected answer ${r.status}` };
  } catch (e) { return { ok: false, why: `cannot reach huggingface.co (${e.message})` }; }
}

const STEPS = {
  hf: (repo, extra = []) => [
    'Create a free account at https://huggingface.co/join (or sign in).',
    `Open https://huggingface.co/${repo} while signed in, read the licence and press the button that agrees to share your Hugging Face information / accepts the licence (access is granted automatically).`,
    'Open https://huggingface.co/settings/tokens > Create new token > type "Read" > copy it.',
    'Open stories-ta/.env (copy .env.example to .env if it does not exist) and add one line: HF_TOKEN=<the token>. Never paste the token into the chat.',
    ...extra,
  ],
  key: (name, where, extra = []) => [`Get an API key at ${where}.`, `Add one line to stories-ta/.env: ${name}=<the key>. Never paste the key into the chat.`, ...extra],
};

/** { ready, problems[], steps[] } for one engine. */
export async function engineStatus(name) {
  const cfg = ttsConfig().engines[name];
  if (!cfg) return { ready: false, problems: [`no engine "${name}" in config/tts.json`], steps: [] };
  const problems = []; let steps = [];
  if (cfg.paid && !cfg.enabled) return { ready: false, problems: ['paid external service: switched off. It needs the user\'s explicit approval (cost per story and per month first).'], steps: [] };
  if (cfg.venv && !exists(venvPy(cfg.venv))) { problems.push(`Python environment ${cfg.venv} is missing`); steps.push(`I create ${cfg.venv} and install its packages (I ask you before installing anything from GitHub).`); }
  if (name === 'parler' && exists(venvPy('.venv-parler'))) {
    const r = await run(venvPy('.venv-parler'), ['-c', 'import parler_tts, torch; print(torch.cuda.is_available())'], { allowFail: true });
    if (r.code !== 0) problems.push('parler_tts is not importable in .venv-parler'); else if (!/True/.test(r.stdout)) problems.push('no GPU visible to torch in .venv-parler');
  }
  if (cfg.localDir && exists(path.join(ROOT, cfg.localDir, 'model.safetensors'))) { /* pinned local copy: offline, no token */ }
  else if (cfg.gated && hfCached(cfg.repo) && !process.env.STORIES_TTS_ONLINE) process.env.HF_HUB_OFFLINE = '1';   // weights are on this PC: run fully offline, no token and no network needed
  else if (cfg.gated) {
    const p = await hfProbe(cfg.repo);
    if (!p.ok) { problems.push(`${cfg.repo}: ${p.why}`); steps = steps.concat(STEPS.hf(cfg.repo, name === 'indic-speak' ? ['Indic-Speak runs the model repository\'s own inference.py: I will show you what it does and ask your approval before the first run.'] : [])); }
  }
  if (cfg.keyEnv && !env(cfg.keyEnv)) {
    problems.push(`${cfg.keyEnv} is not set`);
    const where = { gemini: 'https://aistudio.google.com/apikey (Google AI Studio; text you send goes to Google)', elevenlabs: 'https://elevenlabs.io/app/developers (commercial use needs a paid plan)', sarvam: 'https://indus.sarvam.ai/key-management (₹100 free credit on sign-up)' }[name] || 'the vendor site';
    steps = steps.concat(STEPS.key(cfg.keyEnv, where));
  }
  if (name === 'elevenlabs' && !cfg.voiceId) { problems.push('config/tts.json elevenlabs.voiceId is empty'); steps.push('Pick a Tamil-capable male voice in your ElevenLabs library, copy its voice id, and tell me (a voice id is not secret).'); }
  if (name === 'sarvam' && !cfg.speaker) { problems.push('config/tts.json sarvam.speaker is empty'); steps.push('Choose a Tamil speaker from the Sarvam voices page and tell me its name.'); }
  return { ready: problems.length === 0, problems, steps };
}

// ---------- cloud adapters (REST; written from the public docs, not yet run) ----------
const b64 = (s) => Buffer.from(s, 'base64');
async function pcmToWav(buf, rate, out) {
  const raw = `${out}.pcm`; fs.writeFileSync(raw, buf);
  await run(FFMPEG, ['-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', raw, '-ar', '24000', out]); fs.unlinkSync(raw);
}
async function post(url, headers, body, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
    if (r.ok) return r;
    if (i === tries || ![429, 500, 502, 503].includes(r.status)) throw new Error(`${url.split('?')[0]} answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
    await new Promise((s) => setTimeout(s, 2000 * i));
  }
}
const CLOUD = {
  async gemini(j, cfg) {   // Gemini API (AI Studio key): the director's notes go in the prompt, in the documented transcript layout; audio comes back as 24 kHz 16-bit PCM
    if (Buffer.byteLength(j.text, 'utf8') > cfg.maxBytes) throw new Error(`block ${j.id}: ${Buffer.byteLength(j.text, 'utf8')} bytes of Tamil text, the limit per request is ${cfg.maxBytes}; split the block`);
    const prompt = `### DIRECTOR'S NOTES\n${plain(j.direction)} ${j.words.length ? `Feeling: ${j.words.join(', ')}.` : ''} Speak natural colloquial Tamil exactly as written. Do not add, skip or repeat any word and do not read these notes aloud.\n\n#### TRANSCRIPT\n${j.text}`;
    const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent`, { 'x-goog-api-key': env(cfg.keyEnv) },
      { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg.voice } } } } });
    const d = (await r.json()).candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (!d) throw new Error(`block ${j.id}: Gemini returned no audio`);
    await pcmToWav(b64(d.data), 24000, j.wav);
  },
  async elevenlabs(j, cfg) {   // audio tags built from the director's emotion words, e.g. "[warm] [wistful] text" (whether v4 reads these as tags is vendor-documented, unverified here)
    const tags = cfg.tagMode === 'words' ? j.words.map((w) => `[${w}]`).join(' ') : '';
    if (j.text.length > cfg.maxChars) throw new Error(`block ${j.id}: ${j.text.length} characters, the configured limit is ${cfg.maxChars}`);
    const r = await post(`https://api.elevenlabs.io/v1/text-to-speech/${cfg.voiceId}?output_format=pcm_24000`, { 'xi-api-key': env(cfg.keyEnv) }, { text: `${tags} ${j.text}`.trim(), model_id: cfg.model, language_code: 'ta' });
    await pcmToWav(Buffer.from(await r.arrayBuffer()), 24000, j.wav);
  },
  async sarvam(j, cfg) {   // no documented emotion parameter: only the pace follows the director; chosen speaker and model do the rest
    if (j.text.length > cfg.maxChars) throw new Error(`block ${j.id}: ${j.text.length} characters, Sarvam allows ${cfg.maxChars} per request; split the block`);
    const r = await post('https://api.sarvam.ai/text-to-speech', { 'api-subscription-key': env(cfg.keyEnv) },
      { text: j.text, target_language_code: 'ta-IN', speaker: cfg.speaker, model: cfg.model, pace: Math.min(1.3, Math.max(0.7, +(1 + (j.rate || 0) / 100).toFixed(2))), speech_sample_rate: 24000 });
    const a = (await r.json()).audios?.[0]; if (!a) throw new Error(`block ${j.id}: Sarvam returned no audio`);
    fs.writeFileSync(j.wav, b64(a));
  },
};

/** Render the director's blocks with a native engine. only = block ids for a short sample (nothing in the story's own files is touched). */
export async function performNative(story, P, segments, { force = false, only = null, tag = '' } = {}) {
  const name = story.ttsEngine || ttsConfig().default; let cfg = ttsConfig().engines[name];
  const vname = story.ttsVoice || ''; if (vname && cfg?.voices?.[vname]) { cfg = { ...cfg, ...cfg.voices[vname] }; tag = `-${vname}${tag}`; }   // one of the model's own native voices
  const st = await engineStatus(name);
  if (!st.ready) throw new Error(`speech engine "${name}" is not ready:\n - ${st.problems.join('\n - ')}\nWhat to do:\n${st.steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`);
  let perf;   // conversational-first for every engine (10 Dec 2026): passages of connected thoughts, light delivery; story.conversational === false keeps the older block director
  if (story.conversational !== false) { const c = await conversationalPlan(story, P, segments); segments = c.pseg; perf = c.perf; } else perf = await direct(story, P, segments, { force: false });
  if (story.endTailMs != null && !only) { const lb = perf.blocks.at(-1); lb.after = { ...lb.after, ms: Math.min(lb.after.ms, story.endTailMs) }; }
  const dir = path.join(P.work, `native-${name}${tag}`); fs.mkdirSync(dir, { recursive: true });
  const blocks = perf.blocks.map((b, i) => ({ b, i })).filter(({ i }) => !only || only.includes(i));
  const jobs = blocks.map(({ b, i }) => {
    const text = blockText(segments, b); const n = b.native || { direction: b.delivery, words: [] };
    const sig = crypto.createHash('sha1').update(JSON.stringify([name, cfg, text, n, story.voice])).digest('hex').slice(0, 8);
    return { id: i, text, direction: n.direction, words: n.words, rate: b.rate, moment: b.moment?.type || (b.role && b.role !== 'narration' ? b.role : ''), intensity: b.moment?.intensity ?? b.intensity ?? 0, style_override: story.ttsStyles ? (story.ttsStyles[String(i)] ?? '') : null, seed: story.ttsSeeds?.[String(i)] ?? (cfg.seedBase ? cfg.seedBase + i : 1000), description: name === 'parler' ? parlerDescription(b, cfg) : '', style: (n.words || []).join(', '), wav: path.join(dir, `block-${String(i).padStart(2, '0')}-${sig}.wav`), lines: b.lines };
  });
  const generate = async (list) => { const jf = path.join(dir, `jobs-${Date.now()}.json`); writeJson(jf, { cfg: { ...cfg, voice: cfg.voice || story.voice }, work: dir, jobs: list }); await run(venvPy(cfg.venv), [path.join(ROOT, 'engine', 'tts', cfg.script), jf], { inherit: true }); return readJson(`${jf}.result.json`); };
  const todo = jobs.filter((j) => force || !exists(j.wav));
  const t0 = Date.now(); let perJob = [];
  if (todo.length) {
    log(`voice: ${name}: generating ${todo.length} of ${jobs.length} blocks (each block is one generation)...`);
    if (cfg.script) {
      perJob = await generate(todo);
    } else for (const j of todo) { const t = Date.now(); await CLOUD[name](j, cfg); perJob.push({ id: j.id, seconds: +((Date.now() - t) / 1000).toFixed(2), vram_gb: 0 }); log(`[${name}] block ${j.id} done`); }
  } else log(`voice: ${name}: all ${jobs.length} blocks already generated (use --force to redo)`);
  const gen = { seconds: +((Date.now() - t0) / 1000).toFixed(1), blocks_generated: todo.length, per_block: perJob, peak_vram_gb: Math.max(0, ...perJob.map((x) => x.vram_gb || 0)) };
  // quality gate: check every generated passage against the script; regenerate only the failed ones (limited retries); never edit the script
  let gateReport = null;
  if (cfg.script && story.qualityGate !== false && (cfg.generative || story.qualityGate === true) && exists(venvPy('.venv-svc')) && (todo.length || story.qualityGate === 'force' || !exists(path.join(dir, 'gate-report.json')))) gateReport = await qualityGate({ story, cfg, dir, jobs, generate });
  // join, trim edge silence, time the words
  const byId = new Map(segments.map((s) => [s.id, s]));
  const asm = { blocks: blocks.map(({ b, i }, k) => ({ id: i, wav: jobs[k].wav, after_ms: b.after.ms, words: b.lines.flatMap((id) => lineWords(byId.get(id).text).map((w, idx) => ({ line: id, idx, text: w }))) })), out_wav: path.join(dir, 'performed.wav'), out_words: path.join(dir, 'words.json'), align: true, lastTailMs: only ? 300 : (story.endTailMs ?? 2500) };
  writeJson(path.join(dir, 'asm.json'), asm);
  await run(venvPy(exists(venvPy('.venv-svc')) ? '.venv-svc' : '.venv'), [path.join(ROOT, 'engine', 'tts', 'assemble.py'), path.join(dir, 'asm.json')], { inherit: true });
  const { words, stats } = readJson(asm.out_words);
  writeJson(path.join(dir, 'generation-stats.json'), { engine: name, ...gen, speech_requests: jobs.length, aligned_by: stats.aligned_by });
  if (only) return { dir, wav: asm.out_wav, gen, jobs, stats, gateReport };
  const ms = Math.round(PREROLL * 1000);
  await run(FFMPEG, ['-y', '-i', asm.out_wav, '-ar', '48000', '-ac', '2', '-af', `adelay=${ms}|${ms}`, P.narration]);
  const out = segments.map((s) => {
    const ws = lineWords(s.text); const times = ws.map((w, k) => words.find((x) => x.line === s.id && x.idx === k)).map((x, k, arr) => x || arr[k - 1] || arr.find(Boolean));
    const ow = ws.map((w, k) => ({ w, start: +(times[k].start + PREROLL).toFixed(3), end: +(times[k].end + PREROLL).toFixed(3) }));
    return { ...s, start: ow[0].start, end: ow.at(-1).end, words: ow };
  });
  writeJson(P.segments, { preroll: PREROLL, voice: { backend: `native-${name}`, name: cfg.voice || cfg.speaker || name }, segments: out });
  if (story.voiceProfile && story.voiceProfile !== 'none') await convertNarration(story, P, { dynamic: true });
  writeJson(path.join(dir, 'state.json'), { made: new Date().toISOString(), engine: name, speech_requests: jobs.length });
  log(`voice: ${name}: ${jobs.length} speech requests, narration ${out.at(-1).end.toFixed(1)} s, generation ${gen.seconds} s, peak GPU memory ${gen.peak_vram_gb} GB`);
  return out;
}
