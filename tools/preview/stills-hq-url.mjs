// 4K stills of one episode at chosen song times, with the high-quality tier OFF and ON, plus the time each frame took.
// Not a video export: it renders single frames in the preview page (no approval gate applies to stills).
// usage: node tools/preview/stills-hq.mjs <episodeId> <outDir> <t1,t2,...> [width=3840] [height=2160]
// writes <outDir>/t<sec>-off.png and t<sec>-on.png and timing.json. Needs the studio server on port 5175. GPU by default (GPU=0 for software).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { CHROME, GL_ARGS } from '../browser-path.mjs';

const [ep, out, tl, W = '3840', H = '2160'] = process.argv.slice(2);
if (!ep || !out || !tl) throw new Error('usage: stills-hq.mjs <episodeId> <outDir> <t1,t2,...> [width] [height]');
const times = tl.split(',').map(Number); fs.mkdirSync(out, { recursive: true });
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-stills-${port}`);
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
  await send('Page.navigate', { url: `${process.env.STUDIO_URL || 'http://localhost:5175'}/#/project/${ep}/export` });
  for (let i = 0; i < 60; i++) { await sleep(500); if (await js(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await js(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 400; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  const info = await js(`(()=>{ const e = window.__sceneEngine; e.setSize(${W}, ${H}); const gl = e.renderer.getContext(); return { hq: !!e.look?.hq, samples: gl.getParameter(gl.MAX_SAMPLES), renderer: (gl.getExtension('WEBGL_debug_renderer_info') ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : 'n/a') }; })()`);
  console.log('page:', JSON.stringify(info));
  const timing = [];
  for (const mode of (process.env.MODES || 'off,on').split(',')) {
    for (const t of times) {
      // set the tier, warm the frame once (shader compile, shadow map), then time three frames and keep the pixels of the last one
      const r = await js(`(async () => { const e = window.__sceneEngine; const L = e.look || {}; ${mode === 'on' ? 'L.hq = L.hq || true' : 'delete L.hq'}; e.look = L; e._applyHq();
        const gl = e.renderer.getContext(); const px = new Uint8Array(4); const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        e.renderAt(${t}); fin(); const t0 = performance.now(); for (let k = 0; k < 3; k++) { e.renderAt(${t}); fin(); } const ms = (performance.now() - t0) / 3;
        e.renderAt(${t}); return { ms, url: e.renderer.domElement.toDataURL('image/png') }; })()`);
      fs.writeFileSync(path.join(out, `t${t}-${mode}.png`), Buffer.from(r.url.split(',')[1], 'base64'));
      timing.push({ mode, t, ms: Math.round(r.ms) }); console.log(`${mode} t=${t}: ${Math.round(r.ms)} ms/frame`);
    }
  }
  fs.writeFileSync(path.join(out, 'timing.json'), JSON.stringify({ size: `${W}x${H}`, info, timing }, null, 1));
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(2000); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
