// v6: the cameras and timing of v1 to v5; v5/direction5.mjs restores v5.
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 56;
const T = JSON.parse(fs.readFileSync(new URL('../music/timing.json', import.meta.url)));
const S = JSON.parse(fs.readFileSync(process.env.SHOTS || new URL('../shots.json', import.meta.url)));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.0, sat: 1.07, contrast: 1.04, temp: 0, shadows: '#1a2440', highlights: '#ffffff', vignette: 0.14, bloom: 0.14, threshold: 0.93, ...o });
const HQ = { ss: 1.5, samples: 4, shadow: 4096, ao: 0.6, aoR: 0.32, env: false, aniso: 16 };
const sun = (i, el) => ({ color: '#fffdf8', i, pos: [0.3, Math.sin(el * Math.PI / 180) + 0.45, 0.24] });
// bright white day all film; only the sun climbs (morning to near noon)
const light = (t) => ({ preset: 'day', cine: { hemi: { sky: '#dcebff', ground: '#8fae62', i: 0.72 }, sun: sun(2.45, 30 + 14 * Math.min(1, t / 228)), rim: { color: '#eef4ff', i: 0.7 }, env: 0.55, bg: '#8fc2f4' }, grade: grade({}), hq: HQ });
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r3 = (x) => Math.round(x * 1000) / 1000;
S.sort((a, b) => a.t - b.t);
const shots = S.map((v, k) => {
  const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title} at ${v.t}`);
  const i = lineAt(v.t); const { t, title, ...cam } = v;
  // two shots where Mary's face sat behind Mira: the lens steps half a metre to the side
  if (Math.abs(t - 117.1) < 0.2 || Math.abs(t - 177.5) < 0.2 || Math.abs(t - 159.7) < 0.2) for (const f of ['from', 'to']) if (cam[f]) cam[f] = [cam[f][0] + 0.55, cam[f][1] + 0.15, cam[f][2]];
  // natural head sizes are smaller than v1's, so the near and middle shots move in a little
  for (const [f, l] of [['from', 'look'], ['to', 'look2']]) { const at = cam[l] || cam.look; if (cam[f] && Math.hypot(cam[f][0] - at[0], cam[f][2] - at[2]) < 7 && Math.hypot(cam[f][0] - at[0], cam[f][2] - at[2]) > 3.6 && !/close/i.test(title)) cam[f] = cam[f].map((x, j) => at[j] + (x - at[j]) * 0.85); }
  if (/ring of children/.test(title)) for (const f of ['from', 'to']) if (cam[f]) cam[f] = [cam[f][0], 3.1, -17.9]; // under the tent roof
  for (const f of ['from', 'to']) if (cam[f] && cam[f][2] < -21.6 && Math.abs(cam[f][0]) < 2.5 && cam[f][1] > 2.95) cam[f] = [cam[f][0], 2.95, cam[f][2]]; // below the back edge of the tent
  return { title, line_from: i, line_to: i, start_override: r3(t), end_override: r3(end), setting: { joy6: true }, actors: [], camera: { toy: cam, dof: Math.hypot(cam.from[0] - cam.look[0], cam.from[1] - cam.look[1], cam.from[2] - cam.look[2]) < 5 ? 0.55 : 'off', transition: 'cut' }, lighting: light(t) };
});
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
