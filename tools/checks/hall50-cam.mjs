// Episode 50 CAMERA AUDIT: for every shot, who is in frame, who shows their back (face turned away from the lens) and who is seen through the fence.
// (old header) where are the hands? Samples each person's hands in their own frame (forward = the way the body faces) and reports hands that go behind the shoulder line.
// usage: STUDIO_URL=http://localhost:5175 node tools/checks/hall50-hands.mjs 50 [step=0.25]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { CHROME } from '../browser-path.mjs';
const [ep, step = '0.25'] = process.argv.slice(2); const out = os.tmpdir(); const W = 640; const H = 360; const B = process.env.STUDIO_URL || 'http://localhost:5176';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200); 
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'stills-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('EXC', (m.params.exceptionDetails.exception?.description || '').slice(0, 500)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('ERR', m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 400)); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
await ev(`(()=>{ const E = window.__sceneEngine; E.setSize(${W}, ${H}); window.__aud = (t) => { E.renderAt(t); const cam = E.camera; cam.updateMatrixWorld(true); const cp = cam.position; const res = []; for (const [n, A] of Object.entries(E.glow.actors)) { if (!A.holder.visible) continue; const hp = A.headPoint(); const v = hp.clone().project(cam); const top = hp.clone(); top.y += 0.2; const lo = A.holder.position.clone(); const vt = top.project(cam); const vl = lo.project(cam); const inFrame = v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92; const hgt = Math.abs(vt.y - vl.y) / 2 * ${H}; const h = A.holder.rotation.y; const f = [Math.sin(h), Math.cos(h)]; let tx = cp.x - hp.x; let tz = cp.z - hp.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; res.push({ n, inFrame, px: Math.round(hgt), fx: +f[0].toFixed(3), fz: +f[1].toFixed(3), face: +(f[0] * tx + f[1] * tz).toFixed(2), x: +hp.x.toFixed(2), z: +hp.z.toFixed(2), cx: +cp.x.toFixed(2), cz: +cp.z.toFixed(2), dist: +cp.distanceTo(hp).toFixed(1) }); } return res; }; return 1; })()`).then(async () => {
  const shots = await ev(`window.__sceneEngine.times.map((x, i) => [i, x.start, x.end, x.shot.title])`);
  let bad = 0; const DUMP = {};
  for (const [i, a, b, title] of shots) {
    const rows = []; for (const u of [0.1, 0.35, 0.6, 0.85]) { const t = a + (b - a) * u; const r = await ev(`window.__aud(${t})`); rows.push([t, r]); }
    DUMP[title] = { a, b, rows: rows.map(([t, r]) => ({ t, actors: r })) };
    const notes = []; const faceBad = new Set(); const fence = new Set(); let main = 0;
    for (const [t, r] of rows) for (const p of r) { if (!p.inFrame || p.px < 40) continue; main++; if (p.face < -0.1) faceBad.add(p.n + '@' + t.toFixed(0)); const side = (x) => (x > 6.85 ? 1 : x < 6.75 ? -1 : 0); if (side(p.x) * side(p.cx) < 0 && !(p.z > -0.1 && p.z < 0.9 && Math.abs(p.cz - p.z) < 1.5)) fence.add(p.n + '@' + t.toFixed(0)); }
    if (faceBad.size) notes.push('BACK: ' + [...faceBad].join(' ')); if (fence.size) notes.push('THROUGH FENCE: ' + [...fence].join(' '));
    if (notes.length) { bad++; console.log(`shot ${i + 1} "${title}" ${a.toFixed(1)}-${b.toFixed(1)}: ${notes.join(' | ')}`); }
  }
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(DUMP));
  console.log(bad ? `${bad} shot(s) to check` : 'OK: all shots show the faces'); proc.kill(); process.exit(bad ? 1 : 0);
});
