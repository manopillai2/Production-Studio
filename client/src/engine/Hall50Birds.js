// Episode 50 "Deck the Halls": detailed, living village birds (v3, buildVillage({ detail: 3 })). Pure functions of song time t, seeded hashes only.
// Species: robin (red breast), blue tit, house sparrow, snowy owl. Every bird is a small skinned-by-groups rig:
//   root (feet-contact point at y = 0) -> body (pivot at the hips; pitch/peck) -> head (turn/tilt, own eye mesh that blinks), tail (fan + flick), 2 wings (arm + hand, folded or flapping), legs.
// Perched birds stand ON their perch (feet at the perch height), turn their heads, peck, hop-and-turn, flick the tail, blink and breathe.
// Travellers take off from a perch, circle, and land again (flare, legs down, wings folded); a small flock circles over the roofs with flap bursts and glides.
// Axes as in the village: metres, y up, bird local +z = forward.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, min, max, floor, sqrt, atan2, hypot } = Math;
const TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - floor(x);
const hash = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const lerpAngle = (a, b, k) => { const d = ((b - a + PI) % TAU + TAU) % TAU - PI; return a + d * k; };
/** a held random value in -1..1 that changes every `per` seconds with a quick ease (head looks, glances) */
const held = (t, seed, per, ease = 0.16) => { const k = floor(t / per); const u = t / per - k; return lerp(hash((k - 1) * 1.7 + seed) * 2 - 1, hash(k * 1.7 + seed) * 2 - 1, sm(0, ease, u)); };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ geometry helpers (merged per part, colours in vertices, optional top/bottom gradient)
const SPH = new THREE.SphereGeometry(1, 12, 8); const SPH_S = new THREE.SphereGeometry(1, 8, 6); const SPH_T = new THREE.SphereGeometry(1, 6, 4);
const CONE = new THREE.ConeGeometry(1, 1, 8); const CYL = new THREE.CylinderGeometry(1, 1, 1, 6);
const _m = new THREE.Matrix4(); const _q = new THREE.Quaternion(); const _e = new THREE.Euler(); const _p = new THREE.Vector3(); const _s = new THREE.Vector3(); const _up = V3(0, 1, 0);
class G {
  constructor() { this.gs = []; }
  put(geo, m, col, grad = true) {
    const g = geo.clone(); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
    const c1 = new THREE.Color(Array.isArray(col) ? col[0] : col); const c2 = new THREE.Color(Array.isArray(col) ? col[1] : col);
    for (let i = 0; i < n; i++) { const ny = grad ? g.attributes.position.getY(i) : 1; const k = sm(-0.95, 0.95, ny); a[i * 3] = lerp(c2.r, c1.r, k); a[i * 3 + 1] = lerp(c2.g, c1.g, k); a[i * 3 + 2] = lerp(c2.b, c1.b, k); }
    g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.applyMatrix4(m); this.gs.push(g); return this;
  }
  /** ellipsoid: col (hex | [top, bottom]), centre, radii, euler rot, detail 0 = fine, 1 = medium, 2 = coarse */
  ell(col, c, r, rot = [0, 0, 0], lod = 1) {
    _m.compose(_p.set(c[0], c[1], c[2]), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.set(r[0], r[1], r[2]));
    return this.put(lod === 0 ? SPH : lod === 1 ? SPH_S : SPH_T, _m, col);
  }
  cone(col, a, b, r) { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); _q.setFromUnitVectors(_up, d.normalize()); _m.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(r, L, r)); return this.put(CONE, _m, col, false); }
  rod(col, a, b, r) { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); _q.setFromUnitVectors(_up, d.normalize()); _m.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(r, L, r)); return this.put(CYL, _m, col, false); }
  /** one flat feather in the xz plane: root point, angle (0 = along +x, positive sweeps toward -z), length, width */
  feather(col, root, a, l, w, th = 0.0035) { return this.ell(col, [root[0] + cos(a) * l / 2, root[1], root[2] - sin(a) * l / 2], [l / 2, th, w / 2], [0, a, 0], 2); }
  build() { const g = mergeGeometries(this.gs, false); this.gs.forEach((x) => x.dispose()); g.computeBoundingSphere(); return g; }
}
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 });
const MAT_EYE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0 });

// ------------------------------------------------------------------ the species (dimensions in metres, cartoon-sized so they read from the main lens)
const SPECIES = {
  robin: { rx: 0.072, ry: 0.078, rz: 0.092, legL: 0.072, headR: 0.056, Sp: 0.21, chord: 0.15, tailL: 0.095, pitch: -0.34, eye: 0.0125, legCol: '#7e5e50', beak: '#3b2d27', beakL: 0.03, beakR: 0.012 },
  tit: { rx: 0.062, ry: 0.066, rz: 0.08, legL: 0.062, headR: 0.05, Sp: 0.18, chord: 0.13, tailL: 0.08, pitch: -0.3, eye: 0.0115, legCol: '#5d6e7a', beak: '#262626', beakL: 0.022, beakR: 0.01 },
  sparrow: { rx: 0.072, ry: 0.074, rz: 0.094, legL: 0.066, headR: 0.054, Sp: 0.21, chord: 0.15, tailL: 0.095, pitch: -0.26, eye: 0.0125, legCol: '#a08165', beak: '#85735a', beakL: 0.03, beakR: 0.0145 },
  owl: { rx: 0.16, ry: 0.2, rz: 0.15, legL: 0.07, headR: 0.125, Sp: 0.44, chord: 0.3, tailL: 0.2, pitch: -0.85, eye: 0.03, legCol: '#f6f7fb', beak: '#2a2a2e', beakL: 0.04, beakR: 0.022 },
};
const MODELS = {};
function parts(kind) {
  if (MODELS[kind]) return MODELS[kind];
  const S = SPECIES[kind]; const { rx, ry, rz, legL, headR, Sp, chord: c, tailL } = S;
  const by = ry * 0.9; const body = new G(); const head = new G(); const eyes = new G(); const tail = new G(); const arm = new G(); const hand = new G(); const leg = new G();
  const owl = kind === 'owl';
  const rnd = (i) => hash(i * 12.9 + (kind.length * 7.3));
  // ---- body (frame origin = hips) ----
  if (kind === 'robin') {
    body.ell(['#8e6e51', '#b28d68'], [0, by, 0], [rx, ry, rz], [0, 0, 0], 0);                                   // brown back and flank
    body.ell(['#f3ebde', '#fff8ec'], [0, by - 0.034, -rz * 0.2], [rx * 0.92, ry * 0.82, rz * 0.72], [0, 0, 0], 0);   // pale belly
    body.ell(['#f4673a', '#ee5430'], [0, by - 0.01, rz * 0.4], [rx * 0.95, ry * 0.8, rz * 0.64], [0, 0, 0], 0);       // the red breast
    body.ell('#7f9a9f', [0, by + ry * 0.02, rz * 0.58], [rx * 0.66, ry * 0.9, rz * 0.2], [0, 0, 0], 1);               // grey edge band round the breast
    for (let i = 0; i < 14; i++) { const a = rnd(i) * TAU; body.ell('#6c5039', [cos(a) * rx * 0.55, by + ry * (0.55 + 0.35 * rnd(i + 20)), -rz * (0.1 + 0.8 * rnd(i + 40))], [0.012, 0.004, 0.02], [0, a, 0], 2); }
  } else if (kind === 'tit') {
    body.ell(['#a6c25f', '#c7d77a'], [0, by, 0], [rx, ry, rz], [0, 0, 0], 0);                                 // olive-green back
    body.ell(['#fff39a', '#ffd23d'], [0, by - 0.022, rz * 0.12], [rx * 1.03, ry * 0.93, rz * 0.95], [0, 0, 0], 0);     // yellow breast
    body.ell('#2c3a5a', [0, by - 0.03, rz * 0.3], [0.006, ry * 0.96, rz * 0.6], [0, 0, 0], 1);                       // dark belly stripe
  } else if (kind === 'sparrow') {
    body.ell(['#9a7752', '#b49470'], [0, by, 0], [rx, ry, rz], [0, 0, 0], 0);
    body.ell(['#d9d1c1', '#efe8d9'], [0, by - 0.03, rz * 0.12], [rx * 0.93, ry * 0.84, rz * 0.84], [0, 0, 0], 0);      // pale grey-buff chest and belly
    body.ell('#2f2824', [0, by + ry * 0.2, rz * 0.82], [rx * 0.36, ry * 0.36, rz * 0.26], [0.4, 0, 0], 1);             // the black bib
    for (let i = 0; i < 18; i++) { const a = (rnd(i) - 0.5) * 2.2; body.ell('#5b4330', [sin(a) * rx * 0.75, by + ry * 0.78, -rz * (0.05 + 0.85 * rnd(i + 30))], [0.0045, 0.004, 0.024], [0, 0, 0], 2); }
  } else {
    body.ell(['#fbfbff', '#eef0f8'], [0, by, 0], [rx, ry, rz], [0, 0, 0], 0);                                  // snowy owl: white with dark flecks
    for (let i = 0; i < 46; i++) { const th = rnd(i) * TAU; const ph = (rnd(i + 50) - 0.2) * 1.9; const nx = cos(ph) * sin(th); const ny = sin(ph); const nz = cos(ph) * cos(th); if (nz > 0.55) continue;
      body.ell('#53586a', [nx * rx * 1.0, by + ny * ry * 1.0, nz * rz * 1.0], [0.016, 0.004, 0.009], [ph * 0.3, th, 0], 2); }
  }
  // ---- head (frame origin = neck pivot; head centre offset up and forward) ----
  const hc = owl ? [0, 0.045, 0.03] : [0, 0.026, 0.034]; const hr = headR;
  if (kind === 'robin') {
    head.ell(['#8e6e51', '#a07d5a'], hc, [hr, hr * 0.97, hr * 1.02], [0, 0, 0], 0);
    head.ell(['#f6683a', '#ee5430'], [hc[0], hc[1] - hr * 0.1, hc[2] + hr * 0.16], [hr * 0.93, hr * 0.84, hr * 0.92], [0, 0, 0], 0);      // red face and throat
    head.ell('#8aa0a3', [0, hc[1] + hr * 0.5, hc[2] + hr * 0.5], [hr * 0.7, hr * 0.12, hr * 0.28], [-0.3, 0, 0], 2);                    // slight grey brow line
  } else if (kind === 'tit') {
    head.ell('#f6f6f4', hc, [hr, hr * 0.97, hr * 1.02], [0, 0, 0], 0);                                         // white cheeks
    head.ell(['#3d8ad3', '#5aa6e4'], [hc[0], hc[1] + hr * 0.38, hc[2] - hr * 0.05], [hr * 0.9, hr * 0.62, hr * 0.98], [0, 0, 0], 0);   // blue cap
    head.ell('#20242c', [hc[0], hc[1] - hr * 0.03, hc[2] + hr * 0.12], [hr * 1.03, hr * 0.12, hr * 0.7], [0, 0, 0], 1);               // black eye stripe
    head.ell('#20242c', [hc[0], hc[1] - hr * 0.62, hc[2] + hr * 0.26], [hr * 0.18, hr * 0.22, hr * 0.5], [0, 0, 0], 2);                // black chin
  } else if (kind === 'sparrow') {
    head.ell(['#d3c9b7', '#e1d9c8'], hc, [hr, hr * 0.97, hr * 1.02], [0, 0, 0], 0);                             // grey-buff cheeks
    head.ell(['#9a5a3b', '#b26b46'], [hc[0], hc[1] + hr * 0.36, hc[2] - hr * 0.12], [hr * 0.93, hr * 0.64, hr * 0.98], [0, 0, 0], 0);   // chestnut cap
    head.ell('#2f2824', [hc[0], hc[1] - hr * 0.02, hc[2] + hr * 0.2], [hr * 1.02, hr * 0.1, hr * 0.62], [0, 0, 0], 1);                 // dark eye stripe
    head.ell('#2f2824', [hc[0], hc[1] - hr * 0.5, hc[2] + hr * 0.5], [hr * 0.38, hr * 0.28, hr * 0.4], [0, 0, 0], 1);                  // bib top
  } else {
    head.ell(['#fdfdff', '#f0f2f9'], hc, [hr, hr * 0.96, hr * 0.98], [0, 0, 0], 0);                             // round white head
    head.ell('#e9ecf5', [hc[0], hc[1] - hr * 0.04, hc[2] + hr * 0.5], [hr * 0.82, hr * 0.7, hr * 0.4], [0, 0, 0], 1);                  // facial disc
    for (let i = 0; i < 16; i++) { const th = (rnd(i) - 0.5) * 2.6; const ph = rnd(i + 5) * 1.0; head.ell('#53586a', [hc[0] + sin(th) * hr * 0.9 * cos(ph), hc[1] + hr * 0.4 + sin(ph) * hr * 0.6, hc[2] - hr * 0.1 + cos(th) * hr * 0.3 * cos(ph)], [0.012, 0.004, 0.008], [0, th, 0], 2); }
  }
  // beak: upper + lower, slightly open at the base for the cartoon feel; the owl's is short, hooked and half hidden in the face feathers
  const bz = hc[2] + hr * (owl ? 0.9 : 0.86); const by0 = hc[1] - hr * (owl ? 0.22 : 0.1); const bl = S.beakL; const br = S.beakR;
  if (owl) { head.cone(S.beak, [0, by0, bz - 0.01], [0, by0 - 0.026, bz + bl * 0.8], br); }
  else {
    head.cone(S.beak, [0, by0 + 0.002, bz - 0.01], [0, by0 - 0.002, bz + bl], br);
    head.cone(kind === 'sparrow' ? '#7a694f' : S.beak, [0, by0 - 0.004, bz - 0.008], [0, by0 - 0.007, bz + bl * 0.82], br * 0.78);
  }
  // owl feathery ear-less brows; others get a tiny nostril dot
  // ---- eyes: dark (or yellow iris + pupil) with two highlights; built around their own pivot so the blink squashes them in place ----
  const ex = owl ? hr * 0.42 : hr * 0.72; const ey = hc[1] + hr * (owl ? 0.06 : 0.14); const ez = hc[2] + hr * (owl ? 0.8 : 0.58); const er = S.eye;
  for (const sx of [-1, 1]) {
    const o = [sx * ex, 0, 0];
    if (owl) {
      eyes.ell('#ffd53a', [o[0], 0, 0], [er, er * 1.02, er * 0.5], [0, sx * 0.25, 0], 0);
      eyes.ell('#16130f', [o[0], 0, er * 0.18], [er * 0.52, er * 0.54, er * 0.42], [0, sx * 0.25, 0], 1);
      eyes.ell('#ffffff', [o[0] - sx * er * 0.22, er * 0.3, er * 0.5], [er * 0.2, er * 0.2, er * 0.1], [0, 0, 0], 2);
      eyes.ell('#ffffff', [o[0] + sx * er * 0.18, -er * 0.22, er * 0.5], [er * 0.1, er * 0.1, er * 0.06], [0, 0, 0], 2);
    } else {
      eyes.ell('#120e0d', [o[0], 0, 0], [er * 0.82, er, er * 0.9], [0, 0, 0], 0);
      eyes.ell('#ffffff', [o[0] + sx * er * 0.2, er * 0.42, er * 0.5], [er * 0.34, er * 0.34, er * 0.3], [0, 0, 0], 1);
      eyes.ell('#e8f1ff', [o[0] - sx * er * 0.2, -er * 0.3, er * 0.62], [er * 0.16, er * 0.16, er * 0.12], [0, 0, 0], 2);
    }
  }
  const eyePivot = [0, ey, ez];
  // ---- tail: layered, fanned feathers pointing back ----
  const tcol = { robin: ['#7b5d44', '#94755a'], tit: ['#4e82c4', '#6a9bd8'], sparrow: ['#7e6549', '#96795a'], owl: ['#f6f7fb', '#e6e8f2'] }[kind];
  for (let i = 0; i < 5; i++) { const k = i - 2; tail.feather(tcol, [0, i * 0.0018, -0.002], PI / 2 + k * 0.13, tailL * (1 - abs(k) * 0.045), c * 0.28, 0.0035); }
  if (owl) for (let i = 0; i < 3; i++) tail.ell('#53586a', [0, 0.005, -tailL * (0.3 + i * 0.25)], [0.05, 0.002, 0.012], [0, 0, 0], 2);
  // ---- wing (right-wing frame: span along +x, chord toward -z): arm (coverts + secondaries) and hand (primaries) ----
  const wcol = { robin: ['#7d5f45', '#9a7a5c'], tit: ['#4b82c6', '#6aa0de'], sparrow: ['#8a6a48', '#a8865f'], owl: ['#fbfbff', '#eceef7'] }[kind];
  const ecol = { robin: ['#9c7c5c', '#b79774'], tit: ['#3a6aa6', '#5b8dca'], sparrow: ['#5e4630', '#7a5c40'], owl: ['#e7e9f3', '#d6d9e8'] }[kind];
  arm.ell(wcol, [Sp * 0.25, 0, -c * 0.06], [Sp * 0.27, c * 0.05, c * 0.2], [0, 0, 0], 1);
  for (let i = 0; i < 4; i++) arm.feather(wcol, [Sp * (0.04 + i * 0.12), 0.003, -c * 0.1], 0.14 + i * 0.05, Sp * 0.3, c * 0.2, 0.004);
  for (let i = 0; i < 5; i++) arm.feather(i % 2 ? ecol : wcol, [Sp * (0.04 + i * 0.1), -0.003, -c * 0.16], 0.28 + i * 0.07, Sp * (0.42 - i * 0.012), c * 0.22, 0.0035);
  if (kind === 'tit') { arm.ell('#f4f4ee', [Sp * 0.3, 0.005, -c * 0.12], [Sp * 0.16, 0.004, c * 0.06], [0, 0.2, 0], 2); }
  if (kind === 'sparrow') { arm.ell('#efe6d2', [Sp * 0.28, 0.005, -c * 0.1], [Sp * 0.15, 0.004, c * 0.05], [0, 0.2, 0], 2); }
  if (owl) for (let i = 0; i < 12; i++) arm.ell('#53586a', [Sp * (0.1 + 0.4 * rnd(i)), 0.006, -c * (0.05 + 0.3 * rnd(i + 9))], [0.02, 0.003, 0.01], [0, 0.3, 0], 2);
  for (let i = 0; i < 3; i++) hand.feather(wcol, [Sp * 0.02 * i, 0.004, -c * 0.06 * i], -0.04 + i * 0.1, Sp * 0.3, c * 0.2, 0.004);
  for (let i = 0; i < 6; i++) hand.feather(i % 2 ? ecol : wcol, [Sp * 0.012 * i, 0, -c * 0.02 * i - c * 0.06], -0.06 + i * 0.12, Sp * (0.52 - i * 0.022), c * 0.19, 0.0035);
  if (owl) for (let i = 0; i < 6; i++) hand.ell('#53586a', [Sp * (0.3 + 0.18 * rnd(i)), 0.006, -c * (0.1 + 0.2 * rnd(i + 3))], [0.018, 0.003, 0.009], [0, 0.4, 0], 2);
  else for (let i = 0; i < 3; i++) hand.ell(kind === 'tit' ? '#2f5a96' : '#4b392a', [Sp * (0.44 - i * 0.02), 0.005, -c * (0.1 + 0.07 * i)], [Sp * 0.05, 0.003, c * 0.03], [0, 0.4 + i * 0.1, 0], 2);
  // ---- one leg hanging from its hip: leg tube + toes (feathered boots for the owl) ----
  const lc = S.legCol; const lr = owl ? 0.022 : 0.0048; const ty = owl ? 0.0145 : 0.0036;
  for (const m of [1, -1]) {                                              // both legs in one mesh (they always move together)
    const x0 = m * rx * 0.34;
    if (owl) leg.ell(lc, [x0, -legL * 0.42, 0.004], [0.04, legL * 0.6, 0.044], [0, 0, 0], 1);
    else leg.rod(lc, [x0, 0, 0], [x0, -legL, 0], lr);
    for (const a of [-0.5, 0, 0.5]) leg.rod(lc, [x0, -legL + ty, 0], [x0 + sin(a) * (owl ? 0.05 : 0.034), -legL + ty, cos(a) * (owl ? 0.05 : 0.034)], owl ? 0.014 : 0.0036);
    leg.rod(lc, [x0, -legL + ty, 0], [x0, -legL + ty, owl ? -0.03 : -0.02], owl ? 0.011 : 0.0032);
  }
  const out = { S, body: body.build(), head: head.build(), eyes: eyes.build(), tail: tail.build(), arm: arm.build(), hand: hand.build(), leg: leg.build(), eyePivot, by, hc };
  MODELS[kind] = out; return out;
}
// fold orientation of a wing (right-wing frame): span -> backward, chord -> down; blended with the flapping rotation
const _fold = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, -1), V3(-1, 0, 0), V3(0, 1, 0)));
const _qa = new THREE.Quaternion(); const _qb = new THREE.Quaternion();

class Bird {
  constructor(kind, parent, seed = 0) {
    const P = parts(kind); this.kind = kind; this.P = P; this.seed = seed; const S = P.S;
    this.root = new THREE.Group(); this.root.name = `bird-${kind}`; this.root.rotation.order = 'YXZ'; parent.add(this.root);
    const mesh = (geo, mat = MAT) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false; m.matrixAutoUpdate = true; return m; };
    this.body = new THREE.Group(); this.body.position.set(0, S.legL, 0); this.body.rotation.order = 'YXZ'; this.root.add(this.body); this.body.add(mesh(P.body));
    this.neck = new THREE.Group(); this.neck.position.set(0, P.by + S.ry * (kind === 'owl' ? 0.55 : 0.5), S.rz * (kind === 'owl' ? 0.42 : 0.5)); this.neck.rotation.order = 'YXZ'; this.body.add(this.neck); this.neck.add(mesh(P.head));
    this.eyes = mesh(P.eyes, MAT_EYE); this.eyes.position.set(...P.eyePivot); this.eyes.castShadow = false;
    // eyes geometry was built around y = 0, z = 0 on the pivot; shift the pivot back to the head frame
    this.neck.add(this.eyes);
    this.tail = new THREE.Group(); this.tail.position.set(0, P.by + S.ry * 0.05, -S.rz * 0.84); this.tail.rotation.order = 'YXZ'; this.body.add(this.tail); this.tail.add(mesh(P.tail));
    this.wings = [1, -1].map((m) => {
      const sh = new THREE.Group(); sh.position.set(m * S.rx * 0.84, P.by + S.ry * 0.42, S.rz * 0.2); sh.scale.x = m; this.body.add(sh);
      const w = new THREE.Group(); sh.add(w); w.add(mesh(P.arm)); const h = new THREE.Group(); h.position.x = S.Sp * 0.52; w.add(h); h.add(mesh(P.hand)); return { w, h };
    });
    this.leg = new THREE.Group(); this.leg.position.set(0, S.legL, S.rz * 0.04); this.root.add(this.leg); this.leg.add(mesh(P.leg));
    this.flapSeed = hash(seed * 3.7) * TAU; this.flapW = 33 + 4 * hash(seed * 5.1);
  }
  /** s: pose { pos, yaw, pitch, roll, fold 0..1, flap amp, flapT, tuck 0..1, headYaw, headPitch, headRoll, blink, bodyPitch, tailPitch, tailSpread, lift, breathe, hopRoll } */
  apply(s, t) {
    const S = this.P.S; const r = this.root;
    r.position.set(s.pos[0], s.pos[1] + (s.lift || 0), s.pos[2]); r.rotation.set(s.pitch || 0, s.yaw || 0, s.roll || 0);
    const k = 1 + (s.breathe || 0); this.body.rotation.x = s.bodyPitch || 0; this.body.scale.set(k, k, k);
    this.neck.rotation.set(s.headPitch || 0, s.headYaw || 0, s.headRoll || 0);
    this.eyes.scale.y = max(0.08, 1 - (s.blink || 0) * 0.93);
    this.tail.rotation.set(s.tailPitch || 0, s.tailYaw || 0, 0); this.tail.scale.set(1 + (s.tailSpread || 0) * 0.7, 1, 1);
    const fold = s.fold; const ph = this.flapSeed + t * this.flapW;
    for (let i = 0; i < 2; i++) {
      const wing = this.wings[i]; const sg = i === 0 ? 1 : 0.94;     // tiny left/right difference
      const fl = (s.flap || 0) * sin(ph + i * 0.05) * sg + 0.1 * (1 - fold); const flH = (s.flap || 0) * sin(ph - 0.75) * 1.05 * sg;
      _qa.setFromAxisAngle(V3(0, 0, 1), fl); _qa.multiply(_qb.setFromAxisAngle(V3(0, 1, 0), 0.2 * (1 - fold) - 0.06 * (s.flap || 0) * cos(ph)));
      wing.w.quaternion.copy(_qa).slerp(_fold, fold); wing.w.scale.x = 1 - 0.36 * fold;
      wing.h.rotation.set(0, 0.0, flH * (1 - fold) + 0.0); wing.h.rotation.y = 0.5 * fold * (this.kind === 'owl' ? 0.6 : 1);
    }
    const tk = s.tuck || 0;
    this.leg.scale.y = 1 - 0.55 * tk; this.leg.rotation.x = tk * 1.25;
  }
}

// ------------------------------------------------------------------ behaviours
const perchedPose = (b, t, base, o = {}) => {
  const sd = b.seed; const owl = b.kind === 'owl'; const S = b.P.S;
  // look around: held glances; occasional long look for owls
  const per = owl ? 6.2 : 1.9 + hash(sd) * 1.3;
  const hy = held(t, sd * 1.3, per) * (owl ? 2.4 : 1.15); const hp = held(t, sd * 2.1 + 4, per * 1.4) * 0.28 + (owl ? 0 : 0.06);
  const bl = (() => { const per2 = owl ? 4.4 : 3.1; const u = frac((t + sd * 1.7) / per2) * per2; return u < 0.16 ? sin(PI * u / 0.16) : 0; })();
  // peck (two quick dips) in some cycles
  let pk = 0; if (!owl && !o.noPeck) { const per3 = 6.4 + hash(sd * 4.4) * 3; const kk = floor((t + sd * 2.3) / per3); const u = frac((t + sd * 2.3) / per3); if (hash(kk + sd) < 0.5 && u > 0.35 && u < 0.6) { const v = (u - 0.35) / 0.25; pk = 0.5 * (1 - cos(TAU * 2 * v)); } }
  // hop-and-turn: every ~12 s, in some cycles the bird jumps and faces the other way
  let lift = 0; let yaw = base.yaw; if (!owl && !o.noHop) {
    const per4 = 11 + hash(sd * 7.1) * 4; const k4 = floor((t + sd * 4) / per4); const u4 = frac((t + sd * 4) / per4); let par = 0; for (let j = 0; j < k4; j++) if (hash(j + sd * 3) < 0.45) par++;
    const hopping = hash(k4 + sd * 3) < 0.45; const v = hopping ? clamp((u4 - 0.55) / 0.08) : 0; if (hopping && v > 0 && v < 1) lift = 0.05 * sin(PI * v);
    yaw = base.yaw + PI * (par + (hopping ? sm(0, 1, v) : 0));
  }
  const flick = sm(0, 0.12, frac((t + sd) / 2.7)) * (1 - sm(0.12, 0.3, frac((t + sd) / 2.7))) * (hash(floor((t + sd) / 2.7) + sd) < 0.6 ? 1 : 0);
  return {
    pos: base.pos, yaw, fold: 1, flap: 0, tuck: 0, lift, headYaw: hy, headPitch: hp + pk * 0.4, blink: bl, bodyPitch: S.pitch + pk * (owl ? 0 : 0.62), tailPitch: -0.18 + flick * 0.4 - pk * 0.35, tailSpread: 0, breathe: 0.012 * sin(t * 2.7 + sd) + (owl ? 0.01 * sin(t * 1.3) : 0),
  };
};
/** curved path helper: cubic Hermite between two points with end velocities (m/s) over `dur` s */
const herm = (p0, v0, p1, v1, dur, u, out) => {
  const u2 = u * u; const u3 = u2 * u; const h00 = 2 * u3 - 3 * u2 + 1; const h10 = u3 - 2 * u2 + u; const h01 = -2 * u3 + 3 * u2; const h11 = u3 - u2;
  const d00 = 6 * u2 - 6 * u; const d10 = 3 * u2 - 4 * u + 1; const d01 = -6 * u2 + 6 * u; const d11 = 3 * u2 - 2 * u;
  for (let i = 0; i < 3; i++) { out.p[i] = h00 * p0[i] + h10 * v0[i] * dur + h01 * p1[i] + h11 * v1[i] * dur; out.v[i] = (d00 * p0[i] + d10 * v0[i] * dur + d01 * p1[i] + d11 * v1[i] * dur) / dur; }
};

/** a bird that perches, takes off, circles, approaches and lands again on the same perch (cycle of T seconds) */
class Traveller {
  constructor(bird, perch, o) {
    this.b = bird; this.perch = perch; this.o = Object.assign({ T: 38, P: 15, ph: 0, R: 5.5, h: 5, dir: 1, ox: 4, oz: 0, tT: 3.2, tA: 3.8, spd: 4.2 }, o);
    this.o.a0 = atan2(-this.o.oz, -this.o.ox); this.tmp = { p: [0, 0, 0], v: [0, 0, 0] }; this.face = [sin(perch.yaw), 0, cos(perch.yaw)];
  }
  orbit(tau, out) {
    const o = this.o; const cx = this.perch.p[0] + o.ox; const cz = this.perch.p[2] + o.oz; const w = o.spd / o.R * o.dir; const a = o.a0 + w * tau;
    out.p[0] = cx + cos(a) * o.R; out.p[2] = cz + sin(a) * o.R; out.p[1] = this.perch.p[1] + o.h + 0.5 * sin(tau * 0.8 + this.b.seed);
    out.v[0] = -sin(a) * o.spd * o.dir; out.v[2] = cos(a) * o.spd * o.dir; out.v[1] = 0.4 * 0.8 * cos(tau * 0.8 + this.b.seed);
  }
  state(t) {
    const o = this.o; const tau = (((t + o.ph) % o.T) + o.T) % o.T; const p = this.perch; const pp = p.p; const tmp = this.tmp;
    const to = o.P + o.tT; const ta = o.T - o.tA; let mode; const out = { pos: [0, 0, 0], vel: [0, 0, 0], mode: 'perch', tau };
    if (tau < o.P) { out.pos = pp.slice(); return out; }
    if (tau < to) { mode = 'takeoff'; const e = { p: [0, 0, 0], v: [0, 0, 0] }; this.orbit(to, e); herm(pp, [this.face[0] * 0.8, 3.4, this.face[2] * 0.8], e.p, e.v, o.tT, (tau - o.P) / o.tT, tmp); out.mode = mode; out.pos = tmp.p.slice(); out.vel = tmp.v.slice(); out.u = (tau - o.P) / o.tT; return out; }
    if (tau < ta) { this.orbit(tau, tmp); out.mode = 'orbit'; out.pos = tmp.p.slice(); out.vel = tmp.v.slice(); return out; }
    const e = { p: [0, 0, 0], v: [0, 0, 0] }; this.orbit(ta, e); const u = (tau - ta) / o.tA;
    herm(e.p, e.v, pp, [this.face[0] * 0.55, -0.35, this.face[2] * 0.55], o.tA, u, tmp); out.mode = 'approach'; out.pos = tmp.p.slice(); out.vel = tmp.v.slice(); out.u = u; out.left = o.T - tau; if (out.pos[1] < pp[1]) out.pos[1] = pp[1]; return out;
  }
  pose(t) {
    const o = this.o; const st = this.state(t); const S = this.b.P.S;
    if (st.mode === 'perch') {
      const base = { pos: st.pos, yaw: this.perch.yaw }; const pz = perchedPose(this.b, t, base, { noHop: true });
      const toff = sm(o.P - 0.5, o.P, st.tau);       // crouch just before taking off
      pz.bodyPitch += 0.35 * toff; pz.lift = 0; pz.tailPitch += 0.1 * toff; return pz;
    }
    const sp = hypot(st.vel[0], st.vel[2]); const yawV = atan2(st.vel[0], st.vel[2]);
    // turn rate from a short look ahead
    const dt = 0.25; const ahead = this.stateV(t + dt); const yawA = atan2(ahead[0], ahead[2]); const rate = ((yawA - yawV + PI) % TAU + TAU) % TAU - PI;
    let yaw = yawV; let fold = 0; let flap = 0.95; let tuck = 1; let pitch = -atan2(st.vel[1], max(sp, 0.01)) * 0.9; let bodyPitch = -0.1; let tailSpread = 0.7; let headPitch = 0; let lift = 0;
    if (st.mode === 'takeoff') {
      const el = st.u * o.tT; yaw = lerpAngle(this.perch.yaw, yawV, sm(0.2, 1.4, el)); fold = 1 - sm(0.0, 0.3, el); flap = 1.15 * sm(0.0, 0.2, el); tuck = sm(0.25, 1.0, el); pitch = lerp(0, pitch, sm(0, 0.8, el)); bodyPitch = lerp(this.b.P.S.pitch, -0.1, sm(0, 0.5, el)); tailSpread = 0.9;
    } else if (st.mode === 'approach') {
      const left = st.left; const flare = sm(1.6, 0.25, left); const down = sm(0.5, 0.0, left);
      yaw = lerpAngle(yawV, this.perch.yaw, sm(0.7, 0.0, left)); fold = sm(0.22, 0.0, left); flap = lerp(0.8, 1.25, flare) * (1 - 0.7 * down); tuck = sm(2.2, 1.3, left) * 1; pitch = lerp(pitch, -1.0, flare) * sm(0.0, 0.4, left); bodyPitch = lerp(-0.1, this.b.P.S.pitch + 0.25, flare); tailSpread = 1.0; headPitch = 0.1 * flare;
      if (left < 0.5) tuck = 0;
    } else { flap = 0.12 + 0.85 * sm(0.15, 0.55, sin(t * 0.8 + this.b.seed * 2.1) * 0.5 + 0.5); }
    const bob = (st.mode === 'orbit' ? 0.012 : 0.02) * cos(this.b.flapSeed + t * this.b.flapW) * flap;
    return { pos: st.pos, yaw, pitch, roll: clamp(rate / dt * 0.55, -0.55, 0.55), fold, flap, tuck, lift: bob, headYaw: 0, headPitch, blink: 0, bodyPitch, tailPitch: 0.1, tailSpread, breathe: 0 };
  }
  stateV(t) { const s = this.state(t); return s.vel[0] === 0 && s.vel[2] === 0 ? [this.face[0], 0, this.face[2]] : s.vel; }
}

/** the circling flock: loosely spaced birds on an ellipse over the roofs, flap bursts and glides, banking into the turn */
class Flier {
  constructor(bird, i, o) { this.b = bird; this.i = i; this.o = o; }
  pos(t, out) {
    const { cx, cz, rx, rz, w, y0 } = this.o; const i = this.i; const a = w * t + i * 0.2 + 0.25 * sin(t * 0.37 + i * 1.9);
    const k = 1 + 0.07 * sin(t * 0.21 + i * 2.7) + 0.02 * i; out[0] = cx + cos(a) * rx * k + 1.2 * sin(t * 0.9 + i); out[2] = cz + sin(a) * rz * k; out[1] = y0 + 1.6 * sin(t * 0.43 + i * 1.7) + 0.5 * (i % 3);
    return out;
  }
  pose(t) {
    const p0 = [0, 0, 0]; const p1 = [0, 0, 0]; const p2 = [0, 0, 0]; const dt = 0.08; this.pos(t, p0); this.pos(t - dt, p1); this.pos(t + dt, p2);
    const vx = (p2[0] - p1[0]) / (2 * dt); const vy = (p2[1] - p1[1]) / (2 * dt); const vz = (p2[2] - p1[2]) / (2 * dt); const sp = hypot(vx, vz); const yaw = atan2(vx, vz);
    const q1 = [0, 0, 0]; const q2 = [0, 0, 0]; this.pos(t - 0.3, q1); this.pos(t + 0.3, q2); const yA = atan2(p0[0] - q1[0], p0[2] - q1[2]); const yB = atan2(q2[0] - p0[0], q2[2] - p0[2]); const rate = (((yB - yA + PI) % TAU + TAU) % TAU - PI) / 0.6;
    const burst = sm(0.1, 0.5, sin(t * 0.85 + this.i * 1.9) * 0.5 + 0.5); const flap = 0.14 + 0.86 * burst;
    const bob = 0.02 * cos(this.b.flapSeed + t * this.b.flapW) * flap;
    return { pos: p0, yaw, pitch: -atan2(vy, max(sp, 0.01)) * 0.9, roll: clamp(rate * 0.5, -0.5, 0.5), fold: 0, flap, tuck: 1, lift: bob, headYaw: 0, headPitch: 0, blink: 0, bodyPitch: -0.08, tailPitch: 0.08 + 0.05 * (1 - burst), tailSpread: 0.5 + 0.4 * (1 - burst), breathe: 0 };
  }
}

// ------------------------------------------------------------------ the village aviary
/** perch points measured from the village geometry (see buildVillage): lamp arms, fence planks (top y 0.84), the oak branch, house ridges */
export function buildBirds(group) {
  const root = new THREE.Group(); root.name = 'village50-birds'; group.add(root);
  const perch = (x, y, z, yaw) => ({ p: [x, y, z], yaw });
  const list = []; const stat = []; const trav = []; const fly = [];
  const still = (kind, p, seed, o) => { const b = new Bird(kind, root, seed); stat.push({ b, base: { pos: p.p, yaw: p.yaw }, o }); list.push(b); return b; };
  // robins on the fence (planks of the x = -12.5 garden fence: top y 0.84), a blue tit on the lamp arm, sparrows on the east fence
  still('robin', perch(-12.5, 0.84, -1.011, PI / 2), 1);
  still('tit', perch(-12.5, 0.84, -0.038, -PI / 2), 2);
  still('sparrow', perch(14.2, 0.84, 7.88, PI / 2), 3);
  still('sparrow', perch(14.2, 0.84, 8.36, -PI / 2), 4);
  still('tit', perch(9.2, 3.74, 18.05, 0), 5);                 // lamp arm on the north pavement
  still('robin', perch(-17.8, 3.74, 18.05, PI), 6);
  // snowy owls on the house ridges (ridge top 4.9 without snow, 4.96 with)
  still('owl', perch(27, 4.935, -9.0, -PI / 2 + 0.5), 7);
  still('owl', perch(-26.5, 4.935, 1.0, PI / 2 - 0.4), 8);
  // travellers: robin <-> fence, sparrow <-> fence, blue tit <-> oak branch (the oak at -17.8, -12; branch top y 3.1, ends at z = -10.6)
  const tr = (kind, p, seed, o) => { const b = new Bird(kind, root, seed); const t = new Traveller(b, p, o); trav.push(t); list.push(b); return t; };
  tr('robin', perch(14.2, 0.84, -9.372, PI / 2), 11, { T: 41, P: 16, ph: 3, R: 5.6, h: 5.4, dir: 1, ox: 5, oz: 0, spd: 4.4 });
  tr('sparrow', perch(14.2, 0.84, 7.4, -PI / 2), 12, { T: 37, P: 12, ph: 21, R: 5, h: 5.8, dir: -1, ox: 5, oz: 0.5, spd: 4.8 });
  tr('tit', perch(-17.8, 3.1, -10.85, PI / 2), 13, { T: 44, P: 19, ph: 9, R: 4.8, h: 4.6, dir: 1, ox: -3.5, oz: 3.5, spd: 4.0 });
  // the flock over the roofs: sparrows, tits and robins
  const kinds = ['sparrow', 'sparrow', 'tit', 'robin', 'sparrow', 'tit', 'robin'];
  kinds.forEach((k, i) => { const b = new Bird(k, root, 20 + i); fly.push(new Flier(b, i, { cx: 0, cz: 33, rx: 19, rz: 10.5, w: 0.27, y0: 12 })); list.push(b); });
  const upd = (t, camera) => {
    for (const s of stat) { const pz = perchedPose(s.b, t, s.base, s.o); s.b.apply(pz, t); }
    for (const tv of trav) tv.b.apply(tv.pose(t), t);
    for (const f of fly) f.b.apply(f.pose(t), t);
    if (camera) { const cp = camera.position; for (const b of list) b.root.visible = hypot(b.root.position.x - cp.x, b.root.position.y - cp.y, b.root.position.z - cp.z) < 170; }
  };
  return { root, update: upd, list, trav, fly, stat };
}
