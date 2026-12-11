// The Voice Director: from plain Tamil text to a full PERFORMANCE plan (work/performance.json). Text-to-Performance, not text-to-speech.
// Reads the whole scene first, then decides per line: emotion + intensity in context, delivery curve (pace / pitch / volume from the start to the end of
// the line), which words get emphasis, where a breath or a real silence belongs, and which lines must be spoken in ONE continuous breath.
// Three ways to get the plan (best first): the Claude API (ANTHROPIC_API_KEY in stories-ta/.env), an Opus helper in a coding session (the request is
// written to work/direction-request.md and the reply saved as work/performance.json), or the built-in rule-based director (always available).
// The plan only ever describes HOW to speak. It never changes, adds or removes a word.
import fs from 'node:fs';
import path from 'node:path';
import { env, exists, log, readJson, tokens, writeJson } from './util.mjs';

/** What the current TTS engine (Microsoft neural, ta-IN) genuinely supports, measured on 10 Dec 2026. Everything the director asks for stays inside this. */
export const ENGINE_FACTS = {
  baseline: { rate: 6, pitch: -10, volume: 0 },        // storyteller baseline: rate %, pitch Hz, volume %
  ranges: { rate: [-30, 20], pitch: [-35, 14], volume: [-30, 10] },   // what the engine accepts per request
  natural: { rate: [-14, 12], pitch: [-16, 8], volume: [-12, 6] },   // what still sounds like a native speaker (measured 10 Dec 2026): beyond this the voice sounds like a careful foreigner
  emphasisStrength: [1, 2, 3],
  pause: { none: [0, 0], breath: [100, 200], beat: [300, 600], silence: [700, 1500], reflect: [900, 2000] },
  // silence is rare and earned (user, 10 Dec 2026: 30 pauses / 21.8 s in a 98 s scene was "mechanical silence"). Pauses >= 250 ms are the ones a listener notices.
  budget: { measurableMs: 250, perLines: 3, silenceShare: 0.09, wordsPerSecond: 2.5 },
};

export const DIRECTOR_SYSTEM = `You are the VOICE DIRECTOR of a Tamil storytelling channel: an experienced native Tamil storyteller who coaches a narrator. The narrator is one warm, deep male voice that never changes; only the DELIVERY changes. Your job is Text-to-Performance: before any audio is made, understand the whole scene and decide how a great storyteller would perform it, so the listener FEELS it. Authenticity of emotion matters more than speed or duration.

READ THE WHOLE SCENE FIRST. Work out what the narrator wants to communicate; what the listener should feel and when; where intensity should build and where it should release; which lines stay emotionally plain (facts, scene-setting) so the peaks land. Judge every line in the context of the lines around it, never as an isolated sentence. Dialogue lines are still the same narrator, coloured by the speaker's mood (an excited uncle is brighter and quicker, a proud father warmer and firmer).

1. CONTINUITY IS THE DEFAULT. A storyteller keeps connected thoughts connected: a setup that rushes into its answer, a list, a sentence that continues the previous sentence's idea, a question that follows its own build-up. These lines are spoken in one flow with NO gap (pause_after kind none, and join_next true). Silence is rare and earned; it is never a way of "adding emotion". A previous version failed exactly here: 29 audible pauses and 21 seconds of silence in a 98 second scene sounded mechanical. PAUSE BUDGET for this scene: at most one audible pause (250 ms or longer) per 3 lines on average, and all silence together at most about 9 percent of the scene, not counting a pause the author fixed. Count them before you answer. Most sentence ends should be none (flow on) or a breath (100-200 ms, barely audible, only so the listener can follow). Use beat / silence / reflect only at the few moments that earn them: after something heavy, before a reveal, after a rhetorical question the listener must answer inside, at a real turning point.

2. THE LANGUAGE OF PERFORMANCE (all small and human-sized; the engine controls only these):
- emotion (a word) + secondary + intensity 0 to 1, plus one plain-English delivery note. Plan intensity across the whole scene: build gradually, peak once or twice, release. Do not set every line to the same level.
- stages: modulation INSIDE a sentence. A list of up to 3 stages {"from_word": index, "rate": r, "pitch": p, "volume": v}; each stage lasts until the next one begins. A stage must begin at a natural thought boundary (after a word that ends a clause: a comma, a participle like -ட்டு, a "-ம்போது" / "-ஆலும்" clause, the start of the contrast or of the question's target) and be at least 3 words long. rate = percent change from the narrator's baseline speed (-14 to +12), pitch = Hz change from baseline (-16 to +8), volume = percent change (-12 to +6). Change gradually between neighbouring stages (rate at most 6 points, pitch at most 6 Hz): the listener should hear ONE voice shaping a thought (steady, then tightening into the contrast, then slowing on the key word, then settling), not a voice switching. A plain line gets one stage. Use stages mostly on long or emotionally turning sentences.
- DYNAMIC SPEED follows meaning: quicker for excitement, lists and momentum (up to +12 percent); slower for weighty facts, shame and the heart of a question (down to -14 percent). Questions are a little slower with a lifted end; trailing-off sadness slows towards the end of the line.
- emphasis: the WORDS that carry the meaning, 0-based index into the line's words split on spaces, strength 1 (light, only nudges the stage), 2 (clear), 3 (strong). It is rendered by giving that word its own tiny run: slightly slower, a lift in pitch and level. Use 0 to 2 per line, only meaning words: the contrast word, the real target of a question, the number that matters, the word the listener must remember. If everything is emphasised nothing is.
- breaks: a breath INSIDE a line ({"after_word": index, "ms": 80-200}) only where a real speaker would breathe or lean on a thought. A one-thought sentence is never split. Most lines have none.
- join_next: true when this line and the next are one breath of thought (pause_after must then be none).
- pause_after: {"kind": none | breath | beat | silence | reflect, "ms": n, "why": ".."}. none = 0. breath = 100-200. beat = 300-600 (a thought lands). silence = 700-1500 (after something heavy). reflect = 900-2000 (a rhetorical question the listener answers in their head, or a real turning point). If the author marked a pause (for example "PAUSE 2 seconds") keep it exactly and add "fixed": true.

3. THE EMOTIONS (recipes; always subtle):
- Controlled anger: firmer, a little lower, steady or slightly slower, short stages, strong emphasis on the accusing word; NOT louder, NOT faster.
- Disappointment: a little slower and lower, volume softening toward the end, a falling stage; NOT tearful.
- Curiosity: a touch slower, the pitch lifting at the question's target word; NOT excited.
- Affection and warmth: softer volume, slightly lower pitch, unhurried, gentle emphasis on the loved word.
- Suspense: slowing and quieting through the build-up, the key word held, then (rarely) a real silence before the reveal.
- Confidence: steady pace, clear emphasis, no hurry, lines settle downward.
- Happiness: slightly brighter pitch, a little quicker, lighter volume; never shouting.
- Pride, shame, nostalgia and settled conviction fit between these: choose the nearest recipe and say what you chose in the delivery note.

4. WHAT THE ENGINE CANNOT DO: whispers, breaking voices, laughter, a smooth pitch contour inside one stage. Do not ask for them. Stay inside the ranges. No acting; an experienced storyteller is subtle. Never change the narrator's voice.

OUTPUT: ONLY one JSON object, no prose, no markdown fence:
{"scene":{"intent":"what the narrator is trying to communicate","listener_journey":"what the listener should feel, in order","arc":[{"lines":[first_id,last_id],"feeling":"..","energy":0.0-1.0}],"audible_pauses_counted":n,"silence_seconds_estimate":s},
 "lines":[{"id":0,"role":"hook|setup|question|reflection|dialogue|fact|turn|release|closing","emotion":"..","secondary":"..","intensity":0.0-1.0,"speaker":"narrator|<character>","delivery":"one plain-English sentence","stages":[{"from_word":0,"rate":r,"pitch":p,"volume":v}],"emphasis":[{"word":index,"strength":1-3}],"breaks":[{"after_word":index,"ms":80-200}],"join_next":false,"pause_after":{"kind":"none","ms":0,"why":".."}}]}
Every line id exactly once, in order. The last line's pause_after is the silence before whatever comes next (the next scene); use none/0 only if the film ends there. Never change, add or drop a word; direction only.`;

/** Words of a line exactly as the performance indexes them. */
export const lineWords = (text) => tokens(text);

export function directionRequest(story, segments) {
  const lines = segments.map((s) => `${s.id}: ${s.text}`).join('\n');
  const notes = story.notes ? `\nAUTHOR'S NOTES (context only; keep any pause the author fixed):\n${story.notes}\n` : '';
  return `${DIRECTOR_SYSTEM}\n\nSTORY: ${story.title || ''}\nNARRATOR: one warm deep male Tamil voice, speaking to "you" (second person).${notes}\nTHE SCENE (id: text; the words of each line are counted by splitting on spaces):\n${lines}\n`;
}

export function writeDirectionRequest(story, P, segments) {
  const f = path.join(P.work, 'direction-request.md');
  fs.mkdirSync(P.work, { recursive: true });
  fs.writeFileSync(f, directionRequest(story, segments));
  return f;
}

const clamp = (v, [lo, hi], d = 0) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
const pair = (v, range) => { const a = Array.isArray(v) ? v : [v, v]; return [clamp(a[0], range), clamp(a[1] ?? a[0], range)]; };
const MIN_STAGE_WORDS = 3;
const KIND_RANK = { none: 0, breath: 1, beat: 2, silence: 3, reflect: 4 };
const KINDS_DOWN = ['none', 'breath', 'beat', 'silence', 'reflect'];

/** Stages of a line: the director's own (validated) or derived from the older start-to-end curve (stepwise, at least 3 words each). */
function stagesOf(d, n, ws, N) {
  let st = Array.isArray(d.stages) ? d.stages.filter((x) => x && Number.isInteger(x.from_word) && x.from_word >= 0 && x.from_word < n) : [];
  if (st.length) {
    st = st.sort((a, b) => a.from_word - b.from_word);
    if (st[0].from_word !== 0) st.unshift({ ...st[0], from_word: 0 });
    const out = [];
    for (const s of st) {
      const prev = out.at(-1);
      if (prev && (s.from_word - prev.from_word < MIN_STAGE_WORDS || n - s.from_word < MIN_STAGE_WORDS)) continue;   // too short to be a real stage: keeps the sentence from breaking up
      out.push({ from_word: s.from_word, rate: clamp(s.rate, N.rate), pitch: clamp(s.pitch, N.pitch), volume: clamp(s.volume, N.volume) });
      if (out.length === 3) break;
    }
    return out;
  }
  const r = pair(d.rate, N.rate); const p = pair(d.pitch, N.pitch); const v = pair(d.volume, N.volume);
  const at = (k) => { const t = n > 1 ? k / (n - 1) : 0; return { rate: r[0] + (r[1] - r[0]) * t, pitch: p[0] + (p[1] - p[0]) * t, volume: v[0] + (v[1] - v[0]) * t }; };
  const out = [{ from_word: 0, ...at(0) }];
  for (let k = MIN_STAGE_WORDS; k <= n - MIN_STAGE_WORDS && out.length < 3; k++) {
    const cur = out.at(-1); const a = at(k);
    if (k - cur.from_word >= 4 && (Math.abs(a.rate - cur.rate) >= 3 || Math.abs(a.pitch - cur.pitch) >= 3 || Math.abs(a.volume - cur.volume) >= 3)) out.push({ from_word: k, ...a });
  }
  return out.map((s) => ({ from_word: s.from_word, rate: Math.round(s.rate), pitch: Math.round(s.pitch), volume: Math.round(s.volume) }));
}

/** The audible-pause budget (the part of the director that stops mechanical silence). Weakest pauses are weakened first. */
function enforcePauseBudget(lines, segments, warnings) {
  const B = ENGINE_FACTS.budget;
  const words = segments.reduce((a, s) => a + lineWords(s.text).length, 0);
  const est = words / B.wordsPerSecond;
  const fixed = lines.filter((l) => l.pause_after.fixed);
  const fixedMs = fixed.reduce((a, l) => a + l.pause_after.ms, 0);
  const maxCount = Math.ceil(lines.length / B.perLines) + fixed.length;
  const maxMs = B.silenceShare * est * 1000 + fixedMs;
  const audible = () => lines.filter((l) => l.pause_after.ms >= B.measurableMs);
  const total = () => lines.reduce((a, l) => a + l.pause_after.ms, 0);
  let guard = 200;
  while ((audible().length > maxCount || total() > maxMs) && guard-- > 0) {
    const cand = lines.filter((l) => !l.pause_after.fixed && l.pause_after.ms >= 120)
      .sort((a, b) => (KIND_RANK[a.pause_after.kind] + a.intensity) - (KIND_RANK[b.pause_after.kind] + b.intensity));
    if (!cand.length) break;
    const l = cand[0]; const k = KINDS_DOWN[Math.max(0, KIND_RANK[l.pause_after.kind] - 1)];
    const [lo, hi] = ENGINE_FACTS.pause[k];
    warnings.push(`pause budget: line ${l.id} ${l.pause_after.kind} ${l.pause_after.ms} ms weakened to ${k}`);
    l.pause_after = { kind: k, ms: k === 'none' ? 0 : Math.min(hi, Math.max(lo, Math.round((lo + hi) / 2))), why: l.pause_after.why };
    if (k === 'none') l.join_next = true;
  }
  return { audible: audible().length, silence: Math.round(total()) / 1000, est: Math.round(est) };
}

/** Make any reply safe: right ids, values inside the engine's real ranges, word indexes that exist, stages that never chop a sentence into pieces
 *  shorter than 3 words, and a pause budget. Returns { performance, warnings }. */
export function validatePerformance(perf, segments) {
  const warnings = [];
  const N = ENGINE_FACTS.natural; const byId = new Map((perf.lines || []).map((l) => [l.id, l]));
  const lines = segments.map((s, i) => {
    const l = byId.get(s.id);
    if (!l) { warnings.push(`line ${s.id}: no direction, using neutral`); }
    const ws = lineWords(s.text); const n = ws.length; const d = l || {};
    const emphasis = (d.emphasis || []).filter((e) => Number.isInteger(e.word) && e.word >= 0 && e.word < n).map((e) => ({ word: e.word, strength: clamp(Math.round(e.strength), [1, 3], 1) }));
    const breaks = (d.breaks || []).filter((b) => Number.isInteger(b.after_word) && b.after_word >= 0 && b.after_word < n - 1).map((b) => ({ after_word: b.after_word, ms: clamp(b.ms, [80, 200], 150) }));
    const last = i === segments.length - 1;
    const pa = d.pause_after || { kind: 'breath', ms: 150 };
    const kind = ENGINE_FACTS.pause[pa.kind] ? pa.kind : 'breath';
    const [lo, hi] = ENGINE_FACTS.pause[kind];
    const author = pa.fixed === true;   // an author-fixed pause may exceed the bands
    const ms = kind === 'none' ? 0 : author ? Math.max(0, +pa.ms || 0) : clamp(pa.ms, [lo, hi], lo);
    return {
      id: s.id, role: d.role || 'setup', emotion: d.emotion || 'calm', secondary: d.secondary || '', intensity: clamp(d.intensity, [0, 1], 0.3),
      speaker: d.speaker || 'narrator', delivery: d.delivery || '',
      stages: stagesOf(d, n, ws, N), emphasis, breaks, join_next: !last && !!d.join_next && kind === 'none',
      pause_after: { kind, ms, why: pa.why || '', ...(author ? { fixed: true } : {}) },
    };
  });
  const budget = enforcePauseBudget(lines, segments, warnings);
  return { performance: { scene: perf.scene || {}, lines, model: perf.model || '', budget }, warnings };
}

// ---- rule-based director: always available, no key, no network. Good defaults; the Opus director is better at reading context. ----
const QUOTE = /[“”"]/;
const MONEY = /(ரூபாய்|லட்ச|ஆயிரம்|சம்பளம்)/;
export function heuristicDirection(segments, story = {}) {
  const lines = segments.map((s, i) => {
    const ws = lineWords(s.text); const n = ws.length; const text = s.text.trim();
    const isQ = /\?[”"]?$/.test(text); const isQuote = QUOTE.test(text); const isLast = i === segments.length - 1;
    const short = n <= 5; const next = segments[i + 1]; const nextShort = next && lineWords(next.text).length <= 5;
    let role = isQuote ? 'dialogue' : isQ ? 'question' : 'setup'; let emotion = 'calm'; let rate = [0, 0]; let pitch = [0, 0]; let volume = [0, 0]; let intensity = 0.3;
    if (isQ) { emotion = 'curious'; rate = [-6, -9]; pitch = [-2, 4]; intensity = 0.5; }
    if (isQuote) { emotion = 'lively'; rate = [4, 6]; pitch = [5, 6]; volume = [2, 2]; intensity = 0.5; }
    const frac = i / Math.max(1, segments.length - 1);
    if (frac > 0.55 && !isQuote) { rate = [rate[0] - 6, rate[1] - 9]; pitch = [pitch[0] - 6, pitch[1] - 9]; volume = [volume[0] - 6, volume[1] - 8]; emotion = emotion === 'calm' ? 'reflective' : emotion; intensity = Math.max(intensity, 0.55); }
    if (isLast) { rate = [-10, -14]; pitch = [-10, -14]; volume = [-8, -10]; emotion = 'settled'; role = 'closing'; }
    const emphasis = [];
    ws.forEach((w, k) => { if (MONEY.test(w) && k > 0 && /^[\d஀-௿]/.test(ws[k - 1]) && emphasis.length < 2) emphasis.push({ word: k - 1, strength: 2 }); });
    if (isQ && n >= 2) emphasis.push({ word: n - 1, strength: 2 });
    const breaks = [];
    // a real breath only inside long sentences, at a comma near the middle
    if (n >= 12) { let best = -1; ws.forEach((w, k) => { if (/[,،]$/.test(w) && k > 3 && k < n - 3 && (best < 0 || Math.abs(k - n / 2) < Math.abs(best - n / 2))) best = k; }); if (best >= 0) breaks.push({ after_word: best, ms: 220 }); }
    let kind = 'breath'; let ms = 250; let why = 'ordinary sentence end';
    if (short && nextShort && !isQ) { kind = 'none'; ms = 0; why = 'short lines delivered together'; }
    else if (isQ) { kind = 'reflect'; ms = 1100; why = 'question the listener answers inside'; }
    else if (/\.\.\.|…/.test(text)) { kind = 'silence'; ms = 1000; why = 'trailing thought'; }
    else if (frac > 0.55 && n >= 6) { kind = 'beat'; ms = 550; why = 'emotional line, let it land'; }
    return { id: s.id, role, emotion, secondary: '', intensity, speaker: isQuote ? 'speaker' : 'narrator', delivery: 'rule-based default', rate, pitch, volume, emphasis, breaks, join_next: kind === 'none', pause_after: { kind, ms, why } };
  });
  return { scene: { intent: 'rule-based default (no context model was available)' }, lines, model: 'rule-based' };
}

function findJson(text) {
  const a = text.indexOf('{'); const b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('the director reply has no JSON');
  return JSON.parse(text.slice(a, b + 1));
}

/** Get the performance plan for a story: saved plan, else the API director, else the rule-based director. */
export async function direct(story, P, segments, { force = false } = {}) {
  const file = path.join(P.work, 'performance.json');
  if (!force && exists(file)) {
    const { performance, warnings } = validatePerformance(readJson(file), segments);
    warnings.forEach((w) => log(`direct: ${w}`));
    log(`direct: using the saved performance plan (${performance.model || 'unknown director'})`);
    return performance;
  }
  let raw; let model = 'rule-based';
  if (env('ANTHROPIC_API_KEY')) {
    const key = env('ANTHROPIC_API_KEY'); model = env('STORIES_CLAUDE_MODEL') || 'claude-opus-5-5';
    log(`direct: asking the Voice Director (${model}) to read the whole scene...`);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: 16000, messages: [{ role: 'user', content: directionRequest(story, segments) }] }),
    });
    const j = await r.json(); if (!r.ok) throw new Error(`director API error: ${JSON.stringify(j).slice(0, 300)}`);
    raw = findJson(j.content.map((b) => b.text || '').join(''));
  } else {
    const f = writeDirectionRequest(story, P, segments);
    log(`direct: no ANTHROPIC_API_KEY, using the rule-based director. For the context-aware Opus director, give the request ${f} to an Opus helper and save its JSON reply as ${file}.`);
    raw = heuristicDirection(segments, story);
  }
  raw.model = raw.model || model;
  const { performance, warnings } = validatePerformance(raw, segments);
  warnings.forEach((w) => log(`direct: ${w}`));
  writeJson(file, performance);
  return performance;
}
