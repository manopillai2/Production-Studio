// Low-resolution Motion Lab clips (1280x720, 24 fps): front, side and three-quarter views. No studio server, no episode.
//   node tools/motion/lab-render.mjs [scene-or-group ...] [--still t] [--out dir] [--join name.mp4]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { CHROME, GL_ARGS } from '../browser-path.mjs';
import { ROOT } from './node-stage.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; return args.splice(i, 2)[1]; };
const still = opt('--still', null); const outDir = path.resolve(ROOT, opt('--out', 'review/motion-lab')); const join = opt('--join', null);
fs.mkdirSync(outDir, { recursive: true });
const { createServer } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/vite/dist/node/index.js')).href);
const serve = (dir, type) => (req, res, next) => { const f = path.join(dir, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return next(); if (type(f)) res.setHeader('Content-Type', type(f)); fs.createReadStream(f).pipe(res); };
const vite = await createServer({ configFile: false, root: path.join(ROOT, 'client'), logLevel: 'error', server: { port: 0, hmr: false, watch: null }, plugins: [{ name: 'lab-media', configureServer(s) {
  s.middlewares.use('/media', serve(path.join(ROOT, 'storage/media'), (f) => (f.endsWith('.glb') ? 'model/gltf-binary' : null)));
  s.middlewares.use('/motionlib', serve(path.join(ROOT, 'tools/motion/library'), (f) => (f.endsWith('.json') ? 'application/json' : null))); } }] });
await vite.listen();
const port = vite.httpServer.address().port; // a free port: clips render side by side
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mlab-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1280,800', ...GL_ARGS, `http://localhost:${port}/motion-lab.html`], { stdio: 'ignore' });
let tab; for (let i = 0; i < 100 && !tab; i++) { await sleep(300); try { const dport = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tab = (await (await fetch(`http://127.0.0.1:${dport}/json`)).json()).find((x) => x.type === 'page'); } catch { /* starting */ } }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map(); const errors = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 300)); if (pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 500)); return r.result.value; };
const made = []; let failed = 0;
try {
  await send('Runtime.enable');
  for (let i = 0; i < 200 && !(await ev('!!window.LAB')); i++) await sleep(300);
  const all = await ev('window.LAB.list()');
  const want = all.filter((s) => !args.length || args.includes(s.id) || args.includes(s.group));
  for (const s of want) {
    const t0 = Date.now();
    try {
      await ev(`window.LAB.init(${JSON.stringify(s.id)}, ${s.group === 'Walking'})`);
      const jpg = async (t) => Buffer.from((await ev(`window.LAB.frame(${t})`)).split(',')[1], 'base64');
      if (still != null) { const f = path.join(outDir, `${s.id}-${still}.jpg`); fs.writeFileSync(f, await jpg(+still)); console.log(f); continue; }
      const file = path.join(outDir, `${s.id}.mp4`);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = 0; f < Math.round(s.duration * 24); f++) if (!ff.stdin.write(await jpg(f / 24))) await new Promise((r) => ff.stdin.once('drain', r));
      ff.stdin.end(); await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error(`ffmpeg ${c}`)) : r()))); made.push(file);
      console.log(`${s.id}: ${s.duration} s clip in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } catch (e) { failed++; console.log(`FAIL ${s.id}: ${e.message}`); }
  }
  if (errors.length) console.log('page errors:', [...new Set(errors)].slice(0, 5));
  if (join && made.length) { const list = path.join(profile, 'list.txt'); fs.writeFileSync(list, made.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(outDir, join)]); console.log(path.join(outDir, join)); }
} finally { chrome.kill(); await vite.close(); }
process.exit(failed ? 1 : 0);
