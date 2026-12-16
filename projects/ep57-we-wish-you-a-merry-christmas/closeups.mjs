// Ep 57 face and hand close-ups and lip measurement on the live stage (run after the lead has built): walk speed, turning, sliding/jumps, body gaps, hands inside heads, hand speed, lip-sync.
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

const out = process.argv[3] || '.';
const r = await ev(`(() => {
  const E = window.__sceneEngine; const S = E.glow; const names = Object.keys(S.actors); const V = S.actors.pip.holder.position.constructor;
  E.setSize(640, 640); const own = S.camera; const shots = {};
  const close = (n, t, what) => { E.renderAt(t); const A = S.actors[n]; const look = what === 'face' ? A.headPoint() : A.pos('Spine1'); const fwd = A.dir(0, 0, 1);
    const d = what === 'face' ? A.height * 1.15 : A.height * 1.5; S.camera = (cam) => { cam.position.copy(look).addScaledVector(fwd, d); cam.fov = 40; cam.near = 0.05; cam.updateProjectionMatrix(); cam.lookAt(look); return { look, d }; };
    E.renderAt(t); const u = E.renderer.domElement.toDataURL('image/jpeg', 0.9); S.camera = own; return u; };
  const times = { pip: 27.6, teo: 29.7, ama: 56.2, granny: 17.6, ono: 135.2, bea: 137.4, nico: 143.4, santa: 146.0 };
  for (const n of names) { shots[n + '-face'] = close(n, times[n] ?? 143.4, 'face'); shots[n + '-hands'] = close(n, times[n] ?? 143.4, 'hands'); }
  // lip-sync: mouth opening of each person against the vocal loudness while a line is heard
  const open = (A) => { let m = 0; A.obj.traverse((o) => { const d = o.morphTargetDictionary; if (!d || d.jawOpen === undefined) return; let v = 0; for (const k in d) if (k === 'jawOpen' || k.startsWith('viseme')) v += o.morphTargetInfluences[d[k]]; m = Math.max(m, v); }); return m; };
  const data = {}; for (const n of names) data[n] = [];
  const step = 1 / 15;
  for (let t = 17; t < 173; t += step) { S.pose(t, { position: new V(0, 3, -10) }); for (const n of names) data[n].push(open(S.actors[n])); }
  return { shots, data, step };
})()`);
for (const [k, u] of Object.entries(r.shots)) fs.writeFileSync(path.join(out, 'cl-' + k + '.jpg'), Buffer.from(u.split(',')[1], 'base64'));
const D = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/xmas57-data.json', import.meta.url)));
for (const [n, a] of Object.entries(r.data)) {
  const corr = [];
  for (const l of D.lines) { const x = [], y = []; for (let i = 0; i < a.length; i++) { const t = 17 + i * r.step; if (t < l.start || t > l.end) continue; x.push(a[i]); y.push(D.env60[Math.floor(t * 60)] || 0); }
    const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length; if (mx < 0.05) continue; let c = 0, sx = 0, sy = 0; for (let i = 0; i < x.length; i++) { c += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } if (sx && sy) corr.push(c / Math.sqrt(sx * sy)); }
  const quiet = a.filter((v, i) => { const t = 17 + i * r.step; return !D.lines.some((l) => t > l.start - 0.3 && t < l.end + 0.3); });
  corr.sort((p, q) => p - q);
  console.log(n, 'lines sung', corr.length, 'median corr', corr.length ? corr[corr.length >> 1].toFixed(2) : '-', 'open share in silence', (quiet.filter((v) => v > 0.35).length / quiet.length).toFixed(2));
}
proc.kill(); process.exit(0);
