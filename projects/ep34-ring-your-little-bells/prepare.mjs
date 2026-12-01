// "Ring Your Little Bells": app project, lyrics, the three approved characters (reused, no Meshy), song and timing.
// usage: node prepare.mjs   (server running on 5175; safe to run again)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), STATE = path.join(DIR, 'state.json'), B = 'http://localhost:5175';
const { one, run, all } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
const song = path.join(DIR, '../../assets/songs/Ring Your Little Bells.mp3');
const raw = fs.readFileSync(path.join(DIR, 'music/lyrics.txt'), 'utf8').split(/\r?\n/);
const sections = [];
for (const l of raw.map((x) => x.trim()).filter(Boolean)) { const m = l.match(/^\[(.+)\]$/); if (m) sections.push({ type: /chorus/i.test(m[1]) ? 'chorus' : /intro/i.test(m[1]) ? 'intro' : /outro/i.test(m[1]) ? 'outro' : /instr/i.test(m[1]) ? 'bridge' : 'verse', label: m[1], lines: [] }); else sections.at(-1).lines.push({ ta: '', en: l, cue: '' }); }
if (!state.episode) {
  const ep = await call('POST', '/api/episodes', { title: 'Ring Your Little Bells', language: 'en', target_duration: 140,
    theme: 'BM-H02. Three preschool friends ring three tuned handbells at an outdoor Christmas market.',
    learning_goals: 'Listening, high and low, left and right, softly, taking part.', notes: 'Project BM-H02, ages 1-5. Plan: projects/ep34-ring-your-little-bells/PLAN.md. 0 Meshy calls.' });
  const ly = await call('POST', `/api/episodes/${ep.id}/lyrics`, { title: ep.title, sections: sections.filter((s) => s.lines.length), source: 'manual' });
  Object.assign(state, { episode: ep.id, lyrics: ly.id }); save(); console.log(state);
}
const EP = state.episode;
for (const src of [124, 135, 125]) { // approved cards: Glow Girl, Little Leo, Glow Boy
  const card = one('SELECT * FROM asset_cards WHERE id=?', src); if (one('SELECT id FROM asset_cards WHERE episode_id=? AND item_id=?', EP, card.item_id)) continue;
  const { id, ...c } = card; const row = { ...c, episode_id: EP, job_id: null, usages: '[]', decision: 'reuse' }; const k = Object.keys(row);
  const nid = Number(run(`INSERT INTO asset_cards (${k}) VALUES (${k.map(() => '?')})`, ...k.map((x) => row[x])).lastInsertRowid);
  for (const r of all('SELECT * FROM card_revisions WHERE card_id=? ORDER BY id', src)) { const { id: rid, ...q } = r; const x = { ...q, card_id: nid }; const kk = Object.keys(x); const n = Number(run(`INSERT INTO card_revisions (${kk}) VALUES (${kk.map(() => '?')})`, ...kk.map((y) => x[y])).lastInsertRowid); if (c.revision_id === rid) run('UPDATE asset_cards SET revision_id=? WHERE id=?', n, nid); }
  await call('PUT', `/api/episodes/${EP}/cast`, { item_id: c.item_id });
  console.log('card', nid, c.name);
}
let ep = await call('GET', `/api/episodes/${EP}`);
if (!ep.master_audio_id) {
  await call('POST', `/api/lyrics/${state.lyrics}/approve`);
  const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Ring Your Little Bells (user-supplied)'); fd.append('source', 'import');
  fd.append('files', new Blob([fs.readFileSync(song)], { type: 'audio/mpeg' }), 'Ring Your Little Bells.mp3');
  const up = await (await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json(); const aid = up[0].id;
  await call('POST', `/api/assets/${aid}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: aid });
  const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/bells-data.json'), 'utf8'));
  const lines = []; for (let i = 0; i < D.lines.length; i++) { const l = D.lines[i]; const two = /^Ding.*\(1\)$/.test(l.text); lines.push({ i: lines.length, start: l.start, end: two ? D.lines[++i].end : l.end }); }
  await call('PUT', `/api/episodes/${EP}/timing`, { lines }); await call('POST', `/api/episodes/${EP}/timing/approve`);
  console.log('song', aid, 'timing lines', lines.length);
}
console.log('episode', EP);
