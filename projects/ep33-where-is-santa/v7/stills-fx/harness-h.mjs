// usage: node h.mjs <outDir> <scenario.json>   scenario: {install:true, hq:true, W,H, items:[{name,t,cam?:{from,at,fov},eval?:string}]}
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { CHROME, GL_ARGS } from 'file:///C:/Users/manop/Desktop/Projects/Bunny Meadow/tools/browser-path.mjs';
const [out, scen] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(scen, 'utf8')); fs.mkdirSync(out, { recursive: true });
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `h-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', ...GL_ARGS, '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const pending = new Map(); const errs = [];
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || 'page error').slice(0, 900)); return r.result.value; };
try {
  let target; for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails?.exception?.description?.slice(0, 300)); if (m.method === 'Runtime.consoleAPICalled' && ['error'].includes(m.params.type)) errs.push(m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 300)); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://localhost:5190/#/project/${S.ep || 42}/export` });
  for (let i = 0; i < 60; i++) { await sleep(500); if (await js(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await js(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  const W = S.W || 960, H = S.H || 540;
  console.log(await js(`(async()=>{ const e = window.__sceneEngine; e.setSize(${W},${H}); ${S.hq !== false ? 'const L = e.look||{}; L.hq = L.hq||true; e.look=L; e._applyHq();' : ''}
    window.__ov = null; const g = e.glow; if(!g) return 'no glow';
    ${S.install ? `const M = await import('/src/engine/Santa9Fx.js'); window.__M = M; window.__fx = await M.installFx(g, window.__THREE); const po = g.pose.bind(g); g.pose = function(t, cam, solo, b){ po(t, cam, solo, b); if(!b) window.__fx.update(t, cam); }; const co = g.camera.bind(g); g.camera = function(cam, shot, u, D){ const r = co(cam, shot, u, D); const o = window.__ov; if (o) { cam.fov = o.fov||36; cam.updateProjectionMatrix(); cam.position.set(...o.from); cam.lookAt(...o.at); cam.updateMatrixWorld(true); this.lookAt = cam.position.clone(); return { look: new cam.position.constructor(...o.at), d: 3 }; } return r; };` : ''}
    return 'ok'; })()`));
  const timing = [];
  for (const it of S.items) {
    if (it.eval) { console.log(it.name || '', JSON.stringify(await js(`(async()=>{ ${it.eval} })()`)).slice(0, 3000)); }
    if (it.t == null) continue;
    const r = await js(`(async () => { const e = window.__sceneEngine; window.__ov = ${JSON.stringify(it.cam || null)}; ${it.pre || ''}
      const gl = e.renderer.getContext(); const px = new Uint8Array(4); const fin = () => gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
      e.renderAt(${it.t}); fin(); const t0 = performance.now(); for (let k=0;k<3;k++){ e.renderAt(${it.t}); fin(); } const ms=(performance.now()-t0)/3; e.renderAt(${it.t});
      return { ms, url: e.renderer.domElement.toDataURL('image/png') }; })()`);
    fs.writeFileSync(path.join(out, `${it.name}.png`), Buffer.from(r.url.split(',')[1], 'base64')); timing.push([it.name, +r.ms.toFixed(1)]);
  }
  console.log('timing', JSON.stringify(timing)); if (errs.length) console.log('ERRORS', [...new Set(errs)].join('\n'));
} catch (e) { console.error('FAILED', e.message); if (errs.length) console.log([...new Set(errs)].join('\n')); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} proc.kill(); await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
