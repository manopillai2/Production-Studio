// Ep 44 "Jingle Bells": posts the shot list (shots.mjs) to the studio. Every shot uses the one continuous stage (setting.jingle);
// a shot only chooses its camera. Usage: node projects/ep44-jingle-bells/direction.mjs [--dry]
import fs from 'node:fs';
const here = new URL('.', import.meta.url);
const EP = 44;
const BASE = process.env.STUDIO_URL || 'http://localhost:5175';
const D = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/jingle-data.json', here)));
const { SHOTS } = await import(process.env.SHOTS || './shots.mjs');
const call = async (method, url, body) => {
  const r = await fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url} ${r.status} ${await r.text()}`);
  return r.json();
};
// near-white light all film (user rule); night is told by the window sky, the key only softens
const KEY = [[0, 1, 2.15], [106, 1, 2.15], [121, 0.62, 1.75], [150, 0.62, 1.75]];
const at = (t) => { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const [a, h0, s0] = KEY[i], [b, h1, s1] = KEY[i + 1]; const w = Math.max(0, Math.min(1, (t - a) / (b - a))); return { hemi: h0 + (h1 - h0) * w, sun: s0 + (s1 - s0) * w }; };
const light = (t, o = {}) => {
  const k = at(t);
  return {
    preset: 'day',
    cine: { hemi: { sky: '#F0F4FF', ground: '#E9EDF3', i: +(k.hemi * 1.05).toFixed(2) }, sun: { color: '#FFFAF5', i: +k.sun.toFixed(2), pos: o.sun || [3, 6, 5] }, rim: { color: '#EAF0FF', i: o.rim ?? 1.1 }, env: o.env ?? 0.45 },
    grade: { exposure: o.exposure ?? 1.0, sat: 1.04, contrast: 1.03, temp: 0, vignette: 0.12, bloom: t > 106 ? 0.32 : 0.14, threshold: 0.9 },
    hq: { ao: 0.45, aoR: 0.35, env: false },
  };
};
const lineAt = (t) => { let k = 0; D.lines.forEach((l, i) => { if (l.s <= t + 0.5) k = i; }); return k; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const shots = SHOTS.map((v, k) => {
  const end = SHOTS[k + 1]?.t ?? D.duration;
  if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`);
  const i = lineAt(v.t);
  const { t, title, dof, light: lo, ...cam } = v;
  return { title, line_from: i, line_to: i, start_override: r3(t), end_override: r3(end), setting: { jingle: true }, actors: [], camera: { jingle: { ...cam, t0: r3(t) }, dof: dof ?? 'off', transition: 'cut' }, lighting: light(t, lo) };
});
if (process.argv.includes('--dry')) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
