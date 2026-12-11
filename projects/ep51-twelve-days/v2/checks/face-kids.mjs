// Quick FACE measurement of the kids (cast2): head forward vs the lens for every H/T/P shot, live from the harness.
// usage: node face-kids.mjs --vite http://localhost:5273 [--out f.json]
import fs from 'node:fs'; import * as X from '../lib2.mjs'; import { buildShots, toPayload, applyFixes } from '../direction2.mjs'; import { openGatePage } from './cdp.mjs';
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }; if (opt('vite')) process.env.VITE_URL = opt('vite');
const shots = buildShots(); const pl = shots.map((s, k) => toPayload(s, k)); applyFixes(pl); shots.forEach((s, i) => { s.toy = pl[i].camera.toy; });
const pg = await openGatePage({ mods: 'stage2', w: 640, h: 360 }); const res = [];
for (const [i, s] of shots.entries()) { const k = s.meta.kind; if (!['H', 'T', 'P', 'HT'].includes(k) || !s.toy.from) continue;
  const worst = {}; const bad = {}; let n = 0;
  for (let t = s.t0 + 0.1; t < s.t1 - 0.05; t += 0.25) { const c = X.camAt(s.toy, s.t0, s.t1, Math.min(t, s.t1 - 0.001)); const live = await pg.ev(`window.__g2.members(${t}, ${JSON.stringify({ from: c.from, look: c.look, fov: c.fov })})`);
    for (const m of live) { if (m.mod !== 'cast' || !['juno', 'poppy', 'bo'].includes(m.id) || !m.vis) continue; const q = X.proj(c, m.head); if (!q.ok || Math.abs(q.x) > 1.05 || Math.abs(q.y) > 1.05) continue; const v = X.sub(c.from, m.head); const ang = X.angBetween(m.fwd, v); const b = Math.hypot(...[0]) || 0; const body = X.angBetween([Math.sin(m.yaw), 0, Math.cos(m.yaw)], v);
      if (!(m.id in worst) || ang > worst[m.id].ang) worst[m.id] = { ang: Math.round(ang), body: Math.round(body), t: +t.toFixed(2) }; } }
  res.push({ no: i + 1, kind: k, v: s.meta.v, t0: s.t0, t1: s.t1, worst }); console.log(i + 1, k, 'v' + s.meta.v, s.t0.toFixed(1) + '-' + s.t1.toFixed(1), Object.entries(worst).map(([id, w]) => `${id} ${w.ang} (body ${w.body}) @${w.t}`).join(' | ')); }
if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(res)); pg.close(); process.exit(0);
