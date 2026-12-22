// PLAN: PLAN.md
// SCAFFOLD: ep66 technical only (the posture/contact skills, the face and gaze machinery; no choreography or story reused)
// Ep 67 "Five Little Stars" shot compiler (lead). shots-def.mjs -> shots.json -> the studio API (replaces EPISODE 67's shots).
//   DRY=1 node direction.mjs   print the table, store nothing (writes shots.json)
//   node direction.mjs         replace episode 67's shots through the studio API
import fs from 'node:fs';
import { SHOTS, DUR } from './shots-def.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 67;
const r3 = (x) => Math.round(x * 1000) / 1000;
const SX = [1.7, 2.25, 2.8, 3.35, 3.9]; const SY = 1.98;
const LINES = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url))).lines;
// camera presets: from, look, fov (+ optional to, look2, fov2). Children: Ama (-0.95,0), Teo (-0.4,0.05), Nico (0.3,0); the arch at x 1.1-4.3, z 0.9, the stars at y 1.98.
const star = (k) => ({ from: [SX[k - 1] - 0.15, 1.75, 3.3], look: [SX[k - 1], SY, 0.9], fov: 26 });
const rise = (k) => ({ from: [SX[k - 1] - 0.5, 1.4, 3.5], look: [SX[k - 1], 2.0, 0.9], look2: [SX[k - 1] + 8, 11, -3], fov: 40, fov2: 52, linear: true });
const CAM = {
  DUO_STAR: { from: [0.5, 1.15, 3.7], look: [0.7, 1.4, 0.5], fov: 42, to: [0.7, 1.2, 3.3], look2: [0.9, 1.5, 0.5] },
  STARS_ALL: { from: [2.8, 1.7, 4.6], look: [2.8, 1.95, 0.9], fov: 36 },
  TRIO_ARCH: { from: [0.4, 1.05, 4.0], look: [1.1, 1.15, 0.4], fov: 44 },
  TRIO: { from: [-0.3, 0.95, 3.5], look: [-0.5, 0.85, 0.1], fov: 38 },
  W: { from: [1.0, 1.5, 7.2], look: [1.4, 1.4, 0.5], fov: 46 },
  W_OUT: { from: [2.6, 1.2, 4.9], look: [0.9, 1.25, 0.4], fov: 38, to: [1.2, 1.7, 8.6], look2: [1.5, 1.55, 0.5], fov2: 48 },
  TWO_TA: { from: [-0.65, 0.88, 2.3], look: [-0.68, 0.82, 0.05], fov: 34 },
  TWO_TA_CLOSE: { from: [-0.68, 0.85, 1.75], look: [-0.68, 0.8, 0.12], fov: 30 },
  TWO_TN: { from: [-0.05, 0.85, 2.3], look: [-0.05, 0.8, 0.05], fov: 34 },
  CU_AMA: { from: [-0.8, 1.02, 2.0], look: [-0.95, 1.0, 0], fov: 30 },
  CU_TEO: { from: [-0.3, 0.8, 1.7], look: [-0.4, 0.78, 0.05], fov: 30 },
  CU_NICO: { from: [0.4, 0.95, 1.9], look: [0.3, 0.95, 0], fov: 30 },
  STAR_1: star(1), STAR_2: star(2), STAR_3: star(3), STAR_4: star(4), STAR_5: star(5),
  STAR5_SOLO: { from: [3.9, 1.8, 4.4], look: [3.9, 2.0, 0.9], fov: 34 },
  RISE_1: rise(1), RISE_2: rise(2), RISE_3: rise(3), RISE_4: rise(4), RISE_5: rise(5),
  SKYARC: { from: [-0.2, 1.0, 3.4], look: [38.4, 24, -10], fov: 50 },
  SKYARC_R: { from: [0.2, 1.0, 3.6], look: [41.8, 23, 1.8], fov: 30 },
  RETURN: { from: [3.2, 1.3, 3.8], look: [12, 12, -4], look2: [3.3, 2.1, 0.9], fov: 54, fov2: 40, linear: true },
};
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const shots = []; let t0 = 0; let n = 0;
for (const [end, key, objective, action, reaction, gaze, lyric] of SHOTS) {
  const c = CAM[key]; if (!c) throw new Error(`no camera preset ${key}`);
  const dur = end - t0; if (dur < 1.6) throw new Error(`shot ${n + 1} is ${dur.toFixed(2)} s (min 1.6 s)`);
  const toy = { ...c }; if (!toy.to && !/^SKYARC|^RISE|^RETURN/.test(key)) { const d = norm(c.look.map((v, i) => v - c.from[i])); toy.to = c.from.map((v, i) => r3(v + d[i] * 0.03 * dur)); }
  n += 1; const li = (x) => { let k = 0; for (const l of LINES) if (x >= l.start - 0.05) k = l.i; return k; };
  shots.push({ title: `${String(n).padStart(2, '0')} ${key}: ${objective}`, line_from: li(t0 + 0.1), line_to: li(end - 0.1), start_override: r3(t0), end_override: r3(end),
    setting: { stars67: true, motionVersion: 'v2', motionKey: 'ep67-five-little-stars' }, actors: [],
    camera: { toy, dof: key.startsWith('SKY') || key.startsWith('RISE') || key === 'RETURN' ? 0 : 0.6, transition: 'cut' },
    lighting: { preset: 'day', cine: { hemi: { sky: '#DDE2FF', ground: '#9A9FC4', i: 0.62 }, sun: { color: '#F0F3FF', i: 1.0, pos: [0.35, 0.55, 0.8] }, rim: { color: '#C9D6FF', i: 0.8 }, env: 0.32, bg: '#6A68AC' },
      grade: { exposure: 1.02, sat: 1.12, contrast: 1.05, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: 0.2, bloom: 0.42, threshold: 0.72 }, hq: { ao: 0.5, aoR: 0.45, env: false } },
    note: { action, reaction, gaze, lyric } });
  t0 = end;
}
if (Math.abs(t0 - DUR) > 0.05) throw new Error(`the shot list ends at ${t0}, the song is ${DUR}`);
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots.map(({ note, ...s }) => s), null, 1));
for (const s of shots) console.log(String(s.start_override).padStart(7), String(s.end_override).padStart(7), s.title.slice(0, 80));
console.log(`${shots.length} shots, min ${Math.min(...shots.map((s) => s.end_override - s.start_override)).toFixed(2)} s, avg ${(DUR / shots.length).toFixed(2)} s`);
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP || ep.title !== 'Five Little Stars') throw new Error(`refusing: got episode ${ep.id} ${ep.title}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const { note, ...body } = s; void note; const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, body); }
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots; console.log('stored', got.length, 'shots in episode', EP);
