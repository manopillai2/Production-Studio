// v2b-dogcat: COPY of v2/animals/animals-check.mjs with only the dog and kitten (the beasts' rig changed under another stream at 18:23 and broke beastRig)
// Ep 61 v2 (stream ANIMALS, 17 Dec 2026): per-frame measurement of the four animals over the whole film (node, the real stage,
// no browser, no server). Biscuit (dog), Pepper (kitten), the lamb, the cow.
//   contact : every paw / hoof sole (lowest skinned vertex of the paw meshes; the beasts' leg.contact point and hoof meshes) vs the
//             SUPPORT surface under it (ground() + the set's basket hay, nest straw pad, stall floor: a height field ray-cast from the
//             set meshes once). Supported = the foot is meant to bear weight (walk stance, standing, sitting). cm, + = hovering, - = in it
//   belly   : lying / curled / resting animals: lowest body vertex vs the support (cm)
//   slide   : horizontal travel of a planted foot within one stance (cm; planted = sole within 1.5 cm of the support and moving < 3 cm/frame)
//   head    : head yaw / pitch relative to the chest (pets) or body (beasts), deg; yaw speed deg/s (p99 and max)
//   breath  : flank width (left-right) and back height signals in still windows: rate / min (upward crossings of the detrended
//             signal), peak-to-peak mm (median of 6 s windows)
//   sync    : correlation of the animals' head-yaw speeds (idle variety); periodicity (autocorrelation peak of head yaw at 2-20 s lag)
//   screen  : frames the animal is inside the shot camera's frustum (a defect off screen is reported, but marked off screen)
//   node animals-check.mjs [--from s] [--to s] [--fps 24] [--json out.json]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const PROJ = path.resolve(HERE, '../..');
const { load61 } = await import(pathToFileURL(path.join(PROJ, 'check.mjs')).href);
const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const FROM = +opt('--from', 0), TO = +opt('--to', 288.9), FPS = +opt('--fps', 24); const OUT = opt('--json');
const { S, THREE } = await load61({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const shots = JSON.parse(fs.readFileSync(path.join(PROJ, 'shots.json'), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
const shotAt = (t) => { for (const s of shots) if (t >= s.start_override && t < s.end_override) return s; return shots.at(-1); };

// ------------------------------------------------------------------ support height field from the set meshes
const skip = new Set([S.dog.holder, S.kitten.holder, S.lamb.group, S.cow.group, S.baby.group, S.doves.group, ...Object.values(S.actors).map((a) => a.holder), ...Object.values(S.gifts).map((g) => g.group)]);
S.pose(0); S.group.updateMatrixWorld(true);
const setMeshes = []; (function walk(o) { if (skip.has(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible !== false) { const m = [].concat(o.material)[0]; if (m && !m.transparent && !m.wireframe) setMeshes.push(o); } for (const c of o.children) walk(c); })(S.group);
const REG = { basket: [-2.75, -2.05, -4.95, -4.25], nest: [-3.1, -1.3, -7.5, -5.6], stall: [1.9, 3.9, -8.4, -6.3] }; const STEP = 0.02; const HF = {};
const rc = new THREE.Raycaster(); rc.far = 0.6;
for (const [k, [x0, x1, z0, z1]] of Object.entries(REG)) {
  const box = new THREE.Box3(V(x0 - 0.05, -0.2, z0 - 0.05), V(x1 + 0.05, 0.5, z1 + 0.05)); const cand = setMeshes.filter((m) => { const b = new THREE.Box3().setFromObject(m); return b.intersectsBox(box) && !/sky|beam/.test(m.name); });
  const nx = Math.round((x1 - x0) / STEP) + 1, nz = Math.round((z1 - z0) / STEP) + 1; const H = new Float32Array(nx * nz);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * STEP, z = z0 + j * STEP; rc.set(V(x, 0.45, z), V(0, -1, 0)); const hit = rc.intersectObjects(cand, false)[0]; H[i * nz + j] = Math.max(S.ground(x, z), hit ? hit.point.y : -9); }
  HF[k] = { x0, z0, nx, nz, H, n: cand.length };
}
const support = (x, z) => { for (const h of Object.values(HF)) { const i = Math.round((x - h.x0) / STEP), j = Math.round((z - h.z0) / STEP); if (i >= 0 && j >= 0 && i < h.nx && j < h.nz) return h.H[i * h.nz + j]; } return S.ground(x, z); };

// ------------------------------------------------------------------ what to read on each animal
const legRe = { FL: /Leftfront(paw|pad|toe)/, FR: /Rightfront(paw|pad|toe)/, RL: /Leftrear(paw|pad|toe)/, RR: /Rightrear(paw|pad|toe)/ };
const _v = V();
function skinPts(mesh, idx) { const out = []; for (const i of idx) { mesh.getVertexPosition(i, _v); out.push(_v.clone().applyMatrix4(mesh.matrixWorld)); } return out; }
function bandIdx(mesh, test) { const P = mesh.geometry.attributes.position; const r = []; for (let i = 0; i < P.count; i++) if (test(P.getX(i), P.getY(i), P.getZ(i))) r.push(i); return r; }
function petRig(A, name) {
  const legs = {}; for (const [k, re] of Object.entries(legRe)) { legs[k] = []; A.obj.traverse((o) => { if (o.isSkinnedMesh && re.test(o.name)) legs[k].push({ m: o, idx: [...Array(o.geometry.attributes.position.count).keys()].filter((i) => i % 2 === 0) }); }); }
  const body = []; A.obj.traverse((o) => { if (o.isSkinnedMesh && /^m_(body|belly)$/.test(o.name)) body.push({ m: o, idx: [...Array(o.geometry.attributes.position.count).keys()].filter((i) => i % 3 === 0) }); });
  // flank: the m_body vertices in the band round the mid-trunk (rest frame), its extreme left / right and the top
  const mb = body.find((b) => b.m.name === 'm_body').m; const P = mb.geometry.attributes.position; A.reset(); A.holder.updateMatrixWorld(true);
  const zc = (A.restPos.Chest.z + A.restPos.Hips.z) / 2; const band = []; for (let i = 0; i < P.count; i++) { mb.getVertexPosition(i, _v); const w = A.holder.worldToLocal(_v.clone().applyMatrix4(mb.matrixWorld)); if (Math.abs(w.z - zc) < 0.015 && w.y > 0.08) band.push([i, w]); }
  const by = (f) => band.reduce((a, b) => (f(b[1]) > f(a[1]) ? b : a))[0];
  return { name, kind: 'pet', A, legs, body, flank: { m: mb, L: by((w) => w.x), R: by((w) => -w.x), T: by((w) => w.y) } };
}
function beastRig(B, name) {
  const b = B.beast; const legs = {}; for (const [k, L] of Object.entries(b.legs)) { const meshes = []; L.F.traverse((o) => { if (o.isMesh) meshes.push(o); }); legs[k] = { L, meshes }; }
  const sm = b.skinMesh; const P = sm.geometry.attributes.position; const zc = name === 'cow' ? -0.08 : -0.035; const yc = name === 'cow' ? 0.8 : 0.245;
  const band = bandIdx(sm, (x, y, z) => Math.abs(z - zc) < (name === 'cow' ? 0.04 : 0.012) && Math.abs(y - yc) < (name === 'cow' ? 0.5 : 0.15));
  const by = (f) => band.reduce((a, i) => (f(i) > f(a) ? i : a));
  const low = bandIdx(sm, (x, y, z) => Math.abs(x) < (name === 'cow' ? 0.25 : 0.08) && z > (name === 'cow' ? -0.55 : -0.14) && z < (name === 'cow' ? 0.5 : 0.07) && y < yc).filter((i, n) => n % 2 === 0);
  return { name, kind: 'beast', B, legs, sm, low, all: [...Array(P.count).keys()].filter((i) => i % 4 === 0), flank: { m: sm, L: by((i) => P.getX(i)), R: by((i) => -P.getX(i)), T: by((i) => P.getY(i)) } };
}
const R = [petRig(S.dog, 'dog'), petRig(S.kitten, 'kitten')];
// head relative to the trunk
const qi = (q) => q.clone().invert();
function headAngles(r) {
  let f, frame;
  if (r.kind === 'pet') { const A = r.A; f = V(0, 0, 1).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(qi(A.restQ.Head))); frame = A.b.Chest.getWorldQuaternion(new THREE.Quaternion()).multiply(qi(A.restQ.Chest)); }
  else { const b = r.B.beast; f = V(0, 0, 1).applyQuaternion(b.head.getWorldQuaternion(new THREE.Quaternion())); frame = b.body.getWorldQuaternion(new THREE.Quaternion()); }
  f.applyQuaternion(qi(frame)); return { yaw: Math.atan2(f.x, f.z) * 180 / Math.PI, pitch: -Math.atan2(f.y, Math.hypot(f.x, f.z)) * 180 / Math.PI };
}
function rootOf(r) { return r.kind === 'pet' ? r.A.holder.position.clone() : r.B.group.children[0].getWorldPosition(V()); }
function center(r) { return r.kind === 'pet' ? r.A.holder.position.clone().add(V(0, 0.2, 0)) : r.B.group.children[0].getWorldPosition(V()).add(V(0, r.name === 'cow' ? 0.8 : 0.25, 0)); }

// ------------------------------------------------------------------ the frames
const frust = new THREE.Frustum(); const m4 = new THREE.Matrix4();
const ser = Object.fromEntries(R.map((r) => [r.name, { t: [], yaw: [], pitch: [], width: [], top: [], moving: [], on: [], state: [] }]));
const acc = Object.fromEntries(R.map((r) => [r.name, { sole: [], belly: [], stances: [], openSt: {} }]));
const t0 = Date.now(); const N = Math.floor((TO - FROM) * FPS) + 1; let prevRoot = {};
for (let fi = 0; fi < N; fi++) {
  const t = +(FROM + fi / FPS).toFixed(4); const sh = shotAt(t); S.camera(cam, sh, t - sh.start_override, sh.end_override - sh.start_override); cam.aspect = 16 / 9; cam.updateProjectionMatrix();
  S.pose(t, cam); frust.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const r of R) {
    const s = ser[r.name], a = acc[r.name]; const root = rootOf(r); const mv = prevRoot[r.name] ? Math.hypot(root.x - prevRoot[r.name].x, root.z - prevRoot[r.name].z) * FPS : 0; prevRoot[r.name] = root;
    const on = frust.intersectsSphere(new THREE.Sphere(center(r), r.name === 'cow' ? 1.0 : 0.3)); const h = headAngles(r);
    // posture state: what the stage says (v2: A.petState / beast.v2State), else the v1 timings
    let lying = 0; let stanceOf = () => true;
    const st = r.kind === 'pet' ? r.A.petState : r.B.v2State;
    if (st) { lying = st.lying; if (st.stance) stanceOf = (k) => st.stance[k]; }
    else {
      if (r.name === 'dog') { lying = Math.min(1, Math.max(0, (t - 149.8) / 1.2)) * (t > 233.66 && t < 238 ? 0 : 1); const p = S.dogPath.at(t); if (p.walk.k > 1e-3) { const C = 0.23; const ph = { FL: 0, RR: 0, FR: 0.5, RL: 0.5 }; stanceOf = (k) => ((((p.walk.dist / C + ph[k]) % 1) + 1) % 1) < 0.58; } }
      if (r.name === 'kitten') lying = 1;
      if (r.name === 'lamb') lying = (t < 184.5 || t > 209) ? 1 : 0;
    }
    if (r.kind === 'beast') { const walking = r.name === 'lamb' && (S.lambPath.at(t).walk.k > 0.01 || (t > 185.8 && t < 189.2)); stanceOf = (k) => !walking || r.legs[k].L.stance; }
    // flank
    const fm = r.flank.m; const [pL, pR, pT] = skinPts(fm, [r.flank.L, r.flank.R, r.flank.T]); const up = r.kind === 'pet' ? V(0, 1, 0).applyQuaternion(r.A.holder.quaternion) : V(0, 1, 0);
    s.t.push(t); s.yaw.push(h.yaw); s.pitch.push(h.pitch); s.width.push(pL.distanceTo(pR) * 1000); s.top.push(pT.clone().sub(root).dot(up) * 1000); s.moving.push(mv > 0.02 ? 1 : 0); s.on.push(on ? 1 : 0); s.state.push(lying);
    // feet
    const feet = [];
    if (r.kind === 'pet') for (const [k, list] of Object.entries(r.legs)) { let lo = null; for (const { m, idx } of list) for (const p of skinPts(m, idx)) if (!lo || p.y < lo.y) lo = p; const bone = r.A.pos({ FL: 'FrontPawL', FR: 'FrontPawR', RL: 'RearPawL', RR: 'RearPawR' }[k]); feet.push({ k, lo, ref: bone }); }
    else for (const [k, { L, meshes }] of Object.entries(r.legs)) { let lo = L.contact.getWorldPosition(V()); for (const m of meshes) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { const p = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m.matrixWorld); if (p.y < lo.y) lo = p; } } feet.push({ k, lo, ref: L.contact.getWorldPosition(V()) }); }
    for (const f of feet) {
      const g = support(f.lo.x, f.lo.z); const d = (f.lo.y - g) * 100; const supported = (r.kind === 'beast' || lying < 0.5) && stanceOf(f.k);
      if (supported) a.sole.push({ t, k: f.k, d, on, mv });
      // slide: horizontal travel of the foot within one planted run (planted = the rig's stance)
      const key = f.k; const o = a.openSt[key];
      if (supported) { if (!o) a.openSt[key] = { t0: t, p0: f.ref.clone(), max: 0, on }; else { o.max = Math.max(o.max, Math.hypot(f.ref.x - o.p0.x, f.ref.z - o.p0.z) * 100); o.on = o.on || on; o.t1 = t; } }
      else if (o) { a.stances.push({ k: key, t0: o.t0, t1: o.t1 ?? o.t0, slide: o.max, on: o.on }); delete a.openSt[key]; }
    }
    // lying: the closest approach of the whole body to the support (min of vertex y - support under it; < 0 = in it, > 0 = floating)
    if (lying >= 0.5) { let gap = 9; const pts = r.kind === 'pet' ? [...r.body, ...Object.values(r.legs).flat()].flatMap(({ m, idx }) => skinPts(m, idx)) : skinPts(r.sm, r.name === 'lamb' ? r.low : r.all); // the lamb lying: its belly band (the skin's sole sits under the hoof meshes)
      for (const p of pts) { const g = support(p.x, p.z); if (r.name === 'kitten' && g > 0.14) continue; gap = Math.min(gap, p.y - g); } a.belly.push({ t, d: gap * 100, on }); }
    // the kitten against the basket's inner wall (wicker rings r 0.217-0.018 = 0.199 inside, up to y 0.23): cm past the wall (+ = in it)
    if (r.name === 'kitten') { let w = -9; for (const { m, idx } of [...r.body, ...Object.values(r.legs).flat()]) for (const p of skinPts(m, idx)) if (p.y < 0.23) w = Math.max(w, Math.hypot(p.x + 2.4, p.z + 4.6) - 0.199); (a.wall ??= []).push({ t, d: w * 100, on }); }
    if (r.name === 'lamb') { const n = r.B.nosePoint; (a.nose ??= []).push({ t, d: (n.y - support(n.x, n.z)) * 100, on }); }
  }
  if (fi % 480 === 0) console.error(`t ${t.toFixed(1)}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
for (const r of R) { const a = acc[r.name]; for (const [k, o] of Object.entries(a.openSt)) a.stances.push({ k, t0: o.t0, t1: o.t1 ?? o.t0, slide: o.max, on: o.on }); }

// ------------------------------------------------------------------ summaries
const q = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const r1 = (x) => (x == null ? null : +x.toFixed(1));
const ranges = (rows, bad, gap = 1) => { const out = []; for (const x of rows) { if (!bad(x)) continue; const l = out.at(-1); if (l && x.t - l.to <= gap) { l.to = x.t; l.worst = Math.abs(x.d) > Math.abs(l.worst) ? x.d : l.worst; l.on = l.on || x.on; } else out.push({ from: x.t, to: x.t, worst: x.d, on: x.on }); } return out.map((x) => ({ from: r1(x.from), to: r1(x.to), worstCm: r1(x.worst), onScreen: x.on })); };
function breath(s) {
  // still windows of >= 8 s; detrend with a 4 s moving average; upward zero crossings
  const res = []; const n = s.t.length; let i = 0;
  while (i < n) { if (s.moving[i]) { i++; continue; } let j = i; while (j < n && !s.moving[j]) j++; if (s.t[j - 1] - s.t[i] >= 8) res.push([i, j]); i = j + 1; }
  const out = { width: [], top: [] };
  for (const key of ['width', 'top']) { let cross = 0, dur = 0; const p2p = [];
    for (const [a, b] of res) { const x = s[key].slice(a, b); const w = Math.round(2 * FPS); const d = x.map((v, k) => v - x.slice(Math.max(0, k - w), Math.min(x.length, k + w + 1)).reduce((p, c) => p + c, 0) / (Math.min(x.length, k + w + 1) - Math.max(0, k - w)));
      const D = d.slice(w, -w); for (let k = 1; k < D.length; k++) if (D[k - 1] < 0 && D[k] >= 0) cross++; dur += D.length / FPS;
      for (let k = 0; k + 6 * FPS <= D.length; k += 6 * FPS) { const seg = D.slice(k, k + 6 * FPS); p2p.push(Math.max(...seg) - Math.min(...seg)); } }
    out[key] = { perMin: dur ? +(cross / dur * 60).toFixed(1) : null, p2pMm: r1(q(p2p, 0.5)), stillS: +dur.toFixed(0) }; }
  return out;
}
const rate = (s) => { const v = []; for (let k = 1; k < s.yaw.length; k++) v.push(Math.abs(s.yaw[k] - s.yaw[k - 1]) * FPS); return v; };
function autoPeak(x) { const n = x.length; const m = x.reduce((a, b) => a + b, 0) / n; const y = x.map((v) => v - m); const v0 = y.reduce((a, b) => a + b * b, 0) || 1; let best = { r: 0, lag: 0 }; for (let L = 2 * FPS; L <= 20 * FPS; L += 2) { let s = 0; for (let k = 0; k + L < n; k++) s += y[k] * y[k + L]; const r = s / v0 * n / (n - L); if (r > best.r) best = { r, lag: L / FPS }; } return { r: +best.r.toFixed(2), lagS: best.lag }; }
const corr = (a, b) => { const n = Math.min(a.length, b.length); const ma = a.slice(0, n).reduce((p, c) => p + c, 0) / n, mb = b.slice(0, n).reduce((p, c) => p + c, 0) / n; let s = 0, sa = 0, sb = 0; for (let k = 0; k < n; k++) { s += (a[k] - ma) * (b[k] - mb); sa += (a[k] - ma) ** 2; sb += (b[k] - mb) ** 2; } return +(s / Math.sqrt(sa * sb || 1)).toFixed(2); };
const report = { from: FROM, to: TO, fps: FPS, frames: N, ms: Date.now() - t0, heightField: Object.fromEntries(Object.entries(HF).map(([k, h]) => [k, { meshes: h.n, min: r1(Math.min(...h.H) * 100), max: r1(Math.max(...h.H) * 100) }])), animals: {} };
for (const r of R) {
  const a = acc[r.name], s = ser[r.name]; const d = a.sole.map((x) => x.d); const yr = rate(s);
  const sl = a.stances.filter((x) => x.t1 - x.t0 > 0.15).map((x) => x.slide);
  report.animals[r.name] = {
    onScreenFrames: s.on.reduce((p, c) => p + c, 0),
    sole: { n: d.length, p01: r1(q(d, 0.01)), median: r1(q(d, 0.5)), p99: r1(q(d, 0.99)), min: r1(Math.min(...d)), max: r1(Math.max(...d)), within1cm: d.length ? +(d.filter((x) => Math.abs(x) <= 1).length / d.length * 100).toFixed(1) : null,
      bad: ranges(a.sole.sort((x, y) => x.t - y.t), (x) => Math.abs(x.d) > 1).slice(0, 40) },
    belly: { n: a.belly.length, min: r1(Math.min(...a.belly.map((x) => x.d))), median: r1(q(a.belly.map((x) => x.d), 0.5)), max: r1(Math.max(...a.belly.map((x) => x.d))), bad: ranges(a.belly, (x) => Math.abs(x.d) > 1).slice(0, 20) },
    slide: { stances: sl.length, maxCm: r1(Math.max(0, ...sl)), over1cm: sl.filter((x) => x > 1).length, worst: a.stances.filter((x) => x.slide > 1).sort((x, y) => y.slide - x.slide).slice(0, 8).map((x) => ({ k: x.k, t0: r1(x.t0), t1: r1(x.t1), cm: r1(x.slide), on: x.on })) },
    head: { yawMin: r1(Math.min(...s.yaw)), yawMax: r1(Math.max(...s.yaw)), pitchMin: r1(Math.min(...s.pitch)), pitchMax: r1(Math.max(...s.pitch)), yawSpeedP50: r1(q(yr, 0.5)), yawSpeedP99: r1(q(yr, 0.99)), yawSpeedMax: r1(Math.max(...yr)), atMax: s.t[yr.indexOf(Math.max(...yr)) + 1],
      stillFrac: +(yr.filter((v) => v < 0.5).length / yr.length * 100).toFixed(1), periodic: autoPeak(s.yaw) },
    breath: breath(s),
    wall: a.wall ? { maxCm: r1(Math.max(...a.wall.map((x) => x.d))), bad: ranges(a.wall, (x) => x.d > 0.5).slice(0, 10) } : undefined,
    noseMinCm: a.nose ? r1(Math.min(...a.nose.map((x) => x.d))) : undefined,
  };
}
const names = R.map((r) => r.name); report.sync = {};
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = ser[names[i]], b = ser[names[j]]; const da = a.yaw.map((v, k) => (k ? v - a.yaw[k - 1] : 0)), db = b.yaw.map((v, k) => (k ? v - b.yaw[k - 1] : 0)); report.sync[`${names[i]}-${names[j]}`] = { yaw: corr(a.yaw, b.yaw), yawSpeed: corr(da, db), width: corr(a.width, b.width) }; }
console.log(JSON.stringify(report, null, 1));
if (OUT) { fs.writeFileSync(OUT, JSON.stringify({ report, series: Object.fromEntries(Object.entries(ser).map(([k, s]) => [k, { t: s.t, yaw: s.yaw.map((v) => +v.toFixed(2)), pitch: s.pitch.map((v) => +v.toFixed(2)), width: s.width.map((v) => +v.toFixed(2)), top: s.top.map((v) => +v.toFixed(2)), on: s.on }])) })); }
