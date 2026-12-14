// Episode 56 v2 "Joy to the World": Mira's Echo Valley at level 5 realism. Same layout and same moments as Joy1Set.js
// (so the performance fits unchanged), rebuilt with photo textures, real grass, branching trees, water and mountains.
// Everything that changes is a pure function of song time: update(t). Opt-in (setting.joy2).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Actor } from './Roof45Rig.js';
import { groundY, riverZ, zoneAt, wake, pathDist, clamp, KNOLL, HILL, ZONES, POPS } from './Joy1World.js';
import { V, col, rnd, canvasTex, std, mesh, textured, noise3, fbm, boxUV, rockGeo, uTime, clumpGeo, grassMaterial, leafTexture, leafMaterial, cards, tube, broadleaf, fir, barkBirch, flowerGeo, flowerMat, roseGeo } from './Joy2Nature.js';

const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, atan2 } = Math;
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const up = (t, a, len = 0.6) => smooth((t - a) / len);
const ball = (r, mat, x, y, z, parent, sc) => { const m = mesh(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 14) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
const box = (w, h, d, mat, x, y, z, parent) => mesh(boxUV(new THREE.BoxGeometry(w, h, d), 1.1), mat, x, y, z, parent);
function segDist2(x, z, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = min(best, hypot(x - ax - dx * u, z - az - dz * u)); }
  return best;
}
const pathMix = (x, z) => { const pd = pathDist(x, z).d + (fbm(x * 1.7, 0, z * 1.7, 3) - 0.45) * 0.7; const lane = segDist2(x, z, [[5, -2], [3.5, 4], [1.2, 9], [0, 12.4]]) + (fbm(x * 1.5, 3, z * 1.5, 3) - 0.45) * 0.6; return max(1 - smooth((pd - 0.68) / 0.4), 1 - smooth((lane - 0.48) / 0.36)); };

/** instances that grow from nothing: items [{p, s, rot}] */
function patch(geo, mat, items, parent) {
  const im = new THREE.InstancedMesh(geo, mat, items.length); im.castShadow = false; im.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let last = -1;
  const set = (k) => {
    if (abs(k - last) < 0.002) return; last = k; im.visible = k > 0.002;
    items.forEach((it, i) => { const u = clamp(k * 1.6 - (i % 7) * 0.1); const s = it.s * (u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.14 * sin(PI * u)); q.setFromAxisAngle(V(0, 1, 0), it.rot); m.compose(it.p, q, V(s, s, s)); im.setMatrixAt(i, m); });
    im.instanceMatrix.needsUpdate = true; if (k > 0.99) im.computeBoundingSphere();
  };
  im.frustumCulled = false; set(0); parent.add(im); return set;
}

/** the ground: photo grass, soil patches, a dirt path, a stony river bed and a thawing snow cover, blended per point */
function groundMaterial(T) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0, normalMap: T.grass.nor.clone() });
  m.normalMap.repeat.set(0.5, 0.5); m.normalScale.set(0.85, 0.85);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tGrass: { value: T.grass.col }, tSoil: { value: T.soil.col }, tPath: { value: T.path.col }, tSand: { value: T.sand.col }, tSnow: { value: T.snow.col } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFrost; attribute vec3 aMix; varying float vFrost; varying vec3 vMix; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFrost = aFrost; vMix = aMix; vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tGrass, tSoil, tPath, tSand, tSnow; varying float vFrost; varying vec3 vMix; varying vec3 vWp;
      vec3 untile(sampler2D t, vec2 p) { return mix(texture2D(t, p).rgb, texture2D(t, p * 0.273 + vec2(0.37, 0.11)).rgb, 0.42); }`)
      .replace('#include <map_fragment>', `
      vec2 w = vWp.xz;
      vec3 g = untile(tGrass, w * 0.5);
      float lum = dot(g, vec3(0.3, 0.59, 0.11));
      vec3 meadow = vec3(0.105, 0.215, 0.034) * (0.45 + lum * 5.2);
      meadow = mix(meadow, vec3(0.20, 0.25, 0.05) * (0.45 + lum * 5.0), smoothstep(0.45, 0.8, vMix.z));
      vec3 soil = untile(tSoil, w * 0.4);
      vec3 c = mix(meadow, soil * 1.25, smoothstep(0.66, 0.9, 1.0 - vMix.z) * 0.55);
      float grain = dot(texture2D(tPath, w * 1.9).rgb, vec3(0.33));
      c = mix(c, mix(untile(tPath, w * 0.55), vec3(dot(untile(tPath, w * 0.55), vec3(0.33))), 0.45) * vec3(1.12, 1.02, 0.86), smoothstep(0.25, 0.75, vMix.x + (grain - 0.18) * 1.2));
      c = mix(c, untile(tSand, w * 0.6) * 0.9, vMix.y);
      vec3 snow = vec3(0.55, 0.62, 0.68) + untile(tSnow, w * 0.35) * 0.3;
      float cover = vFrost * (0.8 + 0.2 * smoothstep(0.0, 0.5, vMix.z)) * (1.0 - vMix.x * 0.35);
      diffuseColor.rgb = mix(c, snow, cover);`);
  };
  m.customProgramCacheKey = () => 'joy2-ground';
  return m;
}

/** tileable ripple normals for the river */
function rippleTex() {
  const N = 256; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const img = g.createImageData(N, N);
  const waves = [[3, 1, 0.9], [-2, 4, 0.6], [7, 3, 0.3], [-5, -8, 0.22], [11, -6, 0.14], [2, 13, 0.11]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let dx = 0, dy = 0; for (const [a, b, k] of waves) { const d = cos(2 * PI * (a * x + b * y) / N + a * 1.7 + b) * k; dx += d * a; dy += d * b; }
    const nx = -dx * 0.06, ny = -dy * 0.06; const l = hypot(nx, ny, 1); const i = (y * N + x) * 4; img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/** ridges, forested slopes and pale far peaks all round the valley */
function mountains(T) {
  const NA = 360, NR = 70, R0 = 105, R1 = 390; const pos = [], colr = [], idx = [], uv = [];
  const haze = col('#a9c4dd'), grass = col('#557a3a'), forest = col('#27452a'), rock = col('#8a857c'), snow = col('#eef3f8'); const c = col('#000');
  for (let j = 0; j <= NR; j++) {
    const r = R0 + (R1 - R0) * (j / NR) ** 1.25;
    for (let i = 0; i <= NA; i++) {
      const a = i / NA * PI * 2; const x = cos(a) * r, z = sin(a) * r + 20;
      const rise = smooth((r - R0) / 95);
      const ridge = 1 - abs(fbm(x * 0.0135, 1.3, z * 0.0135, 5) * 2 - 1);
      const y = -1.5 + rise * (4 + ridge ** 2.3 * 62 + fbm(x * 0.05, 7, z * 0.05, 4) * 9) * (r > 330 ? 1 - smooth((r - 330) / 60) * 0.3 : 1);
      pos.push(x, y, z); uv.push(x * 0.045, z * 0.045);
      const n = fbm(x * 0.09, y * 0.09, z * 0.09, 4);
      c.copy(grass).lerp(forest, smooth((y - 3) / 7 + (n - 0.5) * 2.4)); c.lerp(rock, smooth((y - 30) / 9 + (n - 0.5) * 3)); c.lerp(snow, smooth((y - 46) / 5 + (n - 0.5) * 4));
      c.multiplyScalar(0.8 + n * 0.45); c.lerp(haze, 0.14 + clamp((r - 105) / 230) * 0.74);
      colr.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, d = a + NA + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nor = T.rock.nor.clone(); nor.repeat.set(0.6, 0.6);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, normalMap: nor, fog: false, envMapIntensity: 0.5 })); return { mesh: m, at: (x, z) => { const r = hypot(x, z - 20); return r; } };
}

export function buildJoy2(A) {
  const T = A.tex; const G = new THREE.Group(); G.name = 'joy2'; const R = rnd(56);
  const S = { group: G };

  // ---------------------------------------------------------------- sky (photograph), mountains, rainbow
  const sky = new THREE.Mesh(new THREE.SphereGeometry(440, 64, 32), new THREE.MeshBasicMaterial({ map: T.sky, side: THREE.BackSide, depthWrite: false, fog: false, color: '#f2f6ff' }));
  sky.renderOrder = -10; sky.rotation.y = 2.2; sky.position.y = -6; G.add(sky);
  G.add(mountains(T).mesh);
  const bow = new THREE.Group(); bow.position.set(-22, -8, -92); G.add(bow);
  const bowMats = ['#ff5a4a', '#ff9d3a', '#ffe255', '#6fd87a', '#57b0f0', '#8f86e8'].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }); bow.add(new THREE.Mesh(new THREE.TorusGeometry(56 - i * 0.95, 0.62, 6, 120, PI), m)); return m; });

  // ---------------------------------------------------------------- the ground
  const X0 = -60, X1 = 60, Z0 = -60, Z1 = 100; const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 300, 400); geo.rotateX(-PI / 2); geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const P = geo.attributes.position; const uv = geo.attributes.uv; const info = []; const frost = new Float32Array(P.count); const mix3 = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i); const d = hypot(x - KNOLL[0], z - KNOLL[1]);
    const lumps = (fbm(x * 0.6, 0, z * 0.6, 3) - 0.47) * 0.05 * (d < 3.4 || pathMix(x, z) > 0.3 ? 0 : 1);
    P.setY(i, groundY(x, z) + lumps - 0.008); uv.setXY(i, x, -z);
    const bed = 1 - smooth((abs(z - riverZ(x)) - 2.15) / 0.55);
    mix3.set([pathMix(x, z), bed, clamp((fbm(x * 0.16, 5, z * 0.16, 4) - 0.47) * 2.4 + 0.5)], i * 3);
    info.push({ zone: zoneAt(x, z), spread: d * 0.09, n: fbm(x * 0.8, 9, z * 0.8, 3) });
  }
  geo.computeVertexNormals(); geo.setAttribute('aFrost', new THREE.BufferAttribute(frost, 1)); geo.setAttribute('aMix', new THREE.BufferAttribute(mix3, 3));
  const ground = new THREE.Mesh(geo, groundMaterial(T)); ground.receiveShadow = true; G.add(ground);
  const outerTex = T.grass.col.clone(); outerTex.repeat.set(160, 160);
  const outer = new THREE.Mesh(new THREE.RingGeometry(66, 140, 96), new THREE.MeshStandardMaterial({ color: '#8fbf6a', map: outerTex, roughness: 1 })); outer.rotation.x = -PI / 2; outer.position.set(0, -0.7, 20); G.add(outer);
  let lastKey = '';
  const paint = (t) => {
    const key = ZONES.map((z) => wake(z, t).toFixed(3) + wake(z, t, 3.6).toFixed(3)).join(); if (key === lastKey) return; lastKey = key;
    for (let i = 0; i < info.length; i++) { const q = info[i]; const w = wake(q.zone, t, q.zone === 'knoll' ? q.spread : 0); frost[i] = clamp(1 - w * 1.15 + (q.n - 0.47) * 1.6 * clamp(w * 2) * (1 - clamp(w))) * (w >= 1 ? 0 : 1); }
    geo.attributes.aFrost.needsUpdate = true;
  };

  // ---------------------------------------------------------------- grass: clumps in 7 m cells, one material per zone
  const free = (x, z) => pathMix(x, z) < 0.35 && abs(z - riverZ(x)) > 2.45 && !(abs(x) < 0.95 && z > 11.6 && z < 19.4) && !(hypot(x, z + 20.4) < 0.75);
  const clumps = [clumpGeo(1), clumpGeo(2, 11, 0.21, 0.09), clumpGeo(3, 15, 0.12, 0.13)];
  const gmat = {}; const cells = new Map();
  const sowGrass = (x, z) => {
    if (!free(x, z)) return;
    const zone = zoneAt(x, z); const d = hypot(x - KNOLL[0], z - KNOLL[1]); const band = zone === 'knoll' ? floor(d / 4) : 0;
    const k = `${zone}|${band}|${floor(x / 7)}|${floor(z / 7)}|${floor(R() * 3)}`;
    if (!cells.has(k)) cells.set(k, { zone, band, v: +k.slice(-1), list: [] });
    const low = d < 2.6 ? 0.5 : d < 5 ? 0.75 : 1;
    cells.get(k).list.push({ x, y: groundY(x, z) - 0.02, z, s: (0.7 + R() * 0.65) * low * (0.75 + noise3(x * 0.7, 2, z * 0.7) * 0.6), r: R() * PI * 2 });
  };
  const area = (x0, x1, z0, z1, per) => { const n = floor((x1 - x0) * (z1 - z0) * per); for (let i = 0; i < n; i++) sowGrass(x0 + R() * (x1 - x0), z0 + R() * (z1 - z0)); };
  area(-13, 13, -30, -10, 17); area(-8, 12, -10, 2, 12); area(-17, -2, -3, 11, 12); area(-9, 11, 11, 29, 11); area(10, 24, -1, 13, 7);
  area(-30, 30, -36, 58, 2.3); area(-45, 45, -50, 75, 0.45);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const c of cells.values()) {
    const gk = `${c.zone}|${c.band}`; gmat[gk] ||= { mat: grassMaterial(), zone: c.zone, spread: c.zone === 'knoll' ? (c.band * 4 + 2) * 0.09 : 0 };
    const im = new THREE.InstancedMesh(clumps[c.v], gmat[gk].mat, c.list.length);
    c.list.forEach((it, i) => { q.setFromAxisAngle(V(0, 1, 0), it.r); m4.compose(V(it.x, it.y, it.z), q, V(it.s, it.s, it.s)); im.setMatrixAt(i, m4); });
    im.receiveShadow = true; im.computeBoundingSphere(); G.add(im);
  }

  // ---------------------------------------------------------------- flowers that pop with their zone
  const groups = [];
  const scatter = (n, pick, s0 = 0.75) => { const out = []; let guard = 0; while (out.length < n && guard++ < n * 30) { const [x, z] = pick(); if (!free(x, z) || hypot(x, z + 20.2) < 2.3 || (z > -20.2 && z < -15.4 && abs(x) < 2.4)) continue; out.push({ p: V(x, groundY(x, z) - 0.012, z), s: s0 + R() * 0.55, rot: R() * PI * 2, x, z }); } return out; };
  const byZone = (items) => { const m = {}; for (const it of items) (m[zoneAt(it.x, it.z)] ||= []).push(it); return m; };
  const sow = (items, g, level) => { for (const [zone, list] of Object.entries(byZone(items))) { const spread = zone === 'knoll' ? list.reduce((a, it) => a + hypot(it.x - KNOLL[0], it.z - KNOLL[1]), 0) / list.length * 0.09 : 0; groups.push({ set: patch(g, flowerMat, list, G), zone, level, spread }); } };
  const near = () => (R() < 0.42 ? [(R() - 0.5) * 24, -30 + R() * 17] : R() < 0.5 ? [(R() - 0.5) * 34, -14 + R() * 27] : [(R() - 0.5) * 36, 18 + R() * 34]);
  sow(scatter(420, near), flowerGeo('snow', 0.12, 2), 0);
  sow(scatter(520, near), flowerGeo('daisy', 0.11, 3), 0);
  const FIELD = () => { const rows = floor(R() * 8); return [-15.5 + R() * 11.5, -1.5 + rows * 1.35 + (R() - 0.5) * 0.45]; };
  sow(scatter(330, FIELD), flowerGeo('butter', 0.2, 4), 1);
  sow(scatter(170, FIELD), flowerGeo('poppy', 0.27, 5), 2);
  sow(scatter(170, FIELD), flowerGeo('lavender', 0.26, 6), 2);
  sow(scatter(160, () => [0.8 + R() * 6.4, 19.2 + R() * 6]), flowerGeo('blue', 0.17, 7), 0);
  sow(scatter(190, () => [HILL[0] + (R() - 0.5) * 11, HILL[1] + (R() - 0.5) * 11]), flowerGeo('pink', 0.15, 8), 1);
  sow(scatter(300, () => [(R() - 0.5) * 22, -30 + R() * 17]), flowerGeo('pink', 0.13, 9), 1);
  sow(scatter(260, () => [(R() - 0.5) * 22, -30 + R() * 17]), flowerGeo('butter', 0.14, 10), 2);
  sow(scatter(320, () => [(R() - 0.5) * 36, -8 + R() * 56]), flowerGeo('daisy', 0.14, 11), 1);
  sow(scatter(200, () => [(R() - 0.5) * 30, 22 + R() * 34]), flowerGeo('poppy', 0.2, 12), 2);
  { const items = []; const pts = [[5.0, -2.0], [6.8, -7.5], [6.8, -11.0], [5.2, -13.8], [3.2, -15.6]]; for (let i = 1; i < 5; i++) { const p = pts[i - 1], r = pts[i]; const len = hypot(r[0] - p[0], r[1] - p[1]); const nx = -(r[1] - p[1]) / len, nz = (r[0] - p[0]) / len; for (let d = 0; d < len; d += 0.3) for (const s of [-1, 1]) { const x = p[0] + (r[0] - p[0]) * d / len + nx * s * (1.15 + R() * 0.25), z = p[1] + (r[1] - p[1]) * d / len + nz * s * (1.15 + R() * 0.25); items.push({ p: V(x, groundY(x, z), z), s: 0.85 + R() * 0.45, rot: R() * 6 }); } }
    const g = [flowerGeo('daisy', 0.13, 13), flowerGeo('pink', 0.13, 14)]; S.verge = g.map((gg, k) => ({ set: patch(gg, flowerMat, items.filter((_, i) => i % 2 === k && i < items.length / 2), G) })); S.verge2 = g.map((gg, k) => ({ set: patch(gg, flowerMat, items.filter((_, i) => i % 2 === k && i >= items.length / 2), G) })); }

  // ---------------------------------------------------------------- stones and pebbles
  const rockMat = textured(T.rock, 1, { color: '#b9b6ae', roughness: 0.88 });
  const mossMat = textured(T.grass, 2, { color: '#8fb45c', roughness: 1 });
  const pebbleGeos = [rockGeo(1, 3, 2, 0.3), rockGeo(1, 7, 2, 0.35), rockGeo(1, 11, 2, 0.28)];
  { const lists = [[], [], []]; const add = (x, z, s, k) => { q.setFromEuler(new THREE.Euler((R() - 0.5) * 0.5, R() * PI * 2, (R() - 0.5) * 0.5)); lists[k].push(new THREE.Matrix4().compose(V(x, groundY(x, z) + s * 0.15, z), q.clone(), V(s, s * 0.6, s))); };
    for (let i = 0; i < 900; i++) { const x = -34 + R() * 68; if (abs(x) < 1.1) continue; const side = i % 2 ? 1 : -1; add(x, riverZ(x) + side * (1.9 + R() * R() * 1.2), 0.035 + R() * R() * 0.14, i % 3); }
    for (let i = 0; i < 700; i++) add((R() - 0.5) * 26, -28 + R() * 62, 0.01 + R() * R() * 0.03, i % 3);
    lists.forEach((l, k) => { const im = new THREE.InstancedMesh(pebbleGeos[k], rockMat, l.length); l.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im); }); }

  // ---------------------------------------------------------------- field fence
  const wood = textured(T.wood, 1.4, { color: '#c9b39a' }); const wood2 = textured(T.wood, 1, { color: '#e2cdb0' });
  const post = (x, z, h) => { const p = mesh(boxUV(new THREE.CylinderGeometry(0.032, 0.045, h, 8), 2), wood, x, h / 2 - 0.02, z, G); p.rotation.set((R() - 0.5) * 0.08, R() * 6, (R() - 0.5) * 0.08); };
  const rail = (a, b, y) => G.add(mesh(tube([[a[0], y, a[1], 0.022], [(a[0] + b[0]) / 2, y + (R() - 0.5) * 0.03, (a[1] + b[1]) / 2, 0.02], [b[0], y, b[1], 0.022]], 6, 6, 2), wood2));
  for (let x = -16; x <= -4; x += 0.75) post(x, -2.4, 0.46);
  for (let x = -16; x < -4; x += 2.25) for (const y of [0.16, 0.34]) rail([x, -2.4], [x + 2.25, -2.4], y);
  for (let z = -2.4; z <= 9.4; z += 0.75) post(-3.6, z, 0.46);
  for (let z = -2.4; z < 9.3; z += 2.25) for (const y of [0.16, 0.34]) rail([-3.6, z], [-3.6, z + 2.25], y);

  // ---------------------------------------------------------------- the river
  const ripple = rippleTex(); ripple.repeat.set(26, 1.1);
  const water = new THREE.MeshPhysicalMaterial({ color: '#2f7a86', roughness: 0.045, metalness: 0, transparent: true, opacity: 0.8, normalMap: ripple, clearcoat: 0.6, envMapIntensity: 2.2 });
  water.normalScale.set(0.45, 0.45);
  const ribbon = (off, w, y, mat) => { const pos = [], uvs = [], idx = []; const N = 240; for (let i = 0; i <= N; i++) { const x = -60 + i * 0.5; const z = riverZ(x) + off; const wob = (fbm(x * 0.5, off, 0, 3) - 0.5) * 0.3; pos.push(x, y, z - w / 2 + wob, x, y, z + w / 2 + wob); uvs.push(i / N, 0, i / N, 1); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; G.add(m); return m; };
  ribbon(0, 4.8, -0.26, water);
  const ice = textured(T.snow, 1, { color: '#e8f2fa', roughness: 0.18, transparent: true, opacity: 0.92, envMapIntensity: 1.6 }); ice.map.repeat.set(70, 1.4); ice.normalMap.repeat.set(70, 1.4);
  ribbon(-1.85, 0.95, -0.245, ice); ribbon(1.85, 0.95, -0.245, ice);
  const sparkTex = canvasTex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
  const sprite = (parent, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, opacity: 0 })); s.scale.setScalar(size); parent.add(s); return s; };
  const glints = []; for (let i = 0; i < 70; i++) { const x = -26 + R() * 52; const s = sprite(G, 0.05 + R() * 0.05); s.position.set(x, -0.23, riverZ(x) + (R() - 0.5) * 3.4); glints.push({ s, ph: R() * 6 }); }
  // reeds along the banks
  const reedMat = grassMaterial(); reedMat.userData.uFrost.value = 0;
  { const list = []; for (let i = 0; i < 260; i++) { const x = -34 + R() * 68; if (abs(x) < 1.8) continue; const side = i % 2 ? 1 : -1; const z = riverZ(x) + side * (2.25 + R() * 0.45); list.push([x, z]); }
    const im = new THREE.InstancedMesh(clumpGeo(8, 14, 0.5, 0.09), reedMat, list.length); list.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), R() * 6); m4.compose(V(x, groundY(x, z) - 0.03, z), q, V(1, 0.6 + R() * 0.8, 1)); im.setMatrixAt(i, m4); }); im.computeBoundingSphere(); G.add(im); }

  // ---------------------------------------------------------------- the footbridge
  const deckY = (z) => 0.15 * min(clamp((z - 12.4) / 1.5), clamp((18.6 - z) / 1.5));
  for (let z = 12.45; z < 18.6; z += 0.2) { const b = box(1.42 + (R() - 0.5) * 0.05, 0.05, 0.185, R() < 0.5 ? wood2 : wood, (R() - 0.5) * 0.02, deckY(z) - 0.027, z, G); b.rotation.y = (R() - 0.5) * 0.03; }
  for (const x of [-0.75, 0.75]) { for (let z = 12.6; z <= 18.5; z += 1.15) { cyl(0.042, 0.052, 0.8, wood, x, deckY(z) + 0.2, z, G, 10); ball(0.052, wood2, x, deckY(z) + 0.6, z, G, [1, 0.6, 1]); }
    G.add(mesh(tube([[x, deckY(12.5) + 0.55, 12.5, 0.032], [x, 0.69, 14.1, 0.032], [x, 0.7, 16.9, 0.032], [x, deckY(18.5) + 0.55, 18.5, 0.032]], 8, 8, 2), wood2));
    box(0.1, 0.16, 4.4, wood, x * 0.97, 0.0, 15.5, G); }

  // ---------------------------------------------------------------- the bramble that becomes a rose arch
  const stemM = textured(T.bark, 3, { color: '#8d6b62' }); const bramble = new THREE.Group(); bramble.position.set(0, 0.02, 19.2); G.add(bramble);
  const rleaf = leafMaterial(leafTexture('broad', 21), [0, -0.2, 19.2]);
  const halves = [-1, 1].map((side) => {
    const h = new THREE.Group(); bramble.add(h); const thorns = [];
    for (let i = 0; i < 13; i++) {
      const x0 = side * (0.98 - (i % 9) * 0.02); const z = (i % 4 - 1.5) * 0.12; const hi = 0.22 + (i % 4) * 0.1 + (R() - 0.5) * 0.06;
      const pts = [[x0, 0, z, 0.022], [side * (0.55 - (i % 3) * 0.1), hi + 0.16, z + 0.08, 0.013], [side * (0.08 - (i % 2) * 0.25), hi * 0.55, -z, 0.006]];
      h.add(mesh(tube(pts, 5, 8, 3), stemM));
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])));
      for (let k = 1; k < 9; k++) { const at = curve.getPoint(k / 9.5); const th = new THREE.ConeGeometry(0.008, 0.035, 5); th.translate(0, 0.024, 0); th.rotateZ((R() - 0.5) * 3); th.rotateX((R() - 0.5) * 3); th.translate(at.x, at.y, at.z); thorns.push(boxUV(th, 3)); }
    }
    h.add(mesh(mergeGeometries(thorns), stemM));
    cards(rleaf, Array.from({ length: 210 }, () => ({ p: V(side * (0.08 + R() * 0.9), 0.05 + R() * 0.4, (R() - 0.5) * 0.42), rx: (R() - 0.5) * 1.6, ry: R() * 6, rz: (R() - 0.5), s: 0.7 + R() * 0.6 })), 0.14, h);
    return h;
  });
  const rose1 = roseGeo('#b8285e', '#f792b4'), rose2 = roseGeo('#f0c9d8', '#fff6f8');
  const roses = []; for (let i = 0; i < 64; i++) { const side = i % 2 ? 1 : -1; const m = new THREE.Mesh(i % 3 ? rose1 : rose2, flowerMat); m.castShadow = true; const x = side * (0.12 + R() * 0.85); m.position.set(x, 0.16 + R() * 0.4, (R() - 0.5) * 0.45); m.rotation.set((R() - 0.5) * 1.1, R() * 6, (R() - 0.5) * 1.1); m.userData = { s: 1.3 + R() * 0.9, at: 55.88 + R() * 0.8 }; halves[side < 0 ? 0 : 1].add(m); roses.push(m); }

  // ---------------------------------------------------------------- boulders, meeting stone
  const mosses = [];
  for (const [x, z, r, h, seed] of [[3.6, 21.6, 0.9, 1.2, 1], [5.0, 22.8, 1.2, 1.7, 2], [2.4, 23.0, 0.6, 0.8, 3], [4.6, 20.6, 0.45, 0.55, 4]]) {
    const m = mesh(rockGeo(r, seed * 5.3, 5, 0.36), rockMat); m.scale.y = h / (r * 2) * 1.3; m.position.set(x, groundY(x, z) + h * 0.3, z); G.add(m);
    const cap = mesh(rockGeo(r * 0.72, seed + 9, 3, 0.45), mossMat); cap.scale.set(1, 0.26, 1); cap.position.set(x, groundY(x, z) + h * 0.3 + h * 0.55, z); G.add(cap); mosses.push(cap);
    const items = []; for (let i = 0; i < 26; i++) { const a = R() * PI * 2, d = sqrt(R()) * r * 0.6; items.push({ p: V(x + cos(a) * d, cap.position.y + r * 0.16 * (1 - (d / r) ** 2), z + sin(a) * d), s: 0.6 + R() * 0.45, rot: R() * 6 }); }
    groups.push({ set: patch(flowerGeo('blue', 0.085, 15), flowerMat, items, G), zone: 'rocks', level: 0, spread: 0 });
  }
  const stone = mesh(rockGeo(0.72, 41, 5, 0.14), rockMat); stone.scale.y = 0.4; stone.position.set(8.6, 0.3, -7.4); G.add(stone);

  // ---------------------------------------------------------------- trees
  const bark = textured(T.bark, 1, { color: '#b7a797' }); const birchBark = new THREE.MeshStandardMaterial({ map: barkBirch(), roughness: 0.8 }); birchBark.map.wrapS = birchBark.map.wrapT = THREE.RepeatWrapping; birchBark.map.repeat.set(1, 0.35);
  const needleTex = leafTexture('needle', 4), broadTex = leafTexture('broad', 5), birchTex = leafTexture('birch', 6);
  const leafMats = [];
  const template = (spec, tex, woodMat, tone) => {
    const t = new THREE.Group(); mesh(spec.wood, woodMat, 0, 0, 0, t); const mat = leafMaterial(tex, spec.crown); mat.color.set(tone); leafMats.push(mat);
    cards(mat, spec.leaves, spec.card, t); return t;
  };
  const firs = [template(fir(3, 5), needleTex, bark, '#dfeadd'), template(fir(8, 5), needleTex, bark, '#c8dcc8')];
  const leafy = [template(broadleaf(12, 5.2), broadTex, bark, '#ffffff'), template(broadleaf(19, 5.2), broadTex, bark, '#e8f2c8'), template(broadleaf(5, 5.4, { birch: true }), birchTex, birchBark, '#f4f8d8'), template(broadleaf(23, 5.4, { birch: true }), birchTex, birchBark, '#e4f0d0')];
  const plant = (tpl, x, z, h, rot) => { const t = tpl.clone(); t.position.set(x, groundY(x, z) - 0.08, z); t.scale.setScalar(h / 5.2); t.rotation.y = rot; G.add(t); return t; };
  for (let i = 0; i < 52; i++) { const x = -38 + i * 1.5 + (R() - 0.5) * 1.3; const z = -32.5 - R() * 8; plant(i % 3 === 0 ? firs[i % 2] : leafy[(i * 5) % 4], x, z, 4.4 + R() * 3.2, R() * 6); }
  for (const [x, z] of [[-21, -14], [-23, -4], [-19, 8], [-24, 24], [-17, 30], [-21, 44], [22, -18], [24, -6], [21, 18], [19, 30], [23, 42], [13, -26], [-13, -27], [12, -15], [-15, -12], [-26, -22], [27, 4], [-28, 14], [28, -28], [-25, 36], [26, 26]]) plant(R() < 0.45 ? firs[floor(R() * 2)] : leafy[floor(R() * 4)], x + R(), z + R(), 3.6 + R() * 2.4, R() * 6);
  plant(firs[0], 6.5, 24.5, 3.2, 1);
  const cone = textured(T.bark, 2, { color: '#a9714a' });
  for (let i = 0; i < 6; i++) ball(0.05, cone, 6.5 + (R() - 0.5) * 1.4, groundY(6.5, 24.5) + 0.04, 24.0 + (R() - 0.5), G, [0.8, 0.8, 1.35]);
  // the frosted pine on the hill that shakes off its snow
  const hillTree = new THREE.Group(); hillTree.position.set(17, groundY(17, 6) - 0.05, 6); G.add(hillTree);
  const hillSpec = fir(31, 3.5); mesh(hillSpec.wood, bark, 0, 0, 0, hillTree); const hillLeaf = leafMaterial(needleTex, hillSpec.crown); hillLeaf.color.set('#d4e6d4'); cards(hillLeaf, hillSpec.leaves, hillSpec.card, hillTree);
  // bushes and far woods
  const bushMat = leafMaterial(broadTex, [0, -40, 0]); bushMat.color.set('#cfe0b0'); leafMats.push(bushMat);
  { const list = []; const spots = []; for (let i = 0; i < 90; i++) { const x = -34 + R() * 68, z = -34 + R() * 90; if (abs(x) < 11 || abs(z - riverZ(x)) < 4 || pathDist(x, z).d < 3) continue; spots.push([x, z]); }
    for (let i = 0; i < 44; i++) spots.push([-40 + i * 1.9 + R(), -30.5 - R() * 2]);
    for (const [x, z] of spots) { const s = 0.4 + R() * 0.55; for (let k = 0; k < 34; k++) list.push({ p: V(x + (R() - 0.5) * s * 1.7, groundY(x, z) + R() * s * 0.8, z + (R() - 0.5) * s * 1.7), rx: (R() - 0.5) * 1.5, ry: R() * 6, rz: R() - 0.5, s: 0.6 + R() * 0.6 }); }
    cards(bushMat, list, 0.42, G, true); }
  { /* far woods */ const cloud = (n, size, shape, seed) => { const r = rnd(seed); const parts = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(size, size); g.rotateX((r() - 0.5) * 1.6); g.rotateY(r() * PI * 2); const [x, y, z] = shape(r); g.translate(x, y, z); const nor = g.attributes.normal; const d = V(x, 1.4, z).normalize(); for (let k = 0; k < nor.count; k++) nor.setXYZ(k, d.x, d.y, d.z); parts.push(g); } return mergeGeometries(parts); };
    const farFir = cloud(46, 1.5, (r) => { const u = r(); const a = r() * 6.28; const w = 1.15 * (1 - u * 0.88) * sqrt(r()); return [cos(a) * w, 0.6 + u * 4.0, sin(a) * w]; }, 61);
    const farRound = cloud(60, 1.35, (r) => { let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1); return [x * 1.7, 2.3 + y * 1.5, z * 1.7]; }, 62);
    const farMat = (tex, tone) => new THREE.MeshStandardMaterial({ map: tex, color: tone, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }); farFir.translate(0, 2.3, 0);
    for (const [g, n, mat] of [[farFir, 900, farMat(needleTex, '#b9d0bc')], [farRound, 700, farMat(broadTex, '#c8dca8')]]) { const im = new THREE.InstancedMesh(g, mat, n); let i = 0, guard = 0; while (i < n && guard++ < n * 20) { const a = R() * PI * 2, r = 50 + R() * R() * 75; const x = cos(a) * r, z = 14 + sin(a) * r * 1.15; if (abs(x) < 46 && z > -46 && z < 74) continue; const s = 0.6 + R() * 0.9; m4.compose(V(x, -0.9, z), q.setFromAxisAngle(V(0, 1, 0), R() * 6), V(s, s * (0.8 + R() * 0.6), s)); im.setMatrixAt(i++, m4); } im.count = i; im.computeBoundingSphere(); G.add(im); } }

  // ---------------------------------------------------------------- the Singing Tree
  const tree = new THREE.Group(); G.add(tree);
  const limbs = [tube([[0, 0.8, -25, 0.85], [0, 1.2, -25, 0.52], [0, 2.1, -24.97, 0.43], [0, 2.9, -24.9, 0.41], [0, 3.6, -24.8, 0.36]], 24, 10, 1)];
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.3; limbs.push(tube([[cos(a) * 0.25, 1.5, -25 + sin(a) * 0.25, 0.16], [cos(a) * 0.65, 1.07, -25 + sin(a) * 0.65, 0.11], [cos(a) * 1.25, 0.95, -25 + sin(a) * 1.25, 0.03]], 8, 5, 1)); }
  const tips = [[-4.6, 7.4, -22.6], [4.8, 7.8, -22.8], [-2.4, 9.6, -24.6], [2.2, 10.0, -23.8], [0.1, 9.2, -20.6], [-3.4, 8.6, -26.4], [3.6, 8.4, -26.2], [0, 10.4, -25.4]];
  const TR = rnd(91); const blooms = [];
  for (let i = 0; i < tips.length; i++) {
    const [x, y, z] = tips[i]; const mid = [x * 0.42, 3.4 + (y - 3.4) * 0.62, -24.85 + (z + 24.85) * 0.42];
    limbs.push(tube([[0, 3.3, -24.85, 0.27], [mid[0], mid[1], mid[2], 0.13], [x, y, z, 0.03]], 10, 7, 1));
    for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.2; const bx = mid[0] + (x - mid[0]) * u, by = mid[1] + (y - mid[1]) * u, bz = mid[2] + (z - mid[2]) * u; const ex = bx + (TR() - 0.5) * 2.6, ey = by + 0.4 + TR() * 1.3, ez = bz + (TR() - 0.5) * 2.4; limbs.push(tube([[bx, by, bz, 0.055], [(bx + ex) / 2, (by + ey) / 2 + 0.15, (bz + ez) / 2, 0.03], [ex, ey, ez, 0.008]], 6, 4, 1.5)); }
  }
  limbs.push(tube([[0, 3.3, -24.8, 0.2], [-0.9, 4.3, -23.9, 0.09], [-1.9, 4.35, -22.9, 0.035]], 10, 6, 1.5), tube([[0, 3.4, -24.8, 0.2], [0.8, 4.4, -24.2, 0.09], [1.6, 4.55, -23.5, 0.035]], 10, 6, 1.5));
  mesh(mergeGeometries(limbs), textured(T.bark, 1, { color: '#a3937f' }), 0, 0, 0, tree);
  S.perch = [V(-1.6, 4.44, -23.15), V(1.45, 4.66, -23.6), V(-1.0, 4.45, -23.8)];
  const canopy = (() => { const a = []; const r = rnd(77); while (a.length < 4200) { const x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1; const d = x * x + y * y + z * z; if (d > 1 || d < 0.2) continue; const n = noise3(x * 3.2, y * 3.2, z * 3.2); if (n < 0.36) continue; a.push({ p: V(x * 6.1, 8.1 + y * 3.1, -23.4 + z * 4.9), s: 0.7 + r() * 0.6, rot: r() * 6, rx: (r() - 0.5) * 1.7, rz: (r() - 0.5) * 1.4 }); } return a; })();
  const layer = (tex, list, size, tone) => {
    const mat = leafMaterial(tex, [0, 7.4, -23.4]); mat.color.set(tone);
    const im = cards(mat, list.map((l) => ({ p: l.p, rx: l.rx, ry: l.rot, rz: l.rz, s: l.s })), size, tree); im.frustumCulled = false;
    const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(); let last = -1;
    return (k) => { if (abs(k - last) < 0.002) return; last = k; im.visible = k > 0.002; list.forEach((l, i) => { const u = clamp(k * 1.6 - (i % 7) * 0.1); const s = l.s * (u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.1 * sin(PI * u)); qq.setFromEuler(e.set(l.rx, l.rot, l.rz, 'YXZ')); m.compose(l.p, qq, V(s, s, s)); im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true; };
  };
  const buds = layer(leafTexture('blossom', 8), canopy.filter((_, i) => i % 9 === 0), 0.26, '#f4e4e8');
  const leaves = layer(broadTex, canopy.filter((_, i) => i % 2 === 0), 0.82, '#f4fbe0');
  const blossom = layer(leafTexture('blossom', 2), canopy.filter((_, i) => i % 2 === 1), 0.72, '#ffffff');
  const frostTwigs = layer(broadTex, canopy.filter((_, i) => i % 11 === 0), 0.3, '#e8f4fc');
  const petalGeo = new THREE.CircleGeometry(0.035, 9); petalGeo.scale(1, 0.72, 1);
  const petals = new THREE.InstancedMesh(petalGeo, new THREE.MeshStandardMaterial({ color: '#fbd5e2', emissive: '#7a5560', emissiveIntensity: 0.25, side: THREE.DoubleSide }), 420); petals.frustumCulled = false; G.add(petals);
  const seeds = Array.from({ length: 420 }, (_, i) => ({ x: (R() - 0.5) * 11, z: -23.6 + (R() - 0.5) * 9, h: 4.6 + R() * 4, ph: R() * 6, v: 0.45 + R() * 0.5, d: (i % 210) / 210 }));
  const dummy = new THREE.Object3D();
  const shower = (t) => {
    const burst = t >= 160.58 && t < 176; const drift = t >= 262;
    petals.visible = burst || drift; if (!petals.visible) return;
    seeds.forEach((s, i) => {
      const age = burst ? t - 160.58 - s.d * (i < 210 ? 1.4 : 8) : t - 262 - s.d * 9;
      const y = s.h - age * s.v * 1.3; const gy = groundY(s.x, s.z) + 0.03;
      dummy.scale.setScalar(age < 0 ? 0 : 1);
      dummy.position.set(s.x + sin(t * 1.3 + s.ph) * 0.35, max(gy, y), s.z + cos(t * 1.1 + s.ph) * 0.25);
      if (y > gy) dummy.rotation.set(t * 2.1 + s.ph, s.ph, t * 1.7); else dummy.rotation.set(-PI / 2, 0, s.ph);
      dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix);
    }); petals.instanceMatrix.needsUpdate = true;
  };

  // ---------------------------------------------------------------- the family's corner: cradle, straw and the baby
  const TOP = 1.0;
  const willow = textured(T.wood, 1.6, { color: '#d8ab72' }), willow2 = textured(T.wood, 1.6, { color: '#a87f54' });
  const cradle = new THREE.Group(); cradle.position.set(0, TOP, -20.4); G.add(cradle);
  const tub = new THREE.Group(); cradle.add(tub);
  box(0.72, 0.035, 0.38, willow2, 0, 0.2, 0, tub);
  for (const s of [-1, 1]) {
    const side = new THREE.Group(); side.position.set(0, 0.2, s * 0.195); side.rotation.x = s * 0.17; tub.add(side);
    for (let k = 0; k < 3; k++) box(0.76, 0.058, 0.02, k % 2 ? willow2 : willow, 0, 0.038 + k * 0.066, 0, side);
    const end = new THREE.Group(); end.position.set(s * 0.375, 0.2, 0); tub.add(end);
    for (let k = 0; k < 3; k++) box(0.026, 0.058, 0.4 + k * 0.026, k % 2 ? willow2 : willow, 0, 0.038 + k * 0.066, 0, end);
    for (const e of [-1, 1]) { cyl(0.018, 0.022, 0.3, willow2, s * 0.375, 0.32, e * 0.215, tub, 10); ball(0.027, willow, s * 0.375, 0.485, e * 0.215, tub); }
  }
  for (const s of [-1, 1]) { const rk = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 10, 36, 1.7), willow2); rk.rotation.set(0, PI / 2, -PI / 2 - 0.85); rk.position.set(s * 0.32, 0.37, 0); rk.castShadow = true; cradle.add(rk); }
  { const one = (len, seed) => { const r = rnd(seed); return tube([[-len / 2, 0, 0, 0.0028], [0, (r() - 0.3) * 0.03, (r() - 0.5) * 0.02, 0.0026], [len / 2, (r() - 0.5) * 0.02, 0, 0.0012]], 4, 3, 1); };
    const im = new THREE.InstancedMesh(one(0.2, 3), std('#dcb45c', { roughness: 0.55 }), 1500); const e = new THREE.Euler();
    for (let i = 0; i < 1500; i++) { const out = i > 1200; const x = (R() - 0.5) * (out ? 0.78 : 0.62), z = (R() - 0.5) * (out ? 0.44 : 0.32); m4.compose(V(x, 0.235 + R() * 0.085 + (out ? 0.07 : 0), z), q.setFromEuler(e.set((R() - 0.5) * 0.5, R() * PI, (R() - 0.5) * 0.7)), V(0.6 + R() * 0.7, 1, 1)); im.setMatrixAt(i, m4); }
    im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); tub.add(im); }
  // the baby: a real little face, asleep, wrapped in a soft cloth
  const baby = new THREE.Group(); baby.position.set(0.0, 0.405, 0); tub.add(baby);
  const cloth = std('#e9dcc0', { roughness: 0.95, normalMap: rippleTex() }); cloth.normalScale.set(0.12, 0.12);
  if (A.baby) {
    const a = new Actor(clone(A.baby), 'baby'); const h = a.holder;
    a.holder.updateMatrixWorld(true); a.hq = new THREE.Quaternion();
    for (const n of ['LeftArm', 'RightArm', 'LeftUpLeg', 'RightUpLeg']) a.b[n].scale.setScalar(0.04); // tucked away inside the wrap
    a.face({ eyeBlinkLeft: 1, eyeBlinkRight: 1, mouthSmileLeft: 0.35, mouthSmileRight: 0.35 });
    h.rotation.set(-PI / 2, PI / 2, 0, 'YXZ'); h.scale.setScalar(1.14); h.position.set(0.29, 0.012, 0);
    a.obj.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { m.metalness = 0; m.roughness = Math.max(m.roughness, 0.7); if (/body/i.test(m.name)) { m.color.setRGB(1.0, 1.1, 1.18); m.emissive.set('#3a2a26'); m.emissiveIntensity = 0.35; m.envMapIntensity = 0.6; } } });
    const roll = new THREE.Group(); roll.rotation.x = 0.6; roll.add(h); baby.add(roll); // the face turns a little toward us
    // a soft white cap round the back of the head
    const cap = mesh(new THREE.SphereGeometry(0.083, 32, 20, 0, PI * 2, 0, PI * 0.46), cloth, -0.292, 0.008, 0, baby); cap.rotation.z = PI / 2 + 0.25; cap.material.side = THREE.DoubleSide;
  }
  { // the wrap: a smooth folded shell from the chin to past the feet
    const prof = [[-0.212, 0.03], [-0.19, 0.072], [-0.13, 0.102], [-0.06, 0.11], [0.02, 0.104], [0.11, 0.09], [0.19, 0.078], [0.26, 0.055], [0.3, 0.02], [0.31, 0.002]];
    const g = new THREE.LatheGeometry(prof.map(([x, r]) => new THREE.Vector2(r, x)), 40); g.rotateZ(-PI / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = atan2(z, y); const k = 1 + 0.045 * sin(x * 55 + a * 2) + 0.03 * sin(a * 6 + x * 18); p.setXYZ(i, x, y * 0.82 * k, z * k); }
    g.computeVertexNormals(); mesh(g, cloth, 0, 0.012, 0, baby);
    for (const x of [0.02, 0.13]) { const r = new THREE.Mesh(new THREE.TorusGeometry(x < 0.1 ? 0.106 : 0.09, 0.008, 10, 44), std('#d8c3a0', { roughness: 0.9 })); r.rotation.y = PI / 2; r.position.set(x, 0.012, 0); r.scale.set(1, 0.83, 1); r.castShadow = true; baby.add(r); }
  }
  S.cradle = tub; S.babyPos = V(-0.2, TOP + 0.5, -20.4);
  // Mary's mossy log, Joseph's staff, the travellers' bundle
  const logM = mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.9, 28), textured(T.bark, 1.5, { color: '#b39a82' }), -1.25, TOP + 0.14, -20.9, G); logM.rotation.x = PI / 2;
  for (const s of [-1, 1]) { const e = cyl(0.142, 0.142, 0.02, textured(T.wood, 2, { color: '#eecfa0' }), -1.25, TOP + 0.14, -20.9 + s * 0.455, G, 28); e.rotation.x = PI / 2; }
  { const m = mesh(rockGeo(0.13, 61, 3, 0.4), mossMat, -1.3, TOP + 0.27, -21.0, G); m.scale.set(0.8, 0.3, 2.4); }
  G.add(mesh(tube([[0.62, TOP, -24.3, 0.024], [0.63, TOP + 0.8, -24.42, 0.019], [0.6, TOP + 1.5, -24.52, 0.022], [0.55, TOP + 1.6, -24.5, 0.018]], 8, 8, 2), textured(T.bark, 2, { color: '#a68060' })));
  const sack = textured(T.sand, 2, { color: '#d8c4a0' }); ball(0.19, sack, -0.9, TOP + 0.14, -24.3, G, [1.25, 0.8, 1]); ball(0.06, sack, -0.9, TOP + 0.31, -24.3, G, [1, 1.3, 1]); const roll = cyl(0.09, 0.09, 0.5, std('#5e7ba6', { roughness: 0.95 }), -0.55, TOP + 0.09, -24.35, G); roll.rotation.z = PI / 2;

  // ---------------------------------------------------------------- the five gifts
  const gift = (build) => { const g = new THREE.Group(); build(g); G.add(g); g.visible = false; return g; };
  const bloomGeo = flowerGeo('butter', 0.24, 16);
  const flower = () => gift((g) => { const f = new THREE.Mesh(bloomGeo, flowerMat); f.scale.setScalar(1.5); f.castShadow = true; g.add(f); });
  const featherTex = canvasTex(256, 96, (c) => { c.translate(0, 48); for (let i = 0; i < 90; i++) { const x = 14 + i * 2.5; const L = 40 * sin(PI * clamp((x - 8) / 250)) ; for (const s of [-1, 1]) { c.strokeStyle = `hsl(215,${14 + (i % 5) * 3}%,${84 + (i % 7) * 2}%)`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 16, s * L * 0.55, x + 27, s * L); c.stroke(); } } c.strokeStyle = '#b9ae98'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(244, 0); c.stroke(); });
  S.gifts = {
    pebble: gift((g) => { const m = mesh(rockGeo(0.052, 71, 4, 0.12), textured(T.rock, 4, { color: '#f2f0ea', roughness: 0.35 }), 0, 0.035, 0, g); m.scale.set(1.25, 0.7, 1); }),
    pinecone: gift((g) => { const scale = new THREE.ConeGeometry(0.016, 0.034, 5); scale.translate(0, 0.017, 0); const im = new THREE.InstancedMesh(scale, cone, 56); const d = new THREE.Object3D(); for (let i = 0; i < 56; i++) { const u = i / 55; const a = i * 2.39996; const r = 0.036 * sin(PI * (0.12 + u * 0.82)); d.position.set(cos(a) * r, 0.012 + u * 0.11, sin(a) * r); d.rotation.set(0, -a, -1.0 + u * 0.7); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.castShadow = true; g.add(im); }),
    feather: gift((g) => { const p = new THREE.PlaneGeometry(0.24, 0.085, 12, 1); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getX(i) ** 2 * 1.4); const m = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ map: featherTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.6, emissive: '#ffffff', emissiveMap: featherTex, emissiveIntensity: 0.12 })); m.rotation.set(-PI / 2, 0, 0.2); m.position.y = 0.02; m.castShadow = true; g.add(m); }),
    flowerA: flower(), flowerB: flower(),
  };

  // ---------------------------------------------------------------- birds: robins with real colouring
  const feathers = canvasTex(128, 128, (c) => { const r = rnd(33); c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 1400; i++) { c.strokeStyle = `rgba(60,45,35,${0.06 + r() * 0.14})`; c.lineWidth = 1; const x = r() * 128, y = r() * 128; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y + 5 + r() * 4); c.stroke(); } });
  const painted = (geo, fn) => { const p = geo.attributes.position; const out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const c = fn(p.getX(i), p.getY(i), p.getZ(i)); out.set([c.r, c.g, c.b], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(out, 3)); return geo; };
  const bm = new THREE.MeshStandardMaterial({ vertexColors: true, map: feathers, roughness: 0.82 });
  const brown = col('#6e5138'), dark = col('#453224'), orange = col('#d9531e'), pale = col('#e9e2d6'), grey = col('#8a8d90'); const tc = col('#000');
  const mixc = (a, b, k) => tc.copy(a).lerp(b, clamp(k));
  const beakM = std('#5a4326', { roughness: 0.4 }), eyeM = std('#0b0908', { roughness: 0.05 }), glint = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const bird = (k) => {
    const g = new THREE.Group();
    const body = new THREE.SphereGeometry(0.08, 36, 26); { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const back = max(0, -z / 0.08); x *= 0.92 - back * 0.4; y = y * (0.98 - back * 0.45) + back * 0.012; z *= 1.34; p.setXYZ(i, x, y, z); } body.computeVertexNormals(); }
    painted(body, (x, y, z) => { if (z > 0.005 && y < 0.035 - z * 0.05) { const e = hypot(z - 0.07, y + 0.0) ; return mixc(orange, grey, (e - 0.065) * 40); } if (y < -0.015) return mixc(pale, brown, (y + 0.05) * 14); return mixc(brown, dark, -z * 8 - 0.2); });
    mesh(body, bm, 0, 0.085, 0, g);
    const head = painted(new THREE.SphereGeometry(0.052, 30, 22), (x, y, z) => (z > 0.012 && y < 0.018 ? mixc(orange, brown, (y - 0.004) * 60 + abs(x) * 12 - 0.3) : mixc(brown, dark, -z * 6)));
    mesh(head, bm, 0, 0.155, 0.072, g);
    for (const [s, len, r] of [[1, 0.036, 0.0105], [-1, 0.028, 0.008]]) { const b = mesh(new THREE.ConeGeometry(r, len, 10), beakM, 0, 0.152 - (s < 0 ? 0.008 : 0), 0.128 - (s < 0 ? 0.006 : 0), g); b.rotation.x = PI / 2; b.scale.z = 0.6; }
    for (const s of [-1, 1]) { ball(0.0095, eyeM, s * 0.037, 0.167, 0.104, g); ball(0.0024, glint, s * 0.043, 0.171, 0.111, g); }
    const feather = (len, wid, c1, c2) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(wid, -len * 0.35, wid * 0.25, -len); sh.quadraticCurveTo(-wid * 0.7, -len * 0.6, 0, 0); const gg = new THREE.ShapeGeometry(sh, 8); gg.rotateX(PI / 2); return painted(gg, (x, y, z) => mixc(c1, c2, -z / len)); };
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
    for (let i = -2; i <= 2; i++) { const t = mesh(feather(0.09, 0.02, brown, dark), fm, i * 0.008, 0.095 + abs(i) * -0.002, -0.085, g); t.rotation.set(0.28, -i * 0.11, 0); }
    const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.062, 0.11, 0.025); const inner = new THREE.Group(); inner.rotation.y = s * 0.12; w.add(inner); for (let i = 0; i < 4; i++) { const f = mesh(feather(0.13 - i * 0.017, s * (0.034 - i * 0.004), brown, dark), fm, s * (0.006 + i * 0.006), -i * 0.009, -0.005 - i * 0.004, inner); f.rotation.z = -s * 0.5; } g.add(w); return w; });
    for (const s of [-1, 1]) { cyl(0.0035, 0.0035, 0.05, beakM, s * 0.027, 0.024, 0.008, g, 6); for (const a of [-0.5, 0, 0.5, PI]) { const toe = cyl(0.0022, 0.0012, 0.028, beakM, s * 0.027 + sin(a) * 0.013, 0.003, 0.008 + cos(a) * 0.013, g, 5); toe.rotation.set(PI / 2, 0, -a); } }
    g.userData = { wings }; g.scale.setScalar(0.72 * k); G.add(g); return g;
  };
  S.robins = [bird(1), bird(0.92), bird(0.96)]; S.plainBirds = [0, 1, 2, 3, 4].map(() => bird(1.1));

  // ---------------------------------------------------------------- sparkle bursts on the lyric words
  const bursts = POPS.map(([at, x, z], n) => { const list = []; const r = rnd(200 + n); for (let i = 0; i < 14; i++) { const s = sprite(G, 0.06); list.push({ s, a: r() * PI * 2, d: 0.3 + r() * 1.6, v: 0.5 + r() }); } return { at, x, z, y: n === 11 ? 5.6 : groundY(x, z) + 0.3, list, wide: n === 11 ? 3 : n === 0 ? 2 : 1 }; });

  // ---------------------------------------------------------------- per frame
  S.update = (t) => {
    uTime.value = t;
    paint(t);
    for (const g of Object.values(gmat)) g.mat.userData.uFrost.value = clamp(1 - wake(g.zone, t, g.spread) * 1.1);
    reedMat.userData.uFrost.value = 1 - clamp(wake('river', t));
    for (const g of groups) { const w = wake(g.zone, t, g.spread); g.set(clamp(w - g.level)); }
    const vg = up(t, 70, 6), vg2 = up(t, 78, 8); for (const v of S.verge) v.set(vg); for (const v of S.verge2) v.set(vg2);
    const knoll = wake('knoll', t);
    const cold = 1 - up(t, 24.84, 6); for (const m of leafMats) m.userData.uFrost.value = cold * 0.95; rleaf.userData.uFrost.value = cold;
    frostTwigs(1 - clamp(knoll)); buds(clamp(knoll) * (1 - clamp(knoll - 1.6))); leaves(clamp(knoll - 1)); blossom(clamp((t - 160.58) / 1.4));
    const thaw = up(t, 34.26, 1.2); ice.opacity = 0.92 * (1 - thaw); ice.visible = thaw < 0.99;
    water.color.copy(col('#6f98a6')).lerp(col('#2f7a86'), thaw);
    ripple.offset.set(t * 0.012, t * 0.035);
    for (const q2 of glints) { const burst = up(t, 120.5, 0.3) * (1 - up(t, 122.5, 1.5)); q2.s.material.opacity = thaw * max(0, sin(t * 2.4 + q2.ph * 3)) ** 5 * (0.55 + burst * 0.4); }
    const hf = 1 - up(t, 35.82, 0.8); hillLeaf.userData.uFrost.value = hf * 1.25;
    mosses.forEach((m) => { const k = up(t, 35.36, 0.7); m.visible = k > 0.01; m.scale.set(k, 0.26 * k, k); });
    const open = up(t, 56.88, 1.32); halves.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = s * 0.72 * open; h.scale.set(1 - 0.35 * open, 1 + 0.55 * open, 1); });
    for (const r of roses) { const k = up(t, r.userData.at, 0.45); r.visible = k > 0.01; r.scale.setScalar(r.userData.s * k); }
    const bowK = up(t, 175.14, 2.4); bowMats.forEach((m) => { m.opacity = 0.17 * bowK; }); bow.visible = bowK > 0.01;
    tub.rotation.x = sin((t - 236.5) * 2.2) * 0.07 * smooth((t - 236.5) / 1) * (1 - smooth((t - 243) / 1.2));
    baby.scale.setScalar(1 + 0.008 * sin(t * 1.8));
    shower(t);
    for (const b of bursts) { const u = (t - b.at) / 1.1; const on = u > 0 && u < 1; for (const p of b.list) { p.s.visible = on; if (!on) continue; p.s.position.set(b.x + cos(p.a) * p.d * b.wide * (0.4 + u), b.y + u * p.v * 1.1, b.z + sin(p.a) * p.d * b.wide * (0.4 + u) * 0.7); p.s.material.opacity = sin(PI * u) * 0.85; p.s.scale.setScalar(0.05 + 0.05 * sin(PI * u)); } }
    birds(t);
  };

  // robins fly only on their beats and always land on a perch; the plain birds rise and leave
  const flap = (b, f) => { b.userData.wings[0].rotation.z = f; b.userData.wings[1].rotation.z = -f; };
  const fold = (b) => { flap(b, 0); };
  const fly = (b, a, c, u, t, lift) => { const e = smooth(u); b.position.copy(a).lerp(c, e); b.position.y += sin(PI * u) * lift; b.rotation.y = atan2(c.x - a.x, c.z - a.z); flap(b, sin(t * 38) * 0.9); };
  const sit = (b, p, t, k) => { b.position.copy(p); b.rotation.y = sin(floor(t / 2.3 + k) * 2.7) * 0.8; fold(b); };
  const HOOD = V(-0.37, TOP + 0.5, -20.18);
  function birds(t) {
    S.robins.forEach((b, i) => {
      const at = 24.9 + i * 0.35; const from = V(-9 + i * 1.4, 6.5 + i * 0.4, -12 - i);
      b.visible = t >= at;
      if (!b.visible) return;
      if (t < at + 2.2) return fly(b, from, S.perch[i], (t - at) / 2.2, t, 0.9);
      const loop = (t - 188 - i * 0.5) / 5;
      if (loop > 0 && loop < 1) { const a = loop * PI * 2; const c = V(sin(a) * 4.5, 0, cos(a) * 3.6 - 3.6); b.position.copy(S.perch[i]).add(c).add(V(0, -sin(PI * loop) * 0.8, 0)); b.rotation.y = a + PI / 2; flap(b, sin(t * 38) * 0.9); return; }
      if (i === 0 && t >= 238 && t < 241) return fly(b, S.perch[0], HOOD, (t - 238) / 3, t, 0.8);
      if (i === 0 && t >= 241 && t < 249) return sit(b, HOOD, t, i);
      if (i === 0 && t >= 249 && t < 251.5) return fly(b, HOOD, S.perch[0], (t - 249) / 2.5, t, 0.8);
      if (t >= 268) { const a = (t - 268) * 0.55 + i * 2.1; const k = smooth((t - 268) / 3); b.position.copy(S.perch[i]).lerp(V(cos(a) * 7, 9 + i * 0.5 + sin(a * 2) * 0.4, -20 + sin(a) * 5), k); b.rotation.y = -a; flap(b, sin(t * 34 + i) * 0.9 * k); return; }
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
