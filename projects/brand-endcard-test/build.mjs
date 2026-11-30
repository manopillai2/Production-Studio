// End card test: three variants. usage: node projects/brand-endcard-test/build.mjs preview <dir> | video [a,b,c]
import { spawn, execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { goodbye } from './audio.mjs';
import { FFMPEG } from '../../server/src/media.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const [what = 'preview', arg] = process.argv.slice(2);
const out = path.join(root, 'assets', 'brand', 'endcard-test');
const NAMES = { a: 'A-magical-meadow', b: 'B-mascot-closeup', c: 'C-storybook-meadow' };
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const url = decodeURIComponent(q.url.split('?')[0]);
  // the stage is the snapshot of the brand stage with the end card code appended
  if (url.endsWith('/brand-endcard-test/stage.js')) { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(fs.readFileSync(path.join(here, 'base.js'), 'utf8') + fs.readFileSync(path.join(here, 'endcard.js'), 'utf8')); }
  const f = path.join(root, url);
  if (!f.startsWith(root) || !MIME[path.extname(f)] || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] }); fs.createReadStream(f).pipe(r);
});
await new Promise((res) => server.listen(0, '127.0.0.1', res));
const port = 9333 + Math.floor(Math.random() * 500);
const prof = path.join(os.tmpdir(), `studio-chrome-${port}`);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const wait = new Map(); const errors = [];
const send = (method, params = {}) => new Promise((res, rej) => { wait.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const render = async (args, type) => Buffer.from((await evaluate(`window.make('card', ${JSON.stringify(args)}, '${type}')`)).split(',')[1], 'base64');
const ffmpeg = (a) => execFileSync(FFMPEG, ['-y', '-loglevel', 'error', ...a]);

try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description); if (d.id && wait.has(d.id)) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.rej(new Error(d.error.message)) : w.res(d.result); } };
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/projects/brand-endcard-test/stage.html` });
  for (let i = 0; i < 160; i++) { await sleep(250); if (await evaluate('!!window.report && !!window.ready').catch(() => false)) break; if (errors.length) break; }
  if (errors.length || !(await evaluate('!!window.report'))) throw new Error('stage did not load: ' + errors.join(' | '));

  if (what === 'preview') {
    fs.mkdirSync(arg, { recursive: true });
    const times = [0.45, 1.45, 2.3, 3.3, 4.8]; const files = [];
    for (const v of 'abc') { for (const t of times) { const f = path.join(arg, `${v}-${files.length}.png`); fs.writeFileSync(f, await render({ id: v, t, w: 640, h: 360 }, 'image/png')); files.push(f); } console.log(v, JSON.stringify(await evaluate('window.report()'), (k, q) => (typeof q === 'number' ? Math.round(q * 100) / 100 : q))); }
    ffmpeg([...files.flatMap((f) => ['-i', f]), '-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=15:layout=${files.map((_, i) => `${(i % 5) * 644}_${Math.floor(i / 5) * 364}`).join('|')}:fill=0x333333`, '-frames:v', '1', path.join(arg, 'sheet.png')]);
  } else {
    const FPS = 30; const SECONDS = 5; fs.mkdirSync(path.join(out, 'screenshots'), { recursive: true });
    const wav = path.join(out, 'bunny-meadow-goodbye-signature.wav'); goodbye(wav, SECONDS);
    for (const v of (arg || 'a,b,c').split(',')) {
      const file = path.join(out, `endcard-${NAMES[v]}-4k.mp4`);
      const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let i = 0; i < FPS * SECONDS; i++) {
        const frame = await render({ id: v, t: i / FPS, w: 3840, h: 2160 }, 'image/jpeg');
        if (!ff.stdin.write(frame)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % 30 === 29) console.log(`${v} ${i + 1}/${FPS * SECONDS}`);
      }
      ff.stdin.end(); await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
      for (const [n, t] of [['1-enter', 0.8], ['2-wave', 2.13], ['3-message', 3.6]]) ffmpeg(['-ss', String(t), '-i', file, '-frames:v', '1', path.join(out, 'screenshots', `${v.toUpperCase()}-${n}.png`)]);
      const probe = spawnSync(FFMPEG, ['-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
      console.log(path.basename(file), probe.match(/Duration: [\d:.]+/)?.[0], probe.match(/(\d{4}x\d{4})/)?.[1], probe.match(/[\d.]+ fps/)?.[0], /Audio: aac/.test(probe) ? 'aac' : 'NO AUDIO', (probe.match(/(mean|max)_volume: [-\d.]+ dB/g) || []).join(' '), 'frames', [...probe.matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1], 'pawGap', (await evaluate('window.report().clearance')).toFixed(2));
    }
    const V = Object.values(NAMES).map((n) => path.join(out, `endcard-${n}-4k.mp4`));
    if (V.every((f) => fs.existsSync(f))) {
      const stack = '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[2:v]scale=960:540[c];[a][b][c]hstack=inputs=3';
      ffmpeg([...V.flatMap((f) => ['-i', f]), '-filter_complex', `${stack}[v]`, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', path.join(out, 'comparison.mp4')]);
      ffmpeg(['-ss', '3.6', '-i', path.join(out, 'comparison.mp4'), '-frames:v', '1', path.join(out, 'comparison.png')]);
      console.log('comparison written');
    }
  }
  if (errors.length) console.log('PAGE ERRORS:', errors.join(' | '));
} catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} chrome.kill(); server.close(); await sleep(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(process.exitCode || 0); }
