// Creates episode 59 "Human Motion Test (low-res validation)" on the private studio server: a silent track made with ffmpeg (no
// generated or uploaded music), one caption line per scene (burned in as subtitles by the draft preview), look settings. Safe to rerun:
// an existing episode 59 only gets its captions and timing refreshed.
//   STUDIO_URL=http://localhost:5198 node projects/ep59-human-motion-test/setup-episode59.mjs
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite'; import { fileURLToPath } from 'node:url';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 59;
const root = new URL('../../', import.meta.url); const here = path.dirname(fileURLToPath(import.meta.url));
const P = JSON.parse(fs.readFileSync(path.join(here, 'performance-test.json'), 'utf8'));
const total = P.scenes.at(-1).from + P.scenes.at(-1).dur;
const TITLE = 'Human Motion Test (low-res validation)'; const TITLE_END = 3;
// captions: line 0 the film title, then one short line per scene (the long scene titles go in the shot titles)
const SHORT = ['1. Normal walk: front', '2. Normal walk: side', '3. Toward and away from the camera', '4. Starting and stopping', '5. Turning 90 and 180 degrees', '6. Walking carrying the baby', '7. Sitting down and standing up', '8. Bending to pick something up', '9. Placing the baby in the manger', '10. Natural idle', '11. A kind word and a smile', '12. Walking in long clothing'];
const lines = [{ text: TITLE, start: 0, end: TITLE_END }, ...P.scenes.map((s, i) => ({ text: SHORT[i], start: i === 0 ? TITLE_END : s.from, end: s.from + s.dur }))];
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const db = new DatabaseSync(new URL('storage/studio.sqlite', root)); db.exec('PRAGMA busy_timeout=8000');
let exists = !!db.prepare('select id from episodes where id=?').get(EP);
if (!exists) {
  db.prepare("update sqlite_sequence set seq=58 where name='episodes' and seq<58").run();
  const ep = await j('POST', '/api/episodes', { title: TITLE, language: 'en', theme: 'A movement test film of the Human Motion System: Mary and Joseph walk, start, stop, turn, carry the baby, sit, pick up, lay the baby down, idle and talk on a plain neutral set.', learning_goals: 'Internal validation (not for publishing).', target_duration: Math.round(total), cast: [] });
  if (ep.id !== EP) throw new Error(`expected episode ${EP}, got ${ep.id}`);
  // a silent track of the film's length (ffmpeg anullsrc), kept in the project folder
  const mp3 = path.join(here, 'silence.mp3');
  if (!fs.existsSync(mp3)) execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(total), '-c:a', 'libmp3lame', '-b:a', '96k', mp3]);
  const fd = new FormData(); fd.append('category', 'song'); fd.append('files', new Blob([fs.readFileSync(mp3)], { type: 'audio/mpeg' }), 'Human_Motion_Test_silence.mp3');
  const up = await (await fetch(`${BASE}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json();
  console.log('audio', up[0].id, up[0].duration);
  await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
  await j('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: '', end_text: '', hq: true, end_seconds: 0, title_seconds: 0 });
}
const ly = await j('POST', `/api/episodes/${EP}/lyrics`, { title: TITLE, sections: [{ label: 'Scenes', type: 'verse', lines: lines.map((l) => ({ ta: '', en: l.text, cue: '' })) }], source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', `/api/episodes/${EP}/timing`, { lines: lines.map((l, i) => ({ i, start: l.start, end: l.end })) });
await j('POST', `/api/episodes/${EP}/timing/approve`, {});
fs.writeFileSync(path.join(here, 'captions.json'), JSON.stringify({ total, lines }, null, 1));
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=?').get(EP)), 'lines', lines.length, 'total', total);
