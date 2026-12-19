// Ep 59 "Human Motion Test" shot list: one shot per scene (no cuts inside a scene), steady full-body cameras (head to feet) except the
// medium two-shot of scene 11; near-white light (SCENE-02) on the neutral set, pale sky background.
//   DRY=1 node direction.mjs     print the list and the framing numbers, store nothing
//   node direction.mjs           replace episode 59's shots through the studio API (:5198) and write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 59;
const P = JSON.parse(fs.readFileSync(new URL('performance-test.json', import.meta.url)));
const r3 = (x) => Math.round(x * 1000) / 1000;
// near-white daylight: the ep 58 interior preset I1 with a pale sky background
const L = { hs: '#EEF2FF', hg: '#DAD6DC', hi: 0.74, sc: '#FFFFFF', si: 1.55, pos: [0.6, 0.62, 0.75], rc: '#E8EEFF', ri: 0.7, env: 0.45, bg: '#E4ECF4', ex: 1.02, sat: 1.02, con: 1.04, vig: 0.14, blo: 0.22, th: 0.9 };
const light = { cine: { hemi: { sky: L.hs, ground: L.hg, i: L.hi }, sun: { color: L.sc, i: L.si, pos: L.pos }, rim: { color: L.rc, i: L.ri }, env: L.env, bg: L.bg }, grade: { exposure: L.ex, sat: L.sat, contrast: L.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: L.vig, bloom: L.blo, threshold: L.th } };
// one camera per scene: from/look (+ to/look2 for a slow dolly or pan), vertical fov in degrees
const CAM = [
  { from: [0, 0.95, 0.6], to: [0, 0.95, 4.2], look: [0, 0.78, -4.6], look2: [0, 0.78, -0.4], fov: 30 },          // 1 front: dolly back ahead of them
  { from: [-0.7, 1.0, 5.6], look: [-2.2, 0.8, -0.4], look2: [1.4, 0.8, -0.4], fov: 30 },                         // 2 side: slow pan
  { from: [0, 1.0, 5.0], look: [0, 0.8, -1.0], fov: 30 },                                                        // 3 toward and away: static
  { from: [-0.6, 1.0, 5.8], look: [-1.4, 0.8, -0.4], look2: [0.6, 0.8, -0.4], fov: 32 },                         // 4 start/stop: slow pan
  { from: [3.6, 2.0, 4.6], look: [0.0, 0.6, -0.6], fov: 34 },                                                    // 5 turns: 3/4 from above
  { from: [-1.4, 1.05, 1.9], to: [-2.6, 1.05, 4.4], look: [1.2, 0.8, -3.4], look2: [-0.2, 0.8, -0.6], fov: 30 }, // 6 carry: front 3/4 dolly back
  { from: [1.6, 1.05, 4.2], look: [0, 0.45, -0.6], fov: 36 },                                                     // 7 sit/stand: front, static
  { from: [0.4, 1.0, 4.2], look: [0.2, 0.55, -0.5], fov: 34 },                                                   // 8 pick up: side, static
  { from: [-4.6, 1.1, -5.2], look: [-0.9, 0.75, -4.3], look2: [-0.2, 0.75, -5.9], fov: 34 },                    // 9 lay down: side of Mary, slow pan
  { from: [0, 1.0, 4.4], look: [0, 0.78, 0], fov: 30 },                                                          // 10 idle: static
  [{ until: 5.0, from: [-0.95, 1.25, 2.3], look: [0.15, 1.0, 0], fov: 30 }, { from: [0.95, 1.25, 2.3], look: [-0.15, 0.98, 0], fov: 30 }], // 11 interaction: two medium two-shots, one cut (Joseph speaks / Mary answers)
  { from: [-1.4, 0.6, 4.6], look: [-2.2, 0.6, -0.4], look2: [1.2, 0.6, -0.4], fov: 32 },                         // 12 long clothing: low, slow pan
];
const shots = P.scenes.flatMap((sc, k) => [].concat(CAM[k]).map((c, j, all) => {
  const toy = { from: c.from, look: c.look, fov: c.fov, ...(c.to && { to: c.to }), ...(c.look2 && { look2: c.look2 }) };
  const a = j === 0 ? sc.from : sc.from + all[j - 1].until, b = c.until != null ? sc.from + c.until : sc.from + sc.dur;
  return { title: all.length > 1 ? `${sc.title} (${'ab'[j]})` : sc.title, line_from: k === 0 ? 0 : k + 1, line_to: k + 1, start_override: r3(a), end_override: r3(b), setting: { humanTest59: true, humanMotion: 'natural' }, actors: [], camera: { toy, dof: 'off', transition: 'cut' }, lighting: { preset: 'day', ...light, hq: { ao: 0.5, aoR: 0.4, env: false } } };
}));
const bad = []; shots.forEach((s, i) => { if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`); });
for (const s of shots) { const c = s.camera.toy; console.log(`${s.start_override.toFixed(1).padStart(6)}-${s.end_override.toFixed(1).padEnd(6)} fov ${c.fov} ${c.to ? 'dolly ' + (Math.hypot(...c.to.map((v, i) => v - c.from[i])) / (s.end_override - s.start_override)).toFixed(2) + ' m/s ' : ''}${s.title}`); }
if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
console.log('stored', (await call('GET', `/api/episodes/${EP}`)).scene_shots.length, 'shots in episode', EP);
