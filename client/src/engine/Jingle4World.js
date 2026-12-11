// Ep 44 version 4: late-autumn colour on the first snow. Pond with ducks, a well, pink winter cherries, maples,
// larches, fallen leaves, grass, berry bushes, mushrooms and pumpkins. All code-built; a pure function of song time.
import * as THREE from 'three';
import { groundY, roadZ, rnd } from './Jingle4Set.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, abs, max, sqrt } = Math;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });

export const POND = { x: 25, z: 10.8, rx: 4.8, rz: 2.7, y: 0.37 };
export const WELL = { x: 49.2, z: -8.4 };

export function buildAutumn() {
  const group = new THREE.Group();
  const batches = new Map();
  /** collect instances: same geometry and material become one InstancedMesh */
  const put = (key, geo, material, p, s = [1, 1, 1], r = [0, 0, 0], cast = true) => {
    if (!batches.has(key)) batches.set(key, { geo, material, list: [], cast });
    batches.get(key).list.push([p, s, r]);
  };
  const ico = new THREE.IcosahedronGeometry(1, 0), ball = new THREE.SphereGeometry(1, 14, 10);
  const stick = new THREE.CylinderGeometry(0.55, 1, 1, 7);
  const bark = mat('#6a4a3a'), pale = mat('#e9e4da');
  const leaf = {};
  const leafMat = (c) => (leaf[c] ||= mat(c, { roughness: 0.75, flatShading: true, emissive: c, emissiveIntensity: 0.07 }));
  const limb = (a, b, r, m, key) => {
    const d = b.clone().sub(a); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); const e = new THREE.Euler().setFromQuaternion(q);
    put(key, stick, m, a.clone().addScaledVector(d, 0.5), [r, d.length(), r], [e.x, e.y, e.z]);
  };

  const KIND = {
    cherry: { h: 3.4, crown: [1.9, 1.15, 1.9], cy: 0.9, n: 620, leaf: 0.15, colours: ['#F28DB2', '#F7AECA', '#E46A9E'] },
    maple: { h: 3.6, crown: [1.55, 1.5, 1.55], cy: 0.88, n: 560, leaf: 0.17, colours: ['#C8342C', '#E4572E', '#F08A24'] },
    larch: { h: 4.6, crown: [1.2, 2.2, 1.2], cy: 0.62, n: 520, leaf: 0.13, colours: ['#E8A93A', '#F2C14E', '#D98E2B'], cone: true },
    birch: { h: 4.2, crown: [0.95, 1.4, 0.95], cy: 0.85, n: 360, leaf: 0.12, colours: ['#F2C94C', '#F6DA6A', '#E9B433'], pale: true },
  };
  let seed = 1;
  const tree = (kind, x, z, k = 1) => {
    const T = KIND[kind]; const s = seed++; const gy = groundY(x, z) - 0.12; const H = T.h * k * (0.9 + 0.22 * rnd(s, 1));
    const trunkM = T.pale ? pale : bark, tk = T.pale ? 'trunkP' : 'trunk';
    const top = V(x + (rnd(s, 2) - 0.5) * 0.35, gy + H * 0.72, z + (rnd(s, 3) - 0.5) * 0.35);
    limb(V(x, gy, z), top, 0.15 * k, trunkM, tk);
    const centre = V(x, gy + H * T.cy, z);
    for (let b = 0; b < 6; b++) { const a = b * 1.13 + s; const from = V(x, gy, z).lerp(top, 0.5 + rnd(s, 10 + b) * 0.45); limb(from, centre.clone().add(V(cos(a) * T.crown[0] * 0.65 * k, (rnd(s, 20 + b) - 0.3) * T.crown[1] * k, sin(a) * T.crown[2] * 0.65 * k)), 0.05 * k, trunkM, tk); }
    for (let i = 0; i < T.n; i++) {
      const j = s * 1000 + i; const u = rnd(j, 1) * 2 - 1; const a = rnd(j, 2) * PI * 2; const r = 0.55 + 0.45 * sqrt(rnd(j, 3)); const q = sqrt(1 - u * u);
      let px = cos(a) * q * r, py = u * r, pz = sin(a) * q * r;
      if (T.cone) { const h = (py + 1) / 2; px *= (1 - h) * 1.35 + 0.12; pz *= (1 - h) * 1.35 + 0.12; }
      const c = T.colours[(i + (rnd(j, 4) > 0.8 ? 1 : 0)) % T.colours.length]; const ls = T.leaf * k * (0.7 + 0.6 * rnd(j, 5));
      put(c, ico, leafMat(c), centre.clone().add(V(px * T.crown[0] * k, py * T.crown[1] * k, pz * T.crown[2] * k)), [ls, ls * 0.65, ls], [rnd(j, 6) * 3, rnd(j, 7) * 3, rnd(j, 8) * 3], i % 3 === 0);
    }
    // its own fallen leaves, in a broken ring
    for (let i = 0; i < 90; i++) {
      const j = s * 3000 + i; const a = rnd(j, 1) * PI * 2, d = sqrt(rnd(j, 2)) * 2.1 * k; const lx = x + cos(a) * d, lz = z + sin(a) * d; const c = T.colours[i % 3];
      put(c + 'f', ico, leafMat(c), V(lx, groundY(lx, lz) + 0.015, lz), [0.075, 0.008, 0.055], [0, rnd(j, 3) * 6, 0], false);
    }
  };

  // hand-placed trees where the cameras look
  for (const [x, z] of [[-103, -9.5], [-94, 8], [20.5, 15], [29.5, 14.6], [45.2, -11.5], [76, -10], [-120, 9], [60.5, 11.5], [95, -8], [115, -8]]) tree('cherry', x, z);
  for (const [x, z] of [[-64, -6.2], [-58, 6.2], [-52, -6.2], [-46, 6.2], [33.5, 9.6], [58.6, -11.5], [66, -9.5], [-110, -10.5], [13, 9], [82, 11]]) tree('maple', x, z);
  for (const [x, z] of [[90, 8], [105, 8], [125, 8], [-80, -9], [4, -9], [40, 12]]) tree('larch', x, z);
  // and a loose mixed wood all along the road, never closer than six metres
  const kinds = ['maple', 'cherry', 'birch', 'larch', 'maple', 'cherry', 'birch'];
  for (let i = 0; i < 62; i++) {
    const x = -132 + i * 4.4 + (rnd(i, 51) - 0.5) * 2.4; const side = i % 2 ? 1 : -1;
    const z = roadZ(x) + side * (9 + rnd(i, 52) * 7);
    if (abs(x - POND.x) < 8 && side > 0) continue;
    if ((abs(x + 118) < 9 || abs(x + 99) < 8 || abs(x - 51) < 7) && side < 0) continue;
    tree(kinds[i % 7], x, z, 0.85 + rnd(i, 53) * 0.35);
  }

  // dry grass, berry bushes, mushrooms, rocks and blown leaves beside the road
  const grass = [mat('#c9a94a'), mat('#9aa84a'), mat('#b9833a')];
  const bush = [mat('#3f7a45', { flatShading: true }), mat('#7d9a3e', { flatShading: true })];
  const berry = mat('#d4202f', { roughness: 0.4 }), cap = mat('#e0342c', { roughness: 0.5 }), cream = mat('#f3ead8'), rock = mat('#8d93a0', { flatShading: true }), snow = mat('#f4f6fa');
  const blade = new THREE.ConeGeometry(0.018, 1, 4);
  const clearOfPond = (x, z) => ((x - POND.x) / (POND.rx + 0.7)) ** 2 + ((z - POND.z) / (POND.rz + 0.7)) ** 2 > 1;
  for (let i = 0; i < 520; i++) {
    const x = -128 + i * 0.52 + (rnd(i, 61) - 0.5); const side = rnd(i, 62) > 0.5 ? 1 : -1; const z = roadZ(x) + side * (2.5 + rnd(i, 63) * 4.5);
    if (!clearOfPond(x, z)) continue;
    const y = groundY(x, z); const m = i % 3;
    for (let b = 0; b < 9; b++) { const j = i * 20 + b; const h = 0.14 + rnd(j, 1) * 0.16; put('grass' + m, blade, grass[m], V(x + (rnd(j, 2) - 0.5) * 0.18, y + h * 0.42, z + (rnd(j, 3) - 0.5) * 0.18), [1, h, 1], [(rnd(j, 4) - 0.5) * 0.7, 0, (rnd(j, 5) - 0.5) * 0.7], false); }
    for (let l = 0; l < 5; l++) { const j = i * 31 + l; const c = ['#E4572E', '#F2C14E', '#C8342C', '#F08A24', '#F28DB2'][(i + l) % 5]; const lx = x + (rnd(j, 6) - 0.5) * 1.8, lz = z + (rnd(j, 7) - 0.5) * 1.2; put(c + 'f', ico, leafMat(c), V(lx, groundY(lx, lz) + 0.014, lz), [0.07, 0.007, 0.05], [0, rnd(j, 8) * 6, 0], false); }
  }
  for (let i = 0; i < 90; i++) {
    const x = -126 + i * 2.9 + (rnd(i, 71) - 0.5) * 1.4; const side = i % 2 ? 1 : -1; const z = roadZ(x) + side * (3.6 + rnd(i, 72) * 4); if (!clearOfPond(x, z)) continue; const y = groundY(x, z);
    if (i % 3 === 0) {
      for (let k = 0; k < 7; k++) { const j = i * 13 + k; put('bush' + (i % 2), ico, bush[i % 2], V(x + (rnd(j, 1) - 0.5) * 0.55, y + 0.14 + rnd(j, 2) * 0.22, z + (rnd(j, 3) - 0.5) * 0.45), [0.2, 0.18, 0.2], [rnd(j, 4), rnd(j, 5), 0]); }
      for (let k = 0; k < 16; k++) { const j = i * 17 + k; put('berry', ball, berry, V(x + (rnd(j, 1) - 0.5) * 0.75, y + 0.12 + rnd(j, 2) * 0.35, z + (rnd(j, 3) - 0.5) * 0.65), [0.028, 0.028, 0.028], [0, 0, 0], false); }
    } else if (i % 3 === 1) {
      for (let k = 0; k < 3; k++) { const j = i * 19 + k; const mx = x + k * 0.17 - 0.17, mz = z + (rnd(j, 1) - 0.5) * 0.25, h = 0.1 + rnd(j, 2) * 0.1; put('stem', stick, cream, V(mx, y + h / 2, mz), [0.035, h, 0.035]); put('cap', ball, cap, V(mx, y + h, mz), [0.1, 0.065, 0.1]); for (let d = 0; d < 4; d++) put('spot', ball, cream, V(mx + cos(d * 1.7) * 0.055, y + h + 0.05, mz + sin(d * 1.7) * 0.055), [0.016, 0.01, 0.016], [0, 0, 0], false); }
    } else { put('rock', ico, rock, V(x, y + 0.1, z), [0.32, 0.2, 0.26], [0, rnd(i, 3) * 3, 0]); put('rocksnow', ball, snow, V(x, y + 0.26, z), [0.2, 0.08, 0.17]); }
  }
  // pumpkins by the houses, the haystacks and the well
  const pumpkin = mat('#f07a1a', { roughness: 0.55 }), stem = mat('#4d6b2a');
  for (const [x, z] of [[-112, -7.2], [-96, -7.2], [10, -3.9], [20.8, 3.9], [32.8, -3.9], [47.6, -7.6], [56.8, -7.4], [57.6, -7.9], [64, 4.4], [-100.9, 5.2], [79, -4.4]]) {
    const y = groundY(x, z); const k = 0.8 + rnd(x | 0, 9) * 0.5;
    for (let a = 0; a < 7; a++) put('pumpkin', ball, pumpkin, V(x + cos(a * PI * 2 / 7) * 0.09 * k, y + 0.17 * k, z + sin(a * PI * 2 / 7) * 0.09 * k), [0.15 * k, 0.17 * k, 0.15 * k]);
    put('pstem', stick, stem, V(x, y + 0.37 * k, z), [0.03, 0.12, 0.03]);
  }

  // the pond: dark teal water, a ring of snowy stones and ice, cattails, a plank jetty
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshPhysicalMaterial({ color: '#2C7E9A', roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 }));
  water.rotation.x = -PI / 2; water.scale.set(POND.rx, POND.rz, 1); water.position.set(POND.x, POND.y, POND.z); water.receiveShadow = true; group.add(water);
  const ice = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.06, 64), mat('#dbeefa', { roughness: 0.25, transparent: true, opacity: 0.9 }));
  ice.rotation.x = -PI / 2; ice.scale.set(POND.rx, POND.rz, 1); ice.position.set(POND.x, POND.y + 0.006, POND.z); group.add(ice);
  for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; const x = POND.x + cos(a) * POND.rx * 1.08, z = POND.z + sin(a) * POND.rz * 1.1; put('rock', ico, rock, V(x, POND.y - 0.02, z), [0.22 + rnd(i, 81) * 0.14, 0.15 + rnd(i, 82) * 0.08, 0.22], [0, a, 0]); if (i % 2) put('rocksnow', ball, snow, V(x, POND.y + 0.1, z), [0.17, 0.07, 0.15]); }
  const reed = mat('#8a8a3a'), tail = mat('#6b4226');
  for (let i = 0; i < 70; i++) { const a = PI * (0.15 + 0.7 * rnd(i, 83)); const x = POND.x + cos(a) * POND.rx * (0.93 + rnd(i, 84) * 0.2), z = POND.z + sin(a) * POND.rz * (0.93 + rnd(i, 85) * 0.2), h = 0.45 + rnd(i, 86) * 0.4; put('reed', blade, reed, V(x, POND.y + h / 2, z), [0.8, h, 0.8], [(rnd(i, 87) - 0.5) * 0.25, 0, (rnd(i, 88) - 0.5) * 0.25]); if (i % 3 === 0) put('cattail', ball, tail, V(x, POND.y + h + 0.02, z), [0.03, 0.1, 0.03]); }
  const wood = mat('#8a5f3a');
  for (let i = 0; i < 6; i++) put('plank', new THREE.BoxGeometry(1, 1, 1), wood, V(POND.x + 2.2, POND.y + 0.07, POND.z - POND.rz - 0.15 + i * 0.24), [0.9, 0.05, 0.2]);

  // the well with a red roof, a winch and a bucket
  const wy = groundY(WELL.x, WELL.z) - 0.05; const stone = [mat('#9aa0ac', { flatShading: true }), mat('#7f8794', { flatShading: true })];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) { const a = (i + (row % 2) * 0.5) / 16 * PI * 2; put('wellstone' + ((i + row) % 2), new THREE.BoxGeometry(1, 1, 1), stone[(i + row) % 2], V(WELL.x + cos(a) * 0.62, wy + 0.09 + row * 0.16, WELL.z + sin(a) * 0.62), [0.15, 0.15, 0.24], [0, -a, 0]); }
  for (const s of [-1, 1]) put('post', new THREE.BoxGeometry(1, 1, 1), wood, V(WELL.x + s * 0.68, wy + 1.0, WELL.z), [0.11, 1.9, 0.11]);
  put('winch', new THREE.CylinderGeometry(0.5, 0.5, 1, 12), wood, V(WELL.x, wy + 1.35, WELL.z), [0.13, 1.36, 0.13], [0, 0, PI / 2]);
  put('rope', stick, cream, V(WELL.x, wy + 1.08, WELL.z), [0.012, 0.5, 0.012]);
  put('bucket', new THREE.CylinderGeometry(1, 0.8, 1, 18), mat('#b5651d'), V(WELL.x, wy + 0.76, WELL.z), [0.17, 0.24, 0.17]);
  const red = mat('#C22431', { roughness: 0.6 });
  for (const s of [-1, 1]) put('wellroof', new THREE.BoxGeometry(1, 1, 1), red, V(WELL.x, wy + 2.12, WELL.z + s * 0.35), [1.75, 0.07, 0.9], [s * 0.6, 0, 0]);
  put('wellridge', new THREE.BoxGeometry(1, 1, 1), snow, V(WELL.x, wy + 2.4, WELL.z), [1.8, 0.1, 0.16]);

  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const { geo, material, list, cast } of batches.values()) {
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach(([p, s, r], i) => { M.compose(p, q.setFromEuler(e.set(r[0], r[1], r[2])), V(...s)); mesh.setMatrixAt(i, M); });
    mesh.castShadow = cast; mesh.receiveShadow = true; mesh.computeBoundingSphere(); group.add(mesh);
  }

  // mother duck and three ducklings paddling in a line
  const duck = (body, size) => {
    const g = new THREE.Group(); const b = mat(body), beak = mat('#f39a1f'), eye = mat('#16120f', { roughness: 0.2 });
    const part = (m, p, s) => { const o = new THREE.Mesh(ball, m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; g.add(o); };
    part(b, [0, 0.09, 0], [0.13, 0.1, 0.2]); part(b, [0, 0.15, -0.17], [0.06, 0.06, 0.08]); part(b, [0, 0.23, 0.13], [0.09, 0.09, 0.09]); part(beak, [0, 0.21, 0.23], [0.045, 0.022, 0.06]);
    for (const s of [-1, 1]) { part(eye, [s * 0.052, 0.255, 0.19], [0.017, 0.02, 0.017]); part(b, [s * 0.11, 0.11, -0.02], [0.035, 0.065, 0.13]); }
    g.scale.setScalar(size); group.add(g); return g;
  };
  const ducks = [duck('#fbfaf4', 1.35), duck('#ffd93d', 0.75), duck('#ffd93d', 0.75), duck('#ffd93d', 0.75)];
  // leaves drifting down near the sleigh
  const falling = new THREE.InstancedMesh(ico, mat('#ffffff', { flatShading: true, emissive: '#ffffff', emissiveIntensity: 0.08 }), 160);
  falling.frustumCulled = false; const col = new THREE.Color();
  for (let i = 0; i < 160; i++) falling.setColorAt(i, col.set(['#E4572E', '#F2C14E', '#C8342C', '#F28DB2', '#F08A24'][i % 5]));
  group.add(falling);

  return {
    group,
    update(t, camera) {
      ducks.forEach((d, i) => {
        const a = t * 0.22 - i * (i ? 0.34 : 0) - (i ? 0.18 : 0);
        d.position.set(POND.x + cos(a) * POND.rx * 0.55, POND.y - 0.02 + 0.012 * sin(t * 3 + i * 2), POND.z + sin(a) * POND.rz * 0.5);
        d.rotation.set(0, Math.atan2(-sin(a) * POND.rx * 0.55, cos(a) * POND.rz * 0.5), 0.05 * sin(t * 2.6 + i));
      });
      for (let i = 0; i < 160; i++) {
        const life = (t * (0.09 + rnd(i, 91) * 0.06) + rnd(i, 92)) % 1;
        const cx = Math.round((camera.position.x - rnd(i, 93) * 28) / 28) * 28 + rnd(i, 93) * 28;
        const x = cx + sin(t * 1.3 + i) * 0.35; const z = roadZ(cx) + (i % 2 ? 1 : -1) * (3.5 + rnd(i, 94) * 8);
        const y = groundY(x, z) + 4.2 * (1 - life);
        const show = t < 132 && camera.position.distanceTo(V(x, y, z)) > 2.5 ? 1 : 0;
        M.compose(V(x, y, z), q.setFromEuler(e.set(t * 2 + i, t * 1.4 + i, i)), V(0.06 * show, 0.008 * show, 0.045 * show)); falling.setMatrixAt(i, M);
      }
      falling.instanceMatrix.needsUpdate = true;
    },
  };
}
