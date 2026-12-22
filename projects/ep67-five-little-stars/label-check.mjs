// Ep 67 v6: are the corner learning labels clear of the projected subjects (faces, chest/hands, stars) in their shot? node label-check.mjs
import fs from 'node:fs';
import * as S from '../../client/src/engine/Stars67RScript.js';
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8')); const cues = JSON.parse(fs.readFileSync(new URL('label-cues.json', import.meta.url), 'utf8'));
const ASPECT = 16 / 9, D = Math.PI / 180; const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cam = (toy, k) => { const l = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * k); return { from: l(toy.from, toy.to), look: l(toy.look, toy.look2), fov: toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * k }; };
const proj = (c, p) => { const f = nrm(sub(c.look, c.from)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), q = sub(p, c.from), z = dot(q, f), tn = Math.tan(c.fov * D / 2); return { x: dot(q, r) / (z * tn * ASPECT), y: dot(q, u) / (z * tn), z, tn }; };
const KH = S.KH; const out = []; const place = {};
for (const [a, b, n] of cues) {
  const sh = shots.find((s) => s.start_override <= a + 0.01 && s.end_override >= b - 0.01) || shots.find((s) => s.start_override <= a + 0.01 && s.end_override > a); const hit = { tr: 0, tl: 0 };
  for (let i = 0; i <= 8; i++) { const t = a + (b - a) * i / 8; const k = Math.min(1, Math.max(0, (t - sh.start_override) / (sh.end_override - sh.start_override))); const c = cam(sh.camera.toy, k); const subs = [];
    for (const kid of S.KIDS) { const p = S.posAt(kid, t), gy = S.ground(p.x, p.z), kn = S.kneelAt(kid, t), H = KH[kid]; subs.push([[p.x, gy + H * (0.88 - 0.36 * kn), p.z], 0.17 * H], [[p.x, gy + H * (0.55 - 0.2 * kn), p.z], 0.15 * H]); }
    for (let j = 0; j < 5; j++) { const q = S.starAt(j, t); subs.push([q.p, 0.6 * q.size / 1.4]); }
    for (const [pt, r] of subs) { const nm = pt === subs[0]?.[0] ? 'x' : ''; const q = proj(c, pt); if (q.z < 0.2 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) continue; const rn = r / (q.z * q.tn); // label box (ndc): tr x 0.5..1 y 0.72..1 (a 28 px pill in a 360 px frame is 15% of the height), tl x -1..-0.5
      if (q.y + rn > 0.76 && q.x + rn / ASPECT > 0.64 && q.x - rn / ASPECT < 0.97) hit.tr++; if (q.y + rn > 0.76 && q.x - rn / ASPECT < -0.64 && q.x + rn / ASPECT > -0.97) hit.tl++; } }
  place[n] = hit.tr === 0 ? 'tr' : hit.tl === 0 ? 'tl' : 'BLOCKED'; out.push(`cue ${n} ${a}-${b} shot ${shots.indexOf(sh) + 1}: tr hits ${hit.tr}, tl hits ${hit.tl} -> ${place[n]}`);
}
console.log(out.join('\n')); fs.writeFileSync(new URL('label-place.json', import.meta.url), JSON.stringify(place));
