// Episode 55 v2: the camels, donkey and lamb of Kings1Beast.js with realistic, gentle looks. Opt-in (import Beast from here).
// Only the look changes: Beast extends the v1 class, so pose(), tie(), ropePoint(), the leg IK and every number the stage
// reads are v1's own code. Each animal is ONE fused skinned mesh made here in code (a smooth-union distance field, meshed
// with surface nets), skinned to the v1 pose groups (body, neck, head, jaw, tail, ears, H/K/F), with painted coats and a
// fur-stroke map. No files to load: `new Beast(kind, variant)` stays synchronous.
import * as THREE from 'three';
import { Beast as BeastV1 } from './Kings1Beast.js';
import { limb } from './Toy5Deer.js';

const { PI, sin, cos, max, min, abs, sqrt, exp, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const col = (c) => new THREE.Color(c);
const LEGS = ['FL', 'FR', 'BL', 'BR'];

// ====================================================================================================================
// distance field
// ====================================================================================================================
/** ellipsoid at c with radii r, optional tilt about x (+ = front end down) */
function ell(g, c, r, o = {}) {
  const [cx, cy, cz] = c; const [rx, ry, rz] = r; const ct = cos(o.tilt || 0); const st = sin(o.tilt || 0); const R = max(rx, ry, rz);
  const f = (x, y, z) => {
    const px = x - cx; let py = y - cy; let pz = z - cz; if (st) { const a = py * ct + pz * st; pz = -py * st + pz * ct; py = a; }
    const k0 = hypot(px / rx, py / ry, pz / rz); const k1 = hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  };
  return { g, f, box: [cx - R, cy - R, cz - R, cx + R, cy + R, cz + R], k: o.k ?? 0.02, ...o };
}
/** round cone from a (radius ra) to b (radius rb); sx narrows or widens it across */
function cone(g, a, b, ra, rb, o = {}) {
  const sx = o.sx || 1; const x0 = a[0]; const ax = x0; const ay = a[1]; const az = a[2];
  const bx = (b[0] - x0) / sx; const by = b[1] - ay; const bz = b[2] - az; const L2 = bx * bx + by * by + bz * bz || 1e-9;
  const f = (x, y, z) => {
    const px = (x - x0) / sx; const py = y - ay; const pz = z - az;
    const t = clamp((px * bx + py * by + pz * bz) / L2);
    return (hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)) * min(1, sx);
  };
  const R = max(ra, rb) * max(1, sx);
  return { g, f, box: [min(a[0], b[0]) - R, min(a[1], b[1]) - R, min(a[2], b[2]) - R, max(a[0], b[0]) + R, max(a[1], b[1]) + R, max(a[2], b[2]) + R], k: o.k ?? 0.02, ...o };
}
/** a chain of round cones through [x, y, z, r] points */
const chain = (g, pts, o) => pts.slice(1).map((p, i) => cone(g, pts[i], p, pts[i][3], p[3], o));
/** clip a primitive flat at the bottom (soles) */
const flat = (p, y0) => { const f = p.f; p.f = (x, y, z) => max(f(x, y, z), y0 - y); return p; };

const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const inBox = (p, x, y, z, m) => x > p.box[0] - m && y > p.box[1] - m && z > p.box[2] - m && x < p.box[3] + m && y < p.box[4] + m && z < p.box[5] + m;

function makeField(prims) {
  const add = prims.filter((p) => !p.sub); const cut = prims.filter((p) => p.sub);
  return (x, y, z, only) => {
    let d = 1;
    for (const p of add) if ((!only || only(p)) && inBox(p, x, y, z, p.k + 0.03)) d = smin(d, p.f(x, y, z), p.k);
    for (const p of cut) if (inBox(p, x, y, z, p.k + 0.03)) d = smax(d, -p.f(x, y, z), p.k);
    return d;
  };
}

/** sample positions: coarse steps, finer inside the given ranges */
function axis(lo, hi, step, fine = []) {
  const a = [lo]; let v = lo;
  while (v < hi) { let s = step; for (const [f0, f1, fs] of fine) if (v >= f0 && v < f1) s = min(s, fs); v += s; a.push(v); }
  return a;
}

/** naive surface nets on a rectilinear grid (watertight, no cracks between coarse and fine parts) */
function surfaceNets(prims, field, { x, y, z }) {
  const X = axis(...x); const Y = axis(...y); const Z = axis(...z);
  const nx = X.length; const ny = Y.length; const nz = Z.length; const G = new Float32Array(nx * ny * nz).fill(1);
  const range = (A, lo, hi) => { let i = 0; while (i < A.length && A[i] < lo) i++; let j = i; while (j < A.length && A[j] <= hi) j++; return [i, j]; };
  for (const p of [...prims.filter((q) => !q.sub), ...prims.filter((q) => q.sub)]) {
    const m = p.k + 0.03; const [i0, i1] = range(X, p.box[0] - m, p.box[3] + m); const [j0, j1] = range(Y, p.box[1] - m, p.box[4] + m); const [k0, k1] = range(Z, p.box[2] - m, p.box[5] + m);
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const n = i + nx * (j + ny * k); const d = p.f(X[i], Y[j], Z[k]);
      G[n] = p.sub ? smax(G[n], -d, p.k) : smin(G[n], d, p.k);
    }
  }
  const cell = new Int32Array(nx * ny * nz).fill(-1); const pos = []; const idx = [];
  const off = [1, nx, nx * ny]; const corner = (c) => (c & 1) + ((c >> 1) & 1) * nx + ((c >> 2) & 1) * nx * ny;
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = i + nx * (j + ny * k); let mask = 0;
    for (let c = 0; c < 8; c++) if (G[n + corner(c)] < 0) mask |= 1 << c;
    if (mask === 0 || mask === 255) continue;
    let sx = 0; let sy = 0; let sz = 0; let m = 0;
    for (const [a, b] of EDGES) {
      if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
      const da = G[n + corner(a)]; const db = G[n + corner(b)]; const t = da / (da - db);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; m++;
    }
    cell[n] = pos.length / 3;
    pos.push(X[i] + (X[i + 1] - X[i]) * sx / m, Y[j] + (Y[j + 1] - Y[j]) * sy / m, Z[k] + (Z[k + 1] - Z[k]) * sz / m);
  }
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = i + nx * (j + ny * k); const inside = G[n] < 0; const at = [i, j, k];
    for (let d = 0; d < 3; d++) {
      const u = (d + 1) % 3; const w = (d + 2) % 3;
      if (at[u] === 0 || at[w] === 0) continue;
      if ((G[n + off[d]] < 0) === inside) continue;
      const q = [cell[n - off[u] - off[w]], cell[n - off[w]], cell[n], cell[n - off[u]]];
      if (q.some((c) => c < 0)) continue;
      if (inside) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  // normals from the field itself, and one pull of each vertex onto the surface (no stair steps)
  const nor = new Float32Array(pos.length); const e = 0.0025;
  for (let v = 0; v < pos.length; v += 3) {
    const [px, py, pz] = [pos[v], pos[v + 1], pos[v + 2]]; const d = field(px, py, pz);
    let gx = field(px + e, py, pz) - field(px - e, py, pz); let gy = field(px, py + e, pz) - field(px, py - e, pz); let gz = field(px, py, pz + e) - field(px, py, pz - e);
    const L = hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L; const s = clamp(d, -0.004, 0.004);
    pos[v] -= gx * s; pos[v + 1] -= gy * s; pos[v + 2] -= gz * s; nor[v] = gx; nor[v + 1] = gy; nor[v + 2] = gz;
  }
  return { pos: Float32Array.from(pos), nor, idx };
}

/** value noise, -1..1 */
const hash = (i, j, k) => { const q = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return (q - floor(q)) * 2 - 1; };
function noise(x, y, z) {
  const i = floor(x); const j = floor(y); const k = floor(z); const u = smooth(x - i); const v = smooth(y - j); const w = smooth(z - k);
  const l = (a, b, t) => a + (b - a) * t;
  const face = (dk) => l(l(hash(i, j, k + dk), hash(i + 1, j, k + dk), u), l(hash(i, j + 1, k + dk), hash(i + 1, j + 1, k + dk), u), v);
  return l(face(0), face(1), w);
}
/** distance to a segment */
function seg(x, y, z, a, b) {
  const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const px = x - a[0]; const py = y - a[1]; const pz = z - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return hypot(px - bx * t, py - by * t, pz - bz * t);
}

// ====================================================================================================================
// fur material
// ====================================================================================================================
const texCache = {};
/** tileable fur strokes running along v (or small curls for wool), grey 0..1 */
function furTexture(kind) {
  if (texCache[kind]) return texCache[kind];
  const N = 256; const A = new Float32Array(N * N).fill(0.5); const R = rnd(kind === 'wool' ? 91 : kind === 'weave' ? 7 : 53);
  const dot = (x, y, v, a) => { const i = ((Math.round(x) % N) + N) % N; const j = ((Math.round(y) % N) + N) % N; A[j * N + i] += (v - A[j * N + i]) * a; };
  if (kind === 'fur') {
    for (let s = 0; s < 5200; s++) { const x = R() * N; const y = R() * N; const len = 9 + R() * 17; const bend = (R() - 0.5) * 0.45; const v = R() < 0.5 ? 0.12 : 0.9;
      for (let t = 0; t < len; t++) { const u = t / len; const px = x + bend * t; const a = 0.75 * sin(PI * (0.08 + 0.84 * u)); dot(px, y + t, v, a); dot(px + 1, y + t, v, a * 0.4); } }
  } else if (kind === 'wool') {
    for (let s = 0; s < 1100; s++) { const x = R() * N; const y = R() * N; const r = 3 + R() * 5; const a0 = R() * 6.28; const v = R() < 0.5 ? 0.2 : 0.95;
      for (let t = 0; t < 30; t++) { const a = a0 + t * 0.17; dot(x + cos(a) * r, y + sin(a) * r, v, 0.7); dot(x + cos(a) * (r + 1), y + sin(a) * (r + 1), v, 0.35); } }
  } else {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) A[j * N + i] = 0.5 + 0.22 * sin(i / N * PI * 2 * 64) * sin(j / N * PI * 2 * 64) + (R() - 0.5) * 0.45;
  }
  const d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { const v = Math.round(clamp(A[i]) * 255); d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return (texCache[kind] = t);
}

/** standard physical material + the stroke map laid on in the rest pose (so it sticks to the skin while bones move) */
function furMaterial({ tex = 'fur', tile = 0.2, tint = 0.34, bump = 0.0022, color = '#ffffff', vertexColors = true, sheen = 0.45, sheenColor = '#f4f1ec', roughness = 0.93, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, vertexColors, roughness, metalness: 0, sheen, sheenRoughness: 0.6, sheenColor: col(sheenColor), specularIntensity: 0.3, side });
  const uni = { furMap: { value: furTexture(tex) }, furScale: { value: 1 / tile }, furTint: { value: tint }, furBump: { value: bump } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vRestN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN; uniform sampler2D furMap; uniform float furScale; uniform float furTint; uniform float furBump;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 furW = pow(abs(normalize(vRestN)), vec3(4.0)); furW /= furW.x + furW.y + furW.z;
        vec3 furP = vRest * furScale;
        float furH = furW.x * texture2D(furMap, furP.zy).r + furW.y * texture2D(furMap, furP.xz + 0.37).r + furW.z * texture2D(furMap, furP.xy + 0.71).r;
        diffuseColor.rgb *= 1.0 + (furH - 0.5) * furTint * 2.0;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dpx = dFdx(-vViewPosition); vec3 dpy = dFdy(-vViewPosition); float hx = dFdx(furH) * furBump; float hy = dFdy(furH) * furBump;
          vec3 r1 = cross(dpy, normal); vec3 r2 = cross(normal, dpx); float det = dot(dpx, r1) * faceDirection;
          normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2));
        }`);
  };
  m.customProgramCacheKey = () => 'kings2fur';
  m.userData.fur = { tex, tile, tint };
  return m;
}

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const wet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, ...o });
function mesh(parent, geo, mat, pos, scale) {
  const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const tube = (parent, pts, r, mat, closed = false) => mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), max(24, pts.length * 5), r, 8, closed), mat);

// ====================================================================================================================
// parts shared by the three kinds
// ====================================================================================================================
/** march from outside towards the inside along -dir from `from` + dir * far; returns the surface point */
function surface(field, from, dir, far = 0.6, only) {
  const d = dir.clone().normalize(); let r = far;
  for (let i = 0; i < 300 && r > 0; i++) { const q = field(from.x + d.x * r, from.y + d.y * r, from.z + d.z * r, only); if (q < 0.001) break; r -= max(0.0015, min(q * 0.7, 0.05)); }
  return from.clone().addScaledVector(d, r);
}

/** locks of hair: instanced tapered blades. items = [point, direction, length, width] in rest space */
function locks(bone, boneAt, items, mat, seed, spread = 0.25) {
  const geo = new THREE.ConeGeometry(1, 1, 4, 3); geo.translate(0, 0.5, 0);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.45 + p.getY(i) * p.getY(i) * 0.9); // flattened and curved
  geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, mat, items.length); const R = rnd(seed); const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const q2 = new THREE.Quaternion();
  items.forEach(([at, dir, len, w], i) => {
    const d = dir.clone().add(V((R() - 0.5) * spread, (R() - 0.5) * spread, (R() - 0.5) * spread)).normalize(); const L = len * (0.75 + R() * 0.5);
    q.setFromUnitVectors(V(0, 1, 0), d); q2.setFromAxisAngle(V(0, 1, 0), R() * PI * 2); q.multiply(q2);
    m.compose(at.clone().sub(boneAt).addScaledVector(d, -L * 0.12), q, V(w, L, w)); im.setMatrixAt(i, m);
  });
  im.castShadow = true; im.receiveShadow = true; bone.add(im); return im;
}

export class Beast extends BeastV1 {
  // ---------- eyes, lids ----------
  /**
   * a real eye: a wet dark ball sunk into the skull, a fixed lower lid, a blinking upper lid, dark lid rims.
   * E's +z looks out of the head. The upper lid keeps v1's angles (pose() drives rotation.x).
   */
  eyeAt(field, s, { at, r, yaw, pitch = 0.04, skin, rim = '#2a1a14', iris = '#3a2113', slot = false, lashes = 0 }) {
    const soft = this.soft; // opt-in (SoftBeast): a bigger, rounder, wide-open eye with short lashes
    if (soft) { r *= this.toon ? 1.6 : 1.32; lashes *= 0.4; rim = '#5c4034'; }
    const head = this.head; const o = this.headRest; const dir = V(s * sin(yaw), pitch, cos(yaw)).normalize();
    const hit = surface(field, V(s * at[0], o.y + at[1], o.z + at[2]).addScaledVector(dir, -0.02), dir, 0.2);
    const centre = hit.clone().addScaledVector(dir, -r * (soft ? 0.62 : 0.5));
    const E = new THREE.Group(); E.position.copy(centre).sub(o); E.quaternion.setFromUnitVectors(V(0, 0, 1), dir); head.add(E);
    const part = (geo, mat, pos) => { const m = mesh(E, geo, mat, pos); m.castShadow = false; m.receiveShadow = false; return m; };
    part(new THREE.SphereGeometry(r, 32, 24), wet(this.toon ? '#f6f2ec' : '#6b4a38', { roughness: 0.25 }));
    const cap = (a) => new THREE.SphereGeometry(r * 1.008, 32, 10, 0, PI * 2, 0, this.toon ? a * 0.82 : a); // toon: white shows round the iris
    part(cap(0.86), wet(iris)).rotation.x = PI / 2;
    const pupil = part(cap(0.4), wet('#090605')); pupil.rotation.x = PI / 2; // lamb: a flat oval across (its local z is up and down)
    if (slot) pupil.scale.set(1.25, 1.004, 0.55); else pupil.scale.setScalar(1.004);
    const glint = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    const spot = (rr, x, y) => part(new THREE.SphereGeometry(rr, 10, 8), glint, [x, y, sqrt(max(0, r * r - x * x - y * y)) * 1.008]);
    const s1 = spot(r * (soft ? 0.19 : 0.11), -s * r * 0.22, r * 0.2); const s2 = spot(r * (soft ? 0.09 : 0.055), s * r * 0.2, -r * 0.2); s1.scale.z = s2.scale.z = 0.4;
    const lidMat = furMaterial({ vertexColors: false, color: skin, tile: 0.09, bump: 0.0008, side: THREE.DoubleSide, sheen: 0.25 });
    const rimMat = std(rim, { roughness: 0.55 });
    const arc = (R, a0, y = 0) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = a0 + (PI - a0 * 2) * i / 16; pts.push(V(cos(a) * R, y, sin(a) * R)); } return pts; };
    // lower lid (still) and upper lid (blinks): half shells whose free edge carries the dark rim
    const low = new THREE.Group(); E.add(low); low.rotation.x = soft ? 0.82 : 0.66;
    const lm = mesh(low, new THREE.SphereGeometry(r * 1.1, 32, 12, 0, PI * 2, PI * 0.5, PI * 0.5), lidMat); lm.castShadow = false;
    tube(low, arc(r * 1.1, 0.25), r * 0.065, rimMat).castShadow = false;
    const lid = mesh(E, new THREE.SphereGeometry(r * 1.14, 32, 12, 0, PI * 2, 0, PI * 0.5), lidMat); lid.castShadow = false; lid.rotation.x = -0.55;
    tube(lid, arc(r * 1.14, 0.2), r * 0.085, rimMat).castShadow = false;
    if (lashes) {
      const hair = std('#2b1c14', { roughness: 0.6 });
      for (let i = 0; i < 17; i++) {
        const a = 0.45 + (PI - 0.9) * i / 16; const x = cos(a) * r * 1.15; const z = sin(a) * r * 1.15; const out = V(x, 0, z).normalize(); const L = lashes * (0.7 + 0.3 * sin(a));
        const pts = [V(x, 0, z), V(x, -L * 0.05, z).addScaledVector(out, L * 0.55), V(x, -L * 0.34, z).addScaledVector(out, L * 0.95)];
        tube(lid, pts, r * 0.034, hair).castShadow = false;
      }
    }
    const shut = tube(E, [V(-r * 0.8, -r * 0.18, r * 0.92), V(0, -r * 0.36, r * 1.16), V(r * 0.8, -r * 0.18, r * 0.92)], r * 0.08, rimMat); shut.visible = false;
    lid.userData = { shut, sparks: [s1, s2] };
    this.lids.push(lid);
    return { centre, r };
  }

  // ---------- the bones: v1's own groups, made before the mesh is bound ----------
  bones({ neck, head, tail, jaw, ear, legs }) {
    this.neck.position.set(...neck); this.head.position.set(...head); this.tail.position.set(...tail);
    this.headRest = this.neck.position.clone().add(this.head.position);
    this.jaw = new THREE.Group(); this.jaw.position.set(...jaw); this.head.add(this.jaw);
    this.ears = [1, -1].map((s) => { const g = new THREE.Group(); g.position.set(s * ear[0], ear[1], ear[2]); this.head.add(g); return g; });
    for (const name of LEGS) this.leg(name, legs[name[0]]);
  }

  /**
   * One skinned mesh from the field. Groups: body, neck, head, jaw, ear0/1, tail, FL, FR, BL, BR.
   * Weights: soft nearest-group blend, then each leg's share is split hip / knee / foot by height (no torn knees),
   * and fades out above the hip so the skin under a blanket never moves.
   */
  skin(key, prims, grid, paint, sk, mat) {
    let geo = Beast.cache[key];
    this.group.updateMatrixWorld(true);
    const bones = [this.body, this.neck, this.head, this.jaw, this.ears[0], this.ears[1], this.tail]; const legBase = {};
    for (const n of LEGS) { const L = this.legs[n]; legBase[n] = bones.length; bones.push(L.H, L.K, L.F); }
    if (!geo) {
      const field = makeField(prims);
      const N = surfaceNets(prims, field, grid); const count = N.pos.length / 3;
      const skinIndex = new Uint16Array(count * 4); const skinWeight = new Float32Array(count * 4); const color = new Float32Array(count * 3);
      const groups = [...new Set(prims.filter((p) => !p.sub).map((p) => p.g))];
      const solid = prims.filter((p) => !p.sub); const c = new THREE.Color();
      for (let v = 0; v < count; v++) {
        const x = N.pos[v * 3]; const y = N.pos[v * 3 + 1]; const z = N.pos[v * 3 + 2];
        const D = Object.fromEntries(groups.map((g) => [g, 1]));
        for (const p of solid) if (inBox(p, x, y, z, 0.08)) { const d = p.f(x, y, z); if (d < D[p.g]) D[p.g] = d; }
        const dmin = min(...Object.values(D));
        const M = {}; let sum = 0;
        for (const g of groups) { const w = exp(-(D[g] - dmin) / (sk.soft[g] ?? sk.soft.all)); if (w > 0.004) { M[g] = w; sum += w; } }
        for (const g in M) M[g] /= sum;
        // neck eases out of the chest, so the shoulders stay still
        if (M.neck) { const k = sk.neck(x, y, z); const lost = M.neck * (1 - k); M.neck -= lost; M.body = (M.body || 0) + lost; }
        const W = new Float32Array(bones.length);
        for (const [i, g] of ['body', 'neck', 'head', 'jaw', 'ear0', 'ear1', 'tail'].entries()) W[i] += M[g] || 0;
        for (const n of LEGS) {
          if (!M[n]) continue;
          const L = this.legs[n]; const hip = L.H.position.y; const knee = hip - L.a; const ankle = knee - L.b;
          const own = M[n] * smooth((hip + sk.top - y) / sk.fade); W[0] += M[n] - own;
          const kh = smooth((y - (knee - sk.knee)) / (2 * sk.knee)); const kf = 1 - smooth((y - (ankle + sk.ankle[0])) / (sk.ankle[1] - sk.ankle[0]));
          const i = legBase[n]; W[i] += own * kh; W[i + 2] += own * (1 - kh) * kf; W[i + 1] += own * (1 - kh) * (1 - kf);
        }
        const top = [...W.keys()].sort((a, b) => W[b] - W[a]).slice(0, 4); const total = top.reduce((s, i) => s + W[i], 0) || 1;
        top.forEach((b, j) => { skinIndex[v * 4 + j] = b; skinWeight[v * 4 + j] = W[b] / total; });
        paint(c, x, y, z, N.nor[v * 3], N.nor[v * 3 + 1], N.nor[v * 3 + 2], M);
        color.set([c.r, c.g, c.b], v * 3);
      }
      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(N.pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N.nor, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4));
      geo.setIndex(N.idx); geo.computeBoundingSphere();
      geo.userData.field = field;
      Beast.cache[key] = geo;
    }
    const m = new THREE.SkinnedMesh(geo, mat); m.name = 'beastSkin'; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    this.group.add(m); m.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(bones), m.matrixWorld);
    this.skinMesh = m;
    return geo.userData.field;
  }

  // =================================================================================================== camel
  camel(T) {
    Object.assign(this, { length: 2.1, radius: 0.56, stride: 0.85, lift: 0.11, bob: 0.018, look: T, headTop: 1.88, pivotY: 1.1, span: 0.55 });
    const v = this.variant % 3; const coat = col(T.coat); const pale = col(T.pale); const h = T.hump;
    const skinDark = col(['#6e5443', '#7d685a', '#544440'][v]); const hairC = ['#d3bd94', '#d8ccb4', '#a8968b'][v];
    const HY = 1.71; const HZ = 0.91; const P = (x, y, z) => [x, HY + y, HZ + z]; // head space
    const legs = {
      F: { hip: [0.2, 1.05, 0.38], a: 0.5, b: 0.47, c: 0.13, pz: 0.02 },
      B: { hip: [0.2, 1.08, -0.47], a: 0.53, b: 0.49, c: 0.13, pz: 0.02 },
    };
    const nail = std('#3b2e26', { roughness: 0.45 });
    for (const k of ['F', 'B']) Object.assign(legs[k], { upper: () => {}, lower: () => {}, foot: (g, c, pz) => {
      for (const x of [-0.04, 0.04]) { const n = mesh(g, new THREE.SphereGeometry(0.03, 16, 12), nail, [x, -c + 0.034, pz + 0.128], [0.9, 0.95, 0.95]); n.rotation.x = 0.35; }
    } });
    this.bones({ neck: [0, 1.22, 0.5], head: [0, 0.49, 0.41], tail: [0, 1.25, -0.82], jaw: [0, -0.11, 0.09], ear: [0.07, 0.07, -0.04], legs });

    const prims = [
      // trunk: deep chest, long belly tucked up behind, sloping croup
      ell('body', [0, 1.14, 0.24], [0.29, 0.37, 0.36], { k: 0.12 }), ell('body', [0, 1.17, -0.1], [0.315, 0.31, 0.44], { k: 0.14 }),
      ell('body', [0, 1.24, -0.47], [0.265, 0.25, 0.33], { k: 0.12, tilt: -0.25 }), ell('body', [0, 0.9, 0.36], [0.1, 0.09, 0.15], { k: 0.09 }),
      ell('body', [0, h.y - 0.05, h.z], [h.rx * 0.74, h.ry * 0.86, h.rz * 0.82], { k: 0.2 }), ell('body', [0, h.y - 0.16, h.z - 0.02], [h.rx * 0.95, h.ry * 0.55, h.rz * 1.12], { k: 0.16 }),
      ...[1, -1].map((s) => ell('body', [s * 0.14, 1.33, -0.5], [0.07, 0.08, 0.13], { k: 0.09 })),
      // neck: low out of the chest, then up in a long S
      ...chain('neck', [[0, 1.14, 0.44, 0.17], [0, 1.085, 0.66, 0.125], [0, 1.19, 0.83, 0.1], [0, 1.4, 0.89, 0.083], [0, 1.6, 0.885, 0.078], [0, 1.7, 0.9, 0.072]], { k: 0.07, sx: 0.84 }),
      // head: skull, brows, deep jowls, long nose, soft split lips
      ell('head', P(0, 0.015, 0.012), [0.093, 0.086, 0.11], { k: 0.04 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.06, 0.052, 0.078), [0.036, 0.027, 0.05], { k: 0.028 })),
      ...[1, -1].map((s) => ell('head', P(s * 0.04, -0.038, 0.05), [0.047, 0.066, 0.088], { k: 0.035 })),
      cone('head', P(0, 0.008, 0.07), P(0, -0.045, 0.27), 0.066, 0.05, { k: 0.035, sx: 0.95 }),
      ell('head', P(0, 0.012, 0.16), [0.04, 0.042, 0.085], { k: 0.035, tilt: 0.25 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.025, -0.064, 0.31), [0.038, 0.043, 0.05], { k: 0.018 })),
      ...[1, -1].map((s) => cone('head', P(s * 0.016, -0.04, 0.345), P(s * 0.048, -0.024, 0.305), 0.017, 0.014, { k: 0.012 })), // nostril rims
      ...[1, -1].map((s) => cone('head', P(s * 0.017, -0.038, 0.368), P(s * 0.047, -0.022, 0.335), 0.0075, 0.0055, { k: 0.008, sub: true })), // slits
      cone('head', P(0, -0.052, 0.375), P(0, -0.115, 0.34), 0.0065, 0.0075, { k: 0.01, sub: true }), // split lip
      // lower jaw and lip
      cone('jaw', P(0, -0.08, 0.05), P(0, -0.115, 0.235), 0.042, 0.029, { k: 0.02 }), ell('jaw', P(0, -0.116, 0.268), [0.033, 0.022, 0.036], { k: 0.018 }),
      ...[1, -1].map((s) => cone('head', P(s * 0.075, -0.077, 0.2), P(s * 0.018, -0.095, 0.352), 0.006, 0.0075, { k: 0.008, sub: true })), // mouth line
      // ears: short, rounded, furry cups
      ...[1, -1].flatMap((s, i) => [cone(`ear${i}`, P(s * 0.067, 0.066, -0.04), P(s * 0.128, 0.142, -0.056), 0.026, 0.02, { k: 0.018 }),
        ell(`ear${i}`, P(s * 0.108, 0.123, -0.028), [0.014, 0.028, 0.012], { k: 0.01, sub: true })]),
      // tail
      ...chain('tail', [[0, 1.28, -0.74, 0.055], [0, 1.14, -0.865, 0.032], [0, 0.93, -0.91, 0.022], [0, 0.82, -0.91, 0.024]], { k: 0.02 }),
    ];
    for (const n of LEGS) {
      const front = n[0] === 'F'; const s = n[1] === 'L' ? 1 : -1; const [hx, hy, hz] = legs[n[0]].hip; const x = s * hx; const knee = hy - legs[n[0]].a; const ankle = knee - legs[n[0]].b; const sole = ankle - 0.13;
      if (front) {
        prims.push(cone(n, [x * 0.85, 1.17, hz - 0.03], [x, 0.9, hz], 0.115, 0.075, { k: 0.08 }), ell(n, [x * 0.95, 1.03, hz - 0.04], [0.085, 0.16, 0.12], { k: 0.08 }),
          cone(n, [x, 0.93, hz], [x, knee + 0.04, hz], 0.076, 0.048, { k: 0.035 }), ell(n, [x, knee, hz + 0.012], [0.058, 0.074, 0.062], { k: 0.03 }));
      } else {
        prims.push(ell(n, [x * 0.86, 1.09, hz - 0.01], [0.11, 0.22, 0.17], { k: 0.1 }), cone(n, [x, 1.02, hz - 0.03], [x, 0.76, hz - 0.015], 0.098, 0.055, { k: 0.06 }),
          cone(n, [x, 0.8, hz - 0.015], [x, knee + 0.03, hz], 0.062, 0.047, { k: 0.035 }), ell(n, [x, knee + 0.005, hz - 0.014], [0.052, 0.072, 0.064], { k: 0.028 }));
      }
      prims.push(cone(n, [x, knee - 0.02, hz], [x, ankle + 0.07, hz], 0.047, 0.042, { k: 0.032, sx: 0.92 }),
        ell(n, [x, ankle + 0.035, hz + 0.004], [0.051, 0.058, 0.056], { k: 0.026 }),
        cone(n, [x, ankle + 0.02, hz + 0.008], [x, ankle - 0.05, hz + 0.035], 0.045, 0.058, { k: 0.028 }),
        flat(ell(n, [x, sole + 0.042, hz + 0.043], [0.098, 0.068, 0.118], { k: 0.028 }), sole),
        ...[1, -1].map((t) => flat(ell(n, [x + t * 0.041, sole + 0.033, hz + 0.114], [0.05, 0.046, 0.058], { k: 0.012 }), sole)),
        cone(n, [x, sole + 0.085, hz + 0.155], [x, sole, hz + 0.182], 0.008, 0.015, { k: 0.01, sub: true }));
    }
    const eyeR = 0.029; const eyeAt = [0.08, 0.034, 0.096];
    const paint = (c, x, y, z, nx, ny, nz, M) => {
      c.copy(coat);
      const under = smooth((-ny - 0.15) / 0.6) * (y < 1.25 ? 1 : 0.6); c.lerp(pale, under);
      if (ny > 0.4 && y > 1.3 && z < 0.5) c.multiplyScalar(1 - 0.09 * smooth((ny - 0.4) / 0.5));
      const leg = M.FL || M.FR || M.BL || M.BR || 0;
      if (leg > 0.5 && abs(x) < 0.2 && y < 0.95) c.lerp(pale, 0.55 * smooth((0.2 - abs(x)) / 0.08));
      if (leg > 0.5) {
        const kneeY = z > 0 ? 0.55 : 0.55;
        const callus = smooth(1 - hypot((y - kneeY) / 1.3, (x - (x > 0 ? 0.2 : -0.2)) * 1.0) / 0.055) * smooth(z > 0 ? nz * 2 : -nz * 2); c.lerp(skinDark, callus * 0.75);
        const foot = smooth((0.035 - y) / 0.06); c.lerp(skinDark, foot * 0.55);
        if (ny < -0.7 && y < 0) c.lerp(skinDark, 0.9);
      }
      // face
      const hx = abs(x); const hy = y - HY; const hz = z - HZ;
      if ((M.head || M.jaw) > 0.3) {
        const muzzle = smooth((hz - 0.21) / 0.1); c.lerp(pale, muzzle * 0.55);
        c.lerp(skinDark, 0.5 * smooth((hz - 0.3) / 0.06) * smooth((-0.03 - hy) / 0.05));
        const nos = seg(hx, hy, hz, [0.017, -0.038, 0.362], [0.047, -0.022, 0.33]); c.lerp(skinDark, 0.55 * smooth((0.028 - nos) / 0.014)); c.lerp(col('#241712'), smooth((0.0145 - nos) / 0.006));
        const mouth = min(seg(hx, hy, hz, [0.075, -0.077, 0.2], [0.018, -0.095, 0.352]), seg(hx, hy, hz, [0, -0.052, 0.375], [0, -0.115, 0.34])); c.lerp(col('#4a3128'), smooth((0.014 - mouth) / 0.007));
        const eye = hypot(hx - eyeAt[0], hy - eyeAt[1], hz - eyeAt[2]); c.lerp(skinDark, 0.55 * smooth((eyeR * 2.0 - eye) / (eyeR * 0.8))); c.lerp(pale, 0.35 * smooth(1 - abs(eye - eyeR * 2.3) / (eyeR * 0.8)));
        c.lerp(coat.clone().multiplyScalar(0.72), 0.5 * smooth((hy - 0.07) / 0.04) * smooth((0.1 - hz) / 0.05));
      }
      if (M.ear0 > 0.5 || M.ear1 > 0.5) c.lerp(col('#a8766a'), smooth((nz - 0.25) / 0.4) * 0.8);
      c.multiplyScalar(1 + noise(x * 7, y * 7, z * 7) * 0.075 + noise(x * 23, y * 23, z * 23) * 0.045);
    };
    const field = this.skin(`camel${v}`, prims, {
      x: [-0.44, 0.44, 0.0145, [[-0.17, 0.17, 0.0062]]],
      y: [-0.1, 1.98, 0.0145, [[-0.08, 0.12, 0.0075], [1.54, 1.9, 0.0055]]],
      z: [-0.97, 1.33, 0.0145, [[0.88, 1.33, 0.0055]]],
    }, paint, { soft: { all: 0.022, body: 0.035, neck: 0.04, head: 0.018, jaw: 0.006, ear0: 0.008, ear1: 0.008, tail: 0.012 }, neck: (x, y, z) => smooth((z - 0.42) / 0.3), knee: 0.085, ankle: [-0.02, 0.09], top: 0.04, fade: 0.27 }, furMaterial({ tile: 0.2, tint: 0.3, sheenColor: T.pale }));

    for (const s of [1, -1]) this.eyeAt(field, s, { at: eyeAt, r: eyeR, yaw: 0.98, skin: `#${coat.clone().lerp(skinDark, 0.3).getHexString()}`, iris: ['#3b2010', '#2f2a1c', '#33202a'][v], lashes: 0.028 });

    // hair: poll tuft, throat fringe, hump crest, tail brush
    const hairMat = std(hairC, { roughness: 0.95, side: THREE.DoubleSide }); const R = rnd(5 + v);
    const on = (o, dir, far, only) => surface(field, V(...o), V(...dir), far, only);
    const poll = []; for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 0.09; const z = HZ - 0.075 + R() * 0.12; const p = on([x, HY + 0.02, z], [x * 1.5, 1, 0], 0.25); poll.push([p, V(x * 2, 0.75, -0.55), 0.032, 0.0042]); }
    locks(this.head, this.headRest, poll, hairMat, 3, 0.55);
    const throat = []; const path = [[1.13, 0.8], [1.24, 0.855], [1.36, 0.885], [1.48, 0.89], [1.58, 0.885]];
    for (let i = 0; i < 70; i++) { const u = R() * (path.length - 1.001); const a = floor(u); const k = u - a; const y = path[a][0] + (path[a + 1][0] - path[a][0]) * k; const z = path[a][1] + (path[a + 1][1] - path[a][1]) * k;
      const dir = V((R() - 0.5) * 0.9, -0.55, 0.75).normalize(); const p = surface(field, V(0, y, z), dir, 0.3, (q) => q.g === 'neck'); throat.push([p, V(dir.x * 0.3, -1, 0.15), 0.036, 0.0032]); }
    locks(this.neck, this.neck.position, throat, std(`#${coat.clone().multiplyScalar(0.94).getHexString()}`, { roughness: 1, side: THREE.DoubleSide }), 4, 0.4).castShadow = false;
    const brush = []; for (let i = 0; i < 90; i++) { const a = R() * PI * 2; const y = 0.83 + R() * 0.12; brush.push([V(cos(a) * 0.018, y, -0.91 + sin(a) * 0.018), V(cos(a) * 0.2, -1, sin(a) * 0.2 - 0.05), 0.13, 0.008]); }
    locks(this.tail, this.tail.position, brush, std(['#5a4232', '#6f6152', '#453a36'][v], { roughness: 0.9, side: THREE.DoubleSide }), 6, 0.3);

    // ---------- tack (identity colours kept) ----------
    this.blanket(field, T);
    this.packs(field, T);
    const tack = std(T.cloth[0], { roughness: 0.6 }); const gold = std('#d9b552', { roughness: 0.34, metalness: 0.8 });
    const local = (p) => p.clone().sub(this.headRest);
    const ringAt = (c, ax, ay, n, a0, a1, off, far = 0.2, only) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const d = ax.clone().multiplyScalar(cos(a)).addScaledVector(ay, sin(a)); pts.push(surface(field, c, d, far, only).addScaledVector(d, off)); } return pts; };
    const nose = ringAt(V(0, HY - 0.06, HZ + 0.2), V(1, 0, 0), V(0, cos(0.2), sin(0.2)), 28, 0, PI * 2 * 27 / 28, 0.007);
    tube(this.head, nose.map(local), 0.0095, tack, true);
    const brow = ringAt(V(0, HY + 0.02, HZ + 0.02), V(1, 0, 0), V(0, 0.82, 0.57), 16, 0.12, PI - 0.12, 0.006);
    for (const s of [1, -1]) {
      const side = [[0.0, 0], [0.012, 0.2], [0.04, 0.4], [0.062, 0.6], [0.07, 0.8], [0.055, 1]].map(([dy, u]) => {
        const z = HZ + 0.2 - 0.24 * u; const y = HY - 0.066 + 0.066 * u + dy * 0.2; return local(surface(field, V(0, y, z), V(s, -0.12 - 0.2 * u, 0), 0.25).add(V(s * 0.008, 0, 0)));
      });
      side.push(local(brow[s > 0 ? 0 : brow.length - 1])); // up to the brow band
      tube(this.head, side, 0.0085, tack);
      const ring = mesh(this.head, new THREE.TorusGeometry(0.019, 0.0048, 8, 20), gold, local(surface(field, V(0, HY - 0.072, HZ + 0.205), V(s, -0.1, 0), 0.25).add(V(s * 0.017, 0, 0))).toArray()); ring.rotation.y = s * PI / 2;
    }
    tube(this.head, brow.map(local), 0.0095, tack);
    mesh(this.head, new THREE.SphereGeometry(0.02, 16, 12), gold, local(brow[8]).toArray(), [1, 1, 0.55]);
    if (v === 0) mesh(this.head, new THREE.SphereGeometry(0.019, 16, 12), tack, local(brow[8]).add(V(0, 0.028, -0.006)).toArray(), [0.75, 1.3, 0.75]);
    const nk = V(0, 1.29, 0.868); const tan = V(0, 0.93, 0.37).normalize(); const fwd = V(1, 0, 0).cross(tan).normalize();
    const collar = ringAt(nk, V(1, 0, 0), fwd, 32, 0, PI * 2 * 31 / 32, 0.012, 0.22, (p) => p.g === 'neck').map((p) => p.sub(this.neck.position));
    tube(this.neck, collar, 0.0165, tack, true);
    for (let i = -2; i <= 2; i++) {
      const d = fwd.clone().multiplyScalar(sign(fwd.z) * cos(i * 0.42)).add(V(sin(i * 0.42), 0, 0));
      const p = surface(field, nk, d, 0.22, (q) => q.g === 'neck').addScaledVector(d, 0.036).add(V(0, -0.035, 0)).sub(this.neck.position);
      mesh(this.neck, new THREE.SphereGeometry(0.026, 16, 12), gold, p.toArray());
    }
    const ropeSide = surface(field, V(0, HY - 0.072, HZ + 0.205), V(1, -0.1, 0), 0.25).add(V(0.018, -0.018, 0));
    this.ropeFrom = new THREE.Object3D(); this.ropeFrom.position.copy(local(ropeSide)); this.head.add(this.ropeFrom);
    const ropeMat = furMaterial({ tex: 'weave', tile: 0.06, vertexColors: false, color: '#d8c69a', tint: 0.4, bump: 0.002, sheen: 0.2 });
    this.rope = Array.from({ length: 10 }, () => mesh(this.group, new THREE.CylinderGeometry(0.0105, 0.0105, 1, 8), ropeMat));
    this.ropeKnot = mesh(this.group, new THREE.SphereGeometry(0.024, 12, 9), tack); this.ropeEnd = V();
  }

  /** the striped cloth laid on the real back and hump (rays from the body axis onto the skin), with a piped hem and tassels */
  blanket(field, T, { z0 = -0.47, z1 = 0.36, open = 1.74 } = {}) {
    const NZ = 40; const NA = 56; const axisY = 1.17; const only = (p) => p.g === 'body' || LEGS.includes(p.g);
    const D = [];
    for (let i = 0; i <= NZ; i++) { D[i] = []; for (let j = 0; j <= NA; j++) { const z = z0 + (z1 - z0) * i / NZ; const a = -open + 2 * open * j / NA; const d = V(sin(a), cos(a), 0); D[i][j] = surface(field, V(0, axisY, z), d, 0.75, only).sub(V(0, axisY, z)).length(); } }
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NA; j++) { // cloth bridges hollows, never dips into them
      const around = [D[max(0, i - 1)][j], D[min(NZ, i + 1)][j], D[i][max(0, j - 1)], D[i][min(NA, j + 1)]];
      D[i][j] = max(D[i][j], around.reduce((s, x) => s + x, 0) / 4);
    }
    const P = D.map((row, i) => row.map((d, j) => {
      const z = z0 + (z1 - z0) * i / NZ; const a = -open + 2 * open * j / NA; const edge = smooth((abs(a) - 1.3) / 0.44);
      const r = d + 0.022 + 0.012 * edge + 0.006 * edge * sin(i / NZ * PI * 11);
      return V(sin(a) * r, axisY + cos(a) * r - 0.012 * edge, z);
    }));
    const nrm = P.map((row, i) => row.map((p, j) => {
      const n = P[min(NZ, i + 1)][j].clone().sub(P[max(0, i - 1)][j]).cross(P[i][min(NA, j + 1)].clone().sub(P[i][max(0, j - 1)])).normalize();
      return n.dot(V(p.x, p.y - axisY, 0)) < 0 ? n.negate() : n;
    }));
    const pos = []; const nor = []; const clr = []; const idx = []; const c = T.cloth.map((x) => col(x));
    const shade = (i, j) => { const e = min(j, NA - j); const f = min(i, NZ - i); if (e < 3 || f < 3) return c[1]; if ((e >= 6 && e < 9) || (f >= 6 && f < 8)) return c[2]; if (e >= 12 && e < 13) return c[1]; return c[0]; };
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) {
      const n = pos.length / 3; const k = shade(i + 0.5, j + 0.5);
      for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { pos.push(...P[a][b].toArray()); nor.push(...nrm[a][b].toArray()); clr.push(k.r, k.g, k.b); }
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); g.setIndex(idx);
    mesh(this.body, g, furMaterial({ tex: 'weave', tile: 0.13, tint: 0.22, bump: 0.0018, side: THREE.DoubleSide, sheen: 0.25, roughness: 0.9 }));
    const gold = std(T.cloth[1], { roughness: 0.65 });
    const rows = [P.map((r) => r[0]), P.map((r) => r[NA]), P[0], P[NZ]];
    for (const r of rows) tube(this.body, r.filter((_, i) => i % 2 === 0), 0.0115, gold);
    for (let i = 1; i < 11; i++) for (const j of [0, NA]) {
      const p = P[Math.round(i * NZ / 11)][j]; const s = j ? 1 : -1;
      mesh(this.body, new THREE.SphereGeometry(0.014, 10, 8), gold, [p.x + s * 0.006, p.y - 0.02, p.z]);
      mesh(this.body, new THREE.CylinderGeometry(0.008, 0.022, 0.065, 10), gold, [p.x + s * 0.006, p.y - 0.058, p.z]);
    }
  }

  /** v1's saddle bags, rolled rug and straps, in woven cloth, seated on the new back */
  packs(field, T) {
    const cloth = (c, tile = 0.11) => furMaterial({ tex: 'weave', tile, vertexColors: false, color: c, tint: 0.26, bump: 0.0022, sheen: 0.2, roughness: 0.9 });
    const bag = cloth(T.bag); const trim = cloth(T.cloth[1]); const roll = cloth(T.roll, 0.16); const strap = std('#75523a', { roughness: 0.7 });
    const B = this.body; const add = (m) => { B.add(m); return m; };
    for (const s of [1, -1]) {
      add(limb([[s * 0.43, 1.06, -0.3, 0.065, 0.095], [s * 0.445, 1.05, -0.14, 0.098, 0.15], [s * 0.43, 1.06, 0.06, 0.065, 0.095]], bag, 24, 8));
      add(limb([[s * 0.475, 1.15, -0.3, 0.045, 0.03], [s * 0.5, 1.152, -0.13, 0.07, 0.042], [s * 0.475, 1.15, 0.05, 0.045, 0.03]], trim, 16, 6));
      for (const [z, sx] of [[-0.353, 0.43], [0.116, 0.43]]) mesh(B, new THREE.SphereGeometry(0.018, 10, 8), bag, [s * sx, 1.06, z]);
      for (const z of [-0.337, 0.087]) mesh(B, new THREE.SphereGeometry(0.009, 8, 6), trim, [s * 0.475, 1.15, z]);
      mesh(B, new THREE.SphereGeometry(0.022, 12, 9), std('#d9b552', { roughness: 0.34, metalness: 0.8 }), [s * 0.548, 1.11, -0.13], [0.6, 1, 1]);
      for (const z of [-0.26, 0.02]) {
        const pts = [0.95, 1.2, 1.45].map((a) => surface(field, V(0, 1.17, z), V(s * sin(a), cos(a), 0), 0.75, (p) => p.g === 'body').add(V(s * sin(a) * 0.045, cos(a) * 0.045, 0)));
        pts.push(V(s * 0.445, 1.17, z)); tube(B, pts, 0.011, strap);
      }
    }
    const top = surface(field, V(0, 1.2, -0.56), V(0, 1, 0), 0.8, (p) => p.g === 'body').y;
    const g = new THREE.Group(); g.position.set(0, top + 0.108, -0.56); B.add(g);
    g.add(limb([[-0.29, -0.018, 0, 0.09], [0, 0.0, 0, 0.098], [0.29, -0.018, 0, 0.09]], roll, 24, 8));
    for (const x of [-0.17, 0.17]) mesh(g, new THREE.TorusGeometry(0.097, 0.012, 8, 32), strap, [x, -0.006, 0]).rotation.y = PI / 2;
    for (const e of [-1, 1]) { // the rolled end: the cloth's spiral
      mesh(g, new THREE.SphereGeometry(0.07, 20, 14), roll, [e * 0.327, -0.018, 0], [0.55, 1, 1]);
      tube(g, Array.from({ length: 40 }, (_, i) => { const a = i / 39 * PI * 5; const r = 0.008 + 0.05 * i / 39; return V(e * (0.368 - 0.012 * (i / 39) ** 2), -0.018 + sin(a) * r, cos(a) * r); }), 0.0042, trim);
    }
  }

  // =================================================================================================== donkey
  donkey() {
    Object.assign(this, { length: 1.3, radius: 0.27, stride: 0.46, lift: 0.065, bob: 0.01, headTop: 1.12, pivotY: 0.66, span: 0.33, look: { neck: 0, lid: 0.1, tilt: 0 } });
    const coat = col('#958e86'); const pale = col('#e8e2d8'); const dark = col('#463d38'); const skinDark = col('#4a403c');
    const HY = 1.02; const HZ = 0.56; const P = (x, y, z) => [x, HY + y, HZ + z];
    const legs = { F: { hip: [0.13, 0.62, 0.26], a: 0.29, b: 0.29, c: 0.09, pz: 0.008 }, B: { hip: [0.135, 0.65, -0.32], a: 0.31, b: 0.3, c: 0.09, pz: 0.008 } };
    const horn = new THREE.MeshPhysicalMaterial({ color: '#3a322d', roughness: 0.42, clearcoat: 0.4 });
    for (const k of ['F', 'B']) Object.assign(legs[k], { upper: () => {}, lower: () => {}, foot: (g, c, pz) => {
      // a real hoof: sloping wall, flat sole on the ground
      const geo = new THREE.CylinderGeometry(0.036, 0.05, 0.056, 32, 3); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); const u = 0.5 - y / 0.056; if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + 0.28 * u)); }
      geo.computeVertexNormals(); mesh(g, geo, horn, [0, -c + 0.028, pz + 0.004]);
    } });
    this.bones({ neck: [0, 0.74, 0.36], head: [0, 0.28, 0.2], tail: [0, 0.76, -0.56], jaw: [0, -0.095, 0.08], ear: [0.056, 0.075, -0.022], legs });

    const prims = [
      ell('body', [0, 0.66, 0.2], [0.195, 0.228, 0.23], { k: 0.09 }), ell('body', [0, 0.625, -0.06], [0.22, 0.212, 0.3], { k: 0.1 }),
      ell('body', [0, 0.69, -0.33], [0.19, 0.19, 0.24], { k: 0.08 }), ell('body', [0, 0.82, 0.19], [0.06, 0.07, 0.14], { k: 0.08 }),
      ...[1, -1].map((s) => ell('body', [s * 0.09, 0.8, -0.34], [0.055, 0.06, 0.1], { k: 0.07 })),
      ...chain('neck', [[0, 0.68, 0.32, 0.128], [0, 0.82, 0.43, 0.094], [0, 0.94, 0.51, 0.074], [0, 1.02, 0.55, 0.067]], { k: 0.055, sx: 0.8 }),
      ell('head', P(0, 0.012, 0.004), [0.083, 0.083, 0.09], { k: 0.03 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.052, 0.046, 0.052), [0.03, 0.024, 0.044], { k: 0.022 })),
      ...[1, -1].map((s) => ell('head', P(s * 0.038, -0.034, 0.038), [0.042, 0.065, 0.074], { k: 0.028 })),
      cone('head', P(0, -0.002, 0.052), P(0, -0.07, 0.212), 0.061, 0.046, { k: 0.03 }),
      ell('head', P(0, -0.074, 0.222), [0.062, 0.055, 0.056], { k: 0.022 }),
      ...[1, -1].map((s) => cone('head', P(s * 0.02, -0.056, 0.266), P(s * 0.05, -0.04, 0.238), 0.018, 0.015, { k: 0.012 })),
      ...[1, -1].map((s) => cone('head', P(s * 0.027, -0.057, 0.289), P(s * 0.046, -0.04, 0.27), 0.01, 0.0075, { k: 0.007, sub: true })),
      cone('jaw', P(0, -0.075, 0.05), P(0, -0.115, 0.19), 0.038, 0.027, { k: 0.018 }), ell('jaw', P(0, -0.114, 0.214), [0.034, 0.022, 0.032], { k: 0.016 }),
      ...[1, -1].map((s) => cone('head', P(s * 0.062, -0.092, 0.182), P(s * 0.012, -0.104, 0.28), 0.0055, 0.007, { k: 0.007, sub: true })),
      // tall ears: a flattened leaf with a hollow front
      ...[1, -1].flatMap((s, i) => [
        cone(`ear${i}`, P(s * 0.052, 0.07, -0.02), P(s * 0.084, 0.17, -0.032), 0.025, 0.04, { k: 0.016, sx: 1.0 }), cone(`ear${i}`, P(s * 0.084, 0.17, -0.032), P(s * 0.106, 0.292, -0.046), 0.04, 0.01, { k: 0.014 }),
        cone(`ear${i}`, P(s * 0.077, 0.13, 0.01), P(s * 0.101, 0.262, -0.022), 0.022, 0.01, { k: 0.008, sub: true })]),
      ...chain('tail', [[0, 0.77, -0.54, 0.034], [0, 0.68, -0.6, 0.022], [0, 0.5, -0.625, 0.016], [0, 0.44, -0.625, 0.018]], { k: 0.016 }),
    ];
    for (const n of LEGS) {
      const front = n[0] === 'F'; const s = n[1] === 'L' ? 1 : -1; const L = legs[n[0]]; const [hx, hy, hz] = L.hip; const x = s * hx; const knee = hy - L.a; const ankle = knee - L.b;
      if (front) prims.push(cone(n, [x * 0.85, 0.7, hz - 0.02], [x, 0.5, hz], 0.078, 0.048, { k: 0.055 }), cone(n, [x, 0.53, hz], [x, knee + 0.02, hz], 0.046, 0.029, { k: 0.02 }));
      else prims.push(ell(n, [x * 0.82, 0.65, hz - 0.005], [0.078, 0.13, 0.11], { k: 0.065 }), cone(n, [x, 0.6, hz - 0.02], [x, 0.44, hz - 0.012], 0.066, 0.036, { k: 0.035 }), cone(n, [x, 0.46, hz - 0.012], [x, knee + 0.015, hz], 0.04, 0.027, { k: 0.018 }));
      prims.push(ell(n, [x, knee, hz + (front ? 0.004 : -0.008)], [0.036, 0.046, 0.04], { k: 0.018 }), cone(n, [x, knee - 0.01, hz], [x, ankle + 0.04, hz], 0.026, 0.023, { k: 0.018 }),
        ell(n, [x, ankle + 0.022, hz], [0.033, 0.036, 0.035], { k: 0.016 }), cone(n, [x, ankle + 0.015, hz + 0.003], [x, ankle - 0.04, hz + 0.01], 0.028, 0.036, { k: 0.014 }));
    }
    const eyeR = 0.0235; const eyeAt = [0.068, 0.028, 0.068];
    const paint = (c, x, y, z, nx, ny, nz, M) => {
      c.copy(coat);
      c.lerp(pale, smooth((-ny - 0.25) / 0.5) * (y < 0.72 ? 0.95 : 0.35));
      const leg = M.FL || M.FR || M.BL || M.BR || 0;
      if (leg > 0.5) {
        if (abs(x) < 0.13 && y < 0.55) c.lerp(pale, 0.7 * smooth((0.13 - abs(x)) / 0.05));
        if (y > 0.06 && y < 0.3) c.lerp(dark, 0.16 * smooth(sin(y * 130) * 2.4 - 1.2) * smooth((0.3 - y) / 0.06));
        c.lerp(dark, 0.5 * smooth((0.045 - y) / 0.04));
      }
      // dorsal stripe and shoulder cross
      if (ny > 0.35 && (M.body || M.neck || M.tail) > 0.3) c.lerp(dark, 0.85 * smooth((0.028 - abs(x)) / 0.014) * smooth((ny - 0.35) / 0.3));
      if ((M.body || M.FL || M.FR) && y > 0.62 && z < 0.34) c.lerp(dark, 0.45 * smooth((0.026 - abs(z - 0.19 - (y - 0.85) * 0.08)) / 0.022) * smooth((y - 0.74) / 0.1));
      const hx = abs(x); const hy = y - HY; const hz = z - HZ;
      if ((M.head || M.jaw) > 0.3) {
        c.lerp(pale, smooth((hz - 0.155 + hy * 0.15) / 0.04));
        c.lerp(skinDark, 0.75 * smooth((hz - 0.265) / 0.035) * smooth((-0.052 - hy) / 0.025) * smooth((hy + 0.11) / 0.02));
        const nos = seg(hx, hy, hz, [0.027, -0.056, 0.285], [0.046, -0.04, 0.265]); c.lerp(skinDark, 0.7 * smooth((0.028 - nos) / 0.012)); c.lerp(col('#1d1512'), smooth((0.015 - nos) / 0.005));
        const mouth = seg(hx, hy, hz, [0.062, -0.092, 0.182], [0.012, -0.104, 0.28]); c.lerp(col('#2e221e'), smooth((0.012 - mouth) / 0.006));
        const eye = hypot(hx - eyeAt[0], hy - eyeAt[1], hz - eyeAt[2]); c.lerp(pale, 0.95 * smooth((eyeR * 2.7 - eye) / (eyeR * 0.8))); c.lerp(dark, 0.55 * smooth((eyeR * 1.35 - eye) / (eyeR * 0.3)));
        c.lerp(col('#7d746c'), 0.6 * smooth((hy - 0.05) / 0.035) * smooth((0.05 - hz) / 0.03));
      }
      if (M.ear0 > 0.5 || M.ear1 > 0.5) { // dark rim and tip, pale hollow: measured across the ear, not in depth
        const s = x > 0 ? 1 : -1; const u = hy < 0.17 ? clamp((hy - 0.07) / 0.1) : clamp((hy - 0.17) / 0.122);
        const mid = s * (hy < 0.17 ? 0.052 + 0.032 * u : 0.084 + 0.022 * u); const wide = hy < 0.17 ? 0.025 + 0.015 * u : 0.04 - 0.03 * u;
        const across = abs(x - mid) / wide; c.copy(coat);
        if (nz > -0.1) { c.lerp(col('#d9ccbf'), smooth((0.75 - across) / 0.25) * smooth((hy - 0.095) / 0.03)); c.lerp(dark, smooth((across - 0.72) / 0.2) * smooth((hy - 0.12) / 0.05)); }
        c.lerp(dark, smooth((hy - 0.243) / 0.03));
      }
      c.multiplyScalar(1 + noise(x * 12, y * 12, z * 12) * 0.085 + noise(x * 40, y * 40, z * 40) * 0.05);
    };
    const field = this.skin('donkey', prims, {
      x: [-0.28, 0.28, 0.0095, [[-0.13, 0.13, 0.0048]]],
      y: [-0.09, 1.34, 0.0095, [[-0.07, 0.08, 0.005], [0.86, 1.34, 0.0045]]],
      z: [-0.68, 0.9, 0.0095, [[0.52, 0.9, 0.0042]]],
    }, paint, { soft: { all: 0.014, body: 0.022, neck: 0.025, head: 0.012, jaw: 0.0045, ear0: 0.006, ear1: 0.006, tail: 0.008 }, neck: (x, y, z) => smooth((z - 0.3) / 0.18), knee: 0.05, ankle: [-0.015, 0.055], top: 0.02, fade: 0.17 }, furMaterial({ tile: 0.13, tint: 0.34, bump: 0.0017, sheenColor: '#d6d0c8' }));

    for (const s of [1, -1]) this.eyeAt(field, s, { at: eyeAt, r: eyeR, yaw: 0.92, skin: '#7d736b', iris: '#321c10', lashes: 0.014 });

    // upright mane, forelock, tail brush
    const R = rnd(31); const hair = std('#3f3631', { roughness: 0.92, side: THREE.DoubleSide }); const hair2 = std('#776c62', { roughness: 0.92, side: THREE.DoubleSide });
    const crest = [[0.83, 0.27], [0.92, 0.38], [1.0, 0.455], [1.075, 0.52]];
    const mane = [[], []];
    for (let i = 0; i < 560; i++) { const u = R() * (crest.length - 1.001); const a = floor(u); const k = u - a; const y = crest[a][0] + (crest[a + 1][0] - crest[a][0]) * k - 0.03; const z = crest[a][1] + (crest[a + 1][1] - crest[a][1]) * k + 0.03;
      const x = (R() - 0.5) * 0.028; const p = surface(field, V(x, y, z), V(0, 0.75, -0.66), 0.2, (q) => q.g === 'neck' || q.g === 'body'); mane[R() < 0.72 ? 0 : 1].push([p, V(x * 4, 0.82, -0.5), 0.06 * (0.65 + 0.35 * sin(PI * u / 3)), 0.0044]); }
    locks(this.neck, this.neck.position, mane[0], hair, 8, 0.22); locks(this.neck, this.neck.position, mane[1], hair2, 9, 0.22);
    const fore = []; for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 0.05; const z = HZ - 0.035 + R() * 0.055; const p = surface(field, V(x, HY, z), V(x, 1, 0), 0.2, (q) => q.g === 'head'); fore.push([p, V(x * 3, 0.85, 0.35), 0.036, 0.0046]); }
    locks(this.head, this.headRest, fore, hair, 10, 0.4);
    const brush = []; for (let i = 0; i < 90; i++) { const a = R() * PI * 2; brush.push([V(cos(a) * 0.012, 0.44 + R() * 0.09, -0.625 + sin(a) * 0.012), V(cos(a) * 0.16, -1, sin(a) * 0.16), 0.11, 0.0065]); }
    locks(this.tail, this.tail.position, brush, hair, 11, 0.3);

    // simple rope halter
    const rope = furMaterial({ tex: 'weave', tile: 0.05, vertexColors: false, color: '#a9653f', tint: 0.4, bump: 0.002, sheen: 0.2 });
    const local = (p) => p.clone().sub(this.headRest);
    const nose = []; const axisP = V(0, HY - 0.072, HZ + 0.165); const up = V(0, cos(0.35), sin(0.35));
    for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; const d = V(cos(a), 0, 0).addScaledVector(up, sin(a)); nose.push(local(surface(field, axisP, d, 0.2).addScaledVector(d, 0.006))); }
    tube(this.head, nose, 0.0072, rope, true);
    const strap = (s) => [0, 0.25, 0.5, 0.75, 1].map((u) => { const z = HZ + 0.163 - 0.19 * u; const y = HY - 0.075 + 0.09 * u; return local(surface(field, V(0, y, z), V(s, -0.1, 0), 0.22).add(V(s * 0.006, 0, 0))); });
    tube(this.head, strap(1), 0.0065, rope); tube(this.head, strap(-1), 0.0065, rope);
    const poll = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; const d = V(cos(a), sin(a) * 0.93, -sin(a) * 0.3); poll.push(local(surface(field, V(0, HY + 0.012, HZ - 0.022), d, 0.22, (q) => q.g === 'head').addScaledVector(d, 0.006))); }
    tube(this.head, poll, 0.0065, rope);
  }

  // =================================================================================================== lamb
  lamb() {
    Object.assign(this, { length: 0.48, radius: 0.16, stride: 0.2, lift: 0.03, bob: 0.006, headTop: 0.46, pivotY: 0.22, span: 0.12, look: { neck: 0, lid: 0, tilt: 0.08 } });
    const wool = col('#f4efe4'); const skinC = col('#e9ddca'); const pink = col('#d69a92');
    const HY = 0.355; const HZ = 0.16; const P = (x, y, z) => [x, HY + y, HZ + z];
    const legs = {}; for (const k of ['F', 'B']) legs[k] = { hip: [0.058, 0.18, k === 'F' ? 0.055 : -0.105], a: 0.087, b: 0.085, c: 0.028, pz: 0.004 };
    const horn = new THREE.MeshPhysicalMaterial({ color: '#4a3b34', roughness: 0.4, clearcoat: 0.4 });
    for (const k of ['F', 'B']) Object.assign(legs[k], { upper: () => {}, lower: () => {}, foot: (g, c, pz) => {
      for (const s of [1, -1]) { const geo = new THREE.CylinderGeometry(0.0085, 0.0118, 0.026, 16); mesh(g, geo, horn, [s * 0.0095, -c + 0.013, pz + 0.004], [1, 1, 1.45]); } // cloven
    } });
    this.bones({ neck: [0, 0.28, 0.085], head: [0, 0.075, 0.075], tail: [0, 0.27, -0.19], jaw: [0, -0.043, 0.04], ear: [0.046, 0.022, -0.016], legs });

    const prims = [ell('body', [0, 0.245, -0.035], [0.098, 0.088, 0.132], { k: 0.02 })];
    const R = rnd(29); // wool in clustered locks: soft lumps on the trunk, neck and crown
    const lumps = (g, n, c, r, size, turn = 0) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n; const rr = sqrt(1 - y * y); const a = i * 2.39996 + turn; const s = size * (0.82 + R() * 0.38); prims.push(ell(g, [c[0] + cos(a) * rr * r[0], c[1] + y * r[1], c[2] + sin(a) * rr * r[2]], [s, s, s], { k: 0.01 })); } };
    lumps('body', 62, [0, 0.247, -0.035], [0.092, 0.083, 0.128], 0.031);
    lumps('body', 190, [0, 0.247, -0.035], [0.112, 0.102, 0.15], 0.0135, 0.7);
    prims.push(cone('neck', [0, 0.26, 0.07], [0, 0.34, 0.14], 0.05, 0.036, { k: 0.02 }));
    lumps('neck', 14, [0, 0.296, 0.09], [0.038, 0.045, 0.028], 0.022, 1.1);
    prims.push(
      // face: smooth and bare
      ell('head', P(0, 0.004, -0.002), [0.052, 0.052, 0.055], { k: 0.018 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.028, 0.02, 0.026), [0.022, 0.018, 0.026], { k: 0.012 })),
      ...[1, -1].map((s) => ell('head', P(s * 0.022, -0.022, 0.022), [0.028, 0.035, 0.04], { k: 0.015 })),
      cone('head', P(0, 0.0, 0.028), P(0, -0.026, 0.083), 0.036, 0.024, { k: 0.018 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.01, -0.031, 0.091), [0.017, 0.016, 0.017], { k: 0.008 })),
      ...[1, -1].map((s) => cone('head', P(s * 0.006, -0.028, 0.11), P(s * 0.017, -0.017, 0.102), 0.0032, 0.0026, { k: 0.003, sub: true })),
      cone('head', P(0, -0.027, 0.111), P(0, -0.042, 0.105), 0.0017, 0.002, { k: 0.003, sub: true }),
      cone('jaw', P(0, -0.035, 0.028), P(0, -0.052, 0.078), 0.02, 0.012, { k: 0.008 }),
      ...[1, -1].map((s) => cone('head', P(s * 0.026, -0.042, 0.062), P(s * 0.001, -0.043, 0.108), 0.0026, 0.0028, { k: 0.003, sub: true })),
      // leaf ears held out to the side
      ...[1, -1].flatMap((s, i) => [cone(`ear${i}`, P(s * 0.042, 0.022, -0.016), P(s * 0.084, 0.018, -0.02), 0.012, 0.022, { k: 0.01 }), cone(`ear${i}`, P(s * 0.084, 0.018, -0.02), P(s * 0.128, 0.004, -0.022), 0.022, 0.005, { k: 0.008 }),
        cone(`ear${i}`, P(s * 0.068, 0.017, 0.004), P(s * 0.114, 0.007, -0.006), 0.012, 0.005, { k: 0.004, sub: true })]),
      cone('tail', [0, 0.272, -0.17], [0, 0.222, -0.215], 0.026, 0.018, { k: 0.012 }),
    );
    lumps('tail', 8, [0, 0.245, -0.195], [0.014, 0.028, 0.014], 0.016, 0.4);
    for (const [x, y, z, r] of [[0, 0.054, -0.006, 0.022], [0.022, 0.046, -0.014, 0.019], [-0.022, 0.046, -0.014, 0.019], [0, 0.038, -0.042, 0.024], [0.028, 0.018, -0.044, 0.022], [-0.028, 0.018, -0.044, 0.022], [0, 0.055, -0.026, 0.02], [0.014, 0.057, 0.008, 0.015], [-0.014, 0.057, 0.008, 0.015], [0, -0.008, -0.046, 0.025]]) prims.push(ell('head', P(x, y, z), [r, r, r], { k: 0.007, wool: true }));
    for (const n of LEGS) {
      const s = n[1] === 'L' ? 1 : -1; const L = legs[n[0]]; const [hx, hy, hz] = L.hip; const x = s * hx; const knee = hy - L.a; const ankle = knee - L.b;
      prims.push(cone(n, [x * 0.8, hy + 0.035, hz], [x, hy - 0.035, hz], 0.038, 0.024, { k: 0.02 }), cone(n, [x, hy - 0.02, hz], [x, knee, hz], 0.023, 0.017, { k: 0.012 }),
        ell(n, [x, knee, hz + 0.001], [0.0168, 0.019, 0.0176], { k: 0.012 }), cone(n, [x, knee, hz], [x, ankle + 0.01, hz], 0.0155, 0.0145, { k: 0.01 }), ell(n, [x, ankle + 0.005, hz + 0.002], [0.0162, 0.014, 0.017], { k: 0.01 }),
        flat(cone(n, [x, ankle + 0.006, hz + 0.003], [x, ankle - 0.004, hz + 0.004], 0.015, 0.0166, { k: 0.006 }), ankle - 0.008));
    }
    const headWool = prims.filter((p) => p.wool);
    const eyeR = 0.0128; const eyeAt = [0.038, 0.01, 0.036];
    const paint = (c, x, y, z, nx, ny, nz, M) => {
      const hx = abs(x); const hy = y - HY; const hz = z - HZ; const head = (M.head || 0) + (M.jaw || 0) + (M.ear0 || 0) + (M.ear1 || 0);
      let bare = 0;
      if (head > 0.4) bare = headWool.reduce((m, p) => min(m, p.f(x, y, z)), 1) > 0.0022 ? 1 : 0;
      const leg = M.FL || M.FR || M.BL || M.BR || 0; if (leg > 0.5) bare = smooth((0.138 - y) / 0.022);
      c.copy(wool).lerp(skinC, bare);
      if (head > 0.4 && bare) {
        c.lerp(pink, 0.55 * smooth((hz - 0.092) / 0.012) * smooth((-0.012 - hy) / 0.014));
        const nos = seg(hx, hy, hz, [0.006, -0.028, 0.108], [0.017, -0.017, 0.1]); c.lerp(col('#9a665c'), 0.85 * smooth((0.0048 - nos) / 0.0025));
        const mouth = min(seg(hx, hy, hz, [0.026, -0.042, 0.062], [0.001, -0.043, 0.108]), seg(hx, hy, hz, [0, -0.027, 0.111], [0, -0.042, 0.105])); c.lerp(col('#a0706a'), 0.8 * smooth((0.0048 - mouth) / 0.0025));
        const eye = hypot(hx - eyeAt[0], hy - eyeAt[1], hz - eyeAt[2]); c.lerp(col('#b49282'), 0.6 * smooth((eyeR * 1.9 - eye) / (eyeR * 0.7)));
        if (M.ear0 > 0.5 || M.ear1 > 0.5) c.lerp(pink, smooth((nz - 0.2) / 0.4) * 0.85);
      }
      c.multiplyScalar(1 + noise(x * 45, y * 45, z * 45) * (bare ? 0.025 : 0.05));
      geoWool.push(1 - bare);
    };
    const geoWool = [];
    const mat = furMaterial({ tex: 'wool', tile: 0.085, tint: 0.2, bump: 0.0024, sheen: 0.55, sheenColor: '#fffdf8' });
    const inner = mat.onBeforeCompile; // the curl map fades out on the bare face and legs
    mat.onBeforeCompile = (s) => {
      inner(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float woolK; varying float vWool;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWool = woolK;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWool;').replace('diffuseColor.rgb *= 1.0 + (furH - 0.5) * furTint * 2.0;', 'furH = mix(0.5, furH, 0.12 + 0.88 * vWool); diffuseColor.rgb *= 1.0 + (furH - 0.5) * furTint * 2.0;');
    };
    mat.customProgramCacheKey = () => 'kings2wool';
    const field = this.skin('lamb', prims, {
      x: [-0.16, 0.16, 0.0045, [[-0.07, 0.07, 0.0028]]],
      y: [-0.04, 0.47, 0.0045, [[-0.03, 0.04, 0.0025], [0.29, 0.44, 0.0022]]],
      z: [-0.26, 0.29, 0.0045, [[0.17, 0.29, 0.0021]]],
    }, paint, { soft: { all: 0.007, body: 0.012, neck: 0.012, head: 0.007, jaw: 0.0025, ear0: 0.003, ear1: 0.003, tail: 0.005 }, neck: (x, y, z) => smooth((z - 0.05) / 0.09), knee: 0.018, ankle: [-0.006, 0.02], top: 0.02, fade: 0.06 }, mat);
    if (geoWool.length) this.skinMesh.geometry.setAttribute('woolK', new THREE.Float32BufferAttribute(geoWool, 1));

    for (const s of [1, -1]) this.eyeAt(field, s, { at: eyeAt, r: eyeR, yaw: 0.78, skin: '#d9c7b2', rim: '#5a3d33', iris: '#4a2c16', slot: true, lashes: 0.006 });
  }
}
function sign(x) { return x < 0 ? -1 : 1; }
Beast.cache = {};

/** Ep 55 v4 (user: faces too mature for a kids' show): a slightly bigger head, big open eyes, no heavy or sleepy lids. */
export class SoftBeast extends Beast {
  constructor(kind, variant) {
    super(kind, variant);
    this.look = { ...this.look, lid: (this.look.lid || 0) * 0.15 };
    this.head.scale.setScalar(1.08);
  }
}
SoftBeast.prototype.soft = true;

/** Ep 55 v6 (user: less real, slightly more cartoon): a bigger head and big white eyes. */
export class ToonBeast extends SoftBeast {
  constructor(kind, variant) {
    super(kind, variant);
    this.head.scale.setScalar(1.22);
  }
}
ToonBeast.prototype.toon = true;
