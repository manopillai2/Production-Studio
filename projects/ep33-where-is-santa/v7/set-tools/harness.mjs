// Santa9Set test harness: loads ep 42 preview from the vite DEV server (5173), installs Santa9Set on the stage (unless BASE=1)
// and renders stills. usage: node harness.mjs <outDir> <specs.json|t1,t2,...> [W=960] [H=540]
// spec = {name, t, eye:[x,y,z], look:[x,y,z], fov} (eye optional: shot camera). env BASE=1 = old set only; INSTALL=path to module.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { CHROME, GL_ARGS } from '../../../../tools/browser-path.mjs';
const [out, sp, W = '960', H = '540'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const specs = sp.endsWith('.json') ? JSON.parse(fs.readFileSync(sp, 'utf8')) : sp.split(',').map((t) => ({ name: `t${t}`, t: Number(t) }));
const BASE = process.env.BASE === '1'; const PAGE = process.env.PAGE || 'http://localhost:5173';
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `s9-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', ...GL_ARGS, '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const pending = new Map(); const errs = [];
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 900)); return r.result.value; };
try {
  let target; for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails?.exception?.description || '').slice(0, 500)); if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errs.push('console.' + m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${PAGE}/#/project/42/export` });
  for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await js(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (i % 20 === 0) console.log('waiting', i, errs.slice(-2).join('//').slice(0, 300), await js('document.body.innerText.slice(0,200)')); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  const inst = BASE ? 'null' : `(async()=>{ const sc = await (await fetch('/api/episodes/42/scene')).json(); window.__assets = Object.fromEntries(sc.assets.map((a) => [a.name, a])); const T = await import('/@id/three'); const m = await import('/src/engine/${process.env.MODULE || 'Santa9Set.js'}'); const e = window.__sceneEngine; const st = e.glow; const t0 = performance.now(); window.__api = await m.installSet(st, T, window.__assets); window.__installMs = performance.now() - t0;
    const g0 = st.camera.bind(st); st.camera = (cam, shot, u, D) => { const r = g0(cam, shot, u, D); const o = window.__cam; if (o) { cam.position.set(...o.eye); cam.fov = o.fov || 40; cam.updateProjectionMatrix(); cam.lookAt(...o.look); cam.updateMatrixWorld(true); st.camPos = cam.position.clone(); st.lookAt = new T.Vector3(...o.look); } return r; };
    const u0 = st.pose.bind(st); st.pose = (t, camera, solo, building) => { u0(t, camera, solo, building); if (!building) window.__api.update(t, camera); }; return Object.keys(window.__api); })()`;
  console.log('install:', JSON.stringify(await js(inst)), 'ms', await js('window.__installMs'));
  await js(`window.__sceneEngine.setSize(${W}, ${H}), 1`);
  const timing = [];
  for (const s of specs) {
    const r = await js(`(async () => { const e = window.__sceneEngine; window.__cam = ${s.eye ? JSON.stringify({ eye: s.eye, look: s.look, fov: s.fov }) : 'null'};
      const gl = e.renderer.getContext(); const px = new Uint8Array(4); const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      e.renderAt(${s.t}); fin(); const t0 = performance.now(); for (let k = 0; k < 4; k++) { e.renderAt(${s.t}); fin(); } const ms = (performance.now() - t0) / 4; e.renderer.info.autoReset = false; e.renderer.info.reset(); e.renderAt(${s.t}); const cl = e.renderer.info.render.calls, tr = e.renderer.info.render.triangles; e.renderer.info.autoReset = true;
      return { ms, calls: cl, tris: tr, url: e.renderer.domElement.toDataURL('image/png') }; })()`);
    fs.writeFileSync(path.join(out, `${s.name}.png`), Buffer.from(r.url.split(',')[1], 'base64'));
    timing.push({ name: s.name, ms: +r.ms.toFixed(1), calls: r.calls, tris: r.tris }); console.log(s.name, r.ms.toFixed(1), 'ms', r.calls, 'calls', r.tris, 'tris');
  }
  if (process.env.EVAL) console.log('EVAL:', JSON.stringify(await js(process.env.EVAL)));
  fs.writeFileSync(path.join(out, 'timing.json'), JSON.stringify(timing, null, 1));
  if (errs.length) console.log('ERRORS:', [...new Set(errs)].slice(0, 8).join('\n'));
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
