// Episode 50 (v4): is any hand INSIDE its own torso or head? (the user's v3 complaint). Own frame; torso = ellipse from shoulder width and belly depth.
// (old header) where are the hands? Samples each person's hands in their own frame (forward = the way the body faces) and reports hands that go behind the shoulder line.
// usage: STUDIO_URL=http://localhost:5175 node tools/checks/hall50-hands.mjs 50 [step=0.25]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { CHROME } from '../browser-path.mjs';
const [ep, step = '0.25'] = process.argv.slice(2); const out = os.tmpdir(); const W = 320; const H = 180; const B = process.env.STUDIO_URL || 'http://localhost:5176';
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
await ev(`(()=>{ const E = window.__sceneEngine; E.setSize(${W}, ${H}); window.__hands = (t) => { E.renderAt(t); const out = {}; for (const [n, A] of Object.entries(E.glow.actors)) { if (!A.holder.visible || !A.pos) continue; const h = A.holder.rotation.y; const f = [Math.sin(h), Math.cos(h)]; const rg = [Math.cos(h), -Math.sin(h)]; const hips = A.pos('Hips'); const neck = A.pos('Neck'); const c = A.pos('Spine1'); const sl = A.pos('LeftArm'); const sr = A.pos('RightArm'); const hw = Math.hypot(sl.x - sr.x, sl.z - sr.z) / 2 + 0.01; const hd = Math.max(0.05, (A.belly || 0.06)); const hp = A.headPoint(); const hr = (A.headHalf || 0.1) * 0.9; const r = {}; for (const s of ['Left', 'Right']) { const p = A.pos(s + 'Hand'); const dx = p.x - c.x; const dz = p.z - c.z; const lat = dx * rg[0] + dz * rg[1]; const fw = dx * f[0] + dz * f[1]; const inTorso = p.y > hips.y - 0.02 && p.y < neck.y - 0.02 && (lat / hw) ** 2 + (fw / hd) ** 2 < 0.8; const dh = Math.hypot(p.x - hp.x, p.y - hp.y, p.z - hp.z); r[s] = [inTorso ? 1 : 0, dh < hr ? 1 : 0, A.height, +(Math.sqrt((lat / hw) ** 2 + (fw / hd) ** 2)).toFixed(2)]; } out[n] = r; } return out; }; return E.times[E.times.length - 1].start + E.times[E.times.length - 1].length; })()`).then(async (T) => {
  const bad = {};
  for (let t = 0.2; t < T; t += Number(step)) {
    const r = await ev(`window.__hands(${t})`);
    for (const [n, sides] of Object.entries(r)) for (const [s, [tor, head, , ratio]] of Object.entries(sides)) for (const [kind, on] of [['torso', tor], ['head', head]]) {
      if (!on) continue; const k = `${n} ${s} hand inside ${kind}`; const e = bad[k] || (bad[k] = []); const last = e[e.length - 1]; if (last && t - last[1] < 0.6) { last[1] = t; last[2] = Math.min(last[2], ratio); } else e.push([t, t, ratio]);
    }
  }
  let count = 0; for (const [k, w] of Object.entries(bad)) for (const [a, b, q] of w) { count++; console.log(`${k}: ${a.toFixed(2)}-${b.toFixed(2)} s (depth ${q})`); }
  console.log(count ? `FAIL: ${count} window(s) with a hand inside its own body` : 'OK: no hand inside its own body'); proc.kill(); process.exit(count ? 1 : 0);
});
