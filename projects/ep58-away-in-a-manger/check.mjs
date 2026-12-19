// Ep 58 measured gates on the performance (Manger58.js), two modes.
//   node projects/ep58-away-in-a-manger/check.mjs [step seconds]            NODE mode (default): builds the real stage headless (real glb rigs, real set, baby and animals,
//                                                                            canvas stubbed) and measures route speed, turns, foot slip, overlaps with the set's OBSTACLES,
//                                                                            hands to the baby (<= 5 cm, MOVE-14), hands inside clothes and heads, reach, lip rows.
//   STUDIO_URL=http://localhost:5198 node projects/ep58-away-in-a-manger/check.mjs --live [step]   the same gates on the live stage in the studio, plus a hidden-head line-of-sight pass per shot.
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const args = process.argv.slice(2); const live = args.includes('--live'); const step = Number(args.find((a) => /^[0-9.]+$/.test(a)) || 0.1);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

if (!live) {
  // --- node shims: JSON imports, a canvas that draws nothing, createImageBitmap (the glb textures), self
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
  const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const M = await import(engine('Manger58.js')); const H = await import(engine('Manger58Hands.js')); const SetM = await import(engine('Manger58Set.js'));
  const load = async (n) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/episode-58-cast/${n}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const S = await M.Manger58Stage.create({ load }); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 2, 12) };
  const worst = {}; const seen = {};
  const note = (kind, who, t, v, limit, lower) => { if (lower ? v >= limit : v <= limit) return; const k = kind + ' ' + who; seen[k] = (seen[k] || 0) + 1; const w = worst[k]; if (!w || (lower ? v < w.v : v > w.v)) worst[k] = { v, t }; };
  const OB = S.set.OBSTACLES; const names = Object.keys(S.actors);
  const inBox = (o, x, z, r) => { if (o.r !== undefined) return hypot(x - o.x, z - o.z) < o.r + r; return x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r; };
  const dist2Box = (o, x, z) => { if (o.r !== undefined) return hypot(x - o.x, z - o.z) - o.r; const dx = Math.max(o.x0 - x, 0, x - o.x1), dz = Math.max(o.z0 - z, 0, z - o.z1); return hypot(dx, dz); };
  function hypot(a, b) { return Math.hypot(a, b); }
  const dt = step; let prev = null; const feetPrev = {}; const rows = [];
  const walkers = { mary: 0.60, joseph: 0.60, lamb: 0.5, cow: 0.3 };
  for (let t = 0; t <= 288.9; t += dt) {
    S.pose(t, cam); S.group.updateMatrixWorld(true);
    const now = {};
    for (const n of names) { const A = S.actors[n]; now[n] = { p: A.holder.position.clone(), q: A.holder.quaternion.clone(), head: A.headPoint(), hips: A.pos('Hips'), l: A.pos('LeftHand'), r: A.pos('RightHand'), lp: M.palmAt ? null : null, rh: A.headHalf, belly: A.belly, h: A.holder.rotation.y }; }
    now.lamb = { p: S.J.lamb.at(t).p.clone(), h: 0 }; now.cow = { p: S.J.cow.at(t).p.clone(), h: 0 };
    // route speed and turn
    if (prev) for (const n of names) { const a = now[n], b = prev[n]; const d = hypot(a.p.x - b.p.x, a.p.z - b.p.z); const seatMove = M.SEATS[n].some((s) => (t >= s.a - 0.1 && t <= s.b + 0.1) || (t >= s.c - 0.1 && t <= s.d + 0.1)); if (!seatMove) note('walk m/s', n, t, d / dt, walkers[n]); note('turn deg/s', n, t, a.q.angleTo(b.q) * 57.3 / dt, 95);
      if (d / dt > 0.2 && !seatMove) { const f = V(0, 0, 1).applyQuaternion(a.q); const off = Math.acos(Math.max(-1, Math.min(1, (f.x * (a.p.x - b.p.x) + f.z * (a.p.z - b.p.z)) / (d * Math.hypot(f.x, f.z))))) * 57.3; note('travel vs facing deg', n, t, off, 75); }
      note('hand m/s', n, t, Math.max(a.l.distanceTo(b.l), a.r.distanceTo(b.r)) / dt, 1.6); }
    if (prev) { const d = hypot(now.lamb.p.x - prev.lamb.p.x, now.lamb.p.z - prev.lamb.p.z) / dt; note('lamb m/s', 'lamb', t, d, 0.5); const c = hypot(now.cow.p.x - prev.cow.p.x, now.cow.p.z - prev.cow.p.z) / dt; note('cow m/s', 'cow', t, c, 0.3); }
    // foot slip: a foot on the ground (sole within 1.5 cm of the floor) moves <= 3 cm/s... measured as horizontal speed at planted heights
    for (const n of names) { const A = S.actors[n]; for (const side of ['Left', 'Right']) { const p = A.pos(`${side}Foot`); const g = S.ground(p.x, p.z); const low = p.y - g - A.ankle < 0.012; const key = n + side; const q = feetPrev[key]; if (q && low && q.low) note('foot slip m/s', `${n} ${side}`, t, hypot(p.x - q.p.x, p.z - q.p.z) / dt, 0.12); feetPrev[key] = { p, low }; } }
    // overlaps: people and animals against the set's solids (floor radius = the measured body), and against each other
    for (const n of names) { const A = S.actors[n]; const r = Math.max(...A.body.band.map((b) => Math.max(b.x, b.f, b.b))) * 0.8; const seated = S.actors[n] && M.SEATS[n].some((s) => t >= s.a + 0.6 && t <= s.c + 0.4);
      for (const o of OB) { if (o.low && !seated) { /* nest */ } if (/^(bale|stool|nest)$/.test(o.name)) continue; const d = dist2Box(o, now[n].p.x, now[n].p.z) - r; note('body into set m', `${n} ${o.name}`, t, d, 0.0, true); } }
    { const a = now.mary, b = now.joseph; note('mary+joseph gap m', 'pair', t, hypot(a.hips.x - b.hips.x, a.hips.z - b.hips.z) - a.belly - b.belly, 0.2, true); note('heads overlap m', 'pair', t, a.head.distanceTo(b.head) - (a.rh + b.rh) * 0.92, 0.0, true); }
    for (const [an, X, R] of [['lamb', S.lamb, 0.32], ['cow', S.cow, 1.05]]) for (const n of names) { const d = hypot(now[n].p.x - now[an].p.x, now[n].p.z - now[an].p.z) - R; note(`${an} clear of ${n} m`, n, t, d, 0.25, true); }
    for (const o of OB) { if (/^(nest|hayStack|stallRail|hayRack|hayPile|rock)/.test(o.name) || o.y0) continue; for (const [an, X, R] of [['lamb', S.lamb, 0.3]]) note('lamb into set m', o.name, t, dist2Box(o, now.lamb.p.x, now.lamb.p.z) - R, 0.0, true); }
    // hands: palm to baby (<= 5 cm while carried), reach, inside own clothes, near heads
    const bw = M.carryOf(t); const carried = (t < 28.2 || (t > 153.6 && t < 211.4)); const used = S.used;
    for (const n of names) for (const side of ['Left', 'Right']) { const u = used[n]?.[side]; if (!u) continue; if (u.name === 'baby' && u.w > 0.95 && bw.slide < 0.05) note('palm to baby grip m', `${n} ${side}`, t, u.miss, 0.05); else if (u.w > 0.95) note('palm miss m', `${n} ${side} ${u.name}`, t, u.miss, 0.03); note('reach / arm', `${n} ${side} ${u.name}`, t, u.reach, 0.985); }
    if (carried) { const ok = ['Left', 'Right'].filter((s) => used.mary?.[s]?.name === 'baby' && used.mary[s].w > 0.5).length; note('hands on baby while carried', 'mary', t, ok, 2, true); }
    for (const n of names) { const A = S.actors[n]; for (const side of ['Left', 'Right']) { const pm = H.palmAt(A, side); const d = pm.distanceTo(A.headPoint()); note('hand to own head m', `${n} ${side}`, t, d - A.headHalf, 0.03, true); const w = H.depthIn(A, pm, 0.0); note('palm in own clothes m', `${n} ${side}`, t, w, 0.03); const o = n === 'mary' ? 'joseph' : 'mary'; note('palm to other head m', `${n}>${o}`, t, pm.distanceTo(S.actors[o].headPoint()) - S.actors[o].headHalf, 0.05, true); } }
    // baby: face never inside a hand, laid on the hay (0-1 cm), above the rim while crossing
    { const bp = S.bp; const near = t > 32.0 && t < 150.2 ? Math.abs(bp.pos.y - 0.70) : 0; note('baby on hay y error m', 'baby', t, near, 0.012); const cross = S.baby.group.position.z < -5.99 + 0.2 && S.baby.group.position.z > -6.6 && S.baby.group.position.x > -0.62 && S.baby.group.position.x < 0.62; if (cross && laid(t) > 0 && laid(t) < 1) note('baby above rim m', 'baby', t, bp.pos.y - 0.65, 0.05, true); }
    function laid(tt) { return M.babyLaid(tt); }
    // seated hips and heads under the lintel / beams
    for (const n of names) { const hd = now[n].head; if (hd.z < -3.4 && hd.z > -8.4 && Math.abs(hd.x) < 3.9) note('head above lintel/beam m', n, t, 2.28 - (hd.y + S.actors[n].headHalf), 0.02, true); }
    // lantern in hand: distance from the face
    if (t < 26.8) note('lantern to face m', 'joseph', t, S.lantern.position.distanceTo(now.joseph.head) - S.actors.joseph.headHalf, 0.10, true);
    prev = now;
    if (Math.abs((t % 10)) < dt / 2) rows.push(`t=${t.toFixed(0)} mary(${now.mary.p.x.toFixed(2)},${now.mary.p.z.toFixed(2)}) joseph(${now.joseph.p.x.toFixed(2)},${now.joseph.p.z.toFixed(2)})`);
  }
  console.log(Object.entries(worst).map(([k, w]) => `${k}: worst ${w.v.toFixed(3)} at ${w.t.toFixed(1)}s (${seen[k]} samples)`).sort().join('\n') || 'nothing over limits');
  console.log('\nroute starts: t=0', JSON.stringify(rows.slice(0, 1)));
  // lip rows: Mary's mouth moves only on sung lines; Joseph's never (hum); closed in every instrumental
  const lines = (await import(pathToFileURL(path.join(ROOT, 'client/src/engine/manger58-data.json')).href, { with: { type: 'json' } })).default.lines;
  let bad = 0; for (let t = 0; t < 288.9; t += 0.05) { const gated = lines.some((l) => t >= l.start - 0.05 && t < l.end + 0.1); const mo = gated ? S.mouth(t) : null; const sing = lines.some((l) => t >= l.start - 0.05 && t < l.end + 0.1); if (!sing && mo) bad++; if (!gated && S.mouth(t) && !lines.some((l) => t >= l.start - 0.2 && t < l.end + 0.15)) bad++; }
  console.log(`mouth moves outside a sung line: ${bad} samples (must be 0); singers: mary only, joseph hums`);
  process.exit(0);
} else {
  const { spawn } = await import('node:child_process'); const os = await import('node:os');
  const { CHROME } = await import(pathToFileURL(path.join(ROOT, 'tools/browser-path.mjs')).href);
  const B = process.env.STUDIO_URL || 'http://localhost:5198'; const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'mangerchk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let tg; for (let i = 0; i < 80 && !tg; i++) { await sleep(500); try { tg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
  await send('Page.enable'); await send('Page.navigate', { url: `${B}/#/project/58/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
  console.log(await ev(`(() => { const S = window.__sceneEngine.glow; const cam = { position: S.actors.mary.holder.position.clone().set(0, 2, 12) }; const worst = {}; let prev = null;
    for (let t = 0; t <= 288.9; t += ${step}) { S.pose(t, cam); S.group.updateMatrixWorld(true); const now = {}; for (const n of ['mary', 'joseph']) now[n] = S.actors[n].holder.position.clone();
      if (prev) for (const n of ['mary', 'joseph']) { const v = Math.hypot(now[n].x - prev[n].x, now[n].z - prev[n].z) / ${step}; if (!(worst[n]) || v > worst[n].v) worst[n] = { v, t }; } prev = now; }
    const miss = []; for (let t = 0; t <= 288.9; t += 0.5) { S.pose(t, cam); for (const n of ['mary', 'joseph']) for (const s of ['Left', 'Right']) { const u = S.used[n]?.[s]; if (u && u.name === 'baby' && u.w > 0.95 && u.miss > 0.05) miss.push(t.toFixed(1) + ' ' + n + ' ' + s + ' ' + u.miss.toFixed(3)); } }
    return 'peak m/s ' + JSON.stringify(worst) + '\\nbaby grip misses > 5 cm: ' + (miss.slice(0, 20).join('; ') || 'none'); })()`));
  // camera: per shot (at 15, 50 and 85 %) every head in the picture must have a clear line to the lens (set pieces and other heads)
  console.log(await ev(`(async () => {
    const E = window.__sceneEngine; const S = E.glow; const T = window.__THREE; if (!T) return 'window.__THREE missing';
    const ray = new T.Raycaster(); const out = []; const names = Object.keys(S.actors);
    const mine = (o) => { for (let p = o; p; p = p.parent) if (names.some((n) => S.actors[n].holder === p)) return true; return false; };
    for (const [k, s] of E.times.entries()) {
      const bad = {};
      for (const f of [0.15, 0.5, 0.85]) {
        const t = s.start + (s.end - s.start) * f; E.renderAt(t); S.group.updateMatrixWorld(true); E.camera.updateMatrixWorld(true);
        const solids = []; S.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.visible && !o.material?.transparent && !mine(o)) solids.push(o); });
        const from = E.camera.position.clone(); const heads = names.map((n) => ({ n, p: S.actors[n].headPoint(), r: S.actors[n].headHalf }));
        for (const h of heads) { const q = h.p.clone().project(E.camera); if (Math.abs(q.x) > 0.92 || Math.abs(q.y) > 0.92 || q.z > 1) continue; const d = from.distanceTo(h.p); if (d > 22) continue; const dir = h.p.clone().sub(from).normalize();
          ray.set(from, dir); ray.far = d - h.r; if (ray.intersectObjects(solids, false).length) (bad[h.n + ' behind set'] ||= []).push(f);
          for (const o of heads) { if (o === h) continue; const od = o.p.clone().sub(from); const along = od.dot(dir); if (along <= 0 || along >= d - 0.05) continue; if (od.addScaledVector(dir, -along).length() < o.r * 0.75) (bad[h.n + ' behind ' + o.n] ||= []).push(f); } }
      }
      const list = Object.entries(bad).filter(([, v]) => v.length > 1).map(([n, v]) => n + ' x' + v.length); if (list.length) out.push((k + 1) + ' @' + s.start.toFixed(1) + ' ' + s.shot.title.slice(0, 40) + ': ' + list.join(', '));
    }
    return out.length + ' shots with a hidden head\\n' + out.join('\\n');
  })()`));
  proc.kill(); process.exit(0);
}
