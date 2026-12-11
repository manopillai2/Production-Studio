// Voice Director v4 (10 Dec 2026): plans HOW a native Tamil storyteller would perform a scene, from plain story text, with no manual annotation.
// Output: a performance plan made of BLOCKS. A block is a run of lines spoken as ONE speech request (one breath of thought, one natural contour),
// so connected sentences keep the engine's own coarticulation and intonation. Only what the engine really supports is ever requested (ENGINE_FACTS,
// verified by measurement; see LEARNINGS round 10). Providers (Claude API, any OpenAI-compatible local or cloud model, the local Claude Code login,
// or a rule-based fallback) live in director-providers.mjs; keys come from the environment or stories-ta/.env only.
import fs from 'node:fs';
import path from 'node:path';
import { exists, log, readJson, tokens, writeJson } from './util.mjs';
import { callDirector, directorConfig } from './director-providers.mjs';

/** What the speech engine (Microsoft neural, ta-IN) genuinely supports. Measured 10 Dec 2026 with edge-tts 7.4.2 and ta-IN-ValluvarNeural. */
export const ENGINE_FACTS = {
  baseline: { rate: 6, pitch: -24, volume: 0 },          // the narrator: rate %, pitch Hz, volume %
  natural: { rate: [-14, 12], pitch: [-16, 8], volume: [-12, 6] },   // changes from the baseline that still sound like a native speaker; beyond this it sounds like a careful foreigner
  punctuationGapSeconds: { run: 0.01, breath: 0.27, full: 0.81 },    // gap the engine itself puts between two sentences inside ONE request: no mark / comma / full stop, ? or !
  questionRise: true,                                      // a final "?" lifts the last word (measured 108 -> 186 Hz); "!" lifts slightly; "..." behaves exactly like "."
  maxProsodySpansPerRequest: 2,                            // so at most ONE change of speed inside a block (and pitch / volume are fixed per block)
  gapShaping: true,                                        // silence (never speech) between two lines of a block can be trimmed to the size the director chose: run 0.05 s, breath 0.25 s; full keeps the engine's natural gap
  pauseMs: [0, 4000],
  maxBlockWords: 90,
};

export const DIRECTOR_SYSTEM = `You are the VOICE DIRECTOR of a Tamil storytelling channel: an experienced native Tamil storyteller who coaches one narrator. The narrator is a warm, deep male voice that never changes; only the PERFORMANCE changes. Your job is Text-to-Performance. The listener must feel like a human storyteller is telling them this, not like a machine reading sentences.

STEP 1: UNDERSTAND BEFORE YOU DIRECT. Read the whole scene first. Decide what the narrator wants to communicate, what the listener should feel and in which order (curiosity, unease, warmth, pride, loneliness, weight, conviction...), where intensity should build and release, which stretches stay plain so that the peaks mean something, and who is "speaking" in each line (the narrator, or a character quoted by the narrator). Judge every line in the context of the lines around it. Never assign an emotion label to a sentence on its own.

STEP 2: BUILD BLOCKS. A block is a run of consecutive lines delivered as ONE speech request: one breath of thought, with the engine's own natural contour and coarticulation across all its words. Put lines in the same block when they are one connected thought (a question and its build-up, a setup and its answer, a list, a character's quoted words together with the narrator's lead-in when the mood is the same). Start a NEW block only when the performance really changes: a different speaker, a shift of mood, a turn in the story, or where a real silence belongs. Every line id must be in exactly one block, blocks in order. Do not cut blocks only to change speed or pitch: a block's delivery can only be set once (see STEP 3). Blocks of 1 to 6 lines are typical; never more than 90 words.

STEP 3: WHAT YOU CAN CONTROL (verified on the real engine; nothing else works, so never ask for anything else):
- Per BLOCK: rate (speed, percent change from the narrator baseline, -14 to +12), pitch (Hz change, -16 to +8), volume (percent, -12 to +6; each percent is about 0.3 dB of real loudness change). These are fixed for the whole block. Stay human-sized: extremes make the voice sound like a foreigner trying to speak Tamil. But measurement shows that changes smaller than about 4 Hz, 4 percent speed or 1 dB are NOT audible against the engine's own natural variation, so a contrast you intend must be at least that big: a character or an emotional peak should differ from the neighbouring narration by roughly 5 to 10 Hz, 6 to 10 percent speed and 2 to 3 dB, clearly distinguishable without becoming theatrical.
- shift (optional, at most ONE per block): from one chosen word to the end of the block the SPEED changes (for example slowing into the heart of a thought, or quickening through a rush of words). It changes only the speed, smoothly, inside the same utterance. Use it where the meaning turns inside a block, not everywhere.
- links: for each pair of consecutive lines INSIDE a block, how the first flows into the second: "run" (no gap at all, about 0.05 s: the thought rushes on), "breath" (about 0.25 s: a natural intake), or "full" (the engine's own full-stop gap, about 0.81 s: a real sentence end). The renderer trims silence (never speech) to the size you choose, also after a question mark, which keeps its lift: use "run" for a question that flows straight into its own build-up, "breath" for a short landing, and "full" only when the listener really needs the beat.
- breaths: a comma placed after a chosen word inside a line ({"line": id, "after_word": index}), giving a small natural breath of about 0.27 s that also re-plans the intonation after it. It is the way to set up a key word ("அப்படின்னா அவர் மதிக்கிறது, உன்னையா?") or to let a long sentence breathe. Use it only where a storyteller would really pause there.
- run_on: drop a comma the author wrote after a chosen word ({"line": id, "after_word": index}) so the sentence runs through there without the 0.27 s breath the engine would otherwise give. Use it where a storyteller would not stop at that comma.
- end_mark: optional "!" instead of the final "." of a block (a firmer, slightly lifted ending). Never change a question mark.
- after: the silence after the block in milliseconds (0 to 4000), measured from the last word. Decide every silence from meaning, not from punctuation and not from a formula: 0 only when the next block must follow with no gap (for example a character's reply changing the voice mid-flow); a few hundred ms to let a thought land; about a second for something heavy; longer only where the listener must answer inside their head or a real turning point arrives. Some sentences must run without any interruption and some need silence to hit; judge each. If the author fixed a pause ("PAUSE: 2 seconds") keep it exactly and add "fixed": true.
- Question intonation is automatic: keep the author's "?" and the voice lifts on its own. The engine cannot do whispers, laughter, breaking voice, smiles, or emotion styles; do not ask for them. Emotion must come from choosing sensible speed, pitch and volume for each block, from where you let it flow and where you let it breathe, and from the shape of the whole arc.

SILENCE IS PART OF THE PERFORMANCE AND IT ADDS UP. Every silence you cause counts: the "after" of each block, every "full" link (0.81 s), every "breath" link, every comma in the author's text that you do not drop with run_on (0.27 s each), and every full stop, question mark or exclamation mark inside a line (0.81 s). This is calibration, not a quota. The author measures silence as every gap of 0.25 s or longer, commas included. On that count a human storyteller in the author's own reference recording was silent about 18 percent of the time; the author rejected a version at 21 percent ("faster speech with additional silence") and called 9 percent a positive step but also does not want silence removed mechanically, only where meaning does not need it. A first draft of this system that put a silence after almost every sentence measured 24 percent and sounded like a text reader stopping at each full stop. A draft with the same plan style but more flow still measured 22 percent, because the engine's own commas and full stops add up. Aim for a performance that lands around 14 to 18 percent by that count, reached by meaning (let connected thoughts run on, drop commas that a speaker would not stop at, give short landings 120 to 400 ms), not by a formula. So choose where silence truly carries meaning (a landing before a turn, a heavy fact, a question the listener answers inside) and let the rest run on, with "run" and "breath" links, run_on, and short or zero "after" where the thought continues. Do not shorten silence for its own sake either: a moment that needs a full second of silence must get it, and the author's fixed pauses stay exactly. Prefer fewer, longer blocks (three to six connected lines is normal) over many short ones.

UNNECESSARY GAPS ARE THE FIRST THING A LISTENER HEARS AS "READING". Ordinary scene-setting narration, a character's rush of words, a question together with its own build-up, and a connected closing statement should flow ("run" or "breath"); a sentence end inside such a stretch does not need 0.81 s of silence. Keep real silence for turns, heavy facts, a question the listener answers inside, a memory beginning, and the author's fixed pauses.

STEP 4: PERFORM THE EMOTIONS WITH THOSE CONTROLS (always subtle, no acting):
- Personal curiosity: a touch slower and warmer, the question's "?" doing the lift, a breath before the real target of the question.
- Warmth and affection: slightly lower pitch, softer volume, unhurried, links of "breath".
- Pride and gentle boasting: a little firmer and brighter, slightly quicker through the numbers, an ending that lands with a lift ("!" only if it is already there or truly fits).
- Over-sweet enthusiasm (a character being too nice): brighter pitch, quicker, a little louder, links of "run", no heavy pauses.
- Disappointment and loneliness: slower, a little lower and softer; each block quieter than the last; the shift slowing into the painful word; a longer silence after.
- Controlled anger: firmer, steady or slightly slower, a little lower, NOT louder and NOT faster; short deliberate blocks.
- Weight of a contrast (two numbers, then and now): give each number its own landing; a slower, quieter second number often hits harder than a louder one.
- Conviction and closure: calm, firm, steady speed, volume settling, pitch a little lower, silence at the end.
Emphasis does not always mean slower, louder and higher. Decide from meaning: a word can be leaned on by a breath before it, by slowing into it, by quickening away from it, or by being the end of a question. Plan intensity across the whole scene: build gradually, peak once or twice, release; adjacent narrator blocks should change smoothly (a step of more than about 8 Hz or 8 percent between neighbouring narrator blocks sounds jarring unless the speaker changes).

NATIVE DIRECTION (for expressive speech models that understand plain-language direction instead of numbers): for EVERY block also write "native": {"direction": "...", "words": ["..","..",".."]}. direction = one or two plain-English sentences about the DELIVERY only, independent of any engine's limits: who the speaker is speaking to, the feeling and how strong it is, how it changes inside the block (for example from happy to wistful), the pace and energy, and what to avoid. Never mention the speaker's gender, age, accent or voice colour (the speech model's own voice is fixed). Example: "Speaking quietly to one listener, curious rather than excited, unhurried, the question lifting gently at the end." words = two or three single English words naming the vocal quality or emotion (for example "wistful", "restrained", "tender"); no numbers.

OUTPUT: ONLY one JSON object, no prose, no markdown fence:
{"scene":{"intent":"..","listener_journey":"..","arc":[{"lines":[first_id,last_id],"feeling":"..","energy":0.0-1.0}]},
 "blocks":[{"lines":[ids...],"role":"hook|setup|question|reflection|dialogue|fact|turn|release|closing","speaker":"narrator|<character>","emotion":"..","secondary":"..","intensity":0.0-1.0,"delivery":"one plain-English sentence on how this should sound and why","native":{"direction":"..","words":[".."]},
   "rate":0,"pitch":0,"volume":0,"shift":{"line":id,"word":index,"rate":r}|null,"links":["run|breath|full" for each consecutive pair of lines in the block],"breaths":[{"line":id,"after_word":index}],"run_on":[{"line":id,"after_word":index}],"end_mark":"."|"!","after":{"ms":0-4000,"why":".."}}]}
Word indexes are 0-based positions of the line's words split on spaces. Never change, add or drop a word. Direction only.`;

/** Words of a line exactly as the performance indexes them. */
export const lineWords = (text) => tokens(text);

export function directionRequest(story, segments) {
  const lines = segments.map((s) => `${s.id}: ${s.text}`).join('\n');
  const notes = story.notes ? `\nAUTHOR'S NOTES (context only; keep any pause the author fixed, with "fixed": true):\n${story.notes}\n` : '';
  const fixed = (story.fixedPauses || []).length ? `\nAUTHOR-FIXED PAUSES (keep exactly, "fixed": true): ${story.fixedPauses.map((p) => `after line ${p.after_line}: ${p.ms} ms`).join('; ')}\n` : '';
  return `STORY: ${story.title || ''}\nNARRATOR: one warm deep male Tamil voice, speaking to "you" (second person).${notes}${fixed}\nTHE SCENE (id: text; the words of each line are counted from 0 by splitting on spaces):\n${lines}\n`;
}

export function writeDirectionRequest(story, P, segments) {
  const f = path.join(P.work, 'direction-request.md');
  fs.mkdirSync(P.work, { recursive: true });
  fs.writeFileSync(f, `${DIRECTOR_SYSTEM}\n\n----\n\n${directionRequest(story, segments)}`);
  return f;
}

const clamp = (v, [lo, hi], d = 0) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
const PUNCT_END = /[,.;:!?…“”"'‘’)\-–—،]$/;

/** Make any reply safe and usable: every line exactly once and in order, values inside the engine's natural ranges, indexes that exist, smooth neighbours.
 *  Not a budget: it never limits how many pauses the director wants. Returns { performance, warnings }. */
export function validatePerformance(perf, segments, opts = {}) {
  const shaping = opts.gapShaping !== false;                               // stories made before 10 Dec 2026 (V4) set gapShaping:false and keep their delivered behaviour
  const warnings = []; const N = ENGINE_FACTS.natural; const byId = new Map(segments.map((s, i) => [s.id, { s, i }]));
  const raw = Array.isArray(perf.blocks) ? perf.blocks : [];
  // 1. lines: each exactly once, in order
  const seen = new Set(); const blocks = [];
  for (const b of raw) {
    const ids = (Array.isArray(b.lines) ? b.lines : []).filter((id) => { if (!byId.has(id)) { warnings.push(`block names line ${id}, which does not exist`); return false; } if (seen.has(id)) { warnings.push(`line ${id} appears twice, kept the first`); return false; } return true; });
    ids.sort((a, c) => a - c);
    let cur = [];   // keep a block consecutive: split where ids are not neighbours
    for (const id of ids) { if (cur.length && byId.get(id).i !== byId.get(cur.at(-1)).i + 1) { blocks.push({ ...b, lines: cur }); cur = []; warnings.push(`block was not consecutive near line ${id}, split`); } cur.push(id); seen.add(id); }
    if (cur.length) blocks.push({ ...b, lines: cur });
  }
  for (const s of segments) if (!seen.has(s.id)) { warnings.push(`line ${s.id}: no direction, neutral block added`); blocks.push({ lines: [s.id], role: 'setup', emotion: 'calm', intensity: 0.3, after: { ms: 350, why: 'default' } }); }
  blocks.sort((a, c) => byId.get(a.lines[0]).i - byId.get(c.lines[0]).i);
  // 2. every block
  const out = [];
  const pushBlock = (b, ids) => {
    const texts = ids.map((id) => byId.get(id).s.text); const wc = texts.map((t) => lineWords(t).length);
    const total = wc.reduce((a, c) => a + c, 0);
    const links = ids.slice(1).map((id, k) => {
      let l = (b.links || [])[k]; if (!['run', 'breath', 'full'].includes(l)) l = 'breath';
      if (!shaping && /\?[”"]?$/.test(texts[k].trim()) && l !== 'full') l = 'full';   // without gap shaping a question keeps the engine's full-stop gap
      return l;
    });
    const lineOffset = []; wc.reduce((a, c, k) => { lineOffset[k] = a; return a + c; }, 0);
    let shift = null;
    if (b.shift && ids.includes(b.shift.line)) {
      const k = ids.indexOf(b.shift.line); const w = Number.isInteger(b.shift.word) ? b.shift.word : -1;
      if (w >= 0 && w < wc[k]) {
        const g = lineOffset[k] + w; const r = clamp(b.shift.rate, N.rate);
        if (g >= 1 && g <= total - 1 && Math.abs(r - clamp(b.rate, N.rate)) >= 3) shift = { line: b.shift.line, word: w, rate: Math.round(r), global: g };
        else warnings.push(`block ${ids[0]}: shift dropped (too early, too late or too small)`);
      } else warnings.push(`block ${ids[0]}: shift word does not exist, dropped`);
    }
    const breaths = (b.breaths || []).filter((x) => ids.includes(x.line) && Number.isInteger(x.after_word)).filter((x) => {
      const ws = lineWords(byId.get(x.line).s.text); return x.after_word >= 0 && x.after_word < ws.length - 1 && !PUNCT_END.test(ws[x.after_word]);
    }).map((x) => ({ line: x.line, after_word: x.after_word }));
    const run_on = (b.run_on || []).filter((x) => ids.includes(x.line) && Number.isInteger(x.after_word)).filter((x) => {
      const ws = lineWords(byId.get(x.line).s.text); return x.after_word >= 0 && x.after_word < ws.length - 1 && /,$/.test(ws[x.after_word]);
    }).map((x) => ({ line: x.line, after_word: x.after_word }));
    const lastText = texts.at(-1).trim();
    const end_mark = b.end_mark === '!' && /\.$/.test(lastText) ? '!' : null;
    const fixed = b.after && b.after.fixed === true;
    const ms = Math.round(clamp(b.after?.ms, ENGINE_FACTS.pauseMs, 350));
    out.push({
      lines: ids, role: b.role || 'setup', speaker: b.speaker || 'narrator', emotion: b.emotion || 'calm', secondary: b.secondary || '', intensity: clamp(b.intensity, [0, 1], 0.3),
      delivery: b.delivery || '', native: { direction: String(b.native?.direction || '').slice(0, 500), words: (Array.isArray(b.native?.words) ? b.native.words : []).map((w) => String(w).slice(0, 40)).slice(0, 4) },
      rate: Math.round(clamp(b.rate, N.rate)), pitch: Math.round(clamp(b.pitch, N.pitch)), volume: Math.round(clamp(b.volume, N.volume)),
      shift, links, breaths, run_on, end_mark, after: { ms: fixed ? Math.max(0, Math.round(+b.after.ms || 0)) : ms, why: b.after?.why || '', ...(fixed ? { fixed: true } : {}) },
    });
  };
  for (const b of blocks) {
    const ids = b.lines;   // a block that is too long is cut at the line boundary nearest its middle (never inside a sentence)
    const wcOf = (arr) => arr.reduce((a, id) => a + lineWords(byId.get(id).s.text).length, 0);
    if (wcOf(ids) <= ENGINE_FACTS.maxBlockWords) { pushBlock(b, ids); continue; }
    let acc = 0; let cut = 1;
    for (let k = 0; k < ids.length; k++) { acc += lineWords(byId.get(ids[k]).s.text).length; if (acc >= wcOf(ids) / 2) { cut = Math.max(1, k + 1); break; } }
    warnings.push(`block ${ids[0]}-${ids.at(-1)} has over ${ENGINE_FACTS.maxBlockWords} words, cut after line ${ids[cut - 1]}`);
    pushBlock({ ...b, shift: null, after: { ms: 150, why: 'long block cut' } }, ids.slice(0, cut)); pushBlock({ ...b, shift: null }, ids.slice(cut));
  }
  // 3. continuity: neighbouring NARRATOR blocks change smoothly (a character's voice may jump)
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1]; const b = out[i];
    if (a.speaker !== 'narrator' || b.speaker !== 'narrator') continue;
    for (const [k, step] of [['pitch', 8], ['rate', 8], ['volume', 6]]) {
      const d = b[k] - a[k];
      if (Math.abs(d) > step) { const nv = a[k] + Math.sign(d) * step; warnings.push(`continuity: block ${b.lines[0]} ${k} ${b[k]} -> ${nv} (a jump of ${Math.abs(d)} from the block before)`); b[k] = nv; }
    }
  }
  return { performance: { version: 4, scene: perf.scene || {}, blocks: out, model: perf.model || '' }, warnings };
}

// ---- rule-based director: always available, no key, no network. It reads only the surface of the text; a language model reads the context. ----
const QUOTE = /[“”"]/;
export function heuristicDirection(segments) {
  const blocks = []; let i = 0;
  while (i < segments.length) {
    const ids = [segments[i].id]; const t = segments[i].text.trim();
    const isQuote = QUOTE.test(t); const isQ = /\?[”"]?$/.test(t); const n = lineWords(t).length;
    let j = i;   // a short line followed by another short narrator line is one thought
    while (j + 1 < segments.length && !isQuote && !QUOTE.test(segments[j + 1].text) && !/\?[”"]?$/.test(segments[j].text.trim()) && lineWords(segments[j].text).length <= 6 && lineWords(segments[j + 1].text).length <= 6 && ids.length < 3) { j++; ids.push(segments[j].id); }
    const frac = i / Math.max(1, segments.length - 1); const last = j === segments.length - 1;
    let emotion = 'calm'; let rate = 0; let pitch = 0; let volume = 0; let ms = n >= 8 ? 450 : 300; let why = 'sentence lands';
    if (isQ) { emotion = 'curious'; rate = -5; pitch = 1; ms = 700; why = 'question'; }
    if (isQuote) { emotion = 'lively'; rate = 4; pitch = 5; volume = 2; ms = 350; why = 'character speaks'; }
    if (frac > 0.55 && !isQuote) { rate -= 5; pitch -= 5; volume -= 4; if (emotion === 'calm') emotion = 'reflective'; ms += 200; }
    if (last) { rate = -10; pitch -= 5; volume = -8; emotion = 'settled'; ms = 1000; why = 'end of the scene'; }
    blocks.push({ lines: ids, role: isQuote ? 'dialogue' : isQ ? 'question' : last ? 'closing' : 'setup', speaker: isQuote ? 'speaker' : 'narrator', emotion, intensity: isQuote ? 0.5 : 0.3, delivery: 'rule-based default', rate, pitch, volume, links: ids.slice(1).map(() => 'breath'), breaths: [], run_on: [], after: { ms, why } });
    i = j + 1;
  }
  return { scene: { intent: 'rule-based default (no language model was available)' }, blocks, model: 'rule-based' };
}

export function findJson(text) {
  const a = text.indexOf('{'); const b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('the director reply has no JSON');
  return JSON.parse(text.slice(a, b + 1));
}

/** Get the performance plan for a story: the saved plan if there is one, else ask the configured director (see config/director.json), else the rule-based director. */
export async function direct(story, P, segments, { force = false } = {}) {
  const file = path.join(P.work, 'performance.json');
  if (!force && exists(file)) {
    const saved = readJson(file);
    if (Array.isArray(saved.blocks)) {
      const { performance, warnings } = validatePerformance(saved, segments, { gapShaping: story.gapShaping });
      warnings.forEach((w) => log(`direct: ${w}`));
      log(`direct: using the saved performance plan (${performance.model || 'unknown director'})`);
      return performance;
    }
    log('direct: the saved plan is an older format (no blocks); making a new one');
  }
  const cfg = directorConfig(story);
  let raw = null;
  const userMsg = directionRequest(story, segments);
  if (cfg.provider !== 'rules') {
    try {
      let feedback = '';
      for (let attempt = 1; attempt <= 2; attempt++) {
        log(`direct: asking the Voice Director (${cfg.provider}${cfg.model ? ' / ' + cfg.model : ''}) to read the whole scene...${attempt > 1 ? ' (second try)' : ''}`);
        const reply = await callDirector({ system: DIRECTOR_SYSTEM, user: userMsg + feedback }, cfg);
        const parsed = findJson(reply.text); parsed.model = `${cfg.provider}:${reply.model || cfg.model || ''}`;
        const { warnings } = validatePerformance(parsed, segments, { gapShaping: story.gapShaping });
        const serious = warnings.filter((w) => /no direction|does not exist|appears twice|not consecutive/.test(w));
        raw = parsed;
        if (!serious.length) break;
        feedback = `\n\nYOUR PREVIOUS REPLY HAD PROBLEMS. FIX THEM AND ANSWER WITH THE FULL JSON AGAIN:\n- ${serious.join('\n- ')}\n`;
      }
    } catch (e) {
      log(`direct: the ${cfg.provider} director failed (${String(e.message || e).slice(0, 200)}); falling back to the rule-based director.`);
      raw = null;
    }
  }
  if (!raw) {
    const f = writeDirectionRequest(story, P, segments);
    log(`direct: using the rule-based director. For a context-aware plan configure a director in config/director.json (Claude API, a local model, or the local Claude Code login), or give ${f} to any model and save its JSON reply as ${file}.`);
    raw = heuristicDirection(segments);
  }
  const { performance, warnings } = validatePerformance(raw, segments, { gapShaping: story.gapShaping });
  warnings.forEach((w) => log(`direct: ${w}`));
  writeJson(file, performance);
  return performance;
}
