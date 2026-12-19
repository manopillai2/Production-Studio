// Creates / refreshes the Motion Lab episode on the private studio server (:5198), like ep 59: a silent track (ffmpeg anullsrc) of the
// lab's length, one caption line per test (burned in by the draft preview), a plain look.
//   STUDIO_URL=http://localhost:5198 node projects/human-motion-lab/setup.mjs
// The episode id is 33 (a free gap in the table): inserted with an explicit id so the AUTOINCREMENT counter and the channel's
// episode numbering are NOT advanced (another production is about to take id 60). number = NULL (not a channel episode).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite'; import { fileURLToPath } from 'node:url';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 33;
const root = new URL('../../', import.meta.url); const here = path.dirname(fileURLToPath(import.meta.url));
const P = JSON.parse(fs.readFileSync(path.join(here, 'performance-lab.json'), 'utf8'));
let from = 0; const scenes = P.scenes.map((s) => { const x = { ...s, from }; from += s.dur; return x; }); const total = from;
const lines = scenes.map((s) => ({ text: s.caption, start: s.from, end: s.from + s.dur }));
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const db = new DatabaseSync(new URL('storage/studio.sqlite', root)); db.exec('PRAGMA busy_timeout=8000');
const TITLE = 'Human Motion Lab (movement tests, low-res)';
if (!db.prepare('select id from episodes where id=?').get(EP)) {
  const seq = db.prepare("select seq from sqlite_sequence where name='episodes'").get().seq;
  db.prepare(`insert into episodes(id, number, title, language, theme, learning_goals, target_duration, notes, caption_style, caption_language) values(?, NULL, ?, 'en', ?, ?, ?, '', '{}', 'native')`)
    .run(EP, TITLE, 'Short standalone movement tests of Mary and Joseph (walk, run, sit, carry, gestures, idle, emotions) for review with the user.', 'Internal validation (not for publishing).', Math.round(total));
  if (db.prepare("select seq from sqlite_sequence where name='episodes'").get().seq !== seq) throw new Error('the AUTOINCREMENT counter moved');
  await j('PUT', `/api/episodes/${EP}/look`, { watermark: false, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: '', end_text: '', hq: true, end_seconds: 0, title_seconds: 0 });
}
// a silent track exactly as long as the lab (replaced when the list of tests changes length)
const ep = await j('GET', `/api/episodes/${EP}`);
const cur = db.prepare('select duration from assets where id=?').get(ep.master_audio_id || -1)?.duration;
if (!cur || Math.abs(cur - total) > 0.05) {
  const mp3 = path.join(here, `silence-${total}.mp3`);
  if (!fs.existsSync(mp3)) execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(total), '-c:a', 'libmp3lame', '-b:a', '64k', mp3]);
  const fd = new FormData(); fd.append('category', 'song'); fd.append('files', new Blob([fs.readFileSync(mp3)], { type: 'audio/mpeg' }), `Motion_Lab_silence_${total}.mp3`);
  const up = await (await fetch(`${BASE}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json();
  await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
  console.log('audio', up[0].id, up[0].duration);
}
const ly = await j('POST', `/api/episodes/${EP}/lyrics`, { title: TITLE, sections: [{ label: 'Tests', type: 'verse', lines: lines.map((l) => ({ ta: '', en: l.text, cue: '' })) }], source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', `/api/episodes/${EP}/timing`, { lines: lines.map((l, i) => ({ i, start: l.start, end: l.end })) });
await j('POST', `/api/episodes/${EP}/timing/approve`, {});
fs.writeFileSync(path.join(here, 'captions.json'), JSON.stringify({ episode: EP, total, lines }, null, 1));
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=?').get(EP)), 'lines', lines.length, 'total', total);
