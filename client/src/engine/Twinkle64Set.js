// Episode 64 "Twinkle Twinkle: Goodnight, Meadow": the world of PLAN.md section 5 (exact coordinates). Opt-in (setting.twinkle64). Copy patterns of Manger61Set.js (never edited).
// A flush quilted Moon Nest with a bolster arc, a round rug and Granny's sky-blue crescent bench, two shepherd-crook posts with lilac voile, a white picket fence with a latched star gate,
// the Star Gate stone, a hydrangea, eleven closing cup-flowers, the Baby Bunny's woven bed, the Firefly Hollow (no water), a butter cottage with two lit windows, six trees, a meadow that
// rises to a ridge, layered hills kept under 8 deg in the sky sector (N35W..N25E), the far farmhouse, the owl, the cloud-boat / star / moon sky and every little light (Twinkle64Sky / Twinkle64Lights).
// Colour comes from SURFACES; the set adds only small warm points (lantern, window glass) and no coloured lights (SCENE-02). Everything that changes is a pure function of song time (update(t)); update()
// never moves, shows or hides a prop GROUP the stage owns. Metres, y up, +x east, +z south (main camera side). Heading 0 faces +z, 90 = +x. PLAN-C 4c budget: <= 600 draw calls, ~2.5 M triangles.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, ball, cyl, vcyl, vball, vtorus, torus, rod, vrod, group, bx, vbx, bake, paint, onBox, segDist, lump, glowSprite, tubeGeo } from './Twinkle64Tex.js';
import { buildSky, CUES, STAR, MOON, skyAt, presetAt, skyDir } from './Twinkle64Sky.js';
import { buildLights, lit, SHAFTS, COUNT } from './Twinkle64Lights.js';
import { createFlora, buildGrass, buildTrees, buildHydrangea, buildClosingFlowers, buildHollow, buildMeadow, HOLLOW } from './Twinkle64Flora.js';

export { CUES, skyAt, presetAt, lit, SHAFTS };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;

/** Granny's seat height: the ep 60 measured seat (Rose60Set.js: BN seats at 0.45, marks GRANNY seat 0.45). One constant, so the lead can change it in one place. */
export const GRANNY_SEAT = 0.17; // lead fix 18 Dec 2026: measured seat top ~0.17 (CAST.md: hip joint 0.24 m with level thighs); the ep 60 0.45 was the bench BEFORE it was lowered 0.33 m
const NEST = { r: 0.85, top: 0.03 }, RUG = { r: 1.4, top: 0.01 };

// ------------------------------------------------------------------ terrain: flat lawn y 0 (the garden), north of the fence the meadow rises y = 0.04 (-5 - z) to a ridge at z -60..-90
const pow2 = (v) => v * v;
function baseH(x, z) {
  const d = -5 - z; if (d <= 0) return 0;
  let y = 0.04 * min(d, 100) - 0.03 * max(0, d - 110);
  y += 3.0 * exp(-pow2((z + 75) / 14)) * (1 - 0.95 * exp(-pow2((x + 24) / 10))); // the ridge bumps up to y 5-6 except where the far farmhouse sits (x -24, y 3.0)
  return max(0, y);
}
// flush path stones PS (top 0.01): listed once, used by the ground() function, the mesh and the lanes
const PATH_LEGS = [ // walking legs of PLAN.md section 5 (T0 -> A_T -> B_T -> B_T2 -> C_T -> home)
  [[-1.10, -1.42], [-1.40, -2.40], [-1.85, -3.70]], [[-1.85, -3.70], [-0.30, -4.10], [0.42, -3.88], [0.75, -3.45]], [[0.75, -3.45], [1.35, -2.90], [2.10, -2.40]], [[2.10, -2.40], [1.05, -0.50], [0.35, -0.18], [-0.45, -0.28]],
];
const STONES = (() => { const R = rnd(6411); const out = [{ x: -1.85, z: -3.70, r: 0.22, big: true }]; const near = (x, z) => out.some((s) => hypot(s.x - x, s.z - z) < s.r + 0.2);
  for (const leg of PATH_LEGS) for (let i = 1; i < leg.length; i++) { const [ax, az] = leg[i - 1], [bx2, bz] = leg[i]; const L = hypot(bx2 - ax, bz - az); const n = max(1, floor(L / 0.55)); const nx = -(bz - az) / L, nz = (bx2 - ax) / L;
    for (let k = 1; k < n; k++) { const u = k / n; const side = (k % 2 ? 1 : -1) * 0.07 * R(); const x = ax + (bx2 - ax) * u + nx * side, z = az + (bz - az) * u + nz * side; const r = 0.13 + R() * 0.06; if (hypot(x - HOLLOW.x, z - HOLLOW.z) < 1.2 || hypot(x, z) < 1.55 || near(x, z)) continue; out.push({ x, z, r, big: false, ry: R() * 3, k: R() }); } } return out; })();
const stoneH = (x, z) => { for (const s of STONES) if (hypot(x - s.x, z - s.z) < s.r) return 0.01; return 0; };
/** walkers' ground: lawn y 0, the flush path stones 0.01, the rug 0.01, the flush quilted mattress 0.03 (r 0.85), the meadow rise north of the fence */
export const ground64 = (x, z) => { const r = hypot(x, z); return max(baseH(x, z), r < NEST.r + 0.02 ? NEST.top * (1 - smooth((r - NEST.r) / 0.02)) : 0, r < RUG.r ? RUG.top : 0, stoneH(x, z)); };

// ------------------------------------------------------------------ the set
export function buildTwinkle64() {
  const G = new THREE.Group(); G.name = 'twinkle64'; const R = rnd(64);
  const ST = new THREE.Group(); // static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground64, skyAt, presetAt, lit, SHAFTS, SEAT: GRANNY_SEAT };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });
  const LANES = [...PATH_LEGS, [[2.30, -1.95], [1.35, -2.10], [1.30, -0.20], [0.35, 0.15], [-0.10, -0.22]]]; const laneDist = (x, z) => { let d = 1e9; for (const l of LANES) d = min(d, segDist(x, z, l)); return d; };
  const free = (x, z, m = 0.5) => {
    if (hypot(x, z) < 1.75 + m) return false; // the moon nest, rug and bolster
    if (onBox(x, z, -1.7 - m, -0.8 - m, -0.8 + m, 0.5 + m)) return false; // the bench and lantern
    if (abs(z + 5) < 0.25 + m && x > -6.9 - m && x < 6.9 + m) return false; // the fence line
    if (hypot((x - HOLLOW.x) / (HOLLOW.a + m), (z - HOLLOW.z) / (HOLLOW.b + m)) < 1) return false; // the hollow plants itself
    if (hypot(x - 0.10, z + 3.55) < 0.4 + m) return false; // the bunny bed
    if (segDist(x, z, [[1.45, -0.25], [0.5, -0.22], [-0.10, -0.20]]) < 0.30 + m) return false; // Teo's walk home past the quilt (the gate: his left foot in a lupin at 158.25)
    if (onBox(x, z, -9.2 - m, 2.7 - m, -3.2 + m, 8.6 + m)) return false; // the cottage
    for (const s of STONES) if (s.big && hypot(x - s.x, z - s.z) < 0.35 + m) return false;
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    return true;
  };
  const ctx = { ground: ground64, ob, obBox, free, laneDist, pathDist: laneDist, R };

  // ---------------------------------------------------------------- textures and materials (one tile = 1 m)
  const T = { quilt: TEX.quiltTex(), rug: TEX.rugTex(95), knit: TEX.knitTex(), ground: TEX.groundTex(), wood: TEX.woodTex(41, [188, 176, 160]) };
  T.quilt.repeat.set(2.2, 2.2); T.quilt.offset.set(-0.6, -0.6); T.rug.repeat.set(1.4, 1.4); T.rug.offset.set(-0.2, -0.2); T.knit.repeat.set(0.9, 0.9);
  const mat = { quilt: tm(T.quilt, { roughness: 0.95 }), rug: tm(T.rug, { roughness: 0.98 }), knit: tm(T.knit, { roughness: 1 }) };

  // ---------------------------------------------------------------- sky, stars, moon, clouds, cloud-boat, star (Twinkle64Sky.js)
  const skyObj = buildSky(G, R); S.sky = skyObj; S.star = skyObj.star; S.moon = skyObj.moon; S.STAR = STAR; S.MOON = MOON;

  // ---------------------------------------------------------------- terrain: non-uniform grid (0.5 m where the cast is), painted with vertex colours
  const axis = (a, b, step) => { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };
  const merge = (...arrs) => [...new Set(arrs.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
  const XS = merge(axis(-190, -30, 4), axis(-30, -12, 1), axis(-12, 12, 0.5), axis(12, 30, 1), axis(30, 190, 4));
  const ZS = merge(axis(-190, -30, 4), axis(-30, -8, 1), axis(-8, 8, 0.5), axis(8, 30, 1), axis(30, 190, 4));
  const lawn = col('#86B476'), lawn2 = col('#96C084'), clover = col('#6FA46A'), meadowC = col('#9CC57C'), meadow2 = col('#B0CC86'), far = col('#A6A8D8'), stoneC = col('#E2DCD0');
  const terr = (() => { const nx = XS.length, nz = ZS.length; const pos = new Float32Array(nx * nz * 3), cl = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2); const t = col('#000'); let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = XS[i], z = ZS[j]; const y = baseH(x, z); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / 3; uv[k * 2 + 1] = z / 3;
      const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19); t.copy(lawn).lerp(lawn2, n * 0.7);
      const cv = 0.5 + 0.5 * sin(x * 1.7 + 1.3) * sin(z * 1.5 - 0.4); if (cv > 0.8) t.lerp(clover, (cv - 0.8) * 3); // clover patches
      if (z < -5) t.copy(meadowC).lerp(meadow2, clamp(0.3 + 0.5 * n + smooth((-5 - z) / 60) * 0.3)); // the meadow beyond the fence
      const fr = smooth((hypot(x, z + 5) - 70) / 120); if (fr > 0) t.lerp(far, fr * 0.7); // aerial perspective toward the lavender hills
      cl[k * 3] = t.r; cl[k * 3 + 1] = t.g; cl[k * 3 + 2] = t.b; }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  { const m = new THREE.Mesh(terr, tm(T.ground, { vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.name = 'twinkle64_terrain'; G.add(m); S.terrainTris = terr.index.count / 3; }
  // layered hills: four MeshBasic rings (aerial perspective), capped to < 8 deg in the sky sector N35W..N25E (az from north, + east) so nothing stands in the star's or moon's sky
  const ridges = []; const sectorK = (a) => { let az = atan2(cos(a) * 1, -sin(a)) ; az = ((az * 180 / PI) + 540) % 360 - 180; return smooth((az + 42) / 8) * (1 - smooth((az - 32) / 8)); };
  for (let L = 0; L < 4; L++) { const Rr = 215 + L * 32, base = [12, 17, 21, 25][L]; const N = 240, pos = [], colr = [], idx = []; const c0 = col(['#9CB8A8', '#9CB0D2', '#A8A8DC', '#B4B0E2'][L]);
    for (let i = 0; i <= N; i++) { const a = i / N * PI * 2; let h = base + 0.45 * base * (0.55 * sin(a * (4 + L) + L * 1.7) + 0.3 * sin(a * (9 + 2 * L) + 2.2 + L) + 0.15 * sin(a * 21 + L)); h *= 1 - 0.6 * sectorK(a); const x = cos(a) * Rr, z = sin(a) * Rr;
      pos.push(x, -4, z, x, h, z); colr.push(c0.r * 0.9, c0.g * 0.9, c0.b * 0.9, c0.r, c0.g, c0.b); if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.name = `twinkle64_hills${L}`; G.add(m); ridges.push({ m, base: c0 }); }

  // ---------------------------------------------------------------- trees first (their trunks go into OBSTACLES, so grass and flowers keep clear)
  S.trees = buildTrees(G, ctx);
  // OW: a bough on BI1 carries the owl at (-5.8, 3.2, -2.4) (cut first if the cast needs the budget)
  vrod([-6.0, 3.05, -2.5], [-5.55, 3.14, -2.32], 0.045, '#CFCBC2', ST, 6);

  // ---------------------------------------------------------------- the moon nest N: flush quilted mattress r 0.85, top 0.03; bolster BO (arc r 0.72, tube 0.15, top 0.33); pillows P1 lilac / P2 mint; round rug RG dia 2.8
  { const rg = mesh(new THREE.CylinderGeometry(RUG.r, RUG.r, 0.01, 48), mat.rug, 0, 0.005, 0, ST); rg.castShadow = false; // RG (0, 0.005, 0)
    vtorus(RUG.r - 0.02, 0.006, '#C98FA0', 0, 0.006, 0, ST, PI * 2, 48).rotation.x = PI / 2; // the rug's rose binding, inside the 0.01 line
    const nest = mesh(new THREE.CylinderGeometry(NEST.r, NEST.r, NEST.top, 48), mat.quilt, 0, NEST.top / 2, 0, ST); nest.castShadow = false; // flush mattress (top 0.03: 0.12 would be 57 % of Teo's 0.21 m leg)
    vtorus(NEST.r - 0.004, 0.012, '#FFF6E8', 0, 0.016, 0, ST, PI * 2, 48).rotation.x = PI / 2; // white piping round the rim, below the 0.03 top
    const A0 = atan2(-0.36, -0.62), A1 = atan2(-0.68, 0.25); const pts = []; for (let k = 0; k <= 22; k++) { const a = A0 + (A1 - A0) * k / 22; pts.push(V(cos(a) * 0.72, 0.18, sin(a) * 0.72)); } // BO: the arc from (-0.62,-0.36) via (0,-0.72) to (0.25,-0.68)
    const bcol = ['#F4B6C6', '#FBF3E4', '#BFE6D2', '#FBF3E4']; const bg = tubeGeo(pts, (u, a) => 0.15 * (u < 0.03 ? 0.7 + 10 * u : u > 0.97 ? 0.7 + 10 * (1 - u) : 1), (c, u, a) => c.set(bcol[floor(u * 22) % 4]).multiplyScalar(0.9 + 0.1 * sin(a * 2)), 12);
    ST.add(mesh(bg, VCM, 0, 0, 0)); for (const k of [0, 1]) { const p = pts[k ? pts.length - 1 : 0]; vball(0.105, k ? '#BFE6D2' : '#F4B6C6', p.x, p.y, p.z, ST, [1, 1, 1], 10, 7); } // rounded bolster ends
    for (let k = 0; k <= 22; k += 4) { const p = pts[k]; ob(`bolster${k}`, p.x, p.z, 0.17, 0.33, { y0: NEST.top }); }
    const pil = (name, x, y, z, c1, c2, ry, tilt) => { const p = mesh(lump(0.17, 2, [1.0, 0.45, 0.76], 640 + floor(x * 10), (c, nx, ny) => c.set(c1).lerp(col(c2), clamp(0.5 + 0.5 * ny)), 0.06), VCM, x, y, z, ST); p.rotation.y = ry; p.rotation.x = tilt; vbx(0.012, 0.012, 0.012, '#FFF6E8', x, y + 0.075, z, ST); S.props[name] = { group: group(G, x, y, z, ry) }; };
    pil('P1', -0.42, 0.40, -0.56, '#C9B6E8', '#E4D8F6', -0.35, -0.12); pil('P2', 0.02, 0.40, -0.64, '#BFE6D2', '#DDF3E8', 0.1, -0.1); // P1 lilac, P2 mint (resting on the bolster, bottoms at 0.33)
    S.props.nest = { group: group(G, 0, 0, 0) }; }

  // ---------------------------------------------------------------- GB: Granny's sky-blue bench (seat x -1.32..-0.92, z -0.65..0.35), crescent-moon back; seat height = ep 60 Granny's measured seat
  { const sb = '#8EC5E8', sd = '#7DB6DC', cm = '#F6E9B8'; const sy = GRANNY_SEAT;
    vbx(0.45, 0.03, 1.0, sb, -1.145, sy - 0.125, -0.15, ST); // seat board, full depth (r6: she sits on its front half, flush)
    for (const [x, z] of [[-1.33, -0.60], [-0.96, -0.60], [-1.33, 0.30], [-0.96, 0.30]]) vbx(0.05, sy - 0.11, 0.05, sd, x, (sy - 0.11) / 2, z, ST); vbx(0.03, 0.04, 0.9, sd, -1.33, 0.16, -0.15, ST); vbx(0.36, 0.035, 0.03, sd, -1.12, 0.16, -0.60, ST); vbx(0.36, 0.035, 0.03, sd, -1.12, 0.16, 0.30, ST); // legs and stretchers
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0.5, 0.42); sh.quadraticCurveTo(0.5, 0.60, 0.0, 0.62); sh.quadraticCurveTo(-0.5, 0.60, -0.5, 0.42); sh.closePath(); // back profile (z, height above the seat)
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); bg.rotateY(-PI / 2); bg.translate(-1.33, sy, -0.15); ST.add(mesh(paint(bg, sb), VCM, 0, 0, 0));
    const cs = new THREE.Shape(); { const Ro = 0.14, ri = 0.115, cy = 0.05; const yI = (Ro * Ro - ri * ri + cy * cy) / (2 * cy); const xI = sqrt(Ro * Ro - yI * yI); const a0 = atan2(yI, xI); const p = [];
      for (let k = 0; k <= 30; k++) { const a = (PI - a0) + (k / 30) * (PI + 2 * a0); p.push([cos(a) * Ro, sin(a) * Ro]); } const b0 = atan2(yI - cy, xI), b1 = atan2(yI - cy, -xI); for (let k = 0; k <= 30; k++) { const a = b0 - (k / 30) * ((b0 - b1 + 2 * PI) % (2 * PI)); p.push([cos(a) * ri, cy + sin(a) * ri]); }
      p.forEach(([x, y], i) => (i ? cs.lineTo(x, y) : cs.moveTo(x, y))); cs.closePath(); }
    const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.012, bevelEnabled: false }); cg.rotateZ(PI); cg.rotateY(-PI / 2); cg.translate(-1.298, sy + 0.38, -0.15); ST.add(mesh(paint(cg, cm), VCM, 0, 0, 0)); // the crescent, horns up, on the east face of the back
    obBox('bench', -1.41, -0.66, -0.98, 0.36, sy); obBox('benchBack', -1.39, -0.66, -1.31, 0.36, sy + 0.62, sy);
    S.props.GB = { group: group(G, -1.04, 0, -0.15, rad(75)), seat: sy }; }

  // ---------------------------------------------------------------- TC: tin cup with five dandelion clocks in Granny's lap (-0.98, seat+0.15, -0.15); the fifth is handed over (props.clock)
  { const lapY = GRANNY_SEAT + 0.02; const tc = group(G, -0.95, GRANNY_SEAT + 0.02, 0.36); /* on the seat beside her hip (0.37 m from her pelvis, at her right knee, in front of the lantern; was in her lap, inside her body) */ tc.name = 'twinkle64_tinCup';
    const tin = new THREE.MeshStandardMaterial({ color: '#C9D3DE', roughness: 0.4, metalness: 0.5 });
    mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.1, 18, 1, true), tin, 0, 0.05, 0, tc).material.side = THREE.DoubleSide; mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.006, 18), tin, 0, 0.003, 0, tc); mesh(new THREE.TorusGeometry(0.052, 0.005, 6, 18), tin, 0, 0.1, 0, tc).rotation.x = PI / 2;
    // dandelion clock: a fine stem and a ball of pappus spikes (one merged head), pale cream
    const head = (() => { const parts = []; const n = 46; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = sqrt(1 - y * y), a = i * 2.39996; const g = new THREE.CylinderGeometry(0.0012, 0.0016, 0.034, 3, 1); g.translate(0, 0.017, 0); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(cos(a) * r, y, sin(a) * r)); g.applyQuaternion(q); g.translate(cos(a) * r * 0.01, y * 0.01, sin(a) * r * 0.01); parts.push(paint(g.toNonIndexed(), '#FAF8EE'));
      const t = new THREE.SphereGeometry(0.0036, 4, 3); t.translate(cos(a) * r * 0.036, y * 0.036, sin(a) * r * 0.036); parts.push(paint(t.toNonIndexed(), '#FFFFFF')); } const c = new THREE.SphereGeometry(0.012, 8, 6); parts.push(paint(c.toNonIndexed(), '#D8D4BC')); return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; })); })();
    head.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(head.attributes.position.count * 2), 2));
    const clocks = []; const mk = (i, x, z, lean, hgt) => { const g = group(tc, x, 0.01, z); g.rotation.z = lean; g.rotation.x = (i % 2 ? 1 : -1) * 0.1; const stem = new THREE.CylinderGeometry(0.0022, 0.003, hgt, 4); stem.translate(0, hgt / 2, 0); g.add(mesh(paint(stem, '#6E9A52'), VCM, 0, 0, 0));
      const hd = new THREE.Object3D(); hd.position.set(0, hgt, 0); g.add(hd); const pap = mesh(head, VCM, 0, 0, 0, hd); pap.castShadow = false; clocks.push({ group: g, head: hd, pappus: pap, stemLen: hgt }); return clocks[clocks.length - 1]; };
    mk(0, -0.02, 0.01, 0.16, 0.30); mk(1, 0.02, -0.01, -0.14, 0.27); mk(2, 0.0, 0.02, 0.05, 0.33); mk(3, 0.025, 0.015, -0.28, 0.25); const hand = mk(4, -0.025, -0.015, 0.2, 0.31);
    S.props.tinCup = { group: tc, clocks }; S.props.clock = { ...hand, grip: V(0, 0.12, 0), update: (t) => { hand.pappus.scale.setScalar(1 - 0.86 * up(t, CUES.seeds, 5.0)); } }; } // the handed-over clock: the pappus thins as the seeds fly 207-212; grip = 0.12 m up the stem

  // ---------------------------------------------------------------- LP-W (-1.55, 0, -0.95), LP-E (1.05, 0, 0.75): shepherd-crook posts 1.55 m with lilac voile drapes and hanging wooden stars
  const voiles = []; const woodStars = [];
  for (const [nm, px, pz] of [['LP_W', -1.55, -0.95], ['LP_E', 1.05, 0.75]]) { const pg = group(G, px, 0, pz); pg.name = `twinkle64_${nm}`; const pc = '#7A8CA4';
    vcyl(0.075, 0.09, 0.03, '#6A7A90', 0, 0.015, 0, ST).position.set(px, 0.015, pz); vrod([px, 0.03, pz], [px, 1.45, pz], 0.011, pc, ST, 6); // base and post
    { const g = new THREE.TorusGeometry(0.1, 0.009, 6, 16, PI * 1.1); g.rotateZ(PI * 0.1); const m = vmesh(g, pc, px + 0.1, 1.45, pz, ST); void m; } vball(0.016, '#B8C4D4', px + 0.1 + 0.1 * cos(PI * 0.1), 1.45 + 0.1 * sin(PI * 0.1), pz, ST); // the crook
    // lilac voile: a segmented plane hanging from the crook (swayed in update), translucent
    const vg = new THREE.PlaneGeometry(0.42, 0.78, 4, 8); vg.translate(0, -0.39, 0); const vm = new THREE.MeshStandardMaterial({ color: '#D9CCF2', roughness: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }); const vo = new THREE.Mesh(vg, vm); vo.position.set(px + 0.2, 1.46, pz); vo.castShadow = false; vo.name = `${nm}_voile`; G.add(vo);
    voiles.push({ mesh: vo, base: Float32Array.from(vg.attributes.position.array), ph: px }); const sg = group(G, px + 0.2, 1.46, pz);
    // hanging wooden stars on threads
    for (const [dx, len, sc, c] of [[0.17, 0.30, 1.0, '#E6C98A'], [-0.09, 0.45, 0.8, '#D9B77A']]) { const sp = group(sg, dx, 0, 0); const th = new THREE.CylinderGeometry(0.0012, 0.0012, len, 3); th.translate(0, -len / 2, 0); sp.add(mesh(paint(th, '#F4F0E4'), VCM, 0, 0, 0));
      const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = (k % 2 ? 0.02 : 0.05) * sc; (k ? st.lineTo(cos(a) * r, sin(a) * r) : st.moveTo(cos(a) * r, sin(a) * r)); } st.closePath(); const sgm = new THREE.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: false }); sgm.translate(0, -len - 0.05 * sc, -0.006); sp.add(mesh(paint(sgm, c), VCM, 0, 0, 0)); woodStars.push({ g: sp, ph: dx * 9 + px }); }
    ob(nm, px, pz, 0.09, 1.55, { low: false }); S.props[nm] = { group: pg, top: V(px, 1.52, pz) }; }

  // ---------------------------------------------------------------- FE white picket fence along z -5.00, x -6.5..6.5, top 0.52, with the latched gate GT (x -2.40..-1.80, painted star)
  { const wc = '#F7F5EE', wd = '#E8E4D8'; const gx0 = -2.40, gx1 = -1.80; const run = (x0, x1) => { const n = Math.round((x1 - x0) / 0.1); for (let i = 0; i <= n; i++) { const x = x0 + i * (x1 - x0) / n; vbx(0.07, 0.46, 0.02, wc, x, 0.23, -5.0, ST); const cap = new THREE.ConeGeometry(0.0495, 0.07, 4); cap.rotateY(PI / 4); vmesh(cap, wc, x, 0.495, -5.0, ST); }
      vbx(x1 - x0 + 0.06, 0.04, 0.03, wd, (x0 + x1) / 2, 0.14, -5.03, ST); vbx(x1 - x0 + 0.06, 0.04, 0.03, wd, (x0 + x1) / 2, 0.36, -5.03, ST); };
    run(-6.5, -2.50); run(-1.70, 6.5);
    for (let x = -6.5; x <= 6.51; x += 1.3) vbx(0.08, 0.58, 0.08, wd, x, 0.29, -5.04, ST);
    for (const x of [gx0 - 0.04, gx1 + 0.04]) { vbx(0.1, 0.66, 0.1, wd, x, 0.33, -5.0, ST); vball(0.06, wd, x, 0.69, -5.0, ST); } // taller gate posts with ball caps
    for (let i = 0; i < 6; i++) { const x = gx0 + 0.05 + i * 0.1; vbx(0.07, 0.44 - Math.abs(i - 2.5) * 0.015, 0.02, wc, x, 0.22, -5.0, ST); } vbx(0.6, 0.04, 0.03, wd, -2.1, 0.12, -5.03, ST); vbx(0.6, 0.04, 0.03, wd, -2.1, 0.34, -5.03, ST); // the closed gate leaf
    { const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? 0.032 : 0.08; (k ? st.lineTo(cos(a) * r, sin(a) * r) : st.moveTo(cos(a) * r, sin(a) * r)); } st.closePath(); const sgm = new THREE.ExtrudeGeometry(st, { depth: 0.006, bevelEnabled: false }); ST.add(mesh(paint(sgm, '#F4D060'), VCM, -2.1, 0.24, -4.985)); } // the painted star, facing south
    vbx(0.04, 0.025, 0.02, '#6A7480', -1.84, 0.29, -4.985, ST); vbx(0.012, 0.05, 0.02, '#6A7480', -1.86, 0.27, -4.985, ST); // the latch (closed)
    obBox('fenceW', -6.55, -5.06, -2.45, -4.94, 0.52); obBox('gateGT', -2.45, -5.06, -1.75, -4.94, 0.52); obBox('fenceE', -1.75, -5.06, 6.55, -4.94, 0.52); S.props.gate = { group: group(G, -2.1, 0, -5.0), latched: true, x0: gx0, x1: gx1 }; }

  // ---------------------------------------------------------------- flush path stones PS (top 0.01) and the Star Gate stone A_T (r 0.22)
  for (const s of STONES) { const c = col('#DDD6C8').lerp(stoneC, s.k ?? 0.5).multiplyScalar(0.95 + 0.08 * ((s.k ?? 0.5))); const g = new THREE.CylinderGeometry(s.r, s.r * 1.04, 0.02, s.big ? 24 : 10); g.rotateY(s.ry ?? 0); const m = vmesh(g, c, s.x, 0.0, s.z, ST); m.castShadow = false;
    if (s.big) { const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? 0.045 : 0.115; (k ? st.lineTo(cos(a) * r, sin(a) * r) : st.moveTo(cos(a) * r, sin(a) * r)); } st.closePath(); const sg = new THREE.ShapeGeometry(st); sg.rotateX(-PI / 2); sg.translate(s.x, 0.0105, s.z); paint(sg, '#EBD9A0'); ST.add(mesh(sg, VCM, 0, 0, 0)); } } // a faint engraved star on A_T
  buildHydrangea(ST, -1.30, -4.65, 0); ob('hydrangea', -1.30, -4.65, 0.40, 0.70, { low: true }); // HY (-1.05, 0, -4.62) r 0.40 h 0.70

  // ---------------------------------------------------------------- BB: the Baby Bunny's woven bed (0.10, 0, -3.55) dia 0.46, rim 0.09, cushion 0.06, fixed knitted blanket on the north half
  { const bb = group(ST, 0.10, 0, -3.55); const wick = ['#D8BC84', '#C9A874', '#D2B27C', '#C4A06C'];
    for (let i = 0; i < 4; i++) vtorus(0.225 - (i === 3 ? 0.006 : 0), 0.0215, wick[i], 0, 0.022 + i * 0.022, 0, bb, PI * 2, 24).rotation.x = PI / 2; // woven rim rings to 0.09
    vcyl(0.205, 0.2, 0.02, '#B89A64', 0, 0.01, 0, bb, 24); bb.add(mesh(lump(0.2, 2, [1, 0.12, 1], 66, (c, nx, ny) => c.set('#F6EAD2').lerp(col('#FFF8EA'), clamp(0.5 + 0.5 * ny)), 0.03), VCM, 0, 0.05, 0)); // cushion, top 0.06
    const bl = new THREE.CylinderGeometry(0.205, 0.205, 0.03, 24, 1, false, PI / 2, PI); ST.add(mesh(bl, mat.knit, 0.10, 0.062, -3.55)); // knitted blanket on the north half, top 0.09 (rim height): the pat target at 81.2 and 85.1
    ob('bunnyBed', 0.10, -3.55, 0.25, 0.09, { low: true }); S.props.bunnyBed = { group: group(G, 0.10, 0, -3.55), blanket: { x: 0.10, y: 0.09, z: -3.64 } }; }

  // ---------------------------------------------------------------- the cottage HO (-6.2, 0, 5.6) 5.5 x 4.5, ridge 4.6: butter walls, teal door, rose roof, two lit windows; door heading 135
  { const hr = rad(135); const hg = group(ST, -6.2, 0, 5.6, hr); const W = 5.5, D = 4.5, WH = 2.7, RH = 4.6; const butter = '#F4E4A6', roof = '#E6A0AA', roofD = '#D88C98', trim = '#FFF6E0', teal = '#3E9AA0';
    vbx(W, WH + 0.5, D, butter, 0, (WH - 0.5) / 2, 0, hg); vbx(W + 0.14, 0.4, D + 0.14, '#C8C0B0', 0, 0.2, 0, hg); // body (buried 0.5) and stone plinth
    const half = D / 2, rise = RH - WH, slope = atan2(rise, half), sl = hypot(half, rise) + 0.3; // gable ends: triangles filling the end walls
    const tri = new THREE.Shape(); tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, rise); tri.closePath(); for (const sx of [-1, 1]) { const g = new THREE.ExtrudeGeometry(tri, { depth: 0.3, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(sx > 0 ? W / 2 + 0.05 : -W / 2 + 0.25, WH, 0); hg.add(mesh(paint(g, butter), VCM, 0, 0, 0)); }
    for (const s of [1, -1]) { const cy = WH + rise / 2 + 0.06, cz = s * (half / 2 + 0.05); const m = vbx(W + 0.6, 0.12, sl, roof, 0, cy, cz, hg); m.rotation.x = s * slope;
      for (let k = 1; k < 7; k++) { const u = (k / 7 - 0.5) * (sl - 0.2); const rr = vbx(W + 0.58, 0.02, 0.05, roofD, 0, cy - u * s * sin(slope) + 0.07, cz + u * cos(slope), hg); rr.rotation.x = s * slope; } } // rose roof slabs with darker tile rows
    vbx(W + 0.6, 0.1, 0.14, '#F6C6CE', 0, RH + 0.04, 0, hg); vbx(0.5, 0.9, 0.5, '#D8B8A0', 1.5, RH - 0.1, -0.5, hg); vbx(0.6, 0.08, 0.6, '#C8C0B0', 1.5, RH + 0.4, -0.5, hg); // ridge cap and chimney
    const fg = group(hg, 0, 0, D / 2); vbx(1.15, 2.1, 0.12, trim, 0, 1.05, 0.0, fg); vbx(0.95, 1.95, 0.08, teal, 0, 0.98, 0.07, fg); vbx(0.05, 0.14, 0.04, '#F6E6A8', 0.32, 0.95, 0.12, fg); vbx(1.3, 0.14, 0.55, '#D0C8B8', 0, 0.07, 0.35, fg); // door, knob, step
    const winG = new THREE.MeshStandardMaterial({ color: '#FFF1C8', roughness: 0.3, emissive: '#FFE6A8', emissiveIntensity: 0.9 }); S.winGlass = winG;
    for (const wx of [-1.7, 1.7]) { vbx(0.98, 0.88, 0.08, trim, wx, 1.6, 0.03, fg); const gm = mesh(new THREE.PlaneGeometry(0.8, 0.7), winG, wx, 1.6, 0.085, fg); gm.castShadow = false; vbx(0.03, 0.7, 0.03, trim, wx, 1.6, 0.1, fg); vbx(0.8, 0.03, 0.03, trim, wx, 1.6, 0.1, fg); vbx(1.1, 0.06, 0.16, '#D0C8B8', wx, 1.12, 0.1, fg); }
    const c = abs(sin(hr)), s2 = abs(cos(hr)); const ex = W / 2 * s2 + D / 2 * c + 0.2, ez = W / 2 * c + D / 2 * s2 + 0.2; obBox('cottage', -6.2 - ex, 5.6 - ez, -6.2 + ex, 5.6 + ez, RH); S.props.cottage = { x: -6.2, z: 5.6, doorHeading: 135 }; }
  // FW: the far farmhouse (-24, 3.0, -78), kept below 3 deg: a toy-sized butter house with one lit window
  { const fy = max(3.0, ground64(-24, -78)); const fg = group(ST, -24, fy, -78, rad(10)); vbx(2.4, 0.7, 1.6, '#E8DCB0', 0, 0.35, 0, fg); const tri = new THREE.Shape(); tri.moveTo(-0.8, 0); tri.lineTo(0.8, 0); tri.lineTo(0, 0.5); tri.closePath(); const g = new THREE.ExtrudeGeometry(tri, { depth: 2.6, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(1.3, 0.7, 0); fg.add(mesh(paint(g, '#C98C96'), VCM, 0, 0, 0)); S.farmWin = vbx(0.26, 0.2, 0.02, '#FFE8B0', 0.5, 0.42, 0.81, fg, { mat: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) }); S.props.farmhouse = { x: -24, y: fy, z: -78 }; }
  // OW: the owl on BI1 (-5.8, 3.2, -2.4): soft cream-brown body, big drawn eyes, ear tufts, looks south at the cast
  { const ow = group(G, -5.8, 3.2, -2.4, rad(15)); ow.name = 'twinkle64_owl'; ow.add(mesh(lump(0.12, 2, [0.9, 1.1, 0.85], 91, (c, nx, ny) => c.set('#C9B8A0').lerp(col('#F4EEDD'), clamp(0.5 - 0.7 * ny + 0.3)), 0.05), VCM, 0, 0.12, 0)); const hd = group(ow, 0, 0.27, 0.01); hd.add(mesh(lump(0.095, 2, [1.1, 0.9, 0.9], 92, (c, nx, ny) => c.set('#D8C8B0').lerp(col('#F4EEDD'), clamp(0.5 + 0.5 * ny)), 0.04), VCM, 0, 0, 0));
    for (const s of [-1, 1]) { vball(0.05, '#F8F4E8', s * 0.045, 0.01, 0.075, hd, [1, 1, 0.5]); vball(0.028, '#2A2630', s * 0.045, 0.01, 0.092, hd, [1, 1, 0.4]); vball(0.009, '#FFFFFF', s * 0.052, 0.02, 0.1, hd); vmesh(new THREE.ConeGeometry(0.02, 0.06, 4), '#B8A890', s * 0.07, 0.1, 0, hd).rotation.z = -s * 0.25; }
    vmesh(new THREE.ConeGeometry(0.014, 0.03, 4), '#E8B85C', 0, -0.02, 0.1, hd).rotation.x = PI / 2; S.props.owl = { group: ow, head: hd, update: (t) => { hd.rotation.y = 0.35 * sin(t * 0.17) * smooth(sin(t * 0.07) * 3); } }; }
  // hill trees: 30 instanced round trees along the meadow ridge (z -58 .. -95), below 8 deg from the garden
  { const parts = []; const tr = new THREE.CylinderGeometry(0.1, 0.16, 1.4, 5); tr.translate(0, 0.7, 0); parts.push(paint(tr.toNonIndexed(), '#7A6A5C')); const cg = lump(1.0, 1, [1.2, 0.9, 1.2], 77, (c, nx, ny) => c.set('#78A468').lerp(col('#A8CC84'), clamp(0.5 + 0.5 * ny)), 0.16); cg.translate(0, 2.0, 0); parts.push(cg.toNonIndexed());
    const geo = mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; })); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)); const q = new THREE.Object3D(); const Rh = rnd(6412); const list = [];
    for (let i = 0; i < 30; i++) { const x = -70 + Rh() * 140, z = -58 - Rh() * 37; list.push([x, z, 1.8 + Rh() * 1.3]); }
    const im = new THREE.InstancedMesh(geo, VCM, list.length); im.name = 'twinkle64_hillTrees'; im.castShadow = false; im.receiveShadow = false; list.forEach(([x, z, s], i) => { const az = atan2(x, -z) * 180 / PI; const k = (az > -40 && az < 30) ? 0.8 : 1; q.position.set(x, ground64(x, z) - 0.1, z); q.rotation.set(0, Rh() * 6, 0); q.scale.setScalar(s * k); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col('#ffffff').lerp(col('#E4EEDC'), Rh())); }); im.instanceColor.needsUpdate = true; G.add(im); }

  // ---------------------------------------------------------------- bake the static kit; then ground cover (needs OBSTACLES complete): grass, flower beds, the closing flowers, the hollow, the meadow
  bake(ST, G, { lookX: 0, lookZ: -1.5, far: 25 });
  S.grass = buildGrass(G, ctx, 3200);
  const flora = createFlora(ctx);
  for (const [cx, cz, rx, rz, n] of [[-3.8, 1.6, 2.2, 1.6, 130], [3.6, 2.0, 2.4, 1.6, 140], [-3.4, -2.0, 1.4, 1.2, 70], [4.6, -0.6, 1.6, 1.6, 80], [-4.8, -4.0, 1.4, 0.8, 60], [5.0, -4.2, 1.4, 0.8, 60], [0.6, 3.6, 2.8, 1.4, 120], [-0.5, -6.2, 5.0, 1.0, 120]]) flora.drift(cx, cz, rx, rz, n);
  S.flowers = flora.finish(G);
  S.closing = buildClosingFlowers(G, ctx); S.props.FB = { group: group(G, 0, 0, -4.55), tops: S.closing.tops };
  S.hollow = buildHollow(G, ctx); S.props.FH = { x: HOLLOW.x, z: HOLLOW.z, a: HOLLOW.a, b: HOLLOW.b }; ob('fireflyHollow', HOLLOW.x, HOLLOW.z, 0.8, 0.7, { low: true, soft: true });
  S.meadow = buildMeadow(G, ctx);
  // all the little lights (fireflies, confetti, count lights, sparkles, motes, seeds, wishes, lantern, flower glow, moonbeam)
  S.lights = buildLights(G, { ground: ground64, seat: GRANNY_SEAT, closing: S.closing }); S.fireflies = S.lights.fireflies; S.seeds = S.lights.seeds; S.lantern = S.lights.lantern; S.props.lantern = S.lantern; S.props.FS = { c: S.lights.fireflies.FS.c, r: S.lights.fireflies.FS.r };
  obBox('lantern', -1.19, 0.15, -1.05, 0.29, 0.34, GRANNY_SEAT, { low: true });

  // ---------------------------------------------------------------- marks (PLAN.md section 5, exact) and anchors
  const mk = (x, z, h, extra = {}) => ({ x, z, h, y: ground64(x, z), ...extra });
  S.marks = {
    T0: mk(-1.10, -1.42, -13), A_T: mk(-1.85, -3.70, 10, { y: 0.01, hSing: 10 }), W1: mk(-0.30, -4.10, 80), B_T: mk(0.47, -3.93, -45), B_T2: mk(0.75, -3.45, 50), C_T: mk(2.10, -2.40, 137, { hAfter: 15 }), HOME1: mk(1.05, -0.50, 200), HOME2: mk(0.35, -0.18, 250),
    TS: mk(-0.45, -0.05, -15, { y: 0.045, recline: 10, backGap: 0.03 }), BS: mk(0.30, -0.08, -90, { y: 0.03 }), BB: mk(0.10, -3.55, 0, { y: 0.06, top: 0.09 }), C_B: mk(2.30, -1.95, 205), BUNNY_W1: mk(1.35, -2.10, 200), BUNNY_H1: mk(1.30, -0.20, 250), BUNNY_H2: mk(0.35, 0.15, 270),
    GB: { x: -1.04, y: GRANNY_SEAT, z: -0.15, h: 75, seat: GRANNY_SEAT, top: GRANNY_SEAT }, TC: { x: -0.95, y: GRANNY_SEAT + 0.02, z: 0.36, h: 0 }, HANDOVER: { x: -0.58, y: 0.50, z: 0.06, h: 0 }, LN: { x: -1.12, y: GRANNY_SEAT, z: 0.22, h: 0, knob: { x: -1.04, y: GRANNY_SEAT + 0.14, z: 0.22 } },
    LP_W: mk(-1.55, -0.95, 0), LP_E: mk(1.05, 0.75, 0), GATE: mk(-2.10, -5.0, 0), HY: mk(-1.30, -4.65, 0), FH: mk(HOLLOW.x, HOLLOW.z, 0), FS: { x: 2.95, y: 1.25, z: -3.40, h: 0 },
    F1: { x: COUNT[0].pos[0], y: COUNT[0].pos[1], z: COUNT[0].pos[2], h: 0 }, F2: { x: COUNT[1].pos[0], y: COUNT[1].pos[1], z: COUNT[1].pos[2], h: 0 }, F3: { x: COUNT[2].pos[0], y: COUNT[2].pos[1], z: COUNT[2].pos[2], h: 0 },
    OW: { x: -5.8, y: 3.2, z: -2.4, h: 15 }, HO: mk(-6.2, 5.6, 135), STAR: { x: STAR.x, y: STAR.y, z: STAR.z, h: 0 }, MOON: { x: MOON.x, y: MOON.y, z: MOON.z, h: 0 },
  };
  S.lamps = []; S.lightPools = []; S.LANES = LANES; S.PATHS = LANES; S.HOLLOW = HOLLOW;

  // ---------------------------------------------------------------- song time: everything that changes
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; const tv = V();
  S.update = (t) => {
    skyObj.update(t); S.lights.update(t); S.trees.update?.(t); S.closing.update(t); S.hollow.update(t); const sk = skyObj.state;
    // hills take the sky's brightness and a little of the horizon colour (aerial perspective)
    const mul = clamp(0.1 + lum(sk.horizon) * 1.0, 0.5, 0.95); ridges.forEach((r, i) => { r.m.material.color.setRGB(mul, mul, mul).lerp(sk.horizon, 0.08 + 0.1 * i); });
    // voile and hanging stars sway on the breeze (stronger in "Dancing where the breezes blow" 120.96-127)
    const br = 0.35 + 0.65 * (smooth((t - 120.96) / 1.0) * (1 - smooth((t - 127) / 1.5)));
    voiles.forEach((v, vi) => { const P = v.mesh.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = v.base[i * 3 + 1]; const k = (-y / 0.78); P.setZ(i, 0.025 * k * sin(t * 1.3 + y * 5 + v.ph) * br + 0.01 * sin(t * 0.7 + v.base[i * 3] * 9)); P.setX(i, v.base[i * 3] + 0.02 * k * sin(t * 0.9 + v.ph) * br); } P.needsUpdate = true; });
    woodStars.forEach((w) => { w.g.rotation.z = 0.06 * sin(t * 1.1 + w.ph) * br; w.g.rotation.x = 0.05 * sin(t * 0.8 + w.ph * 1.3) * br; });
    S.props.owl.update(t); S.props.clock.update(t);
    // lit windows: warm glass stays on, a touch dimmer in the outro; the far farmhouse glows a little
    S.winGlass.emissiveIntensity = 0.9 * (1 - 0.25 * smooth((t - CUES.outro) / 10));
    S.light = presetAt(t);
  };
  S.update(0);
  return S;
}
