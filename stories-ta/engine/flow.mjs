// Conversational Flow Layer (10 Dec 2026, V4.2). Runs BEFORE any performance planning: "natural human conversation first, emotional performance second".
// It reads the whole scene and decides (1) which script lines are one thought and are said in one go (a PASSAGE = one speech request), (2) which words never separate,
// (3) where a person would breathe, run on, change thought or fall silent, (4) which few moments genuinely carry an emotion. The author's script is never touched:
// the narration-ready version (minor connective words allowed, every edit logged) is saved separately in work/narration-script.json and .txt.
// Delivery is then derived lightly: ordinary storytelling = the narrator's own relaxed baseline, no per-sentence speed/pitch/volume games; only real moments
// move the baseline, by small amounts. The old Voice Director (direct.mjs) is untouched and still serves the older voice modes.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, exists, log, readJson, tokens, writeJson } from './util.mjs';
import { directorConfig, callDirector } from './director-providers.mjs';
import { ENGINE_FACTS, findJson } from './direct.mjs';
import { performVoice } from './perform.mjs';

const KEEP = { flow: 0.10, breath: 0.18, turn: 0.32 };                      // seconds of silence kept at a punctuation mark inside a passage (only ever LESS than the engine made)
const DEFAULT_KEEP = (w) => (/[…]|\.\.\.["”]?$/.test(w) ? 0.2 : /[,;:]["”]?$/.test(w) ? 0.18 : /[.!?]["”]?$/.test(w) ? 0.12 : null);
const MOMENTS = ['humiliation', 'disappointment', 'conflict', 'happiness', 'painful_memory', 'realisation', 'lesson', 'conclusion', 'curiosity', 'affection', 'pride'];
const norm = (w) => w.replace(/[^\u0B80-\u0BFF0-9]/g, '');                  // Tamil letters and digits only
const nwords = (t) => tokens(t).map(norm).filter(Boolean);
const MAX_WORDS = 85;
const NUMBER = /\d|ஆயிர|லட்ச|நூறு|கோடி|பதின|பதினா|இருப|முப்ப|நாற்ப|ஐம்ப|அறுப|எழுப|எண்ப|தொண்ணூ|^(ரெண்டு|மூணு|நாலு|அஞ்சு|ஆறு|ஏழு|எட்டு|ஒன்பது|பத்து)$/;   // number words and figures: must survive an adaptation unchanged
const MIN_MOVE = 0.4;                                                       // below this intensity a moment does not move the narrator's baseline at all

export const FLOW_SYSTEM = `You are the CONVERSATIONAL FLOW EDITOR of a Tamil storytelling channel. Your job comes BEFORE any acting: make the narration sound like an experienced Tamil-speaking friend casually telling an interesting story to the person sitting beside them. Not a newsreader, not an audiobook reader, not a motivational speaker, not a stage performer. NATURAL HUMAN CONVERSATION FIRST, EMOTIONAL PERFORMANCE SECOND.

The scene is written line by line, but people do not speak line by line. Listeners hear a robot reading sentences when the voice stops at every full stop, comma or line break. You decide how a human would really say it.

STEP 1: PASSAGES. Group the script lines into PASSAGES: what a person says in one go, in one breath-flow, before genuinely stopping. Consecutive lines that belong to one thought (a scene being painted, a list of people, a question and its own build-up, a character's quote together with who says it) are ONE passage, typically 25 to 70 words, never more than ${MAX_WORDS}. Do not split a passage just because the script has a new line. Start a new passage only when the thought, the speaker, the time or the feeling really changes.

STEP 2: THE TEXT OF EACH PASSAGE (narration-ready version). Start from the author's words in the author's order. Punctuation is yours to rewrite: use commas, or nothing, between connected clauses; keep a full stop only at a true change of thought; keep "?" where a question is asked. You may join two sentences with a comma or drop a full stop. You MAY add a minor connective or completing word ONLY where a literal join would sound broken in casual speech (for example the verb "இருக்கா" after "உன்னோட மனைவி", or "அதனால" between a reason and its result). Never add facts, names, numbers or new ideas; never remove or replace a content word; never reorder more than a clause. Quoted speech (inside “ ”) stays word for word. Keep the second-person narration ("நீ", "உன்"). Keep the author's colloquial Tamil. Log every edit.

STEP 3: JOINS. For every word of the passage text that ends with punctuation (comma, full stop, ?, !, ...) except the very last word, you may set a join: "flow" (the thought simply continues; the voice should not stop at all, about 0.1 s), "breath" (a small natural intake, about 0.2 s), "turn" (a change of thought inside the passage, about 0.3 s) or "emotional" (silence the listener should feel; give keep_ms 400 to 1000). Words you do not list default to flow. MOST joins are flow or breath. A passage has at most one emotional join and the whole scene only a few. Never interrupt a connected thought merely because the script had a comma, full stop or line break. Give a short why for every turn or emotional join. after_word is the 0-based index of the word, counting the words of YOUR text split on spaces.

STEP 4: SILENCE BETWEEN PASSAGES ("after"): "transition" (200 to 450 ms, the normal case: a person finishing a thought and starting the next), "reflection" (600 to 1200 ms: the listener needs a moment to take something in, for example after a question they answer inside), "emotional" (up to 1500 ms, only for a real emotional beat). Avoid excessive dramatic silence. The author may FIX pauses: a passage MUST end exactly at a line that has an author-fixed pause, and that passage's after is that pause with "fixed": true.

STEP 5: MOMENTS. Most of a story is ordinary: describing, travelling, entering a house, everyday conversation. Those passages have moment null and are told relaxed, continuous and effortless. Mark a moment ONLY for what really matters: humiliation, disappointment, family conflict, unexpected happiness, painful memory, an emotional realisation, an important life lesson, a powerful concluding statement (or, lightly, a character's warmth, pride or over-sweetness, intensity at most 0.35, no acting). Types: ${MOMENTS.join(', ')}. intensity 0.15 to 1.0; stay restrained, no exaggerated acting; the emotional moments should stand out because the surrounding narration is natural and casual. Do not give every passage an emotion.

STEP 6: NATIVE DIRECTION for speech models that understand plain-language direction: for EVERY passage write native.direction (one or two plain-English sentences about the DELIVERY only: relaxed, casual, continuous, like a friend telling a story; for a moment, how the feeling colours it and that it stays understated) and native.words (two or three single English words). Never mention the speaker's gender, age or accent (each speech model has its own voice). For an ordinary passage the direction must say it is relaxed, casual and continuous.

OUTPUT: ONLY one JSON object, no prose, no markdown fences:
{"passages":[{"lines":[ids...],"speaker":"narrator|<character>","text":"narration-ready Tamil text","joins":[{"after_word":N,"kind":"flow|breath|turn|emotional","keep_ms":N or null,"why":".."}],"moment":null or {"type":"..","intensity":0.0,"why":".."},"feeling":"short plain English","native":{"direction":"..","words":[".."]},"after":{"ms":N,"kind":"transition|reflection|emotional","why":"..","fixed":false}}],
 "edits":[{"passage":index,"kind":"connective|completion|punctuation|merge","from":"..","to":"..","why":".."}],
 "summary":"two sentences: how you grouped the scene and where the few real moments are"}
Every script line appears in exactly one passage, in order, passages consecutive.`;

const ADAPT_STEP2 = `STEP 2: THE TEXT OF EACH PASSAGE = A SPOKEN TAMIL ADAPTATION. Do not just re-punctuate the written script. Say the same thing the way a native Tamil speaker would casually tell it to a friend sitting beside them. You may restructure sentences, join or split them, add natural connectives and conversational expressions (for example "அப்போ", "அதனால", "பாரு", "தெரியுமா", "சரி", only where a real speaker would use them and never as decoration on every sentence), and drop wording that is repetitive or bookish when spoken. Written narration often lists things in fragments ("உன் பக்கத்துல உன்னோட மனைவி."); speech completes and connects them.
WHAT MUST NOT CHANGE: the story, every fact, every number and amount, every name, who does and says what, the order of events, the meaning and weight of each moment, and the second-person narration ("நீ", "உன்": the listener IS the main character). Never invent a fact, a name, a detail or a feeling that the author did not write (use a name only if it appears in the scene or in the story context). Do not explain or moralise beyond the author. Do not make it longer for its own sake: about the same length, or shorter. Keep the author's register: everyday Tamil Nadu colloquial speech, no literary Tamil, no English beyond what the author uses. What a character SAYS (inside “ ”) is already speech: keep it as the author wrote it unless a tiny change makes it more natural, and keep the quotation marks. Lines that are deliberately short and strong (a closing truth, a salary figure standing alone) often should stay short: do not smooth away the author's punch. Log every change that is more than punctuation in "edits" (kind: restructure|connective|expression|trim|completion), each with a why.

`;
const FIDELITY_SYSTEM = `You are a careful Tamil editor checking a SPOKEN ADAPTATION of a story scene against the author's original. The adaptation is allowed to restructure sentences, add connectives and casual expressions, and trim repetitive wording. It is NOT allowed to change the story. For each passage compare ORIGINAL and SPOKEN and report only real problems:
- added_fact: a fact, name, number, detail or feeling that is not in the original or the story context
- dropped_fact: a fact, event, number, name or meaningful detail of the original that is missing
- changed_meaning: who does or says what, the order of events, or the sense or weight of a statement changed
- person_changed: the second-person narration ("நீ", "உன்") was lost
- register: literary or unnatural Tamil, or English the author did not use
Do not report stylistic preferences, connectives, expressions or trimmed repetition. OUTPUT: ONLY one JSON object: {"issues":[{"passage":index,"kind":"added_fact|dropped_fact|changed_meaning|person_changed|register","detail":"short plain English, quote the Tamil words concerned"}],"verdict":"one sentence"}`;
const APPROVED_STEP2 = `STEP 2: THE TEXT IS THE AUTHOR'S APPROVED NARRATION. Do not change, add, remove or reorder a single word or punctuation mark: for "text" simply join the lines of the passage with a space (the engine restores the exact text anyway). Your work is only grouping, joins, silences, moments and direction. "edits" is an empty list.

`;
const STEP2_RE = /STEP 2: THE TEXT OF EACH PASSAGE[\s\S]*?(?=STEP 3: JOINS)/;
/** The permanent, author-approved storytelling guide and the reference pair (original script -> the author's own spoken version) every adaptation learns from. */
function styleGuide(withReference = true) {
  const g = path.join(ROOT, 'style', 'spoken-tamil-guide.md'); const a = path.join(ROOT, 'style', 'reference', 'arun-scene1-author-original.txt'); const b = path.join(ROOT, 'style', 'reference', 'arun-scene1-approved.txt');
  let t = exists(g) ? `\n\nTHE AUTHOR'S PERMANENT STORYTELLING GUIDE (follow it):\n${fs.readFileSync(g, 'utf8')}\n` : '';
  if (withReference && exists(a) && exists(b)) t += `\nREFERENCE: LEARN THE STYLE FROM IT (never copy its content into another story).\nA WRITTEN SCENE AS THE AUTHOR FIRST WROTE IT:\n${fs.readFileSync(a, 'utf8').replace(/\(VOICE:[^)]*\)|\(PAUSE:[^)]*\)/g, '').replace(/\n{2,}/g, '\n').slice(0, 4000)}\nTHE SAME SCENE AS THE AUTHOR WANTS IT SPOKEN:\n${fs.readFileSync(b, 'utf8')}\n`;
  return t;
}
const systemFor = (story) => (story.approvedNarration ? FLOW_SYSTEM.replace(STEP2_RE, APPROVED_STEP2) + styleGuide(false)
  : story.spokenAdaptation ? FLOW_SYSTEM.replace(STEP2_RE, ADAPT_STEP2).replace('"kind":"connective|completion|punctuation|merge"', '"kind":"restructure|connective|expression|trim|completion|punctuation|merge"') + styleGuide(true)
  : FLOW_SYSTEM);

/** The complete story and character context, if the author gave it: every .txt/.md in input/context/ plus story.characters. The editor must not work from an isolated scene. */
export function storyContext(story, P) {
  const dir = path.join(P.input, 'context'); const parts = [];
  if (story.characters) parts.push(`CHARACTERS:\n${typeof story.characters === 'string' ? story.characters : JSON.stringify(story.characters, null, 1)}`);
  if (exists(dir)) for (const f of fs.readdirSync(dir).filter((n) => /\.(txt|md)$/i.test(n)).sort()) parts.push(`--- ${f} ---\n${fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 60000)}`);
  return parts.join('\n\n');
}

export function flowRequest(story, segments, context = '') {
  const lines = segments.map((s) => `${s.id}: ${s.text}`).join('\n');
  const notes = story.notes ? `\nAUTHOR'S NOTES (context only):\n${story.notes}\n` : '';
  const fixed = (story.fixedPauses || []).length ? `\nAUTHOR-FIXED PAUSES (keep exactly; the passage must end at that line; "fixed": true): ${story.fixedPauses.map((p) => `after line ${p.after_line}: ${p.ms} ms`).join('; ')}\n` : '';
  const ctx = context ? `\nTHE COMPLETE STORY AND CHARACTERS (context only: do not narrate it, use it to understand who people are and what this scene means in the whole story):\n${context}\n` : (story.spokenAdaptation ? '\n(No complete-story context was provided: work only from the scene and the notes, and invent nothing.)\n' : '');
  const free = story.spokenAdaptation && story.adaptationStrength === 'free' ? '\nTHE AUTHOR ASKED FOR A FREER RETELLING: tell the narration parts the way you would really say them aloud to a friend, restructuring sentences wherever a speaker would and using natural connectives and expressions. A result that only changes punctuation in the narration is not what was asked. Facts, numbers, names, what the characters say, the second person and the short strong closing lines still stay.\n' : '';
  return `STORY: ${story.title || ''}\nNARRATOR: one relaxed male Tamil voice, speaking to "you" (second person), like a friend telling a story.${notes}${ctx}${free}${fixed}\nTHE SCENE, one script line per row (id: text):\n${lines}\n\nPlan the passages now. Natural conversation first. Answer with the JSON object only.`;
}

function lcsLen(a, b) {
  const m = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
  return m[a.length][b.length];
}

/** The model sometimes miscounts passages in its edit log: point every edit at the passage whose ORIGINAL lines contain the text it quotes. */
export function remapEdits(edits, passages, segments) {
  const orig = new Map(segments.map((s) => [s.id, s.text]));
  return (edits || []).map((e) => {
    const q = String(e.from || '').trim(); const hit = q ? passages.find((p) => p.lines.some((id) => orig.get(id).includes(q))) : null;
    return hit ? { ...e, passage: hit.id } : e;
  });
}

/** Check and complete a flow plan. Returns { flow, warnings, errors }. errors = problems the director must fix (it is asked again once). */
export function validateFlow(raw, segments, story = {}) {
  const warnings = []; const errors = [];
  const byId = new Map(segments.map((s, i) => [s.id, { s, i }]));
  const ps = Array.isArray(raw?.passages) ? raw.passages : [];
  if (!ps.length) errors.push('no passages');
  const seen = new Set(); let prev = -1; const out = [];
  const fixed = new Map((story.fixedPauses || []).map((p) => [p.after_line, p.ms]));
  ps.forEach((p, pi) => {
    const lines = (p.lines || []).filter((id) => byId.has(id));
    if (!lines.length) { errors.push(`passage ${pi}: no valid lines`); return; }
    lines.forEach((id) => { if (seen.has(id)) errors.push(`line ${id} appears twice`); seen.add(id); });
    lines.forEach((id) => { const i = byId.get(id).i; if (i !== prev + 1) errors.push(`passage ${pi}: line ${id} is not consecutive`); prev = i; });
    const text = story.approvedNarration ? lines.map((id) => byId.get(id).s.text.trim()).join(' ') : String(p.text || '').replace(/\s+/g, ' ').trim();   // an author-approved narration is spoken exactly as written
    if (!text) { errors.push(`passage ${pi}: empty text`); return; }
    const orig = lines.flatMap((id) => nwords(byId.get(id).s.text)); const now = nwords(text);
    const lcs = lcsLen(orig, now); const cover = orig.length ? lcs / orig.length : 1; const added = now.length - lcs;
    if (story.spokenAdaptation) {
      const nowSet = new Set(now); const keep = new Set((story.keepWords || []).map(norm));
      const lost = [...new Set(orig.filter((w) => NUMBER.test(w) || keep.has(w)))].filter((w) => !nowSet.has(w));
      if (lost.length) errors.push(`passage ${pi}: these numbers or names of the original are missing or altered: ${lost.join(', ')} (numbers, amounts and names must stay exactly)`);
    }
    if (!story.spokenAdaptation && cover < 0.92) errors.push(`passage ${pi}: only ${(cover * 100).toFixed(0)}% of the author's words are kept in order (need 92%+); do not remove or replace content words`);
    if (!story.spokenAdaptation && added > 6) errors.push(`passage ${pi}: ${added} words added; add only minor connective or completing words (6 at most per passage)`);
    if (now.length > MAX_WORDS) errors.push(`passage ${pi}: ${now.length} words; split it (max ${MAX_WORDS})`);
    lines.forEach((id) => {   // quoted speech stays word for word (a spoken adaptation may touch it lightly; the fidelity check judges it)
      if (story.spokenAdaptation) return;
      const raw0 = byId.get(id).s.text; if (!/[“"]/.test(raw0)) return;
      const q = nwords((raw0.match(/[“"]([^”"]+)[”"]/) || [, ''])[1]); if (!q.length) return;
      const joined = ` ${now.join(' ')} `; if (!joined.includes(` ${q.join(' ')} `)) errors.push(`passage ${pi}: the quoted speech of line ${id} was changed; it must stay word for word`);
    });
    const toks = tokens(text);
    const joins = []; const explicit = new Map((p.joins || []).filter((j) => Number.isInteger(j.after_word)).map((j) => [j.after_word, j]));
    toks.forEach((w, k) => {
      if (k === toks.length - 1) return;
      const def = DEFAULT_KEEP(w); const e = explicit.get(k);
      if (def == null && !e) return;
      let keep = def; let kind = 'default';
      if (e) {
        kind = e.kind || 'flow';
        if (kind === 'emotional') keep = Math.min(1.0, Math.max(0.4, (+e.keep_ms || 800) / 1000));
        else if (KEEP[kind] != null) keep = KEEP[kind]; else { kind = 'flow'; keep = KEEP.flow; }
        if (keep != null && def == null) { warnings.push(`passage ${pi}: join after word ${k} ("${w}") has no punctuation; nothing to shorten there`); return; }
      }
      joins.push({ after_word: k, kind, keep_ms: Math.round(keep * 1000), why: e?.why || '' });
    });
    const emo = joins.filter((j) => j.kind === 'emotional').length; if (emo > 1) warnings.push(`passage ${pi}: ${emo} emotional joins (one at most)`);
    let after = { ms: Math.min(1500, Math.max(100, Math.round(+p.after?.ms || 350))), kind: p.after?.kind || 'transition', why: String(p.after?.why || ''), fixed: false };
    const lastLine = lines.at(-1);
    if (fixed.has(lastLine)) after = { ms: fixed.get(lastLine), kind: 'reflection', why: `the author fixed this pause (${fixed.get(lastLine)} ms)`, fixed: true };
    let moment = null;
    if (p.moment && MOMENTS.includes(p.moment.type)) moment = { type: p.moment.type, intensity: Math.min(1, Math.max(0.1, +p.moment.intensity || 0.4)), why: String(p.moment.why || '') };
    out.push({ id: out.length, lines, speaker: p.speaker || 'narrator', text, joins, moment, feeling: String(p.feeling || ''), native: { direction: String(p.native?.direction || '').slice(0, 400), words: (Array.isArray(p.native?.words) ? p.native.words : []).map(String).slice(0, 4) }, after, words: now.length, added, cover: +cover.toFixed(3) });
  });
  for (const s of segments) if (!seen.has(s.id)) errors.push(`line ${s.id} is in no passage`);
  for (const [line] of fixed) { const p = out.find((x) => x.lines.includes(line)); if (p && p.lines.at(-1) !== line) errors.push(`the author fixed a pause after line ${line}, so a passage must END at line ${line} (passage ${p.id} continues past it)`); }
  const moments = out.filter((p) => p.moment).length;
  if (moments > Math.ceil(out.length * 0.6)) warnings.push(`${moments} of ${out.length} passages carry a moment: that is probably over-directed`);
  return { flow: { passages: out, edits: remapEdits(Array.isArray(raw?.edits) ? raw.edits : [], out, segments), summary: String(raw?.summary || ''), model: raw?.model || '' }, warnings, errors };
}

/** Rule-based fallback (no model): merge consecutive narrator lines into passages of up to ~45 words; a quote ends its passage; nothing dramatic. */
export function heuristicFlow(segments, story = {}) {
  const fixed = new Map((story.fixedPauses || []).map((p) => [p.after_line, p.ms]));
  const ps = []; let cur = null;
  const flush = () => { if (cur) { ps.push(cur); cur = null; } };
  segments.forEach((s, i) => {
    const quoted = /[“"]/.test(s.text); const w = tokens(s.text).length;
    if (!cur || cur.words + w > 45 || quoted && cur.lines.length) flush();
    if (!cur) cur = { lines: [], text: [], words: 0, speaker: quoted ? 'character' : 'narrator' };
    cur.lines.push(s.id); cur.text.push(s.text.replace(/\.$/, i === segments.length - 1 ? '.' : ',')); cur.words += w;
    if (fixed.has(s.id) || quoted) flush();
  });
  flush();
  return { passages: ps.map((p, k) => ({ lines: p.lines, speaker: p.speaker, text: p.text.join(' '), joins: [], moment: k === ps.length - 1 ? { type: 'conclusion', intensity: 0.4, why: 'last passage' } : null, feeling: 'relaxed conversation', native: { direction: 'Relaxed, casual and continuous, like a friend telling a story.', words: ['relaxed', 'casual'] }, after: { ms: 350, kind: 'transition', why: '', fixed: false } })), edits: [], summary: 'rule-based grouping (no model available)', model: 'rules' };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Light delivery: ordinary passages keep the narrator's own baseline; a moment moves it a little, in proportion to its intensity. Deltas from the baseline. */
export function deliveryFor(p) {
  const m = p.moment; if (!m || m.intensity < MIN_MOVE) return { rate: 0, pitch: 0, volume: 0 };   // a light touch (warmth, pride, a hint) is not acted: it only reaches speech models that take plain-language direction
  const i = m.intensity; const t = m.type;
  const down = { rate: -(2 + 5 * i), pitch: -(1 + 4 * i), volume: -(1 + 3 * i) };
  const up = { rate: 2 + 4 * i, pitch: 1 + 3 * i, volume: 1 + 2 * i };
  const d = ['painful_memory', 'disappointment', 'humiliation', 'realisation', 'lesson', 'conclusion'].includes(t) ? down
    : ['happiness', 'pride', 'conflict'].includes(t) ? up
    : t === 'affection' ? { rate: -(1 + 3 * i), pitch: -(1 + 3 * i), volume: -(1 + 3 * i) }
    : { rate: -(1 + 2 * i), pitch: -1, volume: 0 };   // curiosity
  return { rate: Math.round(clamp(d.rate, -8, 8)), pitch: Math.round(clamp(d.pitch, -6, 6)), volume: Math.round(clamp(d.volume, -4, 4)) };
}

/** The performance blocks the renderer understands, one block per passage (passage ids are the segment ids of the narration-ready script). */
export function flowToPerformance(flow) {
  return {
    model: flow.model, blocks: flow.passages.map((p) => {
      const d = deliveryFor(p);
      return { lines: [p.id], role: p.moment ? p.moment.type : 'narration', speaker: p.speaker, emotion: p.moment ? p.moment.type : 'relaxed conversation', intensity: p.moment?.intensity ?? 0, delivery: p.feeling, native: p.native,
        ...d, shift: null, links: [], breaths: [], run_on: [], end_mark: '.', after: p.after, joins: p.joins.map((j) => ({ line: p.id, after_word: j.after_word, keep_ms: j.keep_ms })) };
    }),
  };
}

export async function conversationalFlow(story, P, segments, { force = false } = {}) {
  const file = path.join(P.work, 'flow.json');
  if (!force && exists(file)) { const f = readJson(file); if (f.passages?.length) { log(`flow: using the saved conversational plan (${f.model || 'unknown'})`); return f; } }
  const cfg = directorConfig(story); let raw = null; let fidelity = null; const context = storyContext(story, P);
  if (cfg.provider !== 'rules') {
    try {
      let feedback = '';
      for (let attempt = 1; attempt <= 2; attempt++) {
        log(`flow: asking the flow editor (${cfg.provider}${cfg.model ? ' / ' + cfg.model : ''}) to read the whole scene...${attempt > 1 ? ' (second try)' : ''}`);
        const reply = await callDirector({ system: systemFor(story), user: flowRequest(story, segments, context) + feedback }, cfg);
        const parsed = findJson(reply.text); parsed.model = `${cfg.provider}:${reply.model || cfg.model || ''}`;
        const { errors, flow: vf } = validateFlow(parsed, segments, story); raw = parsed;
        if (!errors.length && story.spokenAdaptation) {   // meaning check by a second read (replaces any word-count threshold)
          log('flow: checking the spoken adaptation against the original (facts, meaning, second person)...');
          const orig = new Map(segments.map((s) => [s.id, s.text]));
          const body = vf.passages.map((p) => `PASSAGE ${p.id}\nORIGINAL: ${p.lines.map((id) => orig.get(id)).join(' ')}\nSPOKEN:   ${p.text}`).join('\n\n');
          const chk = findJson((await callDirector({ system: FIDELITY_SYSTEM, user: `${context ? `STORY CONTEXT:\n${context}\n\n` : ''}${story.notes ? `NOTES: ${story.notes}\n\n` : ''}${body}` }, cfg)).text);
          fidelity = { attempt, issues: Array.isArray(chk.issues) ? chk.issues : [], verdict: String(chk.verdict || '') };
          writeJson(path.join(P.work, `adaptation-check${attempt > 1 ? '-2' : ''}.json`), fidelity);
          if (fidelity.issues.length && attempt === 1) { feedback = `\n\nAN EDITOR CHECKED YOUR ADAPTATION AGAINST THE ORIGINAL AND FOUND PROBLEMS. FIX ONLY THESE, KEEP THE REST, AND ANSWER WITH THE FULL JSON AGAIN:\n- ${fidelity.issues.map((x) => `passage ${x.passage}: ${x.kind}: ${x.detail}`).join('\n- ')}\n`; continue; }
          if (fidelity.issues.length) log(`flow: ${fidelity.issues.length} fidelity issue(s) remain after the second try; they are listed in the narration script for the author to judge.`);
          break;
        }
        if (!errors.length) break;
        feedback = `\n\nYOUR PREVIOUS REPLY HAD PROBLEMS. FIX THEM AND ANSWER WITH THE FULL JSON AGAIN:\n- ${errors.join('\n- ')}\n`;
        if (attempt === 2) { log(`flow: still ${errors.length} problem(s) after the second try; using the rule-based flow instead:`); errors.forEach((e) => log(`  - ${e}`)); raw = null; }
      }
    } catch (e) { log(`flow: the ${cfg.provider} flow editor failed (${String(e.message || e).slice(0, 200)}); using the rule-based flow.`); raw = null; }
  }
  if (!raw) raw = heuristicFlow(segments, story);
  const { flow, warnings, errors } = validateFlow(raw, segments, story);
  if (errors.length) throw new Error(`conversational flow is invalid: ${errors.join('; ')}`);
  warnings.forEach((w) => log(`flow: ${w}`));
  flow.adaptation = story.spokenAdaptation ? { mode: 'spoken', context: fs.existsSync(path.join(P.input, 'context')) && fs.readdirSync(path.join(P.input, 'context')).length ? 'complete story provided' : 'scene and character notes only (no complete story in input/context/)', fidelity } : null;
  writeJson(file, flow);
  // the narration-ready script, saved SEPARATELY from the author's script (input/story.txt is never touched)
  writeJson(path.join(P.work, 'narration-script.json'), { note: "Narration-ready version of the author's script. The original stays in input/. Every edit is logged.", model: flow.model, summary: flow.summary, edits: flow.edits, passages: flow.passages.map((p) => ({ id: p.id, lines: p.lines, text: p.text, words_added: p.added, words_kept: p.cover })) });
  const orig = new Map(segments.map((s) => [s.id, s.text]));
  fs.writeFileSync(path.join(P.work, 'narration-script.txt'), [`NARRATION-READY SCRIPT (${flow.model || 'rules'}). The author's original is untouched in input/.`, flow.summary, '', ...flow.passages.flatMap((p) => [`--- passage ${p.id} (original lines ${p.lines.join(', ')}; ${p.words} words; ${p.moment ? `moment: ${p.moment.type} ${p.moment.intensity}` : 'ordinary, relaxed'}; then ${p.after.ms} ms${p.after.fixed ? ' (fixed by the author)' : ''})`, 'ORIGINAL:  ' + p.lines.map((id) => orig.get(id)).join(' '), 'SPOKEN:    ' + p.text, '']), 'EDITS', ...flow.edits.map((e) => `  passage ${e.passage}: ${e.kind}: "${e.from}" -> "${e.to}" (${e.why})`), ...(flow.adaptation ? ['', `MEANING CHECK (second read by the model, ${flow.adaptation.context}): ${fidelity ? fidelity.verdict : 'not run'}`, ...(fidelity?.issues || []).map((x) => `  passage ${x.passage}: ${x.kind}: ${x.detail}`)] : [])].join('\n'));
  return flow;
}

/** The plan every speech engine shares: passages as the segments to speak (what is really said, also for captions) and the light performance blocks.
 *  The voice stage overwrites work/segments.json with the passages, so the author's own lines are kept once in work/segments.script.json. */
export async function conversationalPlan(story, P, segments) {
  const scriptFile = path.join(P.work, 'segments.script.json');
  if (exists(scriptFile)) segments = readJson(scriptFile).segments; else writeJson(scriptFile, { segments });
  const flow = await conversationalFlow(story, P, segments, { force: false });
  return { script: segments, flow, pseg: flow.passages.map((p) => ({ id: p.id, text: p.text, lines: p.lines })), perf: flowToPerformance(flow) };
}

/** Voice stage for story.voiceMode === "conversational". */
export async function performConversational(story, P, segments, { force = false } = {}) {
  const { script, flow, pseg, perf } = await conversationalPlan(story, P, segments); segments = script;
  const out = await performVoice(story, P, pseg, { force, perf });
  const moments = flow.passages.filter((p) => p.moment);
  log(`flow: ${segments.length} script lines -> ${flow.passages.length} passages (one speech request each); ${moments.length} moments: ${moments.map((p) => `${p.id}:${p.moment.type}`).join(', ') || 'none'}; ${flow.passages.reduce((a, p) => a + p.added, 0)} words added in total`);
  return out;
}
