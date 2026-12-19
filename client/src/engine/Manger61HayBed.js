// v2e-hay (17 Dec 2026, user: "like the haystack bed in a cow stable, a platform made of hay, WITHOUT any wood"):
// the baby's bed is a low platform of stacked straw bales (no box, no planks): two long bales along x on the floor, three bales across them
// (their cut ends face the camera), tied with two jute twines each; a soft loosely laid straw layer on top with a rounded nest hollow where
// the baby lies; a cream woven blanket lines the hollow and drapes over the front (south) edge; a few loose straws on the floor.
// Straw reads as soft flat ribbons lying along the surfaces (never standing sticks). Golden colour comes from the vertex colours (SCENE-02 white light).
// Same footprint as the ep 58 wooden manger (x -0.615..0.615, z -6.617..-5.983), the baby's lying surface at the same height (MANGER_BABY y 0.70).
// buildHayBales(parent, {ground}) -> static bales + floor straws (world coordinates), returns their bounds;
// buildHayTop(g) -> straw layer + ribbons + blanket in the hayManger prop group (origin 0, 0.5, -6.3), so nestHay (Manger61Baby.js) carves them.
import { THREE, rnd, tubeGeo, TEX } from './Manger61Tex.js';
const { PI, sin, cos, min, max, abs, sqrt, floor, exp, hypot } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const C = (h) => new THREE.Color(h);

export const HAYBED = { x0: -0.607, x1: 0.607, z0: -6.617, z1: -5.983, baleTop: 0.56, cx: -0.12, cz: -6.34, axW: 0.42, axE: 0.34, bz: 0.14,
  floor: 0.684, crest: 0.738, plateau: 0.632, blanket: [-0.49, 0.225, -6.475] /* x from, x to, north edge z */ };

// ---------------------------------------------------------------- noise
const hash = (i, j, k, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s + 7, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z, s = 0) {
  const i = floor(x), j = floor(y), k = floor(z); const fx = x - i, fy = y - j, fz = z - k; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t; const h = (a, b, c) => hash(i + a, j + b, k + c, s);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (x, y, z, s = 0, o = 3) => { let a = 0, f = 1, amp = 0.5, n = 0; for (let i = 0; i < o; i++) { a += amp * noise3(x * f, y * f, z * f, s + i * 13); n += amp; f *= 2.03; amp *= 0.5; } return a / n; };

// ---------------------------------------------------------------- materials
let MATS = null;
function strandTex() { // near-white fine strand strokes that multiply the vertex colours (browser; blank in node)
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); const R = rnd(611);
  x.fillStyle = 'rgb(236,231,216)'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const px = R() * 512, py = R() * 512, l = 18 + R() * 70, a = (R() - 0.5) * 0.7 + (R() < 0.18 ? PI / 2 : 0), t = R();
    x.strokeStyle = t < 0.55 ? `rgba(255,252,238,${0.35 + R() * 0.4})` : `rgba(${150 + R() * 40 | 0},${132 + R() * 36 | 0},${92 + R() * 30 | 0},${0.25 + R() * 0.35})`; x.lineWidth = 0.8 + R() * 1.6;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { x.beginPath(); x.moveTo(px + dx, py + dy); x.lineTo(px + dx + cos(a) * l, py + dy + sin(a) * l); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function mats() {
  if (MATS) return MATS; let tex = null, weave = null; try { tex = strandTex(); } catch { tex = null; } try { weave = TEX.weaveTex(93); } catch { weave = null; }
  MATS = { bale: new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.96, metalness: 0 }),
    straw: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),
    twine: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }),
    cloth: new THREE.MeshStandardMaterial({ vertexColors: true, map: weave, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }) };
  return MATS;
}
const named = (m, n) => { m.name = n; m.castShadow = true; m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- flat straw ribbons: 6 segments x 2 triangles = 36 non-indexed vertices each (nestHay's strand branch)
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
    const c0 = it.c, c1 = it.c.clone().lerp(C('#f4e9c2'), 0.35);
    for (let i = 0; i < SEG; i++) { const a0 = pts[i].clone().sub(bs[i]), a1 = pts[i].clone().add(bs[i]), b0 = pts[i + 1].clone().sub(bs[i + 1]), b1 = pts[i + 1].clone().add(bs[i + 1]);
      const cc = c0.clone().lerp(c1, i / SEG);
      for (const [v, j] of [[a0, i], [b0, i + 1], [a1, i], [a1, i], [b0, i + 1], [b1, i + 1]]) { const Nn = ns[j]; pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z; nor[k * 3] = Nn.x; nor[k * 3 + 1] = Nn.y; nor[k * 3 + 2] = Nn.z; colr[k * 3] = cc.r; colr[k * 3 + 1] = cc.g; colr[k * 3 + 2] = cc.b; k++; } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const strawCol = (R, light = 0) => { const t = R(); const c = C('#c8a95e').lerp(C('#ecdca2'), clamp(t * 0.9 + light)); if (R() < 0.18) c.lerp(C('#a88c52'), 0.45); if (R() < 0.12) c.lerp(C('#f6efd2'), 0.5); return c; };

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
    c.copy(C('#c4a35a')).lerp(C('#ead89c'), clamp(0.15 + 0.55 * streak + 0.5 * (blot - 0.45)));
    if (ax < 0.7) { const g = exp(-((flakeD(q.x) / 0.007) ** 2)); c.lerp(C('#8c7442'), 0.55 * g * (az > 0.7 ? 1 : 0.5)); }
    if (az < 0.75) for (const t of tw) c.lerp(C('#9a8150'), 0.4 * exp(-(((q.z - t) / 0.012) ** 2)));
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

// ---------------------------------------------------------------- the stack (static: parent = the stable's static kit)
export const BALES = [ // [x, y, z, L, H, W, ry, seed]  (bottom: two long bales along x; top: three across, cut ends south)
  [0.0, 0.142, -6.455, 1.20, 0.284, 0.30, 0.0, 701], [0.004, 0.142, -6.147, 1.20, 0.284, 0.30, 0.012, 702],
  [-0.398, 0.422, -6.300, 0.61, 0.276, 0.385, PI / 2 + 0.018, 703], [0.0, 0.422, -6.300, 0.61, 0.276, 0.385, PI / 2 - 0.01, 704], [0.398, 0.422, -6.300, 0.61, 0.276, 0.385, PI / 2 + 0.006, 705]];
export function buildHayBales(parent, { ground = () => 0 } = {}) {
  const M = mats(); const root = new THREE.Group(); root.name = 'manger61_hayBales'; const ribs = [], twg = []; const box = new THREE.Box3();
  for (const [x, y, z, L, H, W, ry, seed] of BALES) { const b = bale({ L, H, W, seed }); const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, 1, 1));
    b.box.applyMatrix4(m); root.add(named(new THREE.Mesh(b.box, M.bale), 'manger61_bale')); b.box.computeBoundingBox(); box.union(b.box.boundingBox);
    for (const t of b.twines) { t.applyMatrix4(m); twg.push(t); }
    const nm = new THREE.Matrix3().getNormalMatrix(m); for (const it of b.items) { it.pts.forEach((p) => p.applyMatrix4(m)); it.ns.forEach((n) => n.applyMatrix3(nm).normalize()); it.ds.forEach((d) => d.applyMatrix3(nm).normalize()); ribs.push(it); } }
  for (const t of twg) root.add(named(new THREE.Mesh(t, M.twine), 'manger61_twine'));
  // loose straws on the floor round the stack (flat, never standing), more at the front corners where hay falls
  const R = rnd(709); const fl = [];
  for (let i = 0; i < 90; i++) { const side = R(); let x, z; if (side < 0.55) { x = (R() - 0.5) * 1.5; z = -5.98 + R() * 0.28 * R(); } else if (side < 0.78) { x = -0.62 - R() * 0.22 * R(); z = -6.6 + R() * 0.62; } else { x = 0.62 + R() * 0.22 * R(); z = -6.6 + R() * 0.62; }
    const a = R() * PI * 2; fl.push({ p: [x, ground(x, z) + 0.0008, z], t: [cos(a), 0, sin(a)], n: [0, 1, 0], len: 0.05 + R() * 0.12, w: 0.003 + R() * 0.002, c: strawCol(R, 0.05), curl: (R() - 0.5) * 0.7, arch: R() * 0.003, lift: 0.001 }); }
  root.add(named(new THREE.Mesh(ribbonGeo(ribs), M.straw), 'manger61_baleStraw')); const fm = named(new THREE.Mesh(ribbonGeo(fl), M.straw), 'manger61_floorStraw'); fm.castShadow = false; root.add(fm);
  parent.add(root); return { box, root, ribbons: ribs.length + fl.length };
}

// ---------------------------------------------------------------- the straw layer on top, with the nest hollow (world heights)
const HB = HAYBED;
export function hayTopY(x, z) {
  const dx = x - HB.cx, dz = z - HB.cz; const ax = dx < 0 ? HB.axW : HB.axE; const r = ((abs(dx) / ax) ** 4 + (abs(dz) / HB.bz) ** 4) ** 0.25; // boxy ellipse: a flat floor along his body
  const dome = HB.plateau + 0.07 * (1 - sstep(0.5, 1.0, hypot(dx / (dx < 0 ? 0.62 : 0.8), dz / 0.36))) * sstep(HB.z0 + 0.03, HB.z0 + 0.11, z); // still 2: a full soft bed round the nest (not a ring on a flat slab); the north edge stays 0.632 (Mary's hands)
  let y; if (r <= 1.05) y = HB.floor + (HB.crest - HB.floor) * sstep(0.35, 1.05, r); else y = HB.crest + (dome - HB.crest) * sstep(1.05, 1.65, r);
  // edges: plateau rounded over the bale edge (2 cm), then a short skirt down over it
  // still 2: a soft quarter-round edge 4.7 cm wide with a wavy outline (was a 2 cm round on a slab: it read as a mattress)
  const d = min(x - HB.x0, HB.x1 - x, z - HB.z0, HB.z1 - z) + 0.007 * (noise3(x * 22, 5, z * 22, 77) - 0.5);
  if (d < 0.035) y = 0.535 + (y - 0.535) * sin(PI / 2 * sstep(-0.012, 0.035, d));
  return y;
}
const inBlanket = (x, z, m = 0) => x > HB.blanket[0] - m && x < HB.blanket[1] + m && z > HB.blanket[2] - m;
export function buildHayTop(g) {
  const M = mats(); const O = g.position; // the prop group origin (0, 0.5, -6.3): children are built in world coordinates minus it
  // the straw layer: a height field 1.2 cm, lumpy (soft clumps), golden
  const X0 = HB.x0 - 0.014, X1 = HB.x1 + 0.014, Z0 = HB.z0 - 0.014, Z1 = HB.z1 + 0.014, S = 0.011; const nx = Math.ceil((X1 - X0) / S) + 1, nz = Math.ceil((Z1 - Z0) / S) + 1;
  const pos = new Float32Array(nx * nz * 3), colr = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); const cc = new THREE.Color(); let k = 0; const idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = X0 + (X1 - X0) * i / (nx - 1), z = Z0 + (Z1 - Z0) * j / (nz - 1);
    const clump = fbm(x * 9, 0, z * 9, 41, 3) - 0.5, fine = noise3(x * 70, 1, z * 70, 43) - 0.5; const dEdge = min(x - HB.x0, HB.x1 - x, z - HB.z0, HB.z1 - z);
    let y = hayTopY(x, z) + (0.009 * clump + 0.0025 * fine) * sstep(-0.01, 0.03, dEdge);
    const xx = x < HB.x0 ? x - 0.004 : x > HB.x1 ? x + 0.004 : x, zz = z < HB.z0 ? z - 0.004 : z > HB.z1 ? z + 0.004 : z; // the skirt leans out a little over the bale edge
    pos.set([xx - O.x, y - O.y, zz - O.z], k * 3); uv.set([x / 0.3, z / 0.3], k * 2);
    const streak = noise3(x * 120 + z * 40, 2, z * 30 - x * 20, 47); const hollow = hayTopY(x, z) < HB.crest - 0.02 && abs(x - HB.cx) < 0.5 ? 1 : 0;
    cc.copy(C('#c9aa60')).lerp(C('#efe0a8'), clamp(0.3 + 0.5 * streak + 0.6 * clump + 0.25 * (y - HB.plateau) / 0.1)); if (dEdge < 0.005) cc.multiplyScalar(0.86); if (hollow) cc.multiplyScalar(0.93);
    colr.set([cc.r, cc.g, cc.b], k * 3); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(colr, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(named(new THREE.Mesh(geo, M.bale), 'manger61_hayLayer'));
  const hgt = (x, z) => { const fi = clamp((x - X0) / (X1 - X0) * (nx - 1), 0, nx - 1.001), fj = clamp((z - Z0) / (Z1 - Z0) * (nz - 1), 0, nz - 1.001); const i = floor(fi), j = floor(fj), u = fi - i, v = fj - j; const h = (a, b) => pos[((j + b) * nx + i + a) * 3 + 1];
    return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v + O.y; }; // bilinear, world y
  const normalAt = (x, z) => { const e = 0.008; return new THREE.Vector3(-(hgt(x + e, z) - hgt(x - e, z)) / (2 * e), 1, -(hgt(x, z + e) - hgt(x, z - e)) / (2 * e)).normalize(); };
  const projL = (v) => { const wx = v.x + O.x, wz = v.z + O.z; return { p: new THREE.Vector3(v.x, hgt(wx, wz) - O.y, v.z), n: normalAt(wx, wz) }; };
  // loose straws lying on it (snapped to it), every direction; round the hollow they run along its rim; none under the blanket; the ones at the edges fold down over the skirt
  const R = rnd(4242); const items = [];
  for (let i = 0; i < 3400; i++) { const x = HB.x0 - 0.012 + R() * (HB.x1 - HB.x0 + 0.024), z = HB.z0 - 0.012 + R() * (HB.z1 - HB.z0 + 0.024); const len = 0.04 + R() * 0.1; if (inBlanket(x, z, len / 2 + 0.008)) continue;
    const dx = x - HB.cx, dz = z - HB.cz; let a = R() * PI * 2; const nearRim = abs(hayTopY(x, z) - HB.crest) < 0.025; if (nearRim && R() < 0.6) a = Math.atan2(dz * HB.axW / HB.bz, -dx) + (R() - 0.5) * 0.6; // tangent round the nest
    items.push(ribbonPath({ p: [x - O.x, hgt(x, z) - O.y, z - O.z], t: [cos(a), 0, sin(a)], n: normalAt(x, z).toArray(), len, w: 0.0026 + R() * 0.0024, c: strawCol(R, 0.12), curl: (R() - 0.5) * 0.8, arch: R() < 0.3 ? 0.001 + R() * 0.0025 : 0, lift: 0.0016 }, projL)); }
  g.add(named(new THREE.Mesh(ribbonGeo(items), M.straw), 'manger61_hayStraws')).castShadow = false;
  // the blanket: lines the hollow (from its north wall), over the south half of the bed and down the front; soft folds; hemmed edges
  const [bx0, bx1, bz0] = HB.blanket; const NU = 58, NV = 64; const front = 0.095; // length of the drop down the front (m)
  const zE = HB.z1 + 0.016, vTop = zE - bz0, vLen = vTop + front; /* still 3: it follows the hay's own edge profile */ const bp = new Float32Array((NU + 1) * (NV + 1) * 3), bc = new Float32Array((NU + 1) * (NV + 1) * 3), buv = new Float32Array((NU + 1) * (NV + 1) * 2); const bi = [];
  const at = (u, v) => { const x0 = bx0 + (bx1 - bx0) * u; const s = v * vLen; let x = x0, y, z; const fold = sin(x0 * 2 * PI / 0.11 + 1.3) * 0.5 + 0.5;
    if (s <= vTop) { z = bz0 + s; const edge = sstep(HB.z1 - 0.05, HB.z1, z); y = hayTopY(x, min(z, HB.z1 + 0.012)) + 0.0085 + 0.004 * edge + (0.003 * fold + 0.002 * noise3(x * 30, 3, z * 30, 91)) * sstep(0.06, 0.22, s) * (1 - edge); }
    else { const dd = s - vTop; const corner = sstep(0.12, 0.0, min(x0 - bx0, bx1 - x0)); z = zE + 0.005 * dd / front + 0.012 * fold * sstep(0, front, dd); y = hayTopY(x, HB.z1 + 0.012) + 0.012 - dd - 0.03 * corner * dd / front; x += 0.006 * sin(dd * 30 + x0 * 20) * dd / front + 0.02 * corner * (x0 < (bx0 + bx1) / 2 ? -1 : 1) * dd / front; }
    return [x, y, z]; };
  const cream = C('#f2e8d2'), band = C('#ebe0c8'), shade = C('#e8dcc0');
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV; const q = j * (NU + 1) + i; const [x, y, z] = at(u, v); bp.set([x - O.x, y - O.y, z - O.z], q * 3); buv.set([u * (bx1 - bx0) / 0.25, v * vLen / 0.25], q * 2);
    const e = min(u * (bx1 - bx0), (1 - u) * (bx1 - bx0), v * vLen, (1 - v) * vLen); cc.copy(cream); if (e > 0.02 && e < 0.03) cc.lerp(band, 0.6); const fd = sin((bx0 + (bx1 - bx0) * u) * 2 * PI / 0.11 + 1.3); if (v * vLen > vTop) cc.lerp(shade, 0.35 * (0.5 - 0.5 * fd)); bc.set([cc.r, cc.g, cc.b], q * 3); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; bi.push(a, c, b, b, c, d); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('color', new THREE.BufferAttribute(bc, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(buv, 2)); bg.setIndex(bi); bg.computeVertexNormals();
  g.add(named(new THREE.Mesh(bg, M.cloth), 'manger61_blanket'));
  const hem = (ptsFn, n) => { const pts = []; for (let i = 0; i <= n; i++) { const [x, y, z] = ptsFn(i / n); pts.push(new THREE.Vector3(x - O.x, y - O.y + 0.001, z - O.z)); } return tubeGeo(pts, () => 0.0042, (c) => c.copy(C('#efe4cc')), 6); };
  for (const geoH of [hem((t) => at(t, 0), 40), hem((t) => at(t, 1), 40), hem((t) => at(0, t), 60), hem((t) => at(1, t), 60)]) g.add(named(new THREE.Mesh(geoH, M.cloth), 'manger61_blanketHem'));
  return { layerVerts: nx * nz, straws: items.length };
}
