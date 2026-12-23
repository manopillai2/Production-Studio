// Episode 70 "Auld Lang Syne": the world (PLAN.md section 3): cottage front, hedge and picket gate with a bell, stone terrace with a round table under a lantern string, garden path with lamps, the daisy hill, the paddling stream,
// far fields, houses and trees. Own geometry only (0 credits). Plants and sky are this film's forks of the ep 63 / 69 modules; Sheep63Tex helpers imported read-only. Opt-in (setting.auld70). Everything moves as a pure function of song time.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rnd, tm, VCM, paint, glowSprite } from './Sheep63Tex.js';
import { kit, canvasTex } from './Fable69Kit.js';
import { createFlora, buildGrass, buildTrees, buildHedge, buildFarTrees } from './Auld70Flora.js';
import { buildSky, groundTintAt, GROUND_NIGHT, FLOWER_NIGHT, windAt } from './Auld70Sky.js';
import { TABLE, GATE, STREAM, PATHS, PATHW, FENCE, TERRACE, COTTAGE, LAMPS, POLES, STRING_ON, LENS, HILL, SHELF, DAISY, M, streamD, polyDist, ground70 } from './Auld70Layout.js';
import { buildProps } from './Auld70Props.js';
import { buildVillage70 } from './Auld70Village.js';

const { PI, sin, cos, min, max, abs, hypot, floor } = Math;
const mergeG = (list) => mergeGeometries(list.map((g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.index ? g.toNonIndexed() : g; }));
export const nightK = (t) => smooth((t - 121) / 13);

export function buildAuld70() {
  const G = new THREE.Group(); G.name = 'auld70'; const R = rnd(70); const S = { group: G, ground: ground70 }; const K = kit(G);
  const OBST = []; const ob = (name, x, z, r) => OBST.push([x, z, r]);
  const free = (x, z, m = 0.3) => {
    if (streamD(x, z) < STREAM.half + m * 0.5 + 0.04) return false; if (hypot(x - TERRACE.x, z - TERRACE.z) < TERRACE.r + m) return false;
    for (let i = 0; i < PATHS.length; i++) if (polyDist(x, z, PATHS[i]) < PATHW[i] + 0.04 + m * 0.6) return false;
    if (x > COTTAGE.x0 - m && x < COTTAGE.x1 + m && z > COTTAGE.z0 - m && z < COTTAGE.z1 + m) return false;
    for (const [a, b] of LENS) if (hypot(x - a, z - b) < 0.75) return false;
    for (const [a, b, r] of OBST) if (hypot(x - a, z - b) < r + m) return false; return true;
  };
  for (const k of Object.values(DAISY)) ob('daisy', k[0], k[1], 0.09); for (const k of ['pickI', 'pickR']) ob(k, ...M[k], 0.16);
  const cap = (x, z) => (z > -4.4 && z < 3 && x > -4 && x < 13 ? 0.17 : 0.45);
  const ctx = { ground: ground70, ob, free, laneDist: () => 9, R, cap };
  const skyObj = buildSky(G, R, { avoid: [[0.6, -3, 0.9], [2, -3, 0.9]] }); S.sky = skyObj;

  // ---------------------------------------------------------------- terrain
  const axis = (a, b, st) => { const o = []; for (let v = a; v <= b + 1e-6; v += st) o.push(v); return o; };
  const uniq = (...q) => [...new Set(q.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = uniq(axis(-190, -60, 6), axis(-60, -14, 2), axis(-14, 4, 0.25), axis(4, 17, 0.14), axis(17, 40, 0.8), axis(40, 60, 2), axis(60, 190, 6));
  const ZS = uniq(axis(-190, -60, 6), axis(-60, -14, 2), axis(-14, -8, 0.4), axis(-8, 4, 0.14), axis(4, 12, 0.3), axis(12, 40, 1), axis(40, 60, 2), axis(60, 190, 6));
  const LAWN = ['#7CC46A', '#86CC72', '#72BC62'].map(col), PATHC = col('#E0CBA0'), PEB = ['#BDB8A8', '#D2CBB8', '#A8ABA6'].map(col), SOIL = col('#8A6A48'), MOSS = col('#93906A'), HAZE = col('#C4D8EA');
  const FIELDS = ['#8FCB6A', '#A7D468', '#7FBF68', '#B9D870', '#6FB264', '#BFD79A', '#9AC878', '#B4D4A4', '#86C47E'].map(col);
  const h2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); }; const tc = col('#000');
  const tint = (x, z, t) => {
    const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(LAWN[0]).lerp(LAWN[1], n * 0.7).lerp(LAWN[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.45);
    const r = hypot(x - 4, z + 4); if (r > 17) { const u = x / 22 + 0.4 * sin(z / 37), v = z / 22 + 0.4 * sin(x / 41); t.lerp(FIELDS[floor(h2(floor(u), floor(v)) * FIELDS.length)], smooth((r - 17) / 24)); }
    for (let i = 0; i < PATHS.length; i++) { const w = PATHW[i], d = polyDist(x, z, PATHS[i]) + 0.05 * sin(x * 5 + z * 4); if (d < w + 0.2) t.lerp(PATHC, 0.92 * (1 - smooth((d - w + 0.06) / 0.2))); }
    { const d = hypot(x - TERRACE.x, z - TERRACE.z); if (d < TERRACE.r + 0.15) t.lerp(MOSS, 0.9 * (1 - smooth((d - TERRACE.r + 0.05) / 0.2))); }
    const s = streamD(x, z); if (s < STREAM.half + 0.12) { const k = 1 - smooth((s - STREAM.half + 0.16) / 0.26); t.lerp(PEB[floor(h2(floor(x * 6), floor(z * 6)) * 3)], k * 0.95); }
    for (const k of Object.values(DAISY)) { const d = hypot(x - k[0], z - k[1]); if (d < 0.13) t.lerp(SOIL, 0.8 * (1 - smooth((d - 0.05) / 0.08))); }
    const f = smooth((r - 60) / 150); if (f > 0) t.lerp(HAZE, f * 0.55); return t; };
  { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; pos.set([x, ground70(x, z), z], k * 3); uv.set([x / 3, z / 3], k * 2); tint(x, z, tc); cl.set([tc.r, tc.g, tc.b], k * 3); }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, c = a + nx; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tm(TEX.groundTex(), { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'auld70_terrain'; G.add(m); S.terrain = m; }
  const ridges = []; for (let L = 0; L < 3; L++) { const Rr = 232 + L * 30, base = [38, 48, 60][L]; const N = 200, pos = [], cr = [], idx = []; const c0 = col(['#A6C8B0', '#A9C0D8', '#B4C8E4'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; const h = base + 0.4 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); const x = cos(a) * Rr, z = sin(a) * Rr; pos.push(x, -4, z, x, h, z); cr.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `auld70_ridge${L}`; G.add(m); ridges.push(m); }

  // ---------------------------------------------------------------- the stream: a water ribbon 7 cm over the pebble bed, pebbles, stepping stones
  { const cv = new THREE.CatmullRomCurve3(STREAM.line.map(([x, z]) => V(x, 0, z))); const N = 260, pos = [], uv = [], idx = []; const w = STREAM.half - 0.1;
    for (let i = 0; i <= N; i++) { const p = cv.getPointAt(i / N), d = cv.getTangentAt(i / N); const n = V(-d.z, 0, d.x).normalize(); for (const s of [-1, 1]) { pos.push(p.x + n.x * w * s, -STREAM.water, p.z + n.z * w * s); uv.push(s * 0.5 + 0.5, i * 0.35); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const tx = TEX.rippleTex(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; const mt = new THREE.MeshStandardMaterial({ color: '#7FC4E6', map: tx, transparent: true, opacity: 0.62, roughness: 0.12, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
    const m = new THREE.Mesh(g, mt); m.name = 'auld70_water'; m.receiveShadow = true; m.renderOrder = 2; G.add(m); S.water = { m, tx };
    const pg = new THREE.SphereGeometry(1, 8, 6); const im = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8 }), 420); const q = new THREE.Object3D(); const pc = ['#C9C2B2', '#A9ACA8', '#E2DBCB', '#8F9698', '#D3B79A'].map(col); let k = 0;
    for (let tr = 0; tr < 6000 && k < 420; tr++) { const x = 7 + R() * 9.5, z = -1.9 + R() * 4.6; const s = streamD(x, z); if (s > STREAM.half + 0.1 || (s < 0.9 && R() < 0.35)) continue; const r = 0.018 + 0.035 * R() * (s > 0.85 ? 1.5 : 0.8); q.position.set(x, ground70(x, z) + r * 0.15, z); q.rotation.set(0, R() * 6, 0); q.scale.set(r * 1.3, r * 0.55, r); q.updateMatrix(); im.setMatrixAt(k, q.matrix); im.setColorAt(k, pc[floor(R() * 5)]); k++; }
    im.count = k; im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.name = 'auld70_pebbles'; G.add(im);
    for (const [x, z] of [[12.6, -0.95], [13.05, -0.35], [13.4, 0.3]]) K.cyl(0.24, 0.27, 0.17, '#A9ACA6', x, -0.07, z, G, { mat: { roughness: 0.95 } }, 11); }

  // ---------------------------------------------------------------- terrace of round flagstones, the table
  // natural paving (user, 22 Dec 2026): irregular flat garden stones (cells of a jittered field), worn round edges, narrow earth joints with a little moss and grass. Tops stay at about 0.012 as before, so every foot stands the same.
  const JOINT = [];
  { const RS = rnd(1970), parts = [], seeds = []; const st = 0.35; for (let i = -7; i <= 7; i++) for (let j = -8; j <= 8; j++) seeds.push([(i + (j & 1) * 0.5) * st + (RS() - 0.5) * 0.2, j * st * 0.87 + (RS() - 0.5) * 0.2]);
    const tones = ['#CFC8B8', '#BDB9AE', '#D9CFB9', '#AFAFA8', '#C6B79F', '#C9C6BE', '#B7AD9B'].map(col); const cA = col('#fff'), cB = col('#6F6A5E');
    for (const [sx, sz] of seeds) { if (hypot(sx, sz) > TERRACE.r - 0.10) continue;
      let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sx + a * 0.5, sz + b * 0.5]);
      for (const [ox, oz] of seeds) { const nx = ox - sx, nz = oz - sz, L = hypot(nx, nz); if (L < 1e-6 || L > 1.1) continue; const lim = L / 2 - 0.013; const d = ([x, z]) => ((x - sx) * nx + (z - sz) * nz) / L - lim; const out = []; poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], a = d(p), b = d(q); if (a <= 0) out.push(p); if ((a < 0) !== (b < 0)) { const u = a / (a - b); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } }); poly = out; if (poly.length < 3) break; }
      if (poly.length < 3) continue; for (const p of poly) if (RS() < 0.5) JOINT.push([TERRACE.x + p[0] + (p[0] - sx) * 0.05, TERRACE.z + p[1] + (p[1] - sz) * 0.05, 0.16 + 0.2 * RS()]);
      for (let k = 0; k < 3; k++) { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; o.push([p[0] * 0.78 + q[0] * 0.22, p[1] * 0.78 + q[1] * 0.22], [p[0] * 0.22 + q[0] * 0.78, p[1] * 0.22 + q[1] * 0.78]); }); poly = o; }
      const n = poly.length; let cx = 0, cz = 0; for (const [x, z] of poly) { cx += x / n; cz += z / n; } const h = 0.0105 + 0.002 * RS(); const tone = tones[floor(RS() * tones.length)].clone().multiplyScalar(0.94 + 0.12 * RS());
      const rings = [[1.0, -0.012, 0.5], [0.985, h - 0.007, 0.35], [0.95, h - 0.002, 0.08], [0.86, h, 0], [0.5, h, 0]]; const pos = [], cl = [], uv = [], idx = []; const vert = (x, z, y, dk) => { const wx = TERRACE.x + x, wz = TERRACE.z + z; const m = 0.5 + 0.5 * sin(wx * 23 + sin(wz * 17) * 2) * sin(wz * 19 - wx * 7); pos.push(wx, y, wz); uv.push(wx * 0.9, wz * 0.9); cA.copy(tone).multiplyScalar(0.93 + 0.12 * m).lerp(cB, dk); cl.push(cA.r, cA.g, cA.b); };
      for (const [k, y, dk] of rings) for (const [x, z] of poly) vert(cx + (x - cx) * k, cz + (z - cz) * k, y, dk); vert(cx, cz, h, 0);
      for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } for (let i = 0; i < n; i++) idx.push((rings.length - 1) * n + i, rings.length * n, (rings.length - 1) * n + (i + 1) % n);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(rings.length * n) < 0) { for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } g.setIndex(idx); g.computeVertexNormals(); } parts.push(g.toNonIndexed()); }
    for (let i = 0; i < 150; i++) { const a = RS() * PI * 2, r = TERRACE.r - 0.02 + 0.1 * RS(); JOINT.push([TERRACE.x + cos(a) * r, TERRACE.z + sin(a) * r, 0.3 + 0.3 * RS()]); }
    const stone = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = RS() * w, y = RS() * h, r = 20 + 60 * RS(); const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, RS() < 0.5 ? 'rgba(120,112,98,0.20)' : 'rgba(255,255,255,0.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 5200; i++) { g.fillStyle = RS() < 0.6 ? 'rgba(80,74,64,0.20)' : 'rgba(255,255,255,0.5)'; const r = 0.6 + 1.5 * RS(); g.fillRect(RS() * w, RS() * h, r, r); } g.strokeStyle = 'rgba(90,82,70,0.22)'; for (let i = 0; i < 26; i++) { let x = RS() * w, y = RS() * h; g.lineWidth = 0.8 + RS(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (RS() - 0.4) * 34; y += (RS() - 0.5) * 26; g.lineTo(x, y); } g.stroke(); } }); stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(mergeG(parts), new THREE.MeshStandardMaterial({ vertexColors: true, map: stone, roughness: 0.92 })); m.receiveShadow = true; m.name = 'auld70_terrace'; G.add(m); }
  const wood = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#C99560'; g.fillRect(0, 0, w, h); for (let p = 0; p < 4; p++) { g.fillStyle = ['#CD9A66', '#C48F5A', '#D3A36E', '#C8945F'][p]; g.fillRect(0, p * 64, w, 63); g.strokeStyle = 'rgba(110,70,35,0.18)'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + (i % 3) * 0.5; g.beginPath(); const y = p * 64 + 5 + i * 6.4; g.moveTo(0, y); g.bezierCurveTo(80, y + 3 * sin(i * 3 + p), 170, y - 3 * cos(i * 2), 256, y); g.stroke(); } g.fillStyle = 'rgba(80,48,22,0.5)'; g.fillRect(0, p * 64 + 62, w, 2); } });
  const T = K.grp(TABLE.x, 0, TABLE.z); T.name = 'auld70_table';
  K.cyl(TABLE.r, TABLE.r, 0.034, '#ffffff', 0, TABLE.y - 0.017, 0, T, { mat: { map: wood, roughness: 0.55 } }, 48); K.torus(TABLE.r, 0.013, '#B98250', 0, TABLE.y - 0.017, 0, T, { rot: [PI / 2, 0, 0] });
  K.cyl(0.045, 0.06, TABLE.y - 0.06, '#B07A48', 0, TABLE.y / 2, 0, T); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + PI / 6; const f = K.rbox(0.26, 0.05, 0.06, '#A87040', cos(a) * 0.13, 0.035, sin(a) * 0.13, T, { rot: [0, -a, 0] }, 0.02); void f; }

  // ---------------------------------------------------------------- cottage front (warm windows in the evening), chimney
  const C = COTTAGE; const cw = C.x1 - C.x0, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2; const H = K.grp(cx, 0, 0); H.name = 'auld70_cottage'; const winM = new THREE.MeshStandardMaterial({ color: '#BFDDF2', roughness: 0.3, emissive: '#FFD890', emissiveIntensity: 0 });
  const plaster = TEX.plasterTex(); plaster.repeat.set(2, 1); K.box(cw, C.h, C.z1 - C.z0, '#FFF4DE', 0, C.h / 2, cz, H, { mat: { map: plaster } }); K.box(cw + 0.06, 0.34, C.z1 - C.z0 + 0.06, '#C9C4B8', 0, 0.17, cz, H, { mat: { map: TEX.sandstoneTex() } });
  { const sh = new THREE.Shape(); const d = (C.z1 - C.z0) / 2 + 0.4; sh.moveTo(-d, 0); sh.lineTo(d, 0); sh.quadraticCurveTo(d * 0.45, 1.15, 0, 1.75); sh.quadraticCurveTo(-d * 0.45, 1.15, -d, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: cw + 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.rotateY(PI / 2); g.translate(-(cw + 0.7) / 2, C.h - 0.08, cz); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.6, uv.getY(i) * 0.6); const th = TEX.thatchTex(); const m = new THREE.Mesh(g, tm(th, { color: '#F3E2B4' })); m.castShadow = m.receiveShadow = true; H.add(m); }
  const BOXF = []; const win = (x, y, w, h) => { const g = K.grp(x, y, C.z1 + 0.02, 0, H); K.plane(w, h, '#fff', 0, 0, 0.02, g, { m: winM }); for (const [a, b, c, d] of [[0, h / 2, w + 0.12, 0.07], [0, -h / 2, w + 0.2, 0.09], [-w / 2, 0, 0.07, h], [w / 2, 0, 0.07, h], [0, 0, 0.035, h], [0, 0, w, 0.035]]) K.box(c, d, 0.07, '#FFFFFF', a, b, 0.03, g); for (const s of [-1, 1]) K.rbox(0.2, h + 0.06, 0.04, '#5F93B8', s * (w / 2 + 0.17), 0, 0.03, g); const bx = K.rbox(w + 0.2, 0.16, 0.18, '#A8704A', 0, -h / 2 - 0.14, 0.12, g); void bx; for (let i = 0; i < 11; i++) { const px = -w / 2 + i / 10 * w; BOXF.push([cx + x + px, y - h / 2 - 0.07, C.z1 + 0.14 + 0.05 * sin(i * 2.9), i], [cx + x + px + 0.03, y - h / 2 - 0.07, C.z1 + 0.19, i + 1]); } };
  win(-1.95, 1.3, 0.72, 0.78); win(1.35, 1.3, 0.72, 0.78); win(2.3, 1.3, 0.5, 0.78);
  { const g = K.grp(-0.35, 0, C.z1 + 0.03, 0, H); K.rbox(0.92, 1.86, 0.1, '#FFFFFF', 0, 0.93, 0, g); K.rbox(0.78, 1.76, 0.1, '#2F8F8A', 0, 0.9, 0.03, g); for (const y of [0.5, 1.25]) K.rbox(0.56, 0.52, 0.03, '#3BA39D', 0, y, 0.08, g); K.sph(0.035, '#F2C94C', 0.29, 0.9, 0.11, g); K.rbox(1.1, 0.1, 0.42, '#CFC9BC', 0, 0.05, 0.28, g); }
  K.box(0.52, 1.3, 0.52, '#D8CFC0', 1.7, C.h + 1.55, cz, H, { mat: { map: TEX.sandstoneTex() } }); K.box(0.62, 0.12, 0.62, '#B9B2A4', 1.7, C.h + 2.22, cz, H); K.cyl(0.11, 0.13, 0.26, '#C8755A', 1.7, C.h + 2.4, cz, H);
  const smoke = Array.from({ length: 7 }, () => glowSprite(G, 0, 0, 0, 0.6, '#F4F4F8', 0, TEX.puffTex())); const SM = V(cx + 1.7, C.h + 2.55, cz);

  // ---------------------------------------------------------------- hedges, gate with a bell
  S.hedges = []; const hedge = (x0, x1, z, h) => { const n = max(1, Math.round((x1 - x0) / 1.7)); for (let i = 0; i < n; i++) { const w = (x1 - x0) / n; const hb = buildHedge(G, { x: x0 + w * (i + 0.5), z, w: w + 0.1, d: 0.5, h }, R); for (const g of hb.cores) { const m = new THREE.Mesh(g, VCM); m.castShadow = m.receiveShadow = true; m.name = 'auld70_hedgecore'; G.add(m); } S.hedges.push(hb.mesh); } for (let x = x0; x < x1; x += 0.4) ob('hedge', x, z, 0.35); };
  hedge(-3.2, GATE.x0 - 0.12, GATE.z - 0.08, 0.66); hedge(GATE.x1 + 0.12, 5.5, GATE.z - 0.08, 0.66); hedge(-5, 5.0, 6.4, 1.0);
  const post = (x) => { K.rbox(0.11, GATE.h + 0.16, 0.11, '#FFFFFF', x, (GATE.h + 0.16) / 2, GATE.z, G, {}, 0.02); K.sph(0.07, '#FFFFFF', x, GATE.h + 0.2, GATE.z, G); }; post(GATE.x0 - 0.06); post(GATE.x1 + 0.06);
  // the garden fence (user, 22 Dec 2026: complete, no gaps): white pickets from the cottage wall to the gate, on to the garden corner, and round both ends
  { const parts = []; const pk = (x, z, along) => { const s = new THREE.Shape(); const h = FENCE.h; s.moveTo(-0.043, 0); s.lineTo(0.043, 0); s.lineTo(0.043, h - 0.07); s.lineTo(0, h); s.lineTo(-0.043, h - 0.07); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }); if (along === 'z') g.rotateY(PI / 2); g.translate(x, 0.04, z); parts.push(paint(g, '#FBFAF4')); };
    const bar = (x0, z0, x1, z1) => { for (const y of [0.18, 0.5]) { const L = hypot(x1 - x0, z1 - z0); const g = new THREE.BoxGeometry(L, 0.05, 0.03); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate((x0 + x1) / 2 + (z1 !== z0 ? -0.016 : 0), y, (z0 + z1) / 2 - (x1 !== x0 ? 0.016 : 0)); parts.push(paint(g.toNonIndexed(), '#F1EFE6')); } };
    const fp = (x, z) => { const g = new THREE.BoxGeometry(0.1, FENCE.h + 0.14, 0.1); g.translate(x, (FENCE.h + 0.14) / 2, z); parts.push(paint(g.toNonIndexed(), '#FFFFFF')); const b = new THREE.SphereGeometry(0.062, 14, 10); b.translate(x, FENCE.h + 0.18, z); parts.push(paint(b.toNonIndexed(), '#FFFFFF')); ob('fence', x, z, 0.09); };
    const run = (x0, z0, x1, z1) => { const L = hypot(x1 - x0, z1 - z0), n = max(1, Math.round(L / 0.145)); bar(x0, z0, x1, z1); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; pk(x, z, z1 !== z0 ? 'z' : 'x'); if (i % 2 === 0) ob('fence', x, z, 0.12); } const m = max(1, Math.round(L / 1.45)); for (let i = 0; i <= m; i++) fp(x0 + (x1 - x0) * i / m, z0 + (z1 - z0) * i / m); };
    const zf = FENCE.z, gz = GATE.z; run(COTTAGE.x1 + 0.1, zf, GATE.x0 - 0.06, zf); run(COTTAGE.x1 + 0.1, COTTAGE.z1 + 0.05, COTTAGE.x1 + 0.1, zf); run(GATE.x0 - 0.06, gz, GATE.x0 - 0.06, zf); run(GATE.x1 + 0.06, zf, 5.5, zf); run(GATE.x1 + 0.06, gz, GATE.x1 + 0.06, zf); run(5.5, zf, 5.5, -4.45);
    // the rest of the garden (user, 22 Dec 2026, R15): west side from the cottage front, and the south side behind the lenses, open where the path leaves for the hill
    run(-5.0, COTTAGE.z1 + 0.05, -5.0, 2.0); run(-5.0, 2.0, 5.5, 2.0); run(5.5, 2.0, 5.5, 0.35);
    const m = new THREE.Mesh(mergeG(parts), VCM); m.castShadow = m.receiveShadow = true; m.name = 'auld70_fence'; G.add(m); }
  const gate = K.grp(GATE.x0, 0, GATE.z); gate.name = 'auld70_gate'; const gw = GATE.x1 - GATE.x0; for (const y of [0.16, GATE.h - 0.04]) K.rbox(gw, 0.055, 0.035, '#FFFFFF', gw / 2, y, 0, gate, {}, 0.012); for (let i = 0; i < 9; i++) K.shape([[-0.045, 0], [0.045, 0], [0.045, GATE.h - 0.07], [0, GATE.h - 0.01], [-0.045, GATE.h - 0.07]], 0.022, '#F7F5EE', 0.09 + i * (gw - 0.18) / 8, 0.05, 0.026, gate); S.gate = gate; S.gateAngle = 0;
  { const p = K.grp(GATE.x1 + 0.06, GATE.h + 0.42, GATE.z); K.rod = null; K.cyl(0.012, 0.012, 0.26, '#7A5A38', 0, -0.1, 0, p); K.cyl(0.012, 0.012, 0.16, '#7A5A38', 0.07, 0.02, 0, p, { rot: [0, 0, PI / 2] }); const b = K.grp(0.13, 0.01, 0, 0, p); const pr = [[0.008, 0], [0.028, -0.01], [0.036, -0.045], [0.056, -0.085], [0.05, -0.088], [0, -0.05]].map(([r, y]) => new THREE.Vector2(r, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 20), new THREE.MeshStandardMaterial({ color: '#E8B93A', roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide })); m.castShadow = true; b.add(m); K.sph(0.014, '#B98A20', 0, -0.09, 0, b); S.bell = b; }

  // ---------------------------------------------------------------- lantern string over the table; path lamps
  const LC = ['#E5484D', '#F6C83E', '#F08A34', '#58AF62', '#4D86DC']; S.lanterns = [];
  { const [[ax, az], [bx, bz]] = POLES; for (const [x, z] of POLES) { K.cyl(0.03, 0.036, 2.75, '#B98855', x, 1.37, z, G); K.sph(0.05, '#F2C94C', x, 2.78, z, G); ob('pole', x, z, 0.1); }
    const pt = (u) => V(ax + (bx - ax) * u, 2.68 - 0.34 * 4 * u * (1 - u) * 0.9, az + (bz - az) * u); const cv = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => pt(i / 12))); const c = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.007, 5), new THREE.MeshStandardMaterial({ color: '#6A5038' })); G.add(c);
    LC.forEach((cc, i) => { const p = pt((i + 0.7) / 5.4); const g = K.grp(p.x, p.y, p.z); const mt = new THREE.MeshStandardMaterial({ color: cc, roughness: 0.7, emissive: cc, emissiveIntensity: 0 }); const prof = Array.from({ length: 15 }, (_, k) => { const u = k / 14; return new THREE.Vector2(0.05 + 0.062 * sin(PI * u) + 0.005 * (k % 2), -0.05 - 0.2 * u); }); const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), mt); m.castShadow = true; g.add(m); K.cyl(0.05, 0.05, 0.018, '#7A5A38', 0, -0.045, 0, g); K.cyl(0.05, 0.05, 0.018, '#7A5A38', 0, -0.255, 0, g); const gl = glowSprite(g, 0, -0.15, 0.05, 0.7, cc, 0); S.lanterns.push({ g, mt, gl, i }); }); }
  S.lamps = LAMPS.map(([x, z, on], i) => { const g = K.grp(x, ground70(x, z), z); g.name = `auld70_lamp${i}`; K.cyl(0.024, 0.032, 0.78, '#5B6B78', 0, 0.39, 0, g); K.cyl(0.075, 0.085, 0.03, '#5B6B78', 0, 0.79, 0, g); const mt = new THREE.MeshStandardMaterial({ color: '#FFF3D0', roughness: 0.4, emissive: '#FFCB6A', emissiveIntensity: 0 }); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.06, 0.16, 14), mt); m.position.y = 0.885; g.add(m); for (let k = 0; k < 4; k++) K.cyl(0.006, 0.006, 0.17, '#5B6B78', 0.066 * cos(k * PI / 2), 0.885, 0.066 * sin(k * PI / 2), g); K.cone(0.1, 0.09, '#5B6B78', 0, 1.01, 0, g); const gl = glowSprite(g, 0, 0.89, 0, 1.0, '#FFD98A', 0); ob('lamp', x, z, 0.12); return { g, mt, gl, on, p: V(x, ground70(x, z) + 0.89, z) }; });
  const PL = [new THREE.PointLight('#FFE2B0', 0, 5, 2), new THREE.PointLight('#FFE2B0', 0, 5, 2)]; PL[0].position.set(-0.6, 2.1, -3.2); PL[1].position.set(5.2, 1.3, -2.4); PL.forEach((l) => { l.castShadow = false; G.add(l); });
  // lavender border by the path crossing
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 3.0 + 0.1 * sin(i * 2), z = -2.45 + s * (0.85 + i * 0.17); if (hypot(x - 2.4, z + 1.7) < 0.9) continue; ob('lav', x, z, 0.06); }

  buildVillage70(G, K, ob, S);
  S.P = buildProps(G);
  // ---------------------------------------------------------------- plants
  S.trees = buildTrees(G, ctx); ob('oakRoots', -6.4, 2.6, 1.1);
  // short grass where the puppy stands, so his legs and paws are seen
  const PET = [[0.62, -3.05], [1.06, -3.55], [0.65, -2.0], [2.3, -1.75], [3.15, -2.35], [8.72, -5.3], [11.6, -2.6], [11.35, -1.6], [11.05, -0.15], [6.5, -4.0], [5.6, -3.98], [4.8, -3.96], [3.9, -3.95]]; const petD = (x, z) => min(...PET.map(([a, b]) => hypot(x - a, z - b)));
  S.grass = buildGrass(G, { ...ctx, R: rnd(7071) }, 62000, [[-10, -8, 17, 6, 3], [-40, -40, 40, 34, 0.14]], (x, z) => (x > -10 && x < 17 && z > -8 && z < 6 ? (petD(x, z) < 0.5 ? [0.28, 0.45] : [0.42, 0.95]) : [1.2, 2.3]), JOINT);
  const fl = createFlora({ ...ctx, free: (x, z, m) => free(x, z, m) && petD(x, z) > 0.34 }); const onHill = (x, z) => hypot(x - HILL.x, z - HILL.z) < HILL.r;
  fl.scatter('daisy', 5.6, -8.6, 11.4, -4.2, 620, 0.09, 0.17); fl.scatter('buttercup', 5.6, -8.6, 11.4, -4.0, 160, 0.08, 0.15); fl.scatter('cornflower', 5.6, -9.4, 11.6, -6.4, 160, 0.12, 0.24);
  fl.scatter('daisy', -9, -5.0, 6, 1.6, 420, 0.06, 0.12); fl.scatter('buttercup', 6.5, -3.4, 17, 4.8, 460, 0.07, 0.14); fl.scatter('daisy', 6.5, -3.4, 17, 4.8, 420, 0.07, 0.14);
  fl.scatter('lilac', -3.4, -5.0, 0.6, -4.55, 90, 0.2, 0.4, undefined, () => 0.4); fl.scatter('poppy', 2.7, -5.0, 6, -4.6, 34, 0.18, 0.34, undefined, () => 0.34); fl.scatter('lilac', 2.6, -5.0, 6, -4.55, 70, 0.2, 0.36, undefined, () => 0.36); fl.scatter('cornflower', -8.6, -5.7, -3.2, -5.2, 90, 0.2, 0.4, undefined, () => 0.4);
  for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const x = 2.86 + R() * 0.3, z = -2.45 + s * (0.8 + R() * 0.9); if (hypot(x - 2.4, z + 1.7) > 0.85) fl.addFlower('lilac', x, z, 0.12 + R() * 0.07, ['#9B7AD6', '#B294E6', '#8A6CCB'][i % 3]); }
  fl.scatter('daisy', 10.5, -14, 24, -3, 240, 0.12, 0.3); fl.scatter('poppy', -14, -13, 16, -9, 60, 0.25, 0.5); void onHill; void SHELF;
  for (const [x, y, z, i] of BOXF) { fl.addFlower(['lilac', 'buttercup', 'daisy'][i % 3], x, z, 0.11 + 0.05 * R(), ['#EE6A86', '#F6D84A', '#FFFFFF'][i % 3], y); fl.addFlower('lilac', x + 0.02, z - 0.03, 0.09, ['#F28BA4', '#C09AE8'][i % 2], y); } // window boxes: real flowers
  S.flowers = fl.finish(G);
  { const Rf = rnd(7070); const spots = []; const kinds = [['lime', 50], ['birch', 50], ['apple', 56], ['rowan', 40], ['willow', 28]]; for (const [kind, n] of kinds) for (let k = 0, tr = 0; k < n && tr < n * 30; tr++) { const a = Rf() * PI * 2, r = 27 + Rf() * 80; const x = 4 + cos(a) * r, z = -4 + sin(a) * r; if (streamD(x, z) < 3 || hypot(x - 10, z - 2.3) < 14 || S.village.some(([a, b, r]) => hypot(x - a, z - b) < r)) continue; spots.push([x, z, 0.8 + Rf() * 0.8, kind, kind === 'birch' || kind === 'apple' ? floor(Rf() * 2) : 0]); k++; } S.farTrees = buildFarTrees(G, { ground: ground70, R: Rf }, spots); }
  const farWin = new THREE.MeshStandardMaterial({ color: '#8FA8C0', emissive: '#FFD27A', emissiveIntensity: 0 });
  { const HZ = col('#C4D8EA'); const WL = ['#F1EBDD', '#D6E4EC', '#DCE8D6', '#EFD9D9', '#F0E8C4', '#E4E0EE'], RF = ['#6E7F9A', '#7C9A7A', '#B98A92', '#8A7AA0', '#7A8C94', '#9AA7B4']; const wins = [];
    [[-48, -52, 0.5, 6.4, 4.6], [-20, -62, -0.2, 5.6, 4.2], [12, -56, 0.3, 7.2, 4.8], [40, -44, -0.5, 5.8, 4.4], [66, -18, 0.9, 6.0, 4.4], [60, 22, -0.8, 5.4, 4.0], [-66, -12, 1.2, 6.6, 4.6], [-58, 30, 0.2, 5.6, 4.2], [30, 56, 2.6, 6.2, 4.4], [-18, 64, 3.4, 5.8, 4.2]].forEach(([hx, hz, yaw, w, d], i) => { const hy = min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ground70(hx + a * w / 2, hz + b * d / 2))); const hk = 0.12 + 0.5 * smooth((hypot(hx - 4, hz + 4) - 40) / 70); const parts = []; const hh = 3.2;
      const put = (g, c) => { g.rotateY(yaw); g.translate(hx, hy, hz); paint(g, '#' + col(c).lerp(HZ, hk).getHexString()); parts.push(g.toNonIndexed()); };
      const b = new THREE.BoxGeometry(w, hh + 1.4, d); b.translate(0, (hh - 1.4) / 2, 0); put(b, WL[i % 6]); const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.45, 0); sh.lineTo(w / 2 + 0.45, 0); sh.lineTo(0, 2.0); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.9, bevelEnabled: false }); rg.translate(0, hh, -(d + 0.9) / 2); put(rg, RF[(i * 3) % 6]); const ch = new THREE.BoxGeometry(0.6, 1.5, 0.6); ch.translate(w * 0.28, hh + 1.4, 0.25 * d); put(ch, '#B8B0A8');
      for (const s of [-1, 1]) for (const f of [-1, 1]) { const g = new THREE.BoxGeometry(1.0, 1.1, 0.08); g.translate(s * w * 0.24, 1.7, f * (d / 2 + 0.02)); g.rotateY(yaw); g.translate(hx, hy, hz); wins.push(g); }
      const m = new THREE.Mesh(mergeG(parts), VCM); m.name = `auld70_house${i}`; G.add(m); });
    G.add(new THREE.Mesh(mergeG(wins), farWin)); }

  const W = col('#fff'); const tcol = col('#000');
  /** gate: how far the leaf has swung (rad), set by the stage from Fern's palm */
  S.setGate = (a) => { S.gateAngle = a; gate.rotation.y = -a; gate.updateMatrixWorld(true); };
  S.railAt = (r, a = S.gateAngle) => V(GATE.x0 + r * cos(a), GATE.h - 0.012, GATE.z + r * sin(a));
  S.update = (t) => {
    const n = nightK(t); const g = groundTintAt(t);
    for (const [m, c, f] of [[S.terrain.material, GROUND_NIGHT, 0], [S.grass.mesh.material, GROUND_NIGHT, 0], [S.flowers.stems.material, GROUND_NIGHT, 0], ...S.flowers.materials.map((q) => [q, FLOWER_NIGHT, 1])]) m.color.copy(W).lerp(tcol.set(c), f ? g.flower : g.k);
    skyObj.update(t); const sk = skyObj.state; S.trees.update(t); S.grass.update(t); S.flowers.update(t);
    const lum = 0.2126 * sk.horizon.r + 0.7152 * sk.horizon.g + 0.0722 * sk.horizon.b; const mul = clamp(0.2 + lum * 0.78, 0.3, 0.97); ridges.forEach((m, i) => m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.1 + 0.12 * i));
    S.water.tx.offset.set(0.02 * sin(t * 0.7), -t * 0.10); S.water.m.material.color.set('#7FC4E6').lerp(tcol.set('#5C78B4'), n);
    winM.emissiveIntensity = 1.1 * smooth((t - 119) / 8); farWin.emissiveIntensity = 0.9 * smooth((t - 122) / 8); S.villageUpdate(t, n);
    const w = 0.05 + 0.05 * windAt(t); S.lanterns.forEach((l) => { const on = smooth((t - STRING_ON - l.i * 0.22) / 0.6); l.mt.emissiveIntensity = 0.95 * on; l.gl.material.opacity = 0.42 * on; const sw = t > 151 && t < 171 ? 2 : 1; l.g.rotation.set(w * sw * sin(t * 1.3 + l.i), 0, w * sw * sin(t * 1.7 + l.i * 1.9)); });
    if (S.lamps[1]) S.lamps[1].g.visible = !(t >= 82.36 && t < 87.12); // shot 23: this lamp stands 10 cm in front of the lens (found in preview v2)
    S.lamps.forEach((l) => { const on = smooth((t - l.on) / 0.45); l.mt.emissiveIntensity = 1.5 * on; l.gl.material.opacity = 0.62 * on + 0.3 * on * max(0, 1 - abs(t - l.on - 0.35) / 0.35); });
    PL[0].intensity = 2.4 * smooth((t - STRING_ON) / 1.4); PL[1].intensity = 1.6 * smooth((t - 124.4) / 2);
    S.bell.rotation.z = 0.55 * sin((t - 1.4) * 13) * (t > 1.4 ? Math.exp(-(t - 1.4) * 0.9) : 0);
    const sm = smooth((t - 100) / 5); smoke.forEach((s, i) => { const u = (t * 0.16 + i / 7) % 1; s.position.set(SM.x + 0.7 * u * u, SM.y + 2.1 * u, SM.z); s.scale.setScalar(0.3 + 1.0 * u); s.material.opacity = 0.42 * sm * sin(PI * u); });
    S.P.update(t);
  };
  S.update(0); return S;
}
