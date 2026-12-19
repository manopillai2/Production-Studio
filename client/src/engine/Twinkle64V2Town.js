// Episode 64 v2 "Lullaby Lane" (PLAN-V2.md section 3, build list 10.2): the colourful lit night town. Opt-in (setting.twinkle64v2); v1 Twinkle64Set.js stays frozen.
// World (V2 frame, metres, y up, +x east, +z south; heading 0 faces +z): a lane terrace (y 0, z -2.4..3.2) with cobbles and a low north wall; a slope (y = -0.42 (-z - 2.6)) to a valley and an
// opposite hillside town (~70 instanced houses, ~40 lamps, a windmill and a clock tower); 8 hero houses; 12 hero lamps with light pools; lantern and bulb strings; the Moon Pond park with its
// bridge, cot and moonflowers; the trio lantern tree; the rose arch; blossom trees. ALL foliage is pastel and lit (an emissive floor in the material, so nothing falls below luma ~45: no dark masses).
// Everything static is merged or instanced (draw-call budget <= 300): the town costs about 45 calls. Windows, lamps, lanterns and valley lamps are shader-driven by song time (uT), so their
// on/off timelines are pure functions of t (plan 6: lamps at 5.2 / 25.0 / 113.4 / 160.4, lantern chain from 115.4, the count at 141.85 / 143.50 / 143.66, windows dark in waves 212.6-218.0).
// The stage rotates and shifts the whole group so the v1 nest kit (kept at the origin in kit coordinates) lands at the V2 mark NC (8.0, 0, -0.45), rotated -30 deg (see Twinkle64V2Set.js).
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, lump, glowSprite } from './Twinkle64Tex.js';
import { skyDir } from './Twinkle64Sky.js';
import DATA from './twinkle64v2-data.json'; // lamp / window / trio timelines written by the shots+data builder; the constants below are the plan fallbacks

const { PI, sin, cos, sqrt, min, max, abs, floor, hypot } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const R = rnd(6464);
const pick = (a) => a[floor(R() * a.length)];

// ------------------------------------------------------------------ palettes (pastel, saturated enough to stay colourful at night)
const WALLS = ['#F6B0C4', '#FFE08A', '#A8D8F0', '#B4E6C4', '#D6C0F2'], ROOFS = ['#D8708F', '#4E9FA8', '#8A5A9E', '#D8A83E'];
const CURT = ['#FFE7B0', '#FFD0E0', '#D8E6FF', '#FFF0C8', '#E0D4FF', '#C8F0E0']; // pastel curtains: the window glass takes these (colourful windows)
const LANT = ['#FFB3CF', '#FFE38A', '#A9DDFF']; // pink, butter, sky: the pattern
const STONE = '#B8B2D8', TRIM = '#FFF6EC', POST = '#3E6E86'; // lamp posts dark teal, never black

// ------------------------------------------------------------------ materials: an emissive floor proportional to the surface colour (moonlit pastel), so no surface goes dark
const LIFT_K = 0.55; // night-gate tuning: the first sweep read 115-170 mean luma (target 55-105), so every emissive lift is scaled down
function nightMat(o = {}, lift = 0.30) { lift *= LIFT_K;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.84, 0.90, 1.0) * ' + lift.toFixed(3) + ';'); };
  m.customProgramCacheKey = () => 'n64v2lift' + lift;
  return m;
}
/** a night-lifted clone of a standard material (used for the v1 kit) */
export function liftClone(m, lift = 0.16) { lift *= LIFT_K; const c = m.clone(); c.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.84, 0.90, 1.0) * ' + lift.toFixed(3) + ';'); }; c.customProgramCacheKey = () => 'n64v2kit' + lift; return c; }
const MAT = {
  vc: nightMat({ vertexColors: true, side: THREE.DoubleSide, color: '#BEBED2' }, 0.30), fol: nightMat({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, color: '#D2D2E0' }, 0.52), inst: nightMat({ side: THREE.DoubleSide, color: '#C8C8DA' }, 0.34),
  far: nightMat({ vertexColors: true }, 0.36), roof: nightMat({ vertexColors: true, side: THREE.DoubleSide, color: '#C8C8DA' }, 0.34),
};
const cobbleTex = (() => { let t = null; return () => { if (t || typeof document === 'undefined') return t;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const Rr = rnd(9); g.fillStyle = '#8E8AB6'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) for (let i = 0; i < 8; i++) { const x = i * 64 + (row % 2 ? 32 : 0) + (Rr() - 0.5) * 3, y = row * 64, v = 168 + Rr() * 52; g.fillStyle = `rgb(${v | 0},${(v - 6 + Rr() * 8) | 0},${(v + 26 + Rr() * 10) | 0})`; g.beginPath(); g.roundRect(x + 3, y + 3, 58, 58, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.roundRect(x + 8, y + 7, 30, 12, 6); g.fill(); }
  t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }; })();

// ------------------------------------------------------------------ geometry accumulation: parts painted per vertex, merged per material
class Parts {
  constructor() { this.g = []; }
  add(geo, c, m, shade = 1) { let g = geo.clone(); if (g.attributes.uv) g.deleteAttribute('uv'); if (g.index) g = g.toNonIndexed(); if (m) g.applyMatrix4(m); const k = col(c).multiplyScalar(shade); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.g.push(g); return g; }
  raw(g) { if (g.attributes.uv) g.deleteAttribute('uv'); this.g.push(g); }
  mesh(mat, name) { const m = new THREE.Mesh(mergeGeometries(this.g), mat); m.name = name; m.frustumCulled = false; return m; }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), SPH = new THREE.IcosahedronGeometry(1, 1);

/** a gable roof prism: ridge along x, slopes front/back in 6 tile strips, wall-coloured gable triangles, white soffit. (w, d: wall footprint; oh: overhang) */
function roofGeo(w, d, rise, oh, roofC, gableC, flip = 1) {
  const W = w + 2 * oh, D = d + 2 * oh; const pos = [], colr = []; const rc = col(roofC), gc = col(gableC), sc = col(TRIM);
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) colr.push(k.r, k.g, k.b); };
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const f0 = i / 6, f1 = (i + 1) / 6; const z0 = s * (D / 2) * (1 - f0), z1 = s * (D / 2) * (1 - f1), y0 = rise * f0, y1 = rise * f1; const k = rc.clone().multiplyScalar((i % 2 ? 0.9 : 1.0) * (s > 0 ? 1.0 : 0.84));
    tri([-W / 2, y0, z0], [W / 2, y0, z0], [W / 2, y1, z1], k); tri([-W / 2, y0, z0], [W / 2, y1, z1], [-W / 2, y1, z1], k); }
  for (const sx of [-1, 1]) tri([sx * (W / 2 - oh * 0.0), 0, -D / 2 + oh], [sx * (W / 2 - oh * 0.0), 0, D / 2 - oh], [sx * (W / 2 - oh * 0.0), rise * (1 - oh / (D / 2)), 0], gc);
  tri([-W / 2, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, 0, D / 2], sc); tri([-W / 2, 0, -D / 2], [W / 2, 0, D / 2], [-W / 2, 0, D / 2], sc);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.computeVertexNormals(); void flip; return g;
}

// ------------------------------------------------------------------ terrain functions of the V2 world
export const TERRACE = { x0: -40, x1: 40, z0: -2.4, z1: 3.2 }; // lane terrace, y 0
const sm = (x) => smooth(x);
/** ground height of the V2 world: 0 on the lane terrace (and the park plinth and the garden), the slope north of the wall, the valley, the opposite hillside, the far rise */
export function hillY(z) { if (z >= -2.6) return 0; if (z > -24) return -0.42 * (-z - 2.6); if (z > -36) return -9.0 - 0.3 * sin((z + 24) / 12 * PI); return -9.0 + 15.5 * sm((-z - 36) / 84) + 9 * sm((-z - 120) / 160); }
export function terrain(x, z) { const w = 0.6 * sin(x * 0.045 + 1.3) * sm((-z - 40) / 20) + 0.4 * sin(x * 0.11 + z * 0.05) * sm((-z - 40) / 30); return hillY(z) + w; }
export const PARK = { x0: -5.2, x1: -1.0, z0: -7.2, z1: -2.4 }, POND = { x: -3.0, z: -5.6, rx: 1.7, rz: 1.0 };
const inPark = (x, z) => x >= PARK.x0 && x <= PARK.x1 && z <= PARK.z1 && z >= PARK.z0;
/** walkers' ground in the V2 frame: the terrace, the park plinth, the garden lawn (all y 0); the pond and the bridge deck are not walkable (decor) */
export function ground(x, z) { if (z >= TERRACE.z0 && z <= TERRACE.z1) return 0; if (inPark(x, z)) return 0; return terrain(x, z); }
export const support = (x, z) => ground(x, z);

// ------------------------------------------------------------------ the build
/** @returns {{group, update(t), OBSTACLES, ground, support, info}} everything is in the V2 frame */
export function buildTownV2(opts = {}) {
  const W = new THREE.Group(); W.name = 'twinkle64v2_town'; const OBSTACLES = []; const ob = (name, x0, z0, x1, z1, h = 3, y0 = 0, extra = {}) => OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  const UT = { value: 0 }, UH = { value: 360 }, UB = { value: 0 }; // song time, render height, breeze strength
  const WIN = []; // windows: { x, y, z, ry, w, h, col, on, off, round }
  const LAN = []; // lanterns and bulbs: { x, y, z, sx, sy, col, on, ph, hang }
  const LAMPS = []; // hero lamps: { x, z, on }
  const CUPS = []; // moonflower cups (instanced, closed 88.5-92.4 west to east)
  const FOL = new Parts(); // foliage (extra lift)
  const H = new Parts(); // houses, walls, wall posts, rail, bridge, arch, decor (vertex-coloured)
  const wall = (x0, x1, z, y1, c, th = 0.3, y0 = -0.4) => H.add(BOX, c, mat4((x0 + x1) / 2, (y0 + y1) / 2, z, 0, 0, 0, x1 - x0, y1 - y0, th));
  const bx = (w, h, d, x, y, z, c, ry = 0, sh = 1) => H.add(BOX, c, mat4(x, y, z, 0, ry, 0, w, h, d), sh);
  const cy = (r, h, x, y, z, c, seg) => H.add(seg ? new THREE.CylinderGeometry(1, 1, 1, seg) : CYL, c, mat4(x, y, z, 0, 0, 0, r, h, r));
  const sp = (r, x, y, z, c, parts = H, sx = 1, sy = 1, sz = 1) => parts.add(SPH, c, mat4(x, y, z, 0, 0, 0, r * sx, r * sy, r * sz));

  // ---- a house in a local frame (front = +z), placed at (cx, cz) with heading ry. Windows, door, boxes, chimney, eave bulbs register themselves.
  function house(s) {
    const { cx, cz, w, d, h, ry, wall: wc, roof: rc, rise = 1.6, oh = 0.4, base = 0.5, door = '#F2C14E', floors = 2, id } = s; const T = mat4(cx, 0, cz, 0, ry, 0);
    const P = (x, y, z, rx = 0, ryy = 0, rz = 0, sx = 1, sy = 1, sz = 1) => T.clone().multiply(mat4(x, y, z, rx, ryy, rz, sx, sy, sz));
    const hb = (bw, bh, bd, x, y, z, c, sh = 1) => H.add(BOX, c, P(x, y, z, 0, 0, 0, bw, bh, bd), sh);
    hb(w, h + base, d, 0, (h - base) / 2, 0, wc); hb(w + 0.12, 0.34, d + 0.12, 0, 0.17, 0, STONE); // body (buried by `base`) and stone plinth
    H.raw(roofGeo(w, d, rise, oh, rc, wc).applyMatrix4(T.clone().multiply(mat4(0, h, 0)))); hb(w + 0.1, 0.1, 0.16, 0, h + rise + 0.03, 0, TRIM); // roof and ridge cap
    hb(w + 0.1, 0.06, 0.1, 0, h - 0.04, d / 2 + 0.01, TRIM); // front cornice
    // door (front, left of centre) with frame, step, lit transom, knob
    const dx = s.doorX ?? -w * 0.18; hb(1.05, 2.05, 0.1, dx, 1.02, d / 2 + 0.03, TRIM); hb(0.88, 1.9, 0.1, dx, 0.96, d / 2 + 0.06, door); if (id !== 'AMA') hb(1.25, 0.08, 0.5, dx, 0.04, d / 2 + 0.25, STONE); /* r7: no door step on Ama's cottage (her feet stand there) */ H.add(SPH, '#FFE38A', P(dx + 0.3, 0.98, d / 2 + 0.13, 0, 0, 0, 0.04, 0.04, 0.04));
    WIN.push(...[{ x: dx, y: 2.12, z: d / 2 + 0.06, w: 0.7, h: 0.22 }].map((q) => ({ ...q, ...place(T, q), ry, col: '#FFEBC0', on: 0, off: 1e9 })));
    // front windows: floors x columns, white frames, sills, pastel window boxes with flower blobs on the ground floor
    const nc = s.cols ?? max(2, floor(w / 1.5)); const fh = (h - 0.4) / floors;
    for (let f = 0; f < floors; f++) for (let c = 0; c < nc; c++) { const x = -w / 2 + (c + 0.5) * (w / nc); if (f === 0 && abs(x - dx) < 0.95) continue; const y = 0.35 + f * fh + fh * 0.5 + (f === 0 ? 0.25 : 0.1), ww = min(0.95, w / nc * 0.58), wh = min(1.2, fh * 0.58);
      hb(ww + 0.18, wh + 0.18, 0.1, x, y, d / 2 + 0.03, TRIM); hb(ww + 0.3, 0.07, 0.2, x, y - wh / 2 - 0.12, d / 2 + 0.12, TRIM);
      WIN.push({ ...place(T, { x, y, z: d / 2 + 0.085 }), ry, w: ww, h: wh, col: s.curt ? s.curt[(f + c) % s.curt.length] : pick(CURT), on: s.dark?.includes(`${f}${c}`) ? 1e9 : 0, off: 1e9 });
      if (f === 0 || s.boxes) { const bc = pick(['#F6A0C0', '#FFD878', '#9ED0F0', '#C8B0F0']); hb(ww + 0.2, 0.17, 0.2, x, y - wh / 2 - 0.22, d / 2 + 0.17, s.boxC || '#8E6AB0'); for (let k = 0; k < 4; k++) H.add(SPH, bc, P(x - ww / 2 + 0.1 + k * (ww - 0.2) / 3, y - wh / 2 - 0.08, d / 2 + 0.17, 0, 0, 0, 0.09, 0.09, 0.09)); } }
    // side windows
    for (const sd of [-1, 1]) for (let f = 0; f < floors; f++) { const y = 0.35 + f * fh + fh * 0.5 + 0.2; const q = place(T, { x: sd * (w / 2 + 0.02), y, z: -0.2 }); hb(0.1, 1.1, 0.95, sd * (w / 2 + 0.02), y, -0.2, TRIM); WIN.push({ ...q, ry: ry + sd * PI / 2, w: 0.75, h: 0.95, col: pick(CURT), on: s.sideDark ? 1e9 : 0, off: 1e9, side: true }); }
    // chimneys
    for (let k = 0; k < (s.chimneys ?? 1); k++) { const x = (k ? 0.28 : -0.3) * w, y = h + rise * 0.55; hb(0.55, 1.2, 0.55, x, y + 0.5, -d * 0.12, s.chimC || '#C98A7A'); hb(0.7, 0.1, 0.7, x, y + 1.14, -d * 0.12, TRIM); }
    // eave bulbs (string of small warm bulbs under the front eave)
    if (s.bulbs) { const n = s.bulbs; for (let k = 0; k < n; k++) { const x = -w / 2 - oh + (k + 0.5) * ((w + 2 * oh) / n); const p = place(T, { x, y: h - 0.2 - 0.07 * sin(PI * (k + 0.5) / n), z: d / 2 + oh + 0.04 }); LAN.push({ ...p, sx: 0.5, sy: 0.5, col: LANT[k % 3], on: s.bulbOn(k), ph: k, hang: 0.3 }); } }
    ob(id, cx - (abs(cos(ry)) * w + abs(sin(ry)) * d) / 2, cz - (abs(sin(ry)) * w + abs(cos(ry)) * d) / 2, cx + (abs(cos(ry)) * w + abs(sin(ry)) * d) / 2, cz + (abs(sin(ry)) * w + abs(cos(ry)) * d) / 2, h + rise);
    return { T, hb, P, w, d, h, rise };
  }
  const place = (T, q) => { const v = new THREE.Vector3(q.x, q.y, q.z).applyMatrix4(T); return { x: v.x, y: v.y, z: v.z }; };

  // ===================================================================== terrace, cobbles, pavement, wall, lawn
  const cob = cobbleTex();
  { const terr = new THREE.Mesh(new THREE.PlaneGeometry(80, 5.6), nightMat({ map: cob, color: '#8E8ABE' }, 0.30)); terr.rotation.x = -PI / 2; terr.position.set(0, 0, 0.4); terr.receiveShadow = true; terr.name = 'twinkle64v2_terrace';
    if (cob) cob.repeat.set(40, 2.8); W.add(terr);
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.8), nightMat({ color: '#A8A2CC' }, 0.28)); pav.rotation.x = -PI / 2; pav.position.set(0, 0.012, 2.0); pav.receiveShadow = true; pav.name = 'twinkle64v2_pavement'; W.add(pav);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 4.7), nightMat({ color: '#5E9E84' }, 0.34)); lawn.rotation.x = -PI / 2; lawn.position.set(11.0, 0.004, 0.1); lawn.receiveShadow = true; lawn.name = 'twinkle64v2_lawn'; W.add(lawn);
    const south = new THREE.Mesh(new THREE.PlaneGeometry(400, 220), nightMat({ color: '#7C86C8' }, 0.34)); south.rotation.x = -PI / 2; south.position.set(0, -0.03, 3.2 + 110); south.name = 'twinkle64v2_south'; W.add(south); }

  // north wall (z -2.4, top 0.50): gaps at the park (x -5.2..-1.0) and Ama's cottage (x 0.4..2.6); hedge on the garden stretch; flower boxes along the top
  { const segs = [[-40, -5.2], [-1.0, 0.4], [2.6, 40]]; for (const [a, b] of segs) { wall(a, b, -3.0, 0.5, '#F2EAF6', 0.16, -1.6); wall(a, b, -3.0, 0.56, '#FFFFFF', 0.22, 0.5); } // clip fix r3: the wall moved 0.38 m north (Teo leaned on it at 52.5 s)
    for (const [a, b] of segs) for (let x = a + 0.4; x < b - 0.3; x += 0.95) { if (x > 5.9 && x < 15.4) continue; const c = pick(['#F6A0C0', '#FFD878', '#9ED0F0', '#C8B0F0', '#FFB89A']); FOL.add(BOX, '#B86A8C', mat4(x, 0.62, -3.02, 0, 0, 0, 0.7, 0.12, 0.2)); // clip fix: on the north (slope) side of the wall top, foliage layer
      for (let k = 0; k < 4; k++) sp(0.085, x - 0.27 + k * 0.18, 0.74, -3.02 + (k % 2 ? 0.04 : -0.04), c, FOL); }
    for (let x = 5.9; x < 15.3; x += 0.55) sp(0.5, x, 0.85, -2.4, pick(['#8CD6A4', '#9ADCB0', '#A8E4B4']), FOL, 1, 0.8, 0.9); // hedge on the garden stretch
    ob('wallW', -40, -3.1, -5.2, -2.9, 0.5); ob('wallM', -1.0, -3.1, 0.4, -2.9, 0.5); ob('wallE', 2.6, -3.1, 40, -2.9, 0.8); }

  // ===================================================================== hero houses (8): all different
  const bulbRamp = (k) => 115.4 + k * 0.737 * 0.5; // lantern chain: one per half beat from 115.4 (PLAN-V2 act 3)
  // H1 lilac clock-tower house (faces east), tower 8.5 m with a lit clock face
  { const h1 = house({ id: 'H1', cx: -13.5, cz: 4.1, w: 3.2, d: 1.8, h: 5.0, ry: PI / 2, wall: '#CDB6EE', roof: '#7E5AA8', rise: 1.0, floors: 3, cols: 2, door: '#E86A9A', curt: ['#FFE7B0', '#FFD0E0'], chimneys: 0 });
    h1.hb(1.6, 3.4, 1.4, 0, 6.7, -0.1, '#C2A8E8'); H.raw(roofGeo(1.7, 1.5, 2.2, 0.3, '#E87AA8', '#C2A8E8').applyMatrix4(h1.T.clone().multiply(mat4(0, 8.4, -0.1)))); H.add(SPH, '#FFE38A', h1.P(0, 11.0, -0.1, 0, 0, 0, 0.12, 0.12, 0.12));
    WIN.push({ ...place(h1.T, { x: 0, y: 7.0, z: 0.66 }), ry: PI / 2, w: 1.1, h: 1.1, col: '#FFF1C8', on: 0, off: 1e9, round: 1 }); // the lit clock face
    WIN.push({ ...place(h1.T, { x: 0, y: 7.0, z: -0.86 }), ry: -PI / 2, w: 1.1, h: 1.1, col: '#FFF1C8', on: 0, off: 1e9, round: 1 }); }
  // H2 coral bakery with a striped awning and a lit star-cookie window
  { const h2 = house({ id: 'H2', cx: -10.45, cz: 4.9, w: 3.7, d: 5.0, h: 3.1, ry: PI, wall: '#FF9A8A', roof: '#8A5A9E', rise: 1.7, floors: 2, cols: 3, door: '#3E9EA8', curt: ['#FFE7B0', '#FFD0E0', '#FFF0C8'], chimneys: 2, chimC: '#D8806E' });
    for (let k = 0; k < 8; k++) h2.hb(0.46, 0.08, 1.1, -1.84 + 0.23 + k * 0.46, 2.3 - 0.0, 3.0, k % 2 ? '#FFFFFF' : '#F2506A'); // awning stripes (in the local frame, in front of the door side)
    h2.hb(2.0, 1.1, 0.1, 0.55, 1.15, 2.56, '#FFF4DC'); WIN.push({ ...place(h2.T, { x: 0.55, y: 1.2, z: 2.62 }), ry: PI, w: 1.7, h: 0.95, col: '#FFE9A8', on: 0, off: 1e9 }); }
  // H3 butter-yellow with a blue door and window boxes on both floors
  house({ id: 'H3', cx: -6.7, cz: 5.0, w: 3.8, d: 5.2, h: 3.4, ry: PI, wall: '#FFE08A', roof: '#4E9FA8', rise: 1.5, floors: 2, cols: 3, door: '#4E7CC8', boxes: true, boxC: '#7A9ED0', curt: ['#FFD0E0', '#D8E6FF', '#FFE7B0'] });
  // H8 rose with eave bulbs (lit as the lantern chain passes), H9 lilac-teal with eave bulbs
  house({ id: 'H8', cx: 0.6, cz: 4.9, w: 3.2, d: 5.0, h: 3.2, ry: PI, wall: '#F48EAE', roof: '#D8A83E', rise: 1.4, floors: 2, cols: 2, door: '#FFE38A', bulbs: 14, bulbOn: (k) => bulbRamp(k + 14), boxes: true, boxC: '#A06AA8' });
  house({ id: 'H9', cx: 3.9, cz: 5.0, w: 3.4, d: 5.2, h: 3.6, ry: PI, wall: '#C6B2EC', roof: '#3E9EA8', rise: 1.8, floors: 2, cols: 3, door: '#F26A8A', bulbs: 16, bulbOn: (k) => bulbRamp(k + 28), chimneys: 2, boxes: true, boxC: '#5EB0A8' });
  // Granny's sky-blue cottage (front z +2.6), rose roof, yellow door, round star window upstairs
  { const gc = house({ id: 'GC', cx: 8.5, cz: 5.1, w: 5.4, d: 5.0, h: 3.0, ry: PI, wall: '#9ED0F0', roof: '#E07090', rise: 1.8, floors: 2, cols: 3, door: '#FFD84A', doorX: -0.7, boxes: true, boxC: '#E890B0', chimneys: 1, chimC: '#E6A8B8', curt: ['#FFE7B0', '#FFF0C8'] });
    WIN.push({ ...place(gc.T, { x: 0.9, y: 3.45, z: 2.55 }), ry: PI, w: 0.9, h: 0.9, col: '#FFEBA8', on: 0, off: 1e9, round: 1 }); }
  // Ama's mint cottage with a plum roof (north side, on the slope), lane window at x 1.4 (sill 0.6) and the east gable window (2.6, sill 0.6, -3.6)
  { const am = house({ id: 'AMA', cx: 1.5, cz: -4.7, w: 2.2, d: 4.6, h: 2.7, ry: 0, wall: '#B4E6C4', roof: '#8A5A9E', rise: 1.0, floors: 1, cols: 1, door: '#F2B84A', base: 3.6, doorX: -0.65, chimneys: 1, boxes: false, sideDark: true });
    WIN.push({ ...place(am.T, { x: -0.1, y: 1.1, z: 2.32 }), ry: 0, w: 0.8, h: 1.0, col: '#FFE7B0', on: 127.0, off: 214.6, ama: 1 });
    const aw = DATA?.windows?.hero?.find((q) => q.id === 'ama_gable'); WIN.push({ x: 2.62, y: 1.1, z: aw?.pos?.[2] ?? -3.6, ry: PI / 2, w: 0.8, h: 1.0, col: '#FFE7B0', on: aw?.on ?? 127, off: aw?.off ?? 214.6, ama: 1 }); } // her window lights at 127.0 and goes off at 214.6 (the room box is phase 2)
  // Pip's peach house with a teal roof (faces west); his upstairs window at (11.4, sill 2.25) lights at 169.0 and goes off at 217.2
  { const pp = house({ id: 'PIP', cx: 13.3, cz: 0.1, w: 4.6, d: 3.8, h: 3.4, ry: -PI / 2, wall: '#FFC8A0', roof: '#3E9EA8', rise: 1.6, floors: 2, cols: 2, door: '#E86A6A', doorX: 1.2, boxes: true, boxC: '#9A70B8', chimneys: 1, dark: ['10', '11'] });
    bx(0.9, 0.1, 1.3, 11.0, 1.80, -0.2, '#E8C8A0'); bx(0.05, 0.5, 1.3, 10.56, 2.1, -0.2, '#FFF6EC'); bx(0.9, 0.05, 0.05, 11.0, 2.35, -0.85, '#FFF6EC'); bx(0.9, 0.05, 0.05, 11.0, 2.35, 0.45, '#FFF6EC'); // Pip's little balcony: the figure stands outside the glass (no room box yet)
    const pw = DATA?.windows?.hero?.find((q) => q.id === 'pip'); WIN.push({ x: 11.38, y: (pw?.pos?.[1] ?? 2.25) + 0.5, z: pw?.pos?.[2] ?? -0.2, ry: -PI / 2, w: 0.8, h: 1.0, col: '#FFE7B0', on: pw?.on ?? 170, off: pw?.off ?? 217.2, pip: 1 }); }

  // back row behind the lane houses (instanced with the hillside below, so a view through the gaps is never empty)
  const HILL = []; // instanced town houses: { x, y, z, w, d, h, rise, ry, wall, roof }
  const spawn = (x, z, o = {}) => { const w = 3.2 + R() * 3.0, d = 3 + R() * 2, h = 2.4 + R() * 1.8; HILL.push({ x, z, y: o.y ?? terrain(x, z), w, d, h, rise: 1.2 + R() * 1.2, ry: o.ry ?? (R() - 0.5) * 0.3, wall: pick(WALLS), roof: pick(ROOFS) }); };
  for (let x = -34; x <= 34; x += 6.8 + R() * 2) { spawn(x + R() * 2, 12 + R() * 4, { y: 0, ry: PI + (R() - 0.5) * 0.2 }); }
  // the opposite hillside town: rows climbing the slope z -44 .. -118
  for (const [z, n, x0, x1] of [[-46, 8, -42, 40], [-54, 9, -48, 48], [-63, 9, -56, 56], [-73, 10, -62, 64], [-85, 10, -72, 74], [-98, 8, -80, 82], [-111, 6, -80, 82]]) for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + R() * 0.6) / n); spawn(x, z + (R() - 0.5) * 4); }
  const hillTrees = []; for (let i = 0; i < 70; i++) { const z = -44 - R() * 90, x = -90 + R() * 180; hillTrees.push({ x, z, y: terrain(x, z), r: 1.3 + R() * 1.1, c: pick(['#F6A8C6', '#C8B0F0', '#9ADCB8', '#FFC8D8', '#B0E6C8']) }); }

  // ===================================================================== instanced town houses (two draw calls) and their windows
  const nH = HILL.length; const walls = new THREE.InstancedMesh(BOX, MAT.inst, nH); const roofs = new THREE.InstancedMesh(roofGeo(1, 1, 1, 0.12, '#FFFFFF', '#FFFFFF'), MAT.roof, nH); walls.frustumCulled = roofs.frustumCulled = false; walls.name = 'twinkle64v2_hillWalls'; roofs.name = 'twinkle64v2_hillRoofs';
  { const rg = roofs.geometry; const cl = rg.attributes.color; for (let i = 0; i < cl.count; i++) { const v = cl.getX(i); void v; } // roof colours come from instanceColor (the unit roof is white-ish: slope strips keep their shade)
    HILL.forEach((q, i) => { walls.setMatrixAt(i, mat4(q.x, q.y + (q.h - 1.5) / 2, q.z, 0, q.ry, 0, q.w, q.h + 1.5, q.d)); walls.setColorAt(i, col(q.wall));
      roofs.setMatrixAt(i, mat4(q.x, q.y + q.h, q.z, 0, q.ry, 0, q.w, q.rise, q.d)); roofs.setColorAt(i, col(q.roof).lerp(col('#FFFFFF'), 0.0));
      const nw = 2 + floor(R() * 3); for (let k = 0; k < nw; k++) { const lx = -q.w / 2 + (k + 0.5) * q.w / nw; const wy = 1.0 + (R() < 0.35 ? 1.6 : 0.3) * (q.h > 3.4 ? 1 : 0); const v = new THREE.Vector3(lx, wy, q.d / 2 + 0.06).applyAxisAngle(V(0, 1, 0), q.ry);
        const lit = R() < 0.82; const dark = R() < 0.6 && R() < 0.8; WIN.push({ x: q.x + v.x, y: q.y + v.y, z: q.z + v.z, ry: q.ry, w: 1.0, h: 1.3, col: pick(CURT), on: lit ? 0 : 1e9, off: lit && dark ? 212.6 + R() * 5.4 : 1e9, hill: 1 }); } });
    walls.instanceColor.needsUpdate = true; roofs.instanceColor.needsUpdate = true; W.add(walls, roofs); }
  // pastel hill trees: trunks + lit crowns (two instanced meshes)
  { const nT = hillTrees.length; const trunk = new THREE.InstancedMesh(CYL, MAT.inst, nT), crown = new THREE.InstancedMesh(SPH, MAT.inst === null ? null : nightMat({ side: THREE.DoubleSide, roughness: 1 }, 0.55), nT); trunk.frustumCulled = crown.frustumCulled = false; trunk.name = 'twinkle64v2_hillTrunks'; crown.name = 'twinkle64v2_hillCrowns';
    hillTrees.forEach((q, i) => { trunk.setMatrixAt(i, mat4(q.x, q.y + q.r * 0.6, q.z, 0, 0, 0, 0.18, q.r * 1.2, 0.18)); trunk.setColorAt(i, col('#B89AC0')); crown.setMatrixAt(i, mat4(q.x, q.y + q.r * 1.9, q.z, 0, 0, 0, q.r, q.r * 0.9, q.r)); crown.setColorAt(i, col(q.c)); }); trunk.instanceColor.needsUpdate = crown.instanceColor.needsUpdate = true; W.add(trunk, crown); }

  // windows: one InstancedMesh, per-instance colour and on/off times (shader, no lights)
  const winMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { uT: UT },
    vertexShader: 'attribute vec3 aCol; attribute vec3 aT; varying vec3 vC; varying vec3 vT; varying vec2 vUv; void main(){ vC = aCol; vT = aT; vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; varying vec3 vC; varying vec3 vT; varying vec2 vUv; void main(){ vec2 p = vUv - 0.5; if (vT.z > 0.5 && length(p) > 0.5) discard;'
      + ' float on = smoothstep(vT.x, vT.x + 0.7, uT) * (1.0 - smoothstep(vT.y, vT.y + 0.9, uT)); float mull = (vT.z > 0.5) ? 1.0 - 0.45 * (step(abs(p.x), 0.025) + step(abs(p.y), 0.025)) : 1.0 - 0.38 * (step(abs(p.x), 0.03) + step(abs(p.y), 0.03));'
      + ' float g = 0.82 + 0.28 * (0.5 - vUv.y); vec3 lit = vC * 1.15 * g * mull; vec3 dim = vec3(0.16, 0.20, 0.38) * (0.8 + 0.4 * vUv.y); gl_FragColor = vec4(mix(dim, lit, on), 1.0); }' });
  const buildWindows = () => { const n = WIN.length; const g = new THREE.PlaneGeometry(1, 1); const ac = new Float32Array(n * 3), at = new Float32Array(n * 3); const wm = new THREE.InstancedMesh(g, winMat, n); wm.frustumCulled = false; wm.name = 'twinkle64v2_windows'; wm.renderOrder = 1;
    WIN.forEach((q, i) => { wm.setMatrixAt(i, mat4(q.x, q.y, q.z, 0, q.ry, 0, q.w, q.h, 1)); const c = col(q.col); ac.set([c.r, c.g, c.b], i * 3); at.set([q.on, q.off, q.round ? 1 : 0], i * 3); });
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(ac, 3)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(at, 3)); wm.userData.count = n; W.add(wm); return wm; };

  // ===================================================================== far terrain: slope, valley, opposite hillside, far hills (vertex-coloured, lit)
  { const ax = (a, b, st) => { const o = []; for (let v = a; v <= b + 1e-6; v += st) o.push(+v.toFixed(3)); return o; }; const mg = (...a) => [...new Set(a.flat())].sort((p, q) => p - q);
    const XS = mg(ax(-300, -95, 9), ax(-95, 95, 2.5), ax(95, 300, 9)), ZS = mg(ax(-330, -135, 9), ax(-135, -34, 2.5), ax(-34, -2.4, 1.6)); const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3);
    const gA = col('#4E8A82'), gB = col('#6AB09A'), hl = col('#7CC4A8'), pk = col('#C8A0D0'), water = col('#2F7AAE'), far = col('#6A74C0'); const c = col('#000');
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; const x = XS[i], z = ZS[j]; pos[k * 3] = x; pos[k * 3 + 1] = terrain(x, z); pos[k * 3 + 2] = z;
      const n = 0.5 + 0.5 * sin(x * 0.21 + sin(z * 0.17) * 2) * sin(z * 0.19 - x * 0.07); c.copy(gA).lerp(gB, n * 0.8); if (hypot(x - 20 * sin(z * 0.05), 0) < 1e9) c.lerp(hl, 0.25 * sm((z + 60) / 40));
      if (z > -34 && z < -26 && abs(z + 30) < 2.0) c.lerp(water, 0.9); if (n > 0.86) c.lerp(pk, 0.5); c.lerp(far, sm((-z - 120) / 200) * 0.7); cl[k * 3] = c.r; cl[k * 3 + 1] = c.g; cl[k * 3 + 2] = c.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, nightMat({ vertexColors: true, roughness: 1 }, 0.42)); m.receiveShadow = true; m.name = 'twinkle64v2_slope'; m.frustumCulled = false; W.add(m); }
  // far hills: lilac-navy rings, heights <= 24 m at 330 m (< 4.5 deg: nothing above 8 deg in the star/moon sector)
  { const rings = []; for (let L = 0; L < 3; L++) { const Rr = 330 + L * 40, base = [20, 26, 22][L]; const N = 200, pos = [], colr = [], idx = []; const c0 = col(['#4A52A6', '#5A5FB4', '#6A6EC0'][L]);
      for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; let h = base * (0.7 + 0.3 * sin(a * (4 + L) + L * 1.7) * 0.6 + 0.18 * sin(a * (9 + 2 * L) + 2.2 + L)); h = min(h, 24 + 8 * L); const x = sin(a) * Rr, z = -cos(a) * Rr;
        pos.push(x, -12, z, x, h, z); colr.push(c0.r * 0.85, c0.g * 0.85, c0.b * 0.9, c0.r * 1.1, c0.g * 1.1, c0.b * 1.1); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `twinkle64v2_hills${L}`; m.frustumCulled = false; W.add(m); rings.push(m); } }
  // the valley bridge (lit stone, decor) and a windmill and a clock tower on the hillside
  { const bz = -30; bx(8, 0.5, 2.0, -6, -8.6, bz, '#D8D0E8'); for (const sx of [-1, 1]) bx(8, 0.7, 0.2, -6, -8.1, bz + sx * 0.95, '#EEE6F6'); }
  const sails = new THREE.Group(); { const wx = -32, wz = -118, wy = terrain(wx, wz); const T = mat4(wx, wy, wz);
    H.add(new THREE.CylinderGeometry(1.5, 2.3, 6.0, 12), '#F6D8E0', T.clone().multiply(mat4(0, 3.0, 0))); H.add(new THREE.ConeGeometry(1.8, 1.8, 12), '#C06880', T.clone().multiply(mat4(0, 6.9, 0)));
    sails.position.set(wx, wy + 5.4, wz + 1.9); for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * PI / 2; const b = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#FFF4DC' })); b.scale.set(0.5, 6.2, 0.12); b.position.y = 3.3; arm.add(b); const c2 = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#F4A8C0' })); c2.scale.set(1.2, 4.2, 0.08); c2.position.set(0.7, 3.6, 0); arm.add(c2); sails.add(arm); }
    sails.name = 'twinkle64v2_sails'; W.add(sails); }
  { const cx = 28, cz = -112, cyy = terrain(cx, cz); const T = mat4(cx, cyy, cz); H.add(BOX, '#E8D0F0', T.clone().multiply(mat4(0, 3.8, 0, 0, 0, 0, 2.8, 7.8, 2.8))); H.add(new THREE.ConeGeometry(2.3, 2.6, 4), '#D8708F', T.clone().multiply(mat4(0, 9.1, 0, 0, PI / 4, 0)));
    WIN.push({ x: cx, y: cyy + 5.9, z: cz + 1.45, ry: 0, w: 1.7, h: 1.7, col: '#FFF1C8', on: 0, off: 1e9, round: 1 }); }

  // ===================================================================== lamps: 12 hero lamps (posts merged; heads, pools, halos instanced) + ~40 valley lamps (Points)
  const HL0 = [ // x, z, on (s), pool radius
    [-7.5, 0.75, 5.2], [-11.0, -1.9, 25.0], [-9.6, 1.9, 25.6], [-5.6, -1.9, 0], [-1.4, -2.85, 0], [-0.7, 1.95, 113.4], [3.3, 1.8, 0], [6.75, -1.9, 160.4], [-3.6, 1.8, 0], [10.0, 1.4, 0], [-13.0, -1.2, 0], [12.6, -1.8, 0],
  ];
  const HL = DATA?.lamps?.length ? DATA.lamps.map((l) => [l.pos[0], l.pos[2], l.on]) : HL0;
  for (let [x, z, on] of HL) { if (Math.abs(x + 1.4) < 0.01 && Math.abs(z + 2.85) < 0.01) { x += 0.12; z -= 0.12; } /* r6: PL nudged off Teo's head line */ LAMPS.push({ x, z, on }); cy(0.09, 0.18, x, 0.09, z, POST, 10); cy(0.045, 2.0, x, 1.05, z, POST, 8); cy(0.07, 0.1, x, 2.08, z, POST, 8); bx(0.24, 0.05, 0.24, x, 2.28, z, POST); H.add(new THREE.ConeGeometry(0.2, 0.16, 4), '#4E88A4', mat4(x, 2.36, z, 0, PI / 4, 0)); ob(`lamp${LAMPS.length}`, x - 0.1, z - 0.1, x + 0.1, z + 0.1, 2.4); }
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), null, HL.length); const pools = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40), null, HL.length); heads.frustumCulled = pools.frustumCulled = false; heads.name = 'twinkle64v2_lampHeads'; pools.name = 'twinkle64v2_lampPools';
  const lampT = new Float32Array(HL.length); HL.forEach(([x, z, on], i) => { heads.setMatrixAt(i, mat4(x, 2.15, z)); pools.setMatrixAt(i, mat4(x, 0.03, z, -PI / 2, 0, 0, 2.1, 2.1, 1)); lampT[i] = on; });
  heads.geometry.setAttribute('aOn', new THREE.InstancedBufferAttribute(lampT, 1)); pools.geometry.setAttribute('aOn', new THREE.InstancedBufferAttribute(lampT, 1));
  heads.material = new THREE.ShaderMaterial({ toneMapped: false, fog: false, uniforms: { uT: UT }, vertexShader: 'attribute float aOn; varying float vOn; uniform float uT; void main(){ vOn = smoothstep(aOn, aOn + 0.6, uT); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float vOn; void main(){ gl_FragColor = vec4(mix(vec3(0.42, 0.48, 0.72), vec3(1.0, 0.97, 0.86) * 1.5, vOn), 1.0); }' });
  pools.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { uT: UT }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float aOn; varying float vOn; varying vec2 vUv; uniform float uT; void main(){ vOn = smoothstep(aOn, aOn + 0.8, uT); vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float vOn; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0; float a = pow(max(1.0 - r, 0.0), 1.7) * 0.5 * vOn; gl_FragColor = vec4(vec3(1.0, 0.93, 0.74) * a, 1.0); }' });
  pools.renderOrder = 2; W.add(heads, pools);
  // valley lamps (Points, world-sized halos) + the halo of every hero lamp: lit in a wave following x at 25.0-29.4
  const halos = []; for (const [x, z, on] of HL) halos.push({ x, y: 2.15, z, s: 1.7, on, c: '#FFF0C8' });
  for (let i = 0; i < 40; i++) { const z = i < 10 ? -26 - R() * 8 : -44 - R() * 70, x = i < 10 ? -50 + R() * 100 : -78 + R() * 156; const y = terrain(x, z) + 2.6; halos.push({ x, y, z, s: 3.4 + R() * 1.2, on: 25.0 + (x + 80) / 160 * 4.4, c: pick(['#FFE7A8', '#FFD890', '#FFF0C8']) }); }
  { const n = halos.length; const pos = new Float32Array(n * 3), cc = new Float32Array(n * 3), sz = new Float32Array(n), on = new Float32Array(n); halos.forEach((q, i) => { pos.set([q.x, q.y, q.z], i * 3); const c = col(q.c); cc.set([c.r, c.g, c.b], i * 3); sz[i] = q.s; on[i] = q.on; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(cc, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aOn', new THREE.BufferAttribute(on, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { uT: UT, uH: UH, map: { value: TEX.glowTex() } },
      vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aOn; varying vec3 vC; varying float vOn; uniform float uT; uniform float uH; void main(){ vC = aCol; vOn = smoothstep(aOn, aOn + 0.7, uT); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;'
        + ' gl_PointSize = clamp(aSize * uH * 0.5 * projectionMatrix[1][1] / max(-mv.z, 0.1), 3.0, 260.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vOn; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb * t.a * vOn * 1.3, 1.0); }' });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 3; p.name = 'twinkle64v2_lampHalos'; p.onBeforeRender = (renderer) => { const rt = renderer.getRenderTarget(); UH.value = rt ? rt.height : renderer.domElement.height; }; W.add(p); }

  // ===================================================================== lanterns and bulbs: wall posts with festoons; instanced pastel lanterns (sway in the vertex shader)
  const posts = [-12.6, -9.3, -6.0, -0.5, 3.0, 4.9]; const sag = (u) => 2.42 - 0.2 * 4 * u * (1 - u); // clip fix: lowest bulb (sag - 0.17) stays above 2.05 m
  for (const x of posts) { cy(0.045, 2.5, x, 1.25, -2.42, POST, 8); sp(0.07, x, 2.53, -2.42, '#F6E6A8'); }
  { const wire = []; for (let k = 0; k < posts.length - 1; k++) { const a = posts[k], b = posts[k + 1]; const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3(lerp(a, b, u), sag(u), -2.42)); }
      const curve = new THREE.CatmullRomCurve3(pts); H.add(new THREE.TubeGeometry(curve, 20, 0.012, 4), '#F6E6A8'); const nL = floor((b - a) / 0.75);
      for (let i = 1; i < nL; i++) { const u = i / nL; const x = lerp(a, b, u); const lamp = LAN.length; LAN.push({ x, y: sag(u) - 0.17, z: -2.42, sx: 1.0, sy: 1.25, col: LANT[(lamp + k) % 3], on: x < -4.0 ? 0 : 115.4 + (x + 0.6) * 0.34, ph: lamp * 1.7, hang: 1 }); } } }
  // the trio lantern tree LT: a little curly iron tree on the wall: T1 pink (+3.0, 1.55), T2 yellow (+3.6, 1.80), T3 blue (+4.2, 1.55), lanterns 0.28 m
  { const iron = POST; H.add(new THREE.CylinderGeometry(0.03, 0.04, 1.4, 6), iron, mat4(3.6, 1.0, -2.33)); const arc = (x0, y0, x1, y1) => { const c = new THREE.CatmullRomCurve3([V(x0, y0, -2.33), V((x0 + x1) / 2 + (x1 - x0) * 0.1, (y0 + y1) / 2 + 0.25, -2.33), V(x1, y1 + 0.18, -2.33)]); H.add(new THREE.TubeGeometry(c, 14, 0.02, 5), iron); };
    arc(3.6, 1.3, 3.0, 1.72); arc(3.6, 1.55, 3.6, 1.98); arc(3.6, 1.3, 4.2, 1.72); for (const [x, y, c, on] of [[3.0, 1.55, LANT[0], 141.85], [3.6, 1.80, LANT[1], 143.50], [4.2, 1.55, LANT[2], 143.66]]) LAN.push({ x, y, z: -2.25, sx: 1.4, sy: 1.75, col: c, on, ph: 0, hang: 0.5, trio: 1 }); }
  // the rose arch AR: x +5.8, posts at z +-1.35, top 2.3, pink climbing roses and fairy bulbs
  { for (const sz of [-1, 1]) { cy(0.06, 1.0, 5.8, 0.5, sz * 1.35, '#FFF6EC', 8); sp(0.07, 5.8, 1.02, sz * 1.35, '#FFF6EC'); } const g = new THREE.TorusGeometry(1.35, 0.045, 6, 28, PI); g.rotateY(PI / 2); H.add(g, '#FFF6EC', mat4(5.8, 1.0, 0));
    for (let i = 0; i < 70; i++) { const a = R() * PI, r = 1.35 + (R() - 0.5) * 0.18; const c = pick(['#FF8FB8', '#FFB6D0', '#FFFFFF', '#FF6FA0']); sp(0.06 + R() * 0.05, 5.8 + (R() - 0.5) * 0.14, 1.0 + sin(a) * r, cos(a) * r, c, FOL); if (i % 3 === 0) sp(0.05, 5.8, 1.0 + sin(a) * (r + 0.05), cos(a) * (r + 0.05), '#9ADCB0', FOL, 2.2, 1, 1); }
    for (let k = 0; k <= 16; k++) { const a = PI * k / 16; LAN.push({ x: 5.8, y: 1.0 + sin(a) * 1.28, z: cos(a) * 1.28, sx: 0.45, sy: 0.45, col: '#FFF0C8', on: 0, ph: k, hang: 0.1 }); } ob('arch', 5.7, -1.45, 5.9, -1.25, 2.3); ob('archE', 5.7, 1.25, 5.9, 1.45, 2.3); }
  // pastel string lights across the Square between the two lamp posts and the H2 awning
  { for (let k = 0; k < 10; k++) { const u = k / 9; LAN.push({ x: lerp(-12.0, -8.2, u), y: 2.55 - 0.3 * 4 * u * (1 - u), z: 2.0, sx: 0.5, sy: 0.5, col: LANT[k % 3], on: 0, ph: k, hang: 0.3 }); } }

  // the instanced lantern mesh (all lanterns, bulbs, trio, arch bulbs): one draw call
  { const n = LAN.length; const g = new THREE.SphereGeometry(0.11, 10, 8); const ac = new Float32Array(n * 3), at = new Float32Array(n * 3); const m = new THREE.InstancedMesh(g, null, n); m.frustumCulled = false; m.name = 'twinkle64v2_lanterns';
    LAN.forEach((q, i) => { m.setMatrixAt(i, mat4(q.x, q.y, q.z, 0, 0, 0, q.sx, q.sy, q.sx)); const c = col(q.col); ac.set([c.r, c.g, c.b], i * 3); at.set([q.on, q.ph, q.hang], i * 3); });
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(ac, 3)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(at, 3));
    m.material = new THREE.ShaderMaterial({ toneMapped: false, fog: false, uniforms: { uT: UT, uB: UB }, vertexShader: 'attribute vec3 aCol; attribute vec3 aT; varying vec3 vC; varying float vOn; varying float vY; uniform float uT; uniform float uB;'
      + ' void main(){ vC = aCol; vOn = smoothstep(aT.x, aT.x + 0.5, uT); vY = position.y; vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); float sw = aT.z * (0.02 + 0.07 * uB) * sin(uT * 1.7 + aT.y); wp.x += sw; wp.z += sw * 0.6; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'varying vec3 vC; varying float vOn; varying float vY; void main(){ vec3 paper = vC * (0.5 + 0.14 * vY * 6.0); vec3 lit = mix(vC, vec3(1.0), 0.28) * (1.35 + 0.5 * (0.11 - abs(vY)) * 4.0); gl_FragColor = vec4(mix(paper, lit, vOn), 1.0); }' });
    m.userData.count = n; W.add(m); }
  // lantern halos: lit lanterns and bulbs glow (Points, additive)
  { const lit = LAN.filter((q) => q.sx > 0.6 && q.hang >= 0.5); const n = lit.length; const pos = new Float32Array(n * 3), cc = new Float32Array(n * 3), on = new Float32Array(n), sz = new Float32Array(n); lit.forEach((q, i) => { pos.set([q.x, q.y, q.z], i * 3); const c = col(q.col); cc.set([c.r, c.g, c.b], i * 3); on[i] = q.on; sz[i] = q.trio ? 1.2 : 0.8; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(cc, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aOn', new THREE.BufferAttribute(on, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { uT: UT, uH: UH, map: { value: TEX.glowTex() } },
      vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aOn; varying vec3 vC; varying float vOn; uniform float uT; uniform float uH; void main(){ vC = aCol; vOn = smoothstep(aOn, aOn + 0.5, uT); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;'
        + ' gl_PointSize = clamp(aSize * uH * 0.5 * projectionMatrix[1][1] / max(-mv.z, 0.1), 2.0, 120.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vOn; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb * t.a * vOn * 0.9, 1.0); }' });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 3; p.name = 'twinkle64v2_lanternHalos'; W.add(p); }

  // ===================================================================== Moon Pond park: plinth, lawn, pond, rail, arched bridge, cot, moonflowers, blossom trees
  { const { x0, x1, z0, z1 } = PARK; bx(x1 - x0, 3.2, z1 - z0, (x0 + x1) / 2, -1.80, (z0 + z1) / 2, '#D8D0E8'); // plinth to the slope; clip fix r2: its top is 0.13 m under the lawn plane so a sleeping bunny or a squatting Teo never intersects the box
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), nightMat({ color: '#5E9E84' }, 0.34)); pl.rotation.x = -PI / 2; pl.position.set((x0 + x1) / 2, 0.005, (z0 + z1) / 2); pl.receiveShadow = true; pl.name = 'twinkle64v2_parkLawn'; W.add(pl);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#1F4F6E', roughness: 0.5, metalness: 0, emissive: '#16507E', emissiveIntensity: 0.55 })); pond.rotation.x = -PI / 2; pond.scale.set(POND.rx, POND.rz, 1); pond.position.set(POND.x, 0.01, POND.z); pond.name = 'twinkle64v2_pond'; W.add(pond);
    // star glints and the moon path on the water (decals, additive)
    const gl = []; for (let i = 0; i < 16; i++) { const a = R() * PI * 2, r = sqrt(R()) * 0.9; gl.push([POND.x + cos(a) * r * POND.rx, POND.z + sin(a) * r * POND.rz]); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gl.flatMap(([x, z]) => [x, 0.03, z]), 3)); const gm = new THREE.PointsMaterial({ size: 9, sizeAttenuation: false, color: '#DDE8FF', transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, map: TEX.glowTex(), toneMapped: false });
    const gp = new THREE.Points(gg, gm); gp.name = 'twinkle64v2_pondGlints'; gp.frustumCulled = false; W.add(gp);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), new THREE.MeshBasicMaterial({ color: '#E8F0FF', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, map: TEX.glowTex() })); mp.rotation.x = -PI / 2; mp.position.set(POND.x - 0.1, 0.032, POND.z - 0.1); mp.name = 'twinkle64v2_moonPath'; W.add(mp); W.userData.moonPath = mp;
    // shore rail at z -4.45 (0.30 m) and the arched footbridge at z -5.6 (deck 0.45, rails 0.35, lantern at each end)
    for (let x = -4.9; x <= -4.0; x += 0.38) FOL.add(new THREE.CylinderGeometry(1, 1, 1, 6), '#FFF6EC', mat4(x, 0.15, -4.45, 0, 0, 0, 0.025, 0.3, 0.025)); // clip fix r2: the shore rail is cut to a short stub at the west end (the walk gap x -4.0..-1.0 is clear)
    for (let i = 0; i < 10; i++) { const u = i / 9, x = lerp(-4.9, -1.1, u); const y = 0.2 + 0.25 * sin(PI * u); bx(0.42, 0.07, 1.1, x, y, -5.6, '#E8C8A0'); for (const sz of [-1, 1]) { bx(0.4, 0.04, 0.04, x, y + 0.33, -5.6 + sz * 0.5, '#FFF6EC'); if (i % 3 === 0) cy(0.02, 0.33, x, y + 0.17, -5.6 + sz * 0.5, '#FFF6EC', 5); } }
    for (const x of [-4.9, -1.1]) { cy(0.04, 0.5, x, 0.45, -5.6 - 0.5, '#8E6AB0', 6); LAN.push({ x, y: 0.82, z: -6.1, sx: 1.0, sy: 1.1, col: '#FFE38A', on: 0, ph: x, hang: 0.2 }); }
    ob('pond', POND.x - POND.rx, POND.z - POND.rz, POND.x + POND.rx, POND.z + POND.rz, 0.2); }
  // bunny cot BC (-2.4, 0, -3.42): woven basket dia 0.46, cushion, knitted blanket on the north half
  { const x = -2.4, z = -3.42; H.add(new THREE.CylinderGeometry(0.225, 0.225, 0.03, 24), '#D8BC84', mat4(x, 0.015, z)); /* r5: no rim, a flat woven mat under the cushion */ // r4: two low rings only (rim top 0.05) // clip fix r3: rim lowered to 0.06 m so the bunny hops over it cy(0.2, 0.02, x, 0.01, z, '#B89A64', 20); H.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), '#FFF4E0', mat4(x, 0.06, z));
    /* r7: the pink half-blanket (the mesh the bunny's belly sat in) is deleted */ ob('cot', x - 0.3, z - 0.3, x + 0.3, z + 0.3, 0.12); }
  // moonflowers MF: 11 cup flowers in an arc at z -4.25, x -4.2..-1.6 (open for now; the closing timeline is phase 2) plus 6 by the cot
  { const cols2 = ['#FF9EC0', '#FFE38A', '#C8B0F0', '#FFFFFF', '#FF9A8A', '#9ED0F0']; const fl = (x, z, hgt, c) => { FOL.add(new THREE.CylinderGeometry(1, 1, 1, 5), '#7CCB98', mat4(x, hgt / 2, z, 0, 0, 0, 0.012, hgt, 0.012)); CUPS.push({ x, y: hgt + 0.06, z, c }); sp(0.04, x, hgt + 0.02, z, '#FFF4C8'); };
    for (let i = 0; i < 11; i++) fl(lerp(-4.2, -1.6, i / 10), -4.85 + 0.08 * sin(i * 1.3), 0.28 + 0.17 * ((i * 7) % 5) / 4, cols2[i % 6]); for (let i = 0; i < 6; i++) fl(-3.3 + i * 0.4, -5.1 + 0.1 * (i % 2), 0.3 + 0.1 * (i % 3), cols2[(i + 2) % 6]); /* clip fix r2: the cot ring moved behind the arc */ }
  { CUPS.sort((a, b) => a.x - b.x); const cg = new THREE.ConeGeometry(0.1, 0.16, 8, 1, true); const cm = new THREE.InstancedMesh(cg, MAT.inst, CUPS.length); cm.frustumCulled = false; cm.name = 'twinkle64v2_moonflowerCups'; CUPS.forEach((q, i) => cm.setColorAt(i, col(q.c))); cm.instanceColor.needsUpdate = true; W.add(cm); W.userData.cups = cm; }
  // blossom trees CB1 (-5.8, -6.9) pink 3.5 m and LB1 (-0.4, -7.2) lilac 3.2 m: pastel and lit; trunk + crown lobes (merged)
  { for (const [x, z, hh, base, tip, sd] of [[-5.8, -6.9, 3.5, '#F6A8C6', '#FFD0E2', 1], [-0.4, -7.2, 3.2, '#C8B0F0', '#E4D8FA', 2]]) { H.add(new THREE.CylinderGeometry(0.1, 0.18, hh * 0.55, 7), '#C8A4B8', mat4(x, hh * 0.275, z));
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, r = i ? 0.9 : 0; const lp = lump(0.85 + R() * 0.3, 1, [1, 0.8, 1], sd * 100 + i, (c, nx, ny) => c.set(base).lerp(col(tip), clamp(0.4 + 0.6 * ny)), 0.12); FOL.raw(lp.toNonIndexed().applyMatrix4(mat4(x + cos(a) * r, hh * 0.62 + (i ? 0.3 * sin(i * 2) : 0.5), z + sin(a) * r))); } ob(`tree${sd}`, x - 0.3, z - 0.3, x + 0.3, z + 0.3, hh); } }

  // the merged vertex-coloured meshes: houses/decor (H) and foliage (FOL)
  { const mh = H.mesh(MAT.vc, 'twinkle64v2_houses'); mh.castShadow = false; mh.receiveShadow = true; W.add(mh); const mf = FOL.mesh(MAT.fol, 'twinkle64v2_foliage'); W.add(mf); }
  { const hv = WIN.filter((q) => q.hill).sort((a, b) => a.x - b.x); const offs = DATA?.windows?.valley?.off; if (offs?.length) hv.forEach((q, i) => { if (q.on < 1e8) q.off = offs[i % offs.length] ?? 1e9; }); }
  const winMesh = buildWindows();

  // ===================================================================== song time
  // real point lights (3 in all): the two lit hero lamps nearest the camera, and Granny's pole lantern (position from a getPos callback the cast builder supplies)
  const PLs = [0, 1].map(() => { const l = new THREE.PointLight('#FFF6E4', 0, 7, 2); l.name = 'twinkle64v2_lampLight'; W.add(l); return l; }); const POLE = new THREE.PointLight('#FFF6E4', 0, 5.5, 2); POLE.name = 'twinkle64v2_poleLight'; W.add(POLE);
  let poleFn = null, camW = null, lastT = 0; const poleK = { v: 1 }; const tmpV = new THREE.Vector3();
  const lampOn = (i, t) => smooth((t - HL[i][2]) / 0.6);
  const placeLights = () => { const c = camW ? W.worldToLocal(tmpV.copy(camW)) : new THREE.Vector3(); const ds = HL.map((q, i) => [Math.hypot(q[0] - c.x, q[1] - c.z), i]).filter(([, i]) => lampOn(i, lastT) > 0.01).sort((a, b) => a[0] - b[0]);
    PLs.forEach((l, k) => { const e = ds[k]; if (!e) { l.intensity = 0; return; } const q = HL[e[1]]; l.position.set(q[0], 2.0, q[1]); l.intensity = 5.0 * lampOn(e[1], lastT); });
    const p = poleFn ? poleFn() : null; if (p) { POLE.position.copy(W.worldToLocal(p.clone ? p.clone() : new THREE.Vector3(...p))); POLE.intensity = 4.0 * poleK.v; } else POLE.intensity = 0; };
  // wish-lights (pink, yellow, blue): rise from the trio lanterns at 207.0, circle over the nest 209.6, fly over the valley to the star by 211.82 (additive sprites)
  const motes = ['#FFB3CF', '#FFE38A', '#A9DDFF'].map((c, i) => { const sp2 = glowSprite(W, 0, 0, 0, 0.9, c, 0, TEX.glowTex()); sp2.name = 'twinkle64v2_wish' + i; return sp2; });
  const STARP = skyDir(10, 24, 90); const NCp = new THREE.Vector3(8, 2.4, -0.45); const mv = new THREE.Vector3();
  const wishAt = (i, t) => { const t0 = 207.0 + i * 0.35, tc = 209.6 + i * 0.1, ta = 211.82 + i * 0.12; const from = new THREE.Vector3(3.0 + 0.6 * i, 1.6 + 0.25 * (i % 2), -2.25);
    if (t < tc) { const u = smooth((t - t0) / (tc - t0)); const a = u * PI * 1.6 + i * 2.1; const r = 1.1 * u; return mv.copy(from).lerp(NCp, u).add(new THREE.Vector3(cos(a) * r, 0.5 * u * sin(a * 0.5), sin(a) * r)); }
    const u = smooth((t - tc) / (ta - tc)); const c0 = NCp.clone().add(new THREE.Vector3(cos(PI * 1.6 + i * 2.1) * 1.1, 0, sin(PI * 1.6 + i * 2.1) * 1.1)); return mv.copy(c0).lerp(STARP.clone().multiplyScalar(0.9), u); };
  let wires = 0; W.traverse((o) => { if (o.isMesh || o.isPoints) wires++; });
  const update = (t) => { UT.value = t; UB.value = 0.35 + 0.65 * (smooth((t - 120.96) / 1.0) * (1 - smooth((t - 127) / 1.5))); sails.rotation.z = -t * 0.22;
    lastT = t; { const cm = W.userData.cups; if (cm) { const o = new THREE.Object3D(); CUPS.forEach((q, i) => { const k = smooth((t - (88.5 + i / (CUPS.length - 1) * 2.9)) / 1.0); const sx = 1 - 0.72 * k, sy = 1 + 0.35 * k; o.position.set(q.x, q.y - 0.02 * k, q.z); o.rotation.set(0, 0, PI); o.scale.set(sx, sy, sx); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); }); cm.instanceMatrix.needsUpdate = true; } }
    motes.forEach((m, i) => { const on = t > 206.9 && t < 214; m.visible = on; if (on) { m.position.copy(wishAt(i, t)); m.material.opacity = 0.95 * smooth((t - 207.0) / 0.6) * (1 - smooth((t - 212.0) / 1.6)); m.scale.setScalar(0.9 + 0.5 * smooth((t - 209.6) / 2.2)); } }); placeLights();
    const mp = W.userData.moonPath; if (mp) mp.material.opacity = 0.55 * up(t, 67.3, 3.0) * (1 - up(t, 237.0, 8)); };
  update(0);
  return { group: W, update, setCamera: (p) => { camW = p; placeLights(); }, setPoleLantern: (fn, k) => { poleFn = fn; if (k != null) poleK.v = k; }, setPoleLevel: (k) => { poleK.v = k; }, OBSTACLES, ground, support, terrain, info: { meshes: wires, windows: WIN.length, lanterns: LAN.length, houses: nH, lamps: HL.length, valleyLamps: halos.length - HL.length } };
}
