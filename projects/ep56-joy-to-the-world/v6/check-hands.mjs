// usage: STUDIO_URL=http://localhost:5196 node projects/ep56-joy-to-the-world/v6/check-hands.mjs  (stage joy6)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const step = Number(process.argv[2] || 0.1);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'joychk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
await send('Page.enable'); await send('Page.navigate', { url: `${B}/#/project/56/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
// v6 hands gate: real hand vertices (skinned mesh) against the body outline measured at rest; the depth is how far a hand is in the clothes
console.log(await ev(`(() => {
  const E = window.__sceneEngine; const S = E.glow; const V = S.actors.mira.holder.position.constructor; const cam = { position: new V(0, 3, -10) };
  const names = Object.keys(S.actors); const parts = {};
  for (const n of names) { parts[n] = []; S.actors[n].obj.traverse((o) => { if (!o.isSkinnedMesh) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const idx = [];
    for (let i = 0; i < si.count; i += 9) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; if (/Hand/.test(o.skeleton.bones[si.getComponent(i, k)].name)) idx.push(i); }
    if (idx.length) parts[n].push([o, idx]); }); }
  const res = {}; let samples = 0; const p = new V();
  for (let t = 0; t <= 289.5; t += 0.2) {
    S.pose(t, cam); S.group.updateMatrixWorld(true); samples++;
    for (const n of names) { const a = S.actors[n]; const hips = a.pos('Hips'); const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1); let worst = 0;
      for (const [o, idx] of parts[n]) for (const i of idx) { o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); const d = p.clone().sub(hips); const lx = d.dot(X), lz = d.dot(Z), y = d.y + a.body.hipY; if (y < 0 || y > a.body.top) continue;
        const q = a.body.band[Math.max(0, Math.min(23, Math.floor(y / a.body.top * 24)))]; if (!q.x) continue; const rz = lz >= 0 ? q.f : q.b; const r = Math.hypot(lx / q.x, lz / rz); if (r < 1) worst = Math.max(worst, (1 - r) * Math.min(q.x, rz)); }
      const e = (res[n] ||= { bad: 0, worst: 0, at: 0 }); if (worst > 0.02) e.bad++; if (worst > e.worst) { e.worst = worst; e.at = t; } }
  }
  return 'hands more than 2 cm inside clothes (share of film): ' + names.map((n) => n + ' ' + (100 * res[n].bad / samples).toFixed(1) + '% worst ' + (100 * res[n].worst).toFixed(1) + 'cm @' + res[n].at.toFixed(1)).join(' | ');
})()`));
proc.kill(); process.exit(0);
