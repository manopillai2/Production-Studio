// Episode 65 "O Holy Night" (Star Hill): every static and hand-held prop of PLAN.md 2.17. Code-built, no paid assets.
// The hay bale and straw ribbon builders are copied from Manger61HayBed.js (ep61 crib; never edited) with paler straw; the gift designs follow Kings1Set.js (ep55; never edited).
// Every prop is a Group whose userData.grips holds LOCAL grip points (metres, +z = the prop's front). Origin = where it rests (centre of the base) unless noted.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rad, rnd, tm, mesh, vmesh, vball, vcyl, vtorus, vrod, group, vbx, bx, paint, lump, tubeGeo, strands, STRAW_M, VCM, VCM2, glowSprite } from './Holy65Tex.js';

const { PI, sin, cos, min, max, abs, sqrt, floor, exp, hypot, atan2 } = Math;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const C = (h) => new THREE.Color(h);

// ------------------------------------------------------------------ copied from Manger61HayBed.js: value noise, flat straw ribbons, one rounded bale
const hash = (i, j, k, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s + 7, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z, s = 0) {
  const i = floor(x), j = floor(y), k = floor(z); const fx = x - i, fy = y - j, fz = z - k; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t; const h = (a, b, c) => hash(i + a, j + b, k + c, s);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (x, y, z, s = 0, o = 3) => { let a = 0, f = 1, amp = 0.5, n = 0; for (let i = 0; i < o; i++) { a += amp * noise3(x * f, y * f, z * f, s + i * 13); n += amp; f *= 2.03; amp *= 0.5; } return a / n; };
// item: { p: [x,y,z], t: tangent, n: normal (unit, perpendicular), len, w, c: THREE.Color, curl (rad over the length), arch (m) }
// v2e-hay (still 1: straight ribbons stood off curved surfaces like spikes): every ribbon point is snapped back onto the surface (proj), so the straw hugs it
function ribbonPath(it, proj) {
  const SEG = 6; const Nn = new THREE.Vector3().fromArray(it.n).normalize(); const dir = new THREE.Vector3().fromArray(it.t); dir.addScaledVector(Nn, -dir.dot(Nn)).normalize(); const q = new THREE.Quaternion();
  const step = it.len / SEG; let P = new THREE.Vector3().fromArray(it.p).addScaledVector(dir, -it.len / 2); const pts = [], ns = [], ds = [];
  for (let i = 0; i <= SEG; i++) { if (proj) { const s = proj(P); P = s.p; Nn.copy(s.n); dir.addScaledVector(Nn, -dir.dot(Nn)).normalize(); }
    const u = i / SEG; const lift = (it.lift ?? 0.0015) + (it.arch || 0) * sin(PI * u); pts.push(P.clone().addScaledVector(Nn, lift)); ns.push(Nn.clone()); ds.push(dir.clone());
    q.setFromAxisAngle(Nn, (it.curl || 0) / SEG); dir.applyQuaternion(q); P = P.clone().addScaledVector(dir, step); }
  it.pts = pts; it.ns = ns; it.ds = ds; return it;
}
function ribbonGeo(items) {
  const SEG = 6, N = items.length * 36; const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), colr = new Float32Array(N * 3), uv = new Float32Array(N * 2); let k = 0; const B = new THREE.Vector3();
  for (const it of items) {
    if (!it.pts) ribbonPath(it, null); const { pts, ns, ds } = it; const bs = pts.map((p, i) => { const u = i / SEG; return B.crossVectors(ns[i], ds[i]).normalize().clone().multiplyScalar(it.w * (1 - 0.55 * abs(u - 0.5) * 2) / 2); });
    const c0 = it.c, c1 = it.c.clone().lerp(C('#EEE8CE'), 0.35);
    for (let i = 0; i < SEG; i++) { const a0 = pts[i].clone().sub(bs[i]), a1 = pts[i].clone().add(bs[i]), b0 = pts[i + 1].clone().sub(bs[i + 1]), b1 = pts[i + 1].clone().add(bs[i + 1]);
      const cc = c0.clone().lerp(c1, i / SEG);
      for (const [v, j] of [[a0, i], [b0, i + 1], [a1, i], [a1, i], [b0, i + 1], [b1, i + 1]]) { const Nn = ns[j]; pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z; nor[k * 3] = Nn.x; nor[k * 3 + 1] = Nn.y; nor[k * 3 + 2] = Nn.z; colr[k * 3] = cc.r; colr[k * 3 + 1] = cc.g; colr[k * 3 + 2] = cc.b; k++; } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const strawCol = (R, light = 0) => { const t = R(); const c = C('#BDB086').lerp(C('#E0D7B6'), clamp(t * 0.9 + light)); if (R() < 0.18) c.lerp(C('#968A66'), 0.45); if (R() < 0.12) c.lerp(C('#F2EEDC'), 0.5); return c; };

// ---------------------------------------------------------------- one bale (local: length along x, height y, width z), rounded, bulging, flakes, twine grooves
function bale({ L, H, W, seed, flake = 0.075 }) {
  const r = 0.034, hx = L / 2 - r, hy = H / 2 - r, hz = W / 2 - r; const tw = [-W * 0.27, W * 0.27]; const R = rnd(seed);
  const fl = []; { let x = -L / 2 + flake * (0.4 + R() * 0.6); while (x < L / 2 - 0.03) { fl.push(x); x += flake * (0.75 + R() * 0.5); } } // flake boundaries along the length
  const flakeD = (x) => { let d = 9; for (const f of fl) d = min(d, abs(x - f)); return d; };
  const round = (p) => { const c = new THREE.Vector3(clamp(p.x, -hx, hx), clamp(p.y, -hy, hy), clamp(p.z, -hz, hz)); const n = p.clone().sub(c); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); n.normalize(); return { c, n, q: c.clone().addScaledVector(n, r) }; };
  const disp = (q, n) => { let d = 0; const ax = abs(n.x), ay = abs(n.y), az = abs(n.z);
    const bul = (ax < 0.7 ? 1 - (q.x / (L / 2)) ** 2 : 1) * (ay < 0.7 ? 1 - (q.y / (H / 2)) ** 2 : 1) * (az < 0.7 ? 1 - (q.z / (W / 2)) ** 2 : 1); d += 0.011 * clamp(bul);
    if (az < 0.75) for (const t of tw) d -= 0.0065 * exp(-(((q.z - t) / 0.011) ** 2)); // twine sinks in on the top, the ends and the bottom
    if (ax < 0.7) d -= 0.0055 * exp(-((flakeD(q.x) / 0.0055) ** 2)) * (az > 0.7 ? 1 : 0.6); // flake gaps on the long sides (and across the top)
    d += 0.0045 * (fbm(q.x * 18, q.y * 18, q.z * 18, seed) - 0.5) + 0.0018 * (noise3(q.x * 9, q.y * 90, q.z * 90, seed + 3) - 0.5);
    return d; };
  const colour = (c, q, n) => { const ax = abs(n.x), az = abs(n.z);
    // straw direction: across the width on top / bottom, up the cut faces of the long sides (cut ends), across the bale on the ends
    const streak = az > 0.7 ? noise3(q.x * 160, q.y * 14, q.z * 10, seed + 5) : ax > 0.7 ? noise3(q.x * 10, q.y * 120, q.z * 22, seed + 6) : noise3(q.x * 150, q.y * 20, q.z * 12, seed + 7);
    const blot = fbm(q.x * 4, q.y * 4, q.z * 4, seed + 9);
    c.copy(C('#B9AC84')).lerp(C('#DDD3B0'), clamp(0.15 + 0.55 * streak + 0.5 * (blot - 0.45)));
    if (ax < 0.7) { const g = exp(-((flakeD(q.x) / 0.007) ** 2)); c.lerp(C('#857A58'), 0.55 * g * (az > 0.7 ? 1 : 0.5)); }
    if (az < 0.75) for (const t of tw) c.lerp(C('#8E8466'), 0.4 * exp(-(((q.z - t) / 0.012) ** 2)));
    c.multiplyScalar(0.8 + 0.2 * sstep(-H / 2, -H / 2 + 0.12, q.y)); // contact shade at the bottom
    return c; };
  const SEGL = (a) => Math.max(4, Math.round(a / 0.016)); const box = new THREE.BoxGeometry(L, H, W, SEGL(L), SEGL(H), SEGL(W));
  const P = box.attributes.position, UV = box.attributes.uv; const cl = new Float32Array(P.count * 3); const cc = new THREE.Color(); const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const { q, n } = round(v); q.addScaledVector(n, disp(q, n)); P.setXYZ(i, q.x, q.y, q.z); colour(cc, q, n); cl.set([cc.r, cc.g, cc.b], i * 3);
    const ax = abs(n.x), ay = abs(n.y); UV.setXY(i, ax > 0.6 ? q.z / 0.3 : q.x / 0.3, ay > 0.6 ? q.z / 0.3 : q.y / 0.3); }
  box.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  // smooth normals across the face seams (BoxGeometry faces do not share vertices): weld by position, then copy back
  const key = (i) => `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; box.computeVertexNormals(); const Nn = box.attributes.normal; const acc = new Map();
  for (let i = 0; i < P.count; i++) { const k = key(i); const a = acc.get(k) || [0, 0, 0]; a[0] += Nn.getX(i); a[1] += Nn.getY(i); a[2] += Nn.getZ(i); acc.set(k, a); }
  for (let i = 0; i < P.count; i++) { const a = acc.get(key(i)); const l = hypot(a[0], a[1], a[2]) || 1; Nn.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  // twine loops: along the length round top, ends and bottom, at z = tw, sitting in their groove
  const twines = tw.map((tz, ti) => { const pts = []; const per = 2 * (L + H); const n = 160;
    for (let i = 0; i <= n; i++) { const s = (i / n) * per; let x, y; if (s < L) { x = -L / 2 + s; y = H / 2; } else if (s < L + H) { x = L / 2; y = H / 2 - (s - L); } else if (s < 2 * L + H) { x = L / 2 - (s - L - H); y = -H / 2; } else { x = -L / 2; y = -H / 2 + (s - 2 * L - H); }
      const { q, n: nn } = round(new THREE.Vector3(x, y, tz)); q.addScaledVector(nn, disp(q, nn) + 0.0022); pts.push(q); }
    pts[pts.length - 1] = pts[0].clone(); const jt = C('#8d6d45'), jl = C('#b0915f');
    return tubeGeo(pts, () => 0.0028, (c, u, a) => c.copy(jt).lerp(jl, 0.5 + 0.5 * sin(u * 900 + a * 2 + ti)), 5); });
  // surface straws (ribbons): sample the faces by area
  const faces = [[L * H, 'z', 1], [L * H, 'z', -1], [L * W, 'y', 1], [W * H, 'x', 1], [W * H, 'x', -1]]; const tot = faces.reduce((a, f) => a + f[0], 0); const items = [];
  const nRib = Math.round(tot * 1900); const proj = (v) => { const { q, n } = round(v); q.addScaledVector(n, disp(q, n)); return { p: q, n }; };
  for (let i = 0; i < nRib; i++) { let pick = R() * tot, f = faces[0]; for (const ff of faces) { if (pick < ff[0]) { f = ff; break; } pick -= ff[0]; }
    const p = new THREE.Vector3((R() - 0.5) * L * 0.96, (R() - 0.5) * H * 0.94, (R() - 0.5) * W * 0.94); p[f[1]] = f[2] * ({ x: L, y: H, z: W })[f[1]] / 2;
    const { q, n } = round(p); q.addScaledVector(n, disp(q, n)); let t;
    if (f[1] === 'z') t = new THREE.Vector3((R() - 0.5) * 0.9, 1, 0); else if (f[1] === 'y') t = new THREE.Vector3((R() - 0.5) * 0.8, 0, 1); else t = new THREE.Vector3(0, (R() - 0.5) * 0.6, 1);
    if (f[1] === 'z' && R() < 0.35) t.set(1, (R() - 0.5) * 0.5, 0);
    items.push({ p: q.toArray(), t: t.toArray(), n: n.toArray(), len: 0.035 + R() * (f[1] === 'z' ? 0.05 : 0.08), w: 0.0026 + R() * 0.0022, c: strawCol(R, 0.05), curl: (R() - 0.5) * 0.5, arch: R() < 0.25 ? R() * 0.0018 : 0, lift: 0.0012 }); ribbonPath(items[items.length - 1], proj); }
  return { box, twines, items };
}

// ------------------------------------------------------------------ materials
let MAT = null;
function mats() {
  if (MAT) return MAT;
  const weave = TEX.weaveTex(91), rug = TEX.rugTex(95), canvasT = TEX.weaveTex(93), wood = TEX.woodTex(41, [170, 160, 146]);
  MAT = {
    bale: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), straw: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
    cloth: new THREE.MeshStandardMaterial({ vertexColors: true, map: weave, roughness: 0.95, side: THREE.DoubleSide }), canvas: new THREE.MeshStandardMaterial({ vertexColors: true, map: canvasT, roughness: 0.95, side: THREE.DoubleSide }),
    rug: tm(rug, { roughness: 0.95, side: THREE.DoubleSide }), wood: tm(wood, { vertexColors: true }),
    gold: new THREE.MeshStandardMaterial({ color: '#dcc06a', roughness: 0.26, metalness: 0.85, emissive: '#3a3214' }),
    silver: new THREE.MeshStandardMaterial({ color: '#cfdde0', roughness: 0.24, metalness: 0.8, emissive: '#1c2a2e', side: THREE.DoubleSide }),
    teal: new THREE.MeshStandardMaterial({ color: '#4aa6a4', roughness: 0.2, metalness: 0.45, emissive: '#0c2222' }),
    glaze: new THREE.MeshStandardMaterial({ color: '#7a52a6', roughness: 0.14, metalness: 0.2, emissive: '#160b24', side: THREE.DoubleSide }),
  };
  return MAT;
}
const prop = (parent, name, x = 0, y = 0, z = 0, ry = 0) => { const g = group(parent, x, y, z, ry); g.name = `holy65_${name}`; g.userData.grips = {}; return g; };
const smesh = (parent, geo, mat, x = 0, y = 0, z = 0) => mesh(geo, mat, x, y, z, parent);
const lathe = (parent, pts, mat, x = 0, y = 0, z = 0, seg = 32) => smesh(parent, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), mat, x, y, z);
const blob = (parent, r, sc, c0, c1, seed, x, y, z, amp = 0.06, detail = 3, mat = VCM) => smesh(parent, lump(r, detail, sc, seed, (c, nx, ny) => c.set(c0).lerp(col(c1), clamp(0.5 + 0.5 * ny)), amp), mat, x, y, z);

// ------------------------------------------------------------------ hay: a standalone bale (top at y = H) with its twines and surface straws
export function buildBale(parent, { L, H, W, seed, x = 0, y = 0, z = 0, ry = 0 }) {
  const M = mats(); const g = group(parent, x, y, z, ry); const b = bale({ L, H, W, seed });
  b.box.translate(0, H / 2, 0); smesh(g, b.box, M.bale);
  for (const t of b.twines) { t.translate(0, H / 2, 0); smesh(g, t, M.bale); }
  for (const it of b.items) it.pts.forEach((p) => { p.y += H / 2; });
  smesh(g, ribbonGeo(b.items), M.straw).castShadow = false;
  return g;
}

// ------------------------------------------------------------------ KB: the hay-bale crib (PLAN 2.9: 1.3 x 0.85, base 0.50, rim 0.70, hollow 0.58, long axis along x)
export const CRIB = { x: 3.3, z: -4.9, L: 1.3, W: 0.85, base: 0.50, rim: 0.70, hollow: 0.58, nest: { x: 3.22, z: -4.9, ax: 0.40, bz: 0.19 } };
/** straw surface height (world) of the crib nest */
export function cribSurface(x, z) {
  const N = CRIB.nest; const r = (((x - N.x) / N.ax) ** 4 + ((z - N.z) / N.bz) ** 4) ** 0.25;
  let y = r <= 0.85 ? CRIB.hollow : CRIB.hollow + (CRIB.rim - CRIB.hollow) * sstep(0.85, 1.25, r);
  const d = min(x - (CRIB.x - CRIB.L / 2), CRIB.x + CRIB.L / 2 - x, z - (CRIB.z - CRIB.W / 2), CRIB.z + CRIB.W / 2 - z);
  if (d < 0.07) y = 0.49 + (y - 0.49) * sin(PI / 2 * sstep(-0.02, 0.07, d));
  return y;
}
export function buildCrib(parent) {
  const M = mats(); const g = prop(parent, 'crib', CRIB.x, 0, CRIB.z); const R = rnd(652); const lx = (x) => x - CRIB.x, lz = (z) => z - CRIB.z;
  // two bales as the base (two courses along x, 0.25 each)
  for (const [dz, sd] of [[-0.205, 701], [0.205, 702]]) buildBale(g, { L: 1.26, H: 0.25, W: 0.40, seed: sd, z: dz });
  for (const [dx, sd] of [[-0.42, 703], [0, 704], [0.42, 705]]) buildBale(g, { L: 0.80, H: 0.25, W: 0.415, seed: sd, x: dx, y: 0.25, ry: PI / 2 });
  // the straw nest: a height field over the top
  const X0 = CRIB.x - CRIB.L / 2, X1 = CRIB.x + CRIB.L / 2, Z0 = CRIB.z - CRIB.W / 2, Z1 = CRIB.z + CRIB.W / 2; const nx = 76, nz = 52; const pos = [], cl = [], idx = []; const cc = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + (X1 - X0) * i / nx, z = Z0 + (Z1 - Z0) * j / nz; const n = fbm(x * 11, 0, z * 11, 41) - 0.5; pos.push(lx(x), cribSurface(x, z) + 0.008 * n, lz(z));
    cc.copy(C('#B4A67C')).lerp(C('#E2D9B8'), clamp(0.45 + 1.1 * n + 0.3 * noise3(x * 90, 2, z * 30, 47))); cl.push(cc.r, cc.g, cc.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.setIndex(idx); geo.computeVertexNormals(); smesh(g, geo, M.bale);
  // loose straws lying on the rim (never standing sticks)
  const items = [];
  for (let i = 0; i < 1500; i++) { const x = X0 + R() * CRIB.L, z = Z0 + R() * CRIB.W; const y = cribSurface(x, z); if (y < CRIB.hollow + 0.04) continue; const e = 0.01;
    const n = V(-(cribSurface(x + e, z) - cribSurface(x - e, z)) / (2 * e), 1, -(cribSurface(x, z + e) - cribSurface(x, z - e)) / (2 * e)).normalize(); const a = R() * PI * 2;
    items.push({ p: [lx(x), y + 0.004, lz(z)], t: [cos(a), 0, sin(a)], n: n.toArray(), len: 0.05 + R() * 0.09, w: 0.003 + R() * 0.0025, c: strawCol(R, 0.1), curl: (R() - 0.5) * 0.8, arch: R() * 0.002, lift: 0.002 }); }
  smesh(g, ribbonGeo(items), M.straw).castShadow = false;
  // cream lining in the hollow, then the woven cloth with a red / indigo border over the south side
  const sheet = (x0, x1, atV, NU, NV, colour, lift) => { const p = [], c = [], u = [], id = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const s = i / NU, v = j / NV; const x = x0 + (x1 - x0) * s; const [y, z] = atV(x, v); p.push(lx(x), y + lift + 0.003 * sin(s * 34) * sin(v * 9), lz(z)); u.push(s * (x1 - x0) / 0.25, v * 1.6); const k = colour(s, v); c.push(k.r, k.g, k.b); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, cc2 = a + NU + 1, d = cc2 + 1; id.push(a, cc2, b, b, cc2, d); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); bg.setIndex(id); bg.computeVertexNormals(); return smesh(g, bg, M.cloth); };
  const N = CRIB.nest;
  sheet(N.x - 0.34, N.x + 0.34, (x, v) => { const z = N.z - 0.165 + 0.33 * v; return [cribSurface(x, z), z]; }, 44, 24, () => C('#F4EEE0'), 0.010);
  const zS = CRIB.z + CRIB.W / 2 + 0.014;
  sheet(N.x - 0.30, N.x + 0.34, (x, v) => { if (v < 0.62) { const z = N.z + 0.17 + (zS - N.z - 0.17) * (v / 0.62); return [cribSurface(x, min(z, zS - 0.03)) + 0.006, z]; } const d = (v - 0.62) / 0.38; return [cribSurface(x, zS - 0.03) + 0.006 - 0.21 * d, zS + 0.012 * d]; }, 48, 36,
    (s, v) => { const e = min(s, 1 - s) * 0.64; if (v > 0.9 || e < 0.035) return C('#C0485A'); if (v > 0.83 || e < 0.06) return C('#46529C'); return C(Math.floor(v * 26) % 6 === 0 ? '#E6D8BC' : '#F1EADA'); }, 0.012);
  // jute twine round the two courses
  for (const dx of [-0.52, 0.52]) for (const s of [-1, 1]) vrod([dx, 0.02, s * 0.412], [dx, 0.47, s * 0.412], 0.006, '#9A8260', g, 5);
  g.userData.grips = {}; g.userData.surfaceAt = cribSurface; g.userData.crib = CRIB;
  g.userData.slots = { babyOrigin: [lx(3.25), 0.62, lz(-4.9)], babyHead: [lx(2.95), 0.68, lz(-4.9)], strawStar: [lx(2.9), 0.70, lz(-5.15)], flower: [lx(2.95), 0.69, lz(-4.66)] };
  return g;
}

// ------------------------------------------------------------------ interior seats and benches (userData.setTop(h) fits a measured knee height)
const fitTop = (g, built) => { g.userData.top = built; g.userData.setTop = (h) => { g.scale.y = h / built; g.userData.top = h; }; return g; };
export function buildStepBale(parent) { // SB 0.40 x 0.14 x 0.50: a straw mat on a plank
  const M = mats(); const g = prop(parent, 'stepBale', 2.3, 0, -4.75);
  vbx(0.40, 0.05, 0.50, '#B8AC96', 0, 0.10, 0, g, { mat: M.wood }); for (const s of [-1, 1]) vbx(0.36, 0.08, 0.07, '#A89C86', 0, 0.04, s * 0.17, g, { mat: M.wood });
  for (let i = 0; i < 11; i++) { const c = i % 2 ? '#C9BC92' : '#DDD3AE'; const m = vcyl(0.0085, 0.0085, 0.46, c, -0.17 + i * 0.034, 0.1325, 0, g, 6); m.rotation.x = PI / 2; }
  for (const s of [-1, 1]) vbx(0.38, 0.006, 0.02, '#C0606A', 0, 0.1405, s * 0.19, g);
  return fitTop(g, 0.14);
}
export function buildGiftBench(parent) { // GB hay bale 0.35 (x) x 1.2 (z) x 0.28
  const g = prop(parent, 'giftBench', 4.25, 0, -4.75); buildBale(g, { L: 1.2, H: 0.28, W: 0.35, seed: 711, ry: PI / 2 });
  g.userData.slots = { balthazar: [0, 0.285, -0.40], caspar: [0, 0.285, 0.05], melchior: [0, 0.285, 0.50] };
  return fitTop(g, 0.28);
}
export function buildMarySeat(parent, top = 0.43) { // MS 0.8 x 0.40 with a sheepskin; Mary faces +z
  const g = prop(parent, 'marySeat', 3.3, 0, -6.05); buildBale(g, { L: 0.8, H: top - 0.035, W: 0.40, seed: 712 });
  blob(g, 0.2, [1.55, 0.16, 0.92], '#D8D2C4', '#F6F3EA', 41, 0, top - 0.03, 0.01, 0.22, 4);
  return fitTop(g, top);
}
export function buildCowBed(parent) { // CB straw bed 2.0 x 1.1, top about 0.07
  const M = mats(); const g = prop(parent, 'cowBed', 5.95, 0, -6.55); const R = rnd(713);
  blob(g, 0.5, [1.9, 0.11, 1.02], '#B4A880', '#DCD2AE', 42, 0, 0.012, 0, 0.14);
  const items = []; for (let i = 0; i < 520; i++) { const a = R() * PI * 2, d = sqrt(R()); const x = cos(a) * d * 1.0, z = sin(a) * d * 0.55, b = R() * PI * 2; items.push({ p: [x, 0.012 + 0.055 * sqrt(max(0, 1 - d * d)), z], t: [cos(b), 0, sin(b)], n: [0, 1, 0], len: 0.07 + R() * 0.13, w: 0.0035 + R() * 0.003, c: strawCol(R, 0.08), curl: (R() - 0.5), arch: R() * 0.004, lift: 0.002 }); }
  smesh(g, ribbonGeo(items), M.straw).castShadow = false; return g;
}
export function buildStaff(parent) { // Joseph's staff, leaning on the rock behind him
  const g = prop(parent, 'staff', 1.7, 0, -6.85);
  smesh(g, tubeGeo([V(0.14, 0, 0.16), V(0.10, 0.5, 0.11), V(0.055, 1.05, 0.055), V(0.01, 1.52, 0.0), V(0.0, 1.62, -0.02), V(-0.06, 1.62, -0.01)], () => 0.019, (c, u) => c.set('#8E8172').lerp(col('#B0A290'), u), 8), VCM);
  g.userData.grips = { hand: [0.055, 1.05, 0.055] }; return g;
}

// ------------------------------------------------------------------ hangings and drapes
export function buildHangings(parent) { // HG on the back wall x 1.2..5.4, z -6.95: indigo, teal, a little madder and saffron
  const g = prop(parent, 'hangings', 0, 0, -6.95);
  const panels = [[1.75, 1.0, 1.05, '#46569E', '#E2B44C'], [2.85, 1.0, 1.2, '#2F8E92', '#E8DCC0'], [3.95, 1.0, 1.2, '#4A5AA6', '#C0606A'], [4.95, 0.9, 1.0, '#2F8E92', '#E2B44C']];
  const M = mats();
  panels.forEach(([x, w, h, main, trim], k) => {
    const geo = new THREE.PlaneGeometry(w, h, 24, 30); const P = geo.attributes.position; const a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w + 0.5, v = P.getY(i) / h + 0.5; P.setZ(i, 0.012 * sin(u * 19 + k)); let c = main; if (abs(v - 0.14) < 0.035 || abs(v - 0.86) < 0.035) c = trim; else if (abs(v - 0.22) < 0.018 || abs(v - 0.78) < 0.018) c = '#EDE3CC'; else if (abs(u - 0.5) + abs(v - 0.5) * 1.4 < 0.17) c = abs(u - 0.5) + abs(v - 0.5) * 1.4 < 0.09 ? '#EDE3CC' : trim; const cc = col(c); a.set([cc.r, cc.g, cc.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.computeVertexNormals(); const m = smesh(g, geo, M.cloth, x, 0.62 + h / 2, 0.02); m.castShadow = false;
    vrod([x - w / 2 - 0.04, 0.63 + h, 0.02], [x + w / 2 + 0.04, 0.63 + h, 0.02], 0.014, '#8E8172', g, 6);
  });
  return g;
}
export function buildDrape(parent, side) { // DR: tied-back cream / rose drape on a peg at (0.3 | 6.3, 2.4, -3.05); hangs against the jamb, never across a lens line
  const M = mats(); const g = prop(parent, side < 0 ? 'drapeW' : 'drapeE', side < 0 ? 0.3 : 6.3, 2.4, -3.05);
  const NU = 20, NV = 34; const pos = [], cl = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) { const v = j / NV; const y = -2.05 * v; const tie = exp(-(((v - 0.55) / 0.12) ** 2)); const w = (0.20 + 0.14 * sin(PI * min(1, v * 1.6))) * (1 - 0.72 * tie) + 0.08 * sstep(0.6, 1, v);
    for (let i = 0; i <= NU; i++) { const u = i / NU - 0.5; pos.push(side * (0.10 * sstep(0, 0.55, v)) + u * w * 1.1, y, 0.035 * sin(u * 22) * (0.4 + w) ); uv.push(u * 2, v * 6); const c = col(v > 0.9 || abs(v - 0.55) < 0.025 ? '#C8707E' : (i % 5 === 0 ? '#E9C9CC' : '#F2ECDD')); cl.push(c.r, c.g, c.b); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); smesh(g, geo, M.cloth);
  vrod([0, 0.01, -0.08], [0, 0.01, 0.07], 0.025, '#8E8172', g, 8); return g;
}

// ------------------------------------------------------------------ camp
export function buildRug(parent) { // RG_C 2.6 x 2.0, madder / teal / cream with fringe
  const M = mats(); const g = prop(parent, 'rug', -4.0, 0, 0.9);
  const geo = new THREE.PlaneGeometry(2.6, 2.0, 1, 1); geo.rotateX(-PI / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 2.0, uv.getX(i) * 2.6);
  smesh(g, geo, M.rug, 0, 0.006, 0).castShadow = false;
  for (const [w, d, x, z, c] of [[2.6, 0.09, 0, -0.95, '#A8485A'], [2.6, 0.09, 0, 0.95, '#A8485A'], [0.09, 1.82, -1.255, 0, '#2F8E92'], [0.09, 1.82, 1.255, 0, '#2F8E92']]) vbx(w, 0.003, d, c, x, 0.0085, z, g).castShadow = false;
  for (let i = 0; i < 44; i++) for (const s of [-1, 1]) vbx(0.09, 0.004, 0.014, '#EDE3CC', s * 1.345, 0.006, -0.97 + i * 0.045, g).castShadow = false;
  return g;
}
export function buildSaddleSeat(parent, top = 0.44) { // MSe: two stacked saddle bags; Mama sits on it facing heading 10
  const g = prop(parent, 'motherSeat', -4.2, 0, -0.45, rad(10));
  const h = top / 2;
  blob(g, 0.3, [1.0, h / 0.56, 0.66], '#8E5E6A', '#B4808A', 51, 0, h * 0.5, 0, 0.05);
  blob(g, 0.29, [0.98, h / 0.54, 0.64], '#2E7E82', '#57A6A2', 52, 0.01, h * 1.5, 0, 0.045);
  for (const [y, c] of [[h * 0.5, '#E2B44C'], [h * 1.5, '#EDE3CC']]) for (const x of [-0.13, 0.13]) vbx(0.035, h * 0.8, 0.012, c, x, y, 0.192, g);
  vrod([-0.29, h, 0.02], [0.29, h, 0.02], 0.012, '#9A8260', g, 6);
  return fitTop(g, top);
}
export function buildTent(parent) { // TN 2.4 x 2.0, ridge 1.7, cream / teal / rose stripes, door to heading 55, bedrolls inside
  const M = mats(); const g = prop(parent, 'tent', -6.4, 0, -1.5, rad(55)); const hw = 1.0, hl = 1.2, H = 1.7;
  const stripes = ['#F2ECDD', '#F2ECDD', '#3E98A0', '#F2ECDD', '#D9889A', '#F2ECDD'];
  const panel = (fn, NU, NV, colour) => { const pos = [], cl = [], uv = [], idx = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { pos.push(...fn(i / NU, j / NV)); uv.push(i / NU * 4, j / NV * 4); }
    const nonI = []; const ncl = [], nuv = [];
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; const k = col(colour(i, j)); for (const q of [a, c, b, b, c, d]) { nonI.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); ncl.push(k.r, k.g, k.b); nuv.push(uv[q * 2], uv[q * 2 + 1]); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(nonI, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(ncl, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(nuv, 2)); geo.computeVertexNormals(); smesh(g, geo, M.canvas); };
  const slope = (s) => (u, v) => { const z = -hl + 2 * hl * u; const sag = 0.07 * sin(PI * v) * (0.4 + sin(PI * u)); return [s * hw * v, H * (1 - v) - sag + 0.02, z]; };
  panel(slope(-1), 18, 8, (i) => stripes[i % 6]); panel(slope(1), 18, 8, (i) => stripes[i % 6]);
  panel((u, v) => [(-1 + 2 * u) * hw * v, H * (1 - v) + 0.02, -hl], 12, 8, (i) => stripes[(i + 2) % 6]); // closed back gable
  for (const s of [-1, 1]) panel((u, v) => [s * (hw * v * (1 - 0.6 * u * sin(PI * v * 0.8))), H * (1 - v) + 0.02, hl - 0.01 - 0.05 * u], 5, 8, () => '#F2ECDD'); // open door flaps, tied back
  vrod([0, H + 0.02, -hl - 0.05], [0, H + 0.02, hl + 0.05], 0.025, '#8E8172', g, 8);
  for (const z of [-hl, hl]) { vrod([0, 0, z], [0, H + 0.1, z], 0.028, '#8E8172', g, 8); vball(0.04, '#E2B44C', 0, H + 0.12, z, g); vrod([0, H, z], [0, 0.04, z + Math.sign(z) * 0.42], 0.006, '#D8CFB8', g, 4); vcyl(0.02, 0.012, 0.1, '#8E8172', 0, 0.04, z + Math.sign(z) * 0.42, g, 6); }
  for (const [x, c] of [[-0.45, '#C0606A'], [0.02, '#2F8E92'], [0.46, '#E2B44C']]) { const m = vcyl(0.14, 0.14, 0.72, c, x, 0.14, -0.55, g, 16); m.rotation.x = PI / 2; for (const z of [-0.75, -0.35]) vtorus(0.142, 0.012, '#EDE3CC', x, 0.14, z, g, PI * 2, 18); }
  return g;
}
export function buildBundlesJar(parent) { // BJ: bundles and a water jar (radius 0.14, height 0.38)
  const g = prop(parent, 'bundlesJar', -5.6, 0, 0.3);
  lathe(g, [[0.001, 0], [0.08, 0], [0.13, 0.08], [0.14, 0.18], [0.11, 0.28], [0.06, 0.32], [0.055, 0.36], [0.075, 0.38], [0.05, 0.375]].map((p) => p), new THREE.MeshStandardMaterial({ color: '#B89C8C', roughness: 0.6, side: THREE.DoubleSide }));
  vtorus(0.132, 0.008, '#3E98A0', 0, 0.2, 0, g, PI * 2, 24).rotation.x = PI / 2;
  blob(g, 0.17, [1.1, 0.75, 0.9], '#7E5A86', '#A884AC', 53, -0.34, 0.12, -0.08, 0.1); blob(g, 0.13, [1.1, 0.8, 1], '#B8884C', '#D8AE6C', 54, -0.2, 0.09, 0.24, 0.1);
  for (const [x, y, z] of [[-0.34, 0.26, -0.08], [-0.2, 0.2, 0.24]]) vball(0.035, '#EDE3CC', x, y, z, g);
  return g;
}
export function buildTobiRock(parent, top = 0.27) { // TR 0.55 x 0.45, flat top; Tobi sits facing 80
  const g = prop(parent, 'tobiRock', -0.25, 0, -1.75, rad(80));
  const geo = lump(0.3, 3, [0.8, top / 0.42, 0.95], 61, (c, nx, ny) => c.set('#B6AEA2').lerp(col('#E0DACC'), clamp(0.5 + 0.6 * ny)), 0.07); geo.translate(0, top * 0.45, 0);
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, clamp(P.getY(i), 0, top)); geo.computeVertexNormals(); smesh(g, geo, VCM);
  blob(g, 0.08, [1.4, 0.4, 1], '#6E8E62', '#96B480', 62, -0.2, 0.03, 0.12, 0.2, 2);
  return fitTop(g, top);
}

// ------------------------------------------------------------------ hand-held things
export function buildStrawStar(parent, x = -3.35, y = 0, z = 0.55) { // 0.16 m woven straw star with red thread; origin at its centre, faces +z
  const g = prop(parent, 'strawStar', x, y, z);
  const tip = (i, r) => [sin(i * PI / 5) * r, cos(i * PI / 5) * r, 0];
  for (let i = 0; i < 10; i++) for (const [dz, c] of [[-0.006, '#D9CB9A'], [0.006, '#E8DDB2']]) { const a = tip(i, i % 2 ? 0.035 : 0.082), b = tip(i + 1, (i + 1) % 2 ? 0.035 : 0.082); vrod([a[0], a[1], dz], [b[0], b[1], dz], 0.0055, c, g, 6); }
  for (let i = 0; i < 5; i++) { const t = tip(i * 2, 0.08); vrod([0, 0, 0], t, 0.004, '#D9CB9A', g, 5); const w = vtorus(0.012, 0.0035, '#C8424C', t[0] * 0.74, t[1] * 0.74, 0, g, PI * 2, 10); w.rotation.set(PI / 2, -i * 2 * PI / 5, 0, 'ZYX'); }
  vball(0.018, '#C8424C', 0, 0, 0, g, [1, 1, 0.8]);
  g.userData.grips = { left: [-0.06, -0.005, 0], right: [0.06, -0.005, 0], pinch: [0, -0.07, 0] }; return g;
}
/** the five-petal white star-flower head (shared by the patches and the held flower) */
export function starHeadGeo(r = 0.034) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }); g.rotateX(-PI / 2);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + 0.18 * hypot(P.getX(i), P.getZ(i))); g.computeVertexNormals(); paint(g, '#FBFAFF');
  const eye = new THREE.SphereGeometry(r * 0.24, 8, 6); eye.scale(1, 0.7, 1); eye.translate(0, 0.008, 0); paint(eye, '#F2DC6A');
  g.deleteAttribute('uv'); eye.deleteAttribute('uv'); const out = mergeGeometries([g.index ? g.toNonIndexed() : g, eye.toNonIndexed()]); out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2)); return out;
}
export const FLOWER_M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, emissive: '#DCE4FF', emissiveIntensity: 0.22 });
export function buildStarFlower(parent, x = -3.6, y = 0, z = 1.56) { // the flower Kai picks; origin at the foot of its 0.15 m stem; userData.setBloom(k) 0 bud .. 1 open
  const g = prop(parent, 'starFlower', x, y, z);
  smesh(g, tubeGeo([V(0, 0, 0), V(0.006, 0.05, 0), V(0.002, 0.10, 0), V(0, 0.15, 0)], () => 0.0042, (c) => c.set('#6E9C58'), 6), VCM);
  for (const s of [-1, 1]) vball(0.016, '#7FAE66', s * 0.016, 0.04, 0, g, [1.6, 0.35, 0.8], 7, 5);
  const head = smesh(g, starHeadGeo(0.042), FLOWER_M, 0, 0.152, 0); head.rotation.x = 0.35; head.name = 'holy65_starFlowerHead';
  g.userData.grips = { pinch: [0, 0.07, 0], baby: [0, 0.03, 0] };
  g.userData.setBloom = (k) => { const q = 0.35 + 0.65 * clamp(k); head.scale.set(q, 1 + 1.4 * (1 - clamp(k)), q); }; g.userData.setBloom(0);
  return g;
}
export function buildBundle(parent, x = -0.75, y = 0, z = -2.05) { // Tobi's indigo cloth bundle 0.5 x 0.32 x 0.30 with a rope handle; origin at its base
  const g = prop(parent, 'bundle', x, y, z);
  const geo = lump(0.2, 4, [1.2, 0.68, 0.76], 71, (c, nx, ny, nz) => c.set(abs(nx) < 0.09 ? '#E2B44C' : '#3C4A8C').lerp(col('#6474B8'), clamp(0.3 + 0.4 * ny)), 0.07); geo.translate(0, 0.135, 0);
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.004) P.setY(i, 0.004); geo.computeVertexNormals(); smesh(g, geo, VCM);
  blob(g, 0.05, [1, 0.8, 1], '#3C4A8C', '#5C6CB0', 72, 0, 0.275, 0, 0.2, 2);
  for (const s of [-1, 1]) blob(g, 0.045, [1.5, 0.45, 0.8], '#3C4A8C', '#6474B8', 73 + s, s * 0.06, 0.29, 0, 0.2, 2).rotation.z = s * 0.5;
  smesh(g, tubeGeo([V(-0.085, 0.255, 0), V(-0.075, 0.33, 0), V(0, 0.368, 0), V(0.075, 0.33, 0), V(0.085, 0.255, 0)], () => 0.011, (c, u, a) => c.set('#B49A72').lerp(col('#D8C49C'), 0.5 + 0.5 * sin(u * 90 + a * 2)), 8), VCM);
  g.userData.grips = { handle: [0, 0.368, 0], handleL: [-0.075, 0.33, 0], handleR: [0.075, 0.33, 0], left: [-0.23, 0.13, 0], right: [0.23, 0.13, 0], base: [0, 0, 0] };
  return g;
}
export function buildGiftGold(parent) { // Melchior's casket 0.26 x 0.19 x 0.19
  const M = mats(); const g = prop(parent, 'giftGold', 4.25, 0.285, -4.25);
  for (const x of [-0.105, 0.105]) for (const z of [-0.065, 0.065]) smesh(g, new THREE.SphereGeometry(0.018, 10, 8), M.gold, x, 0.016, z);
  smesh(g, new THREE.BoxGeometry(0.26, 0.11, 0.17), M.gold, 0, 0.085, 0);
  const dome = new THREE.CylinderGeometry(0.085, 0.085, 0.26, 24, 1, false, 0, PI); dome.rotateZ(PI / 2); dome.scale(1, 0.6, 1); smesh(g, dome, M.gold, 0, 0.14, 0);
  for (const x of [-0.09, 0, 0.09]) { const t = smesh(g, new THREE.TorusGeometry(0.087, 0.006, 8, 24, PI), M.gold, x, 0.14, 0); t.rotation.y = PI / 2; t.scale.y = 0.6; }
  ['#3f7fd8', '#c4355a', '#3fae7a', '#c4355a', '#3f7fd8'].forEach((c, i) => vball(i === 2 ? 0.018 : 0.013, c, -0.09 + i * 0.045, 0.09, 0.087, g, [1, 1.2, 0.6]));
  g.userData.grips = { left: [-0.13, 0.085, 0], right: [0.13, 0.085, 0], base: [0, 0, 0] }; return g;
}
export function buildGiftFrank(parent) { // Caspar's frankincense box, silver and teal, dia 0.22
  const M = mats(); const g = prop(parent, 'giftFrank', 4.25, 0.285, -4.70);
  lathe(g, [[0.001, 0.005], [0.07, 0], [0.076, 0.012], [0.1, 0.026], [0.108, 0.058], [0.106, 0.096], [0.101, 0.108], [0.001, 0.108]], M.silver);
  smesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.036, 32), M.teal, 0, 0.068, 0);
  lathe(g, [[0.108, 0.108], [0.106, 0.124], [0.079, 0.148], [0.033, 0.161], [0.001, 0.163]], M.silver);
  smesh(g, new THREE.SphereGeometry(0.018, 10, 8), M.silver, 0, 0.176, 0);
  g.userData.grips = { left: [-0.11, 0.065, 0], right: [0.11, 0.065, 0], base: [0, 0, 0] }; return g;
}
export function buildGiftMyrrh(parent) { // Balthazar's myrrh flask, purple glaze, 0.26 high
  const M = mats(); const g = prop(parent, 'giftMyrrh', 4.25, 0.285, -5.15);
  lathe(g, [[0.001, 0.004], [0.044, 0], [0.05, 0.012], [0.062, 0.03], [0.079, 0.078], [0.077, 0.113], [0.06, 0.152], [0.033, 0.178], [0.028, 0.204], [0.041, 0.218], [0.035, 0.222], [0.023, 0.212]], M.glaze);
  for (const [r, y] of [[0.08, 0.092], [0.038, 0.218], [0.05, 0.012]]) smesh(g, new THREE.TorusGeometry(r, 0.0055, 8, 28), M.gold, 0, y, 0).rotation.x = PI / 2;
  smesh(g, new THREE.SphereGeometry(0.027, 12, 10), M.glaze, 0, 0.244, 0); smesh(g, new THREE.SphereGeometry(0.01, 8, 6), M.gold, 0, 0.272, 0);
  g.userData.grips = { left: [-0.079, 0.095, 0], right: [0.079, 0.095, 0], base: [0, 0, 0] }; return g;
}
export function buildCamelLantern(parent, i) { // a small warm lantern a camel carries; origin at its hanging ring
  const M = mats(); const g = prop(parent, `camelLantern${i}`, 0, 0, 0); const glass = new THREE.MeshStandardMaterial({ color: '#F2ECDD', emissive: '#FFF1DC', emissiveIntensity: 1.2, roughness: 0.3 });
  smesh(g, new THREE.TorusGeometry(0.02, 0.0045, 6, 14), M.gold, 0, 0, 0);
  smesh(g, new THREE.ConeGeometry(0.06, 0.04, 10), M.gold, 0, -0.038, 0);
  smesh(g, new THREE.CylinderGeometry(0.042, 0.046, 0.085, 10), glass, 0, -0.1, 0).castShadow = false;
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; smesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.09, 5), M.gold, sin(a) * 0.046, -0.1, cos(a) * 0.046); }
  smesh(g, new THREE.CylinderGeometry(0.052, 0.045, 0.016, 10), M.gold, 0, -0.15, 0);
  glowSprite(g, 0, -0.1, 0, 0.36, '#FFF1DC', 0.4);
  g.userData.grips = { ring: [0, 0, 0] }; return g;
}
/** Pita's pack saddle; origin at the saddle's TOP contact point (PLAN DW saddle top (-1.3, 0.98, -2.4)); +z = the donkey's head. The blanket wraps a back of radius ~0.19. */
export function buildPackSaddle(parent) {
  const M = mats(); const g = prop(parent, 'packSaddle', -1.3, 0.98, -2.4, rad(70)); const R0 = 0.195;
  const NU = 30, NV = 16; const pos = [], cl = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = (i / NU - 0.5) * 2.5, v = j / NV; const z = -0.23 + 0.46 * v; pos.push(sin(a) * R0 * 1.06, cos(a) * R0 - R0 - 0.02, z); uv.push(i / NU * 3, v * 3);
    const c = col(v < 0.09 || v > 0.91 ? '#3E98A0' : abs(a) > 1.05 ? '#EDE3CC' : Math.floor(v * 10) % 3 === 0 ? '#3E98A0' : '#D9788C'); cl.push(c.r, c.g, c.b); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); smesh(g, geo, M.cloth);
  for (const z of [-0.15, 0.15]) { vrod([-0.15, -0.02, z], [0.15, -0.02, z], 0.018, '#8E8172', g, 8); for (const s of [-1, 1]) vball(0.028, '#E2B44C', s * 0.155, -0.02, z, g); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) vrod([s * 0.198, -0.155, -0.18 + k * 0.09], [s * 0.206, -0.205, -0.18 + k * 0.09], 0.007, k % 2 ? '#E2B44C' : '#D9788C', g, 5);
  g.userData.grips = { left: [-0.2, -0.1, 0], right: [0.2, -0.1, 0] };
  g.userData.bundleSlot = [0, 0.0, -0.03]; // where the bundle's base rests
  return g;
}
