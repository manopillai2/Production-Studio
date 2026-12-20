// Santa (ep 42) copy of shorts-vertical.mjs with --reframe <cfg.json> (see shorts-reframe-santa.page.js).
// Vertical (9:16) re-render of a finished episode's scene for YouTube Shorts: the SAME engine, scene and audio, a native portrait
// canvas and per-short camera overrides (the engine and the delivered episode are not changed).
// Low-quality PREVIEW sizes only (<= 540x960). A final-size render stays behind the usual approval gate.
// usage: node tools/render/shorts-vertical.mjs <episodeId> --probe <t1,t2,...> [--size 540x960] [--out <dir>] [--fov-mult 1.5]
//        node tools/render/shorts-vertical.mjs <episodeId> --plan <plan.json> [--short <id>] [--size 540x960] [--fps 30] [--out <dir>]
// Times are SCENE seconds (film time minus the intro offset).
import { spawn } from 'node:child_process';
import { CHROME } from '../browser-path.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2); const ep = args[0];
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) throw new Error('usage: shorts-vertical.mjs <episodeId> --probe t1,t2 | --plan plan.json');
// Same learnings gate as shorts-vertical.mjs (user, 19 Dec 2026).
if (args.includes('--plan')) {
  const g = (await import('../learnings/lib.mjs')).gate({ ep, round: 'shorts' });
  if (!g.ok) { console.error('REFUSED: learnings gate, Shorts of episode ' + ep + ': ' + g.problems.join('; ')); process.exit(5); }
}
const [W, H] = opt('--size', '540x960').split('x').map(Number);
const approved = opt('--approved', null); const approved4k = opt('--approved-4k', null); const Q = Number(opt('--q', 0.92));
if (W > 540 || H > 960) {
  // Upload-size render (1080x1920 at most): only on the user's own words, which are logged. 4K vertical (2160x3840) is NOT allowed here.
  if ((W > 1080 || H > 1920) && !(approved4k && W <= 2160 && H <= 3840)) throw new Error('At most 1080x1920 here; a 4K vertical render needs the user\'s explicit 4K approval (CLAUDE.md rule 0).');
  if (!approved) throw new Error('A 1080x1920 render needs --approved "<the user\'s own words>" (CLAUDE.md rule 0). Previews are 540x960.');
  fs.mkdirSync('logs/shorts-bunny-meadow', { recursive: true }); fs.appendFileSync('logs/shorts-bunny-meadow/approvals.jsonl', JSON.stringify({ at: new Date().toISOString(), episode: ep, size: `${W}x${H}`, words: approved, ...(approved4k ? { approved4k } : {}) }) + '\n');
}
const fps = Number(opt('--fps', 30)); const OUT = opt('--out', path.join(os.tmpdir(), 'shorts-vertical')); fs.mkdirSync(OUT, { recursive: true });
const B = process.env.STUDIO_URL || 'http://localhost:5175';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-vert-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => {
  const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), sleep(180000).then(() => { throw new Error('page timeout'); })]);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value;
};
try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
    let ok = false; for (let i = 0; i < 90 && !ok; i++) { await sleep(500); try { ok = await js(`!!${button}`); } catch {} }
    if (ok) break; if (attempt === 4) throw new Error('Generate Preview button not found after 4 loads');
  }
  await js(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(1500);
  await js(`(()=>{ const E = window.__sceneEngine; E.setSize(${W}, ${H}); window.__E = E;
    window.__shoot = (ts, q, fovMult) => ts.map((t) => { E.renderAt(t); return E.renderer.domElement.toDataURL('image/jpeg', q); }); return 1; })()`);
  const size = await js(`[window.__E.renderer.domElement.width, window.__E.renderer.domElement.height]`);
  if (size[0] !== W || size[1] !== H) throw new Error(`canvas is ${size.join('x')}, expected ${W}x${H}`);
  const info = await js(`({n: window.__E.times.length, cam: window.__E.camera.fov, aspect: window.__E.camera.aspect})`);
  console.log('engine ready', JSON.stringify(info));
  if (args.includes('--director') || opt('--analyze', null)) await js(fs.readFileSync(new URL('./shorts-director.page.js', import.meta.url), 'utf8'));
  const rf = opt('--reframe', null);
  if (rf) {
    await js(fs.readFileSync(new URL('./shorts-reframe-santa.page.js', import.meta.url), 'utf8'));
    const cfg = JSON.parse(fs.readFileSync(rf, 'utf8'));
    for (const [k, c] of Object.entries(cfg)) { const n = await js(`window.__reframe(${k}, window.__E.times[${k}].start, window.__E.times[${k}].end, ${JSON.stringify(c)})`); if (!n) console.log('reframe: no subject in shot', k); }
  }
  const an = opt('--analyze', null); if (an) { const [a, b] = an.split(',').map(Number); console.log(JSON.stringify(await js(`window.__analyze(${a}, ${b}, 0.5)`), null, 0).replace(/\},\{/g, '},\n{')); }
  const evalJs = opt('--eval', null); if (evalJs) console.log(JSON.stringify(await js(evalJs), null, 1));
  const probe = opt('--probe', null);
  if (probe) {
    const ts = probe.split(',').map(Number);
    const urls = await js(`window.__shoot(${JSON.stringify(ts)}, 0.9)`);
    urls.forEach((u, i) => fs.writeFileSync(path.join(OUT, `probe-${String(ts[i]).replace('.', '_')}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
    console.log('probe frames:', ts.length, '->', OUT);
  }
  const planFile = opt('--plan', null);
  if (planFile) {
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8')); const only = opt('--short', null);
    for (const sh of plan.shorts.filter((x) => !only || String(x.id) === String(only))) {
      const dir = path.join(OUT, `short-${sh.id}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      if (args.includes('--director')) {
        const dirFile = opt('--directions', null); const over = dirFile && fs.existsSync(dirFile) ? JSON.parse(fs.readFileSync(dirFile, 'utf8')) : {}; const mine = { ...(over.all || {}), ...(over[String(sh.id)] || {}) };
        const spans = await js(`(()=>{const E=window.__E;const out=[];for(let k=0;k<E.times.length;k++){const a=Math.max(E.times[k].start,${sh.start}-0.3),b=Math.min(E.times[k].end,${sh.end}+0.3);if(b>a)out.push({k,a,b,title:E.times[k].shot.title})}return out})()`);
        const report = [];
        for (const sp of spans) {
          const o = mine[String(sp.k)] || {};
          if (o.skip) { report.push({ shot: sp.k, title: sp.title, from: +sp.a.toFixed(2), to: +sp.b.toFixed(2), focus: [], note: 'authored camera (override)' }); continue; }
          const auto = o.focus ? { focus: o.focus, why: 'override' } : await js(`window.__auto(${sp.k}, ${sp.a}, ${sp.b}, ${JSON.stringify(o.auto || {})})`);
          if (!auto?.focus?.length) { report.push({ shot: sp.k, title: sp.title, from: +sp.a.toFixed(2), to: +sp.b.toFixed(2), focus: [], note: 'no character in frame: authored camera' }); continue; }
          const cfg = { focus: auto.focus, hide: ['santa', 'fanny', 'arlo', 'tilly', 'puppy'].filter((n) => !auto.focus.includes(n)), pad: o.pad || 1.04, az: o.az, elev: o.elev };
          await js(`window.__plan(${sp.k}, ${sp.a}, ${sp.b}, ${JSON.stringify(cfg)})`);
          report.push({ shot: sp.k, title: sp.title, from: +sp.a.toFixed(2), to: +sp.b.toFixed(2), focus: cfg.focus, hide: cfg.hide, fill: auto.fill, d: auto.d });
        }
        fs.writeFileSync(path.join(OUT, `director-short-${sh.id}.json`), JSON.stringify(report, null, 1)); console.log('director:', report.map((r) => `${r.shot}[${(r.focus || []).join('+')}]`).join(' '));
      }
      const n = Math.round((sh.end - sh.start) * fps); const t0 = Date.now();
      for (let f = 0; f < n; f += (W > 1080 ? 6 : 24)) {
        const ts = Array.from({ length: Math.min(W > 1080 ? 6 : 24, n - f) }, (_, i) => +(sh.start + (f + i) / fps).toFixed(4));
        (await js(`window.__shoot(${JSON.stringify(ts)}, ${Q})`)).forEach((u, i) => fs.writeFileSync(path.join(dir, `f${String(f + i).padStart(6, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
      }
      console.log(`short ${sh.id}: ${n} frames (${((Date.now() - t0) / 1000).toFixed(0)} s) -> ${dir}`);
    }
  }
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
process.exit(0);
