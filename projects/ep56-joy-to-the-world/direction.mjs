// Shot list of "Joy to the World" (episode 56): cameras (shots.json, from creative pass C) and light; the performance is client/src/engine/Joy1.js.
// usage: STUDIO_URL=http://localhost:5196 node projects/ep56-joy-to-the-world/direction.mjs
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 56;
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const S = JSON.parse(fs.readFileSync(process.env.SHOTS || new URL('./shots.json', import.meta.url)));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.0, sat: 1.14, contrast: 1.0, temp: 0, shadows: '#1a2440', highlights: '#ffffff', vignette: 0.1, bloom: 0.26, threshold: 0.91, ...o });
const HQ = { ss: 1.5, samples: 4, shadow: 4096, ao: 0.3, aoR: 0.3, env: false, aniso: 16 };
const sun = (i, el) => ({ color: '#fffdf8', i, pos: [0.72, Math.sin(el * Math.PI / 180), 0.12] });
// bright white day all film; only the sun climbs (morning to near noon)
const light = (t) => ({ preset: 'day', cine: { hemi: { sky: '#e4efff', ground: '#e8ede0', i: 0.85 }, sun: sun(1.5, 38 + 14 * Math.min(1, t / 228)), rim: { color: '#eef2ff', i: 0.55 }, env: 0.32, bg: '#8fc2f4' }, grade: grade({}), hq: HQ });
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r3 = (x) => Math.round(x * 1000) / 1000;
S.sort((a, b) => a.t - b.t);
const shots = S.map((v, k) => {
  const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title} at ${v.t}`);
  const i = lineAt(v.t); const { t, title, ...cam } = v;
  return { title, line_from: i, line_to: i, start_override: r3(t), end_override: r3(end), setting: { joy1: true }, actors: [], camera: { toy: cam, dof: 'off', transition: 'cut' }, lighting: light(t) };
});
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
