// Episode 61 "Away in a Manger" v2: the animals, all pure functions of song time.
//   Biscuit (dog) and Pepper (kitten): the ep 57/61 cast GLBs (named quadruped rig: Hips, Spine, Chest, Neck, Head, Front/Rear legs,
//     Ears, Tail), posed like Xmas57.posePet (copied, never edited): a diagonal-pair walk with planted paws (MOVE-06), sit, lie
//     (legs folded), curl (kitten), head looks, sniff, tail wag, ear flicks, blinks, breathing. The Tree5Pet kitten layer is written for
//     a different skeleton (joint_xx bones); its ideas (curl, purr breathing, yawn, ear twitch, head lift) are re-made here on the
//     named bones.
//   Doves (3): an opt-in COPY of the TwelveAnimals2.js dove (toy bird, merged vertex-coloured meshes), restyled white-lilac at about
//     0.28 m; perch idle, a look down, a bob and coo, and the dawn circle round the yard (<= 2 m/s, PLAN.md D1-D3).
//   The lamb and the cow are Manger58Beast instances (imported unchanged); the stage drives them (Manger61.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, floor } = Math; const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), smooth(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const fr = (x) => x - floor(x);
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

// ================================================================== quadruped pets (dog, kitten)
/** pose one pet. A: Actor (Roof45Rig) of pup.glb / kitten.glb. S: { x, z, y?, heading (rad), walk: { dist, k } | null, sit, lie, curl,
 *  stretch, look: Vector3|null, lookW, sniff, wag, flick (time of the last ear flick), eyes (1 open), breathe (Hz), headDown, yawn } */
export function posePet(A, S, t, ground, H = 0.46, seed = 4) {
  const sit = clamp(S.sit || 0), lie = clamp(S.lie || 0), curl = clamp(S.curl || 0), down = max(lie, curl), stretch = clamp(S.stretch || 0);
  const walk = S.walk && S.walk.k > 1e-3 ? S.walk : null; const k = walk ? walk.k : 0;
  const root = V(S.x, (S.y ?? ground(S.x, S.z)), S.z); const C = H * 0.5;
  root.y += sit * H * 0.03 - down * H * 0.2 + (walk ? sin(PI * walk.dist / C * 2) ** 2 * H * 0.012 * k : 0);
  A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42 * (1 - down) + stretch * 0.12, S.heading, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1;
    A.turn(`FrontLeg${s}`, sit * 0.42 * (1 - down) - down * 1.25 - stretch * 0.7, 0, curl * sg * 0.15); A.turn(`FrontLwr${s}`, down * 0.9 + stretch * 0.2); A.turn(`FrontPaw${s}`, down * 0.3);
    A.turn(`RearUpr${s}`, -sit * 0.85 * (1 - down) - down * 1.1, 0, -curl * sg * 0.2); A.turn(`RearLwr${s}`, sit * 1.35 * (1 - down) + down * 1.9); A.turn(`RearPaw${s}`, -sit * 0.1 - down * 0.5);
  }
  const br = sin(t * TAU * (S.breathe ?? 0.4)) * (0.012 + down * 0.01); A.turn('Chest', -br, 0, 0);
  if (curl > 0.01) { A.turn('Spine', 0, curl * 0.55, 0); A.turn('Chest', 0, curl * 0.45, 0); }
  if (stretch > 0.01) A.turn('Spine', -stretch * 0.35, 0, 0);
  const sniff = clamp(S.sniff || 0); const hd = clamp(S.headDown || 0);
  A.turn('Neck', sit * 0.3 * (1 - down) + sin(t * 2.2 + seed) * 0.02 + sniff * (0.9 + 0.08 * sin(t * 13)) + hd * 0.7 + curl * 0.5 - stretch * 0.3, curl * 0.6, 0);
  if (!sniff && S.look && (S.lookW ?? 1) > 0.01 && hd < 0.5) A.look(S.look, (S.lookW ?? 0.8) * (1 - curl));
  A.turn('Head', sniff * 0.4 + hd * 0.4 + curl * 0.3 - stretch * 0.25, held(t, seed, 2.6) * 0.12 * (1 - curl) + curl * 0.6, held(t, seed + 5, 3.4) * 0.12 * (1 - down * 0.7));
  const fa = t - (S.flick ?? -99); const flick = fa >= 0 && fa < 0.35 ? sin(PI * fa / 0.35) : 0; A.turn('EarL', 0, 0, flick * 0.35); A.turn('EarR', 0, 0, -flick * 0.2);
  const wag = clamp(S.wag ?? 0.35); for (let i = 1; i <= 3; i++) { if (!A.b[`Tail${i}`]) continue; A.turn(`Tail${i}`, down * 0.15, sin(t * (2 + wag * 8) - i * 0.7) * 0.3 * (0.25 + wag) * (1 - curl * 0.8) + curl * 0.5, 0); }
  if (walk) { // diagonal pairs (FrontL+RearR, FrontR+RearL), each paw planted for 58 % of its cycle (Xmas57.posePet)
    A.holder.updateMatrixWorld(true);
    for (const [leg, ph] of [['FrontL', 0], ['RearR', 0], ['FrontR', 0.5], ['RearL', 0.5]]) {
      const s = leg.slice(-1); const front = leg.startsWith('Front');
      const [up, lwr, paw] = front ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
      if (!A.b[paw]) continue;
      const rest = A.restPos[paw].clone(); const x = (((walk.dist / C + ph) % 1) + 1) % 1; const beta = 0.58; let z; let lift = 0;
      if (x < beta) z = C * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -C * beta * 0.5 + C * beta * smooth(q); lift = sin(PI * q) * H * 0.05; }
      rest.z += z * k; const w = A.holder.localToWorld(rest); w.y = ground(w.x, w.z) + A.restPos[paw].y + lift * k;
      A.ik(up, lwr, paw, A.pos(paw).lerp(w, k), A.dir(0, 0, 1));
    }
  }
  const shut = max(blinks(t, seed * 7 + 3), 1 - clamp(S.eyes ?? 1));
  A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.5 * (S.eyes ?? 1), mouthSmileRight: 0.5 * (S.eyes ?? 1), cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: clamp(S.yawn || 0) * 0.5 + (S.pant || 0) * 0.15 });
  A.holder.updateMatrixWorld(true);
}

/** a pet following a polyline at a fixed time window: position, heading, distance walked (for the paws) at t */
export class PetPath {
  /** legs: [[t0, t1, [[x, z], ...]], ...] in time order; start [x, z, headingDeg]; faces [[t, deg, dur]] when still */
  constructor(start, legs, faces = []) {
    this.start = start; this.faces = faces; let x = start[0], z = start[1]; let done = 0;
    this.legs = legs.map(([a, b, pts]) => { const P = [[x, z], ...pts]; const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = { a, b, P, s, len: s.at(-1), before: done }; done += L.len; [x, z] = P.at(-1); return L; });
  }
  at(t) {
    let p = [this.start[0], this.start[1]]; let H = this.start[2] * PI / 180; let dist = 0; let k = 0;
    for (const L of this.legs) {
      if (t < L.a) break; const u = mj((t - L.a) / (L.b - L.a)); const s = u * L.len; dist = L.before + s;
      let i = 1; while (i < L.P.length - 1 && L.s[i] < s) i++; const q = (s - L.s[i - 1]) / max(1e-6, L.s[i] - L.s[i - 1]);
      p = [lerp(L.P[i - 1][0], L.P[i][0], q), lerp(L.P[i - 1][1], L.P[i][1], q)]; H = atan2(L.P[i][0] - L.P[i - 1][0], L.P[i][1] - L.P[i - 1][1]);
      if (t <= L.b) k = smooth((t - L.a) / 0.4) * (1 - smooth((t - L.b + 0.4) / 0.4));
    }
    for (const [ft, deg, d = 1] of this.faces) if (t > ft) { const kk = mj((t - ft) / d); H = H + Math.atan2(Math.sin(deg * PI / 180 - H), Math.cos(deg * PI / 180 - H)) * kk; }
    return { x: p[0], z: p[1], heading: H, walk: { dist, k } };
  }
}

// ================================================================== doves: an opt-in copy of the TwelveAnimals2.js dove (dove kind only)
const MV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
const SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CON = new THREE.ConeGeometry(1, 1, 12), SPH_LO = new THREE.SphereGeometry(1, 8, 6);
const sc3 = (s) => (typeof s === 'number' ? [s, s, s] : s);
class Acc {
  constructor() { this.l = []; }
  add(geo, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
    const g = geo.clone(); _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); const sc = sc3(s); _m4.compose(_v3.set(p[0], p[1], p[2]), _q, _s3.set(sc[0], sc[1], sc[2])); g.applyMatrix4(_m4);
    _c.set(col); const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.l.push(g.index ? g.toNonIndexed() : g); return this;
  }
  sph(col, p, s, r) { return this.add(SPH, col, p, s, r); }
  sl(col, p, s, r) { return this.add(SPH_LO, col, p, s, r); }
  cyl(col, p, rad, len, r) { return this.add(CYL, col, p, [rad, len, rad], r); }
  cone(col, p, rad, len, r) { return this.add(CON, col, p, [rad, len, rad], r); }
  tor(col, p, R, tube, r, arc = TAU, sc = [1, 1, 1]) { return this.add(new THREE.TorusGeometry(R, tube, 8, 24, arc), col, p, sc, r); }
  mesh(shadow = true) { const m = new THREE.Mesh(mergeGeometries(this.l, false), MV); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
}
const G3 = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); if (parent) parent.add(g); return g; };
function eyeMesh(ex, ez, er, iris = '#3a2418') {
  const a = new Acc();
  for (const s of [-1, 1]) {
    a.sph('#ffffff', [s * ex, 0, ez], [er, er * 1.12, er * 0.62], [0, s * 0.35, 0]); a.sph(iris, [s * (ex - er * 0.04), -er * 0.02, ez + er * 0.38], [er * 0.68, er * 0.78, er * 0.42], [0, s * 0.3, 0]);
    a.sph('#0b0b10', [s * (ex - er * 0.06), -er * 0.04, ez + er * 0.52], [er * 0.4, er * 0.46, er * 0.36], [0, s * 0.3, 0]); a.sph('#ffffff', [s * (ex - er * 0.2), er * 0.22, ez + er * 0.68], [er * 0.17, er * 0.17, er * 0.1]);
  }
  return a.mesh(false);
}
const onEll = (rx, ry, rz, th, ph) => [rx * sin(th) * cos(ph), ry * cos(th), rz * sin(th) * sin(ph)];
function scaleRows(a, rx, ry, rz, rows, cols, th0, dth, span, w, h, colA, colB) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const ph = PI / 2 + (c - (cols - 1) / 2) * (span / cols) + (r % 2 ? 0.5 : 0) * (span / cols); const th = th0 + r * dth; a.sl((r + c) % 2 ? colA : colB, onEll(rx, ry, rz, th, ph), [w, h, w * 0.55], [-(th - PI / 2) * 0.9, 0, 0]); } }
function wingMesh(side, u, col, col2, tipCol, big, o) {
  const a = new Acc(); const sx = side;
  a.sph(col, [sx * 0.2 * u * big, 0, -0.03 * u], [0.22 * u * big, 0.05 * u, 0.17 * u]); a.sph(col2, [sx * 0.13 * u * big, 0.025 * u, 0.0], [0.12 * u * big, 0.05 * u, 0.11 * u]);
  const nf = o.nf || 3; for (let k = 0; k < nf; k++) a.sph(tipCol, [sx * (0.33 + k * 0.025 * 3 / nf) * u * big, -0.005 * u, (-0.045 - 0.065 * 3 / nf * k) * u], [0.2 * u * big, 0.028 * u, 0.065 * u * 3 / nf], [0, sx * (-0.12 - 0.13 * 3 / nf * k), 0]);
  if (o.rows) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a.sl((r + c) % 2 ? o.rows[0] : o.rows[1], [sx * (0.07 + c * 0.06) * u * big, 0.032 * u + r * 0.002 * u, (0.07 - r * 0.045) * u], [0.032 * u * big, 0.014 * u, 0.026 * u]);
  return a.mesh();
}
function legMesh(u, L, col) {
  const a = new Acc(); a.cyl(col, [0, -L / 2, 0], 0.022 * u, L); a.sl(col, [0, -L * 0.55, -0.012 * u], [0.032 * u, 0.026 * u, 0.03 * u]);
  const t = new Acc(); for (let k = -1; k <= 1; k++) { t.sph(col, [k * 0.04 * u, 0.006 * u, 0.055 * u], [0.022 * u, 0.013 * u, 0.07 * u], [0, k * 0.3, 0]); t.sl('#fff2d8', [k * 0.047 * u, 0.006 * u, 0.12 * u], [0.011 * u, 0.009 * u, 0.014 * u]); } t.sph(col, [0, 0.006 * u, -0.03 * u], [0.018 * u, 0.012 * u, 0.04 * u]);
  return { shaft: a.mesh(), toes: t.mesh() };
}
// white-lilac restyle (PLAN.md 2.4); the toy heart on the chest of the ep 51 birds is left off (calmer, devotional)
const DOVE = { u: 0.25, body: '#e9e4f4', belly: '#fbf3f7', back: '#d6cfe8', head: '#efeaf8', beak: '#f2b4b0', leg: '#ee8fa2', wing: '#d9d2ea', wing2: '#fbf9fe', tail: '#d6cfe8', tail2: '#ffffff', L: 0.13 };
function makeDove(i, sizeMul) {
  const P = DOVE; const r = (k) => hash(2 * 50 + 7, i, k); const u = P.u * (0.95 + 0.1 * r(1)) * sizeMul; const L = P.L * u; const by = 0.30 * u; const hb = L + by * 0.88;
  const root = G3(null); const bp = G3(root, [0, hb, 0]); const body = new Acc();
  body.sph(P.body, [0, 0, 0], [0.34 * u, by, 0.37 * u]); body.sph(P.belly, [0, -0.07 * u, 0.1 * u], [0.28 * u, 0.24 * u, 0.27 * u]); body.sph(P.back, [0, 0.1 * u, -0.1 * u], [0.3 * u, 0.2 * u, 0.28 * u]);
  const tail = G3(bp, [0, 0.07 * u, -0.34 * u]); const tl = new Acc(); for (let q = -2; q <= 2; q++) { const a = q * 0.17; tl.sph(q % 2 ? P.tail : P.tail2, [sin(a) * 0.17 * u, 0, -cos(a) * 0.17 * u], [0.045 * u, 0.018 * u, 0.2 * u], [0, -a, 0]); }
  tail.add(tl.mesh()); tail.rotation.x = -0.25;
  const neck = G3(bp, [0, 0.2 * u, 0.22 * u]); const head = G3(neck, [0, 0.14 * u, 0.12 * u]); const hr = 0.24 * u;
  const ha = new Acc(); ha.sph(P.head, [0, 0, 0], [hr, hr * 0.97, hr]); ha.cone(P.beak, [0, -hr * 0.1, hr * 1.04], hr * 0.27, hr * 0.4, [PI / 2, 0, 0]);
  for (const s of [-1, 1]) ha.sph('#f7c3cc', [s * hr * 0.66, -hr * 0.22, hr * 0.66], [hr * 0.17, hr * 0.12, hr * 0.06], [0, s * 0.6, 0]);
  body.tor('#cfc6e6', [0, 0.1 * u, 0.2 * u], 0.17 * u, 0.028 * u, [PI / 2 + 0.35, 0, 0]);
  scaleRows(body, 0.27 * u, 0.24 * u, 0.3 * u, 3, 6, 1.55, 0.3, 1.7, 0.05 * u, 0.03 * u, '#fbeef4', '#f6e6ef');
  if (i === 0) for (let q = -1; q <= 1; q++) ha.sph('#f4f0fb', [q * hr * 0.12, hr * 0.98, -hr * 0.18], [hr * 0.08, hr * 0.26, hr * 0.1], [-0.4, 0, q * 0.25]);
  ha.sph('#fff8fb', [0, hr * 0.5, hr * 0.28], [hr * 0.6, hr * 0.38, hr * 0.5]);
  const bodyM = body.mesh(); bp.add(bodyM); head.add(ha.mesh());
  const jaw = G3(head, [0, -hr * 0.2, hr * 0.98]); { const ja = new Acc(); ja.cone(P.beak, [0, 0, hr * 0.2], hr * 0.22, hr * 0.42, [PI / 2, 0, 0]); jaw.add(ja.mesh()); }
  const eyes = eyeMesh(hr * 0.43, hr * 0.8, hr * 0.27); eyes.position.set(0, hr * 0.14, 0); head.add(eyes);
  const wing = [-1, 1].map((s) => { const w = G3(bp, [s * 0.30 * u, 0.12 * u, 0.0]); w.add(wingMesh(s, u, P.wing, P.wing2, P.wing2, 1.15, { rows: ['#e6e0f2', '#d8d0ea'], nf: 4 })); return w; });
  const leg = [], toes = []; for (const s of [-1, 1]) { const l = G3(bp, [s * 0.13 * u, L - hb, 0.02 * u]); const lm = legMesh(u, L, P.leg); l.add(lm.shaft); leg.push(l); const f = G3(l, [0, -L, 0]); f.add(lm.toes); toes.push(f); }
  root.name = `manger61_dove${i}`;
  return { i, u, L, hb, root, bp, bodyM, neck, head, eyes, jaw, tail, wing, leg, toes, hr, seed: r(99) };
}
/** hold-and-move signal in [-1, 1] (TwelveAnimals2.holdSig) */
function holdSig(t, seed, slot = 0.75, glide = 0.3) {
  const s = (seed * 1000) | 0; const chg = (k) => hash(s, k, 77) < 0.45 || (((k % 4) + 4) % 4) === 0; const last = (k) => { for (let q = 0; q < 4; q++) if (chg(k - q)) return k - q; return k - 3; };
  const uu = t / slot + seed * 13.7; const k = floor(uu); const f = (uu - k) * slot; const v = (kk) => hash(s, last(kk), 5) * 2 - 1; const cur = v(k);
  return chg(k) ? lerp(v(k - 1), cur, smooth(f / glide)) : cur;
}
/** 0..1 with a constant-speed middle and smooth ramps of fraction e at both ends (area-normalised) */
const trap = (u, e) => { const c = clamp(u); const v = 1 / (1 - e); if (c < e) return v * c * c / (2 * e); if (c > 1 - e) { const r = 1 - c; return 1 - v * r * r / (2 * e); } return v * (c - e / 2); };
const blinkAt = (t, seed) => { const P = 3.1 + seed * 2.3; const l = fr((t + seed * 17.3) / P) * P; return l < 0.16 ? sin(PI * l / 0.16) : 0; };

/** the three doves: perches, the look down, the bob and coo, the dawn circle. perches: [[x, y, z, headingDeg]];
 *  circle: { from, to, centre: [x, y, z], r, dir: +1|-1 } (one lap; the speed is reported by where(), checked <= 2 m/s) */
export class Doves61 {
  constructor({ perches, circle, scale = 1.1 }) {
    this.group = new THREE.Group(); this.group.name = 'manger61_doves'; this.perches = perches; this.circle = circle;
    this.birds = perches.map((p, i) => { const b = makeDove(i, scale); this.group.add(b.root); return b; });
  }
  /** world position, heading (rad) and flight state of dove i at t (takeoff, one lap, landing; staggered by 0.4 s per bird) */
  where(i, t) {
    const [px, py, pz, hd] = this.perches[i]; const C = this.circle; const perch = { p: V(px, py, pz), yaw: hd * PI / 180, fly: 0, speed: 0, flare: 0 };
    if (!C) return perch; const t0 = C.from + 0.3 * i, t1 = C.to - 2.4 + 0.15 * i; const up = 2.4, land = 2.4;
    if (t < t0 || t > t1 + land) return perch;
    const c = V(...C.centre); const a0 = atan2(pz - c.z, px - c.x); const R = C.r;
    const onC = (a) => V(c.x + R * cos(a), c.y + 0.25 * sin(a * 2), c.z + R * sin(a));
    const lapA = (tt) => a0 + C.dir * TAU * trap((tt - (t0 + up)) / (t1 - t0 - up), 0.12); // even speed, soft ends (peak = lap / (0.88 T))
    const at = (tt) => { if (tt <= t0) return perch.p.clone(); if (tt < t0 + up) { const k = mj((tt - t0) / up); const p = perch.p.clone().lerp(onC(a0), k); p.y += sin(PI * k) * 0.2; return p; }
      if (tt <= t1) return onC(lapA(tt)); if (tt >= t1 + land) return perch.p.clone(); const k = mj((tt - t1) / land); const p = onC(a0 + C.dir * TAU).lerp(perch.p, k); p.y += sin(PI * k) * 0.2; return p; };
    const p = at(t), q = at(t + 0.04); const vx = q.x - p.x, vz = q.z - p.z; const speed = hypot(vx, q.y - p.y, vz) / 0.04;
    const fly = smooth(ramp(t, t0, t0 + 0.25)) * (1 - smooth(ramp(t, t1 + land - 0.25, t1 + land)));
    return { p, yaw: hypot(vx, vz) > 1e-4 ? atan2(vx, vz) : perch.yaw, fly, speed, flare: win(t, t1 + land - 0.6, t1 + land + 0.2, 0.2, 0.3) };
  }
  /** cues: { lookDown(t) 0..1, bob(t) 0..1, coo(t) 0..1 } */
  pose(t, cues = {}) {
    for (const b of this.birds) {
      const W = this.where(b.i, t); const sd = b.seed; const R = b.root;
      R.position.copy(W.p); R.rotation.set(0, W.yaw, 0, 'XYZ');
      const quiet = 1 - W.fly; const br = sin(TAU * (t * (0.4 + 0.2 * sd) + sd)) * quiet; const coo = cues.coo ? cues.coo(t - 0.3 * b.i) : 0;
      b.bodyM.scale.set(1 + 0.012 * br + 0.05 * coo, 1 + 0.02 * br + 0.04 * coo, 1 + 0.012 * br + 0.07 * coo);
      const lookDown = (cues.lookDown ? cues.lookDown(t - 0.25 * b.i) : 0) * quiet; const bob = (cues.bob ? cues.bob(t - 0.2 * b.i) : 0) * quiet;
      b.bp.rotation.set(0.014 * holdSig(t, sd + 0.5, 1.3, 0.5) * quiet + lookDown * 0.12 + W.fly * 0.1, 0, 0.022 * holdSig(t, sd + 0.9, 1.6, 0.5) * quiet);
      b.bp.position.y = b.hb + bob * 0.012 * max(0, sin(TAU * 2.5 * t));
      b.eyes.scale.y = 1 - 0.92 * blinkAt(t, sd) * (1 - W.fly * 0.7);
      const hy = 0.55 * holdSig(t, sd, 0.75, 0.3) * quiet * (1 - lookDown), hp = 0.14 * holdSig(t, sd + 0.31, 1.0) * quiet + lookDown * 0.6;
      b.neck.rotation.set(lookDown * 0.45 + bob * 0.25 * max(0, sin(TAU * 2.5 * t)), 0, 0); b.head.rotation.set(hp, hy, 0.16 * holdSig(t, sd + 0.62, 1.4, 0.4) * quiet);
      b.jaw.rotation.x = 0.05 * coo;
      const flap = t * (2.6 + min(1.9, 0.3 * W.speed)) + sd; const wamp = W.fly * (0.55 + 0.35 * W.flare); const fold = -1.45, open = 0.2;
      for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; const w = b.wing[s]; const ang = fold + (open - fold) * W.fly + wamp * sin(TAU * flap); w.rotation.set(0, -sg * 0.35 * wamp * cos(TAU * flap), sg * ang); }
      b.tail.rotation.x = -0.25 - 0.3 * W.fly * W.flare;
      for (let k = 0; k < 2; k++) { const tuck = W.fly * (1 - W.flare); b.leg[k].rotation.x = -1.15 * tuck; b.leg[k].scale.y = 1 - 0.5 * tuck; b.toes[k].rotation.x = -0.9 * tuck; }
    }
    this.group.updateMatrixWorld(true);
  }
  /** the toes of dove i in world space (checks: on the ridge) */
  feet(i) { return this.birds[i].toes.map((f) => f.getWorldPosition(V())); }
}
