// Bough-built fir for "What's Beneath the Christmas Tree?" Version 5: a frozen copy of the Bells V3 builder (no snow pillows by default, no snow cap) so later work elsewhere cannot change this video.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

let LEAF;
export function needles() {
  if (LEAF) return LEAF;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round';
  g.strokeStyle = '#8a6a48'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 512); g.quadraticCurveTo(122, 300, 128, 60); g.stroke();
  for (let i = 0; i < 170; i++) { const f = i / 170; const y = 495 - 420 * f; const s = i % 2 ? 1 : -1; const L = (108 - 50 * f) * (0.75 + 0.35 * rnd(i, 3)); const a = 0.6 + 0.5 * rnd(i, 5); const v = Math.round(160 + 95 * rnd(i, 9)); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 13 + 5 * rnd(i, 2); g.beginPath(); g.moveTo(126, y); g.quadraticCurveTo(128 + s * L * 0.5 * sin(a), y - L * 0.34 * cos(a), 128 + s * L * sin(a), y - L * cos(a) * 0.85); g.stroke(); }
  LEAF = new THREE.CanvasTexture(c); LEAF.colorSpace = THREE.SRGBColorSpace; LEAF.anisotropy = 8; return LEAF;
}
export function sprig(len, width) {
  const parts = [];
  for (const [roll, lift] of [[0.08, 0.05], [1.25, -0.04], [-1.2, 0]]) { const p = new THREE.PlaneGeometry(width, len, 1, 3); p.translate(0, len / 2, 0); p.rotateX(PI / 2); const q = p.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + lift * q.getZ(i) - (0.12 / len) * q.getZ(i) * q.getZ(i)); p.rotateZ(roll); parts.push(p); }
  const g = mergeGeometries(parts); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.84, 0.54); return g;
}
const GREENS = ['#0B3A28', '#124B33', '#1A5F40', '#26734C', '#3C8C5E'];
let MATS;
export function leafMats() {
  return (MATS ||= GREENS.map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, map: needles(), alphaTest: 0.32, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.86, envMapIntensity: 0.3, emissive: col(c), emissiveMap: needles(), emissiveIntensity: 0.1 + i * 0.012 });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; return m; }));
}
const snowM = () => new THREE.MeshStandardMaterial({ color: '#E9F1FF', roughness: 0.7, emissive: col('#233265'), envMapIntensity: 0.5 });

/** One conifer of height H and base radius R, standing on y = y0. Returns { group, tip(i) bough ends }. */
export function boughFir({ H, R, y0 = H * 0.14, tiers = 22, most = 20, least = 7, step = 0.1, leaf = 0.17, seed = 1, snow = 0, gap = null, dome = 0 }) {
  const g = new THREE.Group(); const sets = GREENS.map(() => []); const twigs = []; const pillows = []; const tips = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V(), D = V(), Z = V(0, 0, 1), UP = V(0, 1, 0);
  const radius = (y) => { const k = max(0, min(1, (y - y0) / (H - y0))); return R * (1 - k) ** 0.9 + R * 0.06; };
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1); const y = y0 + R * 0.1 + (H - y0 - R * 0.22) * k; const r = radius(y) * (t % 3 === 0 ? 1.06 : t % 3 === 1 ? 0.96 : 0.9); const n = Math.round(most - (most - least) * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + t * 2.39996 + rnd(i, t + seed) * 0.3; const len = r * (0.8 + 0.2 * rnd(i, t + 3 + seed)); const fd = dome ? Math.max(0, 1 - k / 0.35) : 0; const droop0 = R * (0.15 * (1 - k) + 0.02); const droop = droop0 + dome * fd ** 1.2; // dome: the lowest tiers sweep down to the floor
      const y1 = y + (rnd(i, t + 11) - 0.5) * (H / tiers) * 0.5;
      if (gap) { const an = ((a % (2 * PI)) + 2 * PI) % (2 * PI); if (an > gap.a0 && an < gap.a1 && y1 < gap.ymax) continue; } // a low opening in one sector (the kitten peeks through it)
      const base = V(sin(a) * R * 0.04, y1 + R * 0.14, cos(a) * R * 0.04), end = V(sin(a) * len, y1 - droop + R * 0.1 * rnd(i, t + 9), cos(a) * len); const mid = base.clone().lerp(end, 0.55); mid.y += -droop0 * 0.7 * (1 - fd) + 0.26 * dome * fd; // a dome tier bulges up first, then sweeps to the floor
      const curve = new THREE.QuadraticBezierCurve3(base, mid, end); const steps = max(2, Math.round(len / step)); tips.push({ a, y: end.y, r: len, p: end.clone() });
      twigs.push(new THREE.TubeGeometry(curve, 4, R * 0.009 * (1 - 0.6 * k) + 0.002, 4, false));
      for (let q = 0; q <= steps; q++) {
        const f = 0.1 + 0.9 * (q / steps); curve.getPoint(f * 0.94, P); curve.getTangent(f * 0.94, D);
        for (const side of [-1, 0, 1]) {
          if (side === 0 && q !== steps && q % 2) continue;
          const d = D.clone().applyAxisAngle(UP, side * (0.62 + 0.4 * rnd(q, i + seed))); d.y += (rnd(q, i + t) - 0.45) * 0.4; d.normalize();
          Q.setFromUnitVectors(Z, d); S.setScalar((0.8 + 0.4 * rnd(q + side, t * i + 3)) * (1 - 0.35 * k)); M.compose(P, Q, S);
          sets[q >= steps - 1 ? 4 : f > 0.7 ? 3 : f > 0.45 ? 2 : (i + q) % 2].push(M.clone());
        }
      }
      // a soft pillow of snow lying along the outer half of many boughs
      if (snow && rnd(i, t * 7 + seed) < 0.62 * snow && len > R * 0.16) { const c = curve.getPoint(0.74); const d = curve.getTangent(0.74).normalize(); Q.setFromUnitVectors(Z, d); const w = len * (0.12 + 0.06 * rnd(i, t + 21)); c.y += leaf * 0.12; M.compose(c, Q, S.set(w, w * 0.4, len * (0.22 + 0.08 * rnd(i, t + 23)))); pillows.push(M.clone()); }
    }
    const core = mesh(new THREE.ConeGeometry(radius(y) * 0.46, (H / tiers) * 2.6, 14), std('#0A2E20', { roughness: 1 })); g.add(at(core, 0, y + (H / tiers) * 0.4, 0));
  }
  for (let q = 0; q < 24; q++) { const a = q * 2.39996, h = H - leaf * 1.2 + leaf * 1.3 * (q / 24); P.set(0, h, 0); D.set(sin(a) * 0.65, 0.6, cos(a) * 0.65).normalize(); Q.setFromUnitVectors(Z, D); S.setScalar(0.7 * (1 - 0.6 * q / 24) + 0.15); M.compose(P, Q, S); sets[3 + (q % 2)].push(M.clone()); }
  const geo = sprig(leaf, leaf * 0.8); const mats = leafMats();
  const inst = (geometry, material, list, shadow) => { const m = new THREE.InstancedMesh(geometry, material, list.length); list.forEach((q, j) => m.setMatrixAt(j, q)); m.castShadow = shadow; m.receiveShadow = false; m.computeBoundingSphere(); g.add(m); return m; };
  sets.forEach((list, i) => list.length && inst(geo, mats[i], list, i === 1));
  if (pillows.length) inst(new THREE.SphereGeometry(1, 18, 12), snowM(), pillows, false);
  g.add(mesh(mergeGeometries(twigs), std('#4E3220')), at(mesh(new THREE.CylinderGeometry(R * 0.07, R * 0.11, y0 + R * 0.3, 12), std('#5A3826')), 0, (y0 + R * 0.3) / 2, 0));
  return { group: g, tips, radius };
}

