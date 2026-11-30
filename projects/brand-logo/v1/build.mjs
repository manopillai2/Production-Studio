// Build Bunny Meadow brand assets v1 into assets/brand/v1/.
// usage: node projects/brand-logo/v1/build.mjs [preview|stills|intro|all] [outDirForPreview]
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logo, PALETTE } from './art.mjs';
import { signature } from './audio.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const [what = 'all', previewDir = path.join(os.tmpdir(), 'bm-preview')] = process.argv.slice(2);
const VERSION = process.env.BM_VERSION === 'v2' ? 'v2' : 'v1'; // v2: the intro with pink and yellow lettering; v1 stays as it was
const out = path.join(root, 'assets', 'brand', VERSION);
const G = JSON.parse(fs.readFileSync(path.join(here, 'glyphs.json'), 'utf8'));
const dir = (...p) => { const d = path.join(...p); fs.mkdirSync(d, { recursive: true }); return d; };

const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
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
const render = async (job, args, type) => Buffer.from((await evaluate(`window.make(${JSON.stringify(job)}, ${JSON.stringify(args)}, ${JSON.stringify(type || 'image/png')})`)).split(',')[1], 'base64');
const save = async (file, job, args) => { fs.writeFileSync(file, await render(job, args)); console.log(path.relative(root, file)); };
const vector = async (folder, name, opts, width) => {
  const svg = logo(G, opts); fs.writeFileSync(path.join(folder, `${name}.svg`), svg);
  const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  await save(path.join(folder, `${name}.png`), 'svg2png', { svg, w: width, h: Math.round((width * h) / w) });
};

try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description); if (d.id && wait.has(d.id)) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.rej(new Error(d.error.message)) : w.res(d.result); } };
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/projects/brand-logo/v1/stage.html` });
  for (let i = 0; i < 160; i++) { await sleep(250); if (await evaluate('!!window.ready')) break; if (errors.length) break; }
  if (errors.length || !(await evaluate('!!window.ready'))) throw new Error('stage did not load: ' + errors.join(' | '));

  if (what === 'preview') {
    dir(previewDir);
    await save(path.join(previewDir, '3d.png'), 'logo3d', { w: 900, h: 1000, theme: 'light', bg: 'day' });
    await save(path.join(previewDir, '2d.png'), 'svg2png', { svg: logo(G, { bg: '#FFF8EC' }), w: 900, h: 1044 });
    await save(path.join(previewDir, 'candy.png'), 'svg2png', { svg: logo(G, { theme: 'candy', bg: '#FFF8EC' }), w: 900, h: 1044 });
    for (const t of [0.8, 1.45, 2.2, 2.9, 4.5]) await save(path.join(previewDir, `t${t}.png`), 'intro', { t, w: 640, h: 360 });
    await save(path.join(previewDir, 'banner.png'), 'banner', { w: 1280, h: 720 });
    await save(path.join(previewDir, 'profile.png'), 'profile', { s: 500 });
  }
  if (what === 'stills' || what === 'all') {
    const primary = dir(out, '01-primary'); const simple = dir(out, '02-simple-2d'); const variants = dir(out, '03-variants'); const marks = dir(out, '04-emblem-watermark'); const three = dir(out, '05-3d'); const social = dir(out, '06-youtube');
    await vector(primary, 'bunny-meadow-primary', {}, 3340);                       // 3340 x 3874
    await vector(primary, 'bunny-meadow-horizontal', { kind: 'horizontal' }, 3840);
    { const wide = logo(G, { kind: 'horizontal' }); const W = +wide.match(/viewBox="0 0 ([0-9]+)/)[1]; const H = (W * 9) / 16; const top = -(H - 760) / 2;
      const uhd = wide.replace(/viewBox="[^"]+" width="[0-9]+" height="[0-9]+"/, `viewBox="0 ${top} ${W} ${H}" width="3840" height="2160"`).replace('</title>', `</title><rect x="0" y="${top}" width="${W}" height="${H}" fill="#FFF8EC"/>`);
      await save(path.join(primary, 'bunny-meadow-primary-4k-uhd.png'), 'svg2png', { svg: uhd, w: 3840, h: 2160 }); }
    await vector(simple, 'bunny-meadow-simple-stacked', { mode: 'simple' }, 2000);
    await vector(simple, 'bunny-meadow-simple-horizontal', { mode: 'simple', kind: 'horizontal' }, 2400);
    for (const [name, opts] of [['pink-yellow', { theme: 'candy' }], ['dark-background', { theme: 'dark' }], ['light-preview', { bg: '#FFF8EC' }], ['dark-preview', { theme: 'dark', bg: PALETTE.night }], ['one-colour', { mode: 'mono' }]]) {
      await vector(variants, `${name}-stacked`, opts, 2000);
      await vector(variants, `${name}-horizontal`, { ...opts, kind: 'horizontal' }, 2400);
    }
    await vector(marks, 'pip-emblem', { kind: 'emblem' }, 2048);
    await vector(marks, 'pip-head', { kind: 'head' }, 2048);
    await vector(marks, 'pip-head-one-colour', { kind: 'head', mode: 'mono' }, 1024);
    await vector(marks, 'watermark-150', { kind: 'head' }, 150);
    await vector(marks, 'watermark-600', { kind: 'head' }, 600);
    for (const s of [32, 180, 512]) await save(path.join(marks, `favicon-${s}.png`), 'svg2png', { svg: logo(G, { kind: 'head' }).replace('viewBox="190 0 620 660"', 'viewBox="170 0 660 660"'), w: s, h: s });
    await save(path.join(three, 'pip-3d-emblem-transparent.png'), 'emblem3d', { w: 3000, h: 2480 });
    await save(path.join(three, 'bunny-meadow-3d-transparent.png'), 'logo3d', { w: 3000, h: 3300, theme: 'light' });
    await save(path.join(three, 'bunny-meadow-3d-pink-yellow-transparent.png'), 'logo3d', { w: 3000, h: 3300, theme: 'candy' });
    await save(path.join(three, 'bunny-meadow-3d-sky-4k.png'), 'logo3d', { w: 3840, h: 3840, theme: 'light', bg: 'day' });
    await save(path.join(three, 'bunny-meadow-3d-night-4k.png'), 'logo3d', { w: 3840, h: 3840, theme: 'dark', bg: 'night' });
    await save(path.join(social, 'profile-circle-3d.png'), 'profile', { s: 2048 });
    await save(path.join(social, 'profile-circle-3d-800.png'), 'profile', { s: 800 });
    await save(path.join(social, 'channel-banner-2560x1440.png'), 'banner', { w: 2560, h: 1440 });
    const flat = logo(G, { kind: 'head' }).replace('viewBox="190 0 620 660"', 'viewBox="100 -60 800 800"').replace(/width="\d+" height="\d+"/, 'width="800" height="800"').replace('</title>', `</title><circle cx="500" cy="340" r="400" fill="${PALETTE.sky}"/>`);
    fs.writeFileSync(path.join(social, 'profile-circle-2d.svg'), flat);
    await save(path.join(social, 'profile-circle-2d-800.png'), 'svg2png', { svg: flat, w: 800, h: 800 });
  }
  if (what === 'intro' || what === 'all') {
    const intro = dir(out, '07-intro'); const wav = path.join(intro, 'bunny-meadow-signature.wav'); const FPS = 30; const SECONDS = 5;
    signature(wav, SECONDS);
    const { FFMPEG } = await import('../../../server/src/media.js');
    const file = path.join(intro, 'bunny-meadow-intro-4k.mp4');
    const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < FPS * SECONDS; i++) {
      const frame = await render('intro', { t: i / FPS, w: 3840, h: 2160, theme: VERSION === 'v2' ? 'candy' : 'light' }, 'image/jpeg');
      if (!ff.stdin.write(frame)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 30 === 29) console.log(`intro ${i + 1}/${FPS * SECONDS}`);
    }
    ff.stdin.end(); await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', file, '-vf', 'scale=1920:1080', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', path.join(intro, 'bunny-meadow-intro-1080p.mp4')]);
    console.log(path.relative(root, file));
  }
  if (errors.length) console.log('PAGE ERRORS:', errors.join(' | '));
} catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} chrome.kill(); server.close(); await sleep(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(process.exitCode || 0); }
