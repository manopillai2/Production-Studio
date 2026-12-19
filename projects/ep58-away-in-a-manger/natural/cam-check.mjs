// Ep 58 natural stage: headless camera check (CAM-01 / CAM-03 / framing) and solver for the shot cameras in ../direction.mjs.
// Poses the natural stage at 0.25 s steps (the pose does not depend on the camera) and, for each shot's camera (from/look/fov with
// to/look2/fov2 and the stage's own ease), measures for Mary and Joseph: face angle (head forward vs head-to-lens), distance,
// head inside 0.82 of the half-frame (16:9), head cut by the frame, face size, back of a head within 1.5 m of the lens, a head
// hidden behind the other person, and the set between lens and head (raycast against the set meshes).
//   node projects/ep58-away-in-a-manger/natural/cam-check.mjs                 report every shot, list the failures per rule
//   node projects/ep58-away-in-a-manger/natural/cam-check.mjs --solve 6,9     search lens positions for those shots (1-based)
//   node .../cam-check.mjs --eval 27 '{"from":[..],"look":[..],"fov":40}'   measure hand-made lenses for one shot
//   ... --json out.json                                                      write the per-shot table / solutions
// Mary is the singer (PLAN.md STORY-03); the sung lines come from music/timing.json.
import fs from 'node:fs'; import path from 'node:path';
import { loadStage, ROOT } from './harness.mjs';
process.env.ARMBAKE = process.env.ARMBAKE ?? '0'; // the head and body do not depend on the arm bake; this keeps the run short
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const EPD = path.join(ROOT, 'projects/ep58-away-in-a-manger');
const T = JSON.parse(fs.readFileSync(path.join(EPD, 'music/timing.json'), 'utf8'));

// ---- the shot list, read from direction.mjs (the block from the lens constants to the end of S) ----
const src = fs.readFileSync(path.join(EPD, process.env.DIRECTION || 'direction.mjs'), 'utf8');
const block = src.slice(src.indexOf('const STAR'), src.indexOf('const DOF'));
const S = new Function(block + '\nreturn S;')();
const SHOTS = S.map(([t, fam, mode, title, x], k) => ({ n: k + 1, t, end: S[k + 1]?.[0] ?? T.duration, fam, mode, title, cam: x }));

// what each shot is about (subjects that must be in frame); 'both' = a shot about the two parents (CAM-03)
const SUBJ = {
  1: 'MJ', 2: 'MJ', 3: 'MJ', 4: 'MJ', 5: 'Mg', 6: 'MJ', 7: 'MJb', 9: 'MJb', 10: 'b', 11: 'Mc', 12: 'b', 13: 'Mb', 14: 'MJb', 16: 'MJ', 17: 'b',
  19: 'l', 20: 'JM', 21: 'l', 23: 'lM', 24: 'JlM', 25: 'lM', 26: 'lb', 27: 'cM', 28: 'b', 29: 'blcM', 30: 'JM', 32: 'MJ', 33: 'blM', 34: 'Mb', 35: 'Mb',
  36: 'Mb', 37: 'bM', 39: 'J', 41: 'MJb', 42: 'cb', 43: 'b', 44: 'MJb', 45: 'Mb', 46: 'MJb', 47: 'Mb', 48: 'blcM', 49: 'MJ', 50: 'b', 52: 'MJ', 53: 'MJb',
  54: 'l', 55: 'c', 56: 'b', 57: 'bM', 58: 'MJ', 62: 'M',
};
const LOW = { 23: 1.1, 46: 1.3, 54: 0.8 }; // titles that ask for a low lens: the highest lens the solver may use
const MANGER = [0, 0.7, -6.3];
const PROPS = [[1.6, 1.55, -3.5], [1.55, 0.3, -5.45], [-1.55, 0.3, -5.55], [-2.1, 1.2, -7.6], [2.1, 1.2, -7.6], [-3.9, 1.2, -3.6], [3.9, 1.2, -3.6], [-3.9, 1.2, -3.6]]; // the hung lantern, stool, bale, posts (CAM-01: nothing within 1.5 m of the lens)
const WIDE = { 29: 1, 48: 1 }; // lamb at the nest, baby and cow in one frame: they span about 75 deg
const SKIP = new Set(['Y', 'H']);
const BIG = (sh) => (/[BC]/.test(sh.fam) ? 0.45 : sh.fam === 'P' ? 0.35 : 0.28); // the largest head (Head bone to crown x2, fraction of the frame height) a shot of this family may show // the star shots stay (SCENE-08)
const FAR = (sh) => sh.fam === 'W' || sh.fam === 'Y' || sh.fam === 'H' || [19, 21, 60, 61].includes(sh.n);

// ---- pose the stage once, keep the points every camera needs ----
const { S: st, THREE } = await loadStage({ natural: true });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam0 = { position: V(0, 2, 12) };
const DT = 0.25; const N = Math.ceil(T.duration / DT) + 1; const P = [];
const fwdOf = (A) => V(0, 0, 1).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()));
for (let i = 0; i < N; i++) {
  const t = Math.min(i * DT, T.duration - 0.01); st.pose(t, cam0); st.group.updateMatrixWorld(true);
  const o = { t };
  for (const n of ['mary', 'joseph']) {
    const A = st.actors[n]; const top = A.headPoint(); const chin = A.pos('Head'); const c = chin.clone().lerp(top, 0.5);
    o[n] = { c, top, chin, f: fwdOf(A), hips: A.pos('Hips'), neck: A.pos('Neck') };
  }
  o.baby = st.babyHead(); o.lamb = st.lamb.headPoint.clone(); o.cow = st.cow.headPoint.clone(); o.lambF = st.lamb.nosePoint.clone().sub(st.lamb.headPoint).normalize(); o.cowF = st.cow.nosePoint.clone().sub(st.cow.headPoint).normalize(); { const h = (f) => V(f.x, 0, f.z).normalize(); o.lambAt = o.lamb.clone().addScaledVector(h(o.lambF), -0.4).setY(0.3); o.cowAt = o.cow.clone().addScaledVector(h(o.cowF), -1.1).setY(0.85); } o.manger = V(...MANGER); // body centres behind the heads (the beast groups sit at the origin)
  P.push(o);
}
// set meshes for the line-of-sight test (no people, animals, baby, sky, glows)
st.set.update(100); st.group.updateMatrixWorld(true);
const skipRoots = [st.actors.mary.holder, st.actors.joseph.holder, st.baby.group, st.lamb.group, st.cow.group];
const under = (o, r) => { for (let p = o; p; p = p.parent) if (p === r) return true; return false; };
const solids = []; st.group.traverse((o) => {
  if (!o.isMesh || o.isSkinnedMesh || o.isSprite || o.isPoints || o.isLine) return; if (skipRoots.some((r) => under(o, r))) return;
  const m = [].concat(o.material)[0]; if (!m || m.transparent && (m.opacity ?? 1) < 0.6 || m.blending === THREE.AdditiveBlending || m.depthWrite === false) return;
  const nm = (o.name + ' ' + (o.parent?.name || '')).toLowerCase(); if (/sky|glow|shaft|beam|halo|star|cloud|moon|spark|fog|dust/.test(nm)) return;
  o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 60) return; solids.push(o);
});
const ray = new THREE.Raycaster(); console.error("solids", solids.length, "test back wall block", !!(() => { const r = new THREE.Raycaster(V(0, 1.2, -9.5), V(0, 0, 1), 0.05, 4); return r.intersectObjects(solids, false)[0]; })());
const setBlock = (from, to) => { const d = to.clone().sub(from); const L = d.length(); ray.set(from, d.normalize()); ray.near = 0.05; ray.far = L - 0.12; const h = ray.intersectObjects(solids, false); return h.length ? h[0] : null; };

// ---- one camera over a shot ----
const sm = (u) => u * u * (3 - 2 * u);
const camAt = (c, u, D) => { const q = Math.min(1, Math.max(0, u / D)); const k = c.linear ? q : sm(q) * 0.6 + q * 0.4; const L = (a, b) => V(...a).lerp(V(...(b || a)), k); return { from: L(c.from, c.to), look: L(c.look, c.look2), fov: (c.fov || 40) + ((c.fov2 || c.fov || 40) - (c.fov || 40)) * k }; };
const sungAt = (t) => T.lines.find((l) => t >= l.start && t <= l.end);
const DEG = 180 / Math.PI;
function frameOf(cm) { const f = cm.look.clone().sub(cm.from).normalize(); const r = f.clone().cross(V(0, 1, 0)).normalize(); const u = r.clone().cross(f); return { f, r, u, th: Math.tan(cm.fov / 2 / DEG), o: cm.from }; }
const ndc = (F, p) => { const d = p.clone().sub(F.o); const z = d.dot(F.f); return { x: d.dot(F.r) / (z * F.th * 16 / 9), y: d.dot(F.u) / (z * F.th), z }; };
const segDist = (p, a, b) => { const ab = b.clone().sub(a); const k = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, k).distanceTo(p); };
// is point p hidden by person B (head sphere 0.19, torso capsule 0.2) when seen from o?
const hiddenBy = (o, p, B) => { const d = p.distanceTo(o); for (const [q, r] of [[B.c, 0.17]]) { const along = q.clone().sub(o).dot(p.clone().sub(o).normalize()); if (along > 0.1 && along < d - 0.15 && segDist(q, o, p) < r) return true; } const a = B.hips, b = B.neck; for (let i = 0; i <= 6; i++) { const q = a.clone().lerp(b, i / 6); const along = q.clone().sub(o).dot(p.clone().sub(o).normalize()); if (along > 0.1 && along < d - 0.15 && segDist(q, o, p) < 0.17) return true; } return false; };

// the cow (head sphere + body capsule) or the lamb between the lens and a head
const animalHides = (o, p, P1) => { const d = p.distanceTo(o); const dir = p.clone().sub(o).normalize(); for (const [a, b, r] of [[P1.cowAt, P1.cow, 0.42], [P1.lambAt, P1.lamb, 0.22]]) for (let i = 0; i <= 6; i++) { const q = a.clone().lerp(b, i / 6); const along = q.clone().sub(o).dot(dir); if (along > 0.05 && along < d - 0.2 && segDist(q, o, p) < r) return true; } return false; };
// the manger with the laid baby and its hay (top 0.95 m) between the lens and a low point (the lamb)
const mangerHides = (o, p) => { for (let i = 1; i < 40; i++) { const q = o.clone().lerp(p, i / 40); if (q.x > -0.7 && q.x < 0.7 && q.z > -6.7 && q.z < -5.9 && q.y < 0.95) return true; } return false; };
function measure(sh, cam, { rays = true } = {}) {
  const D = sh.end - sh.t; const subj = SUBJ[sh.n] || ''; const out = { n: sh.n, backBig: 0, big: 0, samples: 0, mary: { ang: [], inF: 0, cut: 0, hid: 0, set: 0, size: [], dist: [] }, joseph: { ang: [], inF: 0, cut: 0, hid: 0, set: 0, size: [], dist: [] }, sungN: 0, sungBad: 0, backNear: 0, bothOK: 0, other: {} };
  for (const o of P) {
    if (o.t < sh.t + 0.05 || o.t > sh.end - 0.05) continue; out.samples++;
    const cm = camAt(cam, o.t - sh.t, D); const F = frameOf(cm); const sung = sungAt(o.t);
    const st2 = {};
    for (const n of ['mary', 'joseph']) {
      const H = o[n]; const R = out[n]; const toL = cm.from.clone().sub(H.c); const dist = toL.length(); const ang = Math.acos(Math.max(-1, Math.min(1, toL.normalize().dot(H.f)))) * DEG;
      const c = ndc(F, H.c), tp = ndc(F, H.top), ch = ndc(F, H.chin);
      const inF = c.z > 0.2 && Math.abs(c.x) <= 0.82 && Math.abs(c.y) <= 0.82; const cut = c.z > 0.2 && Math.abs(c.x) < 1.05 && Math.abs(c.y) < 1.05 && (tp.y > 1 || ch.y < -1 || Math.abs(c.x) > 0.92);
      const other = o[n === 'mary' ? 'joseph' : 'mary']; const hid = inF && (hiddenBy(cm.from, H.c, other) || animalHides(cm.from, H.c, o));
      const sb = inF && rays ? setBlock(cm.from, H.c) : null;
      const size = c.z > 0 ? Math.abs(tp.y - ch.y) / 2 : 0; // head height as a fraction of the frame height
      R.ang.push(ang); R.dist.push(dist); R.size.push(size); if (inF) R.inF++; if (cut) R.cut++; if (hid) R.hid++; if (sb) { R.set++; (R.setHit ||= {})[sb.object.name || sb.object.parent?.name || 'mesh'] = 1; }
      if (dist < 1.5 && ang > 110 && c.z > 0 && Math.abs(c.x) < 1.1 && Math.abs(c.y) < 1.1) out.backNear++;
      const sz = c.z > 0 ? Math.abs(tp.y - ch.y) : 0; const onPic = c.z > 0.2 && Math.abs(c.x) < 1.0 && Math.abs(c.y) < 1.0;
      if (onPic && ang > 100 && dist < 2.2 && sz > 0.2) out.backBig++;            // a large back of a head in the picture
      if (onPic && (sz > BIG(sh) || tp.y > 0.98)) out.big++;                        // a head too large for the shot, or its top cut
      st2[n] = { ang, inF: inF && !hid && !sb };
    }
    for (const k of ['baby', 'lamb', 'cow', 'manger']) { const c = ndc(F, o[k]); const R = (out.other[k] ||= { inF: 0, hid: 0 }); if (k === 'lamb' && c.z > 0.2 && Math.abs(c.x) <= 0.9 && Math.abs(c.y) <= 0.9 && (hiddenBy(cm.from, o.lamb, o.mary) || hiddenBy(cm.from, o.lamb, o.joseph) || mangerHides(cm.from, o.lamb) || setBlock(cm.from, o.lamb))) R.hid++; if (c.z > 0.2 && Math.abs(c.x) <= 0.9 && Math.abs(c.y) <= 0.9) R.inF++; }
    for (const k of ['lamb', 'cow']) { const d = o[k].distanceTo(cm.from); const c = ndc(F, o[k]); const a = Math.acos(Math.max(-1, Math.min(1, cm.from.clone().sub(o[k]).normalize().dot(o[k + 'F'])))) * DEG; if (d < 1.5 && a > 90 && c.z > 0 && Math.abs(c.x) < 1.1 && Math.abs(c.y) < 1.1) out.backNear++; }
    if (sung) { out.sungN++; if (!(st2.mary.inF && st2.mary.ang <= 60)) out.sungBad++; }
    if (st2.mary.inF && st2.joseph.inF && st2.mary.ang <= 90 && st2.joseph.ang <= 100) out.bothOK++;
  }
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  for (const n of ['mary', 'joseph']) { const R = out[n]; R.medAng = med(R.ang); R.medSize = med(R.size); R.medDist = med(R.dist); }
  // rule verdicts
  const fails = []; const ns = out.samples || 1;
  const needM = subj.includes('M'), needJ = subj.includes('J');
  if (!SKIP.has(sh.fam) && !FAR(sh)) {
    if (out.sungN && (needM || out.mary.inF / ns > 0.3) && out.sungBad / out.sungN > 0.3) fails.push(`CAM-01 singer: Mary not facing/visible in ${Math.round(100 * out.sungBad / out.sungN)}% of sung samples (median ${out.mary.medAng.toFixed(0)} deg)`);
    if (out.backBig / ns > 0.15) fails.push(`CAM-01 large back of a head within 2.2 m in ${Math.round(100 * out.backBig / ns)}%`);
    if (out.big / ns > 0.1) fails.push(`FRAME a head too large or cut at the top in ${Math.round(100 * out.big / ns)}%`);
    if (subj.includes('l') && out.other.lamb.hid / ns > 0.3) fails.push(`FRAME lamb hidden ${Math.round(100 * out.other.lamb.hid / ns)}%`);
    if (out.backNear) fails.push(`CAM-01 back of a head within 1.5 m in ${out.backNear} samples`);
    for (const n of ['mary', 'joseph']) { if (!subj.includes(n[0].toUpperCase())) continue; const R = out[n];
      if (R.inF / ns < 0.75) fails.push(`FRAME ${n} in frame only ${Math.round(100 * R.inF / ns)}%`);
      if (R.cut / ns > 0.15) fails.push(`FRAME ${n} head cut ${Math.round(100 * R.cut / ns)}%`);
      if (R.hid / ns > 0.15) fails.push(`CAM-03 ${n} behind the other ${Math.round(100 * R.hid / ns)}%`);
      if (R.set / ns > 0.15) fails.push(`CAM-02 ${n} behind set (${Object.keys(R.setHit || {}).join(',')}) ${Math.round(100 * R.set / ns)}%`); }
    if (needM && needJ && out.bothOK / ns < 0.6) fails.push(`CAM-03 both faces visible only ${Math.round(100 * out.bothOK / ns)}% (M ${out.mary.medAng.toFixed(0)}, J ${out.joseph.medAng.toFixed(0)} deg)`);
    for (const [ch, k] of [['b', 'baby'], ['l', 'lamb'], ['c', 'cow'], ['g', 'manger']]) if (subj.includes(ch) && out.other[k].inF / ns < 0.6) fails.push(`FRAME ${k} in frame only ${Math.round(100 * out.other[k].inF / ns)}%`);
  }
  out.fails = fails; return out;
}

const fmt = (m) => `M ${m.mary.medAng.toFixed(0).padStart(3)}deg in ${Math.round(100 * m.mary.inF / (m.samples || 1)).toString().padStart(3)}% sz ${m.mary.medSize.toFixed(2)} | J ${m.joseph.medAng.toFixed(0).padStart(3)}deg in ${Math.round(100 * m.joseph.inF / (m.samples || 1)).toString().padStart(3)}% | sung bad ${m.sungN ? Math.round(100 * m.sungBad / m.sungN) : '-'}%`;

// ---- solver: static lens (from, look, fov) per shot ----
function solve(sh) {
  const subj = SUBJ[sh.n] || 'M'; const D = sh.end - sh.t; const base = measure(sh, sh.cam, { rays: false });
  const pts = (o) => { const a = []; if (subj.includes('M')) a.push([o.mary.c, 1]); if (subj.includes('J')) a.push([o.joseph.c, 1]); if (subj.includes('b')) a.push([o.baby, 0.8]); if (subj.includes('l')) a.push([o.lamb, 0.6]); if (subj.includes('c')) a.push([o.cow, 0.6]); if (subj.includes('g')) a.push([o.manger, 0.8]); return a; };
  const Ps = P.filter((o) => o.t >= sh.t + 0.05 && o.t <= sh.end - 0.05);
  // the look point: the weighted centre of the subjects over the shot
  const lk = V(); let w = 0; for (const o of Ps) for (const [p, ww] of pts(o)) { lk.addScaledVector(p, ww); w += ww; } lk.multiplyScalar(1 / w); lk.y -= 0.05;
  // keep the framing scale: the main subject's head size like the original (a close-up stays a close-up)
  const ref = subj.includes('M') ? base.mary.medSize : subj.includes('J') ? base.joseph.medSize : null;
  const sizeGoal = ref && ref > 0.04 ? Math.min(0.32, Math.max(0.09, ref)) : null;
  const prev = SHOTS[sh.n - 2]?.cam, next = SHOTS[sh.n]?.cam;
  const cands = [];
  for (let x = -3.4; x <= 3.41; x += 0.2) for (let z = -8.0; z <= -2.6; z += 0.2) for (const y of [0.9, 1.1, 1.3, 1.5, 1.7]) {
    if (LOW[sh.n] && y > LOW[sh.n] + 1e-6) continue; const p = V(x, y, z); if (p.distanceTo(lk) < 1.0) continue;
    if (Math.abs(x) > 3.6 || z < -8.0) continue; if (Math.hypot(Math.max(0, Math.abs(x) - 0.62), Math.max(0, -6.61 - z, z + 5.99)) < 0.9) continue; // the manger: never a rim board filling the foreground
    if (Math.hypot(x + 1.55, z + 5.55) < 0.55 || Math.hypot(x - 1.55, z + 5.45) < 0.35) continue; // bale, stool
    if (Math.abs(Math.abs(x) - 2.1) < 0.25 && Math.abs(z + 7.6) < 0.25) continue; // back posts
    if (x > 1.75 && z < -7.4) continue; // stall rail / cow stall
    if (x < -2.6 && z < -7.5) continue; // hay stack
    if (z < -3.45 && Math.abs(x) > 3.7) continue;
    cands.push(p);
  }
  const score = (from, fov, look = lk) => {
    const F = frameOf({ from, look, fov }); let pen = 0; const ns = Ps.length;
    for (const [px, py, pz] of PROPS) { const q = V(px, py, pz); const d = q.distanceTo(from); if (d < 1.5) { const c = ndc(F, q); if (c.z > 0 && Math.abs(c.x) < 1.15 && Math.abs(c.y) < 1.15) pen += ns * 8 * (1.5 - d); } }
    const pitch = Math.asin(F.f.y) * DEG; pen += ns * (Math.max(0, pitch - 8) * 0.8 + Math.max(0, -pitch - 25) * 0.5);
    for (const o of Ps) {
      const sung = sungAt(o.t);
      for (const k of ['lamb', 'cow']) { const d = o[k].distanceTo(from); if (d < 1.5) { const c = ndc(F, o[k]); const a = Math.acos(Math.max(-1, Math.min(1, from.clone().sub(o[k]).normalize().dot(o[k + 'F'])))) * DEG; if (a > 90 && c.z > 0 && Math.abs(c.x) < 1.1 && Math.abs(c.y) < 1.1) pen += 10 + 10 * (1.5 - d); } }
      for (const n of ['mary', 'joseph']) { const H = o[n]; const dB = segDist(from, V(H.hips.x, 0, H.hips.z), H.top); if (dB < 0.45) pen += 60 * (0.45 - dB) / 0.45 + 10; }
      for (const [a, b, r] of [[o.cowAt, o.cow, 0.9], [o.lambAt, o.lamb, 0.4]]) { const dB = segDist(from, a, b); if (dB < r) pen += 60; }
      for (const n of ['mary', 'joseph']) {
        const H = o[n]; const need = subj.includes(n[0].toUpperCase()); const toL = from.clone().sub(H.c); const dist = toL.length(); const ang = Math.acos(Math.max(-1, Math.min(1, toL.normalize().dot(H.f)))) * DEG;
        const c = ndc(F, H.c), tp = ndc(F, H.top), ch = ndc(F, H.chin);
        const vis = c.z > 0.2 && Math.abs(c.x) < 1 && Math.abs(c.y) < 1;
        if (dist < 1.5 && ang > 110 && vis) pen += 30; // back of a head near the lens
        { const sz = c.z > 0 ? Math.abs(tp.y - ch.y) : 0; if (vis && ang > 100 && dist < 2.2 && sz > 0.2) pen += 15; if (vis && sz > BIG(sh)) pen += 15 + 100 * (sz - BIG(sh)); if (vis && tp.y > 0.98 && sz > 0.16) pen += 15; }
        if (vis && dist < 0.75) pen += 30;
        if (!need) { if (vis && ang > 120 && n === 'mary') pen += 3; continue; }
        if (c.z < 0.2) { pen += 40; continue; }
        { const ex = Math.max(0, Math.abs(c.x) - 0.82) + Math.max(0, Math.abs(c.y) - 0.82) + Math.max(0, tp.y - 0.95) + Math.max(0, -ch.y - 0.95); pen += 60 * ex + (ex > 0 ? 6 : 0); }
        const wgt = n === 'mary' ? (sung ? 2.2 : 1.4) : 1; const tol = n === 'mary' ? 50 : 70;
        if (ang > tol) pen += wgt * (ang - tol) / 3;
        pen += wgt * ang / 60; // prefer the frontal face in any case
        if (hiddenBy(from, H.c, o[n === 'mary' ? 'joseph' : 'mary']) || animalHides(from, H.c, o)) pen += 25;
        if (sizeGoal && n === (subj.includes('M') ? 'mary' : 'joseph')) { const size = Math.abs(tp.y - ch.y) / 2; pen += 40 * Math.abs(Math.log(size / sizeGoal)); }
      }
      if (subj.includes('l') && (hiddenBy(from, o.lamb, o.mary) || hiddenBy(from, o.lamb, o.joseph) || mangerHides(from, o.lamb))) pen += 10;
      if (sh.fam === 'B' && o.t > 0 && st.laid(o.t) > 0.9) { const hd = Math.hypot(from.x - o.baby.x, from.z - o.baby.z); const el = Math.atan2(from.y - o.baby.y, hd) * DEG; if (el < 16) pen += (16 - el) * 1.5; } // see into the manger
      for (const [ch, k] of [['b', 'baby'], ['l', 'lamb'], ['c', 'cow'], ['g', 'manger']]) if (subj.includes(ch)) { const c = ndc(F, o[k]); if (c.z < 0.2) pen += 30; else { const ex = Math.max(0, Math.abs(c.x) - 0.85) + Math.max(0, Math.abs(c.y) - 0.85); pen += 40 * ex + (ex > 0 ? 4 : 0); } const af = o[k + 'F']; if (af) { const a = Math.acos(Math.max(-1, Math.min(1, from.clone().sub(o[k]).normalize().dot(af)))) * DEG; pen += Math.max(0, a - 70) / 10; } }
    }
    let s = pen / ns;
    for (const nb of [prev, next]) if (nb && nb.from) { const d = V(...nb.from).distanceTo(from); if (d < 0.9) s += 6; if (d < 0.6) s += 12; } // not the neighbour's lens
    return s;
  };
  const fovs = [28, 32, 36, 40, 44, 48, 50]; if (sh.fam === 'A' || WIDE[sh.n]) fovs.push(56); if (sh.cam.fov > 56) fovs.push(sh.cam.fov); // the animal tableaux keep their wide lens (11/42/55 use 56)
  const looks = (p) => [0, -12, 12].map((a) => { const d = lk.clone().sub(p); const c = Math.cos(a / DEG), sn = Math.sin(a / DEG); return V(p.x + d.x * c + d.z * sn, lk.y, p.z - d.x * sn + d.z * c); });
  let best = []; for (const p of cands) for (const l of looks(p)) for (const fov of fovs) { const s = score(p, fov, l); best.push({ s, p, fov, l }); }
  best.sort((a, b) => a.s - b.s); best = best.slice(0, 200);
  // set line of sight on the shortlist
  for (const b of best.slice(0, 200)) { let blk = 0; for (const o of Ps.filter((_, i) => i % 2 === 0)) for (const n of ['mary', 'joseph']) if (subj.includes(n[0].toUpperCase()) && setBlock(b.p, o[n].c)) blk++; b.s += 3 * blk / Math.max(1, Ps.length / 2); b.blk = blk; }
  best.sort((a, b) => a.s - b.s);
  const r = (x) => Math.round(x * 100) / 100;
  const camOf = (b) => ({ from: [r(b.p.x), r(b.p.y), r(b.p.z)], look: [r(b.l.x), r(b.l.y), r(b.l.z)], fov: b.fov });
  let pick = best[0]; let dbg = 0; for (const b of best) { const f = measure(sh, camOf(b)).fails; if (!f.length) { pick = b; break; } if (process.env.DBG && dbg++ < 8) console.log('   cand', JSON.stringify(camOf(b)), b.s.toFixed(1), f.join('; ')); } // the best that passes every measured rule
  const cam = camOf(pick);
  return { cam, score: pick.s, orig: score(V(...(sh.cam.from)), sh.cam.fov), alt: best.slice(1, 4).map((b) => ({ from: [r(b.p.x), r(b.p.y), r(b.p.z)], fov: b.fov, s: +b.s.toFixed(2) })) };
}

if (args.includes('--eval')) { // --eval 27 '{"from":[..],"look":[..],"fov":40}' ... : measure hand-made lenses for one shot
  const n = Number(opt('--eval')); const sh = SHOTS[n - 1];
  for (const j of args.slice(args.indexOf('--eval') + 2)) { const c = JSON.parse(j); const m = measure(sh, c); console.log(j, fmt(m), m.fails.join('; ') || 'ok'); }
} else if (args.includes('--solve')) {
  const list = opt('--solve', '').split(',').filter(Boolean).map(Number); const res = {};
  for (const n of list) {
    const sh = SHOTS[n - 1]; const s = solve(sh); const after = measure(sh, s.cam); const before = measure(sh, sh.cam);
    res[n] = { ...s, before: before.fails, after: after.fails }; SHOTS[n - 1].cam = { ...s.cam }; // later shots see this lens as their neighbour
    console.log(`${String(n).padStart(2)} ${sh.fam} ${sh.title.slice(0, 60)}\n   was ${JSON.stringify({ from: sh.cam.from, look: sh.cam.look, fov: sh.cam.fov })} ${fmt(before)}\n   new ${JSON.stringify(s.cam)} ${fmt(after)}  score ${s.orig.toFixed(1)} -> ${s.score.toFixed(1)}\n   fails before: ${before.fails.join('; ') || '-'}\n   fails after:  ${after.fails.join('; ') || '-'}`);
  }
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(res, null, 1));
} else {
  const rows = []; const byRule = {};
  for (const sh of SHOTS) {
    const m = measure(sh, sh.cam); rows.push(m);
    for (const f of m.fails) { const k = f.split(' ')[0]; (byRule[k] ||= new Set()).add(sh.n); }
    console.log(`${String(sh.n).padStart(2)} ${sh.fam} ${sh.t.toFixed(1).padStart(6)} ${(SUBJ[sh.n] || '-').padEnd(4)} ${fmt(m)}${m.fails.length ? '\n     FAIL ' + m.fails.join('; ') : ''}`);
  }
  const failing = rows.filter((m) => m.fails.length).map((m) => m.n);
  console.log(`\nfailing shots (${failing.length}): ${failing.join(',')}`); for (const [k, v] of Object.entries(byRule)) console.log(`  ${k}: ${v.size} [${[...v].join(',')}]`);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rows.map((m) => ({ n: m.n, fails: m.fails, mary: { medAng: m.mary.medAng, inF: m.mary.inF, medSize: m.mary.medSize }, joseph: { medAng: m.joseph.medAng, inF: m.joseph.inF }, samples: m.samples, sungBad: m.sungBad, sungN: m.sungN })), null, 1));
}
process.exit(0);
