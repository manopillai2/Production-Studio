// Episode 50 camera solver: for every shot, find the rotation of the whole camera set-up about its look point that shows the faces of the people in frame
// and keeps the camera out of solids and the line of sight clear of walls/fences. usage: node tools/checks/hall50-cam-solve.mjs <audit.json> <cams.json> <out.json>
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [audF, camF, outF] = process.argv.slice(2);
const N = await import(pathToFileURL(path.resolve('client/src/engine/Hall50Nav3.js')).href);
const aud = JSON.parse(fs.readFileSync(audF)); const cams = JSON.parse(fs.readFileSync(camF));
const LOW = ['bench', 'hearth', 'treasure-box', 'chest', 'centre-bale', 'star-pole', 'fire-zone', 'fence-post', 'gate-leaf'];
const val = (dot) => (dot >= 0.25 ? 1 + 0.1 * dot : dot >= -0.25 ? 0.75 + 0.25 * (dot + 0.25) / 0.5 * 0 + 0 : Math.max(0, 0.75 * (dot + 0.9) / 0.65));
const out = {}; let changed = 0;
for (const c of cams) {
  const A = aud[c.title]; if (!A || c.cam.arc || c.cam.follow) continue;
  if ((process.env.SKIP || '').split(',').some((k) => k && c.title.startsWith(k + ' '))) continue; // shots whose framing is deliberate (e.g. the carol drifting to a window)
  const look = c.cam.look; const from = c.cam.from; if (!from) continue;
  const subjects = A.rows.flatMap((r) => r.actors.filter((p) => p.inFrame && p.px >= 40).map((p) => ({ ...p, t: r.t })));
  if (!subjects.length) continue;
  const to = c.cam.to || from;
  const place = (q, a) => { const x = q[0] - look[0]; const z = q[2] - look[2]; return [look[0] + x * Math.cos(a) - z * Math.sin(a), look[2] + x * Math.sin(a) + z * Math.cos(a)]; };
  let best = null; const cands = [];
  for (let deg = -180; deg < 180; deg += 10) {
    const a = deg * Math.PI / 180; const f0 = place(from, a); const f1 = place(to, a);
    let ok = true;
    for (const q of [f0, f1, [(f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2]]) {
      if (N.hit(q[0], q[1], 0.28, c.t, LOW)) { ok = false; break; }
      if (q[0] > 20 || q[0] < -14 || q[1] > 16 || q[1] < -13) { ok = false; break; }
      // the line of sight to the look point must not cross walls, fences, trees
      { const L = Math.hypot(look[0] - q[0], look[2] - q[1]); const end = Math.max(0, L - 1.3); const n = Math.max(2, Math.ceil(end / 0.1)); for (let i = 0; i <= n && ok; i++) { const k = end * i / n / (L || 1); if (N.hit(q[0] + (look[0] - q[0]) * k, q[1] + (look[2] - q[1]) * k, 0.04, c.t, [...LOW, 'cottage'])) ok = false; } if (!ok) break; }
    }
    if (ok) { const everyone = A.rows.flatMap((r) => r.actors.map((p) => ({ x: p.x, z: p.z }))); for (const q of [f0, f1, [(f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2]]) if (everyone.some((p) => Math.hypot(p.x - q[0], p.z - q[1]) < 1.6)) { ok = false; break; } } // never put the lens inside someone's face
    if (!ok) continue;
    let score = 0; let wsum = 0;
    for (const s of subjects) { const cx = (f0[0] + f1[0]) / 2 - s.x; const cz = (f0[1] + f1[1]) / 2 - s.z; const L = Math.hypot(cx, cz) || 1; const dot = (s.fx * cx + s.fz * cz) / L; const w = Math.min(s.px, 200); let v = val(dot);
      const cxm = (f0[0] + f1[0]) / 2; const czm = (f0[1] + f1[1]) / 2; const side = (x) => (x > 6.85 ? 1 : x < 6.75 ? -1 : 0);
      if (side(s.x) * side(cxm) < 0 && !(s.z > -0.1 && s.z < 0.9 && Math.abs(czm - s.z) < 1.5)) v -= 0.6; // seen across the fence rails
      score += w * v; wsum += w; }
    score = score / wsum - 0.12 * Math.abs(deg) / 180;
    cands.push([deg, score]); if (!best || score > best[1]) best = [deg, score];
  }
  const cur = cands.find((x) => x[0] === 0);
  if (best && (!cur || best[1] > cur[1] + 0.08)) { out[c.title] = { rot: best[0], score: +best[1].toFixed(2), was: cur ? +cur[1].toFixed(2) : null }; changed++; }
}
const prevF = process.env.PREV; const prev = prevF && fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF)) : {};
for (const [k, v] of Object.entries(prev)) { const sum = ((out[k]?.rot || 0) + v.rot + 540) % 360 - 180; out[k] = { ...(out[k] || {}), rot: sum }; if (!sum) delete out[k]; }
fs.writeFileSync(outF, JSON.stringify(out, null, 1)); console.log(`${changed} camera(s) rotated`); for (const [k, v] of Object.entries(out)) console.log(`  ${k}: rot ${v.rot}  score ${v.was} -> ${v.score}`);
