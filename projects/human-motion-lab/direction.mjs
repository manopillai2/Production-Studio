// Motion Lab shot list: the cameras of scenes.mjs, placed from the BAKED bodies (node, same stage as the browser), steady full-body
// framing, near-white light. Tracking cameras move linearly from the pair's mid-point at the shot start to the one at its end.
//   DRY=1 node direction.mjs      print only        node direction.mjs   store the shots on the :5198 server (episode 33)
import fs from 'node:fs';
import { SCENES } from './scenes.mjs';
import { loadLab } from './harness.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 33;
const r3 = (x) => Math.round(x * 1000) / 1000;
const L = { hs: '#EEF2FF', hg: '#DAD6DC', hi: 0.74, sc: '#FFFFFF', si: 1.55, pos: [0.6, 0.62, 0.75], rc: '#E8EEFF', ri: 0.7, env: 0.45, bg: '#E4ECF4', ex: 1.02, sat: 1.02, con: 1.04, vig: 0.1, blo: 0.2, th: 0.9 };
const light = { cine: { hemi: { sky: L.hs, ground: L.hg, i: L.hi }, sun: { color: L.sc, i: L.si, pos: L.pos }, rim: { color: L.rc, i: L.ri }, env: L.env, bg: L.bg }, grade: { exposure: L.ex, sat: L.sat, contrast: L.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: L.vig, bloom: L.blo, threshold: L.th } };
const { S } = await loadLab({});
const mid = (num, t) => { const f = Math.min(S.B[num].mary.F - 1, Math.round(t * 30)); let x = 0, z = 0, h = 0; for (const n of ['mary', 'joseph']) { const T = S.B[num][n]; x += T.px[f] / 2; z += T.pz[f] / 2; h += T.H[f] / 2; } return { x, z, h, who: Object.fromEntries(['mary', 'joseph'].map((n) => [n, [S.B[num][n].px[f], S.B[num][n].pz[f]]])) }; };
const dirOf = (view, H) => { const f = [Math.sin(H), Math.cos(H)], l = [Math.cos(H), -Math.sin(H)]; const c = { front: [1, 0], back: [-1, 0], side: [0, -1], left: [0, 1], 34: [0.78, -0.62], '34left': [0.78, 0.62], '34back': [-0.7, -0.7] }[view] || [1, 0]; const d = [f[0] * c[0] + l[0] * c[1], f[1] * c[0] + l[1] * c[1]]; const n = Math.hypot(...d); return [d[0] / n, d[1] / n]; };
const shots = [];
for (const [k, sc] of SCENES.entries()) {
  const num = k + 1; const from = S.scenes[k].from; let a = 0;
  sc.cams.forEach((c, j) => {
    const b = c.until ?? sc.dur; const m0 = mid(num, a), m1 = mid(num, b); const H = c.heading != null ? c.heading * Math.PI / 180 : m0.h; const d = dirOf(c.view, H); const ly = c.lookY ?? 0.72;
    let p0 = m0, p1 = m1; if (c.kind === 'static') { let x = 0, z = 0, nn = 0; for (let t = a; t <= b; t += 0.25) { const m = mid(num, t); x += m.x; z += m.z; nn++; } p0 = p1 = { x: x / nn, z: z / nn }; }
    if (c.shift) { p0 = { x: p0.x + c.shift[0], z: p0.z + c.shift[1] }; p1 = { x: p1.x + c.shift[0], z: p1.z + c.shift[1] }; }
    const cam = (p) => [r3(p.x + d[0] * c.dist), c.h, r3(p.z + d[1] * c.dist)]; const look = (p) => [r3(p.x), ly, r3(p.z)];
    const toy = { from: cam(p0), look: look(p0), fov: c.fov, linear: true, ...(c.kind === 'track' && { to: cam(p1), look2: look(p1) }) };
    shots.push({ title: sc.cams.length > 1 ? `${sc.title} (${'abcd'[j]})` : sc.title, line_from: k, line_to: k, start_override: r3(from + a), end_override: r3(from + b), setting: { humanLab: true }, actors: [], camera: { toy, dof: 'off', transition: 'cut' }, lighting: { preset: 'day', ...light, hq: { ao: 0.5, aoR: 0.4, env: false } } });
    a = b;
  });
}
for (const s of shots) console.log(`${s.start_override.toFixed(1).padStart(6)}-${s.end_override.toFixed(1).padEnd(6)} ${JSON.stringify(s.camera.toy)} ${s.title}`);
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
console.log('stored', shots.length, 'shots in episode', EP);
process.exit(0);
