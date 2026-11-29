// Automatic checks of the studio standards that can be measured. It does not judge emotion, sound or engagement.
// usage: GPU=1 node quality.mjs <episodeId> <outDir>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [ep = '15', out = 'shots', fr = '0.5'] = process.argv.slice(2);
const fracs = fr.split(',').map(Number);
fs.mkdirSync(out, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333 + Math.floor(Math.random() * 500);
const prof = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), `chrome-prof-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200',
  ...(process.env.GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  const errs=[]; globalThis.__errs=errs; ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method==='Runtime.exceptionThrown') errs.push(m.params.exceptionDetails?.exception?.description?.slice(0,400)); if (m.method==='Runtime.consoleAPICalled' && ['error','warn'].includes(m.params.type)) errs.push(m.params.args.map(a=>a.value||a.description).join(' ').slice(0,400)); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://localhost:5175/#/project/${ep}/export` });
  for (let i = 0; i < 60; i++) { await sleep(500); if (await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await evalJs(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 400; i++) { await sleep(500); if (await evalJs(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  const times = await evalJs(`window.__sceneEngine.times.map(x=>({start:x.start,end:x.end,title:x.shot.title}))`);
  const warnings = await evalJs(`[...document.querySelectorAll('.scene-player ul.warn li')].map(x=>x.textContent)`);
  fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify({ times, warnings }, null, 1));
  // Measurable studio rules: clean cuts, shot length, a character early, repeated framing, heads cut by the frame edge.
  const r = await evalJs(`(()=>{ const E = window.__sceneEngine; const out = []; const V = E.camera.position.constructor; let firstSeen = null; let prev = null;
    E.times.forEach((T, k) => { const D = T.end - T.start; const issues = []; const cut = {}; let mid = null; let shot = null;
      for (const f of [0.02, 0.08, 0.5, 0.92]) { const t = T.start + D * f; E.renderAt(t); const g = E.groups[k]; shot = g.shot; const cam = E.camera; cam.updateMatrixWorld(true);
        if (f === 0.5) mid = { p: cam.position.clone(), d: new V(0, 0, -1).applyQuaternion(cam.quaternion), fov: cam.fov };
        g.actors.forEach((a) => { if (!a.body?.head) return; const h = a.body.head.getWorldPosition(new V()).project(cam); const x = Math.abs(h.x), y = Math.abs(h.y);
          if (x < 0.9 && y < 0.9 && firstSeen == null) firstSeen = t;
          if (f > 0.05 && ((x > 0.9 && x < 1.2 && y < 1.1) || (y > 0.9 && y < 1.2 && x < 1.1))) cut[a.name] = (cut[a.name] || 0) + 1; }); }
      const tr = shot.camera?.transition; if (tr && tr !== 'cut') issues.push('transition ' + tr);
      if (D < 1.2) issues.push('very short ' + D.toFixed(2) + ' s');
      for (const n in cut) issues.push(n + ' head at the frame edge (' + cut[n] + '/3 samples)');
      if (prev && prev.p.distanceTo(mid.p) < 0.35 && prev.d.angleTo(mid.d) < 0.07 && Math.abs(prev.fov - mid.fov) < 3) issues.push('same framing as the shot before');
      prev = mid; if (issues.length) out.push({ shot: k + 1, title: shot.title, issues }); });
    return { shots: E.times.length, firstCharacterAt: firstSeen, out }; })()`);
  console.log('shots', r.shots, '| first character on screen at', r.firstCharacterAt?.toFixed(2), 's', r.firstCharacterAt <= 3 ? '(ok)' : '(LATE)');
  for (const x of r.out) console.log('#' + x.shot + ' ' + x.title + ': ' + x.issues.join('; '));
  console.log(r.out.length + ' shot(s) to look at');
  fs.writeFileSync(path.join(out, 'quality.json'), JSON.stringify(r, null, 1));
  if (globalThis.__errs.length) console.log('ERRORS:\n' + [...new Set(globalThis.__errs)].join('\n'));
} catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} proc.kill(); await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
