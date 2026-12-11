// Ep 44 v2: the sleigh (model, harness lines) and its route, a pure function of song time.
import * as THREE from 'three';
import { roadZ, hillY, groundY, rnd } from './Jingle4Set.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, atan2, hypot, max, min, abs } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

// [time, value, speed] cubic Hermite
function hermite(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, v1] = keys[i];
    if (t > t1) continue;
    const [t0, x0, v0] = keys[i - 1]; const h = t1 - t0; const u = (t - t0) / h; const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * x0 + (u3 - 2 * u2 + u) * h * v0 + (-2 * u3 + 3 * u2) * x1 + (u3 - u2) * h * v1;
  }
  const [t1, x1, v1] = keys[keys.length - 1]; return x1 + v1 * (t - t1);
}
const X = [[12.62, -104, 0], [15.4, -100, 2.4], [38.6, -41, 3.1], [51, 0, 3.5], [64, 46, 2.6], [71, 55, 0], [80.4, 55, 0], [82, 55.8, 1.0], [87.5, 63.6, 1.7], [90.3, 71, 0], [104.3, 71, 0], [105.6, 72.8, 0], [119.62, 72.8, 0], [122.35, 79.8, 4.6], [125.36, 99.4, 5.8], [129.4, 117.4, 4.6], [133, 137, 7.6], [138.6, 183, 8], [147.6, 218, 2.5]];
const FLY_Y = [[133, 12, 2.0], [138.6, 25, 2.1], [147.6, 36, 0.6]];
const FLY_Z = [[133, 0, 0], [138.6, -2, -1.0], [147.6, -30, -3.5]];
export const sleighX = (t) => hermite(X, t);
export const LIFT = 133;
export const HORSE_AHEAD = 3.9;

/** where the sleigh is and how it sits: pos, q (heading and slope), full (with roll), speed, travelled */
export function frameAt(t) {
  const x = sleighX(t);
  const speed = max(0, (sleighX(t + 0.05) - sleighX(t - 0.05)) / 0.1);
  let pos, heading, pitch;
  if (t <= LIFT) {
    pos = V(x, hillY(x), roadZ(x));
    heading = V(1, 0, (roadZ(x + 1.2) - roadZ(x - 1.2)) / 2.4);
    pitch = atan2(hillY(x + 1.4) - hillY(x - 1.4), 2.8);
  } else {
    pos = V(x, hermite(FLY_Y, t), hermite(FLY_Z, t));
    const b = V(sleighX(t + 0.2), hermite(FLY_Y, t + 0.2), hermite(FLY_Z, t + 0.2)).sub(V(sleighX(t - 0.2), hermite(FLY_Y, t - 0.2), hermite(FLY_Z, t - 0.2)));
    heading = V(b.x, 0, b.z);
    const was = atan2(hillY(137 + 1.4) - hillY(137 - 1.4), 2.8);
    pitch = was + (atan2(b.y, hypot(b.x, b.z)) - was) * ramp(t, LIFT, LIFT + 1.2);
  }
  const yaw = atan2(-heading.z, heading.x);
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
  const nose = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), pitch);
  q.multiply(nose);
  // into the drift: a first lurch, a hopeful recovery, then over it goes (faster and faster), settles with one wobble
  const roll = tipDeg(t) * (1 - ramp(t, 104.5, 105.5)) * PI / 180;
  const full = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), roll));
  if (roll > 0.001) { const pivot = V(0, 0, 0.575); pos.add(pivot.clone().applyQuaternion(q)).sub(pivot.applyQuaternion(full)); }
  if (speed > 0.3 && t < LIFT) pos.y += 0.008 * sin(x * 9) * clamp(speed / 2);
  return { pos, q, full, yaw, pitch, speed, x, roll };
}
export function tipDeg(t) {
  if (t < 90.35) return 0;
  if (t < 90.75) { const u = (t - 90.35) / 0.4; return 5 * (1 - (1 - u) * (1 - u)); }
  if (t < 91.15) return 5 - 2.5 * ramp(t, 90.75, 91.15);
  if (t < 91.9) { const u = (t - 91.15) / 0.75; return 2.5 + 19.5 * u * u; }
  if (t < 92.2) { const u = (t - 91.9) / 0.3; return 22 + 9 * (1 - (1 - u) * (1 - u)); }
  if (t < 92.7) { const u = (t - 92.2) / 0.5; return 31 - 4 * ramp(t, 92.2, 92.45) + 1.5 * sin(u * PI * 2) * (1 - u); }
  return 27;
}

/** a point given in the sleigh's own space (+x forward, +z right) */
export const local = (F, x, y, z) => V(x, y, z).applyQuaternion(F.full).add(F.pos);

const lacquer = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.25 });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
export const nickel = () => std('#efc24a', { metalness: 1, roughness: 0.24 });
function add(g, geo, m, p = [0, 0, 0], r = [0, 0, 0]) { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
const tube = (g, pts, r, m, seg = 40, closed = false) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), closed), seg, r, 10, closed), m);
const rbox = (w, h, d, r = 0.03) => { const s = new THREE.Shape(); const hw = w / 2 - r, hh = h / 2 - r; s.absarc(hw, hh, r, 0, PI / 2); s.absarc(-hw, hh, r, PI / 2, PI); s.absarc(-hw, -hh, r, PI, 1.5 * PI); s.absarc(hw, -hh, r, 1.5 * PI, 2 * PI); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; };

export function handBell(size, handle = '#6b4428') {
  const g = new THREE.Group();
  const pts = [[0.04, 0], [0.52, -0.01], [0.43, 0.12], [0.34, 0.45], [0.27, 0.72], [0.14, 0.84], [0.001, 0.86]].map(([x, y]) => new THREE.Vector2(x * size, y * size - size * 1.25));
  add(g, new THREE.LatheGeometry(pts, 28), std('#f0c552', { metalness: 1, roughness: 0.22, side: THREE.DoubleSide }));
  add(g, new THREE.SphereGeometry(size * 0.12, 12, 8), nickel(), [0, -size * 1.18, 0]);
  add(g, new THREE.CylinderGeometry(size * 0.09, size * 0.11, size * 0.45, 10), std(handle, { roughness: 0.6 }), [0, -size * 0.2, 0]);
  return g;
}

/** doorway centres along the sleigh and the two treads outside them (top height y, distance from the centre line z) */
export const DOOR = { front: 0.76, rear: -0.25 };
export const STEPS = [{ y: 0.15, z: 1.00, d: 0.2 }, { y: 0.27, z: 0.81, d: 0.18 }];
export function buildSleigh() {
  const group = new THREE.Group();
  const green = lacquer('#1F7A4A'), cream = lacquer('#f0c552'), iron = std('#3a3e44', { metalness: 0.9, roughness: 0.35 }), cushion = std('#c3152f', { roughness: 0.95 }), wood = std('#6a4a32', { roughness: 0.6 });
  // side panels with a swept curve, pinstriped
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(-1.45, 0.38); shape.lineTo(0.95, 0.38); shape.quadraticCurveTo(1.38, 0.5, 1.34, 1.02); shape.quadraticCurveTo(1.22, 0.80, 1.05, 0.74);
    shape.lineTo(1.0, 0.41); shape.lineTo(0.55, 0.41); shape.lineTo(0.49, 0.66); shape.quadraticCurveTo(0.24, 0.65, 0.02, 0.68);
    shape.lineTo(-0.03, 0.41); shape.lineTo(-0.46, 0.41); shape.lineTo(-0.53, 0.98); shape.quadraticCurveTo(-0.7, 1.12, -1.1, 1.14); shape.quadraticCurveTo(-1.5, 1.20, -1.58, 1.42); shape.quadraticCurveTo(-1.58, 0.8, -1.45, 0.38);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 });
    add(group, g, green, [0, 0, s * 0.68 - 0.025]);
    const stripe = shape.getPoints(40).map((p) => [p.x * 0.965, 0.76 + (p.y - 0.76) * 0.88, s * 0.718]);
    tube(group, stripe, 0.007, cream, 160, true);
    tube(group, shape.getPoints(40).map((p) => [p.x, p.y, s * 0.68]), 0.018, wood, 160, true);
    // runner: iron, curling up at the front, and the struts that carry the body
    tube(group, [[-1.62, 0.2, s * 0.575], [-1.3, 0.035, s * 0.575], [0, 0.025, s * 0.575], [1.15, 0.035, s * 0.575], [1.6, 0.2, s * 0.575], [1.83, 0.55, s * 0.575], [1.74, 0.95, s * 0.575], [1.52, 1.08, s * 0.575], [1.4, 0.95, s * 0.575]], 0.028, iron, 90);
    for (const x of [-1.05, -0.1, 0.9]) tube(group, [[x, 0.04, s * 0.575], [x + 0.06, 0.2, s * 0.6], [x, 0.39, s * 0.62]], 0.022, iron, 12);
    // two wooden treads with a gold nosing and a brass handrail at each doorway
    for (const [xc, rail] of [[DOOR.front, 1.04], [DOOR.rear, 0.03]]) {
      for (const st of STEPS) {
        add(group, rbox(0.44, 0.045, st.d, 0.012), wood, [xc, st.y - 0.023, s * st.z]);
        add(group, rbox(0.44, 0.02, 0.025, 0.006), cream, [xc, st.y - 0.01, s * (st.z + st.d / 2)]);
        for (const dx of [-0.2, 0.2]) tube(group, [[xc + dx, st.y - 0.04, s * st.z], [xc + dx, 0.36, s * 0.66]], 0.014, iron, 8);
      }
      tube(group, [[rail, 0.38, s * 0.70], [rail, 0.9, s * 0.73], [rail, 1.12, s * 0.74]], 0.022, cream, 12);
      add(group, new THREE.SphereGeometry(0.036, 12, 10), cream, [rail, 1.14, s * 0.74]);
    }
    // a foot box in front of the high back bench
    add(group, rbox(0.2, 0.28, 0.5, 0.02), wood, [-0.56, 0.52, s * 0.38]);
  }
  add(group, new THREE.BoxGeometry(2.5, 0.06, 1.34), wood, [-0.2, 0.35, 0]);
  // dash (swan neck) below every seated chin
  const dash = new THREE.Shape(); dash.moveTo(0, 0); dash.lineTo(0.05, 0); dash.quadraticCurveTo(0.32, 0.25, 0.30, 0.66); dash.quadraticCurveTo(0.24, 0.30, 0, 0.05);
  add(group, new THREE.ExtrudeGeometry(dash, { depth: 1.34, bevelEnabled: false, curveSegments: 20 }), green, [1.02, 0.38, -0.67]);
  tube(group, [[1.32, 1.04, -0.67], [1.32, 1.04, 0.67]], 0.024, wood, 4);
  add(group, rbox(0.06, 0.8, 1.38), green, [-1.47, 0.8, 0], [0, 0, 0.1]);
  // front bench (seat top .80) and raised rear bench (.98)
  add(group, rbox(0.46, 0.30, 1.30), green, [0.30, 0.55, 0]); add(group, rbox(0.46, 0.10, 1.28, 0.04), cushion, [0.30, 0.75, 0]);
  add(group, rbox(0.09, 0.48, 1.26, 0.04), cushion, [0.04, 1.02, 0], [0, 0, 0.12]);
  add(group, rbox(0.52, 0.50, 1.36), green, [-0.90, 0.64, 0]); add(group, rbox(0.52, 0.10, 1.32, 0.04), cushion, [-0.87, 0.93, 0]);
  add(group, rbox(0.10, 0.52, 1.30, 0.04), cushion, [-1.20, 1.24, 0], [0, 0, 0.14]);
  tube(group, [[-0.45, 0.66, -0.66], [-0.45, 0.66, 0.66]], 0.022, wood, 4);
  // carriage lamp (small warm), fir wreath, ribbon
  add(group, new THREE.BoxGeometry(0.06, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: '#fff2dc', emissive: '#FFE2C0', emissiveIntensity: 1.0 }), [1.26, 1.08, -0.74]);
  add(group, new THREE.ConeGeometry(0.055, 0.04, 4), iron, [1.26, 1.15, -0.74], [0, PI / 4, 0]);
  tube(group, [[1.3, 0.98, -0.67], [1.27, 1.02, -0.73], [1.26, 1.04, -0.74]], 0.012, iron, 8);
  const needle = new THREE.ConeGeometry(0.012, 0.1, 4);
  const fir = new THREE.InstancedMesh(needle, std('#2f5040'), 420); const M = new THREE.Matrix4(); const q = new THREE.Quaternion();
  for (let i = 0; i < 420; i++) { const a = (i / 420) * PI * 2; const p = V(1.39 + (rnd(i, 2) - 0.5) * 0.04, 0.80 + sin(a) * 0.15 + (rnd(i, 3) - 0.5) * 0.05, cos(a) * 0.15 + (rnd(i, 4) - 0.5) * 0.05); q.setFromEuler(new THREE.Euler(a + rnd(i, 5) * 1.6 - 0.8, rnd(i, 6) * 6, rnd(i, 7) - 0.5)); M.compose(p, q, V(1, 1, 1)); fir.setMatrixAt(i, M); }
  group.add(fir);
  for (let i = 0; i < 12; i++) { const a = i * 0.53; add(group, new THREE.SphereGeometry(0.018, 8, 6), std('#a51f2a', { roughness: 0.35 }), [1.43, 0.80 + sin(a) * 0.15, cos(a) * 0.15]); }
  // Tilly's plaid lap robe, over her legs only
  const plaid = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#c3152f'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(24,110,58,0.75)'; g.fillRect(k * 32, 0, 12, 128); g.fillRect(0, k * 32, 128, 12); g.fillStyle = 'rgba(248,240,220,0.85)'; g.fillRect(k * 32 + 20, 0, 3, 128); g.fillRect(0, k * 32 + 20, 128, 3); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const robe = new THREE.PlaneGeometry(0.56, 0.56, 14, 14); robe.rotateX(-PI / 2);
  const rp = robe.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getZ(i); rp.setY(i, 0.085 * cos(z * 5) - max(0, abs(z) - 0.19) * 0.9 - max(0, x - 0.2) * 1.1 + 0.008 * sin(x * 31 + z * 23)); }
  robe.computeVertexNormals();
  add(group, robe, new THREE.MeshStandardMaterial({ map: plaid, roughness: 1, side: THREE.DoubleSide }), [-0.62, 1.045, -0.40]);
  // fir garland with red bows along both sides, small coloured bulbs, a brass bell on the dash
  const leafM = std('#1f7a3e', { roughness: 0.8 }), red = std('#d4202f', { roughness: 0.35 }), ball = new THREE.SphereGeometry(1, 10, 8);
  const lampM = ['#ff6a6a', '#ffd257', '#6ee68f', '#7cc0ff'].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3 }));
  const dot = (m, x, y, z, k, sx = 1, sy = 1) => { const o = add(group, ball, m, [x, y, z]); o.scale.set(k * sx, k * sy, k); return o; };
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 54; i++) { const u = i / 54; const x = -1.38 + u * 2.6; const y = 0.60 - Math.abs(sin(u * PI * 4)) * 0.09; if ((x > 0.5 && x < 1.05) || (x > -0.5 && x < 0.0)) continue; dot(leafM, x, y, s * 0.725, 0.036 + rnd(i, 3) * 0.012); if (i % 5 === 2) dot(lampM[(i / 5 | 0) % 4], x, y - 0.02, s * 0.765, 0.017); }
    for (let k = 0; k <= 4; k++) { const x = -1.38 + k * 0.65; if ((x > 0.5 && x < 1.05) || (x > -0.5 && x < 0.0)) continue; dot(red, x - 0.045, 0.61, s * 0.765, 0.045, 1.2, 0.75); dot(red, x + 0.045, 0.61, s * 0.765, 0.045, 1.2, 0.75); dot(cream, x, 0.61, s * 0.785, 0.022); }
  }
  add(group, new THREE.LatheGeometry([[0.001, 0.1], [0.035, 0.095], [0.05, 0.05], [0.065, 0.01], [0.085, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 24), nickel(), [1.34, 1.07, 0.3]);
  return { group };
}

/** a rope or strap redrawn each frame through the given world points */
export function makeLine(parent, segments, radius, material) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material); mesh.frustumCulled = false; mesh.castShadow = true; parent.add(mesh);
  return (points) => { mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2), max(2, segments * (points.length - 1)), radius, 6, false); };
}

/** runner grooves and hoofprints, shown only as far as the sleigh and horse have been */
export function buildTracks(parent) {
  const groove = std('#b9c6d6', { roughness: 0.9 });
  const make = (offset) => {
    const pos = []; const idx = []; const xs = [];
    for (let x = -105.5, i = 0; x <= 137.4; x += 0.2, i++) {
      const z = roadZ(x) + offset;
      for (const s of [-0.045, 0.045]) pos.push(x, groundY(x, z + s) + 0.012, z + s);
      xs.push(x); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, groove); m.receiveShadow = true; parent.add(m); return { m, xs };
  };
  const runners = [make(-0.575), make(0.575)];
  const hoof = new THREE.CircleGeometry(0.095, 12); hoof.rotateX(-PI / 2);
  const prints = []; for (let x = -100, i = 0; x < 137.2; x += 0.42, i++) { const z = roadZ(x) + (i % 2 ? 0.17 : -0.17) + (rnd(i, 1) - 0.5) * 0.05; prints.push([x, groundY(x, z) + 0.014, z]); }
  const hoofs = new THREE.InstancedMesh(hoof, groove, prints.length); const M = new THREE.Matrix4();
  prints.forEach((p, i) => { M.makeTranslation(...p); hoofs.setMatrixAt(i, M); }); hoofs.frustumCulled = false; parent.add(hoofs);
  return (t) => {
    const x = min(137.4, sleighX(min(t, LIFT)) - 1.4);
    for (const { m, xs } of runners) { let n = 0; while (n < xs.length - 1 && xs[n] < x) n++; m.geometry.setDrawRange(0, n * 6); }
    let k = 0; const hx = min(137.4, sleighX(min(t, LIFT)) + HORSE_AHEAD); while (k < prints.length && prints[k][0] < hx) k++; hoofs.count = k;
  };
}
