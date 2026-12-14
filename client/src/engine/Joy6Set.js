// Episode 56 v6 world: Joy5Set.js with smooth, many-coloured trees, a shaded tent over the baby, a decorated cradle and butterflies.
// Opt-in (setting.joy6); Joy5Set.js is unchanged. Everything that moves is a pure function of song time.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { limb } from './Toy5Deer.js';
import { groundY, riverZ, zoneAt, wake, pathDist, clamp, KNOLL, HILL, ZONES, POPS } from './Joy1World.js';

const { PI, sin, cos, min, max, abs, hypot, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len = 0.6) => smooth((t - a) / len);
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
const ball = (r, mat, x, y, z, parent, sc) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
const box = (w, h, d, mat, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function lumpy(r, mat, seed, amp = 0.16, detail = 2) {
  const g = new THREE.IcosahedronGeometry(r, detail); const p = g.attributes.position; const v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + amp * sin(v.x * 5.1 / r + seed) * sin(v.y * 4.3 / r + seed * 2) + amp * 0.6 * sin(v.z * 7.7 / r + seed * 3); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
const tint = (geo, c) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); const k = col(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };

/** a small flower: stem, five petals and a centre, coloured per vertex */
function flowerGeo(petal, centre = '#ffd84a', h = 0.16) {
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.006, 0.008, h, 5); stem.translate(0, h / 2, 0); parts.push(tint(stem.toNonIndexed(), '#5f9e4c'));
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const p = new THREE.SphereGeometry(0.032, 6, 4).toNonIndexed(); p.scale(1, 0.35, 0.7); p.rotateY(-a); p.translate(cos(a) * 0.034, h + 0.004, sin(a) * 0.034); parts.push(tint(p, petal)); }
  const c = new THREE.SphereGeometry(0.019, 6, 4).toNonIndexed(); c.translate(0, h + 0.012, 0); parts.push(tint(c, centre));
  for (const g of parts) g.deleteAttribute('uv');
  return mergeGeometries(parts);
}
const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });

/** instances that grow from nothing: items [{p, s, rot}] */
function patch(geo, mat, items, parent) {
  const im = new THREE.InstancedMesh(geo, mat, items.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true;
  const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); let last = -1;
  const set = (k) => {
    if (abs(k - last) < 0.002) return; last = k;
    im.visible = k > 0.002;
    items.forEach((it, i) => { const u = clamp(k * 1.6 - (i % 7) * 0.1); const s = it.s * (u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.18 * sin(PI * u)); q.setFromAxisAngle(V(0, 1, 0), it.rot); m.compose(it.p, q, V(s, s, s)); im.setMatrixAt(i, m); });
    im.instanceMatrix.needsUpdate = true;
  };
  set(0); parent.add(im); return set;
}

/** the family's corner: a cloth tent on four garlanded posts over the cradle, a woven rug, oil lamps, jars; wool fleece, linen
 * pillow, an embroidered cloth and flowers on the cradle; a soft halo behind the baby's head */
function familyCorner(G, cradle, tub, TOP, R) {
  const T = new THREE.Group(); G.add(T);
  const wood = std('#8a5a36'), linen = std('#fff3dc', { side: THREE.DoubleSide, emissive: '#6a5c44', emissiveIntensity: 0.25 }), blue = std('#3457b8', { side: THREE.DoubleSide, emissive: '#101c48', emissiveIntensity: 0.3 }), red = std('#b83c4a', { side: THREE.DoubleSide }), gold = std('#f2c14e', { roughness: 0.4, metalness: 0.35 }), clay = std('#c0703f'), leaf = std('#4f9a48');
  const petals = ['#ffffff', '#ffb3cf', '#ffd45c', '#c9a6ff'].map((c) => std(c, { roughness: 0.7 }));
  const put = (geo, mat, x, y, z, parent = T) => mesh(geo, mat, x, y, z, parent);
  const blob = (r, mat, x, y, z, parent = T, sc) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
  const flower = (x, y, z, k, parent = T, size = 1) => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; blob(0.022 * size, petals[k % 4], x + cos(a) * 0.024 * size, y + sin(a) * 0.024 * size, z, parent, [1, 1, 0.55]).castShadow = false; } blob(0.015 * size, gold, x, y, z + 0.012 * size, parent).castShadow = false; };
  const X = 1.95, ZB = -21.85, ZF = -19.95, HB = 2.5, HF = 2.3;
  // posts, wound with leaves and flowers
  for (const sx of [-1, 1]) for (const [z, h] of [[ZB, HB], [ZF, HF]]) {
    cyl(0.038, 0.05, h, wood, sx * X, TOP + h / 2, z, T);
    for (let i = 0; i < 26; i++) { const u = i / 26, a = u * PI * 9; const px = sx * X + cos(a) * 0.065, pz = z + sin(a) * 0.065, py = TOP + 0.12 + u * (h - 0.2); blob(0.038, leaf, px, py, pz, T, [1, 0.55, 1]); if (i % 4 === 1) flower(px, py + 0.02, pz + 0.035, i + (sx > 0 ? 1 : 0)); }
    blob(0.075, gold, sx * X, TOP + h + 0.05, z);
  }
  // the roof: striped woven cloth, sagging softly between the posts
  const roofY = (u, v) => TOP + HB + (HF - HB) * v - 0.14 * sin(PI * u) * (0.35 + 0.65 * sin(PI * v)) + 0.07;
  const NU = 26, NV = 10;
  for (let i = 0; i < NU; i++) {
    const g = new THREE.BufferGeometry(); const pos = [], idx = [];
    for (let j = 0; j <= NV; j++) for (const du of [0, 1]) { const u = (i + du) / NU, v = j / NV; pos.push(-X - 0.08 + u * (2 * X + 0.16), roofY(u, v), ZB - 0.08 + v * (ZF - ZB + 0.16)); }
    for (let j = 0; j < NV; j++) { const k = j * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    put(g, i % 6 === 0 ? blue : i % 6 === 3 ? red : linen, 0, 0, 0);
  }
  // scalloped edge with gold drops along the front and the back
  for (const [z, v] of [[ZF + 0.08, 1], [ZB - 0.08, 0]]) for (let i = 0; i < NU; i++) { const u = (i + 0.5) / NU; const x = -X - 0.08 + u * (2 * X + 0.16); const y = roofY(u, v); const c = put(new THREE.CircleGeometry(0.085, 18, PI, PI), i % 2 ? blue : gold, x, y, z); c.castShadow = false; blob(0.02, gold, x, y - 0.105, z).castShadow = false; }
  // flower swag under the front edge
  for (let i = 0; i <= 44; i++) { const u = i / 44; const x = -X + u * 2 * X; const y = roofY(u, 1) - 0.13 - 0.12 * abs(sin(u * PI * 4)); blob(0.035, leaf, x, y, ZF + 0.1, T, [1.3, 0.6, 0.8]).castShadow = false; if (i % 2 === 0) flower(x, y, ZF + 0.14, i / 2); }
  const curtain = (sx, z, h, mat, wide) => { const g = new THREE.PlaneGeometry(1, 1, 24, 24); const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = 0.5 - q.getY(i); const w = v < 0.55 ? wide * (1 - 0.82 * (v / 0.55) ** 1.6) : wide * (0.18 + 0.2 * (v - 0.55) / 0.45); q.setXYZ(i, sx * (X - 0.04 - u * w), TOP + h - 0.05 - v * (h - 0.12), z + sin(u * PI * 7) * 0.035); }
    g.computeVertexNormals(); put(g, mat, 0, 0, 0); blob(0.075, gold, sx * (X - 0.04 - wide * 0.1), TOP + h - 0.05 - 0.55 * (h - 0.12), z, T, [1.2, 0.55, 1.2]); };
  for (const sx of [-1, 1]) { curtain(sx, ZB + 0.06, HB, blue, 0.85); curtain(sx, ZF - 0.02, HF, red, 0.34); }
  // the star on the tent
  const star = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + PI / 2; const r = i % 4 === 0 ? 0.34 : i % 2 ? 0.07 : 0.17; if (i) star.lineTo(cos(a) * r, sin(a) * r); else star.moveTo(cos(a) * r, sin(a) * r); }
  const sm = new THREE.MeshBasicMaterial({ color: '#ffe9a0', side: THREE.DoubleSide, toneMapped: false });
  const starMesh = put(new THREE.ShapeGeometry(star), sm, 0, TOP + HF + 0.36, ZF + 0.1); starMesh.castShadow = false;
  // woven rug
  const rug = canvasTex(256, 256, (c) => { c.fillStyle = '#b4434c'; c.fillRect(0, 0, 256, 256); const ring = (r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(128, 128, r, 0, PI * 2); c.stroke(); }; ring(120, '#f2c14e', 8); ring(104, '#2f4f9e', 14); ring(88, '#fff0d4', 6); ring(58, '#2f8f7a', 10); ring(30, '#f2c14e', 7); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; c.fillStyle = i % 2 ? '#fff0d4' : '#f2c14e'; c.beginPath(); c.arc(128 + cos(a) * 73, 128 + sin(a) * 73, 6, 0, PI * 2); c.fill(); } });
  const mat2 = put(new THREE.CircleGeometry(0.93, 48), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 }), 0, TOP + 0.022, -20.3, G); mat2.rotation.x = -PI / 2; mat2.castShadow = false;
  // clay oil lamps with a small warm flame, and jars
  const flames = []; const flameM = new THREE.MeshBasicMaterial({ color: '#ffd36a', toneMapped: false });
  const lamp = (x, y, z) => { blob(0.075, clay, x, y, z, T, [1.25, 0.55, 1]); const f = blob(0.022, flameM, x + 0.08, y + 0.06, z, T, [1, 1.9, 1]); f.castShadow = false; flames.push(f); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffd98a', transparent: true, depthWrite: false, opacity: 0.55, blending: THREE.AdditiveBlending })); glow.position.set(x + 0.08, y + 0.07, z + 0.02); glow.scale.setScalar(0.3); T.add(glow); };
  const glowTex = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  for (const sx of [-1, 1]) { lamp(sx * (X - 0.02), TOP + 1.55, ZF + 0.12); lamp(sx * 1.7, TOP + 0.09, -19.85); }
  const jar = (x, z, s) => { const pts = [[0, 0], [0.1, 0], [0.16, 0.13], [0.13, 0.27], [0.065, 0.33], [0.09, 0.39]].map(([px, py]) => new THREE.Vector2(px * s, py * s)); put(new THREE.LatheGeometry(pts, 24), clay, x, TOP, z); for (let i = 0; i < 6; i++) flower(x + (i % 3 - 1) * 0.06 * s, TOP + (0.43 + (i % 2) * 0.06) * s, z + (i % 2) * 0.03, i, T, 1.3 * s); };
  jar(-1.75, -21.6, 1.1); jar(1.75, -21.55, 1.25); jar(1.35, -21.75, 0.8);
  // the cradle: wool fleece, linen pillow, embroidered cloth over both sides, flowers along the rim
  const wool = std('#fffaf0', { roughness: 1, emissive: '#5a5346', emissiveIntensity: 0.25 });
  for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 0.68, z = (R() - 0.5) * 0.33; blob(0.032 + R() * 0.016, wool, x, 0.375 + R() * 0.012, z, tub, [1, 0.6, 1]).castShadow = false; }
  blob(0.13, std('#f3e3c2', { roughness: 0.95 }), -0.22, 0.415, 0, tub, [0.95, 0.38, 1.15]);
  const weave = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, map: canvasTex(512, 128, (c) => { c.fillStyle = '#3457b8'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#b83c4a'; c.fillRect(0, 14, 512, 14); c.fillRect(0, 100, 512, 14); c.strokeStyle = '#fff3dc'; c.lineWidth = 6; for (const y of [42, 86]) { c.beginPath(); for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + ((x / 16) % 2 ? -7 : 7)); c.stroke(); } for (let x = 32; x < 512; x += 64) { c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(x, 50); c.lineTo(x + 14, 64); c.lineTo(x, 78); c.lineTo(x - 14, 64); c.fill(); c.fillStyle = '#fff3dc'; c.beginPath(); c.arc(x + 32, 64, 5, 0, PI * 2); c.fill(); } }) });
  for (const s of [-1, 1]) { const cl = put(new THREE.PlaneGeometry(0.82, 0.19), weave, 0, 0.33, s * 0.262, tub); cl.rotation.x = s * 0.14; const hem = put(new THREE.PlaneGeometry(0.82, 0.035), gold, 0, 0.235, s * 0.251, tub); hem.rotation.x = s * 0.14; hem.position.z = s * 0.265; }
  for (const s of [-1, 1]) for (let i = 0; i <= 9; i++) { const x = -0.4 + i * 0.089; blob(0.028, leaf, x, 0.43, s * 0.235, tub, [1.3, 0.7, 0.8]); if (i % 2 === 0) flower(x, 0.44, s * 0.262, i / 2 + (s > 0 ? 0 : 1), tub, 0.85); }
  // a soft halo behind the baby's head
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff1bd', transparent: true, depthWrite: false, opacity: 0.6, blending: THREE.AdditiveBlending })); halo.position.set(-0.24, 0.53, 0); halo.scale.setScalar(0.62); tub.add(halo);
  // motes of light drifting under the tent
  const motes = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff6d0', transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); m.scale.setScalar(0.05 + (i % 3) * 0.012); T.add(m); return m; });
  return (t) => {
    flames.forEach((f, i) => f.scale.set(1, 1.9 + 0.35 * sin(t * 9 + i * 2), 1));
    halo.material.opacity = 0.55 + 0.1 * sin(t * 1.6);
    starMesh.scale.setScalar(1 + 0.05 * sin(t * 2.2));
    motes.forEach((m, i) => { const u = (t * 0.09 + i / 26) % 1; m.position.set(-1.1 + (i * 0.37) % 2.2 + sin(t * 0.7 + i) * 0.08, TOP + 0.5 + u * 1.5, -21.3 + (i * 0.23) % 1.1); m.material.opacity = 0.75 * sin(PI * u); });
  };
}

/** butterflies drifting over the flowers */
function butterflies(G) {
  const cols = ['#ff7a3c', '#ffd23f', '#5fb4ff', '#c98bff', '#ff6fae', '#ffffff'];
  const home = [[-4, -14], [4.5, -16], [-7, -8], [8, -11], [-3, -26], [5, -24], [-10, 2], [2, -6], [11, -3], [-6, 18], [5, 14], [-13, 6], [9, -20], [-9, -19]];
  const wing = new THREE.CircleGeometry(0.075, 14); wing.translate(0.07, 0, 0); wing.scale(1, 0.75, 1); wing.rotateX(-PI / 2);
  const list = home.map(([x, z], i) => { const b = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide }); const l = new THREE.Mesh(wing, m), r = new THREE.Mesh(wing, m); r.scale.x = -1; const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.07, 4, 6), std('#4a3020')); body.rotation.x = PI / 2; b.add(l, r, body); G.add(b); return { b, l, r, x, z, i }; });
  return (t) => { for (const q of list) { const a = t * (0.35 + (q.i % 4) * 0.06) + q.i; const x = q.x + sin(a) * 1.4, z = q.z + sin(a * 1.7 + 1) * 0.9; q.b.position.set(x, groundY(x, z) + 0.7 + 0.35 * sin(a * 2.3) + (q.i % 3) * 0.3, z); q.b.rotation.y = Math.atan2(cos(a) * 1.4, cos(a * 1.7 + 1) * 1.53); const f = sin(t * 15 + q.i) * 0.9; q.l.rotation.z = f; q.r.rotation.z = -f; } };
}

export function buildJoy6() {
  const G = new THREE.Group(); G.name = 'joy6'; const R = rnd(56);
  const S = { group: G };

  // ---------------------------------------------------------------- sky, clouds, far hills, rainbow
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 40, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    map: canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [k, v] of [[0, '#3b4fd0'], [0.24, '#4f86ee'], [0.38, '#7fc4ff'], [0.45, '#d9c2ff'], [0.5, '#ffd9ee'], [1, '#ffd9ee']]) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
  sky.renderOrder = -10; G.add(sky);
  const puffTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,248,255,0.96)'); g.addColorStop(0.55, 'rgba(226,190,255,0.68)'); g.addColorStop(1, 'rgba(190,160,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  for (let c = 0; c < 16; c++) {
    const a = c / 16 * PI * 2 + 0.2; const r = 260; const y = 55 + (c % 4) * 22;
    for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false })); s.position.set(cos(a) * r + (k - 2.5) * 9, y + sin(k * 2.1) * 3, sin(a) * r); const z = 20 + (k % 3) * 8; s.scale.set(z * 1.4, z, 1); G.add(s); }
  }
  const hillMat = [std('#3fbf8f'), std('#8f86e0'), std('#4fb4dc')];
  const hill = (x, z, rx, h, rz, m) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), m); s.position.set(x, -0.3, z); s.scale.set(rx, h, rz); G.add(s); };
  for (let i = -4; i <= 4; i++) { hill(i * 46 + 8, -125 - (i % 2) * 12, 40, 20 + ((i + 9) % 3) * 5, 22, hillMat[(i + 8) % 3]); hill(i * 50 - 6, 185 + (i % 2) * 10, 40, 14 + ((i + 8) % 3) * 4, 22, hillMat[(i + 7) % 3]); }
  for (let i = -2; i <= 3; i++) { hill(-125, i * 48, 26, 17 + (i & 1) * 6, 36, hillMat[(i + 5) % 3]); hill(125, i * 48 - 10, 26, 15 + (i & 1) * 7, 36, hillMat[(i + 4) % 3]); }
  const bow = new THREE.Group(); bow.position.set(-22, -8, -92); G.add(bow);
  const bowMats = ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }); bow.add(new THREE.Mesh(new THREE.TorusGeometry(56 - i * 1.25, 0.66, 6, 90, PI), m)); return m; });

  // ---------------------------------------------------------------- the ground: one height field whose colour wakes
  const NX = 150, NZ = 200, X0 = -60, X1 = 60, Z0 = -60, Z1 = 100;
  const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); geo.rotateX(-PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const P = geo.attributes.position; const info = [];
  const colors = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i); P.setY(i, groundY(x, z));
    const pd = pathDist(x, z).d; const lane = segDist2(x, z, [[5, -2], [3.5, 4], [1.2, 9], [0, 12.4]]);
    info.push({ zone: zoneAt(x, z), spread: hypot(x - KNOLL[0], z - KNOLL[1]) * 0.09, path: max(1 - smooth((pd - 0.75) / 0.35), 1 - smooth((lane - 0.55) / 0.3)), bed: 1 - smooth((abs(z - riverZ(x)) - 2.1) / 0.7), var: 0.5 + 0.5 * sin(x * 0.9 + sin(z * 0.6) * 2) * sin(z * 0.8 - x * 0.3) });
  }
  geo.computeVertexNormals(); geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })); ground.receiveShadow = true; G.add(ground);
  const outer = new THREE.Mesh(new THREE.RingGeometry(68, 300, 64), std('#78b458')); outer.rotation.x = -PI / 2; outer.position.set(0, -0.65, 20); G.add(outer);
  const GRASS = [col('#f8f5f2'), col('#8fbf7c'), col('#76b957'), col('#6aaf4c')];
  const GRASS2 = [col('#ffffff'), col('#a6cf8c'), col('#93c865'), col('#86c25a')];
  const PATHC = [col('#e6dcea'), col('#f4c87c')]; const BEDC = col('#9fb8b4');
  const tmp = col('#fff'); const tmp2 = col('#fff'); let lastKey = '';
  const paint = (t) => {
    const key = ZONES.map((z) => wake(z, t).toFixed(3) + wake(z, t, 3.6).toFixed(3)).join(); if (key === lastKey) return; lastKey = key;
    for (let i = 0; i < info.length; i++) {
      const q = info[i]; const w = wake(q.zone, t, q.zone === 'knoll' ? q.spread : 0); const a = min(2, floor(w)); const k = clamp(w - a);
      tmp.copy(GRASS[a]).lerp(GRASS[a + 1], k); tmp2.copy(GRASS2[a]).lerp(GRASS2[a + 1], k); tmp.lerp(tmp2, q.var);
      if (q.path > 0) tmp.lerp(tmp2.copy(PATHC[0]).lerp(PATHC[1], clamp(w)), q.path);
      if (q.bed > 0) tmp.lerp(BEDC, q.bed);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.attributes.color.needsUpdate = true;
  };

  // ---------------------------------------------------------------- grass tufts and flowers that pop with their zone
  const bladeGeo = (() => { const a = []; for (let i = 0; i < 4; i++) { const c = new THREE.ConeGeometry(0.014, 0.13, 3).toNonIndexed(); c.translate(0, 0.065, 0); c.rotateZ((i - 1.5) * 0.32); c.rotateY(i * 1.7); c.deleteAttribute('uv'); a.push(tint(c, i % 2 ? '#8cc862' : '#569c42')); } return mergeGeometries(a); })();
  const groups = []; // {set, zone, level, spread}
  const free = (x, z) => pathDist(x, z).d > 1.05 && abs(z - riverZ(x)) > 2.7 && !(abs(x) < 1.0 && z > 11 && z < 20) && !(hypot(x, z + 20.2) < 2.7) && !(x > 3.8 && x < 9.8 && z > -8.8 && z < -4.8) && !(z > -20.2 && z < -15.4 && abs(x) < 2.4);
  const scatter = (n, pick) => { const out = []; let guard = 0; while (out.length < n && guard++ < n * 30) { const [x, z] = pick(); if (!free(x, z)) continue; out.push({ p: V(x, groundY(x, z) - 0.005, z), s: 0.75 + R() * 0.6, rot: R() * PI * 2, x, z }); } return out; };
  const byZone = (items) => { const m = {}; for (const it of items) (m[zoneAt(it.x, it.z)] ||= []).push(it); return m; };
  const sow = (items, g, level) => { for (const [zone, list] of Object.entries(byZone(items))) { const spread = zone === 'knoll' ? list.reduce((a, it) => a + hypot(it.x - KNOLL[0], it.z - KNOLL[1]), 0) / list.length * 0.09 : 0; groups.push({ set: patch(g, flowerMat, list, G), zone, level, spread }); } };
  const near = () => (R() < 0.42 ? [(R() - 0.5) * 24, -30 + R() * 17] : R() < 0.5 ? [(R() - 0.5) * 34, -14 + R() * 27] : [(R() - 0.5) * 36, 18 + R() * 34]);
  sow(scatter(2600, near), bladeGeo, 0);
  sow(scatter(420, near), flowerGeo('#ffffff', '#ffe27a', 0.11), 0);
  const FIELD = () => { const rows = floor(R() * 8); return [-15.5 + R() * 11.5, -1.5 + rows * 1.35 + (R() - 0.5) * 0.45]; };
  sow(scatter(300, FIELD), flowerGeo('#ffd23f', '#f08c2e', 0.2), 1);
  sow(scatter(160, FIELD), flowerGeo('#ff8fc0', '#ffd84a', 0.24), 2);
  sow(scatter(120, FIELD), flowerGeo('#8f7cf0', '#ffd84a', 0.22), 2);
  sow(scatter(150, () => [0.8 + R() * 6.4, 19.2 + R() * 6]), flowerGeo('#6c9bea', '#ffffff', 0.14), 0);
  sow(scatter(170, () => [HILL[0] + (R() - 0.5) * 11, HILL[1] + (R() - 0.5) * 11]), flowerGeo('#f7a8c8', '#ffd84a', 0.13), 1);
  sow(scatter(260, () => [(R() - 0.5) * 22, -30 + R() * 17]), flowerGeo('#f7a8c8', '#ffd84a', 0.12), 1);
  sow(scatter(220, () => [(R() - 0.5) * 22, -30 + R() * 17]), flowerGeo('#ffd23f', '#f08c2e', 0.13), 2);
  sow(scatter(200, () => [(R() - 0.5) * 36, -8 + R() * 56]), flowerGeo('#ffffff', '#ffd23f', 0.14), 1);
  sow(scatter(160, () => [(R() - 0.5) * 30, 22 + R() * 34]), flowerGeo('#ff9f6b', '#ffd84a', 0.16), 2);
  // v5: a fuller carpet of colour
  [['#ff4f6e', '#ffd23f'], ['#a86cf0', '#ffe27a'], ['#ff8a1f', '#fff2a0'], ['#2f9bff', '#ffffff'], ['#ff5fb0', '#ffd84a']].forEach(([p, c], k) => sow(scatter(190, near), flowerGeo(p, c, 0.13 + (k % 3) * 0.02), k % 3 === 0 ? 1 : 2));
  { const BUSH = ['#ff6fae', '#b487ff', '#ff9a3d', '#ffd23f', '#ff5a5f', '#6fb4ff']; const leafB = std('#3fae3a'); const mats = BUSH.map((c) => std(c, { roughness: 0.7 })); const R2 = rnd(560);
    let n = 0, guard = 0;
    while (n < 46 && guard++ < 900) { const x = (R2() < 0.5 ? -1 : 1) * (10 + R2() * 16), z = -34 + R2() * 84; if (!free(x, z) || (x < -3 && z > -3 && z < 10)) continue;
      const b = new THREE.Group(); b.position.set(x, groundY(x, z) - 0.04, z); b.scale.setScalar(0.7 + R2() * 0.7); G.add(b); b.add(lumpy(0.45, leafB, n, 0.18, 2)); b.children[0].position.y = 0.22; b.children[0].scale.y = 0.75;
      for (let i = 0; i < 22; i++) { const a = i * 2.399963, q = 0.15 + 0.85 * (i / 22); const rr = 0.47 * Math.sqrt(1 - q * q); ball(0.065, mats[n % mats.length], cos(a) * rr, 0.22 + 0.34 * q, sin(a) * rr, b).castShadow = false; }
      n++; } }
  // path verges
  { const items = []; for (let i = 1; i < 5; i++) { const a = [[5.0, -2.0], [6.8, -7.5], [6.8, -11.0], [5.2, -13.8], [3.2, -15.6]]; const p = a[i - 1], q = a[i]; const len = hypot(q[0] - p[0], q[1] - p[1]); const nx = -(q[1] - p[1]) / len, nz = (q[0] - p[0]) / len; for (let d = 0; d < len; d += 0.3) for (const s of [-1, 1]) { const x = p[0] + (q[0] - p[0]) * d / len + nx * s * (1.15 + R() * 0.25), z = p[1] + (q[1] - p[1]) * d / len + nz * s * (1.15 + R() * 0.25); items.push({ p: V(x, groundY(x, z), z), s: 0.9 + R() * 0.5, rot: R() * 6 }); } } const g = [flowerGeo('#ffffff', '#ffd23f', 0.13), flowerGeo('#f7a8c8', '#ffd84a', 0.12)]; S.verge = g.map((q, k) => ({ set: patch(q, flowerMat, items.filter((_, i) => i % 2 === k && i < items.length / 2), G) })); S.verge2 = g.map((q, k) => ({ set: patch(q, flowerMat, items.filter((_, i) => i % 2 === k && i >= items.length / 2), G) })); }
  // field wattle, low, on the north and east sides only
  const wood = std('#9a7350'), wood2 = std('#b98e63');
  for (let x = -16; x <= -4; x += 0.6) cyl(0.035, 0.045, 0.36, wood, x, 0.16, -2.4, G, 6);
  for (const y of [0.14, 0.27]) box(12.2, 0.04, 0.04, wood2, -10, y, -2.4, G);
  for (let z = -2.4; z <= 9.4; z += 0.6) cyl(0.035, 0.045, 0.36, wood, -3.6, 0.16, z, G, 6);
  for (const y of [0.14, 0.27]) box(0.04, 0.04, 11.8, wood2, -3.6, y, 3.5, G);

  // ---------------------------------------------------------------- river, ice rims, sparkles
  const ribbon = (off, w, y, mat) => { const pos = []; const idx = []; const N = 120; for (let i = 0; i <= N; i++) { const x = -60 + i; const z = riverZ(x) + off; pos.push(x, y, z - w / 2, x, y, z + w / 2); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); G.add(m); return m; };
  const water = std('#1fb4e8', { roughness: 0.18 }); ribbon(0, 4.7, -0.27, water);
  const ice = std('#f2f7fa', { roughness: 0.25, transparent: true, opacity: 0.92 }); ribbon(-1.85, 0.95, -0.255, ice); ribbon(1.85, 0.95, -0.255, ice);
  const sparkTex = canvasTex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
  const sprite = (parent, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, opacity: 0 })); s.scale.setScalar(size); parent.add(s); return s; };
  const glints = []; for (let i = 0; i < 90; i++) { const x = -26 + R() * 52; const s = sprite(G, 0.09 + R() * 0.08); s.position.set(x, -0.22, riverZ(x) + (R() - 0.5) * 3.6); glints.push({ s, ph: R() * 6, x }); }
  for (let i = 0; i < 46; i++) { const x = -30 + R() * 60; if (abs(x) < 1.4) continue; const side = i % 2 ? 1 : -1; const z = riverZ(x) + side * (2.3 + R() * 0.5); const m = lumpy(0.09 + R() * 0.14, std(i % 3 ? '#c9c5bc' : '#a9a69e'), i); m.position.set(x, groundY(x, z) + 0.03, z); m.scale.y = 0.55; G.add(m); }

  // ---------------------------------------------------------------- the footbridge
  const deckY = (z) => 0.15 * min(clamp((z - 12.4) / 1.5), clamp((18.6 - z) / 1.5));
  for (let z = 12.45; z < 18.6; z += 0.21) box(1.42, 0.05, 0.19, z % 0.42 < 0.21 ? wood2 : std('#a87f56'), 0, deckY(z) - 0.025, z, G);
  for (const x of [-0.74, 0.74]) { for (let z = 12.6; z <= 18.5; z += 1.15) cyl(0.04, 0.05, 0.78, wood, x, deckY(z) + 0.2, z, G, 8); box(0.07, 0.06, 6.0, wood2, x, 0.68, 15.5, G); box(0.1, 0.14, 4.4, wood, x * 0.98, 0.02, 15.5, G); }

  // ---------------------------------------------------------------- the bramble that becomes a rose arch
  const stemM = std('#8a5a6e', { roughness: 0.8 }); const bramble = new THREE.Group(); bramble.position.set(0, 0.02, 19.2); G.add(bramble);
  const halves = [-1, 1].map((side) => {
    const h = new THREE.Group(); bramble.add(h);
    for (let i = 0; i < 9; i++) {
      const x0 = side * (0.95 - i * 0.02); const z = (i % 3 - 1) * 0.16; const hi = 0.24 + (i % 4) * 0.1;
      h.add(limb([[x0, 0.02, z, 0.032], [side * (0.55 - (i % 3) * 0.1), hi + 0.16, z + 0.08, 0.024], [side * (0.1 - (i % 2) * 0.25), hi * 0.55, -z, 0.015]], stemM, 6, 6));
      for (let k = 0; k < 5; k++) { const c = mesh(new THREE.ConeGeometry(0.018, 0.05, 6), stemM, side * (0.85 - k * 0.19), 0.1 + hi * sin((k + 1) / 6 * PI) + 0.03, z + ((k % 2) - 0.5) * 0.07, h); c.rotation.set((k % 2 ? 1 : -1) * 0.8, 0, (k - 2) * 0.4); ball(0.011, stemM, c.position.x, c.position.y + 0.028, c.position.z + (k % 2 ? 0.02 : -0.02), h); }
    }
    return h;
  });
  const roseGeo = flowerGeo('#ff9ec4', '#ffe27a', 0.02); const roseGeo2 = flowerGeo('#fff2f7', '#ffd23f', 0.02);
  const roses = []; for (let i = 0; i < 64; i++) { const side = i % 2 ? 1 : -1; const m = new THREE.Mesh(i % 3 ? roseGeo : roseGeo2, flowerMat); const x = side * (0.12 + R() * 0.85); m.position.set(x, 0.14 + R() * 0.38, (R() - 0.5) * 0.45); m.rotation.set((R() - 0.5) * 1.2, R() * 6, (R() - 0.5) * 1.2); m.userData = { s: 1.4 + R() * 1.1, at: 55.88 + R() * 0.8 }; halves[side < 0 ? 0 : 1].add(m); roses.push(m); }

  // ---------------------------------------------------------------- rocks, meeting stone, pine
  const rock = std('#b9b4aa', { roughness: 0.93 }); const moss = std('#8dbf6a');
  const mosses = [];
  for (const [x, z, r, h, seed] of [[3.6, 21.6, 0.9, 1.2, 1], [5.0, 22.8, 1.2, 1.7, 2], [2.4, 23.0, 0.6, 0.8, 3], [4.6, 20.6, 0.45, 0.55, 4]]) {
    const m = lumpy(r, rock, seed); m.scale.y = h / (r * 2) * 1.25; m.position.set(x, groundY(x, z) + h * 0.38, z); G.add(m);
    const cap = lumpy(r * 0.78, moss, seed + 9, 0.2); cap.scale.set(1, 0.3, 1); cap.position.set(x, groundY(x, z) + h * 0.38 + h * 0.55, z); G.add(cap); mosses.push(cap);
    const items = []; for (let i = 0; i < 26; i++) { const a = R() * PI * 2, d = Math.sqrt(R()) * r * 0.65; items.push({ p: V(x + cos(a) * d, cap.position.y + r * 0.19 * (1 - (d / r) ** 2), z + sin(a) * d), s: 0.7 + R() * 0.5, rot: R() * 6 }); }
    groups.push({ set: patch(flowerGeo('#6c9bea', '#ffffff', 0.08), flowerMat, items, G), zone: 'rocks', level: 0, spread: 0 });
  }
  const stone = lumpy(0.7, std('#c4bfb2'), 11, 0.07); stone.scale.y = 0.34; stone.position.set(8.6, 0.34, -7.4); G.add(stone);
  const lichen = lumpy(0.45, std('#b9cf8a'), 12, 0.15); lichen.scale.y = 0.07; lichen.position.set(8.6, 0.56, -7.4); G.add(lichen);

  // ---------------------------------------------------------------- trees
  const frostLeaf = col('#dfeae4');
  const leafMats = ['#2f9e4a', '#62c23c', '#1f9672', '#ff8fbe', '#b58cf2', '#ffc93c', '#ff8a4c', '#ff6b7d', '#fff0f6', '#35c4b0', '#a6dc3a'].map((c) => std(c, { roughness: 0.9 }));
  const fruitM = ['#e8333f', '#ffd23f', '#ffffff', '#ff5fa8'].map((c) => std(c, { roughness: 0.55 }));
  // a smooth round crown of many soft balls, one colour per tree, dotted with fruit or flowers
  const bloom = (x, z, h, k) => { const t = new THREE.Group(); t.position.set(x, groundY(x, z) - 0.05, z); G.add(t); t.add(limb([[0, 0, 0, h * 0.055], [0.05 * (k % 3 - 1), h * 0.34, 0, h * 0.035], [0, h * 0.55, 0, h * 0.02]], std('#8a6248'), 10, 5));
    const main = leafMats[3 + (k * 5) % 8], second = leafMats[3 + (k * 5 + 3) % 8]; const cy = h * 0.68, R0 = h * 0.24;
    const puff = (r, m, px, py, pz) => { const b = mesh(new THREE.SphereGeometry(r, 20, 14), m, px, py, pz, t); return b; };
    puff(R0, main, 0, cy, 0);
    for (let i = 0; i < 12; i++) { const q = 1 - (i + 0.5) / 7.5; const rr = Math.sqrt(max(0, 1 - q * q)); const a = i * 2.399963 + k; puff(R0 * (0.44 + (i % 3) * 0.07), i % 5 === 0 ? second : main, cos(a) * rr * R0 * 0.92, cy + q * R0 * 0.85, sin(a) * rr * R0 * 0.92); }
    for (let i = 0; i < 16; i++) { const q = 0.9 - i / 10; const rr = Math.sqrt(max(0, 1 - q * q)); const a = i * 2.399963 + k * 2; const f = puff(h * 0.022, fruitM[k % 4], cos(a) * rr * R0 * 1.32, cy + q * R0 * 1.15, sin(a) * rr * R0 * 1.32); f.castShadow = false; } };
  const leafGreen = leafMats.map((m) => m.color.clone()); const thawTrees = (k) => leafMats.forEach((m, i) => m.color.copy(frostLeaf).lerp(leafGreen[i], 0.45 + 0.55 * k));
  const bark = std('#8a7c70'); const snowM = std('#f4f8fa');
  const fir = (x, z, h, k) => { const t = new THREE.Group(); t.position.set(x, groundY(x, z) - 0.05, z); G.add(t); cyl(h * 0.035, h * 0.06, h * 0.25, bark, 0, h * 0.12, 0, t); const frost = []; for (let i = 0; i < 4; i++) { const r = h * (0.27 - i * 0.052); const c = mesh(new THREE.ConeGeometry(r, h * 0.3, 28), leafMats[k % 3], 0, h * (0.32 + i * 0.19), 0, t); c.rotation.y = i * 0.6 + k; const f = mesh(new THREE.ConeGeometry(r * 0.62, h * 0.13, 28), snowM, 0, c.position.y + h * 0.095, 0, t); frost.push(f); } return frost; };
  const birch = (x, z, h, k) => { const t = new THREE.Group(); t.position.set(x, groundY(x, z) - 0.05, z); G.add(t); t.add(limb([[0, 0, 0, h * 0.04], [(k % 3 - 1) * 0.12, h * 0.55, 0, h * 0.028], [(k % 3 - 1) * 0.05, h * 0.95, 0.05, h * 0.01]], std('#e8e4da'), 8, 5)); for (let i = 0; i < 6; i++) ball(0.045, std('#5d564e'), (i % 2 ? 0.02 : -0.02), h * (0.12 + i * 0.08), h * 0.035, t, [1.4, 0.35, 0.6]); for (let i = 0; i < 11; i++) { const a = i * 2.4 + k; const q = new THREE.Mesh(new THREE.SphereGeometry(h * (0.09 + (i % 3) * 0.02), 18, 12), leafMats[[0, 1, 2, 10, 9, 5, 3, 4][(k * 3) % 8]]); q.castShadow = true; q.position.set(cos(a) * h * 0.13 * (1 - i / 16), h * (0.66 + (i % 6) * 0.065), sin(a) * h * 0.13 * (1 - i / 16)); t.add(q); } };
  for (let i = 0; i < 46; i++) { const x = -34 + i * 1.5 + (R() - 0.5) * 1.2; const z = -32.5 - R() * 7; if (i % 7 === 0) fir(x, z, 4.6 + R() * 3, i); else if (i % 3 === 1) birch(x, z, 4.2 + R() * 3.2, i); else bloom(x, z, 4.4 + R() * 3, i); }
  for (const [x, z] of [[-21, -14], [-23, -4], [-19, 8], [-24, 24], [-17, 30], [-21, 44], [22, -18], [24, -6], [21, 18], [19, 30], [23, 42], [13, -26], [-13, -27], [12, -15], [-15, -12]]) { const k = floor(R() * 9); (k === 0 ? fir : k < 4 ? birch : bloom)(x + R(), z + R(), 3.6 + R() * 2.2, k + floor(abs(x))); }
  fir(6.5, 24.5, 3.2, 1);
  for (let i = 0; i < 6; i++) ball(0.06, std('#8a5a36'), 6.5 + (R() - 0.5) * 1.4, groundY(6.5, 24.5) + 0.05, 24.0 + (R() - 0.5), G, [1, 0.8, 1.3]);
  const hillFrost = fir(17, 6, 3.5, 2);
  // v6: coloured groves and flower bushes over the far plain, well away from the path, the river and the walking lanes
  { const r = rnd(611); const clear = (x, z) => pathDist(x, z) > 3 && abs(z - riverZ(x)) > 3.5;
    for (let i = 0, n = 0; n < 34 && i < 400; i++) { const x = (r() < 0.5 ? -1 : 1) * (13 + r() * 27), z = -8 + r() * 66; if (!clear(x, z)) continue; bloom(x, z, 2.6 + r() * 2.4, n++); }
    const bushes = ['#ff6fae', '#ffd23f', '#b58cf2', '#ff7a4a', '#ffffff', '#e8404f'].map((c) => std(c, { roughness: 0.8 }));
    for (let i = 0, n = 0; n < 60 && i < 600; i++) { const x = (r() < 0.5 ? -1 : 1) * (9 + r() * 26), z = -12 + r() * 62; if (!clear(x, z)) continue; const y = groundY(x, z); const g = 0.28 + r() * 0.22; const b = mesh(new THREE.SphereGeometry(g, 14, 10), leafMats[n % 3], x, y + g * 0.45, z, G); b.scale.y = 0.7;
      for (let k = 0; k < 14; k++) { const q = 0.95 - k / 18; const rr = Math.sqrt(max(0, 1 - q * q)); const an = k * 2.399963 + i; const f = mesh(new THREE.SphereGeometry(g * 0.17, 8, 6), bushes[n % 6], x + cos(an) * rr * g, y + g * 0.45 + q * g * 0.72, z + sin(an) * rr * g, G); f.castShadow = false; } n++; } }

  // ---------------------------------------------------------------- the Singing Tree
  const tree = new THREE.Group(); G.add(tree);
  const trunkM = std('#8a7c70', { roughness: 0.95 });
  tree.add(limb([[0, 0.85, -25, 0.56], [0, 1.6, -25, 0.44], [0, 2.9, -24.9, 0.4], [0, 3.6, -24.8, 0.34]], trunkM, 16, 6));
  const tips = [[-4.6, 7.4, -22.6], [4.8, 7.8, -22.8], [-2.4, 9.6, -24.6], [2.2, 10.0, -23.8], [0.1, 9.2, -20.6], [-3.4, 8.6, -26.4], [3.6, 8.4, -26.2], [0, 10.4, -25.4]];
  for (let i = 0; i < tips.length; i++) { const [x, y, z] = tips[i]; tree.add(limb([[0, 3.4, -24.85, 0.26], [x * 0.42, 3.4 + (y - 3.4) * 0.62, -24.85 + (z + 24.85) * 0.42, 0.13], [x, y, z, 0.035]], trunkM, 9, 6)); }
  tree.add(limb([[0, 3.3, -24.8, 0.2], [-0.9, 4.3, -23.9, 0.09], [-1.9, 4.35, -22.9, 0.035]], trunkM, 8, 6));
  tree.add(limb([[0, 3.4, -24.8, 0.2], [0.8, 4.4, -24.2, 0.09], [1.6, 4.55, -23.5, 0.035]], trunkM, 8, 6));
  S.perch = [V(-1.6, 4.44, -23.15), V(1.45, 4.66, -23.6), V(-1.0, 4.45, -23.8)];
  const canopy = (() => { const a = []; const r = rnd(77); while (a.length < 1100) { const x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1; const d = x * x + y * y + z * z; if (d > 1 || d < 0.3) continue; a.push({ p: V(x * 6.1, 8.1 + y * 3.1, -23.4 + z * 4.9), s: 0.75 + r() * 0.6, rot: r() * 6 }); } return a; })();
  const clump = (c, rad, n, c2) => { const parts = []; const r = rnd(5); for (let i = 0; i < n; i++) { const g = new THREE.IcosahedronGeometry(rad * (0.45 + r() * 0.3), 1); { const q = g.attributes.position, nr = g.attributes.normal, v = V(); for (let j = 0; j < q.count; j++) { v.fromBufferAttribute(q, j).normalize(); nr.setXYZ(j, v.x, v.y, v.z); } } g.translate((r() - 0.5) * rad * 1.8, (r() - 0.5) * rad * 1.1, (r() - 0.5) * rad * 1.8); g.deleteAttribute('uv'); parts.push(tint(g, i % 3 ? c : c2)); } return mergeGeometries(parts); };
  const vmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const vbloom = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: '#6a5860', emissiveIntensity: 0.25 });
  const buds = patch(clump('#f6d3df', 0.09, 4, '#ffffff'), vmat, canopy.filter((_, i) => i % 3 === 0), tree);
  const leaves = patch(clump('#4fc23c', 0.42, 9, '#86e05a'), vmat, canopy.filter((_, i) => i % 2 === 0), tree);
  const blossom = patch(clump('#ff9fcb', 0.4, 12, '#ffe3f2'), vbloom, canopy.filter((_, i) => i % 2 === 1), tree);
  const frostTwigs = patch(clump('#eef5f8', 0.1, 3, '#dde8ee'), vmat, canopy.filter((_, i) => i % 7 === 0), tree);
  const petalGeo = new THREE.CircleGeometry(0.045, 7); petalGeo.scale(1, 0.7, 1);
  const petals = new THREE.InstancedMesh(petalGeo, new THREE.MeshStandardMaterial({ color: '#ffe3ee', emissive: '#8a6a76', emissiveIntensity: 0.3, side: THREE.DoubleSide }), 240); petals.frustumCulled = false; G.add(petals);
  const seeds = Array.from({ length: 240 }, (_, i) => ({ x: (R() - 0.5) * 11, z: -23.6 + (R() - 0.5) * 9, h: 4.6 + R() * 4, ph: R() * 6, v: 0.55 + R() * 0.5, d: (i % 120) / 120 }));
  const dummy = new THREE.Object3D();
  const shower = (t) => {
    const burst = t >= 160.58 && t < 176; const drift = t >= 262;
    petals.visible = burst || drift; if (!petals.visible) return;
    seeds.forEach((s, i) => {
      let age; if (burst) age = t - 160.58 - s.d * (i < 120 ? 1.4 : 8); else age = (t - 262 - s.d * 9);
      const y = s.h - age * s.v * 1.35; const gy = groundY(s.x, s.z) + 0.02;
      if (age < 0) dummy.scale.setScalar(0); else dummy.scale.setScalar(1);
      dummy.position.set(s.x + sin(t * 1.3 + s.ph) * 0.35, max(gy, y), s.z + cos(t * 1.1 + s.ph) * 0.25);
      if (y > gy) dummy.rotation.set(t * 2.1 + s.ph, s.ph, t * 1.7); else dummy.rotation.set(-PI / 2, 0, s.ph);
      dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix);
    }); petals.instanceMatrix.needsUpdate = true;
  };

  // ---------------------------------------------------------------- the family's corner
  const TOP = 1.0;
  const matDisc = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 40), std('#7fae5c'), 0, TOP + 0.005, -20.2, G); matDisc.castShadow = false;
  const willow = std('#b98a55'), willow2 = std('#9c7044'), straw = std('#efd98a');
  const cradle = new THREE.Group(); cradle.position.set(0, TOP, -20.4); G.add(cradle);
  const tub = new THREE.Group(); cradle.add(tub);
  box(0.74, 0.05, 0.4, willow2, 0, 0.2, 0, tub);
  for (const s of [-1, 1]) { const side = box(0.78, 0.18, 0.035, willow, 0, 0.31, s * 0.215, tub); side.rotation.x = s * 0.14; for (let k = 0; k < 2; k++) box(0.8, 0.022, 0.045, willow2, 0, 0.27 + k * 0.085, s * (0.2 + k * 0.012), tub); box(0.035, 0.22, 0.43, willow, s * 0.39, 0.33, 0, tub); }
  for (let i = 0; i < 60; i++) { const s = cyl(0.008, 0.008, 0.2, straw, (R() - 0.5) * 0.66, 0.33 + R() * 0.07, (R() - 0.5) * 0.34, tub, 4); s.rotation.set(PI / 2 + (R() - 0.5), 0, R() * PI); }
  for (const s of [-1, 1]) { const rk = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.027, 8, 28, 1.7), willow2); rk.rotation.set(0, PI / 2, -PI / 2 - 0.85); rk.position.set(s * 0.33, 0.37, 0); rk.castShadow = true; cradle.add(rk); for (const e of [-1, 1]) ball(0.035, willow, s * 0.33, 0.14, e * 0.25, cradle); }
  // the baby: swaddled, asleep, smiling
  const baby = new THREE.Group(); baby.position.set(0.03, 0.47, 0); tub.add(baby);
  const swaddle = std('#fdf7ea', { roughness: 0.85 }), band = std('#f4dfc0'), skin = std('#e8b48c', { roughness: 0.6 }), dark = std('#4a2c20'), rosy = std('#ee8f86', { roughness: 0.7 });
  baby.add(limb([[-0.08, 0.0, 0, 0.1], [0.08, 0.0, 0, 0.11], [0.27, -0.015, 0, 0.055]], swaddle, 16, 6));
  for (const x of [0.0, 0.11]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.012, 8, 28), band); r.rotation.y = PI / 2; r.position.x = x; baby.add(r); }
  const head = new THREE.Group(); head.position.set(-0.2, 0.05, 0); head.scale.setScalar(1.18); head.rotation.set(-0.45, 0, -0.38); baby.add(head);
  ball(0.1, skin, 0, 0, 0, head); const coif = new THREE.Mesh(new THREE.SphereGeometry(0.108, 24, 16, 0, PI * 2, 0, PI * 0.4), swaddle); coif.rotation.z = 1.55; head.add(coif);
  // face looks up (+y) with the chin toward the feet (+x)
  for (const s of [-1, 1]) { const lid = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0035, 6, 14, PI), dark); lid.rotation.set(-PI / 2, 0, -PI / 2); lid.position.set(-0.008, 0.096, s * 0.033); head.add(lid); ball(0.017, rosy, 0.028, 0.089, s * 0.052, head, [1, 0.35, 1]); }
  ball(0.011, skin, 0.022, 0.101, 0, head); const smile = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0032, 6, 14, PI), std('#b5645c')); smile.rotation.set(-PI / 2, 0, -PI / 2); smile.position.set(0.046, 0.09, 0); head.add(smile);
  S.cradle = tub; S.babyPos = V(-0.2, TOP + 0.5, -20.4);
  const corner = familyCorner(G, cradle, tub, TOP, R);
  // Mary's mossy log, Joseph's staff, the travellers' bundle
  const logM = cyl(0.16, 0.17, 0.9, std('#8a6a4a'), -1.25, TOP + 0.14, -20.9, G, 18); logM.rotation.x = PI / 2;
  for (const s of [-1, 1]) { const e = cyl(0.14, 0.14, 0.02, std('#d8b98c'), -1.25, TOP + 0.14, -20.9 + s * 0.455, G, 18); e.rotation.x = PI / 2; }
  for (let i = 0; i < 5; i++) ball(0.07, moss, -1.33 + (i % 2) * 0.05, TOP + 0.27, -21.25 + i * 0.17, G, [1, 0.4, 1.2]);
  const staff = cyl(0.02, 0.028, 1.6, std('#7a5634'), 0.62, TOP + 0.78, -24.42, G, 8); staff.rotation.x = -0.14;
  ball(0.19, std('#c9b08a'), -0.9, TOP + 0.15, -24.3, G, [1.25, 0.8, 1]); ball(0.06, std('#8a6a4a'), -0.9, TOP + 0.32, -24.3, G); const roll = cyl(0.09, 0.09, 0.5, std('#6f8fbf'), -0.55, TOP + 0.09, -24.35, G); roll.rotation.z = PI / 2;

  // ---------------------------------------------------------------- the five gifts
  const gift = (build) => { const g = new THREE.Group(); build(g); G.add(g); g.visible = false; return g; };
  const bloomGeo = flowerGeo('#ffd23f', '#f08c2e', 0.24);
  const flower = () => gift((g) => { const f = new THREE.Mesh(bloomGeo, flowerMat); f.scale.setScalar(1.35); f.castShadow = true; g.add(f); ball(0.02, std('#5f9e4c'), 0.025, 0.12, 0, g, [1.8, 0.35, 0.9]); });
  S.gifts = {
    pebble: gift((g) => ball(0.055, std('#f4f6f8', { roughness: 0.25 }), 0, 0.035, 0, g, [1.25, 0.65, 1])),
    pinecone: gift((g) => { for (let i = 0; i < 5; i++) { const c = mesh(new THREE.ConeGeometry(0.052 - i * 0.008, 0.045, 9), std(i % 2 ? '#8a5a36' : '#9c6a42'), 0, 0.02 + i * 0.024, 0, g); c.rotation.y = i * 0.7; } }),
    feather: gift((g) => { const f = ball(0.075, std('#ffffff', { roughness: 0.6, emissive: '#8a8f99', emissiveIntensity: 0.2 }), 0, 0.015, 0, g, [1, 0.09, 0.32]); f.rotation.y = 0.2; box(0.19, 0.005, 0.006, std('#d8d2c4'), 0.01, 0.022, 0, g); }),
    flowerA: flower(), flowerB: flower(),
  };

  // ---------------------------------------------------------------- birds
  const birdM = std('#9a5f3c'), breast = std('#f2442c'), beak = std('#ffb02e'), eyeM = std('#151515', { roughness: 0.2 });
  const bird = (k) => { const g = new THREE.Group(); ball(0.085, birdM, 0, 0.075, 0, g, [1, 0.92, 1.25]); ball(0.066, breast, 0, 0.065, 0.045, g, [0.95, 0.95, 1]); ball(0.058, birdM, 0, 0.155, 0.075, g); const b = mesh(new THREE.ConeGeometry(0.017, 0.045, 8), beak, 0, 0.15, 0.145, g); b.rotation.x = PI / 2; for (const s of [-1, 1]) ball(0.011, eyeM, s * 0.035, 0.175, 0.115, g); const tail = box(0.05, 0.012, 0.11, birdM, 0, 0.09, -0.13, g); tail.rotation.x = 0.35; const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.07, 0.095, 0); ball(0.07, birdM, s * 0.035, 0, -0.01, w, [0.9, 0.18, 1.1]); g.add(w); return w; }); for (const s of [-1, 1]) cyl(0.005, 0.005, 0.05, beak, s * 0.028, 0.012, 0.01, g, 5); g.userData = { wings }; g.scale.setScalar(0.72 * k); G.add(g); return g; };
  S.robins = [bird(1), bird(0.92), bird(0.96)]; S.plainBirds = [0, 1, 2, 3, 4].map(() => bird(1.1));

  // ---------------------------------------------------------------- sparkle bursts on the lyric words
  const bursts = POPS.map(([at, x, z], n) => { const list = []; const r = rnd(200 + n); for (let i = 0; i < 18; i++) { const s = sprite(G, 0.11); list.push({ s, a: r() * PI * 2, d: 0.3 + r() * 1.6, v: 0.5 + r() }); } return { at, x, z, y: n === 11 ? 5.6 : groundY(x, z) + 0.3, list, wide: n === 11 ? 3 : n === 0 ? 2 : 1 }; });

  // ---------------------------------------------------------------- per frame
  const flutter = butterflies(G);
  S.update = (t) => {
    corner(t); flutter(t);
    paint(t);
    for (const g of groups) { const w = wake(g.zone, t, g.spread); g.set(clamp(w - g.level)); }
    const vg = up(t, 70, 6), vg2 = up(t, 78, 8); for (const v of S.verge) v.set(vg); for (const v of S.verge2) v.set(vg2);
    const knoll = wake('knoll', t);
    thawTrees(up(t, 24.84, 6));
    frostTwigs(1 - clamp(knoll)); buds(clamp(knoll) * (1 - clamp(knoll - 1.6))); leaves(clamp(knoll - 1)); blossom(clamp((t - 160.58) / 1.4));
    const thaw = up(t, 34.26, 1.2); ice.opacity = 0.92 * (1 - thaw); ice.visible = thaw < 0.99;
    water.color.copy(col('#8fd0ee')).lerp(col('#1fb4e8'), thaw).lerp(col('#2fc8f4'), up(t, 120.5, 1));
    for (const q of glints) { const burst = up(t, 120.5, 0.3) * (1 - up(t, 122.5, 1.5)); q.s.material.opacity = thaw * max(0, sin(t * 2.4 + q.ph * 3)) ** 3 * (0.75 + burst * 0.25); q.s.position.x = ((q.x + t * 0.35 + 26) % 52) - 26; }
    const hf = 1 - up(t, 35.82, 0.8); hillFrost.forEach((f) => { f.visible = hf > 0.01; f.scale.setScalar(max(0.001, hf)); });
    mosses.forEach((m) => { const k = up(t, 35.36, 0.7); m.visible = k > 0.01; m.scale.set(k, 0.3 * k, k); });
    const open = up(t, 56.88, 1.32); halves.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = s * 0.72 * open; h.scale.set(1 - 0.35 * open, 1 + 0.55 * open, 1); });
    for (const r of roses) { const k = up(t, r.userData.at, 0.45); r.visible = k > 0.01; r.scale.setScalar(r.userData.s * k); }
    const bowK = up(t, 175.14, 2.4); bowMats.forEach((m) => { m.opacity = 0.42 * bowK; }); bow.visible = bowK > 0.01;
    tub.rotation.x = sin((t - 236.5) * 2.2) * 0.07 * smooth((t - 236.5) / 1) * (1 - smooth((t - 243) / 1.2));
    baby.scale.setScalar(1 + 0.012 * sin(t * 1.8));
    shower(t);
    for (const b of bursts) { const u = (t - b.at) / 1.1; const on = u > 0 && u < 1; for (const q of b.list) { q.s.visible = on; if (!on) continue; q.s.position.set(b.x + cos(q.a) * q.d * b.wide * (0.4 + u), b.y + u * q.v * 1.1, b.z + sin(q.a) * q.d * b.wide * (0.4 + u) * 0.7); q.s.material.opacity = sin(PI * u); q.s.scale.setScalar(0.1 + 0.07 * sin(PI * u)); } }
    birds(t);
  };

  // robins fly only on their beats and always land on a perch; the plain birds rise and leave
  const fly = (b, a, c, u, t, lift) => { const e = smooth(u); b.position.copy(a).lerp(c, e); b.position.y += sin(PI * u) * lift; b.rotation.y = Math.atan2(c.x - a.x, c.z - a.z); const f = sin(t * 38) * 0.8; b.userData.wings[0].rotation.z = f; b.userData.wings[1].rotation.z = -f; };
  const sit = (b, p, t, k) => { b.position.copy(p); b.rotation.y = sin(floor(t / 2.3 + k) * 2.7) * 0.8; b.userData.wings[0].rotation.z = 0; b.userData.wings[1].rotation.z = 0; };
  const HOOD = V(-0.45, TOP + 0.61, -20.4);
  function birds(t) {
    S.robins.forEach((b, i) => {
      const at = 24.9 + i * 0.35; const from = V(-9 + i * 1.4, 6.5 + i * 0.4, -12 - i);
      b.visible = t >= at;
      if (!b.visible) return;
      if (t < at + 2.2) return fly(b, from, S.perch[i], (t - at) / 2.2, t, 0.9);
      const loop = (t - 188 - i * 0.5) / 5;
      if (loop > 0 && loop < 1) { const a = loop * PI * 2; const c = V(sin(a) * 4.5, 0, cos(a) * 3.6 - 3.6); b.position.copy(S.perch[i]).add(c).add(V(0, -sin(PI * loop) * 0.8, 0)); b.rotation.y = a + PI / 2; const f = sin(t * 38) * 0.8; b.userData.wings[0].rotation.z = f; b.userData.wings[1].rotation.z = -f; return; }
      if (i === 0 && t >= 238 && t < 241) return fly(b, S.perch[0], HOOD, (t - 238) / 3, t, 0.8);
      if (i === 0 && t >= 241 && t < 249) return sit(b, HOOD, t, i);
      if (i === 0 && t >= 249 && t < 251.5) return fly(b, HOOD, S.perch[0], (t - 249) / 2.5, t, 0.8);
      if (t >= 268) { const a = (t - 268) * 0.55 + i * 2.1; const k = smooth((t - 268) / 3); b.position.copy(S.perch[i]).lerp(V(cos(a) * 7, 9 + i * 0.5 + sin(a * 2) * 0.4, -20 + sin(a) * 5), k); b.rotation.y = -a; const f = sin(t * 34 + i) * 0.8 * k; b.userData.wings[0].rotation.z = f; b.userData.wings[1].rotation.z = -f; return; }
      sit(b, S.perch[i], t, i);
    });
    S.plainBirds.forEach((b, i) => {
      const home = V(-3 + i * 0.9, 0.02, 38 + (i % 3) * 1.2); const at = 123.0 + i * 0.22;
      b.visible = t < at + 3.5;
      if (!b.visible) return;
      if (t < at) return sit(b, home, t, i);
      fly(b, home, V(-14 + i * 4, 9 + i, 52), (t - at) / 3.5, t, 1.5);
    });
  }
  return S;
}

function segDist2(x, z, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = min(best, hypot(x - ax - dx * u, z - az - dz * u)); }
  return best;
}
