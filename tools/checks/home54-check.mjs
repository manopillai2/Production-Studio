// Measurements for episode 54 (My Little Home, Home54 engine): walk speed, turn rate, furniture collisions, faces to the lens, lip movement,
// hand-head contacts, hands reach, white light. usage: STUDIO_URL=http://localhost:5175 node tools/checks/home54-check.mjs [outDir]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { CHROME } from '../browser-path.mjs'; import { SOLIDS } from '../../client/src/engine/Home54Solids.js';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 54; const out = process.argv[2] || 'storage/tmp/ep54-check'; fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9400 + Math.floor(Math.random() * 300);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'h54chk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${B}/#/project/${EP}/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
const data = await ev(`(async()=>{
  const E = window.__sceneEngine; E.setSize(320, 180);
  const g = E.groups.find(x => x.glow); const S = g.glow; const A = S.actors; const out = { samples: [], shots: E.times.map(x => ({ s: x.start, e: x.end, title: x.shot.title })) };
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const cx = cv.getContext('2d', { willReadFrequently: true });
  const dt = 0.1; const T = E.times[E.times.length - 1].end;
  for (let t = 0; t < T; t += dt) {
    E.renderAt(t); const k = E.shotIndexAt(t); const row = { t, k, cam: E.camera.position.toArray(), a: {} };
    for (const n of ['mommy', 'leo']) { const a = A[n]; const hq = a.holder.getWorldQuaternion(new a.holder.quaternion.constructor()); const head = a.headPoint(); const hb = a.b.Head; const q = hb.getWorldQuaternion(new a.holder.quaternion.constructor()).multiply(a.restQ.Head.clone().invert());
      const f = new a.holder.position.constructor(0, 0, 1).applyQuaternion(q);
      const J = {}; for (const jn of ['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase','LeftForeArm','RightForeArm','LeftHand','RightHand','Spine','Spine2','Head']) { try { J[jn] = a.pos(jn).toArray(); } catch (e) {} }
      const hv = head.clone().project(E.camera); const nd = [hv.x, hv.y, hv.z]; const jaw = a.morphs.reduce((m, o) => Math.max(m, o.morphTargetInfluences[o.morphTargetDictionary.jawOpen] || 0), 0);
      const hand = (s) => a.pos(s + 'Hand').toArray();
      row.a[n] = { J, nd, p: a.holder.position.toArray(), y: a.holder.rotation.y, pitch: a.holder.rotation.x, head: head.toArray(), f: f.toArray(), jaw, hl: hand('Left'), hr: hand('Right'), sh: a.pos('LeftArm').toArray(), sr: a.pos('RightArm').toArray(), arm: a.arm }; }
    if (Math.abs(t * 10 % 20) < 0.5 && t > 1) { E.renderer.domElement && cx.drawImage(E.renderer.domElement, 0, 0, 320, 180); const d = cx.getImageData(0, 0, 320, 180).data; let r = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; b += d[i + 2]; n++; } row.rb = (r / n) / (b / n); row.luma = (r + b) / (2 * n); }
    out.samples.push(row);
  }
  return JSON.stringify(out); })()`);
fs.writeFileSync(path.join(out, 'samples.json'), data); proc.kill();
const D = JSON.parse(data); const S = D.samples; const dt = 0.1; const L = JSON.parse(fs.readFileSync(new URL('../../projects/ep54-my-little-home-new/music/timing.json', import.meta.url), 'utf8')).lines;
const env = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/home54-data.json', import.meta.url), 'utf8')).env60;
const rep = []; const hdr = (s) => rep.push(`\n## ${s}`); const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// 1 walks: speed over 0.5 s windows while the root moves horizontally
hdr('MOVE-02 walking speed (m/s) and turn rate (deg/s), per actor');
for (const n of ['mommy', 'leo']) { let maxV = 0, maxW = 0, tV = 0, tW = 0, creep = 0, walkSteps = 0; for (let i = 5; i < S.length - 5; i++) { const a = S[i - 5].a[n], b = S[i + 5].a[n]; const v = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) / (10 * dt); if (v > maxV) { maxV = v; tV = S[i].t; } if (v > 0.12) walkSteps++; if (v > 0.12 && v < 0.3) creep++; let dy = b.y - a.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const w = Math.abs(dy) * 180 / Math.PI / (10 * dt); if (w > maxW) { maxW = w; tW = S[i].t; } } rep.push(`${n}: max speed ${maxV.toFixed(2)} m/s at ${tV.toFixed(1)} s (limit 0.6 with a toddler); max turn ${maxW.toFixed(0)} deg/s at ${tW.toFixed(1)} s (limit 95); samples walking ${walkSteps}, slower than 0.3 m/s ${creep}`); }
// 2 collisions with furniture (root xz inside a box), skipping seat/bed/lying (root y > 0.08)
hdr('MOVE-01 furniture collisions (root point inside a solid box, standing on the floor)');
const BOX = { counter: [-2.6, -0.9, -2.5, -1.9], tvunit: [1.35, 2.65, -2.46, -2.04], fridge: [-4.4, -3.7, -2.5, -1.85], sofa: [-0.9, 0.9, -2.5, -1.525], bed: [2.85, 4.35, -1.775, -0.825], kidtable: [-3.2, -2.6, -1.5, -0.9], highchair: [-4.35, -3.85, 0.7, 1.3], boxes: [-4.5, -3.2, 1.7, 2.4] };
let coll = 0; const byBox = {};
for (const r of S) for (const n of ['mommy', 'leo']) { const p = r.a[n].p; if (p[1] > 0.08) continue; if ((n === 'mommy' && r.t > 20.4 && r.t < 28.8) || (n === 'leo' && ((r.t > 26.3 && r.t < 28.8) || (r.t > 45.0 && r.t < 75.4)))) continue; /* seated or lying on purpose */ for (const [nm, [x0, x1, z0, z1]] of Object.entries(BOX)) if (p[0] > x0 && p[0] < x1 && p[2] > z0 && p[2] < z1) { coll++; (byBox[nm] ||= []).push(`${n}@${r.t.toFixed(1)}`); } }
rep.push(coll ? `${coll} samples inside solids: ` + Object.entries(byBox).map(([k, v]) => `${k} ${v.length} (${v.slice(0, 4).join(',')})`).join('; ') : '0 samples inside any solid');
// 3 faces to the lens: angle between the head's forward and the direction to the camera, while someone sings (their own lines)
hdr('CAM-01 faces to the lens (head forward vs direction to camera; over 100 deg = back of head)');
const bad = []; const shotBad = {};
for (const r of S) { const sing = L.some((l) => r.t >= l.start && r.t <= l.end); for (const n of ['mommy', 'leo']) { const a = r.a[n]; const to = [r.cam[0] - a.head[0], r.cam[1] - a.head[1], r.cam[2] - a.head[2]]; const dl = Math.hypot(...to); const dot = (to[0] * a.f[0] + to[1] * a.f[1] + to[2] * a.f[2]) / dl; const ang = Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI; if (ang > 100 && dl < 6) { (shotBad[r.k] ||= { n: 0, t0: r.t, who: new Set() }).n++; shotBad[r.k].who.add(n); } } }
for (const [k, v] of Object.entries(shotBad)) bad.push(`shot ${+k + 1} "${D.shots[k].title}" ${v.who.size ? [...v.who].join('+') : ''} ${(v.n * dt).toFixed(1)} s of ${(D.shots[k].e - D.shots[k].s).toFixed(1)} s`);
rep.push(bad.length ? `${bad.length} shots with a back of a head on screen:\n  ` + bad.join('\n  ') : 'no shot shows a back of a head');
// 4 lip movement: jawOpen vs the voice envelope on each sung line
// framing: head centre outside 0.94 of the frame (CUT) and the singer of the current line seen small or cut
hdr('FRAMING cut heads and singers (head ndc beyond 0.94; singers: line owner on screen, not from behind)');
const cut = {}; const sing = {};
for (const r of S) for (const n of ['mommy', 'leo']) { const q = r.a[n]; if (Math.abs(q.nd[0]) > 0.94 || Math.abs(q.nd[1]) > 0.94 || q.nd[2] > 1) (cut[r.k] ||= { n: 0, who: new Set() }, cut[r.k].n++, cut[r.k].who.add(n)); }
rep.push(Object.keys(cut).length ? 'head outside the frame: ' + Object.entries(cut).map(([k, v]) => `shot ${+k + 1} ${[...v.who].join('+')} ${(v.n * dt).toFixed(1)}s`).join('; ') : 'no head outside the frame');
hdr('BODY IN FURNITURE (3-D joints inside a solid, depth in cm; hips/upper legs may sink 6 cm into soft seats)');
const pen = {};
const SOFTOK = new Set(['Hips', 'LeftUpLeg', 'RightUpLeg', 'Spine']);
for (const r of S) for (const n of ['mommy', 'leo']) for (const [jn, p] of Object.entries(r.a[n].J)) for (const sd of SOLIDS) { const [x0, x1, y0, y1, z0, z1] = sd.b; if (p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1) { const depth = Math.min(p[0] - x0, x1 - p[0], p[1] - y0, y1 - p[1], p[2] - z0, z1 - p[2]); const lim = sd.soft && SOFTOK.has(jn) ? 0.06 : 0.03; if (depth > lim) { const key = `${n} ${jn} in ${sd.n}`; const e = (pen[key] ||= { t0: r.t, t1: r.t, max: 0, n: 0 }); e.t1 = r.t; e.max = Math.max(e.max, depth); e.n++; } } }
const pk = Object.entries(pen).sort((a, b) => b[1].n - a[1].n);
rep.push(pk.length ? pk.length + ' body parts inside furniture:\n  ' + pk.slice(0, 40).map(([k, e]) => `${k}: ${e.t0.toFixed(1)}-${e.t1.toFixed(1)} s, deepest ${(e.max * 100).toFixed(0)} cm, ${e.n} samples`).join('\n  ') : 'no body part inside any furniture');
hdr('FACE-02 lips: correlation of jawOpen with the voice (singer lines)');
const SING = { mommy: [2, 5, 8, 11, 14, 17, 4, 7, 10, 13, 16, 19, 23, 24], leo: [0, 1, 3, 6, 9, 12, 15, 18, 20, 21, 22, 4, 7, 10, 13, 16, 19, 23, 24] };
const corr = (x, y) => { const n = x.length; const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy || 1); };
let lowLines = []; let closedOut = 0;
for (const n of ['mommy', 'leo']) for (const li of SING[n]) { const l = L[li]; const xs = [], ys = []; for (const r of S) if (r.t >= l.start && r.t <= l.end) { xs.push(r.a[n].jaw); const e = env[Math.round(r.t * 60)] || 0; ys.push(e); } const c = corr(xs, ys); if (!(c >= 0.5)) lowLines.push(`${n} line ${li} r=${c.toFixed(2)}`); }
for (const r of S) { const insing = (n) => SING[n].some((li) => r.t >= L[li].start - 0.2 && r.t <= L[li].end + 0.2); for (const n of ['mommy', 'leo']) if (!insing(n) && r.a[n].jaw > 0.05) closedOut++; }
rep.push(`lines with r < 0.5: ${lowLines.length ? lowLines.join(', ') : 'none'}; samples with an open mouth outside the singer's own lines: ${closedOut} of ${S.length * 2}`);
// 5 hands: hand to own head, hand beyond reach
hdr('MOVE-04 hands: hand-head contacts and reach');
let hh = 0, hhAt = []; let over = 0, overAt = []; for (const r of S) for (const n of ['mommy', 'leo']) { const a = r.a[n]; for (const h of [a.hl, a.hr]) { if (d3(h, a.head) < 0.11) { hh++; if (hhAt.length < 6) hhAt.push(`${n}@${r.t.toFixed(1)}`); } } for (const [h, s] of [[a.hl, a.sh], [a.hr, a.sr]]) if (d3(h, s) > a.arm * 1.02) { over++; if (overAt.length < 6) overAt.push(`${n}@${r.t.toFixed(1)}`); } }
rep.push(`hand within 0.11 m of own head centre: ${hh} samples ${hhAt.join(',')}; hand farther than arm length from its shoulder: ${over} ${overAt.join(',')}`);
// 6 light
hdr('SCENE-02 white light (red/blue of the frame every 2 s)');
const rb = S.filter((r) => r.rb).map((r) => r.rb); const lumas = S.filter((r) => r.luma).map((r) => r.luma);
rep.push(`red/blue min ${Math.min(...rb).toFixed(2)} max ${Math.max(...rb).toFixed(2)} (allowed 0.85-1.3); frame luma min ${Math.min(...lumas).toFixed(0)} max ${Math.max(...lumas).toFixed(0)}`);
fs.writeFileSync(path.join(out, 'report.md'), `# ep54 home54-check\n` + rep.join('\n') + '\n'); console.log(rep.join('\n')); process.exit(0);
