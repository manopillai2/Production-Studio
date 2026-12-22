// Ep 67 v3 deterministic framing and obstruction check (no render): node check-v3.mjs [--fix-lamps]
// For every shot (at 5 times) project the children's faces and the subject height through the shot camera: height share per class, 5-10% margins, and lamp poles / posts / trunks near a face on screen.
import fs from 'node:fs';
import * as S from '../../client/src/engine/Stars67RScript.js';
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8')); const ASPECT = 16 / 9; const D = Math.PI / 180;
const FEAT = JSON.parse(fs.readFileSync(new URL('featured.json', import.meta.url), 'utf8'));
const KN = { t: 'teo', a: 'ama', n: 'nico' };
const V = (x, y, z) => [x, y, z]; const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function kid(k, t, part) { const n = KN[k]; const p = S.posAt(n, t); const gy = S.ground(p.x, p.z); const kn = S.kneelAt(n, t); const H = S.KH[n]; const y = { T: 1.0, C: 0.77, h: 0.88, f: 0.0 }[part]; return V(p.x, gy + (part === 'f' ? 0.02 : H * (y - 0.36 * kn)), p.z); }
function cam(toy, k) { const l = (a, b) => a.map((v, i) => v + (b[i] - v) * k); return { from: l(toy.from, toy.to || toy.from), look: l(toy.look, toy.look2 || toy.look), fov: toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * k }; }
function proj(c, p) { const f = nrm(sub(c.look, c.from)); const r = nrm(cross(f, [0, 1, 0])); const u = cross(r, f); const q = sub(p, c.from); const z = dot(q, f); const tn = Math.tan(c.fov * D / 2); return { x: dot(q, r) / (z * tn * ASPECT), y: dot(q, u) / (z * tn), z }; }
const CL = { close: [1, 2, 7, 17, 23, 29, 33, 34, 35, 48, 65, 68], face2: [8, 36, 42, 43, 66], med: [16, 22, 40, 46, 49, 50, 51, 67], grp: [4, 6, 9, 10, 11, 12, 13, 18, 19, 20, 24, 25, 27, 28, 30, 31, 37, 38, 41, 44, 54, 57, 59, 61, 62, 63, 64] };
const CLS = (n) => Object.entries(CL).find(([, L]) => L.includes(n))?.[0];
const ORD = { teo: 't', ama: 'a', nico: 'n' };
const hard = [...[[2.3, -0.95], [11.05, -0.55], [10.2, -1.7], [11.9, -1.7], [15.2, -3.2], [17.0, -3.6], [9.4, -3.6], [19.0, -3.0], [3.0, -1.7], [8.2, -1.6]].map(([x, z]) => ({ x, z, kind: 'post/trunk' }))];
let LAMPS = S.LAMPS.map((l) => l.slice()); let flags = []; let lampBad = new Set(); const shareOf = {};
function scan() { flags = []; lampBad = new Set(); for (const k of Object.keys(shareOf)) delete shareOf[k];
for (const [i, s] of shots.entries()) {
  const n = i + 1; for (const k of [0.05, 0.3, 0.5, 0.7, 0.95]) {
    const t = s.start_override + k * (s.end_override - s.start_override); const c = cam(s.camera.toy, k);
    const kids = ['t', 'a', 'n'].map((q) => ({ q, top: proj(c, kid(q, t, 'T')), chin: proj(c, kid(q, t, 'C')), foot: proj(c, kid(q, t, 'f')) })).filter((o) => o.top.z > 0.2);
    // only kids that are in the frame count; a face half out of the frame is cut
    const inF = kids.filter((o) => Math.abs((o.top.x)) < 1.2 && o.top.y > -1.2);
    for (const o of inF) { if (!(FEAT[n] || []).includes(o.q)) continue; if (o.top.y > 0.97 || o.chin.y < -0.97 || Math.abs(o.top.x) > 0.98) flags.push(`shot ${n} t=${t.toFixed(1)}: ${KN[o.q]} face cut by the frame (top ${o.top.y.toFixed(2)}, chin ${o.chin.y.toFixed(2)}, x ${o.top.x.toFixed(2)})`); }
    { const F = inF.filter((o) => (FEAT[n] || []).includes(o.q)); if (F.length) { const face = CLS(n) === 'close' || CLS(n) === 'face2'; const hs = Math.max(...F.map((o) => o.top.y)) - Math.min(...F.map((o) => (face ? o.chin.y : o.foot.y))); shareOf[n] = Math.min(shareOf[n] ?? 9, hs / 2); } }
    // lamps and posts near a face on screen (a pole is 6 cm wide; a face is ~18 cm wide)
    for (const o of inF) { const fx = o.top.x, fz = o.top.z; const tn = Math.tan(c.fov * D / 2); const fw = 0.1 * S.KH[KN[o.q]] / (fz * tn * ASPECT) + 0.03 / (fz * tn * ASPECT);
      LAMPS.forEach(([x, z, h], li) => { if (x > 900) return; const p = proj(c, [x, S.ground(x, z) + h / 2, z]); const pt = proj(c, [x, S.ground(x, z) + h, z]); if (p.z > 0.2 && pt.y > o.chin.y && Math.abs(p.x - fx) < fw && p.y > -1 && p.y < 1.2) { lampBad.add(li); flags.push(`shot ${n} t=${t.toFixed(1)}: lamp ${li} (${x.toFixed(2)},${z}) crosses ${KN[o.q]}'s face`); } });
      for (const h of hard) { const p = proj(c, [h.x, 0.8, h.z]); if (p.z > 0.2 && p.z < fz && Math.abs(p.x - fx) < fw) flags.push(`shot ${n} t=${t.toFixed(1)}: ${h.kind} at (${h.x},${h.z}) in front of ${KN[o.q]}'s face`); } }
  }
}
}
scan();
const FIX = process.argv.includes('--fix-lamps');
const shift = {};
if (FIX) { const base = S.LAMPS.map((l) => l[0]); for (let it = 0; it < 30 && lampBad.size; it++) { const li = [...lampBad][0]; let best = null; for (const d of [0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6, 0.8, -0.8, 1.0, -1.0]) { const keep = LAMPS[li][0]; LAMPS[li][0] = base[li] + d; scan(); const cnt = [...lampBad].includes(li) ? 99 : lampBad.size; if (!best || cnt < best[1]) best = [d, cnt]; LAMPS[li][0] = keep; if (cnt === 0) break; } LAMPS[li][0] = base[li] + best[0]; shift[li] = best[0]; scan(); if (lampBad.has(li)) { LAMPS[li][0] = 9999; shift[li] = 9999; scan(); } } }
const out = [...new Set(flags)]; const rep = { lamps: [...lampBad], flags: out.length };
if (FIX) { const p = new URL('../../client/src/engine/Stars67RScript.js', import.meta.url); let t = fs.readFileSync(p, 'utf8'); const m = t.match(/const LAMP_SHIFT = (\{[^}]*\});/); t = t.replace(m[0], `const LAMP_SHIFT = ${JSON.stringify(shift)};`); fs.writeFileSync(p, t); console.log('lamp shifts', JSON.stringify(shift)); }
console.log(JSON.stringify(rep)); console.log(out.slice(0, 60).join('\n'));
const bad = Object.entries(shareOf).filter(([n, v]) => v > 0 && false); void bad;
const band = { med: [0.6, 0.85], grp: [0.5, 0.8] }; const off = Object.entries(shareOf).filter(([n, v]) => band[CLS(+n)] && (v < band[CLS(+n)][0] || v > band[CLS(+n)][1])).map(([n, v]) => `${n}(${CLS(+n)}):${(v * 100).toFixed(0)}%`);
console.log('subject height share (min over 5 samples) outside the band (medium 60-85, group 50-80):', off.join(' ') || 'none');
console.log('all:', Object.entries(shareOf).map(([n, v]) => `${n}:${(v * 100).toFixed(0)}`).join(' '));
process.exit(out.length ? 1 : 0);
