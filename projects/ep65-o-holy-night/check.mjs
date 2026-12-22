// Ep 65 performance checks (node; the same stage as the browser with the real rigs; no server, no render). Numbers only.
//   node check.mjs [--from s] [--to s] [--fps 4] [--set] [--only gaps,soles,walks,turns,mouths,faces,spacing,gaze,lip]
// --set builds the real set (else a flat stub with the real prop builders). Split long runs with --from / --to.
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
const mod = (p) => pathToFileURL(path.join(ROOT, 'client/node_modules', p)).href;
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' || k === 'createImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray(4 * (c || a || 1) * (d || b || 1)) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
export async function load65({ realSet = false } = {}) {
  shim(); const t0 = Date.now();
  const THREE = await import(mod('three/build/three.module.js'));
  const { GLTFLoader } = await import(mod('three/examples/jsm/loaders/GLTFLoader.js'));
  const load = async (rel) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/${rel}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const M = await import(engine('Holy65.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const lib = await MotionLib.load({ readJSON: async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8')) });
  let set;
  if (realSet) set = (await import(engine('Holy65Set.js'))).buildHoly65();
  else {
    const P = await import(engine('Holy65Props.js')); const group = new THREE.Group(); const props = {};
    for (const k of ['Crib', 'StepBale', 'GiftBench', 'MarySeat', 'SaddleSeat', 'TobiRock', 'StrawStar', 'StarFlower', 'Bundle', 'GiftGold', 'GiftFrank', 'GiftMyrrh', 'PackSaddle']) props[{ SaddleSeat: 'motherSeat' }[k] || k[0].toLowerCase() + k.slice(1)] = P[`build${k}`](group);
    for (let i = 0; i < 3; i++) props[`camelLantern${i}`] = P.buildCamelLantern(group, i);
    set = { group, props, ground: () => 0, update() {} };
  }
  const S = await M.Holy65Stage.create({ load, lib, set }); S.createMs = Date.now() - t0;
  return { S, THREE, M, lib };
}

async function main() {
  const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
  const from = +opt('--from', 0), to = +opt('--to', 310), fps = +opt('--fps', 4); const only = opt('--only') ? opt('--only').split(',') : null; const on = (k) => !only || only.includes(k);
  const { S, THREE, M } = await load65({ realSet: args.includes('--set') });
  console.log(`created in ${(S.createMs / 1000).toFixed(1)} s; sole lift (cm): ${M.NAMES.map((n) => `${n} ${(S.lift[n] * 100).toFixed(1)}`).join(', ')}`);
  console.log('walk log:', S.walkLog.filter((x) => x.log).map((x) => x.log).join(' | ') || 'no late events');
  if (on('walks')) { console.log('walks (who from-to m/s):'); for (const n of M.NAMES) for (const w of S.lab.report[n].walks) console.log(`  ${n.padEnd(9)} ${w.from}-${w.to}  ${w.len} m  ${w.mps} m/s  k ${w.k}`); }
  const gaps = new Map(); const worst = (m, k, v, t) => { const o = m.get(k); if (!o || v > o.v) m.set(k, { v, t }); };
  const soles = new Map(), mouths = new Map(), faces = new Map(), spacing = new Map(), turns = new Map(), gaze = new Map();
  const cam = { position: new THREE.Vector3(2.5, 0.9, 3) }; const last = {};
  const soleSets = S.soles; const t0 = Date.now();
  const sung = (t) => S.mouth(t);
  for (let i = 0; ; i++) {
    const t = from + i / fps; if (t > to) break; S.pose(t, cam);
    for (const g of S.gaps) if (!M.NAMES.some((n) => !S.actors[n].holder.visible && g.label.includes(n))) worst(gaps, g.label, g.gap * 100, t);
    for (const n of M.NAMES) {
      const A = S.actors[n]; if (!A.holder.visible) continue; const F = S.faces[n].w;
      if (on('soles')) { const p = A.holder.position; let low = 9; for (const v of soleSets[n]()) { const floor = v.x > M.STEP.edge && v.x < M.STEP.x + 0.22 && v.z > -5.0 && v.z < -4.5 ? 0.05 : S.ground(v.x, v.z); low = Math.min(low, v.y - floor); }
        const posed = S.posed[n] ? 'posed' : 'walk/stand'; worst(soles, `${n} ${posed} sink`, -low * 100, t); if (!S.posed[n]) worst(soles, `${n} ${posed} float`, low * 100, t); void p; }
      if (n !== 'mama') { const m = Math.max(F.jawOpen || 0, ...Object.entries(F).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v)); if (sung(t)) worst(mouths, `${n} mouth while sung`, m, t); }
      worst(faces, 'smile max', F.mouthSmileLeft, t); worst(faces, 'eyeWide max', F.eyeWideLeft, t); worst(faces, 'squint max', F.eyeSquintLeft, t); worst(faces, 'eye-look max', Math.max(0, ...Object.values(S.faces[n].look)), t);
      const h = S.heading(n); const L = last[n]; if (L && t - L.t < 0.3 && !S.posed[n] && !L.posed) worst(turns, `${n} body turn deg/s`, Math.abs(Math.atan2(Math.sin(h - L.h), Math.cos(h - L.h))) * 180 / Math.PI / (t - L.t), t); last[n] = { h, t, posed: S.posed[n] };
    }
    if (on('spacing')) for (let a = 0; a < M.NAMES.length; a++) for (let b = a + 1; b < M.NAMES.length; b++) { const A = S.actors[M.NAMES[a]], B = S.actors[M.NAMES[b]]; if (!A.holder.visible || !B.holder.visible) continue; const p = A.headPoint(), q = B.headPoint(); const d = p.distanceTo(q) - (A.headHalf + B.headHalf); worst(spacing, `${M.NAMES[a]}-${M.NAMES[b]} head overlap cm`, -d * 100, t); }
  }
  // named-object gaze: angle between the eyes' direction (head + eye offset) and the object on its word
  if (on('gaze')) for (const [word, t, target, who] of [['stars', 16.4, 'sky', ['mama', 'mira', 'kai']], ['night', 81.4, 'sky', ['mama', 'mira', 'kai']], ['Christ', 92.4, [-1, 0.1, 1.4], ['mama']], ['divine', 97.6, 'sky', ['mama', 'mira']], ['cradle', 125.0, 'baby', ['mama', 'mira', 'kai']], ['star', 135.2, 'star', ['mama', 'mira', 'kai']], ['manger', 154.6, 'baby', ['mama', 'mira', 'melchior', 'caspar', 'balthazar', 'joseph']], ['King', 183.9, 'baby', ['mama', 'kai']], ['King', 199.8, 'baby', ['mama', 'mira', 'kai']]]) {
    if (t < from || t > to) continue; for (let s = t - 3; s <= t; s += 0.25) S.pose(s, cam);
    for (const n of who) { const A = S.actors[n]; const e = S.gaze.eyeOrigin(n); const d = S.lookPoint(target, n, cam.position).sub(e).normalize(); const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
      const E = S.gaze.eye[n]; const f = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(Math.max(-8, Math.min(8, E.pitch)) * Math.PI / 180, Math.max(-10.5, Math.min(10.5, E.yaw)) * Math.PI / 180, 0, 'YXZ')).applyQuaternion(q);
      gaze.set(`${word}@${t} ${n}`, { v: f.angleTo(d) * 180 / Math.PI, t }); }
  }
  if (on('lip')) { const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engine/holy65-data.json'), 'utf8')); let voiced = 0, moving = 0, closedSing = 0; for (let i = 0; i < D.env60.length; i += 2) { const t = i / 60; if (t < from || t > to || !D.lines.some((l) => t >= l.start && t <= l.end)) continue; if (D.env60[i] < 0.3) continue; voiced++; const m = S.mouth(t); if (m && Math.max(...Object.values(m)) > 0.1) moving++; else closedSing++; }
    // gaps (>= 0.3 s from any line): the mouth must be shut; per line: the opening follows the voice envelope
    let gapN = 0, gapOpen = 0; const corr = []; const open = (t) => { const m = S.mouth(t); return m ? Math.max(0, ...Object.values(m)) : 0; };
    for (let t = Math.max(0, from); t < Math.min(to, 310); t += 1 / 30) if (!D.lines.some((l) => t > l.start - 0.3 && t < l.end + 0.3)) { gapN++; if (open(t) > 0.05) gapOpen++; }
    for (const l of D.lines) { if (l.start < from || l.end > to) continue; const a = [], b = []; for (let t = l.start; t < l.end; t += 1 / 30) { a.push(D.env60[Math.round((t + 0.04) * 60)] || 0); b.push(open(t)); } const mean = (x) => x.reduce((s, v) => s + v, 0) / x.length; const ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; a.forEach((v, i) => { n += (v - ma) * (b[i] - mb); da += (v - ma) ** 2; db += (b[i] - mb) ** 2; }); corr.push({ i: l.i, r: n / Math.sqrt(da * db || 1) }); }
    corr.sort((a, b) => a.r - b.r); console.log(`lip: gap frames ${gapN}, mouth open in ${gapOpen}; per-line correlation worst ${corr[0]?.r.toFixed(2)} (line ${corr[0]?.i}), median ${corr[corr.length >> 1]?.r.toFixed(2)}, ${corr.filter((c) => c.r < 0.5).length} below 0.5`);
    console.log(`lip: ${voiced} loud sung frames, mouth open on ${moving} (${(100 * moving / Math.max(1, voiced)).toFixed(1)} %)`); }
  const print = (title, m, limit, unit, cmp = (v) => v > limit) => { if (!m.size) return; console.log(`\n${title} (limit ${limit}${unit}; worst, at t)`); for (const [k, o] of [...m].sort((a, b) => b[1].v - a[1].v)) console.log(`  ${cmp(o.v) ? 'FAIL' : 'ok  '} ${k.padEnd(34)} ${o.v.toFixed(2)} @${o.t.toFixed(2)}`); };
  if (on('gaps')) print('palm gaps cm', gaps, 1.5, ' cm');
  if (on('soles')) print('soles cm (sink / float)', soles, 1.5, ' cm');
  if (on('turns')) print('body turn speed', turns, 95, ' deg/s');
  if (on('mouths')) print('listener mouths', mouths, 0.05, '');
  if (on('faces')) print('face weights', faces, 0.85, '');
  if (on('spacing')) print('head spheres overlap', new Map([...spacing].filter(([, o]) => o.v > 0)), 2, ' cm');
  if (on('gaze')) print('gaze off the named object', gaze, 12, ' deg');
  console.log(`\nsampled ${from}-${to} at ${fps} fps in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
