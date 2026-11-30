// Movement check of every shot: planted feet that slide, heads that snap round, and characters moving as copies.
// It measures; it does not judge acting. usage: GPU=1 node motion.mjs <episodeId> <outDir>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [ep = '15', out = 'shots'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333 + Math.floor(Math.random() * 500);
const prof = path.join(path.dirname(fileURLToPath(import.meta.url)), `chrome-prof-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200',
  ...(process.env.GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
// Runs in the page: sample one shot at 15 frames a second.
const MEASURE = (k) => `(()=>{ const E = window.__sceneEngine; const T = E.times[${k}]; const g = E.groups[${k}]; const dt = 1/15; const S = [];
  for (let t = T.start + 0.1; t < T.end - 0.05; t += dt) { E.renderAt(t); g.group.updateMatrixWorld(true);
    S.push(g.actors.map((a) => { const B = a.body; if (!B) return null; const get = (key) => B.rig.map[key] && B.obj.getObjectByName(B.rig.map[key].name);
      const pos = (b) => b ? [b.matrixWorld.elements[12], b.matrixWorld.elements[13], b.matrixWorld.elements[14]] : null;
      const h = get('head'); const e = h && h.matrixWorld.elements; const f = e ? (() => { const l = Math.hypot(e[8], e[9], e[10]) || 1; return [e[8]/l, e[9]/l, e[10]/l]; })() : null;
      return { name: a.name, l: pos(get('lFoot')), r: pos(get('rFoot')), f, hip: pos(get('hips')) }; })); }
  const res = []; const speeds = [];
  (S[0] || []).forEach((a0, i) => { if (!a0) return; let slide = 0, head = 0; const sp = [];
    for (const key of ['l', 'r']) { const ys = S.map((s) => s[i][key]?.[1]).filter((y) => y != null); if (!ys.length) continue; const floor = Math.min(...ys); let from = null;
      for (let n = 1; n < S.length; n++) { const p = S[n-1][i][key], q = S[n][i][key]; const down = p[1] < floor + 0.008 && q[1] < floor + 0.008; from = down ? (from || p) : null; if (from) slide = Math.max(slide, Math.hypot(q[0]-from[0], q[2]-from[2])); } }
    for (let n = 1; n < S.length; n++) { const p = S[n-1][i].f, q = S[n][i].f; const d = p ? Math.acos(Math.max(-1, Math.min(1, p[0]*q[0]+p[1]*q[1]+p[2]*q[2]))) * 180 / Math.PI / dt : 0; head = Math.max(head, d); sp.push(d); }
    speeds.push({ name: a0.name, sp }); res.push({ name: a0.name, slide, head }); });
  const corr = (x, y) => { const n = x.length; const mx = x.reduce((a,b)=>a+b,0)/n, my = y.reduce((a,b)=>a+b,0)/n; let s=0, a=0, b=0; for (let i=0;i<n;i++){ s+=(x[i]-mx)*(y[i]-my); a+=(x[i]-mx)**2; b+=(y[i]-my)**2; } return a>1&&b>1 ? s/Math.sqrt(a*b) : 0; };
  const unison = []; for (let i = 0; i < speeds.length; i++) for (let j = i+1; j < speeds.length; j++) { const c = corr(speeds[i].sp, speeds[j].sp); if (c > 0.92) unison.push(speeds[i].name + ' = ' + speeds[j].name + ' (' + c.toFixed(2) + ')'); }
  return { res, unison }; })()`;
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); if (m.error) p.rej(new Error(m.error.message)); else p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://localhost:5175/#/project/${ep}/export` });
  for (let i = 0; i < 60; i++) { await sleep(500); if (await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`)) break; }
  await evalJs(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview')).click(), 1`);
  for (let i = 0; i < 400; i++) { await sleep(500); if (await evalJs(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(800);
  const titles = await evalJs(`window.__sceneEngine.times.map(x=>x.shot.title)`); const report = []; let flagged = 0;
  for (let k = 0; k < titles.length; k++) {
    const r = await evalJs(MEASURE(k)); report.push({ shot: k + 1, title: titles[k], ...r });
    const bad = [...r.res.filter((a) => a.slide > 0.06).map((a) => `${a.name} planted foot slides ${Math.round(a.slide * 100)} cm`), ...r.res.filter((a) => a.head > 220).map((a) => `${a.name} head turns ${Math.round(a.head)}°/s`), ...r.unison.map((u) => `moving as copies: ${u}`)];
    if (bad.length) { flagged++; console.log(`#${k + 1} ${titles[k]}: ${bad.join('; ')}`); }
  }
  fs.writeFileSync(path.join(out, 'motion.json'), JSON.stringify(report, null, 1));
  console.log(`${titles.length} shots measured, ${flagged} to look at`);
} catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} proc.kill(); await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
