// Episode 65 v2: the new props of v2/PLAN.md 2.5 / 2.12 (loose hay, lullaby cradle, stool, benches, trough, sheepskin, lantern, farmhouse, sheepfold, well, tall star-flower).
// Unchanged v1 props (straw star, bundle, gifts, pack saddle, camel lanterns, hangings, drapes, Tobi's rock) are imported read-only from Holy65Props.js (never edited). No bales.
// Every prop is a Group; userData.grips holds LOCAL grip points (metres, +z = the prop's front); origin = centre of its base unless noted.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rad, rnd, tm, mesh, vball, vcyl, vtorus, vrod, group, vbx, bx, paint, lump, tubeGeo, VCM, VCM2, glowSprite, willowTex, knitTex } from './Holy65v2Tex.js';
import { starHeadGeo, FLOWER_M } from './Holy65Props.js';
import { PRACTICAL } from './Holy65v2Lights.js';
export { buildHangings, buildDrape, buildTobiRock, buildStrawStar, buildBundle, buildGiftGold, buildGiftFrank, buildGiftMyrrh, buildCamelLantern, buildPackSaddle, starHeadGeo, FLOWER_M } from './Holy65Props.js';

const { PI, sin, cos, min, max, abs, sqrt, floor, hypot, atan2, pow, sign } = Math;
const prop = (parent, name, x = 0, y = 0, z = 0, ry = 0) => { const g = group(parent, x, y, z, ry); g.name = `holy65v2_${name}`; g.userData.grips = {}; return g; };
const blob = (parent, r, sc, c0, c1, seed, x, y, z, amp = 0.06, detail = 3, mat = VCM) => mesh(lump(r, detail, sc, seed, (c, nx, ny) => c.set(c0).lerp(col(c1), clamp(0.5 + 0.5 * ny)), amp), mat, x, y, z, parent);
const fitTop = (g, built) => { g.userData.top = built; g.userData.setTop = (h) => { g.scale.y = h / built; g.userData.top = h; }; return g; };
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    wood: tm(TEX.woodTex(41, [168, 150, 122]), { vertexColors: true, roughness: 0.8 }), willow: tm(willowTex(), { vertexColors: true, side: THREE.DoubleSide, roughness: 0.82 }),
    linen: new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX.weaveTex(96), roughness: 0.95, side: THREE.DoubleSide }), knit: tm(knitTex(), { vertexColors: true, side: THREE.DoubleSide, roughness: 0.97 }),
    hay: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94, side: THREE.DoubleSide }), mound: tm(TEX.strawTex(78), { vertexColors: true, roughness: 0.97 }),
    plaster: tm(TEX.plasterTex(33), { vertexColors: true }), thatch: tm(TEX.thatchTex(63), { vertexColors: true, side: THREE.DoubleSide }), plank: tm(TEX.plankTex(55), { vertexColors: true }),
    stone: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }),
  };
  return MAT;
}
/** a surface from f(u, v) -> [x, y, z], painted by c(u, v) -> hex */
function sheet(parent, mat, NU, NV, f, c, uvS = [1, 1]) {
  const pos = [], cl = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV; pos.push(...f(u, v)); const k = col(c(u, v)); cl.push(k.r, k.g, k.b); uv.push(u * uvS[0], v * uvS[1]); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, cc = a + NU + 1, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, mat, 0, 0, 0, parent);
}

// ------------------------------------------------------------------ loose natural hay: thin bent strands lying along a soft ragged mound. Never blocks, never standing spikes.
/** pale low-saturation straw (PLAN-C 2.8: saturation <= 0.25, value <= 0.75, about 30 % grey-green) */
export const HAY_COLS = ['#BCB190', '#B1A987', '#A5AA8B'];
const hayCol = (R) => { const t = R(); return col(t < 0.45 ? HAY_COLS[0] : t < 0.7 ? HAY_COLS[1] : HAY_COLS[2]).multiplyScalar(0.86 + 0.14 * R()); };
const vn = (x, z) => { const h = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); }; const i = floor(x), j = floor(z), u = smooth(x - i), v = smooth(z - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
function strandGeo() { // unit length along x, unit width along z, a slight bend and arch
  const N = 5, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, w = 0.5 * (1 - 0.7 * abs(2 * u - 1)); const x = u - 0.5, y = 0.05 * sin(PI * u), b = 1.6 * sin(PI * u * 1.4); pos.push(x, y, b - w, x, y + 0.004, b + w); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** height field of a drift. d = { cx, cz, rx, rz, h, seed, carve: [{x, z, rx, rz, to}], low(x, z) -> 0..1 } */
export function driftHeight(d, x, z) {
  const a = atan2(z - d.cz, x - d.cx), edge = 1 + 0.16 * sin(a * 3 + d.seed) + 0.09 * sin(a * 7 + d.seed * 2.3);
  const r = hypot((x - d.cx) / d.rx, (z - d.cz) / d.rz) / edge; if (r >= 1) return 0;
  let y = d.h * (d.gain || 1) * pow(1 - r * r, 0.85) * (0.78 + 0.44 * vn(x * 5.3 + d.seed, z * 5.3));
  if (d.low) y *= d.low(x, z);
  for (const c of d.carve || []) { const q = hypot((x - c.x) / c.rx, (z - c.z) / c.rz); if (q < 1.6) y = min(y, c.to + max(0, y - c.to) * smooth((q - 1) / 0.6)); }
  return max(0, min(d.h, y));
}
/** drifts: soft mounds; floors: [{x0, z0, x1, z1, y, density, clear: [[x, z, r]], cover}] flat scatter. All strands of one call share ONE instanced mesh. */
export function buildHay(parent, { drifts = [], floors = [], seed = 700 }) {
  const M = mats(); const R = rnd(seed); const g = prop(parent, 'hay'); const list = [];
  for (const d of drifts) {
    const x0 = d.cx - d.rx * 1.3, x1 = d.cx + d.rx * 1.3, z0 = d.cz - d.rz * 1.3, z1 = d.cz + d.rz * 1.3; const nx = 40, nz = 32;
    sheet(g, M.mound, nx, nz, (u, v) => { const x = x0 + (x1 - x0) * u, z = z1 - (z1 - z0) * v; const h = driftHeight(d, x, z); return [x, h > 0.004 ? h * 0.82 : -0.006, z]; }, (u, v) => '#' + col('#9C977A').lerp(col('#B8AF90'), vn(u * 17, v * 17)).getHexString(), [(x1 - x0) * 2.4, (z1 - z0) * 2.4]);
    const n = Math.round(PI * d.rx * d.rz * (d.density || 1300));
    for (let i = 0; i < n; i++) {
      const a = R() * PI * 2, q = sqrt(R()) * 1.12, x = d.cx + cos(a) * q * d.rx, z = d.cz + sin(a) * q * d.rz; const h = driftHeight(d, x, z); const e = 0.03;
      const nn = V(-(driftHeight(d, x + e, z) - driftHeight(d, x - e, z)) / (2 * e), 1, -(driftHeight(d, x, z + e) - driftHeight(d, x, z - e)) / (2 * e)).normalize();
      list.push({ x, y: h * (0.84 + 0.16 * R()) + 0.006, z, n: nn, len: 0.09 + R() * 0.14, w: 0.0036 + R() * 0.003 });
    }
  }
  for (const f of floors) {
    const n = Math.round((f.x1 - f.x0) * (f.z1 - f.z0) * (f.density || 190));
    for (let i = 0; i < n; i++) {
      const x = f.x0 + R() * (f.x1 - f.x0), z = f.z0 + R() * (f.z1 - f.z0);
      if (vn(x * 1.7 + 3, z * 1.7) < (f.cover ?? 0.4) || (f.clear || []).some(([cx, cz, r]) => hypot(x - cx, z - cz) < r + 0.09)) continue;
      list.push({ x, y: (f.y ?? 0) + 0.005 + R() * 0.006, z, n: V(0, 1, 0), len: 0.07 + R() * 0.1, w: 0.0032 + R() * 0.0028 });
    }
  }
  const im = new THREE.InstancedMesh(strandGeo(), M.hay, max(1, list.length)); im.count = list.length; im.name = 'holy65v2_hayStrands'; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
  const q = new THREE.Object3D(), qa = new THREE.Quaternion(), qy = new THREE.Quaternion(), Y = V(0, 1, 0);
  list.forEach((s, i) => { qa.setFromUnitVectors(Y, s.n); qy.setFromAxisAngle(Y, R() * PI * 2); q.position.set(s.x, s.y, s.z); q.quaternion.copy(qa).multiply(qy); q.scale.set(s.len, s.len * (0.3 + R() * 0.7), s.w); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, hayCol(R)); });
  if (list.length) im.instanceColor.needsUpdate = true; g.add(im);
  g.userData.count = list.length; g.userData.drifts = drifts; g.userData.heightAt = (x, z) => drifts.reduce((m, d) => max(m, driftHeight(d, x, z)), 0);
  return g;
}

// ------------------------------------------------------------------ CR: Joseph's lullaby cradle. Oval willow basket on two curved olive-wood rockers (they run along z: it rocks side to side).
export const CRADLE = { x: 3.3, z: -5.0, a: 0.50, b: 0.28, rimTop: 0.48, mattress: 0.28, rockR: 0.75, maxRock: rad(5), head: [2.95, 0.40, -5.0], pillowDeg: 18, ledge: { x: 3.8, y: 0.42, depth: 0.10 } };
/** bedding height under the baby at cradle-local (x, z) at rest: flat mattress 0.28, the pillow rising 18 deg toward the west (head) end, a shallow dent for the head */
export function cradleBed(lx, lz) {
  return CRADLE.mattress + max(0, min(0.26, -0.18 - lx)) * Math.tan(rad(CRADLE.pillowDeg)) - 0.012 * Math.exp(-(((lx + 0.35) / 0.06) ** 2 + (lz / 0.07) ** 2));
}
export function buildCradle(parent) {
  const M = mats(); const C = CRADLE; const g = prop(parent, 'cradle', C.x, 0, C.z);
  vbx(0.86, 0.02, 0.74, '#A89880', 0, 0.01, 0, g, { mat: M.wood }); // the flat board
  // roll = pivot at the rocker circle's centre; body = everything that rocks, in cradle coordinates
  const roll = group(g, 0, 0.02 + C.rockR, 0); const body = group(roll, 0, -(0.02 + C.rockR), 0); roll.name = 'holy65v2_cradleRoll'; body.name = 'holy65v2_cradleBody';
  const olive = (c, u) => c.set('#8E7452').lerp(col('#B89C72'), 0.5 + 0.5 * sin(u * 40));
  for (const x of [-0.30, 0.30]) {
    const rockY = (z) => 0.02 + C.rockR - sqrt(C.rockR * C.rockR - z * z);
    mesh(tubeGeo(Array.from({ length: 25 }, (_, i) => { const z = -0.37 + 0.74 * i / 24; return V(x, rockY(z) + 0.022, z); }), () => 0.022, olive, 10), VCM, 0, 0, 0, body);
    for (const s of [-1, 1]) { vball(0.03, '#9A8060', x, rockY(0.37) + 0.022, s * 0.37, body); vrod([x, rockY(0.12) + 0.03, s * 0.12], [x, 0.185, s * 0.17], 0.017, '#9A8060', body, 8); }
    vrod([x, 0.19, -0.19], [x, 0.19, 0.19], 0.016, '#9A8060', body, 8);
  }
  const E = (ph, k = 1) => [cos(ph) * C.a * k, sin(ph) * C.b * k];
  const around = (u) => u * PI * 2;
  // the rim is 0.48 all round except a shallow scoop (to 0.44) on the south side by the head, so a south lens at 0.75-0.95 m sees the face
  const dip = (ph) => { const d = atan2(sin(ph - rad(115)), cos(ph - rad(115))); return 0.04 * pow(max(0, cos(clamp(d / rad(55), -1, 1) * PI / 2)), 1.2); };
  // basket wall (belly) and floor, linen lining, mattress
  const wallK = (v) => 0.83 + 0.135 * sin(v * PI / 2);
  sheet(body, M.willow, 72, 10, (u, v) => { const [x, z] = E(around(u), wallK(v)); return [x, 0.17 + (0.29 - dip(around(u))) * v, z]; }, () => '#FFFFFF', [14, 2]);
  sheet(body, M.willow, 72, 3, (u, v) => { const [x, z] = E(around(u), 0.83 * v); return [x, 0.17 + 0.004 * (1 - v), z]; }, () => '#C8C0B0', [10, 1]);
  sheet(body, M.linen, 72, 6, (u, v) => { const [x, z] = E(-around(u), 0.80 + 0.125 * v + 0.006 * sin(u * 120) * sin(v * PI)); return [x, 0.25 + (0.215 - dip(-around(u))) * v, z]; }, (u, v) => (v > 0.86 ? '#C98E8C' : '#F2ECDD'), [12, 1]);
  sheet(body, M.linen, 40, 20, (u, v) => { const x = -0.44 + 0.88 * u; const hw = C.b * 0.82 * sqrt(max(0, 1 - (x / (C.a * 0.9)) ** 2)); const z = hw * (1 - 2 * v); return [x, cradleBed(x, z) - 0.012 - 0.01 * (abs(2 * v - 1) ** 3), z]; }, () => '#EFE8D8', [4, 2]);
  // braided rim (top at 0.48) and the dusty-rose hem folded over it
  for (const k of [0, 1]) {
    const pts = []; for (let i = 0; i <= 144; i++) { const ph = i / 144 * PI * 2, tw = ph * 22 + k * PI; const [x, z] = E(ph, 0.962 + 0.014 * cos(tw)); pts.push(V(x, 0.463 + 0.0045 * sin(tw) - dip(ph), z)); }
    mesh(tubeGeo(pts, () => 0.0125, (c, u) => c.set(k ? '#A8885E' : '#BA9A6E').multiplyScalar(0.92 + 0.12 * sin(u * 600)), 7), VCM, 0, 0, 0, body);
  }
  mesh(tubeGeo(Array.from({ length: 97 }, (_, i) => { const ph = i / 96 * PI * 2, [x, z] = E(ph, 0.915); return V(x, 0.459 - dip(ph), z); }), () => 0.010, (c) => c.set('#C98E8C'), 7), VCM, 0, 0, 0, body);
  // half hood: only the north-west quarter of the head end, leaning in behind the head
  const hood = (u, v) => { const ph = rad(181 + 106 * u), w = pow(max(0, sin(PI * u)), 0.6); const [x, z] = E(ph, 0.965 - 0.27 * w * v * v); return [x, 0.466 + 0.25 * w * sin(v * PI / 2), z]; };
  sheet(body, M.willow, 30, 12, hood, () => '#FFFFFF', [4, 1.6]);
  mesh(tubeGeo(Array.from({ length: 33 }, (_, i) => V(...hood(i / 32, 1))), () => 0.013, (c, u) => c.set('#AA8A60').multiplyScalar(0.92 + 0.12 * sin(u * 300)), 8), VCM, 0, 0, 0, body);
  const post = hood(0.5, 1); vrod(hood(0.5, 0), post, 0.008, '#8E7452', body, 6);
  // small fleece under the head, knitted pillow sloped 18 deg, folded blanket at the foot
  blob(body, 0.1, [1.15, 0.2, 1.5], '#D8D4C8', '#F4F1E8', 742, -0.37, 0.298, 0, 0.14, 4);
  sheet(body, M.knit, 26, 22, (u, v) => { const x = -0.455 + 0.275 * u, z = 0.145 * (1 - 2 * v) * (0.9 + 0.1 * sin(PI * u)); const e = min(u, 1 - u, v, 1 - v); return [x, cradleBed(x, z) - 0.022 * (1 - smooth(e / 0.12)), z]; }, (u, v) => (min(u, 1 - u, v, 1 - v) < 0.07 ? '#C98E8C' : '#F6F0E2'), [3, 3]);
  for (let k = 0; k < 3; k++) sheet(body, M.knit, 20, 16, (u, v) => { const x = 0.27 + 0.16 * u - 0.008 * k, z = (0.17 - 0.012 * k) * (1 - 2 * v); const e = min(u, 1 - u, v, 1 - v); return [x, 0.272 + 0.018 * k + 0.02 * smooth(e / 0.15), z]; }, () => (k === 1 ? '#C9D2E8' : '#EDE5D2'), [2, 3]);
  // foot ledge for the gifts (top 0.42, 0.10 deep)
  vbx(C.ledge.depth, 0.022, 0.30, '#B49A74', C.ledge.x - C.x, C.ledge.y - 0.011, 0, body, { mat: M.wood });
  for (const s of [-1, 1]) vrod([0.44, 0.30, s * 0.10], [C.ledge.x - C.x, C.ledge.y - 0.02, s * 0.11], 0.012, '#8E7452', body, 6);
  // Joseph's little carved star on the south face
  const star = mesh(starHeadGeo(0.03), VCM2, 0.0, 0.33, C.b * 0.955, body); star.rotation.x = PI / 2;

  g.userData.grips = { rimNorth: [3.45 - C.x, C.rimTop, -C.b + 0.012], rimSouth: [0.15, C.rimTop, C.b - 0.012], rimEast: [C.a - 0.015, C.rimTop, 0], hood: post, ledge: [C.ledge.x - C.x, C.ledge.y, 0] };
  g.userData.slots = { strawStar: [C.ledge.x - C.x, C.ledge.y + 0.082, 0], flowerTouch: [-0.2, 0.52, 0.06] };
  g.userData.angle = 0;
  g.userData.rock = (angle) => { const a = clamp(angle, -C.maxRock, C.maxRock); g.userData.angle = a; roll.rotation.x = a; roll.position.z = C.rockR * a; g.updateMatrixWorld(true); return a; };
  /** world position of a grip or slot at the present rock angle */
  g.userData.gripAt = (name, out = V()) => { g.updateMatrixWorld(true); return out.fromArray(g.userData.grips[name] || g.userData.slots[name]).applyMatrix4(body.matrixWorld); };
  g.userData.babySlot = { head: V(...C.head), headLocal: V(C.head[0] - C.x, C.head[1], C.head[2] - C.z), west: V(-1, 0, 0), pillowDeg: C.pillowDeg, node: body, surfaceAt: cradleBed, rim: C.rimTop };
  g.userData.surfaceAt = cradleBed;
  return g;
}

// ------------------------------------------------------------------ seats and benches (userData.setTop(h) fits a measured knee height)
export function buildStool(parent, x, z, top = 0.36) { // MSt: Mary's three-legged stool with a sheepskin
  const M = mats(); const g = prop(parent, 'marySeat', x, 0, z);
  const disc = new THREE.CylinderGeometry(0.19, 0.18, 0.05, 28); paint(disc, '#B29872'); mesh(disc, M.wood, 0, top - 0.06, 0, g);
  for (let k = 0; k < 3; k++) { const a = k * PI * 2 / 3 + PI / 3; vrod([sin(a) * 0.17, 0, cos(a) * 0.17], [sin(a) * 0.11, top - 0.07, cos(a) * 0.11], 0.024, '#94795A', g, 8); }
  blob(g, 0.2, [1.05, 0.13, 1.05], '#D4CFC2', '#F3F0E6', 751, 0, top - 0.022, 0, 0.14, 4);
  return fitTop(g, top);
}
/** a plank on two stones; long axis = local x */
function plankBench(g, w, d, top, seed, woodC = '#AC9470') {
  const M = mats(); vbx(w, 0.045, d, woodC, 0, top - 0.0225, 0, g, { mat: M.wood });
  for (const s of [-1, 1]) { const geo = lump(0.1, 3, [0.9, (top - 0.045) / 0.18, d / 0.2 * 0.9], seed + s, (c, nx, ny) => c.set('#8E897C').lerp(col('#BCB6A8'), clamp(0.5 + 0.5 * ny)), 0.08); geo.translate(0, (top - 0.045) / 2, 0); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, clamp(P.getY(i), 0, top - 0.045)); geo.computeVertexNormals(); mesh(geo, VCM, s * (w / 2 - 0.12), 0, 0, g); }
  return g;
}
export function buildMomBench(parent, x, z, heading, top = 0.264) { // WB 0.9 x 0.3: the sitter faces `heading` (local +z)
  const g = prop(parent, 'momBench', x, 0, z, rad(heading)); plankBench(g, 0.9, 0.3, top, 761);
  return fitTop(g, top);
}
export function buildGiftBench(parent, x, z, top = 0.28) { // GBn: low plank with a woven cloth, 1.1 along z
  const M = mats(); const g = prop(parent, 'giftBench', x, 0, z); const p = group(g, 0, 0, 0, PI / 2); plankBench(p, 1.1, 0.3, top - 0.006, 771);
  sheet(g, M.linen, 16, 40, (u, v) => { const s = u * 2 - 1; const over = max(0, abs(s) - 0.68) / 0.32; return [sign(s) * min(abs(s) * 0.23, 0.158), top - 0.11 * over, -0.42 + 0.84 * v]; }, (u, v) => (abs(v - 0.08) < 0.035 || abs(v - 0.92) < 0.035 ? '#4A5AA6' : u < 0.08 || u > 0.92 ? '#C98E8C' : '#EDE6D4'), [2, 4]);
  g.userData.slots = { balthazar: [0.02, top + 0.004, -0.40], caspar: [0.02, top + 0.004, 0.05], melchior: [0.02, top + 0.004, 0.45] };
  return fitTop(g, top);
}
export function buildToolBench(parent, x, z) { // TB: Joseph's bench: mallet, small plane, pale shavings (the cradle's story), basket of figs
  const M = mats(); const g = prop(parent, 'toolBench', x, 0, z); const T = 0.34; const R = rnd(781); plankBench(g, 0.8, 0.3, T, 782, '#A68C68');
  vrod([-0.3, T + 0.022, 0.05], [-0.13, T + 0.022, 0.08], 0.014, '#8E7452', g, 8); const head = vcyl(0.035, 0.035, 0.09, '#9A7E58', -0.11, T + 0.035, 0.085, g, 12); head.rotation.x = PI / 2;
  vbx(0.13, 0.045, 0.055, '#A08660', 0.04, T + 0.023, -0.04, g, { mat: M.wood }); vbx(0.02, 0.05, 0.02, '#8E7452', 0.01, T + 0.065, -0.04, g); vbx(0.018, 0.03, 0.04, '#9CA0A6', 0.055, T + 0.055, -0.04, g);
  for (let i = 0; i < 26; i++) { const bench = i < 9; const px = bench ? -0.05 + R() * 0.2 : -0.35 + R() * 0.7, pz = bench ? 0.02 + R() * 0.1 : 0.19 + R() * 0.2; const t = vtorus(0.012 + R() * 0.01, 0.0025, '#D8CCAE', px, (bench ? T : 0) + 0.014, pz, g, PI * (1.2 + R() * 0.7), 14); t.rotation.set(R() * 1.2, R() * 6, R() * 1.2); }
  sheet(g, M.willow, 24, 5, (u, v) => [0.28 + cos(u * PI * 2) * (0.07 + 0.03 * v), T + 0.09 * v, -0.02 + sin(u * PI * 2) * (0.07 + 0.03 * v)], () => '#FFFFFF', [4, 0.8]);
  vtorus(0.1, 0.009, '#A8885E', 0.28, T + 0.09, -0.02, g, PI * 2, 24).rotation.x = PI / 2;
  for (let i = 0; i < 9; i++) vball(0.028, ['#6E4A6A', '#7E5A72', '#5E3E5A'][i % 3], 0.28 + (R() - 0.5) * 0.11, T + 0.075 + R() * 0.02, -0.02 + (R() - 0.5) * 0.11, g, [1, 1.15, 1]);
  g.userData.grips = { mallet: [-0.22, T + 0.022, 0.065] };
  return g;
}
export function buildJar(parent, x, z) { // water jar
  const g = prop(parent, 'waterJar', x, 0, z);
  mesh(new THREE.LatheGeometry([[0.001, 0], [0.08, 0], [0.13, 0.08], [0.14, 0.18], [0.11, 0.28], [0.06, 0.32], [0.055, 0.36], [0.075, 0.38], [0.05, 0.375]].map((p) => new THREE.Vector2(...p)), 28), new THREE.MeshStandardMaterial({ color: '#AE9A8C', roughness: 0.6, side: THREE.DoubleSide }), 0, 0, 0, g);
  vtorus(0.132, 0.008, '#4E7E98', 0, 0.2, 0, g, PI * 2, 24).rotation.x = PI / 2;
  return g;
}
export function buildNiche(parent, x, y, z) { // a small arched niche on the back wall with a clay star lamp (glow only, no light)
  const g = prop(parent, 'niche', x, y, z);
  const s = new THREE.Shape(); s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0.16, 0.2); s.absarc(0, 0.2, 0.16, 0, PI, false); s.lineTo(-0.16, 0);
  mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: '#8E877A', roughness: 1 }), 0, 0, 0.004, g);
  vbx(0.4, 0.04, 0.12, '#C4BEB2', 0, -0.02, 0.06, g);
  vball(0.06, '#C2A898', 0, 0.045, 0.07, g, [1.15, 0.75, 0.9]); vball(0.014, '#FFF4E6', 0, 0.1, 0.07, g, [1, 1.6, 1]);
  glowSprite(g, 0, 0.1, 0.1, 0.22, PRACTICAL, 0.35);
  return g;
}
export function buildTrough(parent, x, z) { // MT: the cow's wooden manger trough on legs, loose hay spilling
  const M = mats(); const g = prop(parent, 'mangerTrough', x, 0, z);
  for (const s of [-1, 1]) { vbx(0.86, 0.14, 0.025, '#A08862', 0, 0.33, s * 0.13, g, { mat: M.wood, rx: s * 0.28 }); vbx(0.035, 0.16, 0.27, '#94805C', s * 0.43, 0.33, 0, g, { mat: M.wood }); for (const t of [-1, 1]) vrod([s * 0.38, 0, t * 0.13], [s * 0.36, 0.28, t * 0.08], 0.022, '#8A7456', g, 7); }
  vbx(0.84, 0.02, 0.2, '#8E7856', 0, 0.265, 0, g, { mat: M.wood });
  buildHay(g, { drifts: [{ cx: 0, cz: 0, rx: 0.36, rz: 0.11, h: 0.1, seed: 793, density: 2600 }], seed: 793 }).position.y = 0.29;
  buildHay(g, { floors: [{ x0: -0.55, z0: 0.02, x1: 0.55, z1: 0.3, density: 420, cover: 0.3 }], seed: 794 });
  return g;
}

// ------------------------------------------------------------------ SK: the sheepskin, folded (carried) and flat (1.2 x 0.8 on the floor)
export function buildSheepskin(parent, x, y, z) {
  const g = prop(parent, 'sheepskin', x, y, z); const M = mats();
  const folded = group(g); folded.name = 'holy65v2_sheepskinFolded';
  for (let k = 0; k < 3; k++) blob(folded, 0.2, [1.05 - 0.05 * k, 0.17, 0.75 - 0.04 * k], '#CFC9BA', '#F1EDE2', 801 + k, 0.006 * k, 0.03 + 0.042 * k, 0, 0.12, 4);
  const flat = group(g); flat.name = 'holy65v2_sheepskinFlat'; const R = rnd(805);
  const rimR = (a) => 1 + 0.1 * sin(a * 4 + 1) + 0.06 * sin(a * 9);
  sheet(flat, M.knit, 72, 8, (u, v) => { const a = u * PI * 2, q = v * rimR(a); return [cos(a) * 0.55 * q, 0.004 + 0.014 * (1 - v * v) + 0.004 * vn(cos(a) * v * 14, sin(a) * v * 14), -sin(a) * 0.37 * q]; }, (u, v) => (v > 0.86 ? '#D6D0C0' : '#EAE6DA'), [10, 2]);
  const tufts = [];
  for (let i = 0; i < 520; i++) { const a = R() * PI * 2, q = sqrt(R()) * 0.94 * rimR(a); const t = new THREE.SphereGeometry(0.011 + R() * 0.007, 6, 4); t.scale(1, 0.55, 1); t.translate(cos(a) * 0.55 * q, 0.012 + 0.007 * (1 - min(1, q * q)), sin(a) * 0.37 * q); paint(t, R() < 0.5 ? '#EDE9DE' : '#E0DBCD'); tufts.push(t); }
  mesh(mergeGeometries(tufts), VCM, 0, 0, 0, flat).castShadow = false;
  g.userData.grips = { left: [-0.2, 0.07, 0], right: [0.2, 0.07, 0], base: [0, 0, 0] };
  g.userData.setState = (s) => { folded.visible = s === 'folded'; flat.visible = s === 'flat'; g.userData.state = s; };
  g.userData.setState('folded');
  return g;
}

// ------------------------------------------------------------------ Pita's saddle lantern. Origin = its hanging ring.
export function buildLantern(parent, x, y, z) {
  const g = prop(parent, 'lantern', x, y, z); const frame = new THREE.MeshStandardMaterial({ color: '#8E7E5E', roughness: 0.45, metalness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: '#F2ECDD', emissive: PRACTICAL, emissiveIntensity: 1.0, roughness: 0.3 });
  mesh(new THREE.TorusGeometry(0.02, 0.0045, 6, 14), frame, 0, 0, 0, g); mesh(new THREE.ConeGeometry(0.06, 0.04, 10), frame, 0, -0.038, 0, g);
  mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.085, 10), glass, 0, -0.1, 0, g).castShadow = false;
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 5), frame, sin(a) * 0.046, -0.1, cos(a) * 0.046, g); }
  mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.016, 10), frame, 0, -0.15, 0, g);
  const halo = glowSprite(g, 0, -0.1, 0, 0.32, PRACTICAL, 0.35);
  const light = new THREE.PointLight(PRACTICAL, 0.7, 2.0, 2); light.position.set(0, -0.1, 0); g.add(light);
  g.userData.grips = { ring: [0, 0, 0] }; g.userData.light = light; g.userData.halo = halo;
  return g;
}

// ------------------------------------------------------------------ TF: Kai's tall star-flower (stem 0.42, head 0.08 across; a bud until "born")
export function buildTallFlower(parent, x, z) {
  const g = prop(parent, 'starFlower', x, 0, z);
  mesh(tubeGeo([V(0, 0, 0), V(0.012, 0.12, 0), V(-0.004, 0.27, 0.004), V(0, 0.42, 0)], () => 0.0052, (c) => c.set('#6E9C58'), 7), VCM, 0, 0, 0, g);
  for (const [s, y] of [[-1, 0.09], [1, 0.17]]) vball(0.022, '#7FAE66', s * 0.026, y, 0, g, [1.7, 0.3, 0.8], 8, 6).rotation.z = s * 0.4;
  const head = mesh(starHeadGeo(0.041), FLOWER_M, 0, 0.422, 0, g); head.rotation.x = 0.45; head.name = 'holy65v2_starFlowerHead';
  g.userData.grips = { pinch: [-0.002, 0.34, 0.003], head: [0, 0.43, 0], baby: [0, 0.44, 0.01] };
  g.userData.setBloom = (k) => { const q = 0.35 + 0.65 * clamp(k); head.scale.set(q, 1 + 1.4 * (1 - clamp(k)), q); }; g.userData.setBloom(0);
  return g;
}

// ------------------------------------------------------------------ the farm: house, dry-stone sheepfold with a wattle hurdle, well
export function buildFarmhouse(parent, x, z, heading) { // FH 4 x 3.5 m; front = local +z; thatched gable, one lit window, plank door
  const M = mats(); const g = prop(parent, 'farmhouse', x, 0, z, rad(heading)); const W = 4, D = 3.5, H = 2.2, RH = 1.0;
  bx(W, H, D, M.plaster, 0, H / 2, 0, g, { texel: 1.6, c: '#DCD6CC' });
  bx(W + 0.08, 0.32, D + 0.08, M.stone, 0, 0.16, 0, g, { c: '#A29C90' });
  const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, RH); gable.closePath();
  for (const s of [-1, 1]) { const geo = new THREE.ShapeGeometry(gable); paint(geo, '#D6D0C4'); const m = mesh(geo, M.plaster, s * W / 2, H, 0, g); m.rotation.y = s * PI / 2; }
  for (const s of [-1, 1]) sheet(g, M.thatch, 24, 10, (u, v) => [(u - 0.5) * (W + 0.5) * s, H + RH + 0.06 - (RH + 0.22) * v + 0.015 * sin(u * 47) * v, s * (D / 2 + 0.28) * v], (u, v) => (v > 0.92 ? '#C8C0A8' : '#E4DCC8'), [3, 1.4]);
  vrod([-W / 2 - 0.25, H + RH + 0.08, 0], [W / 2 + 0.25, H + RH + 0.08, 0], 0.07, '#9A9070', g, 8);
  const F = D / 2 + 0.012;
  vbx(0.86, 1.62, 0.04, '#8E8478', -0.9, 0.81, F, g); vbx(0.72, 1.52, 0.05, '#9A8466', -0.9, 0.78, F + 0.012, g, { mat: M.plank }); vball(0.03, '#C8B47C', -0.66, 0.8, F + 0.06, g);
  vbx(0.95, 0.09, 0.3, '#B0AA9C', -0.9, 0.045, F + 0.14, g);
  const lit = new THREE.MeshStandardMaterial({ color: '#E8E0CC', emissive: '#FFE9C4', emissiveIntensity: 0.9, roughness: 0.4 });
  mesh(new THREE.PlaneGeometry(0.6, 0.6), lit, 0.85, 1.2, F + 0.004, g).castShadow = false;
  for (const [w, h, px, py] of [[0.74, 0.07, 0.85, 1.54], [0.74, 0.07, 0.85, 0.86], [0.07, 0.7, 0.52, 1.2], [0.07, 0.7, 1.18, 1.2], [0.03, 0.6, 0.85, 1.2], [0.6, 0.03, 0.85, 1.2]]) vbx(w, h, 0.05, '#8A765A', px, py, F + 0.02, g, { mat: M.wood });
  glowSprite(g, 0.85, 1.2, F + 0.15, 1.1, PRACTICAL, 0.16);
  vbx(0.34, 0.9, 0.34, '#A8A296', 1.3, H + RH - 0.05, -0.5, g);
  return g;
}
/** one dry-stone run from a to b ([x, z]); top never above `top` */
function stoneRun(parent, a, b, top, R) {
  const L = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, ry = atan2(-uz, ux); let y = 0;
  [0.19, 0.17, 0.15].forEach((h, c) => {
    let s = (c % 2) * -0.09;
    while (s < L) {
      const w = 0.2 + R() * 0.16; const s0 = max(0, s), s1 = min(L, s + w); s += w; if (s1 - s0 < 0.08) continue; const m = (s0 + s1) / 2;
      const geo = lump(0.1, 1, [(s1 - s0) / 0.19, h / 0.175, (0.23 - c * 0.025) / 0.2], floor(R() * 9000), (cc, nx, ny) => cc.set(['#8F8A7E', '#9C968A', '#A6A294'][c]).lerp(col('#C2BDAE'), clamp(0.45 * ny + R() * 0.2)), 0.12);
      geo.translate(0, h / 2, 0); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, clamp(P.getY(i) + y, 0, top) - y); geo.computeVertexNormals();
      mesh(geo, VCM, a[0] + ux * m, y, a[1] + uz * m, parent).rotation.y = ry;
    }
    y += h * 0.92;
  });
}
export const FOLD = { x0: -12.2, x1: -9.0, z0: -3.2, z1: -0.4, top: 0.50, gate: [-11.0, -10.2] };
export function buildFold(parent) { // S1: dry-stone pen 0.50 high, gate gap in the south wall, a leaning wattle hurdle
  const g = prop(parent, 'sheepfold'); const R = rnd(811); const F = FOLD;
  for (const [a, b] of [[[F.x0, F.z0], [F.x1, F.z0]], [[F.x0, F.z0], [F.x0, F.z1]], [[F.x1, F.z0], [F.x1, F.z1]], [[F.x0, F.z1], [F.gate[0], F.z1]], [[F.gate[1], F.z1], [F.x1, F.z1]]]) stoneRun(g, a, b, F.top, R);
  const h = group(g, -11.45, 0, F.z1 + 0.3); h.rotation.x = -0.3; h.name = 'holy65v2_hurdle';
  for (let k = 0; k < 5; k++) vrod([-0.36 + 0.18 * k, 0, 0], [-0.36 + 0.18 * k, 0.5, 0], 0.014, '#8A765A', h, 6);
  for (let j = 0; j < 7; j++) mesh(tubeGeo(Array.from({ length: 17 }, (_, i) => V(-0.4 + 0.05 * i, 0.06 + 0.062 * j + 0.006 * sin(i), 0.022 * sin(i * PI / 3.6 + j * PI))), () => 0.011, (c, u) => c.set('#8E7656').lerp(col('#AE9672'), 0.5 + 0.5 * sin(u * 30 + j)), 6), VCM, 0, 0, 0, h);
  return g;
}
export function buildWell(parent, x, z) { // WL: stone rim 0.60 high, dark water, a bucket on the rim
  const g = prop(parent, 'well', x, 0, z); const R = rnd(821); const r = 0.42;
  for (let c = 0; c < 4; c++) for (let i = 0; i < 12; i++) { const a = (i + (c % 2) * 0.5) / 12 * PI * 2; const geo = lump(0.1, 1, [1.25, 0.8, 0.8], 830 + c * 12 + i, (cc, nx, ny) => cc.set('#9A958A').lerp(col('#C6C1B2'), clamp(0.5 * ny + R() * 0.3)), 0.1); mesh(geo, VCM, sin(a) * r, 0.072 + c * 0.138, cos(a) * r, g).rotation.y = a; }
  const coping = new THREE.LatheGeometry([[0.34, 0.55], [0.52, 0.55], [0.52, 0.60], [0.34, 0.60], [0.34, 0.55]].map((p) => new THREE.Vector2(...p)), 36); paint(coping, '#B8B2A4'); mesh(coping, VCM2, 0, 0, 0, g);
  mesh(new THREE.CircleGeometry(0.36, 28), new THREE.MeshStandardMaterial({ color: '#2A3658', roughness: 0.12, metalness: 0.3 }), 0, 0.36, 0, g).rotation.x = -PI / 2;
  const b = group(g, 0.3, 0.6, 0.3); const pail = new THREE.CylinderGeometry(0.075, 0.062, 0.12, 16, 1, true); paint(pail, '#9A8260');
  mesh(pail, VCM2, 0, 0.06, 0, b); vtorus(0.075, 0.007, '#6E5E48', 0, 0.115, 0, b, PI * 2, 20).rotation.x = PI / 2; vtorus(0.074, 0.005, '#8A8E96', 0, 0.11, 0, b, PI, 20);
  return g;
}
