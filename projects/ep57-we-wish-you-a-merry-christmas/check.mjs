// Ep 57 measured gates on the live stage (run after the lead has built): walk speed, turning, sliding/jumps, body gaps, hands inside heads, hand speed, lip-sync.
// usage: STUDIO_URL=http://localhost:5196 node projects/ep57-we-wish-you-a-merry-christmas/check.mjs [step seconds]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5197'; const step = Number(process.argv[2] || 0.1);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'xmaschk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
await send('Page.enable'); await send('Page.navigate', { url: `${B}/#/project/57/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
const report = await ev(`(() => {
  const E = window.__sceneEngine; const S = E.glow; const V = S.actors.pip.holder.position.constructor; const cam = { position: new V(0, 3, -10) };
  const names = Object.keys(S.actors); const step = ${step}; const worst = {}; const seen = {};
  const note = (kind, who, t, v, limit, lower) => { if (lower ? v >= limit : v <= limit) return; const k = kind + ' ' + who; const w = worst[k]; seen[k] = (seen[k] || 0) + 1; if (!w || (lower ? v < w.v : v > w.v)) worst[k] = { v, t }; };
  // hand vertices against the body outline measured at rest (as ep 56 v6/check-hands.mjs)
  const parts = {}; let k = 0;
  for (const n of names) { parts[n] = []; S.actors[n].obj.traverse((o) => { if (!o.isSkinnedMesh) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const idx = [];
    for (let i = 0; i < si.count; i += 9) { let m = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, m)) m = j; if (/Hand/.test(o.skeleton.bones[si.getComponent(i, m)].name)) idx.push(i); }
    if (idx.length) parts[n].push([o, idx]); }); }
  let prev = null;
  for (let t = 0; t <= 184.8; t += step) {
    S.pose(t, cam); S.group.updateMatrixWorld(true);
    const now = {};
    for (const n of names) { const A = S.actors[n]; now[n] = { p: A.holder.position.clone(), q: A.holder.quaternion.clone(), head: A.headPoint(), hips: A.pos('Hips'), l: A.pos('LeftHand').sub(A.holder.position), r: A.pos('RightHand').sub(A.holder.position), lf: A.pos('LeftFoot'), rf: A.pos('RightFoot'), rh: A.headHalf, belly: A.belly }; }
    for (const n of names) {
      const a = now[n]; if (!S.actors[n].holder.visible) continue;
      for (const [side, h] of [['left', a.l], ['right', a.r]]) { const w = h.clone().add(a.p); const d = w.distanceTo(a.head); note('hand inside own head', n + ' ' + side, t, d, a.rh * 0.9, true); }
      if (prev) {
        const b = prev[n]; const d = Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z);
        const jumping = d > 1.5 || [34, 42.4, 59.26, 67.98, 142.575].some((c) => t >= c && t - step < c); // hidden re-marks at cuts
        if (!jumping) { if (d / step > 0.2) { const f = new V(0, 0, 1).applyQuaternion(a.q); const off = Math.acos(Math.max(-1, Math.min(1, (f.x * (a.p.x - b.p.x) + f.z * (a.p.z - b.p.z)) / (d * Math.hypot(f.x, f.z))))) * 57.3; note('walks sideways/backwards deg', n, t, off, 75); } note('walk m/s', n, t, d / step, ['pip', 'ama', 'teo', 'nico'].includes(n) ? 0.62 : 0.72); note('turn deg/s', n, t, a.q.angleTo(b.q) * 57.3 / step, 100); note('hand m/s', n, t, Math.max(a.l.distanceTo(b.l), a.r.distanceTo(b.r)) / step, 1.6); note('hips m/s vertical', n, t, Math.abs(a.hips.y - b.hips.y) / step, 0.7); }
        else if (Math.abs(t - 67.98) > 0.5 && Math.abs(t - 142.575) > 0.5) note('jump m', n, t, d, 1.5);
      }
    }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = now[names[i]], b = now[names[j]]; const hug = false;
      const heads = a.head.distanceTo(b.head) - (a.rh + b.rh) * 0.92; if (!hug) note('heads overlap m', names[i] + '+' + names[j], t, heads, -0.02, true);
      const body = Math.hypot(a.hips.x - b.hips.x, a.hips.z - b.hips.z) - a.belly - b.belly; if (!hug) note('bodies gap m', names[i] + '+' + names[j], t, body, 0.02, true);
    }
    if (k++ % 2 === 0) for (const n of names) { const A = S.actors[n]; if (!A.holder.visible || (n === 'santa' && t < 135)) continue; const hips = A.pos('Hips'); const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1); const p = new V(); let w = 0;
      for (const [o, idx] of parts[n]) for (const i of idx) { o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); const d = p.clone().sub(hips); const lx = d.dot(X), lz = d.dot(Z), y = d.y + A.body.hipY; if (y < 0 || y > A.body.top) continue;
        const q = A.body.band[Math.max(0, Math.min(23, Math.floor(y / A.body.top * 24)))]; if (!q.x) continue; const rz = lz >= 0 ? q.f : q.b; const r = Math.hypot(lx / q.x, lz / rz); if (r < 1) w = Math.max(w, (1 - r) * Math.min(q.x, rz)); }
      note('hands in clothes m', n, t, w, 0.025); }
    prev = now;
  }
  return Object.entries(worst).map(([k, w]) => k + ': worst ' + w.v.toFixed(2) + ' at ' + w.t.toFixed(1) + 's (' + seen[k] + ' samples)').sort().join('\\n') || 'nothing over limits';
})()`);
console.log(report);
// camera: per shot (at 15, 50 and 85 %) every head that is in the picture must have a clear line to the lens (set pieces and other heads)
console.log(await ev(`(async () => {
  const E = window.__sceneEngine; const S = E.glow; const T = window.__THREE; if (!T) return 'window.__THREE missing';
  const ray = new T.Raycaster(); const out = []; const names = Object.keys(S.actors);
  const mine = (o) => { for (let p = o; p; p = p.parent) if (names.some((n) => S.actors[n].holder === p)) return true; return false; };
  for (const [k, s] of E.times.entries()) {
    const bad = {};
    for (const f of [0.15, 0.5, 0.85]) {
      const t = s.start + (s.end - s.start) * f; E.renderAt(t); S.group.updateMatrixWorld(true); E.camera.updateMatrixWorld(true);
      const solids = []; S.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.visible && !o.material?.transparent && !mine(o)) solids.push(o); });
      const from = E.camera.position.clone();
      const heads = names.map((n) => ({ n, p: S.actors[n].headPoint(), r: S.actors[n].headHalf }));
      for (const h of heads) {
        const q = h.p.clone().project(E.camera); if (Math.abs(q.x) > 0.92 || Math.abs(q.y) > 0.92 || q.z > 1) continue;
        const d = from.distanceTo(h.p); if (d > 22) continue; const dir = h.p.clone().sub(from).normalize();
        ray.set(from, dir); ray.far = d - h.r; const hit = ray.intersectObjects(solids, false);
        if (hit.length) (bad[h.n + ' behind set'] ||= []).push(f);
        for (const o of heads) { if (o === h) continue; const od = o.p.clone().sub(from); const along = od.dot(dir); if (along <= 0 || along >= d - 0.05) continue; if (od.addScaledVector(dir, -along).length() < o.r * 0.75) (bad[h.n + ' behind ' + o.n] ||= []).push(f); }
      }
    }
    const list = Object.entries(bad).filter(([, v]) => v.length > 1).map(([n, v]) => n + ' x' + v.length);
    if (list.length) out.push((k + 1) + ' @' + s.start.toFixed(1) + ' ' + s.shot.title.slice(0, 40) + ': ' + list.join(', '));
  }
  return out.length + ' shots with a hidden head\\n' + out.join('\\n');
})()`));
proc.kill(); process.exit(0);
