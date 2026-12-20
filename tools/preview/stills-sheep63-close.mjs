// ep 63 v4 sheep check: renders a close side / 3q camera on one animal (Hips bone that has a LidL sibling = Sheep63Animal) at a list of song times.
// usage: STUDIO_URL=http://localhost:5173 node tools/preview/stills-sheep63-close.mjs <outDir> <t1,t2,...> [who=0] [view=side|3q|front] [W=640] [H=420] [dist=1.5]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { CHROME, GL_ARGS } from '../browser-path.mjs';
const [out, tl, who = '0', view = 'side', W = '640', H = '420', dist = '1.5'] = process.argv.slice(2);
const times = tl.split(',').map(Number); fs.mkdirSync(out, { recursive: true });
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-sc-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', ...GL_ARGS, '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
try {
  let target; for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${process.env.STUDIO_URL || 'http://localhost:5173'}/#/project/63/export` });
  for (let i = 0; i < 60; i++) { await sleep(500); if (await js(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await js(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 400; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  await js(`window.__sceneEngine.setSize(${W}, ${H}), 1`);
  for (const t of times) {
    const r = await js(`(async () => { const e = window.__sceneEngine; e.renderAt(${t}); const THREE_V = e.camera.position.constructor; const hips = []; e.scene.traverse((o) => { if (o.isBone && o.name === 'Hips' && o.parent && o.parent.children.some?.((c) => c.name === 'Hips')) hips.push(o); });
      const cand = []; e.scene.traverse((o) => { if (o.isBone && o.name === 'LidL') cand.push(o.parent.parent && o.parent); });
      const heads = cand.filter(Boolean); const h = heads[${who}]; if (!h) return { err: 'no sheep found', n: heads.length };
      const root = []; let p = h; while (p.parent && p.name !== 'Hips') p = p.parent; /* walk up to the Hips */ let hb = null; h.traverseAncestors((a) => { if (a.name === 'Hips') hb = a; }); if (!hb) { e.scene.traverse((o) => { if (!hb && o.isBone && o.name === 'Hips' && o.getObjectByName('LidL') && !hb) hb = o; }); }
      const hp = new THREE_V(); hb.getWorldPosition(hp); const hd = new THREE_V(); h.getWorldPosition(hd); const fw = hd.clone().sub(hp); fw.y = 0; fw.normalize(); const side = new THREE_V(-fw.z, 0, fw.x);
      const D = ${dist}; const view = '${view}'; const dir = view === 'side' ? side.clone() : view === 'sideR' ? side.clone().multiplyScalar(-1) : view === 'front' ? fw.clone() : side.clone().multiplyScalar(0.7).add(fw.clone().multiplyScalar(0.7));
      const c = e.camera; const mid = hp.clone(); mid.y = hp.y - 0.05; c.position.copy(mid).addScaledVector(dir, D); c.position.y = mid.y + (+(${process.env.UP || 0.12})); c.fov = 30; c.aspect = ${W} / ${H}; c.lookAt(mid); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      e.renderer.render(e.scene, c); e.renderer.render(e.scene, c); return { url: e.renderer.domElement.toDataURL('image/png'), n: heads.length, hp: hp.toArray() }; })()`);
    if (r.err) { console.log(t, r.err, r.n); continue; }
    fs.writeFileSync(path.join(out, `t${t.toFixed(3)}.png`), Buffer.from(r.url.split(',')[1], 'base64')); if (t === times[0]) console.log('sheep', r.n, r.hp);
  }
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
