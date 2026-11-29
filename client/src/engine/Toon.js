// Studio-built cartoon characters (version 3 design): smooth skin, real eyes with lids and glints, eyebrows, a shaped
// mouth, modelled hair and clothes. They are skinned onto the skeleton of an existing rigged model, so every studio move,
// ride and hold works on them. Opt-in per shot actor: toon: 'leo' | 'mira'. Faces take actor.mood [{t, m, dur}].
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, exp, abs, min, max, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => max(0, min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const TOONS = {
  leo: { skin: '#dc9d74', blush: '#ee6a66', hair: '#4a2616', iris: '#7a3f16', brow: '#4a2414', lip: '#b8524e', eyeR: 0.17, eyeX: 0.247, head: [1.05, 0.97, 0.96], headW: 0.46, curls: true, outfit: 'pyjamas', hat: 'elf' },
  mira: { skin: '#cf8d66', blush: '#e86066', hair: '#35190f', iris: '#5b3212', brow: '#341a10', lip: '#c0485a', eyeR: 0.152, eyeX: 0.232, head: [0.97, 1.01, 0.94], headW: 0.36, lashes: true, outfit: 'sweater', hat: 'santa' },
};
const REST = { open: 0, smile: 0.55, wide: 1, round: 0, lid: 0.1, lidR: 0, low: 0.05, browY: 0, browIn: 0, browAsym: 0, gx: 0, gy: 0, tilt: 0, happy: 0 };
export const EXPRESSIONS = {
  happy: { smile: 0.9, open: 0.3, low: 0.2, browY: 0.02 },
  curious: { smile: 0.35, lid: 0.03, browY: 0.03, browAsym: 0.055, tilt: 0.13 },
  anticipation: { smile: 0.6, open: 0.14, lid: 0, browY: 0.055, browIn: 0.012, tilt: -0.04 },
  surprise: { smile: 0.2, open: 0.8, round: 0.85, lid: -0.12, low: 0, browY: 0.09 },
  excitement: { smile: 1, open: 0.65, wide: 1.12, lid: 0, browY: 0.065 },
  wonder: { smile: 0.4, open: 0.34, round: 0.65, lid: -0.06, browY: 0.065, browIn: 0.025 },
  confusion: { smile: -0.15, wide: 0.75, lid: 0.16, browY: 0.01, browAsym: 0.08, browIn: 0.02, tilt: -0.16 },
  affection: { smile: 0.95, lid: 0.14, low: 0.3, browY: 0.045, browIn: 0.018, tilt: 0.14 },
  playful: { smile: 1, open: 0.28, lid: 0.06, lidR: 1, browAsym: -0.045, tilt: -0.11 },
  sleepy: { smile: 0.55, open: 0.1, round: 0.5, lid: 0.6, low: 0.14, browY: 0.035, browIn: 0.022, tilt: 0.19, gy: -0.25 },
  calm: { smile: 0.5, lid: 0.24 },
  laugh: { smile: 1.15, open: 0.8, wide: 1.1, happy: 1, browY: 0.05, tilt: -0.07 },
  asleep: { smile: 0.6, lid: 1, lidR: 1, browY: 0.02, browIn: 0.015, tilt: 0.2 },
};
EXPRESSIONS.delight = EXPRESSIONS.excitement; EXPRESSIONS.joy = EXPRESSIONS.laugh;

// ---------- materials and geometry ----------
const cache = new Map();
const geoCache = new Map();
const shared = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, sheen: 0.35, sheenRoughness: 0.6, sheenColor: col('#ffd9c0'), envMapIntensity: 0.6, ...o });
const mesh = (g, m, p, s) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (p) x.position.set(...p); if (s) x.scale.set(...s); return x; };
const ball = (r, m, p, s) => mesh(new THREE.SphereGeometry(r, 40, 28), m, p, s);

/** Fill (or create) a closed tube along pts with radius rad(t): rounded ends, fixed topology so it can be re-shaped. */
function tubeGeo(pts, rad, { seg = 40, sides = 20, geo = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts); const frames = curve.computeFrenetFrames(seg, false);
  const pos = geo ? geo.attributes.position.array : new Float32Array((seg + 9) * (sides + 1) * 3); let n = 0;
  const ring = (c, i, r) => { for (let j = 0; j <= sides; j++) { const a = (j / sides) * PI * 2; const p = c.clone().addScaledVector(frames.normals[i], cos(a) * r).addScaledVector(frames.binormals[i], sin(a) * r); pos[n++] = p.x; pos[n++] = p.y; pos[n++] = p.z; } };
  const cap = (end) => { const i = end ? seg : 0, c = curve.getPointAt(end ? 1 : 0), r = rad(end ? 1 : 0), dir = curve.getTangentAt(end ? 1 : 0).multiplyScalar(end ? 1 : -1);
    for (let k = 1; k <= 4; k++) { const q = end ? k : 5 - k; const a = (q / 4) * (PI / 2); ring(c.clone().addScaledVector(dir, sin(a) * r), i, max(1e-5, cos(a) * r)); } };
  cap(false); for (let i = 0; i <= seg; i++) ring(curve.getPointAt(i / seg), i, rad(i / seg)); cap(true);
  if (geo) { geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); return geo; }
  const g = new THREE.BufferGeometry(); const idx = []; const R = seg + 9;
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < sides; j++) { const k = i * (sides + 1) + j; idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(R * (sides + 1) * 2).map((_, q) => { const v = q >> 1; return q & 1 ? Math.floor(v / (sides + 1)) / (R - 1) : (v % (sides + 1)) / sides; }), 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const tube = (pts, rad, m, o) => mesh(tubeGeo(pts.map((p) => (Array.isArray(p) ? V(...p) : p)), rad, o), m);

function canvasTex(key, draw, w = 1024, h = 1024) {
  if (!cache.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(key, t); }
  return cache.get(key);
}
const knit = (key, base, draw, repeat) => {
  const t = canvasTex(key, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw?.(x, w, h); x.globalAlpha = 0.09; x.strokeStyle = '#1a0003'; x.lineWidth = 3; for (let i = 0; i < w; i += 16) for (let j = 0; j < h; j += 18) { x.beginPath(); x.moveTo(i, j); x.lineTo(i + 8, j + 10); x.lineTo(i + 16, j); x.stroke(); } });
  const tx = repeat ? t.clone() : t; if (repeat) tx.repeat.set(...repeat);
  return mat('#ffffff', { roughness: 0.92, sheen: 0.5, sheenColor: col('#ffb0a0'), map: tx });
};

// ---------- head ----------
function buildHead(W) {
  const H = new THREE.Group();
  const glow = col(W.skin).multiplyScalar(0.09);
  const skin = mat('#ffffff', { vertexColors: true, roughness: 0.6, emissive: glow });
  const plain = mat(W.skin, { roughness: 0.6, emissive: glow });
  // the head is a sphere reshaped by one function, so the face surface can be solved directly (no ray casting)
  const shape = (x, y, z) => { const cheek = exp(-((y + 0.36) ** 2) / 0.09) * max(0, z + 0.25); const jaw = max(0, -y - 0.55);
    return [0.62 * x * (1 + 0.11 * cheek) * (1 - 0.22 * jaw) * W.head[0], 0.62 * y * W.head[1] * (y < -0.6 ? 1 - 0.07 * jaw : 1), 0.62 * z * (1 + 0.035 * cheek) * W.head[2]]; };
  const g = shared(`head:${W.skin}`, () => { const g = new THREE.SphereGeometry(0.62, 128, 96); const P = g.attributes.position, C = []; const sb = col(W.skin), bl = col(W.blush);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 0.62, y = P.getY(i) / 0.62, z = P.getZ(i) / 0.62; P.setXYZ(i, ...shape(x, y, z));
      const b = z > 0 ? 0.55 * exp(-(((abs(x) - 0.55) ** 2) / 0.032 + ((y + 0.34) ** 2) / 0.016)) : 0; const c = sb.clone().lerp(bl, b); C.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; });
  const head = mesh(g, skin); head.receiveShadow = false; H.add(head);
  const surf = (x, y, off = 0) => { let ux = x / (0.62 * W.head[0]), uy = y / (0.62 * W.head[1]), z = 0;
    for (let k = 0; k < 6; k++) { z = sqrt(max(0.02, 1 - ux * ux - uy * uy)); const p = shape(ux, uy, z); ux += (x - p[0]) / (0.62 * W.head[0]); uy += (y - p[1]) / (0.62 * W.head[1]); const l = Math.hypot(ux, uy); if (l > 0.99) { ux *= 0.99 / l; uy *= 0.99 / l; } }
    return V(x, y, shape(ux, uy, sqrt(max(0.02, 1 - ux * ux - uy * uy)))[2] + off); };

  const R = W.eyeR, ey = -0.06, ink = mat('#1c0c07', { roughness: 0.5 });
  const eyes = [-1, 1].map((s) => {
    const eye = new THREE.Group(); const at = surf(s * W.eyeX, ey); eye.position.set(at.x, ey, at.z - R * 0.4); eye.rotation.y = s * 0.2; eye.scale.set(1, 1.1, 0.52); H.add(eye);
    eye.add(ball(R, mat('#fbf8f4', { roughness: 0.16, sheen: 0, clearcoat: 1, emissive: col('#4a4240') })));
    const ig = new THREE.SphereGeometry(R * 1.006, 72, 56, 0, PI * 2, 0, 0.66); const ip = ig.attributes.position, ic = [];
    const dark = col('#1a0b05'), mid = col(W.iris), warm = col(W.iris).lerp(col('#ffb14a'), 0.55);
    for (let i = 0; i < ip.count; i++) { const a = Math.acos(THREE.MathUtils.clamp(ip.getY(i) / (R * 1.006), -1, 1)) / 0.66; const low = max(0, ip.getZ(i) / (R * 0.62)); const c = a < 0.52 ? col('#050202') : a > 0.88 ? dark.clone() : mid.clone().lerp(warm, low * 0.9).lerp(dark, max(0, (a - 0.76) / 0.12)); ic.push(c.r, c.g, c.b); }
    ig.setAttribute('color', new THREE.Float32BufferAttribute(ic, 3)); ig.rotateX(PI / 2);
    const iris = mesh(ig, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.1, clearcoat: 1 })); iris.castShadow = false; eye.add(iris);
    const glints = [[-0.24, 0.27, 0.15], [0.22, -0.2, 0.065]].map(([dx, dy, r]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(R * r, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); eye.add(d); return { d, dx, dy, r }; });
    const lidShell = (upper) => {
      const grp = new THREE.Group(); const shell = mesh(new THREE.SphereGeometry(R * 1.045, 40, 20, 0, PI * 2, 0, PI / 2), mat(W.skin, { roughness: 0.6, side: THREE.DoubleSide, emissive: glow })); shell.castShadow = false; grp.add(shell);
      const line = mesh(new THREE.TorusGeometry(R * 1.048, R * (upper ? (W.lashes ? 0.085 : 0.062) : 0.012), 10, 48, PI), upper ? ink : mat('#8a4f38')); line.rotation.x = PI / 2; grp.add(line);
      if (upper && W.lashes) for (const t of [-1, 1]) grp.add(tube([[s * R * 0.92, 0, R * 0.55], [s * R * (1.18 + t * 0.03), 0.03 + t * 0.025, R * 0.55]], (u) => R * 0.05 * (1 - u * 0.8), ink, { seg: 6, sides: 8 }));
      eye.add(grp); return grp;
    };
    const arch = (bend) => { const m = tube([-1, -0.5, 0, 0.5, 1].map((u) => surf(s * W.eyeX + u * R * 0.82, ey + bend * (1 - u * u) - 0.02, 0.008)), (t) => 0.007 + 0.014 * sin(PI * t), ink, { seg: 24, sides: 10 }); m.visible = false; H.add(m); return m; };
    return { s, eye, iris, glints, up: lidShell(true), low: lidShell(false), happy: arch(0.07), shut: arch(-0.045) };
  });
  const browY = ey + R * 1.36;
  const brows = [-1, 1].map((s) => {
    const mid = surf(s * W.eyeX, browY + 0.02, 0.012);
    const pts = [[0.58, 0], [1.0, 0.032], [1.45, -0.012]].map(([k, dy]) => surf(s * W.eyeX * k, browY + dy, 0.012).sub(mid));
    const m = tube(pts, (t) => 0.008 + 0.017 * sin(PI * (0.12 + 0.76 * t)), mat(W.brow, { roughness: 0.85 }), { seg: 20, sides: 10 }); m.position.copy(mid); H.add(m);
    return { s, m, base: mid.clone() };
  });
  const nz = surf(0, -0.235); H.add(ball(0.054, mat(col(W.skin).lerp(col(W.blush), 0.22), { roughness: 0.55, emissive: glow }), [0, -0.232, nz.z - 0.014], [1.18, 0.86, 0.92]));

  // mouth: dark inside, teeth, tongue and two lips, re-shaped every frame
  const my = -0.39;
  const strip = (m, N = 32, M = 6) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3)); const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } geo.setIndex(idx); const x = mesh(geo, m); x.castShadow = x.receiveShadow = false; x.frustumCulled = false; H.add(x); return { x, N, M }; };
  const fill = (S, wHalf, a, b, off, from = -1, to = 1) => { const p = S.x.geometry.attributes.position; let n = 0; for (let i = 0; i <= S.N; i++) { const u = from + (to - from) * i / S.N; for (let j = 0; j <= S.M; j++) { const q = surf(u * wHalf, a(u) + (b(u) - a(u)) * j / S.M, off); p.setXYZ(n++, q.x, q.y, q.z); } } p.needsUpdate = true; S.x.geometry.computeVertexNormals(); };
  const side = { side: THREE.DoubleSide, sheen: 0 };
  const inside = strip(mat('#4a0d14', side)), teeth = strip(mat('#fff8ee', { ...side, roughness: 0.3, emissive: col('#3a3430') })), tongue = strip(mat('#e0707a', side));
  const lipM = mat(W.lip, { roughness: 0.42 });
  const lips = [0, 1].map(() => { const m = tube([V(-0.1, my, 0.6), V(0, my, 0.6), V(0.1, my, 0.6)], () => 0.005, lipM, { seg: 32, sides: 10 }); m.frustumCulled = false; H.add(m); return m; });
  let lastMouth = '';
  const mouth = (E) => {
    const key = [E.smile, E.open, E.wide, E.round].map((x) => x.toFixed(2)).join(); if (key === lastMouth) return; lastMouth = key;
    const wHalf = 0.15 * E.wide * (1 - 0.42 * E.round), open = E.open * 0.17;
    const upper = (u) => my + E.smile * 0.062 * (u * u - 0.45) + E.round * open * 0.38 * sqrt(max(0, 1 - u * u));
    const lower = (u) => upper(u) - open * Math.pow(max(0, 1 - u * u), 0.55);
    const isOpen = open > 0.012; inside.x.visible = isOpen; teeth.x.visible = isOpen && E.round < 0.5; tongue.x.visible = open > 0.05;
    if (isOpen) fill(inside, wHalf, upper, lower, 0.006);
    if (teeth.x.visible) fill(teeth, wHalf, upper, (u) => upper(u) - min(0.034, (upper(u) - lower(u)) * 0.45), 0.009, -0.82, 0.82);
    if (tongue.x.visible) fill(tongue, wHalf, (u) => lower(u) + (upper(u) - lower(u)) * 0.42 * (1 - (u / 0.7) ** 2), lower, 0.011, -0.7, 0.7);
    const line = (m, f, r) => tubeGeo([-1, -0.75, -0.4, 0, 0.4, 0.75, 1].map((u) => surf(u * wHalf, f(u), 0.011)), (t) => 0.004 + r * sin(PI * t), { seg: 32, sides: 10, geo: m.geometry });
    line(lips[0], upper, 0.009); line(lips[1], isOpen ? lower : (u) => upper(u) - 0.012 * (1 - u * u), isOpen ? 0.013 : 0.007);
  };
  const apply = (E, blink) => {
    for (const q of eyes) {
      const lid = max(q.s === 1 && E.lidR > E.lid ? E.lidR : E.lid, blink);
      const happy = E.happy > 0.55 && lid < 0.95; const closed = happy || lid > 0.93;
      q.eye.visible = !closed; q.happy.visible = closed && (happy || (q.s === 1 && E.lidR > 0.9 && E.lid < 0.5 && blink < 0.5)); q.shut.visible = closed && !q.happy.visible;
      const up = 0.78 - max(-0.15, lid) * 1.15; q.up.rotation.x = -up; q.low.rotation.x = PI + 0.9 - E.low * 1.15;
      q.iris.rotation.set(E.gy * -0.34, E.gx * 0.36, 0);
      for (const { d, dx, dy, r } of q.glints) { const x = dx + E.gx * 0.26, y = dy + E.gy * 0.24, z = sqrt(max(0.1, 1 - x * x - y * y)); d.position.set(x, y, z).multiplyScalar(R * 1.04); d.lookAt(q.eye.localToWorld(V(x, y, z).multiplyScalar(R * 2))); d.visible = Math.atan2(y, z) < up - r - 0.04; }
    }
    for (const b of brows) { b.m.position.set(b.base.x, b.base.y + E.browY + (b.s === 1 ? E.browAsym : -E.browAsym * 0.35), b.base.z - max(0, E.browY + E.browAsym * (b.s === 1 ? 1 : 0)) * 0.22); b.m.rotation.z = -b.s * E.browIn * 4.5; // inner ends up (soft), never down (cross) }
    mouth(E);
  };
  for (const s of [-1, 1]) { H.add(ball(0.12, plain, [s * 0.635 * W.head[0], -0.1, -0.02], [0.5, 1, 0.75])); H.add(ball(0.06, mat(col(W.skin).lerp(col(W.blush), 0.4)), [s * 0.685 * W.head[0], -0.1, 0.01], [0.3, 1, 0.7])); }
  hairAndHat(H, W);
  apply(REST, 0);
  return { H, apply, mouthAt: V(0, my, surf(0, my).z) };
}

function hairAndHat(H, W) {
  let seed = W.curls ? 7 : 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hairs = (W.curls ? [W.hair, '#63341d', '#3c1d10'] : [W.hair]).map((c) => mat(c, { roughness: 0.46, sheenColor: col('#c07a4a'), sheen: 0.7 }));
  const bins = hairs.map(() => []);
  const onHead = (th, ph, r) => V(sin(th) * sin(ph) * r * W.head[0], cos(th) * r * W.head[1], sin(th) * cos(ph) * r * W.head[2]);
  const line = (z, x) => { const front = 0.52 - 0.3 * x * x - (W.curls ? 0 : 0.16 * x * x), back = -0.58; return back + (front - back) * smooth(-0.25, 0.55, z); };
  const NA = 128, NB = 32, pos = [], idx = [];
  for (let i = 0; i <= NA; i++) { const ph = (i / NA) * PI * 2; let end = 0.05; while (end < 2.6 && cos(end) > line(sin(end) * cos(ph), sin(end) * sin(ph))) end += 0.01; for (let j = 0; j <= NB; j++) pos.push(...onHead(end * j / NB, ph, 0.648 - 0.022 * (j / NB) ** 10).toArray()); }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const k = i * (NB + 1) + j; idx.push(k, k + 1, k + NB + 1, k + 1, k + NB + 2, k + NB + 1); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals(); const cm = hairs[0].clone(); cm.side = THREE.DoubleSide; H.add(mesh(cg, cm));
  const hatPos = V(0.03, 0.52 * W.head[1], -0.13), hatRot = new THREE.Euler(-0.34, 0, -0.13);
  const hatInv = new THREE.Matrix4().compose(hatPos, new THREE.Quaternion().setFromEuler(hatRot), V(1, 1, 1)).invert();
  const done = geoCache.has(`hair:${W.hair}`);
  const curl = (p, r, thick) => { if (done) return; const c = []; const axis = p.clone().normalize().add(V(rnd() - 0.5, rnd() - 0.8, rnd() - 0.5).multiplyScalar(1.5)).normalize(); const a = V(0.01, 1, 0.01).cross(axis).normalize(); const b = axis.clone().cross(a); const ph = rnd() * 7, out = p.clone().normalize();
    for (let i = 0; i <= 14; i++) { const t = i / 14, an = ph + t * PI * 2.5, rr = r * (1 - t * 0.35); c.push(p.clone().addScaledVector(a, cos(an) * rr).addScaledVector(b, sin(an) * rr).addScaledVector(axis, (t - 0.35) * r * 1.25).addScaledVector(out, 0.012)); }
    if (c.some((q) => V(...q.toArray()).applyMatrix4(hatInv).y > -0.04)) return; // nothing pokes up through the hat
    const q = tubeGeo(c, (t) => thick * (1 - t * 0.45), { seg: 16, sides: 7 }); bins[(rnd() * bins.length) | 0].push(q); };
  if (W.curls) {
    for (let i = 0; i < 430; i++) { const y = 1 - 2 * (i + 0.5) / 430, ph = i * 2.39996, r = sqrt(1 - y * y), x = sin(ph) * r, z = cos(ph) * r; if (y < line(z, x) + 0.015 || y > 0.74) continue; curl(onHead(Math.acos(y), Math.atan2(x, z), 0.65), 0.043 + rnd() * 0.02, 0.028); }
  } else {
    for (let i = 0; i < 9; i++) { const u = i / 8; H.add(tube([onHead(0.35, -0.15 + u * 0.3, 0.665), onHead(0.72 + u * 0.06, -0.75 + u, 0.668), onHead(0.98 + (u - 0.4) ** 2 * 0.9, -1.15 + u * 1.15, 0.655)], (t) => 0.052 * (1 - t * 0.75), hairs[0], { seg: 24, sides: 10 })); }
    for (const s of [-1, 1]) { const c = V(s * 0.66, -0.2, -0.16); H.add(ball(0.19, hairs[0], c.toArray())); for (let i = 0; i < 100; i++) { const y = 1 - 2 * (i + 0.5) / 100, ph = i * 2.39996, r = sqrt(1 - y * y); curl(V(sin(ph) * r, y, cos(ph) * r).multiplyScalar(0.2).add(c).add(V(0, -rnd() * 0.05, 0)), 0.037, 0.018); }
      const tie = mesh(new THREE.TorusGeometry(0.1, 0.032, 14, 36), mat('#e8b23a', { roughness: 0.35 }), [s * 0.6, -0.04, -0.1]); tie.rotation.set(PI / 2, s * 0.5, 0); H.add(tie); }
  }
  shared(`hair:${W.hair}`, () => bins.map((list) => { const m = list.length ? mergeGeometries(list) : null; list.forEach((q) => q.dispose()); return m; })).forEach((q, k) => { if (q) H.add(mesh(q, hairs[k])); });
  const elf = W.hat === 'elf'; const hat = new THREE.Group(); const c = elf ? '#1f8a52' : '#c81e32', trim = elf ? '#f2c14e' : '#fff6e8';
  hat.add(tube([[0, 0, 0], [0.02, 0.2, -0.02], [0.2, 0.4, -0.06], [0.5, 0.36, -0.04], [0.68, 0.16, 0]], (t) => 0.43 * Math.pow(1 - t, 1.25) + 0.035, mat(c, { roughness: 0.95, sheen: 1, sheenColor: col(elf ? '#8fe0b0' : '#ff8a8a') }), { seg: 60, sides: 32 }));
  const brim = mesh(new THREE.TorusGeometry(0.45, elf ? 0.062 : 0.095, 20, 72), mat(trim, { roughness: 0.9 })); brim.rotation.x = PI / 2; hat.add(brim);
  hat.add(ball(elf ? 0.085 : 0.12, mat(trim, elf ? { metalness: 0.6, roughness: 0.3 } : { roughness: 1 }), [0.71, 0.11, 0]));
  hat.position.copy(hatPos); hat.rotation.copy(hatRot); H.add(hat);
}

// ---------- body, skinned to the existing skeleton ----------
/** Skin a world-space (rest pose) geometry: weights(vertex) returns [[boneIndex, weight], …]. */
function skinned(obj, skeleton, geo, m, weights) {
  const P = geo.attributes.position, SI = new Uint16Array(P.count * 4), SW = new Float32Array(P.count * 4), v = V();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const w = weights(v).filter((x) => x[1] > 0).slice(0, 4); const sum = w.reduce((t, x) => t + x[1], 0) || 1; w.forEach(([b, k], j) => { SI[i * 4 + j] = b; SW[i * 4 + j] = k / sum; }); }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  const s = new THREE.SkinnedMesh(geo, m); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; obj.add(s); s.updateMatrixWorld(true); s.bind(skeleton, s.matrixWorld.clone());
  geo.applyMatrix4(s.matrixWorld.clone().invert()); s.bindMatrix.identity().copy(s.matrixWorld); s.bindMatrixInverse.copy(s.bindMatrix).invert();
  return s;
}
/** Weights along a chain of joints: each segment belongs to the bone it starts at, blended around the joints. */
function chainWeights(joints, ids, blend = 0.28) {
  return (v) => {
    let best = null;
    for (let k = 0; k < joints.length - 1; k++) { const a = joints[k], d = joints[k + 1].clone().sub(a); const t = v.clone().sub(a).dot(d) / max(1e-9, d.lengthSq()); const dist = a.clone().addScaledVector(d, clamp01(t)).distanceTo(v); if (!best || dist < best.dist) best = { k, t, dist }; }
    const { k, t } = best; const out = [[ids[k], 1]];
    if (k > 0 && t < blend) { const w = 0.5 * (1 - t / blend); out[0][1] = 1 - w; out.push([ids[k - 1], w]); }
    else if (k < joints.length - 2 && t > 1 - blend) { const w = 0.5 * (1 - (1 - t) / blend); out[0][1] = 1 - w; out.push([ids[k + 1], w]); }
    return out;
  };
}

/**
 * Replace the loaded model's surface by the studio-built character `id`, bound to the same bones.
 * Call on a fresh skeleton clone in its rest pose. Returns the face driver (same interface as FaceRig's).
 */
export function dressToon(obj, id, seed = 1) {
  const W = TOONS[id]; if (!W) return null;
  obj.updateMatrixWorld(true);
  const old = []; obj.traverse((o) => { if (o.isSkinnedMesh) old.push(o); }); if (!old.length) return null;
  old.forEach((o) => o.skeleton.update());
  const box = new THREE.Box3(); old.forEach((o) => { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); });
  const bones = []; obj.traverse((o) => { if (o.isBone) bones.push(o); });
  const norm = (n) => n.replace(/^mixamorig:?/i, '').toLowerCase();
  const B = Object.fromEntries(bones.map((b) => [norm(b.name), b]));
  const at = (b) => b.getWorldPosition(V()); const id_ = (b) => bones.indexOf(b);
  const skeleton = new THREE.Skeleton(bones);
  old.forEach((o) => o.parent.remove(o));
  const Hh = box.max.y - box.min.y; const headP = at(B.head), hips = at(B.hips), neck = at(B.neck);
  const shW = abs(at(B.leftarm).x - at(B.rightarm).x);
  const child = id === 'leo';
  const glow = col(W.skin).multiplyScalar(0.09), skinM = mat(W.skin, { roughness: 0.6, emissive: glow });
  const stripes = (x, w, h) => { x.fillStyle = '#fff1dc'; for (let j = 40; j < h; j += 128) x.fillRect(0, j, w, 52); };
  const flakes = (x, w) => { x.strokeStyle = '#fff6ea'; x.lineWidth = 9; x.lineCap = 'round'; for (let i = 0; i < 8; i++) for (const [row, off] of [[470, 96], [650, 40]]) for (let a = 0; a < 6; a++) { const cx = i * 128 + off; x.beginPath(); x.moveTo(cx, row); x.lineTo(cx + cos(a * PI / 3) * 36, row + sin(a * PI / 3) * 26); x.stroke(); } x.fillStyle = '#f2c14e'; x.fillRect(0, 780, w, 24); x.fillRect(0, 340, w, 24); };
  const pj = W.outfit === 'pyjamas';
  const topM = pj ? knit('pj', '#d3202f', stripes) : knit('sweater', '#b81438', flakes);
  const sleeveM = pj ? knit('pj', '#d3202f', stripes, [1, 1.2]) : knit('sweaterPlain', '#b81438');
  const legM = pj ? sleeveM : knit('trousers', '#137a5a');
  const cuffM = knit('cuff', '#fff1dc'); const shoeM = mat(pj ? '#d3202f' : '#7a4326', { roughness: 0.7 });

  // torso: a rounded shell from just under the hips to the collar
  const spineB = [B.hips, B.spine02, B.spine01, B.spine, B.neck].filter(Boolean);
  const y0 = hips.y - Hh * (child ? 0.035 : 0.045), y1 = neck.y + Hh * 0.012, th = y1 - y0;
  const rw = shW * (child ? 0.6 : 0.62);
  const prof = [[0.001, 0], [0.8, 0.01], [1.06, 0.1], [1.0, 0.26], [0.88, 0.48], [0.9, 0.68], [0.86, 0.8], [0.64, 0.9], [0.36, 0.97], [0.001, 1]];
  const lg = new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r * rw, y * th))).getPoints(48), 56, -PI, PI * 2);
  const zAtY = (y) => { for (let k = 0; k < spineB.length - 1; k++) { const a = at(spineB[k]), b = at(spineB[k + 1]); if (y <= b.y) return a.z + (b.z - a.z) * clamp01((y - a.y) / max(1e-6, b.y - a.y)); } return at(spineB.at(-1)).z; };
  { const P = lg.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + y0; P.setXYZ(i, P.getX(i) + hips.x, y, P.getZ(i) * 0.8 + zAtY(y)); } lg.computeVertexNormals(); }
  const spineW = (v) => { for (let k = 0; k < spineB.length - 1; k++) { const a = at(spineB[k]).y, b = at(spineB[k + 1]).y; if (v.y <= b || k === spineB.length - 2) { const t = smooth(a, b, v.y); return [[id_(spineB[k]), 1 - t], [id_(spineB[k + 1] === B.neck ? spineB[k] : spineB[k + 1]), t]]; } } return [[id_(B.hips), 1]]; };
  skinned(obj, skeleton, lg, topM, spineW);
  const ring = (y, r, thick, m) => { const g = new THREE.TorusGeometry(r, thick, 14, 56); g.rotateX(PI / 2); g.scale(1, 1, 0.82); g.translate(hips.x, y, zAtY(y)); skinned(obj, skeleton, g, m, spineW); };
  ring(y0 + th * 0.07, rw * 1.04, Hh * 0.014, cuffM); ring(y0 + th * 0.945, rw * 0.47, Hh * 0.016, cuffM);
  { const g = new THREE.SphereGeometry(rw * 0.9, 32, 24); g.scale(1, 0.55, 0.76); g.translate(hips.x, hips.y - Hh * 0.01, hips.z); skinned(obj, skeleton, g, legM, () => [[id_(B.hips), 1]]); }
  { const g = tubeGeo([V(neck.x, neck.y - Hh * 0.03, neck.z), headP.clone().add(V(0, Hh * 0.03, 0))], () => rw * 0.34, { seg: 8, sides: 24 }); skinned(obj, skeleton, g, skinM, chainWeights([neck, headP, headP.clone().add(V(0, Hh * 0.1, 0))], [id_(B.neck), id_(B.head)])); }
  const sole = box.min.y;
  for (const side of ['left', 'right']) {
    const up = B[`${side}upleg`], knee = B[`${side}leg`], foot = B[`${side}foot`], toe = B[`${side}toebase`];
    const J = [at(up), at(knee), at(foot)]; const legR = Hh * (child ? 0.062 : 0.052);
    const chain = chainWeights(J, [id_(up), id_(knee)]);
    skinned(obj, skeleton, tubeGeo([J[0], J[0].clone().lerp(J[1], 0.5), J[1], J[1].clone().lerp(J[2], 0.5), J[2]], (t) => legR * (1.12 - 0.42 * t), { seg: 48, sides: 24 }), legM, (v) => (v.y > J[0].y - legR * 0.6 ? [[id_(B.hips), 0.5], [id_(up), 0.5]] : chain(v)));
    const cg = new THREE.TorusGeometry(legR * 0.74, Hh * 0.011, 12, 36); cg.rotateX(PI / 2); cg.translate(J[2].x, J[2].y + Hh * 0.008, J[2].z); skinned(obj, skeleton, cg, cuffM, () => [[id_(knee), 1]]);
    const ankle = J[2]; const tip = toe ? at(toe) : ankle.clone().add(V(0, 0, Hh * 0.07)); const sh = max(Hh * 0.03, (ankle.y - sole) * 0.78);
    const sg = new THREE.SphereGeometry(1, 36, 24); const len = max(Hh * 0.085, (tip.z - ankle.z) * 0.95 + Hh * 0.035); sg.scale(Hh * 0.058, sh, len);
    { const P = sg.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < -sh * 0.62) P.setY(i, -sh * 0.62); sg.computeVertexNormals(); }
    sg.translate(ankle.x, sole + sh * 0.62, ankle.z + len * 0.42); skinned(obj, skeleton, sg, shoeM, () => [[id_(foot), 1]]);
    // arm: sleeve, cuff, hand with fingers
    const arm = B[`${side}arm`], fore = B[`${side}forearm`], hand = B[`${side}hand`];
    const A = [at(arm), at(fore), at(hand)]; const dir0 = A[1].clone().sub(A[0]).normalize(); const start = A[0].clone().addScaledVector(dir0, -Hh * 0.025);
    const armR = Hh * (child ? 0.044 : 0.038); const cw = chainWeights(A, [id_(arm), id_(fore)]);
    skinned(obj, skeleton, tubeGeo([start, A[0].clone().lerp(A[1], 0.5), A[1], A[1].clone().lerp(A[2], 0.5), A[2]], (t) => armR * (1.18 - 0.4 * t), { seg: 48, sides: 24 }), sleeveM, (v) => { const t = v.clone().sub(A[0]).dot(dir0) / Hh; return t < 0.03 ? [[id_(arm), 0.55 + 0.45 * clamp01(t / 0.03)], [id_(B.spine), 0.45 * (1 - clamp01(t / 0.03))]] : cw(v); });
    const fdir = A[2].clone().sub(A[1]).normalize();
    const wg = new THREE.TorusGeometry(armR * 0.78, Hh * 0.01, 12, 32); wg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), fdir)); wg.translate(...A[2].toArray()); skinned(obj, skeleton, wg, cuffM, () => [[id_(fore), 1]]);
    const chains = hand.children.filter((c) => c.isBone).map((root) => { const list = [root]; let b = root; while ((b = b.children.find((c) => c.isBone))) list.push(b); return list; });
    const roots = chains.map((c) => at(c[0])); const knuckle = roots.length ? roots.reduce((t, p) => t.add(p), V()).multiplyScalar(1 / roots.length) : A[2].clone().addScaledVector(fdir, Hh * 0.045);
    // with full finger bones the hand follows them; stray bones are ignored and the hand continues the forearm
    const full = chains.length >= 4; const reachDir = full ? knuckle.clone().sub(A[2]) : fdir.clone(); const hl = full ? max(Hh * 0.04, reachDir.length()) : Hh * 0.036; reachDir.normalize();
    const palmN = abs(reachDir.z) < 0.9 ? V(0, 0, 1).addScaledVector(reachDir, -reachDir.z).normalize() : V(0, 1, 0);
    const across = palmN.clone().cross(reachDir).normalize();
    const palm = new THREE.SphereGeometry(1, 28, 20); palm.scale(Hh * 0.03, hl * 0.72, Hh * 0.019); palm.applyMatrix4(new THREE.Matrix4().makeBasis(across, reachDir, palmN)); palm.translate(...A[2].clone().addScaledVector(reachDir, hl * 0.6).toArray());
    skinned(obj, skeleton, palm, skinM, () => [[id_(hand), 1]]);
    const finger = (pts, ids, r) => skinned(obj, skeleton, tubeGeo(pts, (t) => r * (1 - 0.16 * t), { seg: 16, sides: 12 }), skinM, chainWeights(pts, ids, 0.35));
    if (full) for (const c of chains) { const pts = [A[2].clone().lerp(at(c[0]), 0.75), ...c.slice(0, 4).map(at)]; if (pts.length < 3) pts.push(pts[1].clone().addScaledVector(reachDir, hl * 0.6)); finger(pts, [id_(hand), ...c.slice(0, pts.length - 1).map(id_)], Hh * 0.0115); }
    else {
      for (let f = 0; f < 4; f++) { const o = (f - 1.5) * Hh * 0.0165; const a = A[2].clone().addScaledVector(reachDir, hl * 0.75).addScaledVector(across, o); const b = A[2].clone().addScaledVector(reachDir, hl * (1.55 + (f === 1 || f === 2 ? 0.12 : 0))).addScaledVector(across, o * 1.25); finger([a, a.clone().lerp(b, 0.5), b], [id_(hand), id_(hand)] /* no usable finger bones: the fingers move with the hand (stray bones stretched them) */, Hh * 0.0105); }
      const ta = A[2].clone().addScaledVector(reachDir, hl * 0.4).addScaledVector(across, (side === 'left' ? -1 : 1) * Hh * 0.024); const tb = ta.clone().addScaledVector(reachDir, hl * 0.5).addScaledVector(across, (side === 'left' ? -1 : 1) * Hh * 0.018);
      finger([ta, ta.clone().lerp(tb, 0.5), tb], [id_(hand), id_(hand)], Hh * 0.0125);
    }
  }
  // head: built in "design units", scaled to this skeleton and carried by the head bone
  const s = (W.headW * Hh) / (1.24 * W.head[0]);
  const { H, apply, mouthAt } = buildHead(W);
  const pivot = new THREE.Group(); pivot.position.copy(headP); const tiltG = new THREE.Group(); pivot.add(tiltG); H.scale.setScalar(s); H.position.set(0, 0.55 * s * W.head[1], 0.01 * Hh); tiltG.add(H);
  obj.add(pivot); obj.updateMatrixWorld(true); B.head.attach(pivot);
  const rnd = (k) => { const x = sin(seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const blinks = []; for (let t = 0.6 + rnd(0) * 2, k = 1; t < 600; k++) { blinks.push(t); if (rnd(k * 3) < 0.15) blinks.push(t + 0.34); t += 2.4 + rnd(k) * 2.6; }
  return {
    toon: true, found: true, debug: { toon: id },
    mouth: () => H.localToWorld(mouthAt.clone()),
    /** t song time, shape = singing mouth (or 0), shut = asleep 0..1, u shot time, actor (mood list), look = world point the eyes aim at. */
    pose(t, shape, shut = null, renderer = null, mood = null, u = 0, actor = null, look = null) {
      // blend from the resting face through every mood that is active at u (0.35 s ease in and out)
      const E = { ...REST };
      for (const k of actor?.mood || []) { const w = smooth(0, 1, min((u - k.t) / 0.35, (k.t + (k.dur ?? 60) - u) / 0.35)); const X = EXPRESSIONS[k.m]; if (w <= 0 || !X) continue; const to = { ...REST, ...X }; for (const key in E) E[key] += (to[key] - E[key]) * w; }
      const sh = typeof shape === 'number' ? { open: shape, wide: 1, round: 0 } : shape;
      if (sh && sh.open > 0.05) { const k = smooth(0.05, 0.25, sh.open); E.open = E.open * (1 - k) + clamp01(0.1 + sh.open * 0.75) * k; E.wide = E.wide * (1 - k) + (0.55 + 0.5 * (sh.wide ?? 1)) * k; E.round = E.round * (1 - k) + (sh.round || 0) * k; }
      if (look) { H.updateWorldMatrix(true, false); const p = H.worldToLocal(look.clone()); const ax = Math.atan2(p.x, max(0.2, p.z)), ay = Math.atan2(p.y, Math.hypot(p.x, p.z)); E.gx = THREE.MathUtils.clamp(E.gx + ax / 0.8, -0.85, 0.85); E.gy = THREE.MathUtils.clamp(E.gy + ay / 0.7, -0.8, 0.8); }
      let blink = 0; for (const b of blinks) { if (b > t) break; const k = (t - b) / 0.24; if (k < 1) blink = max(blink, k < 0.4 ? k / 0.4 : 1 - (k - 0.4) / 0.6); }
      if (shut != null) { E.lid = max(E.lid, shut); E.lidR = max(E.lidR, shut); E.open *= 1 - shut; E.happy = 0; }
      if (globalThis.__forceBlink != null) blink = globalThis.__forceBlink;
      tiltG.rotation.z = E.tilt * 0.8 + 0.012 * sin(t * 0.9 + seed);
      apply(E, blink);
    },
  };
}
