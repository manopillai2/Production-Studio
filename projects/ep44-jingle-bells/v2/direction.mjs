// Version 2: posts shots.mjs to its episode (v2/state.json). Every shot uses the one stage (setting.jingle2).
// usage: node projects/ep44-jingle-bells/v2/direction.mjs [--dry]
import fs from 'node:fs';
const here = new URL('.', import.meta.url);
const { episode: EP } = JSON.parse(fs.readFileSync(new URL('state.json', here)));
const BASE = process.env.STUDIO_URL || 'http://localhost:5175';
const D = JSON.parse(fs.readFileSync(new URL('../../../client/src/engine/jingle-data.json', here)));
const { SHOTS } = await import('./shots.mjs');
const call = async (method, url, body) => {
  const r = await fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url} ${r.status} ${await r.text()}`);
  return r.json();
};
// one light as a function of song time (PLAN-C): white winter afternoon, cloud, sunbreak, dusk, blue hour
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, w) => (typeof a === 'number' ? a + (b - a) * w : '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * w).toString(16).padStart(2, '0')).join(''));
const KEYS = [ // t, sun colour, sun, hemi sky, hemi ground, hemi, env, exposure, bloom
  [0, '#FFF9F3', 1.75, '#E8ECF5', '#EDEDEE', 0.72, 0.38, 0.97, 0.12],
  [64, '#FFF9F3', 1.85, '#E8ECF5', '#EDEDEE', 0.72, 0.38, 0.97, 0.12],
  [71, '#F6F8FF', 0.85, '#EAEBEF', '#EBECEE', 0.95, 0.45, 0.96, 0.1],
  [92, '#F6F8FF', 0.85, '#EAEBEF', '#EBECEE', 0.95, 0.45, 0.96, 0.1],
  [96, '#FFF8F0', 1.9, '#E8ECF5', '#EDEDEE', 0.7, 0.38, 0.97, 0.14],
  [106, '#FFF8F0', 1.8, '#E8ECF5', '#EDEDEE', 0.72, 0.38, 0.97, 0.14],
  [112, '#F8F6FF', 1.35, '#D6DEF2', '#DCE2EE', 0.7, 0.32, 0.97, 0.18],
  [121, '#E4ECFF', 1.35, '#B8C1E2', '#D0D5E8', 0.78, 0.3, 1.0, 0.32],
  [148, '#E4ECFF', 1.3, '#B8C1E2', '#D0D5E8', 0.74, 0.28, 1.0, 0.4],
];
const at = (t) => { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1]; const w = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return a.map((v, k) => (k ? mix(v, b[k], w) : t)); };
const light = (t) => {
  const [, sc, si, sky, ground, hi, env, exposure, bloom] = at(t);
  return {
    preset: 'day',
    cine: { hemi: { sky, ground, i: +hi.toFixed(2) }, sun: { color: sc, i: +si.toFixed(2), pos: [0.72, 0.5, 0.2] }, rim: { color: '#EAF0FF', i: 0.55 }, env: +env.toFixed(2), bg: '#dfe6f0' },
    grade: { exposure: +exposure.toFixed(2), sat: 1.04, contrast: 1.07, temp: 0, vignette: 0.14, bloom: +bloom.toFixed(2), threshold: 0.92 },
    hq: { ao: 0.4, aoR: 0.35, env: false },
  };
};
const lineAt = (t) => { let k = 0; D.lines.forEach((l, i) => { if (l.s <= t + 0.5) k = i; }); return k; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const shots = SHOTS.map((v, k) => {
  const end = SHOTS[k + 1]?.t ?? D.duration;
  if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`);
  const i = lineAt(v.t);
  const { t, title, dof, ...cam } = v;
  return { title, line_from: i, line_to: i, start_override: r3(t), end_override: r3(end), setting: { jingle2: true }, actors: [], camera: { jingle2: { ...cam, t0: r3(t) }, dof: dof ?? 'off', transition: k && v.t === 106.9 ? 'dissolve' : 'cut' }, lighting: light((t + end) / 2) };
});
if (process.argv.includes('--dry')) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
