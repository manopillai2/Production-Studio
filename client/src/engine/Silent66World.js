// Episode 66 "Silent Night": the dressed world around the marks (RCA-PREVIEW-V1.md, pass W): Bethlehem on its terraced hill, a hamlet, dry-stone walls, paving,
// the grotto's plants and furnishings, the camp's sheepfold and gear, cypress silhouettes, hazy far ridges. Copy patterns of Holy65Set.js (never edited).
// Code-built only; everything that changes is a pure function of song time.
import { THREE, TEX, V, col, clamp, smooth, rnd, M, tm, VCM, VCM2, mesh, vmesh, vball, vcyl, vrod, group, bx, vbx, bake, paint, lump, tubeGeo, strands, STRAW_M, glowSprite } from './Silent66Tex.js';

const { PI, sin, cos, min, max, abs, hypot, floor } = Math;
const lerp = (a, b, k) => a + (b - a) * k;

/** a low dry-stone wall along [[x, z], ...]: two courses of rounded stones and a capstone run, one instanced mesh per wall */
function dryWall(G, ground, pts, h, seed, thick = 0.4) {
  const R = rnd(seed); const list = []; const courses = max(1, Math.round(h / 0.2));
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx2, bz] = pts[i]; const L = hypot(bx2 - ax, bz - az); const ry = Math.atan2(-(bz - az), bx2 - ax);
    for (let c = 0; c < courses; c++) for (let s = (c % 2) * 0.16; s < L; s += 0.34) { const u = s / L; const x = lerp(ax, bx2, u), z = lerp(az, bz, u); list.push([x + (R() - 0.5) * 0.05, ground(x, z) + h * (c + 0.45) / courses, z + (R() - 0.5) * 0.05, 0.36 + R() * 0.1, h / courses * 1.25, thick * (0.85 + R() * 0.3), ry + (R() - 0.5) * 0.15, floor(R() * 4)]); } }
  const g = lump(0.5, 1, [1, 1, 1], seed, (c, nx, ny) => c.setScalar(0.86 + 0.14 * clamp(0.5 + 0.5 * ny)), 0.14);
  const im = new THREE.InstancedMesh(g, VCM, list.length); const q = new THREE.Object3D(); const tints = ['#CFC8BA', '#BDB5A6', '#D8D2C4', '#C6C0B4'];
  list.forEach(([x, y, z, sx, sy, sz, ry, k], i) => { q.position.set(x, y, z); q.rotation.set(0, ry, 0); q.scale.set(sx, sy, sz); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col(tints[k])); });
  im.castShadow = true; im.receiveShadow = true; im.name = 'silent66_drywall'; G.add(im); return im;
}

/** a tall dark-green cypress: overlapping rough spindles on a short trunk */
function cypress(ST, ground, x, z, H, seed) {
  const y = ground(x, z); vcyl(0.09, 0.13, H * 0.2, '#7A7066', x, y + H * 0.1, z, ST, 7);
  const R = rnd(seed);
  for (let i = 0; i < 9; i++) { const u = i / 8; const r = H * 0.115 * (sin(PI * (0.14 + 0.8 * u)) + 0.1); const g = lump(r, 2, [1, 1.7, 1], seed + i, (c, nx, ny) => c.set('#3F6A52').lerp(col('#7FA878'), clamp(0.35 + 0.6 * ny)), 0.22); g.translate(x + (R() - 0.5) * 0.08, y + H * (0.18 + 0.74 * u), z + (R() - 0.5) * 0.08); mesh(g, VCM, 0, 0, 0, ST); }
}

/** flat-roofed village houses with doors and windows; returns the window matrices and the chimney tops */
function houses(G, ground, { cx, cz, rx, rz, n, yaw, seed, minY = -9 }) {
  const R = rnd(seed); const plaster = tm(TEX.plasterTex(), { vertexColors: true }); plaster.emissive = col('#ffffff'); plaster.emissiveMap = plaster.map; plaster.emissiveIntensity = 0.09;
  const ST = new THREE.Group(); const spots = []; const wins = []; const roofs = [];
  for (let tries = 0; spots.length < n && tries < 2000; tries++) { const x = cx + (R() * 2 - 1) * rx, z = cz + (R() * 2 - 1) * rz; if (ground(x, z) < minY || spots.some((s) => hypot(x - s[0], z - s[1]) < 3.4)) continue; spots.push([x, z]); }
  const tints = ['#EFE2CE', '#E8D6CC', '#F2E8D4', '#DCE4E0', '#E6DCE8', '#EADFC4'], doors = ['#3E8E9A', '#4A66B0', '#B85A66', '#5E9A62', '#C49A48'];
  spots.forEach(([x, z], i) => { const w = 2.4 + R() * 1.4, d = 2.4 + R() * 0.8, h = 2.0 + R() * 1.1; const y = ground(x, z); const g = group(ST, x, y, z, yaw + (R() - 0.5) * 0.5);
    bx(w, h + 1.6, d, plaster, 0, (h - 1.6) / 2, 0, g, { texel: 1.6, c: tints[i % 6], off: [i * 0.37, 0] }); bx(w + 0.2, 0.12, d + 0.2, plaster, 0, h + 0.06, 0, g, { c: '#D8CCBA' });
    for (const [px, pz, ww, dd] of [[0, d / 2 + 0.05, w + 0.2, 0.12], [0, -d / 2 - 0.05, w + 0.2, 0.12], [w / 2 + 0.05, 0, 0.12, d], [-w / 2 - 0.05, 0, 0.12, d]]) bx(ww, 0.24, dd, plaster, px, h + 0.22, pz, g, { c: tints[i % 6], texel: 1.6 });
    if (i % 4 === 0) bx(w * 0.5, 1.2, d * 0.6, plaster, -w * 0.2, h + 0.6, -d * 0.15, g, { c: tints[(i + 2) % 6], texel: 1.6 });
    vbx(0.55, 1.1, 0.08, doors[i % 5], -w * 0.2, 0.55, d / 2 + 0.02, g); g.updateMatrixWorld(true);
    for (const [lx, ly] of i % 2 ? [[w * 0.24, h * 0.56], [-w * 0.2, h * 0.76]] : [[w * 0.24, h * 0.56], [w * 0.24, h * 0.86]]) { vbx(0.56, 0.64, 0.06, '#8C7C68', lx, ly, d / 2 + 0.01, g); wins.push(new THREE.Matrix4().multiplyMatrices(g.matrixWorld, new THREE.Matrix4().makeTranslation(lx, ly, d / 2 + 0.07))); }
    roofs.push([x, y + h + 0.45, z]);
  });
  bake(ST, G, { lookX: 0, lookZ: 0, far: 1 });
  return { wins, roofs };
}

export function buildWorld(G, ground, PATH) {
  const R = rnd(6607); const ST = new THREE.Group(); // static kit, merged by material at the end

  // ---------------------------------------------------------------- Bethlehem (ESE, across the valley) and the hamlet (W, over the shelter)
  const town = houses(G, ground, { cx: 42, cz: 22, rx: 11, rz: 11, n: 24, yaw: -2.1, seed: 6611, minY: 1.6 });
  const hamlet = houses(G, ground, { cx: -33, cz: 11, rx: 7, rz: 8, n: 7, yaw: 2.18, seed: 6612 });
  const wins = [...town.wins, ...hamlet.wins];
  const winMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.44, 0.52), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide }), wins.length);
  winMesh.name = 'silent66_townWindows'; winMesh.frustumCulled = false; wins.forEach((m, i) => { winMesh.setMatrixAt(i, m); winMesh.setColorAt(i, col('#FFF1D4')); }); G.add(winMesh);
  // town wall on the near foot, two gate towers with their lamps
  dryWall(G, ground, Array.from({ length: 17 }, (_, i) => { const a = PI * (0.66 + 0.66 * i / 16); return [42 + cos(a) * 13.5, 22 + sin(a) * 13.5]; }), 1.2, 6620, 0.6);
  for (const [x, z] of [[29.6, 19.6], [29.4, 23.6]]) { const y = ground(x, z); vbx(1.4, 3.0, 1.4, '#E4D6BC', x, y + 1.5, z, ST); vbx(1.65, 0.2, 1.65, '#CFC0A6', x, y + 3.05, z, ST); glowSprite(G, x - 0.85, y + 2.2, z, 1.5, '#FFD9A8', 0.75); }
  for (const [x, z, H] of [[36, 17, 6], [39, 29, 5.5], [47, 16, 6.5], [50, 25, 5], [34, 27, 5]]) cypress(ST, ground, x, z, H, 6630 + floor(x));
  // cypress silhouettes around the other places
  for (const [x, z, H, s] of [[-8.5, -3.5, 7, 1], [-9.0, 3.0, 6.5, 2], [-10.5, 7.5, 5.5, 3], [9.6, -9.2, 4.6, 4], [8.5, -33, 7, 5], [6, -30.5, 5.5, 6], [21, -36, 7.5, 7], [27, -33, 6, 8], [-24, 6, 7, 9], [-27, 17, 6, 10], [24, 4, 4.5, 11], [21, 14, 5, 12]]) cypress(ST, ground, x, z, H, 6640 + s * 13);
  // terrace walls down the near valley (never in the east dawn corridor)
  for (const [i, pts] of [[[8.5, 6], [13, 7.5], [19, 7]], [[9, 11], [15, 12.5], [22, 11]], [[11, 16], [18, 18], [25, 16]], [[-9, 9], [-3, 11], [4, 10]], [[2, -30], [9, -32], [16, -33]], [[19, -33], [26, -30], [31, -24]]].entries()) dryWall(G, ground, pts, 0.55, 6650 + i);

  // ---------------------------------------------------------------- smoke over some roofs
  const puffMap = TEX.puffTex(); const smoke = [];
  [town.roofs[0], town.roofs[3], town.roofs[7], town.roofs[11], town.roofs[15], hamlet.roofs[2]].filter(Boolean).forEach((p, c) => {
    for (let k = 0; k < 6; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap, color: '#D8DCEC', transparent: true, opacity: 0.16, depthWrite: false })); sp.userData.noCollide = true; G.add(sp); smoke.push({ sp, p, k, c }); } });

  // ---------------------------------------------------------------- yard paving and wall, path paving and walls
  const stone = (x, z, r, top, c) => { const g = new THREE.CylinderGeometry(r, r * 1.04, 0.04, 7 + floor(R() * 3)); g.scale(1, 1, 0.75 + R() * 0.3); g.rotateY(R() * 6.3); paint(g, c); mesh(g, VCM, x, ground(x, z) + top - 0.02, z, ST).castShadow = false; };
  for (let x = 0.55; x <= 3.9; x += 0.56) for (let z = -2.7; z <= 2.8; z += 0.54) { const px = x + (R() - 0.5) * 0.14, pz = z + (R() - 0.5) * 0.14; if (hypot(px - 3.2, pz - 1.6) < 0.5) continue; stone(px, pz, 0.22 + R() * 0.07, 0.008, ['#CFCBC2', '#C3C2BE', '#D8D3C6'][floor(R() * 3)]); }
  for (let i = 1; i < PATH.length; i++) { const [ax, , az] = PATH[i - 1], [bx2, , bz] = PATH[i]; const L = hypot(bx2 - ax, bz - az); const nx = -(bz - az) / L, nz = (bx2 - ax) / L;
    for (let s = 0.15; s < L; s += 0.42) { const u = s / L; for (const e of [-1, 1]) { const off = e * 0.3 + (R() - 0.5) * 0.08; stone(lerp(ax, bx2, u) + nx * off, lerp(az, bz, u) + nz * off, 0.2 + R() * 0.06, 0.012, ['#D8D2C4', '#CBC5B8', '#E0DACB'][floor(R() * 3)]); } } }
  dryWall(G, ground, [[0.9, 4.3], [4.0, 4.9], [7.0, 4.4], [9.0, 2.6]], 0.55, 6660);
  dryWall(G, ground, [[7.6, -18.9], [5.3, -14.6], [3.4, -10.2]], 0.45, 6661);
  dryWall(G, ground, [[1.7, -5.8], [0.3, -3.6]], 0.45, 6662);
  // woodpile and two water jars beside the mouth
  for (let i = 0; i < 6; i++) { const c = vcyl(0.075, 0.08, 0.7, '#9C8E78', 0.9 + (i % 3) * 0.16 - 0.16 + (i > 2 ? 0.08 : 0), 0.08 + (i > 2 ? 0.13 : 0), 3.55, ST, 8); c.rotation.x = PI / 2; }
  const jar = (x, y, z, s, c = '#B9907A') => { const g = new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.15, 0.13], [0.13, 0.27], [0.06, 0.34], [0.078, 0.39], [0.064, 0.4]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 18); vmesh(g, c, x, y, z, ST, VCM2); };
  jar(0.5, 0, 3.35, 1.2); jar(0.82, 0, 3.95, 0.9, '#A87C6A');

  // ---------------------------------------------------------------- grotto mouth: ferns, trailing caper with white flowers, lavender on the dome
  const fern = (x, y, z, s) => { for (let f = 0; f < 7; f++) { const az = f * PI / 6 + (R() - 0.5) * 0.3; const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(V(x + sin(az) * s * u * 0.7, y + s * (0.9 * u - 0.95 * u * u), z + cos(az) * s * u * 0.7)); } mesh(tubeGeo(pts, (u) => 0.04 * s * sin(PI * (0.08 + 0.9 * u)) + 0.002, (c, u) => c.set('#5E8C4E').lerp(col('#9CC480'), u), 4), VCM, 0, 0, 0, ST); } };
  for (const [x, y, z, s] of [[0.06, 2.5, -2.9, 0.45], [0.06, 1.3, -3.15, 0.36], [0.06, 0.2, 3.2, 0.42], [0.06, 2.6, 2.8, 0.4], [0.06, 0.2, -3.2, 0.4], [0.06, 1.8, 3.25, 0.34]]) fern(x, y, z, s);
  for (let i = 0; i < 46; i++) { const z = -3.1 + i * 0.136 + (R() - 0.5) * 0.08; if (z > -1.0 && z < 0.6) continue; const top = 3.02 + 0.22 * cos(z * 0.45); const len = 0.2 + R() * 0.38; const pts = [V(0.02, top, z), V(0.09, top - len * 0.5, z + (R() - 0.5) * 0.1), V(0.07, top - len, z + (R() - 0.5) * 0.14)]; mesh(tubeGeo(pts, () => 0.007, (c) => c.set('#6E8E58'), 4), VCM, 0, 0, 0, ST);
    for (let k = 0; k < 5; k++) { const p = pts[1].clone().lerp(pts[k % 2 ? 0 : 2], R()); vball(0.035, R() < 0.5 ? '#7FA866' : '#96BA7A', p.x + 0.02, p.y, p.z + (R() - 0.5) * 0.08, ST, [0.8, 0.6, 1.3], 6, 4).castShadow = false; if (k === 0 && R() < 0.7) vball(0.022, '#F8F6EE', p.x + 0.05, p.y + 0.02, p.z, ST, [0.6, 1, 1], 6, 4); } }
  for (const [x, y, z] of [[-2.5, 3.55, -2.2], [-3.6, 3.7, 1.6], [-5.0, 3.6, 0], [-1.6, 3.3, 2.4], [-1.4, 3.3, -2.6]]) for (let i = 0; i < 9; i++) { const px = x + (R() - 0.5) * 0.7, pz = z + (R() - 0.5) * 0.7; vball(0.16 + R() * 0.1, i % 3 ? '#7FA070' : '#93B07E', px, y + R() * 0.14, pz, ST, [1, 0.75, 1]); if (i % 2) vball(0.05, '#B7A2DA', px, y + 0.28, pz, ST, [1, 1.7, 1], 6, 4); }

  // ---------------------------------------------------------------- inside the shelter: woven hangings, niches, shelf, hay rack, loose hay in the rack (the floor hay is Silent66Set's)
  const cloth = (z, base, stripes) => { const map = TEX.weaveTex(96 + floor(z * 7), stripes); const m = new THREE.MeshStandardMaterial({ map, color: base, roughness: 0.95, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.06 });
    const g = new THREE.PlaneGeometry(0.9, 1.1, 18, 6); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.025 * sin(P.getX(i) * 21) * (0.5 - P.getY(i) / 1.1)); g.computeVertexNormals(); const p = mesh(g, m, -4.04, 1.7, z, G); p.rotation.y = PI / 2; p.castShadow = false; p.name = 'silent66_hanging';
    vrod([-4.03, 2.27, z - 0.52], [-4.03, 2.27, z + 0.52], 0.022, '#9C8E78', ST); for (let k = 0; k < 16; k++) vrod([-4.03, 1.15, z - 0.43 + k * 0.057], [-4.02, 1.07, z - 0.43 + k * 0.057], 0.006, '#EFE6D2', ST, 3); };
  cloth(-1.5, '#C8D0FF', [[0.08, 0.14, '#3E52A8'], [0.42, 0.05, '#EFE6D2'], [0.6, 0.2, '#3E52A8']]);
  cloth(0.0, '#F0F4F4', [[0.1, 0.18, '#3E8E9A'], [0.45, 0.1, '#D9A441'], [0.7, 0.18, '#3E8E9A']]);
  cloth(1.5, '#FFE8E8', [[0.06, 0.2, '#B85A66'], [0.46, 0.06, '#D9A441'], [0.66, 0.22, '#B85A66']]);
  for (const [z, y, c] of [[-0.75, 1.45, '#B9907A'], [0.75, 1.5, '#8FAE86']]) { vbx(0.06, 0.46, 0.4, '#5A4C40', -4.13, y + 0.1, z, ST); vbx(0.16, 0.04, 0.44, '#8F7F6C', -4.08, y - 0.14, z, ST); jar(-4.07, y - 0.12, z, 0.7, c); }
  vbx(1.1, 0.04, 0.24, '#9C8E78', -2.8, 1.55, -2.8, ST); for (const [x, s] of [[-3.2, 0.75], [-2.95, 0.55], [-2.72, 0.65]]) jar(x, 1.57, -2.8, s);
  ['#7E8FC4', '#EFE6D2', '#8FAE86'].forEach((c, i) => vbx(0.34, 0.06, 0.2, c, -2.38, 1.6 + i * 0.065, -2.8, ST));
  for (const x of [-1.95, -1.65]) { vrod([x, 1.78, -2.95], [x, 1.75, -2.82], 0.015, '#8A7A66', ST); const t = vmesh(new THREE.TorusGeometry(0.1, 0.018, 6, 20), '#C9B48A', x, 1.64, -2.84, ST); t.rotation.y = 0.1; }
  for (const x of [-3.3, -3.0, -2.6]) { vrod([x, 2.45, -2.75], [x, 2.12, -2.72], 0.004, '#D8CDB4', ST, 3); for (let k = 0; k < 14; k++) vrod([x, 2.14, -2.72], [x + (R() - 0.5) * 0.16, 1.9 + R() * 0.06, -2.72 + (R() - 0.5) * 0.1], 0.005, k % 3 ? '#8FA878' : '#A796CC', ST, 3); }
  for (let i = 0; i < 9; i++) vrod([-3.75 + i * 0.11, 0.75, -2.62], [-3.75 + i * 0.11, 1.15, -2.88], 0.022, '#9C8E78', ST, 6); vrod([-3.8, 1.16, -2.88], [-2.82, 1.16, -2.88], 0.032, '#8A7A66', ST); vrod([-3.8, 0.74, -2.62], [-2.82, 0.74, -2.62], 0.032, '#8A7A66', ST);
  const hay = (n, seed, place) => { const m = new THREE.Mesh(strands(n, seed, place, 0.004), STRAW_M); m.receiveShadow = true; m.name = 'silent66_hay'; G.add(m); };
  const flat = (Rr, x, y, z, len) => [x, y, z, len, PI / 2 + (Rr() - 0.5) * 0.7, Rr() * PI, (Rr() - 0.5) * 0.7];
  hay(260, 6671, (r) => flat(r, -3.3 + (r() - 0.5) * 0.85, 0.82 + r() * 0.2, -2.74, 0.24));
  // ---------------------------------------------------------------- the hill camp: sheepfold, wattle windbreak, hurdle pen, gear, boulders, the lone olive's rocks
  dryWall(G, ground, Array.from({ length: 23 }, (_, i) => { const a = PI / 2 + PI * 0.17 + (PI * 2 - PI * 0.34) * i / 22; return [16.2 + cos(a) * 2.8, -29 + sin(a) * 2.8]; }), 0.7, 6680);
  const wattle = (pts, h) => { for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx2, bz] = pts[i]; const L = hypot(bx2 - ax, bz - az); const nx = -(bz - az) / L, nz = (bx2 - ax) / L; const n = Math.ceil(L / 0.18);
    for (let k = 0; k <= n; k++) { const u = k / n; const x = lerp(ax, bx2, u), z = lerp(az, bz, u); vrod([x, ground(x, z), z], [x, ground(x, z) + h, z], 0.018, '#9A8468', ST, 5); }
    for (let row = 0; row < 6; row++) { const P = []; for (let k = 0; k <= n * 2; k++) { const u = k / (n * 2); const x = lerp(ax, bx2, u), z = lerp(az, bz, u); const s = 0.028 * sin(u * n * PI + row * PI); P.push(V(x + nx * s, ground(x, z) + h * (0.14 + 0.15 * row), z + nz * s)); } mesh(tubeGeo(P, () => 0.016, (c) => c.set(row % 2 ? '#B09A78' : '#A08A6C'), 4), VCM, 0, 0, 0, ST); } } };
  wattle([[10.4, -24.4], [11.6, -25.0], [12.8, -25.0]], 0.95);
  for (const [za, zb] of [[-24.6, -22.2], [-21.4, -19.2]]) for (const y of [0.3, 0.55, 0.78]) { vrod([18.4, ground(18.4, za) + y, za], [18.4, ground(18.4, zb) + y, zb], 0.03, '#A08A6C', ST); for (let z = za; z <= zb + 0.01; z += 0.8) vrod([18.4, ground(18.4, z), z], [18.4, ground(18.4, z) + 0.82, z], 0.036, '#9A8468', ST); }
  for (const [x, z, c] of [[11.3, -24.1, '#7E8FC4'], [11.55, -23.75, '#B85A66']]) { const y = ground(x, z); const roll = vcyl(0.11, 0.11, 0.55, c, x, y + 0.11, z, ST, 14); roll.rotation.z = PI / 2; roll.rotation.y = 0.4; }
  jar(14.6, ground(14.6, -22.5), -22.5, 0.6);
  [[1.4, 22.6, -28.6], [0.9, 21.8, -27.6], [1.1, 22.9, -15.0], [0.7, 21.6, -14.2], [0.6, 20.2, -26.8], [0.8, 8.6, -24.8], [0.6, 9.2, -18.0]].forEach(([s, x, z], i) => { const g = lump(0.5, 2, [s, s * 0.7, s * 0.9], 6690 + i, (c, nx, ny) => c.set('#BDB5A6').lerp(col('#E0DACB'), clamp(0.5 + 0.5 * ny)), 0.16); g.translate(x, ground(x, z) + s * 0.22, z); mesh(g, VCM, 0, 0, 0, ST); });

  bake(ST, G, { lookX: 5, lookZ: -10, far: 40 });

  // ---------------------------------------------------------------- hazy far ridges (low to the east, the dawn horizon)
  const ridges = [];
  for (let L = 0; L < 3; L++) { const Rr = 235 + L * 32, base = [20, 30, 40][L]; const N = 200, pos = [], cc = [], idx = []; const c0 = col(['#5F8486', '#6F80B0', '#8290C8'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; let h = base + 0.45 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); h *= 1 - 0.6 * max(0, cos(a)) ** 4; const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -16, z, x, h, z); cc.push(c0.r * 0.9, c0.g * 0.9, c0.b * 0.9, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = 'silent66_ridge' + L; G.add(m); ridges.push(m); }

  // ---------------------------------------------------------------- song time: windows, smoke, ridge haze
  const on = col('#FFF1D4'), off = col('#3C4468'), tc = col('#000000'); const late = [20.5, 33.0, 44.0, 70.1, 96.3, 101.0];
  return {
    windows: winMesh,
    update(t) {
      wins.forEach((_, i) => { let k = 1; if (i % 9 === 4) k = smooth((t - late[floor(i / 9) % 6]) / 0.6); if (i % 17 === 2) k *= 0.85 + 0.15 * sin(t * 2.3 + i); const dawn = smooth((t - 131.14 - (i % 11) * 0.8) / 1.5); winMesh.setColorAt(i, tc.copy(off).lerp(on, k * (1 - 0.65 * dawn))); });
      winMesh.instanceColor.needsUpdate = true;
      for (const s of smoke) { const u = ((t * 0.22 / 1.6 + s.k / 6 + s.c * 0.13) % 1 + 1) % 1; s.sp.position.set(s.p[0] + u * 0.45, s.p[1] + u * 1.6, s.p[2]); s.sp.scale.setScalar(0.35 + 0.8 * u); s.sp.material.opacity = 0.2 * sin(PI * u); }
      const d = smooth((t - 124.18) / 10); ridges.forEach((m) => m.material.color.setScalar(0.72 + 0.4 * d));
    },
  };
}
