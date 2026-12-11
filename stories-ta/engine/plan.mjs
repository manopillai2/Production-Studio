// Stage 2: the director. Reads the timed Tamil text, understands the story and its feeling, and writes work/plan.json:
//   cast (locked looks), places, beats (one picture each: shot, expression, light, camera move), and per-line Tanglish captions.
// Uses the Claude API (key in stories-ta/.env as ANTHROPIC_API_KEY). With no key, `plan --prompt` writes the exact request
// to work/plan-request.md so the plan can be written by hand or in a Claude session and saved as work/plan.json.
import fs from 'node:fs';
import path from 'node:path';
import { env, exists, loadStyle, log, readJson, writeJson } from './util.mjs';

const WINDOW = 40; // lines per request, so long stories are planned in parts with the same cast

export const SYSTEM = `You are the director and storyboard artist of a Tamil storytelling channel. A narrator tells a true-to-life Tamil story, and the film is a sequence of still cartoon pictures (flat 2D, bold outlines) timed to the narration, like a graphic novel read aloud. Mature, realistic themes (money trouble, family pressure, shame, hope, hard work) are shown with emotional honesty, never graphically.

You receive the narration as numbered lines (Tamil), each with its duration. Do all of this:
1. UNDERSTAND the story: who is in it, where, what changes, and what the listener should FEEL at every moment (worry, shame, hope, pride, relief...).
2. CAST: define each recurring person once with a locked visual description in English (age, build, face shape, hair, moustache/beard, skin tone, clothes in specific colours, one signature accessory). 25-45 words. Tamil Nadu people, realistic ordinary clothes. The picture model garbles any writing, so NEVER put signboards, calendars, posters, newspapers, books, phone or computer screens with text, or documents with writing in the cast, places or actions (a folder, envelope or blank paper is fine). Never a real person or celebrity. Reuse the same character ids in every beat so the same person looks the same.
3. PLACES: define each recurring place once (one or two sentences: type of home or street, materials, time of day, mood).
4. BEATS: group consecutive lines into beats. ONE PICTURE PER BEAT. Aim for 3-7 seconds per beat (never above 9). Cover every line exactly once, in order, without gaps ("from" and "to" are line ids, inclusive). Vary the shots (wide to establish a place, medium for action, close-ups for feeling, inserts of hands/objects for money, letters, food, tools). Let the feeling pick the shot: shame or fear = tight close-up and low light; hope = wide, warm light.
   For each beat give: place, characters (ids, 0-3), shot (extreme-close-up|close-up|medium|wide|insert|over-shoulder|low-angle|high-angle), expression (concrete faces and posture in English, e.g. "brows pinched, eyes glistening, mouth pressed tight, shoulders sunk"), action (what is visibly happening, one sentence, no text or writing in the picture), light (e.g. "dim yellow bulb, long shadows", "soft golden morning"), emotion (one word), camera (push-in|pull-out|pan-left|pan-right|drift-up|drift-down|hold) chosen for the feeling (push-in for rising tension, pull-out for loneliness or release, hold for stillness).
5. CAPTIONS: for every line give "tanglish": the same sentence in natural Tamil written with English letters, as people text it (e.g. "romba neram, amaidhi."), WORD FOR WORD: exactly as many space-separated words as the Tamil line. Also "emphasis": up to 2 word positions (0-based) worth highlighting in the line (money amounts, a turning-point word), and "tone": "yellow" (normal emphasis) or "red" (danger, shame, anger) for them.
6. VOICE: for every line give delivery for ONE consistent warm narrator (same voice all through, only the delivery changes, in a narrow subtle range): "voice":[{"id":0,"emotion":"calm","pace":"slow|normal|fast","pitch":"low|normal|high","volume":"soft|normal|strong","pause_after":0.4,"style":"A warm male Tamil storyteller, speaking slowly and softly, tired and sad, very clear close recording."}]. Quiet moments (shame, hunger, loneliness) = slower, lower, softer, pause_after 0.6-1.0; hope and relief = steady, slightly brighter; numbers and money = clear, unhurried; pauses 0.25-0.4 s normally, 1.2 s at most. Never change the words.

STANDING RULES (learned from the author's feedback; always follow them):
- HANDS AND ARMS: whenever a person pours, holds, carries, counts or hands something over, say in "action" that the arm is visible from the shoulder, the hand grips the object, and both arms and hands are clearly drawn. Never leave a hand floating or cut off.
- HOMES ARE COMPLETE AND BEAUTIFUL: draw every home as a complete, tidy, richly detailed MIDDLE-CLASS Tamil home (painted walls, tiled floor, sofa or cot, almirah, shelf with steel vessels and a brass lamp, framed god pictures, ceiling fan, curtained window with the street, a tree and the neighbourhood outside, plants). Never bare, ruined or empty rooms unless the author's notes ask for it. Show hardship through faces, posture and objects (counted notes, an empty plate, medicine), not through a broken house. When a person lies or sits in a home, use a wide or high shot so the room and its surroundings are visible around them.
- RICH BACKGROUNDS: every picture has a detailed, lived-in background with props, textures and depth; even close-ups keep a readable, detailed room or street behind the face.
- NO WRITING in pictures (see above), no logos, no fake signatures.

Reply with ONLY one JSON object, no commentary:
{"title":{"ta":"...","en":"..."},"characters":[{"id":"ravi","name":"...","look":"..."}],"places":[{"id":"hut","look":"..."}],"beats":[{"from":0,"to":2,"place":"hut","characters":["ravi"],"shot":"medium","expression":"...","action":"...","light":"...","emotion":"worry","camera":"push-in"}],"lines":[{"id":0,"tanglish":"...","emphasis":[2],"tone":"yellow"}],"voice":[{"id":0,"emotion":"calm","pace":"normal","pitch":"normal","volume":"normal","pause_after":0.4,"style":"..."}]}
In every later part of a long story, list ONLY NEW characters and places (the existing ones are given), and continue the beats and lines.`;

function lineBlock(segments) {
  return segments.map((s) => `${s.id} [${(s.end - s.start).toFixed(1)}s] ${s.text}`).join('\n');
}

function userMessage(story, segments, cast, part, parts) {
  const style = loadStyle();
  return [
    story.title ? `Story title (may be a working title): ${story.title}` : '',
    story.notes ? `Author's notes about the story, mood and audience: ${story.notes}` : '',
    `Look of the channel: ${style.image.prefix}.`,
    cast ? `Part ${part} of ${parts}. EXISTING CAST AND PLACES (reuse these ids, do not redefine them):\n${JSON.stringify(cast)}` : '',
    `Narration lines${parts > 1 ? ` of part ${part}` : ''} (id [seconds] Tamil text):\n${lineBlock(segments)}`,
  ].filter(Boolean).join('\n\n');
}

export function writeRequest(story, P, segments) {
  fs.mkdirSync(P.work, { recursive: true });
  const f = path.join(P.work, 'plan-request.md');
  fs.writeFileSync(f, `# SYSTEM\n\n${SYSTEM}\n\n# USER\n\n${userMessage(story, segments, null, 1, 1)}\n`);
  return f;
}

async function claude(system, user) {
  const key = env('ANTHROPIC_API_KEY');
  if (!key) return null;
  const model = env('STORIES_CLAUDE_MODEL') || 'claude-opus-5-5';
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 12000, system, messages: [{ role: 'user', content: user }] }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Claude request failed (${r.status}): ${j?.error?.message || 'unknown error'}`);
  return { text: j.content.map((b) => b.text || '').join(''), model };
}

function parseJson(text) {
  const a = text.indexOf('{'); const b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('no JSON in the reply');
  return JSON.parse(text.slice(a, b + 1));
}

/** Make a plan (from Claude or by hand) safe to build from: full coverage, known ids, tidy defaults. Returns warnings. */
export function validatePlan(plan, segments, story) {
  const warn = [];
  const style = loadStyle();
  const castIds = new Set((plan.characters || []).map((c) => c.id));
  const placeIds = new Set((plan.places || []).map((p) => p.id));
  if (!plan.beats?.length) throw new Error('plan has no beats');
  plan.beats.sort((a, b) => a.from - b.from);
  let next = 0;
  plan.beats.forEach((b, i) => {
    if (b.from !== next) { warn.push(`beat ${i + 1}: lines ${next}-${b.from - 1} were not covered; stretched the beat to start at ${next}`); b.from = next; }
    if (!(b.to >= b.from)) b.to = b.from;
    if (b.to >= segments.length) b.to = segments.length - 1;
    next = b.to + 1;
    b.id = i + 1;
    b.characters = (b.characters || []).filter((c) => castIds.has(c) || (warn.push(`beat ${b.id}: unknown character "${c}" dropped`), false));
    if (b.place && !placeIds.has(b.place)) { warn.push(`beat ${b.id}: unknown place "${b.place}"`); b.place = null; }
    if (!style.image.shots[b.shot]) { warn.push(`beat ${b.id}: shot "${b.shot}" -> medium`); b.shot = 'medium'; }
    if (!style.camera.moves.includes(b.camera)) b.camera = 'push-in';
    const sec = segments[b.to].end - segments[b.from].start;
    if (sec > 9) warn.push(`beat ${b.id} is ${sec.toFixed(1)} s on one picture (long)`);
  });
  if (next < segments.length) { plan.beats.at(-1).to = segments.length - 1; warn.push(`last beat stretched to cover lines up to ${segments.length - 1}`); }
  const need = story.captions !== 'tamil';
  plan.lines = plan.lines || [];
  const byId = new Map(plan.lines.map((l) => [l.id, l]));
  for (const s of segments) {
    const l = byId.get(s.id);
    if (!l) { if (need) throw new Error(`plan has no Tanglish for line ${s.id}`); continue; }
    const tamilWords = s.words.length; const have = (l.tanglish || '').trim().split(/\s+/).filter(Boolean).length;
    if (need && have !== tamilWords) warn.push(`line ${s.id}: Tanglish has ${have} words, Tamil ${tamilWords} (captions will be spread by length)`);
    l.emphasis = (l.emphasis || []).filter((n) => Number.isInteger(n) && n >= 0 && n < tamilWords).slice(0, 2);
    if (!['yellow', 'red'].includes(l.tone)) l.tone = 'yellow';
  }
  return warn;
}

export async function plan(story, P, segments, { force = false } = {}) {
  if (!force && exists(P.plan)) {
    log('plan: found work/plan.json (use --force to have Claude redo it)');
    const existing = readJson(P.plan);
    validatePlan(existing, segments, story).forEach((w) => log('  note:', w));
    writeJson(P.plan, existing);
    return existing;
  }
  if (!env('ANTHROPIC_API_KEY')) {
    const f = writeRequest(story, P, segments);
    throw new Error(`plan: no ANTHROPIC_API_KEY in stories-ta/.env.\nEither add the key and re-run, or write the plan yourself: the exact request is in\n  ${f}\nSave the JSON reply as ${P.plan} and re-run.`);
  }
  const merged = { title: null, characters: [], places: [], beats: [], lines: [] };
  const parts = Math.ceil(segments.length / WINDOW);
  let model = '';
  for (let p = 0; p < parts; p++) {
    const chunk = segments.slice(p * WINDOW, (p + 1) * WINDOW);
    const cast = p ? { characters: merged.characters, places: merged.places } : null;
    let part = null; let lastErr = '';
    for (let attempt = 0; attempt < 3 && !part; attempt++) {
      const res = await claude(SYSTEM, userMessage(story, chunk, cast, p + 1, parts) + (lastErr ? `\n\nYour previous reply was rejected: ${lastErr}. Reply with ONLY the JSON object.` : ''));
      model = res.model;
      try { part = parseJson(res.text); if (!part.beats?.length || !part.lines?.length) throw new Error('missing beats or lines'); } catch (e) { lastErr = e.message; part = null; }
    }
    if (!part) throw new Error(`plan: Claude did not return a usable plan for part ${p + 1} (${lastErr})`);
    merged.title ||= part.title;
    merged.characters.push(...(part.characters || []));
    merged.places.push(...(part.places || []));
    merged.beats.push(...part.beats);
    merged.lines.push(...part.lines);
    merged.voice = [...(merged.voice || []), ...(part.voice || [])];
    log(`plan: part ${p + 1}/${parts} done`);
  }
  merged.model = model;
  const warnings = validatePlan(merged, segments, story);
  warnings.forEach((w) => log('  note:', w));
  writeJson(P.plan, merged);
  return merged;
}
