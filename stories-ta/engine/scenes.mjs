// Scene tools for annotated master scripts (RULES 9-13).   node stories-ta/engine/scenes.mjs parse <slug>
// Reads stories/<slug>/input/master-annotated.txt and writes, WITHOUT changing a word of the author's Tamil:
//   script/scenes.json            structured performance plan (scene, passage, speaker, type, text, emotion, intensity, pace, action, pause, figures...)
//   script/spoken/scene-NN.txt    clean spoken script of one scene (no headings, no metadata), one spoken line per line
//   script/spoken/all.txt         all scenes
//   script/review-flags.md        every guess the parser made that a person should confirm (speaker overrides, unusual lines)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, writeJson, readJson, pad, log } from './util.mjs';

const SPEAKERS = 'NARRATOR|UNCLE|MOTHER|FATHER|ARUN|SATISH|KARTHIK|NANDHINI|MURUGAN|PRAKASH|NILA';
const TAG = new RegExp(`^(${SPEAKERS})(?:\\s+(dialogue|inner voice))?\\s*\\|(.*)$`);
const SCENE = /^Scene (\d+) — (.+)$/;
const QUOTED = /^[“"].*[”"]$/;
const FIG = /(ஆயிரத்து|ஆயிரம்|ஆயிரமா|லட்சத்து|லட்சம்|லட்ச|ரூபாய்|இருபது|நாப்பது|ஐநூறு|எட்டு வருஷ|அறுபத்தெட்டாயிரம்|பதினாலாயிரம்|பதினாறாயிரம்|இருபத்திரெண்டாயிரம்|பன்னிரண்டாயிரம்|ஐம்பத்தெட்டு|எழுபதாவது)/;
// Quoted lines whose speaker differs from the nearest tag (checked by hand against the story). key = start of the line.
const OVERRIDE = {
  'ஆமா நந்து, நல்லா இருக்குல்ல?': 'ARUN', 'இருக்கும்மா. நான் வாங்கிக் கொடுத்ததுதானே?': 'ARUN', 'நம்ம தெருவையெல்லாம் சுத்தம் பண்றாரும்மா.': 'ARUN',
  'அவரு உங்களைவிட பெரிய ஆளா': 'NILA', 'அப்ப எல்லாரும் ஒரே மாதிரிதானாப்பா': 'NILA', 'ஆமா நந்து.': 'ARUN', 'சொல்லுங்க.': 'NANDHINI',
  'என்னோட முதல் சம்பளம் நந்து.': 'ARUN', 'ஆமாம்மா. எல்லாரையும் மதிக்கணும்.': 'ARUN',
};
const NAMES = { NARRATOR: 'Narrator', UNCLE: 'Uncle (Mama)', MOTHER: 'Mother', FATHER: 'Father', ARUN: 'Arun', SATISH: 'Satish', KARTHIK: 'Karthik', NANDHINI: 'Nandhini', MURUGAN: 'Murugan', PRAKASH: 'Prakash', NILA: 'Nila' };

export function parseMaster(text) {
  const scenes = []; let sc = null; let tag = { speaker: 'NARRATOR', kind: '', desc: '', intensity: null, pace: null, action: '' }; let ruleHead = null; const flags = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const close = () => { if (sc) scenes.push(sc); };
  for (let ln = 0; ln < lines.length; ln++) {
    let l = lines[ln]; if (!l) continue;
    let m;
    if ((m = l.match(SCENE))) { close(); sc = { id: +m[1], title: m[2], arc: '', passages: [] }; tag = { speaker: 'NARRATOR', kind: '', desc: '', intensity: null, pace: null, action: '' }; ruleHead = null; continue; }
    if (!sc) continue;
    if (/^Final Ending$/.test(l)) { sc.finalEnding = true; ruleHead = null; continue; }
    if ((m = l.match(/^Emotion arc: (.*)$/))) { sc.arc = m[1]; continue; }
    if ((m = l.match(/^Emotion: (.*)$/))) { const f = m[1].split('|').map((s) => s.trim()); tag = { ...tag, speaker: 'NARRATOR', kind: '', desc: f[0], intensity: num(f, /Intensity/), pace: num(f, /Pace/), action: '' }; continue; }
    if ((m = l.match(/^Pause: ([\d.]+)s(?:\s*\|\s*(.*))?$/))) { const p = sc.passages.at(-1); if (p) { p.pauseAfterMs = Math.round(+m[1] * 1000); if (m[2]) p.pauseNote = m[2]; } continue; }
    if (/^(Brief natural breath|Gentle breath)/.test(l)) { const p = sc.passages.at(-1); if (p) p.breathAfter = l; continue; }
    if ((m = l.match(TAG))) { const f = m[3].split('|').map((s) => s.trim()).filter(Boolean); tag = { speaker: m[1], kind: m[2] || '', desc: f.filter((x) => !/^(Intensity|Pace|Action)/.test(x)).join(' | '), intensity: num(f, /Intensity/), pace: num(f, /Pace/), action: (f.find((x) => /^Action:/.test(x)) || '').replace(/^Action:\s*/, '') }; continue; }
    // a line that carries the arc AND a tag, e.g. "Emotion arc: ...RealisationNARRATOR | ..." never occurs here; the parser would flag it
    if (/\|/.test(l) && /Intensity|Pace \d/.test(l)) { flags.push(`Scene ${sc.id}, line ${ln + 1}: an annotation-looking line was NOT recognised and was left as spoken text: ${l.slice(0, 80)}`); }
    const quoted = QUOTED.test(l);
    let speaker = 'NARRATOR', type = 'narration';
    if (quoted) {
      speaker = tag.speaker === 'NARRATOR' ? 'NARRATOR' : tag.speaker; type = tag.kind === 'inner voice' ? 'inner voice' : 'dialogue';
      const inner = l.replace(/^[“"]|[”"]$/g, '');
      const ov = Object.keys(OVERRIDE).find((k) => inner.startsWith(k));
      if (ov && OVERRIDE[ov] !== speaker) { flags.push(`Scene ${sc.id}: quoted line "${inner.slice(0, 40)}..." is spoken by ${NAMES[OVERRIDE[ov]]}, not by the nearest tag (${NAMES[speaker]}). Overridden by hand.`); speaker = OVERRIDE[ov]; }
      else if (ov) speaker = OVERRIDE[ov];
      if (speaker === 'NARRATOR') { flags.push(`Scene ${sc.id}: a quoted line sits under a NARRATOR tag; kept as dialogue of an unnamed speaker: ${inner.slice(0, 40)}`); type = 'dialogue'; }
    }
    const isRuleHead = /^விதி நம்பர் \d$/.test(l); if (isRuleHead) { type = 'rule heading'; ruleHead = l; }
    const meta = speaker === tag.speaker || quoted ? tag : { ...tag, desc: '', intensity: null, pace: null, action: '' };   // unquoted narration under a character tag takes the tag's pace only
    sc.passages.push({
      id: `s${pad(sc.id)}-p${pad(sc.passages.length + 1)}`, speaker: NAMES[speaker], type, text: l, spoken: l.replace(/[“”"]/g, '').trim(),
      emotion: speaker === tag.speaker && (quoted || tag.speaker === 'NARRATOR') ? tag.desc : (quoted ? tag.desc : (tag.speaker === 'NARRATOR' ? tag.desc : '')),
      intensity: meta.intensity, pace: tag.pace, action: tag.action || '', pauseAfterMs: 0, figures: FIG.test(l) ? true : false,
      ...(ruleHead && !isRuleHead ? { rule: ruleHead } : {}),
    });
  }
  close();
  return { scenes, flags };
}
const num = (f, re) => { const x = f.find((s) => re.test(s)); const m = x && x.match(/([\d.]+)/); return m ? +m[1] : null; };

function main() {
  const [cmd, slug] = process.argv.slice(2);
  if (cmd !== 'parse' || !slug) { log('usage: node stories-ta/engine/scenes.mjs parse <slug>'); process.exit(1); }
  const dir = path.join(ROOT, 'stories', slug); const src = path.join(dir, 'input', 'master-annotated.txt');
  const { scenes, flags } = parseMaster(fs.readFileSync(src, 'utf8'));
  const out = path.join(dir, 'script'); fs.mkdirSync(path.join(out, 'spoken'), { recursive: true });
  writeJson(path.join(out, 'scenes.json'), { source: 'input/master-annotated.txt', scenes });
  const all = [];
  for (const s of scenes) {
    const body = s.passages.map((p) => p.text).join('\n');
    fs.writeFileSync(path.join(out, 'spoken', `scene-${pad(s.id)}.txt`), body + '\n'); all.push(`# Scene ${s.id}\n${body}`);
  }
  fs.writeFileSync(path.join(out, 'spoken', 'all.txt'), all.join('\n\n') + '\n');
  const sp = {}; for (const s of scenes) for (const p of s.passages) sp[p.speaker] = (sp[p.speaker] || 0) + 1;
  const rep = [`# Parser review flags (${slug})`, '', `Scenes: ${scenes.length}. Spoken lines: ${scenes.reduce((n, s) => n + s.passages.length, 0)}. By speaker: ${Object.entries(sp).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '', '## Please confirm', ...(flags.length ? flags.map((f) => `- ${f}`) : ['- none']), '',
    '## Choices made by the parser (not in the script)', '- "விதி நம்பர் N" headings in Scene 15 are treated as SPOKEN (the narrator says "rule number N"); the "Emotion: ..." lines under them are metadata.', '- "Final Ending" is a heading, not spoken.', '- Unquoted lines are the narrator; quoted lines belong to the speaker of the nearest tag unless listed above.'];
  fs.writeFileSync(path.join(out, 'review-flags.md'), rep.join('\n') + '\n');
  log(`parsed ${scenes.length} scenes, ${scenes.reduce((n, s) => n + s.passages.length, 0)} spoken lines; ${flags.length} flag(s); written to ${path.relative(ROOT, out)}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
