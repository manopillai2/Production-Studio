// Ep 67 v4 deterministic visibility report (no render): which decor the stage hides per shot, and whether the countdown shots are sky-only.
// node projects/ep67-five-little-stars/vis-report.mjs   (STUDIO_URL = the private preview server)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5231'; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-vis-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pending = new Map(); const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${B}/#/project/67/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!!${button}`)) break; }
  await js(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(1500);
  await js(`(()=>{ const E = window.__sceneEngine; E.setSize(640, 360); return 1; })()`);
  const out = await js(`(() => { const E = window.__sceneEngine; const S = E.glow; const A = S.actors; const R = { roof: [], base: [], arms: [], feet: [] };
    const palm = (k, sd) => { const a = A[k]; const h = a.pos(sd + 'Hand'); return [h.x, h.y, h.z]; };
    const frames = []; for (let f = 3380; f <= 3545; f++) frames.push(f); for (let f = 3666; f <= 3735; f += 1) frames.push(f); for (let f = 1740; f <= 1880; f += 2) frames.push(f); for (let f = 3130; f <= 3200; f += 5) frames.push(f);
    for (const f of frames) { E.renderAt(f / 24); const r = S.set.roof, b = S.set.blue; const wp = (o) => { const v = o.getWorldPosition(new o.position.constructor()); return [v.x, v.y, v.z]; };
      R.roof.push([f, r.visible ? 1 : 0, ...wp(r)]); R.base.push([f, b.visible ? 1 : 0, ...wp(b)]);
      const arm = (k) => { const a = A[k]; const sp = a.pos('Spine1'); const fw = a.dir(0, 0, 1); const o = {}; for (const sd of ['Left', 'Right']) { const h = a.pos(sd + 'Hand'), e = a.pos(sd + 'ForeArm'); o[sd] = [+(h.clone().sub(sp).dot(fw)).toFixed(3), +(e.clone().sub(sp).dot(fw)).toFixed(3)]; } return o; };
      if (f >= 3666) R.arms.push([f, arm('teo'), arm('nico')]);
      R.feet.push([f, ['teo','ama','nico'].map((k) => ['Left','Right'].map((sd) => { const q = A[k].pos(sd + 'Foot'); const g = S.ground(q.x, q.z); const kn = A[k].pos(sd + 'Leg'); return [q.y - g, kn.y - S.ground(kn.x, kn.z)]; }))]);
      R.palms = R.palms || []; R.palms.push([f, palm('teo','Left'), palm('teo','Right'), palm('ama','Left'), palm('ama','Right')]); }
    return R; })()`);
  fs.writeFileSync(new URL('v6-trace.json', import.meta.url), JSON.stringify(out));
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let maxJ = 0, jf = 0, hidden = []; for (let i = 1; i < out.roof.length; i++) { const p = out.roof[i - 1], q = out.roof[i]; if (q[0] - p[0] === 1) { const j = d(p.slice(2), q.slice(2)); if (j > maxJ) { maxJ = j; jf = q[0]; } } if (!q[1] && q[0] >= 3380) hidden.push(q[0]); }
  console.log('roof: max one-frame jump', maxJ.toFixed(3), 'm at frame', jf, '| invisible frames', hidden.length);
  let mb = 0; for (let i = 1; i < out.base.length; i++) { const p = out.base[i - 1], q = out.base[i]; if (q[0] - p[0] === 1) mb = Math.max(mb, d(p.slice(2), q.slice(2))); } console.log('base: max one-frame jump', mb.toFixed(3));
  // palm distance to the roof while it is held (3385..3540)
  let worst = 0, wf = 0; out.roof.forEach((r, i) => { if (r[0] < 3385 || r[0] > 3490) return; const P = out.palms[i]; const dm = Math.min(d(r.slice(2), P[1]), d(r.slice(2), P[2]), d(r.slice(2), P[3]), d(r.slice(2), P[4])); if (r[0] >= 3420 && r[0] <= 3485 && dm > worst) { worst = dm; wf = r[0]; } }); console.log('roof to nearest palm while carried (3420-3485): worst', worst.toFixed(3), 'm at', wf);
  const rng = (fa, fb, idx) => { let lo = 9, hi = -9; for (const [f, kids] of out.feet) { if (f < fa || f > fb) continue; for (const k of kids) for (const sd of k) { lo = Math.min(lo, sd[idx]); hi = Math.max(hi, sd[idx]); } } return `${lo.toFixed(3)}..${hi.toFixed(3)}`; };
  console.log('bridge walk (frames 1740-1880) foot height above the deck:', rng(1740, 1880, 0), '| blanket kneel (3380-3545) foot above the blanket:', rng(3380, 3545, 0), 'knee above the blanket:', rng(3380, 3545, 1));
  let behind = 0, bf = []; for (const [f, t, n] of out.arms) for (const k of ['Left', 'Right']) { if (t[k][0] < -0.06 || t[k][1] < -0.12) { behind++; bf.push(f); } } console.log('shot 54 Teo hand/elbow behind the spine line: frames', behind, bf.slice(0, 8).join(','));
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
