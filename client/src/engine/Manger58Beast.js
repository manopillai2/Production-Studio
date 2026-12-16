// Episode 58 "Away in a Manger": the little lamb and the gentle cow. Built on Kings2Beast.js (not edited): the same smooth-union
// distance field, surface-net mesh, skinned to the v1 pose groups (body, neck, head, jaw, ears, tail, hips/knees/feet) with the
// v1 leg IK, so hooves stay planted to the distance walked. Drawn style (CAST-02, toon eyes): smooth animals, no fur hairs.
// Own here: the ivory lamb, the new cow, and the state-driven wrapper (setState/pose/headPoint/nosePoint/bounds).
import * as THREE from 'three';
import { Beast as Kings2 } from './Kings2Beast.js';

const { PI, sin, cos, max, min, abs, sqrt, exp, floor, hypot, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const col = (c) => new THREE.Color(c);
const LEGS = ['FL', 'FR', 'BL', 'BR'];

// ---------------------------------------------------------------- distance-field parts (copies of the Kings2Beast helpers)
function ell(g, c, r, o = {}) {
  const [cx, cy, cz] = c; const [rx, ry, rz] = r; const ct = cos(o.tilt || 0); const st = sin(o.tilt || 0); const R = max(rx, ry, rz);
  const f = (x, y, z) => {
    const px = x - cx; let py = y - cy; let pz = z - cz; if (st) { const a = py * ct + pz * st; pz = -py * st + pz * ct; py = a; }
    const k0 = hypot(px / rx, py / ry, pz / rz); const k1 = hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  };
  return { g, f, box: [cx - R, cy - R, cz - R, cx + R, cy + R, cz + R], k: o.k ?? 0.02, ...o };
}
function cone(g, a, b, ra, rb, o = {}) {
  const sx = o.sx || 1; const x0 = a[0]; const ay = a[1]; const az = a[2];
  const bx = (b[0] - x0) / sx; const by = b[1] - ay; const bz = b[2] - az; const L2 = bx * bx + by * by + bz * bz || 1e-9;
  const f = (x, y, z) => {
    const px = (x - x0) / sx; const py = y - ay; const pz = z - az;
    const t = clamp((px * bx + py * by + pz * bz) / L2);
    return (hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)) * min(1, sx);
  };
  const R = max(ra, rb) * max(1, sx);
  return { g, f, box: [min(a[0], b[0]) - R, min(a[1], b[1]) - R, min(a[2], b[2]) - R, max(a[0], b[0]) + R, max(a[1], b[1]) + R, max(a[2], b[2]) + R], k: o.k ?? 0.02, ...o };
}
const chain = (g, pts, o) => pts.slice(1).map((p, i) => cone(g, pts[i], p, pts[i][3], p[3], o));
const flat = (p, y0) => { const f = p.f; p.f = (x, y, z) => max(f(x, y, z), y0 - y); return p; };
const hash = (i, j, k) => { const q = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return (q - floor(q)) * 2 - 1; };
function noise(x, y, z) {
  const i = floor(x); const j = floor(y); const k = floor(z); const u = smooth(x - i); const v = smooth(y - j); const w = smooth(z - k);
  const l = (a, b, t) => a + (b - a) * t; const face = (dk) => l(l(hash(i, j, k + dk), hash(i + 1, j, k + dk), u), l(hash(i, j + 1, k + dk), hash(i + 1, j + 1, k + dk), u), v);
  return l(face(0), face(1), w);
}
function seg(x, y, z, a, b) {
  const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const px = x - a[0]; const py = y - a[1]; const pz = z - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * t, py - by * t, pz - bz * t);
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
function mesh(parent, geo, mat, pos, scale) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }

/** tileable strokes (fur / wool curls), grey 0..1: the same maps as Kings2Beast, shared by the hide and the fleece */
const texCache = {};
function furTexture(kind) {
  if (texCache[kind]) return texCache[kind];
  const N = 256; const A = new Float32Array(N * N).fill(0.5); const R = rnd(kind === 'wool' ? 91 : 53);
  const dot = (x, y, v, a) => { const i = ((Math.round(x) % N) + N) % N; const j = ((Math.round(y) % N) + N) % N; A[j * N + i] += (v - A[j * N + i]) * a; };
  if (kind === 'fur') {
    for (let s = 0; s < 5200; s++) { const x = R() * N; const y = R() * N; const len = 9 + R() * 17; const bend = (R() - 0.5) * 0.45; const v = R() < 0.5 ? 0.12 : 0.9;
      for (let t = 0; t < len; t++) { const u = t / len; const px = x + bend * t; const a = 0.75 * sin(PI * (0.08 + 0.84 * u)); dot(px, y + t, v, a); dot(px + 1, y + t, v, a * 0.4); } }
  } else {
    for (let s = 0; s < 1100; s++) { const x = R() * N; const y = R() * N; const r = 3 + R() * 5; const a0 = R() * 6.28; const v = R() < 0.5 ? 0.2 : 0.95;
      for (let t = 0; t < 30; t++) { const a = a0 + t * 0.17; dot(x + cos(a) * r, y + sin(a) * r, v, 0.7); dot(x + cos(a) * (r + 1), y + sin(a) * (r + 1), v, 0.35); } }
  }
  const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const v = Math.round(clamp(A[i]) * 255); d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return (texCache[kind] = t);
}
/** physical material + stroke map laid on in the rest pose (same shader hook as Kings2Beast.furMaterial, own cache key) */
function furMaterial({ tex = 'fur', tile = 0.2, tint = 0.34, bump = 0.0022, sheen = 0.45, sheenColor = '#f4f1ec', roughness = 0.93 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness, metalness: 0, sheen, sheenRoughness: 0.6, sheenColor: col(sheenColor), specularIntensity: 0.3 });
  const uni = { furMap: { value: furTexture(tex) }, furScale: { value: 1 / tile }, furTint: { value: tint }, furBump: { value: bump } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vRestN = normal;');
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
  m.customProgramCacheKey = () => 'manger58fur';
  return m;
}

let BUILDING = null; // which kind the base constructor is building (cow rides on the donkey slot of the v1 constructor)

/** ToonBeast-style animal (big round eyes, soft head) with the ivory lamb and the cow. kind: 'lamb' | 'cow' */
export class Beast58 extends Kings2 {
  constructor(kind) {
    BUILDING = kind;
    super(kind === 'cow' ? 'donkey' : kind, 0);
    this.kind = kind; this.head.scale.setScalar(kind === 'cow' ? 1.12 : 1.2);
    this.pose({ pos: V(), heading: 0, walk: 0, walkK: 0, t: 0 });
  }

  donkey() { if (BUILDING === 'cow') this.cow(); else super.donkey(); }

  // =================================================================================================== cow
  cow() {
    Object.assign(this, { length: 1.85, radius: 0.5, stride: 0.72, lift: 0.07, bob: 0.012, headTop: 1.3, pivotY: 0.8, span: 0.5, look: { neck: 0, lid: 0, tilt: 0.04 } });
    const coat = col('#8b5836'); const coatDark = col('#74472b'); const cream = col('#f1e4cc'); const pink = col('#e8aaa0'); const hoofC = col('#4b3a31');
    const HY = 1.02; const HZ = 0.98; const P = (x, y, z) => [x, HY + y, HZ + z];
    const legs = {
      F: { hip: [0.19, 0.84, 0.5], a: 0.4, b: 0.38, c: 0.09, pz: 0.01 },
      B: { hip: [0.19, 0.87, -0.56], a: 0.42, b: 0.39, c: 0.09, pz: 0.01 },
    };
    const horn = new THREE.MeshPhysicalMaterial({ color: '#3d2f28', roughness: 0.45, clearcoat: 0.3 });
    for (const k of ['F', 'B']) Object.assign(legs[k], { upper: () => {}, lower: () => {}, foot: (g, c, pz) => {
      for (const s of [1, -1]) { const geo = new THREE.CylinderGeometry(0.036, 0.05, 0.06, 20); mesh(g, geo, horn, [s * 0.03, -c + 0.03, pz + 0.025], [0.92, 1, 1.45]); } // two halves of a cloven hoof
    } });
    this.bones({ neck: [0, 0.96, 0.48], head: [0, 0.06, 0.5], tail: [0, 1.0, -0.8], jaw: [0, -0.1, 0.08], ear: [0.1, 0.07, -0.04], legs });

    const prims = [
      ell('body', [0, 0.8, 0.3], [0.31, 0.33, 0.36], { k: 0.12 }), ell('body', [0, 0.8, -0.08], [0.34, 0.31, 0.5], { k: 0.13 }),
      ell('body', [0, 0.88, -0.5], [0.3, 0.3, 0.3], { k: 0.12 }), ell('body', [0, 0.98, 0.36], [0.13, 0.15, 0.2], { k: 0.1 }),
      ell('body', [0, 0.6, -0.05], [0.26, 0.13, 0.42], { k: 0.1 }), ell('body', [0, 0.7, 0.58], [0.16, 0.2, 0.16], { k: 0.1 }), // belly, dewlap
      ...[1, -1].map((s) => ell('body', [s * 0.17, 1.12, -0.6], [0.07, 0.07, 0.1], { k: 0.08 })),
      ...chain('neck', [[0, 0.96, 0.46, 0.22], [0, 1.0, 0.7, 0.2], [0, 1.03, 0.9, 0.17], [0, 1.03, 0.98, 0.15]], { k: 0.07, sx: 0.9 }),
      // head: broad skull, soft cheeks, deep muzzle, rounded lips (polled: no horns)
      ell('head', P(0, 0.03, 0.0), [0.13, 0.135, 0.15], { k: 0.04 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.08, 0.08, 0.04), [0.05, 0.04, 0.06], { k: 0.03 })),
      ...[1, -1].map((s) => ell('head', P(s * 0.07, -0.05, 0.06), [0.07, 0.085, 0.1], { k: 0.04 })),
      cone('head', P(0, 0.0, 0.08), P(0, -0.1, 0.2), 0.11, 0.095, { k: 0.04, sx: 1.05 }),
      ell('head', P(0, -0.115, 0.23), [0.093, 0.068, 0.072], { k: 0.03 }),
      ell('head', P(0, 0.115, -0.015), [0.05, 0.04, 0.05], { k: 0.03 }), // soft poll tuft (head only)
      ...[1, -1].map((s) => cone('head', P(s * 0.036, -0.105, 0.292), P(s * 0.052, -0.094, 0.27), 0.0085, 0.007, { k: 0.008, sub: true })), // nostrils
      cone('head', P(-0.06, -0.15, 0.2), P(0.06, -0.15, 0.2), 0.0045, 0.0045, { k: 0.006, sub: true }), // lip line
      cone('jaw', P(0, -0.11, 0.05), P(0, -0.145, 0.19), 0.06, 0.05, { k: 0.025, sx: 1.05 }), ell('jaw', P(0, -0.152, 0.215), [0.055, 0.033, 0.042], { k: 0.02 }),
      // ears: soft leaves held out and a little down
      ...[1, -1].flatMap((s, i) => [cone(`ear${i}`, P(s * 0.1, 0.09, -0.05), P(s * 0.18, 0.085, -0.06), 0.032, 0.048, { k: 0.02 }), cone(`ear${i}`, P(s * 0.18, 0.085, -0.06), P(s * 0.27, 0.05, -0.07), 0.048, 0.016, { k: 0.015 })]),
      ...chain('tail', [[0, 1.0, -0.78, 0.05], [0, 0.82, -0.86, 0.034], [0, 0.5, -0.88, 0.026], [0, 0.34, -0.88, 0.028]], { k: 0.02 }),
      ell('tail', [0, 0.27, -0.88], [0.045, 0.1, 0.045], { k: 0.02 }),
    ];
    for (const n of LEGS) {
      const front = n[0] === 'F'; const s = n[1] === 'L' ? 1 : -1; const L = legs[n[0]]; const [hx, hy, hz] = L.hip; const x = s * hx; const knee = hy - L.a; const ankle = knee - L.b; const sole = ankle - 0.09;
      if (front) prims.push(cone(n, [x * 0.85, hy + 0.1, hz - 0.03], [x, hy - 0.14, hz], 0.14, 0.095, { k: 0.08 }), cone(n, [x, hy - 0.12, hz], [x, knee + 0.04, hz], 0.095, 0.065, { k: 0.04 }));
      else prims.push(ell(n, [x * 0.85, hy - 0.04, hz - 0.01], [0.16, 0.3, 0.21], { k: 0.1 }), cone(n, [x, hy - 0.14, hz - 0.02], [x, knee + 0.03, hz], 0.095, 0.064, { k: 0.05 }));
      prims.push(ell(n, [x, knee, hz + 0.004], [0.07, 0.076, 0.072], { k: 0.03 }), cone(n, [x, knee - 0.02, hz], [x, ankle + 0.06, hz], 0.06, 0.047, { k: 0.032 }),
        ell(n, [x, ankle + 0.03, hz + 0.004], [0.06, 0.058, 0.062], { k: 0.026 }),
        flat(ell(n, [x, sole + 0.045, hz + 0.03], [0.068, 0.05, 0.085], { k: 0.026 }), sole));
    }
    const eyeR = 0.025; const eyeAt = [0.105, 0.06, 0.075];
    const paint = (c, x, y, z, nx, ny, nz, M) => {
      c.copy(coat);
      // large soft cream patches on the hide, belly and lower legs
      const patch = noise(x * 2.6 + 4, y * 2.6 + 1, z * 2.6 + 9) + 0.55 * noise(x * 5, y * 5, z * 5); c.lerp(cream, smooth((patch - 0.45) / 0.25));
      c.lerp(cream, smooth((-ny - 0.1) / 0.55) * (y < 0.85 ? 0.95 : 0.4));
      const leg = M.FL || M.FR || M.BL || M.BR || 0;
      if (leg > 0.5) { c.lerp(cream, smooth((0.5 - y) / 0.16)); c.lerp(hoofC, 0.8 * smooth((0.06 - y) / 0.04)); }
      if (M.tail > 0.5) { c.copy(coat); c.lerp(cream, smooth((0.42 - y) / 0.14)); }
      const hx = abs(x); const hy = y - HY; const hz = z - HZ;
      if ((M.head || M.jaw) > 0.3) {
        c.lerp(cream, smooth((hz - 0.02) / 0.1) * smooth((0.14 - hy) / 0.06));
        c.lerp(coat, smooth((hy - 0.09) / 0.03) * smooth((hz + 0.02) / 0.04) * 0.0); // forehead stays cream: a friendly blaze
        c.lerp(coat, 0.9 * smooth((hy - 0.1) / 0.04) * smooth((0.06 - hz) / 0.05)); // brown cap over the poll
        c.lerp(pink, 0.6 * smooth((hz - 0.2) / 0.04) * smooth((-0.07 - hy) / 0.04)); // pink muzzle
        const nos = seg(hx, hy, hz, [0.036, -0.105, 0.292], [0.052, -0.094, 0.27]); c.lerp(col('#9c5f58'), 0.7 * smooth((0.025 - nos) / 0.012)); c.lerp(col('#33211d'), smooth((0.0095 - nos) / 0.004));
        c.lerp(col('#7e463f'), smooth((0.006 - abs(hy + 0.15)) / 0.004) * smooth((0.06 - hx) / 0.01) * smooth((hz - 0.17) / 0.03));
        const eye = hypot(hx - eyeAt[0], hy - eyeAt[1], hz - eyeAt[2]); c.lerp(coat, 0.0); c.lerp(coatDark, 0.55 * smooth((eyeR * 2.7 - eye) / (eyeR * 0.9)) * smooth((hy - 0.0) / 0.03)); // soft brown patch round the eye
      }
      if (M.ear0 > 0.5 || M.ear1 > 0.5) { c.copy(coat); c.lerp(pink, smooth((nz - 0.1) / 0.4) * 0.85); }
      c.multiplyScalar(1 + noise(x * 7, y * 7, z * 7) * 0.05 + noise(x * 23, y * 23, z * 23) * 0.03);
    };
    const field = this.skin('cow58', prims, {
      x: [-0.5, 0.5, 0.016, [[-0.2, 0.2, 0.01]]],
      y: [-0.06, 1.42, 0.016, [[-0.05, 0.12, 0.01], [0.7, 1.35, 0.009]]],
      z: [-0.95, 1.5, 0.016, [[0.9, 1.5, 0.0075]]],
    }, paint, { soft: { all: 0.02, body: 0.035, neck: 0.04, head: 0.016, jaw: 0.006, ear0: 0.008, ear1: 0.008, tail: 0.012 }, neck: (x, y, z) => smooth((z - 0.42) / 0.3), knee: 0.08, ankle: [-0.02, 0.09], top: 0.04, fade: 0.26 }, furMaterial({ tile: 0.2, tint: 0.16, bump: 0.0012, sheenColor: '#f1e4cc', sheen: 0.35 }));
    this.cowField = field;
    for (const s of [1, -1]) this.eyeAt(field, s, { at: eyeAt, r: eyeR, yaw: 0.62, skin: '#e9d8bc', iris: '#4a2b17', lashes: 0 });
    this.cowFacePoints = { head: P(0, 0.0, 0.1), nose: P(0, -0.1, 0.3) };
  }

  // =================================================================================================== lamb
  lamb() {
    Object.assign(this, { length: 0.48, radius: 0.16, stride: 0.2, lift: 0.03, bob: 0.006, headTop: 0.46, pivotY: 0.22, span: 0.12, look: { neck: 0, lid: 0, tilt: 0.08 } });
    const wool = col('#f6f0e0'); const woolShade = col('#e9e0cc'); const skinC = col('#efddc6'); const pink = col('#e2a79e');
    const HY = 0.355; const HZ = 0.16; const P = (x, y, z) => [x, HY + y, HZ + z];
    const legs = {}; for (const k of ['F', 'B']) legs[k] = { hip: [0.058, 0.18, k === 'F' ? 0.055 : -0.105], a: 0.087, b: 0.085, c: 0.028, pz: 0.004 };
    const horn = new THREE.MeshPhysicalMaterial({ color: '#3f322c', roughness: 0.4, clearcoat: 0.4 });
    for (const k of ['F', 'B']) Object.assign(legs[k], { upper: () => {}, lower: () => {}, foot: (g, c, pz) => {
      for (const s of [1, -1]) mesh(g, new THREE.CylinderGeometry(0.0085, 0.0118, 0.026, 16), horn, [s * 0.0095, -c + 0.013, pz + 0.004], [1, 1, 1.45]);
    } });
    this.bones({ neck: [0, 0.28, 0.085], head: [0, 0.075, 0.075], tail: [0, 0.27, -0.19], jaw: [0, -0.043, 0.04], ear: [0.046, 0.022, -0.016], legs });

    const prims = [ell('body', [0, 0.245, -0.035], [0.1, 0.09, 0.134], { k: 0.02 })];
    const R = rnd(29);
    const lumps = (g, n, c, r, size, turn = 0) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n; const rr = sqrt(1 - y * y); const a = i * 2.39996 + turn; const s = size * (0.82 + R() * 0.38); prims.push(ell(g, [c[0] + cos(a) * rr * r[0], c[1] + y * r[1], c[2] + sin(a) * r[2] * rr], [s, s, s], { k: 0.011 })); } };
    lumps('body', 70, [0, 0.247, -0.035], [0.094, 0.085, 0.13], 0.032);
    lumps('body', 220, [0, 0.247, -0.035], [0.114, 0.104, 0.152], 0.0145, 0.7);
    prims.push(cone('neck', [0, 0.26, 0.07], [0, 0.34, 0.14], 0.054, 0.04, { k: 0.02 }));
    lumps('neck', 18, [0, 0.298, 0.09], [0.04, 0.047, 0.03], 0.024, 1.1);
    prims.push(
      ell('head', P(0, 0.004, -0.002), [0.054, 0.053, 0.056], { k: 0.018 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.029, 0.02, 0.026), [0.023, 0.019, 0.027], { k: 0.012 })),
      ...[1, -1].map((s) => ell('head', P(s * 0.024, -0.021, 0.022), [0.03, 0.036, 0.04], { k: 0.015 })),
      cone('head', P(0, 0.0, 0.028), P(0, -0.026, 0.083), 0.037, 0.026, { k: 0.018 }),
      ...[1, -1].map((s) => ell('head', P(s * 0.011, -0.031, 0.091), [0.018, 0.017, 0.018], { k: 0.008 })),
      ...[1, -1].map((s) => cone('head', P(s * 0.006, -0.028, 0.11), P(s * 0.017, -0.017, 0.102), 0.0032, 0.0026, { k: 0.003, sub: true })),
      cone('head', P(0, -0.027, 0.111), P(0, -0.042, 0.105), 0.0017, 0.002, { k: 0.003, sub: true }),
      cone('jaw', P(0, -0.035, 0.028), P(0, -0.052, 0.078), 0.02, 0.012, { k: 0.008 }),
      ...[1, -1].map((s) => cone('head', P(s * 0.026, -0.042, 0.062), P(s * 0.001, -0.043, 0.108), 0.0026, 0.0028, { k: 0.003, sub: true })),
      // rounded leaf ears held out to the side (broad, soft tips)
      ...[1, -1].flatMap((s, i) => [cone(`ear${i}`, P(s * 0.042, 0.022, -0.016), P(s * 0.084, 0.018, -0.02), 0.013, 0.026, { k: 0.012 }), cone(`ear${i}`, P(s * 0.084, 0.018, -0.02), P(s * 0.124, 0.006, -0.022), 0.026, 0.014, { k: 0.01 }),
        cone(`ear${i}`, P(s * 0.068, 0.017, 0.004), P(s * 0.112, 0.008, -0.006), 0.013, 0.007, { k: 0.004, sub: true })]),
      cone('tail', [0, 0.272, -0.17], [0, 0.222, -0.215], 0.027, 0.02, { k: 0.012 }),
    );
    lumps('tail', 8, [0, 0.245, -0.195], [0.014, 0.028, 0.014], 0.017, 0.4);
    for (const [x, y, z, r] of [[0, 0.056, -0.006, 0.024], [0.024, 0.047, -0.014, 0.02], [-0.024, 0.047, -0.014, 0.02], [0, 0.04, -0.042, 0.025], [0.029, 0.019, -0.044, 0.023], [-0.029, 0.019, -0.044, 0.023], [0, 0.057, -0.026, 0.021], [0.015, 0.059, 0.009, 0.016], [-0.015, 0.059, 0.009, 0.016], [0, -0.008, -0.046, 0.026]]) prims.push(ell('head', P(x, y, z), [r, r, r], { k: 0.007, wool: true }));
    for (const n of LEGS) {
      const s = n[1] === 'L' ? 1 : -1; const L = legs[n[0]]; const [hx, hy, hz] = L.hip; const x = s * hx; const knee = hy - L.a; const ankle = knee - L.b;
      prims.push(cone(n, [x * 0.8, hy + 0.035, hz], [x, hy - 0.035, hz], 0.04, 0.025, { k: 0.02 }), cone(n, [x, hy - 0.02, hz], [x, knee, hz], 0.024, 0.017, { k: 0.012 }),
        ell(n, [x, knee, hz + 0.001], [0.0168, 0.019, 0.0176], { k: 0.012 }), cone(n, [x, knee, hz], [x, ankle + 0.01, hz], 0.0155, 0.0145, { k: 0.01 }), ell(n, [x, ankle + 0.005, hz + 0.002], [0.0162, 0.014, 0.017], { k: 0.01 }),
        flat(cone(n, [x, ankle + 0.006, hz + 0.003], [x, ankle - 0.004, hz + 0.004], 0.015, 0.0166, { k: 0.006 }), ankle - 0.008));
    }
    const headWool = prims.filter((p) => p.wool); const geoWool = [];
    const eyeR = 0.0125; const eyeAt = [0.039, 0.011, 0.037];
    const paint = (c, x, y, z, nx, ny, nz, M) => {
      const hx = abs(x); const hy = y - HY; const hz = z - HZ; const head = (M.head || 0) + (M.jaw || 0) + (M.ear0 || 0) + (M.ear1 || 0);
      let bare = 0; if (head > 0.4) bare = headWool.reduce((m, p) => min(m, p.f(x, y, z)), 1) > 0.0022 ? 1 : 0;
      const leg = M.FL || M.FR || M.BL || M.BR || 0; if (leg > 0.5) bare = smooth((0.138 - y) / 0.022);
      c.copy(wool).lerp(woolShade, smooth(0.5 - ny * 0.5) * 0.12).lerp(skinC, bare);
      if (head > 0.4 && bare) {
        c.lerp(pink, 0.5 * smooth((hz - 0.09) / 0.012) * smooth((-0.012 - hy) / 0.014));
        const nos = seg(hx, hy, hz, [0.006, -0.028, 0.108], [0.017, -0.017, 0.1]); c.lerp(col('#b27468'), 0.85 * smooth((0.0048 - nos) / 0.0025));
        const mouth = min(seg(hx, hy, hz, [0.026, -0.042, 0.062], [0.001, -0.043, 0.108]), seg(hx, hy, hz, [0, -0.027, 0.111], [0, -0.042, 0.105])); c.lerp(col('#a8716a'), 0.8 * smooth((0.0048 - mouth) / 0.0025));
        if (M.ear0 > 0.5 || M.ear1 > 0.5) c.lerp(pink, smooth((nz - 0.2) / 0.4) * 0.85);
      }
      c.multiplyScalar(1 + noise(x * 45, y * 45, z * 45) * (bare ? 0.02 : 0.045)); geoWool.push(1 - bare);
    };
    const mat = furMaterial({ tex: 'wool', tile: 0.085, tint: 0.12, bump: 0.0026, sheen: 0.6, sheenColor: '#fffdf6' });
    const inner = mat.onBeforeCompile; // the curl map fades out on the bare face and legs
    mat.onBeforeCompile = (s) => {
      inner(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float woolK; varying float vWool;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWool = woolK;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWool;').replace('diffuseColor.rgb *= 1.0 + (furH - 0.5) * furTint * 2.0;', 'furH = mix(0.5, furH, 0.12 + 0.88 * vWool); diffuseColor.rgb *= 1.0 + (furH - 0.5) * furTint * 2.0;');
    };
    mat.customProgramCacheKey = () => 'manger58wool';
    const field = this.skin('lamb58', prims, {
      x: [-0.16, 0.16, 0.0045, [[-0.07, 0.07, 0.0028]]],
      y: [-0.04, 0.47, 0.0045, [[-0.03, 0.04, 0.0025], [0.29, 0.44, 0.0022]]],
      z: [-0.26, 0.29, 0.0045, [[0.17, 0.29, 0.0021]]],
    }, paint, { soft: { all: 0.007, body: 0.012, neck: 0.012, head: 0.007, jaw: 0.0025, ear0: 0.003, ear1: 0.003, tail: 0.005 }, neck: (x, y, z) => smooth((z - 0.05) / 0.09), knee: 0.018, ankle: [-0.006, 0.02], top: 0.02, fade: 0.06 }, mat);
    if (geoWool.length) this.skinMesh.geometry.setAttribute('woolK', new THREE.Float32BufferAttribute(geoWool, 1));
    for (const s of [1, -1]) this.eyeAt(field, s, { at: eyeAt, r: eyeR, yaw: 0.78, skin: '#e6d3bc', rim: '#5a3d33', iris: '#4a2c16', slot: false, lashes: 0 });
    this.cowFacePoints = null;
    this.lambFacePoints = { head: P(0, 0, 0.03), nose: P(0, -0.03, 0.115) };
  }
}
Beast58.prototype.soft = true; Beast58.prototype.toon = true;

// =====================================================================================================================
// the engine-facing wrapper
// =====================================================================================================================
const PRESET = {
  lamb: { walkSpeed: 0.39, headDipRest: 0.0, bounds: { radius: 0.4, halfLength: 0.26, halfWidth: 0.14 } },
  cow: { walkSpeed: 0.22, headDipRest: 0.0, bounds: { radius: 1.3, halfLength: 1.15, halfWidth: 0.4 } },
};

/**
 * Manger58Beast: `await Manger58Beast.create('lamb' | 'cow')`; add `.group` to the scene.
 * setState({ x, z, y?, heading (rad, 0 = +z, +pi/2 = +x), speed (m/s), walk? (metres walked: give it when you scrub; otherwise integrated from speed),
 *   ground?: (x, z) => y, look?: Vector3|null (world point to look at), lookWeight 0..1, headYaw?, headDip? (override look),
 *   lift 0..1 (head up), low 0..1 (the cow's low: jaw open, neck out, breath puff), chew 0..1, eyes 0..1 (1 open), flickAt (seconds: an ear flick starts then),
 *   rest 0..1 (lamb folds down: body lowered, legs tucked; 0 stands) })
 * pose(t) then poses the animal (pure in the state and t, except the walk integration fallback).
 */
export class Manger58Beast {
  static async create(kind = 'lamb') { return new this(kind); }

  constructor(kind = 'lamb') {
    this.kind = kind; this.preset = PRESET[kind]; this.beast = new Beast58(kind);
    this.group = new THREE.Group(); this.group.name = `manger58-${kind}`; this.group.add(this.beast.group);
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, ground: null, look: null, lookWeight: 1, headYaw: null, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0 };
    this.bounds = { ...this.preset.bounds }; this.headPoint = V(); this.nosePoint = V();
    this._walk = 0; this._t = null; this._neck0 = this.beast.neck.position.clone();
    // the cow's breath puff: three soft white balls drifting out of the nose while she lows
    this.puffs = [];
    if (kind === 'cow') { const mat = new THREE.MeshBasicMaterial({ color: '#f6f8ff', transparent: true, opacity: 0, depthWrite: false, fog: false }); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 9), mat.clone()); m.visible = false; this.group.add(m); this.puffs.push(m); } }
    this.pose(0);
  }

  setState(s) { Object.assign(this.state, s); return this; }
  /** the cow's low as a one-liner: low(k) with k 0..1 */
  low(k) { this.state.low = k; return this; }
  look(target, weight = 1) { this.state.look = target ? target.clone() : null; this.state.lookWeight = weight; return this; }

  pose(t = 0) {
    const S = this.state; const B = this.beast; const kind = this.kind; const P = this.preset;
    const dt = this._t == null ? 0 : t - this._t; this._t = t;
    if (S.walk != null) this._walk = S.walk; else if (dt > 0 && dt < 0.5) this._walk += S.speed * dt;
    const gy = S.ground ? S.ground(S.x, S.z) : S.y;
    const rest = clamp(S.rest) * (kind === 'lamb' ? 1 : 0);
    const crouch = rest * 0.075; // body lowered; hooves keep the floor (ground() passed to the beast returns the real floor)
    const pos = V(S.x, gy - crouch, S.z); const floorFn = (x, z) => (S.ground ? S.ground(x, z) : S.y);
    // look: yaw about the neck and a dip (+ down), from a world point relative to the head
    let yaw = S.headYaw; let dip = S.headDip;
    if (S.look && yaw == null) {
      this.group.updateMatrixWorld(true);
      const hp = this.headPoint.clone(); const loc = S.look.clone().sub(hp); const h = S.heading; const lx = loc.x * cos(h) - loc.z * sin(h); const lz = loc.x * sin(h) + loc.z * cos(h);
      const yy = lz >= 0 ? atan2(lx, lz) : (lx >= 0 ? 1.2 : -1.2); // behind the head: turn as far as allowed
      yaw = clamp(yy * S.lookWeight, -1.1, 1.1); const pitch = atan2(-loc.y, hypot(lx, lz)); dip = clamp(pitch * 1.6 * S.lookWeight, -0.5, 0.6);
    }
    yaw = yaw ?? 0; dip = (dip ?? P.headDipRest);
    const lift = clamp(S.lift); const low = clamp(S.low);
    if (kind === 'cow') dip += -0.3 * lift - 0.18 * low; else dip += -0.35 * lift;
    const speed = S.speed; const k = smooth(speed / 0.05);
    B.pose({ pos, heading: S.heading, walk: this._walk, walkK: k, t, headYaw: yaw, headDip: dip, ground: (S.ground || rest) ? floorFn : null });
    // overrides after the base pose: eyes, jaw, ears, tail
    const closed = clamp(1 - S.eyes); const baseClosed = B.lids.length ? clamp((B.lids[0].rotation.x + 0.55) / 2.05) : 0;
    const c = max(closed, baseClosed * S.eyes); for (const lid of B.lids) { lid.rotation.x = -0.98 + c * 2.48; lid.userData.shut.visible = c > 0.82; for (const sp of lid.userData.sparks) sp.visible = c < 0.55; }
    if (kind === 'cow') {
      const chew = clamp(S.chew); const cyc = 0.5 - 0.5 * cos(t * 2 * PI / 1.3);
      B.jaw.rotation.x = max(chew * 0.055 * cyc, low * 0.17 * (0.6 + 0.4 * sin(t * 2 * PI / 1.4 * 0.5)));
      B.jaw.rotation.y = chew * 0.05 * sin(t * 2 * PI / 1.3 + 1.0);
      B.neck.position.set(this._neck0.x, this._neck0.y, this._neck0.z + 0.07 * low);
      // tail swish every ~6.5 s
      const ph = ((t + 1.7) % 6.5) / 1.5; const env = ph < 1 ? sin(PI * ph) : 0; B.tail.rotation.z = 0.5 * env * sin(ph * 2 * PI * 2.2) + sin(t * 0.7) * 0.04; B.tail.rotation.x = 0.12 * env;
    } else {
      B.jaw.rotation.x = clamp(S.chew) * 0.05 * (0.5 - 0.5 * cos(t * 7));
    }
    const fa = t - S.flickAt; if (fa >= 0 && fa < 0.5) B.ears.forEach((e, i) => { const sd = i ? -1 : 1; e.rotation.z += -sd * 0.55 * sin(PI * fa / 0.5) * sin(fa * 28 + i); });
    this.group.updateMatrixWorld(true);
    // anchors
    const fp = (kind === 'cow' ? B.cowFacePoints : B.lambFacePoints);
    const toWorld = (p) => B.head.localToWorld(V(p[0], p[1], p[2]).sub(B.headRest));
    this.headPoint.copy(toWorld(fp.head)); this.nosePoint.copy(toWorld(fp.nose));
    // puff
    for (const [i, m] of this.puffs.entries()) {
      const u = ((t * 0.9 + i / this.puffs.length) % 1); const on = low > 0.15;
      m.visible = on; if (!on) continue; const fwd = V(sin(S.heading), 0, cos(S.heading));
      m.scale.setScalar(0.5 + 1.8 * u); m.material.opacity = 0.32 * low * (1 - u) * smooth(u * 6);
      m.position.copy(this.group.worldToLocal(this.nosePoint.clone().addScaledVector(fwd, 0.06 + 0.3 * u).add(V(0, 0.04 * u + 0.02, 0))));
    }
    return this;
  }
}
