// Stage gates for episode 55 (one-stage film, so the shot.actors checkers do not reach it). Node only: no browser, no GPU.
// The real stage, set, beasts and cast GLBs are posed; every shot is sampled every 0.25 s through its own camera.
//   node projects/ep55-we-three-kings/checks/stage-check.mjs frame            framing, hidden faces, backs, foreground heads
//   node projects/ep55-we-three-kings/checks/stage-check.mjs solve 2,22,39    search a better camera for those rows (prints the values)
//   node projects/ep55-we-three-kings/checks/stage-check.mjs motion           walk speed, turn/head rate, palm speed, spacing, obstacles, foot slip
//   node projects/ep55-we-three-kings/checks/stage-check.mjs hands            hands in heads / bodies, mouths on the voice
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '..', '..', '..');
const client = path.join(root, 'client'); const tmp = path.join(os.tmpdir(), 'ep55-stage-check'); fs.mkdirSync(tmp, { recursive: true });
const slash = (p) => p.replace(/\\/g, '/');
const shotsFile = path.join(tmp, 'shots.json');
execFileSync('node', [path.join(here, '..', 'direction.mjs')], { env: { ...process.env, DRY: '1', DUMP: shotsFile }, stdio: 'ignore' });

fs.writeFileSync(path.join(tmp, 'stub-common.js'), `
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'node:fs';
export async function loadGLTF(url) {
  const buf = fs.readFileSync(${JSON.stringify(slash(path.join(root, 'storage')))} + url);
  return new Promise((res, rej) => new GLTFLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), '', res, rej));
}
export const loadTexture = () => new THREE.Texture();
`);
fs.writeFileSync(path.join(tmp, 'entry.js'), `
export * as THREE from 'three';
export { Kings1Stage, sings, KNEEL } from '${slash(path.join(client, 'src/engine/Kings1.js'))}';
export { NaturalStage } from '${slash(path.join(client, 'src/engine/Kings3Move.js'))}';
export { mouthTrackVoice } from '${slash(path.join(client, 'src/engine/Nick6Mouth.js'))}';
export { default as DATA } from '${slash(path.join(client, 'src/engine/kings1-data.json'))}';
`);
const esbuild = createRequire(path.join(client, 'package.json'))('esbuild');
await esbuild.build({ entryPoints: [path.join(tmp, 'entry.js')], bundle: true, platform: 'node', format: 'esm', outfile: path.join(tmp, 'out.mjs'), nodePaths: [path.join(client, 'node_modules')], logLevel: 'error',
  banner: { js: "import { createRequire as _cr } from 'node:module'; const require = _cr(import.meta.url);" },
  plugins: [{ name: 'stub', setup(b) { b.onResolve({ filter: /three-common\.js$/ }, () => ({ path: path.join(tmp, 'stub-common.js') })); } }] });

// a canvas and an image that answer everything with nothing: the set and the GLB textures only need to exist
const noop = () => new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : k in o && k !== 'name' && k !== 'length' ? o[k] : noop()), apply: () => noop(), set: () => true });
globalThis.self = globalThis;
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => noop() }), createElementNS: () => { const l = {}; return { style: {}, width: 4, height: 4, addEventListener(k, f) { l[k] = f; }, removeEventListener() {}, set src(v) { setTimeout(() => l.load?.call(this), 0); } }; } };
const { THREE, KNEEL, NaturalStage, Kings1Stage, sings, mouthTrackVoice, DATA } = await import(pathToFileURL(path.join(tmp, 'out.mjs')));

const SHOTS = JSON.parse(fs.readFileSync(shotsFile));
const REAL = process.env.REAL === '1'; // the v2 realism cast, beasts and baby (stage opt-in)
const S = await (process.env.MOVE === '1' ? NaturalStage : Kings1Stage).create({ real: REAL, soft: process.env.SOFT === '1', lively: process.env.LIVELY === '1', toon: process.env.TOON === '1', cute: process.env.CUTE === '1' }); // MOVE=1: the v3 movement
const scene = new THREE.Scene(); scene.add(S.group);
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 1200);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAMES = Object.keys(S.actors);
const SPEC = { melchior: [1.55, 0.30], caspar: [1.68, 0.27], balthazar: [1.62, 0.28], tobi: [1.0, 0.43], lila: [0.92, 0.45], mary: [1.5, 0.28], joseph: [1.64, 0.27] };
// real mode: head-to-height ratios as measured on the models
if (REAL) for (const n of NAMES) SPEC[n] = [SPEC[n][0], S.actors[n].headHalf / 0.53 / SPEC[n][0]];
const palm = (a, side) => a.pos(`${side}Hand`).lerp(a.pos(`${side}HandIndex1`), 0.9);
const K = ['melchior', 'caspar', 'balthazar']; const C = ['tobi', 'lila']; const P = ['mary', 'joseph']; const ALL = [...K, ...C, ...P];
/** who each row of the shot list is about (PLAN-C section 2); [name, from-time] = only after that second */
const SUBJECTS = {
  2: ['balthazar'], 4: ['tobi', 'balthazar'], 5: ['tobi'], 6: ['tobi'], 7: ['melchior'], 8: K, 9: K, 10: K, 11: ['tobi'], 13: ['tobi'], 14: ['tobi'],
  17: ['tobi'], 18: K, 19: ['tobi', 'melchior', 'caspar'], 20: ['balthazar'], 22: [...K, 'tobi'], 23: ['tobi'], 24: [...P, ['melchior', 65.3]], 25: ['melchior'], 26: ['melchior', ...P], 27: ['melchior'],
  28: ['melchior', 'mary'], 29: ['melchior'], 30: ['melchior', ...P], 31: P, 32: ['lila'], 33: C, 34: P, 35: C, 36: P, 37: ['caspar'], 38: ['caspar'], 39: ['caspar'], 40: ['caspar', ...P], 41: ['caspar'],
  42: [...P, 'melchior', 'caspar', ...C], 43: ['caspar'], 44: [...P, 'melchior', 'caspar'], 45: C, 46: [...P, 'melchior', 'caspar'], 47: P, 49: ['balthazar', 'caspar'], 50: ['tobi'], 51: [...P, 'melchior', 'caspar', ...C],
  52: ['balthazar'], 53: ['balthazar'], 54: ['balthazar'], 55: ['balthazar'], 56: [...P, 'balthazar'], 57: P, 58: [...P, 'balthazar', 'tobi'], 60: P, 61: K, 63: ALL, 64: ['caspar'], 65: ['melchior', 'caspar'], 66: C,
  68: C, 69: ['mary'], 70: C, 71: K, 73: ALL, 74: ALL, 75: P, 76: K, 77: C, 78: ALL, 79: P, 80: ALL, 81: C, 82: [...K, 'mary'], 83: K, 84: K, 85: ['tobi'], 86: ['lila', ...P], 87: K, 88: ['lila', ...P],
};
/** rows where a side or back view is the point of the shot: the angle allowed between the face and the lens */
const TURN = { 31: 185, 33: 110, 35: 100, 49: 100, 68: 100, 70: 115, 82: 110, 83: 120, 84: 100, 85: 95, 86: 100, 87: 110, 88: 110 };

const instanced = (o) => o.isInstancedMesh && o.count > 60;
let statics;
function collectStatics() {
  if (statics) return statics;
  statics = [];
  const actors = new Set(Object.values(S.actors).map((a) => a.holder));
  const walk = (o) => {
    if (actors.has(o)) return;
    if (o.isMesh && !instanced(o) && !/^(sky|mountains|ground|starfield|smoke)$/.test(o.name)) {
      const m = [].concat(o.material)[0];
      if (!(m.transparent && (m.opacity < 0.8 || m.isShaderMaterial || m.depthWrite === false))) statics.push(o);
    }
    for (const c of o.children) walk(c);
  };
  walk(S.group);
  return statics;
}
const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const ray = new THREE.Raycaster(); ray.camera = cam;
/** is the straight line from the lens to point p free of set, props and animals? */
function clearOfSet(o, p, live) {
  const d = p.clone().sub(o); const L = d.length(); ray.set(o, d.normalize()); ray.near = 0.05; ray.far = L - 0.03;
  return ray.intersectObjects(live, false).length === 0;
}
const segSphere = (o, p, c, r) => { const d = p.clone().sub(o); const L = d.length(); d.divideScalar(L); const s = c.clone().sub(o).dot(d); if (s < 0.05 || s > L - 0.04) return false; return d.multiplyScalar(s).add(o).distanceTo(c) < r; };

/** what the checks need of everybody at the posed moment */
function snapshot() {
  return NAMES.map((n) => {
    const a = S.actors[n]; const [h, hr] = SPEC[n]; const head = a.headPoint();
    const q = a.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(a.restQ.Head.clone().invert());
    const fwd = V(0, 0, 1).applyQuaternion(q); const up = V(0, 1, 0).applyQuaternion(q);
    const hips = a.pos('Hips'); const neck = a.pos('Neck');
    const balls = [{ c: head, r: h * hr * 0.43 }];
    for (let i = 0; i <= 4; i++) balls.push({ c: hips.clone().lerp(neck, i / 4), r: a.belly * 0.95 });
    for (const [x, y] of [['LeftUpLeg', 'LeftFoot'], ['RightUpLeg', 'RightFoot']]) { const p = a.pos(x); const f = a.pos(y); for (let i = 1; i <= 3; i++) balls.push({ c: p.clone().lerp(f, i / 4), r: h * 0.05 }); }
    const hands = ['Left', 'Right'].map((s) => ({ c: palm(a, s), r: h * 0.028 }));
    return { n, h, hr, head, fwd, up, hips, neck, balls, hands, visible: a.holder.visible, root: a.holder.position.clone() };
  });
}
function setCam(c, u, D, t0) {
  S.camera(cam, { camera: { kings: c }, start_override: t0 }, u, D);
}
/** framing of one subject head: cut (crosses the edge) / off / back / tiny; no rays */
function headFrame(q, turn) {
  const r = q.h * q.hr; const right = V().setFromMatrixColumn(cam.matrixWorld, 0); const camUp = V().setFromMatrixColumn(cam.matrixWorld, 1);
  const pr = (p) => p.clone().project(cam);
  const c = pr(q.head);
  const off = c.z > 1 || Math.abs(c.x) > 0.98 || Math.abs(c.y) > 0.98;
  const pts = [q.head.clone().addScaledVector(right, r * 0.42), q.head.clone().addScaledVector(right, -r * 0.42), q.head.clone().addScaledVector(camUp, r * 0.56), q.head.clone().addScaledVector(camUp, -r * 0.4)].map(pr);
  const cut = !off && pts.some((p) => Math.abs(p.x) > 0.995 || Math.abs(p.y) > 0.995);
  const to = cam.position.clone().sub(q.head); const f = q.fwd.clone(); to.y = 0; f.y = 0;
  const ang = f.angleTo(to) * 180 / Math.PI;
  const size = Math.abs(pts[2].y - pts[3].y) / 2; // share of the frame height
  return { off, cut, back: ang > turn, ang, size, c };
}
/** share of the face hidden (set, props, animals, other people, own hands) and of the chest */
function hidden(q, all, live) {
  const o = cam.position; const r = q.h * q.hr * 0.3;
  const right = V().setFromMatrixColumn(cam.matrixWorld, 0); const up = V().setFromMatrixColumn(cam.matrixWorld, 1); const toCam = o.clone().sub(q.head).normalize();
  const centre = q.head.clone().addScaledVector(toCam, q.h * q.hr * 0.42);
  const free = (p, own) => {
    for (const w of all) { if (!w.visible) continue; if (w === own) { for (const hd of w.hands) if (segSphere(o, p, hd.c, hd.r)) return false; continue; } for (const b of w.balls) if (segSphere(o, p, b.c, b.r)) return false; }
    return clearOfSet(o, p, live);
  };
  let face = 0; const F = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  for (const [x, y] of F) if (!free(centre.clone().addScaledVector(right, x * r).addScaledVector(up, y * r), q)) face++;
  let chest = 0;
  const mid = q.hips.clone().lerp(q.neck, 0.6);
  for (const x of [-1, 0, 1]) { const p = mid.clone().addScaledVector(right, x * q.h * 0.06).addScaledVector(toCam, q.h * 0.12); let ok = clearOfSet(o, p, live); if (ok) for (const w of all) if (w.visible && w !== q && w.balls.some((b) => segSphere(o, p, b.c, b.r))) { ok = false; break; } if (!ok) chest++; }
  return { face: face / F.length, chest: chest / 3 };
}
/** heads that are not the subject yet fill the picture or sit at the lens */
function foreground(all, subj) {
  let worst = null;
  for (const w of all) {
    if (!w.visible || subj.includes(w.n)) continue;
    const c = w.head.clone().project(cam); const d = cam.position.distanceTo(w.head);
    const rad = (w.h * w.hr * 0.5) / (d * Math.tan(cam.fov * Math.PI / 360)); // head radius in half-frame heights
    const inside = c.z < 1 && Math.abs(c.x) < 1 + rad / 1.78 && Math.abs(c.y) < 1 + rad;
    const cutOff = Math.abs(c.x) > 1 - rad / 1.78 || Math.abs(c.y) > 1 - rad;
    const to = cam.position.clone().sub(w.head); to.y = 0; const f = w.fwd.clone(); f.y = 0; const back = f.angleTo(to) > 1.75;
    if (inside && (rad > 0.33 || d < 1.2) && (cutOff || back)) worst = w.n;
  }
  return worst;
}
const rowOf = (shot) => +shot.title.split(' ')[0];
const samples = (q) => { const out = []; for (let t = q.start_override + 0.04; t < q.end_override - 0.05; t += 0.25) out.push(t); out.push(q.end_override - 0.05); return out; };
const subjectsAt = (row, t) => (SUBJECTS[row] || []).map((s) => (Array.isArray(s) ? (t >= s[1] ? s[0] : null) : s)).filter(Boolean);

function judge(row, t, all, live, rays = true) {
  const subj = subjectsAt(row, t); const out = { score: 0, bad: [] };
  const add = (w, what, n) => { out.score += w; out.bad.push(`${what}:${n}`); };
  for (const n of subj) {
    const q = all.find((x) => x.n === n); if (!q.visible) continue;
    const f = headFrame(q, TURN[row] || 80);
    if (f.off) { add(1.3, 'off', n); continue; }
    if (f.cut) add(1.0, 'cut', n);
    if (f.back && !(n === 'mary' && f.ang < 105)) add(0.7, 'back', n); // Mary bends to the manger: a profile is right
    if (rays) { const h = hidden(q, all, live); if (h.face > 0.25) add(0.4 + h.face, 'hid', n); if (h.chest > 0.6 && !(row === 32 || n === 'mary' || n === 'joseph')) add(0.3, 'chest', n); }
  }
  // a stable post standing across the middle of the picture, in front of the people the shot is about
  const far = Math.min(...subj.map((n) => cam.position.distanceTo(all.find((x) => x.n === n).head)));
  if (subj.length) for (const x of [-44, -36]) if ([0.4, 1.1, 1.8].some((y) => { const w = V(x, y, -1.6); const c = w.clone().project(cam); return c.z < 1 && Math.abs(c.x) < 0.6 && Math.abs(c.y) < 1 && cam.position.distanceTo(w) < far; })) add(0.6, 'post', x === -44 ? 'W' : 'E');
  const fg = foreground(all, subj); if (fg && subj.length) add(0.8, 'fg', fg);
  return out;
}
const poseAt = (t) => {
  S.set.update(t);
  S.pose(t, cam); S.group.updateMatrixWorld(true);
  return snapshot();
};

const mode = process.argv[2] || 'frame';
const t0 = Date.now();
if (mode === 'frame') {
  let total = 0; let nbad = 0; const per = [];
  const only = process.argv[3]?.split(',').map(Number);
  for (const q of SHOTS) {
    const row = rowOf(q); if (!SUBJECTS[row] || (only && !only.includes(row))) continue;
    const D = q.end_override - q.start_override; const count = {}; let n = 0; let bad = 0;
    for (const t of samples(q)) {
      setCam(q.camera.kings, t - q.start_override, D, q.start_override);
      const all = poseAt(t); const live = collectStatics().filter(shown);
      const r = judge(row, t, all, live); n++; if (r.bad.length) bad++; for (const b of r.bad) count[b] = (count[b] || 0) + 1;
    }
    total += n; nbad += bad;
    const list = Object.entries(count).filter(([, v]) => v / n >= 0.15).map(([k, v]) => `${k} ${Math.round(v / n * 100)}%`);
    if (list.length) per.push(`row ${row} (${q.start_override}s): ${list.join(', ')}`);
  }
  console.log(per.join('\n'));
  console.log(`FRAME: ${nbad}/${total} samples with a fault (${(100 * nbad / total).toFixed(1)}%), ${per.length} rows with a fault in >=15% of the shot`);
}

if (mode === 'solve') {
  const rows = process.argv[3].split(',').map(Number);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const span = (a) => (rnd() * 2 - 1) * a;
  const r2 = (v) => v.map((x) => Math.round(x * 100) / 100);
  for (const row of rows) {
    const q = SHOTS.find((s) => rowOf(s) === row); const c = q.camera.kings; const D = q.end_override - q.start_override;
    const from = V(...c.from); const look = V(...c.look); const rel = from.clone().sub(look);
    const dist = Math.hypot(rel.x, rel.z); const az = Math.atan2(rel.x, rel.z);
    const make = (p) => {
      const a = az + p.az; const d = dist * p.k; const side = V(Math.cos(a), 0, -Math.sin(a));
      const nl = look.clone().addScaledVector(side, p.ls); nl.y += p.ly;
      const nf = V(nl.x + Math.sin(a) * d, from.y + p.dy, nl.z + Math.cos(a) * d);
      const df = nf.clone().sub(from); const dl = nl.clone().sub(look);
      const out = { ...c, from: r2(nf.toArray()), look: r2(nl.toArray()), fov: Math.round((c.fov + p.fov) * 10) / 10 };
      if (c.to) out.to = r2(V(...c.to).add(df).toArray());
      if (c.look2) out.look2 = r2(V(...c.look2).add(dl).toArray());
      if (c.fov2) out.fov2 = Math.round((c.fov2 + p.fov) * 10) / 10;
      return out;
    };
    const cost = (p) => Math.abs(p.az) * 0.12 + Math.abs(Math.log(p.k)) * 0.35 + Math.abs(p.dy) * 0.2 + (Math.abs(p.ls) + Math.abs(p.ly)) * 0.12 + Math.abs(p.fov) * 0.012;
    const zero = { az: 0, k: 1, dy: 0, ls: 0, ly: 0, fov: 0 };
    let cands = [zero];
    for (let i = 0; i < 2500; i++) {
      const s = i < 1200 ? 0.45 : 1;
      cands.push({ az: span(1.2 * s), k: Math.exp(span(0.45 * s)), dy: span(0.7 * s), ls: span(1.3 * s), ly: span(0.6 * s), fov: Math.round(span(9 * s)) });
    }
    cands = cands.filter((p) => { const f = c.fov + p.fov; return f >= 26 && f <= 48 && from.y + p.dy >= 0.35; }).map((p) => ({ p, cam: make(p), score: cost(p) }));
    const all = samples(q); const times = all.filter((_, i) => i % Math.max(1, Math.floor(all.length / 7)) === 0 || i === all.length - 1);
    // 1: framing only (cheap), 2: rays for the best ones
    for (const t of times) {
      setCam(c, t - q.start_override, D, q.start_override); const people = poseAt(t);
      for (const k of cands) { setCam(k.cam, t - q.start_override, D, q.start_override); k.score += judge(row, t, people, null, false).score / times.length; }
    }
    cands.sort((a, b) => a.score - b.score); const best = [cands.find((k) => k.p === zero), ...cands.slice(0, 90)];
    for (const k of best) k.full = cost(k.p);
    for (const t of times) {
      setCam(c, t - q.start_override, D, q.start_override); const people = poseAt(t); const live = collectStatics().filter(shown);
      for (const k of best) {
        setCam(k.cam, t - q.start_override, D, q.start_override); const r = judge(row, t, people, live, true); k.full += r.score / times.length; (k.bad ||= []).push(...r.bad);
        // the lens must be out in the open: nothing within half a metre
        for (const dir of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) { ray.set(cam.position, V(...dir)); ray.near = 0; ray.far = 0.35; if (ray.intersectObjects(live, false).length) k.full += 0.3 / times.length; }
      }
    }
    const was = best[0]; best.sort((a, b) => a.full - b.full); const k = best[0];
    console.log(JSON.stringify({ row, was: +was.full.toFixed(2), now: +k.full.toFixed(2), cam: k.cam, left: [...new Set(k.bad)] }));
  }
}

// planted: (natural movement) how far a foot that the gait holds on the ground really travels; probe: one person around one time
if (mode === 'planted') {
  const prev = {}; const worst = {};
  for (let f = 30; f <= 269 * 60; f++) {
    const t = f / 60; S.pose(t, cam);
    for (const n of NAMES) for (const s of ['Left', 'Right']) {
      const a = S.actors[n]; const g = S.gaits[n].at(t).feet[s]; const p = a.pos(`${s}Foot`); const k = n + s; const q = prev[k];
      const down = g.lift < 0.001 && g.pitch < 0.02 && !(KNEEL[n] || []).some(([x, y]) => t > x - 0.1 && t < y + 2) && !(n === 'mary' && t > 155 && t < 171) && !(t > 179 && t < 188) && !(t > 221.8 && t < 238); // kneeling and sitting move a foot on purpose
      if (q && down && q.down && Math.hypot(g.x - q.gx, g.z - q.gz) < 1e-5) { const v = Math.hypot(p.x - q.p.x, p.z - q.p.z) * 60; if (!worst[n] || v > worst[n][0]) worst[n] = [+v.toFixed(2), +t.toFixed(2)]; }
      prev[k] = { p, down, gx: g.x, gz: g.z };
    }
  }
  console.log('PLANTED foot travel m/s', JSON.stringify(worst));
}

if (mode === 'probe') {
  const n = process.argv[3]; const at = +process.argv[4];
  for (let t = at - 0.2; t <= at + 0.2; t += 1 / 30) { S.pose(t, cam); const a = S.actors[n]; const e = new THREE.Euler().setFromQuaternion(a.b.Head.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); const L = S.lookTarget(a, t, cam.position.clone()).sub(a.headPoint()); console.log('look', (Math.atan2(L.x, L.z) * 57.3).toFixed(1), (Math.atan2(L.y, Math.hypot(L.x, L.z)) * 57.3).toFixed(1), 'neckq', a.b.Neck.quaternion.toArray().map((v) => v.toFixed(2)).join(' '), 'spine2', a.b.Spine2.quaternion.toArray().map((v) => v.toFixed(2)).join(' '));
    console.log(t.toFixed(3), 'head', (e.y * 57.3).toFixed(1), (e.x * 57.3).toFixed(1), (e.z * 57.3).toFixed(1), 'body', (a.holder.rotation.y * 57.3).toFixed(1), JSON.stringify((({ head, chest, speed }) => ({ head, chest, speed }))(S.gaits?.[n].at(t) || {}))); }
}

// sticks: bone positions of one person over a stretch of film, for a plot of the movement (no GPU): sticks <name> <from> <to> <n>
if (mode === 'sticks') {
  const [n, a0, b0, count] = [process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6]];
  const bones = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
  const out = [];
  for (let i = 0; i < count; i++) { const t = a0 + (b0 - a0) * i / (count - 1); S.pose(t, cam); const a = S.actors[n]; out.push({ t, yaw: a.holder.rotation.y, root: a.holder.position.toArray(), b: Object.fromEntries(bones.map((k) => [k, a.pos(k).toArray()])) }); }
  fs.writeFileSync(process.env.OUT, JSON.stringify(out));
}

if (mode === 'motion') {
  const dt = 1 / 30; const prev = {}; const max = {}; const note = (k, v, t) => { if (!max[k] || v > max[k][0]) max[k] = [+v.toFixed(2), +t.toFixed(2)]; };
  const near = {}; const obs = {}; const slip = {};
  const cuts = SHOTS.map((s) => s.start_override); const atCut = (t) => cuts.some((c) => Math.abs(t - c) < 0.05);
  for (let f = 0; f <= 269.3 * 30; f++) {
    const t = f * dt; let k = SHOTS.findIndex((s) => t < s.end_override - 1e-6); if (k < 0) k = SHOTS.length - 1; const q = SHOTS[k];
    setCam(q.camera.kings, t - q.start_override, q.end_override - q.start_override, q.start_override); S.pose(t, cam);
    for (const n of NAMES) {
      const a = S.actors[n];
      const cur = { root: a.holder.position.clone(), yaw: a.holder.rotation.y, q: a.b.Head.getWorldQuaternion(new THREE.Quaternion()), L: palm(a, 'Left'), R: palm(a, 'Right'), fl: a.pos('LeftFoot'), fr: a.pos('RightFoot') };
      const p = prev[n];
      if (p && t > 1 && !atCut(t) && Math.abs(t - 41.4) > 0.1 && Math.abs(t - 51.8) > 0.1) {
        const v = Math.hypot(cur.root.x - p.root.x, cur.root.z - p.root.z) / dt; note(`walk ${n}`, v, t);
        note(`turn ${n}`, Math.abs(Math.atan2(Math.sin(cur.yaw - p.yaw), Math.cos(cur.yaw - p.yaw))) / dt * 180 / Math.PI, t);
        note(`head ${n}`, 2 * Math.acos(Math.min(1, Math.abs(cur.q.dot(p.q)))) / dt * 180 / Math.PI, t);
        note(`palm ${n}`, Math.max(cur.L.distanceTo(p.L), cur.R.distanceTo(p.R)) / dt - v, t);
        // a foot that stays on the ground must not move
        for (const s of ['fl', 'fr']) { const lift = Math.max(cur[s].y, p[s].y) - a.ankle - S.ground(cur[s].x, cur[s].z); if (lift < 0.004) note(`slip ${n}`, Math.hypot(cur[s].x - p[s].x, cur[s].z - p[s].z) / dt, t); }
      }
      prev[n] = cur;
    }
    if (f % 6 === 0) {
      const L = [...NAMES.filter((n) => S.actors[n].holder.visible).map((n) => [n, S.actors[n].holder.position]), ...Object.entries(S.beasts).filter(([, b]) => b.beast.group.visible).map(([n, b]) => [n, b.beast.group.position])];
      for (let i = 0; i < L.length; i++) {
        for (let j = i + 1; j < L.length; j++) { const d = Math.hypot(L[i][1].x - L[j][1].x, L[i][1].z - L[j][1].z); const key = `${L[i][0]}-${L[j][0]}`; if (d < 0.45 && (!near[key] || d < near[key][0])) near[key] = [+d.toFixed(2), +t.toFixed(1)]; }
        if (!SPEC[L[i][0]] || t < 22) continue;
        for (const o of S.set.OBSTACLES) { const p = L[i][1]; const d = o.r != null ? Math.hypot(p.x - o.x, p.z - o.z) - o.r : Math.hypot(Math.max(o.x0 - p.x, 0, p.x - o.x1), Math.max(o.z0 - p.z, 0, p.z - o.z1)); const key = `${L[i][0]}@${o.name}`; if (d < 0.14 && (!obs[key] || d < obs[key][0])) obs[key] = [+d.toFixed(2), +t.toFixed(1)]; }
      }
    }
  }
  for (const kind of ['walk', 'turn', 'head', 'palm', 'slip']) console.log(kind.toUpperCase(), NAMES.map((n) => { const v = max[`${kind} ${n}`]; return v ? `${n} ${v[0]}@${v[1]}` : `${n} -`; }).join('  '));
  console.log('SPACING <0.45 m', JSON.stringify(near));
  console.log('OBSTACLES <0.14 m', JSON.stringify(obs));
}

if (mode === 'hands') {
  // a wrist, palm or finger tip inside a head (own or another's) or deep inside another's body; a gift held in the face
  const inHead = {}; const inBody = {}; let n = 0;
  for (let t = 0; t < 269.3; t += 0.1) {
    S.pose(t, { position: V(-40, 2, 7) }); const all = snapshot().filter((q) => q.visible); n++;
    for (const q of all) {
      const a = S.actors[q.n];
      for (const side of ['Left', 'Right']) for (const bone of [`${side}Hand`, `${side}HandIndex1`, `${side}HandIndex3`]) {
        if (!a.b[bone]) continue; const p = a.pos(bone);
        for (const w of all) {
          const r = w.h * w.hr * 0.34; const d = p.distanceTo(w.head);
          if (d < r) { const k = `${q.n} ${side} in ${w.n} head`; inHead[k] ||= { n: 0, cm: 0, t }; inHead[k].n++; if ((r - d) * 100 > inHead[k].cm) Object.assign(inHead[k], { cm: (r - d) * 100, t }); }
          if (w !== q) { const br = S.actors[w.n].belly * 0.6; for (let i = 1; i <= 3; i++) { const c = w.hips.clone().lerp(w.neck, i / 4); if (p.distanceTo(c) < br) { const k = `${q.n} in ${w.n} body`; inBody[k] ||= { n: 0, t }; inBody[k].n++; } } }
        }
      }
    }
  }
  const fmt = (o) => Object.entries(o).filter(([, v]) => v.n >= 2).map(([k, v]) => `${k}: ${(v.n / 10).toFixed(1)} s${v.cm ? `, ${v.cm.toFixed(1)} cm` : ''} @${v.t.toFixed(1)}`).join('\n') || 'none';
  console.log(`HAND-HEAD (${n} samples at 10 fps)\n${fmt(inHead)}`);
  console.log(`HAND-BODY\n${fmt(inBody)}`);
  // lips: correlation of the drawn jaw with the voice over each singer's lines, and mouths shut when the voice is silent
  const mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1.15 });
  for (const who of NAMES) {
    const M = []; const E = []; let silentOpen = 0; let sungShut = 0; let sung = 0;
    for (let t = 0; t < 269.3; t += 1 / 30) {
      if (!sings(who, t)) continue;
      const env = DATA.env60[Math.round((t + 0.02) * 60)] || 0; const m = mouth(t)?.jawOpen || 0; M.push(m); E.push(env);
      if (env < 0.05 && m > 0.08) silentOpen++; if (env > 0.35) { sung++; if (m < 0.05) sungShut++; }
    }
    const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length; const mm = mean(M); const me = mean(E);
    const cov = mean(M.map((v, i) => (v - mm) * (E[i] - me))); const corr = cov / Math.sqrt(mean(M.map((v) => (v - mm) ** 2)) * mean(E.map((v) => (v - me) ** 2)));
    console.log(`LIPS ${who}: corr ${corr.toFixed(2)}, shut while loud ${(100 * sungShut / sung).toFixed(1)}%, open in silence ${silentOpen} frames of ${M.length}`);
  }
  // the morph that reaches the face mesh (a broken name would leave the mouth still)
  for (const who of NAMES) {
    let peak = 0; for (let t = 0; t < 269.3; t += 0.2) { if (!sings(who, t)) continue; S.pose(t, { position: V(-40, 2, 7) }); S.actors[who].obj.traverse((o) => { const i = o.morphTargetDictionary?.jawOpen; if (i != null) peak = Math.max(peak, o.morphTargetInfluences[i]); }); }
    console.log(`JAW ${who}: peak ${peak.toFixed(2)} on the mesh`);
  }
}
console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(0);
