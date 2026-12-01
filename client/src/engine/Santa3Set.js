// "Where Is Santa?" Version 3: bough-built firs and the great tree (many drooping boughs with soft needles, smooth snow
// pillows lying on them, no intersecting cones), swapped into the Version 2 village after it is built.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { halo, ORNAMENT } from './GlowSet.js';

const { PI, sin, cos, min, max, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

let LEAF;
function needles() {
  if (LEAF) return LEAF;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round';
  g.strokeStyle = '#8a6a48'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 512); g.quadraticCurveTo(122, 300, 128, 60); g.stroke();
  for (let i = 0; i < 170; i++) { const f = i / 170; const y = 495 - 420 * f; const s = i % 2 ? 1 : -1; const L = (108 - 50 * f) * (0.75 + 0.35 * rnd(i, 3)); const a = 0.6 + 0.5 * rnd(i, 5); const v = Math.round(160 + 95 * rnd(i, 9)); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 13 + 5 * rnd(i, 2); g.beginPath(); g.moveTo(126, y); g.quadraticCurveTo(128 + s * L * 0.5 * sin(a), y - L * 0.34 * cos(a), 128 + s * L * sin(a), y - L * cos(a) * 0.85); g.stroke(); }
  LEAF = new THREE.CanvasTexture(c); LEAF.colorSpace = THREE.SRGBColorSpace; LEAF.anisotropy = 8; return LEAF;
}
function sprig(len, width) {
  const parts = [];
  for (const [roll, lift] of [[0.08, 0.05], [1.25, -0.04], [-1.2, 0]]) { const p = new THREE.PlaneGeometry(width, len, 1, 3); p.translate(0, len / 2, 0); p.rotateX(PI / 2); const q = p.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + lift * q.getZ(i) - (0.12 / len) * q.getZ(i) * q.getZ(i)); p.rotateZ(roll); parts.push(p); }
  const g = mergeGeometries(parts); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.84, 0.54); return g;
}
const GREENS = ['#0B3A28', '#124B33', '#1A5F40', '#26734C', '#3C8C5E'];
let MATS;
function leafMats() {
  return (MATS ||= GREENS.map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, map: needles(), alphaTest: 0.32, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.86, envMapIntensity: 0.3, emissive: col(c), emissiveMap: needles(), emissiveIntensity: 0.1 + i * 0.012 });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; return m; }));
}
const snowM = () => new THREE.MeshStandardMaterial({ color: '#E9F1FF', roughness: 0.7, emissive: col('#233265'), envMapIntensity: 0.5 });

/** One conifer of height H and base radius R, standing on y = y0. Returns { group, tip(i) bough ends }. */
export function boughFir({ H, R, y0 = H * 0.14, tiers = 22, most = 20, least = 7, step = 0.1, leaf = 0.17, seed = 1, snow = 1 }) {
  const g = new THREE.Group(); const sets = GREENS.map(() => []); const twigs = []; const pillows = []; const tips = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V(), D = V(), Z = V(0, 0, 1), UP = V(0, 1, 0);
  const radius = (y) => { const k = max(0, min(1, (y - y0) / (H - y0))); return R * (1 - k) ** 0.9 + R * 0.06; };
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1); const y = y0 + R * 0.1 + (H - y0 - R * 0.22) * k; const r = radius(y) * (t % 3 === 0 ? 1.06 : t % 3 === 1 ? 0.96 : 0.9); const n = Math.round(most - (most - least) * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + t * 2.39996 + rnd(i, t + seed) * 0.3; const len = r * (0.8 + 0.2 * rnd(i, t + 3 + seed)); const droop = R * (0.15 * (1 - k) + 0.02);
      const y1 = y + (rnd(i, t + 11) - 0.5) * (H / tiers) * 0.5;
      const base = V(sin(a) * R * 0.04, y1 + R * 0.14, cos(a) * R * 0.04), end = V(sin(a) * len, y1 - droop + R * 0.1 * rnd(i, t + 9), cos(a) * len); const mid = base.clone().lerp(end, 0.55); mid.y -= droop * 0.7;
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
  g.add(at(mesh(new THREE.SphereGeometry(leaf * 0.3, 16, 12), snowM()), 0, H + leaf * 0.02, 0));
  return { group: g, tips, radius };
}

const BANDS = [{ y: 0.78, c: '#FF6B6B' }, { y: 1.42, c: '#FFD24A' }, { y: 2.04, c: '#5CE1A0' }, { y: 2.62, c: '#6FC6FF' }];
/** Rebuild the great tree inside the V2 tree group, keeping its place, scale, band heights, star and set() call. */
function greatTree(tree) {
  const old = [...tree.children];
  // keep the stone ring, its snow and the presents (they sit at the foot); drop everything else
  const keep = old.filter((o, i) => i < 2 || (o.isGroup && o.position.y === 0 && abs(o.position.x) > 1));
  for (const o of old) if (!keep.includes(o)) tree.remove(o);
  const fir = boughFir({ H: 3.52, R: 1.18, y0: 0.42, tiers: 26, most: 24, least: 8, step: 0.095, leaf: 0.165, seed: 5 }); tree.add(fir.group);
  // the outermost bough at a height and angle, so bulbs and baubles hang on real tips
  const reach = (a, y) => { let r = fir.radius(y) * 0.86; for (const t of fir.tips) { if (abs(t.y - y) > 0.09) continue; const da = abs(Math.atan2(sin(t.a - a), cos(t.a - a))); if (da < 0.2) r = max(r, t.r * 0.98); } return r + 0.05; };
  const bands = BANDS.map((b, n) => {
    const dim = col(b.c).multiplyScalar(0.12); const mat = new THREE.MeshBasicMaterial({ color: dim.clone(), toneMapped: false }); const halos = []; const wire = []; const count = Math.round(30 - n * 4);
    for (let i = 0; i < count; i++) { const a = (i / count) * PI * 2; const y = b.y + 0.07 * sin(a * 3 + n); const r = reach(a, y); const p = V(sin(a) * r, y, cos(a) * r); wire.push(V(p.x * 0.97, p.y + 0.03, p.z * 0.97));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), mat); bulb.scale.y = 1.25; bulb.position.copy(p); const cap = mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.03, 10), std('#2B4A38', { metalness: 0.5, roughness: 0.4 })); cap.position.set(p.x, p.y + 0.055, p.z); const h = halo(b.c, 0.27, 0); h.position.set(p.x * 1.05, p.y, p.z * 1.05); tree.add(bulb, cap, h); halos.push(h); }
    wire.push(wire[0]); tree.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 160, 0.005, 6), std('#123626')));
    return { mat, halos, dim, on: col(b.c) };
  });
  // baubles with a clear coat, bows and little bells between the bands
  const colours = ['#C8142C', '#E8B02E', '#C9D8F2', '#2E63C8'];
  for (let i = 0; i < 54; i++) {
    const y = 0.62 + 2.45 * ((i * 0.618) % 1); if (BANDS.some((b) => abs(b.y - y) < 0.15)) continue; const a = i * 2.39996; const r = reach(a, y) - 0.02; const p = V(sin(a) * r, y, cos(a) * r);
    if (i % 9 === 4) { const o = ORNAMENT[i % 2 ? 'redBow' : 'goldBell'](); o.position.copy(p).add(V(0, 0.07, 0)); o.rotation.y = a; o.scale.setScalar(0.95); tree.add(o); continue; }
    const s = 0.048 + 0.022 * rnd(i, 3); const ball = mesh(new THREE.SphereGeometry(s, 28, 20), new THREE.MeshPhysicalMaterial({ color: colours[i % 4], metalness: 0.65, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, emissive: col(colours[i % 4]), emissiveIntensity: 0.07 }));
    ball.position.copy(p); ball.castShadow = false; const cap = mesh(new THREE.CylinderGeometry(s * 0.28, s * 0.32, s * 0.4, 10), std('#E8C15A', { metalness: 0.85, roughness: 0.25 })); cap.position.copy(p).add(V(0, s * 1.05, 0)); cap.castShadow = false; tree.add(ball, cap);
  }
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const r = i % 2 ? 0.11 : 0.25; if (i) shape.lineTo(cos(a) * r, sin(a) * r); else shape.moveTo(cos(a) * r, sin(a) * r); } shape.closePath();
  const starM = new THREE.MeshStandardMaterial({ color: '#C99B33', metalness: 0.7, roughness: 0.3, emissive: col('#FFDF7A'), emissiveIntensity: 0.05 });
  const star = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.045, bevelSegments: 4 }), starM); star.position.set(0, 3.6, -0.035); tree.add(star);
  const starHalo = at(halo('#FFE9A0', 1.5, 0), 0, 3.6, 0.1); const glint = at(halo('#FFFFFF', 0.45, 0), 0, 3.6, 0.14); tree.add(starHalo, glint);
  const light = new THREE.PointLight('#FFD9A0', 0, 6.5, 1.4); light.position.set(0, 1.8, 1.7); tree.add(light);
  tree.userData.set = (levels, starK) => { let total = 0; bands.forEach((b, i) => { const k = levels[i]; total += k; b.mat.color.copy(b.dim).lerp(b.on, k); b.halos.forEach((h) => { h.material.opacity = 0.5 * k; }); }); starM.emissiveIntensity = 0.05 + 1.25 * starK; starHalo.material.opacity = 0.75 * starK; starHalo.scale.setScalar(0.9 + 0.8 * starK); glint.material.opacity = 0.35 * starK; light.intensity = total * 0.75 + starK * 2.2; };
  tree.userData.set([0, 0, 0, 0], 0);
}

/** Replace every V2 cone fir with a bough-built one (three shared shapes, copied), then rebuild the great tree. */
export function premiumTrees(set) {
  const isTier = (o) => o.isMesh && o.geometry.type === 'ConeGeometry' && o.geometry.parameters.openEnded;
  const firs = []; set.group.traverse((o) => { if (o.isGroup && o !== set.tree && o.children.filter(isTier).length >= 8) firs.push(o); });
  const near = [0, 1, 2].map((i) => boughFir({ H: 2.4, R: 0.7, y0: 0.34, tiers: 18, most: 15, least: 6, step: 0.095, leaf: 0.15, seed: 11 + i * 7 }).group);
  const far = [0, 1].map((i) => boughFir({ H: 2.4, R: 0.72, y0: 0.34, tiers: 11, most: 11, least: 5, step: 0.17, leaf: 0.25, seed: 41 + i * 7, snow: 1.2 }).group);
  firs.forEach((f, n) => {
    const top = f.children.at(-1); const h = top.position.y / 0.99; const distant = f.position.z < -7.4; const k = h / 2.4;
    const fresh = (distant ? far[n % 2] : near[n % 3]).clone(); fresh.scale.setScalar(k); fresh.rotation.y = n * 2.2; fresh.traverse((o) => { if (distant) o.castShadow = false; });
    f.clear(); f.add(fresh);
  });
  greatTree(set.tree);
  return firs.length;
}

/** Set changes for Version 3: the hay rack moves up the stable wall (out of the pat), the lamp post leaves Santa's face. */
export function restageSet(set) {
  let rack = null; const lamps = [];
  set.group.traverse((o) => {
    if (o.isGroup && Math.abs(o.position.x - 1.0) < 1e-3 && Math.abs(o.position.z - 2.27) < 1e-3) rack = o;
    if (o.parent === set.group && Math.abs(o.position.x + 2.0) < 1e-3 && Math.abs(o.position.z + 0.4) < 1e-3) lamps.push(o);
  });
  if (rack) rack.position.z = 1.32;
  // a feed hatch at the front end of the side wall: Santa's arm reaches through it, so only mitten and sleeve show
  const stable = rack?.parent;
  if (stable) for (const p of [...stable.children]) {
    if (!p.isMesh || Math.abs(p.position.x - 1.17) > 1e-3 || Math.abs(p.position.y - 0.8) > 1e-3 || p.position.z < 1.9) continue;
    p.visible = false;
    for (const [y, h] of [[0.47, 0.94], [1.4, 0.44]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.2), p.material); q.position.set(1.17, y, p.position.z); q.castShadow = q.receiveShadow = true; stable.add(q); }
  }
  for (const l of lamps) l.position.set(-0.95, 0, -1.25);
  return { rack: !!rack, lamps: lamps.length };
}
