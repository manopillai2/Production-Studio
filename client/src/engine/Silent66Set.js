// Episode 66 "Silent Night": the world of PLAN.md 1.5. Opt-in (setting.silent66). Zone A the limestone lamp shelter (mouth east), zone B the hill camp and ridge (north-east,
// y 3), zone C the path between them. Coordinates are PLAN.md's exactly: metres, y up, +x east, +z south; heading 0 faces +z, 90 = +x.
// buildSilent66(opts) -> { group, update(t, camera?), ground(x, z), OBSTACLES, props, marks, sky, lit(name, t), lightingAt(t), eye(camera), lights }.
//
// PROPS THE STAGE MAY HOLD (lantern, fleece, amaBasket, basket, manger, awningLoop): each is a named Group with named anchor children (userData.anchors = names).
// update() places lantern / fleece / amaBasket at their plan places by song time ONLY while prop.userData.held is false; a stage that carries one sets held = true and moves it.
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, rnd, M, tm, VCM, VCM2, mesh, vmesh, vcyl, vball, vrod, group, bake, paint, tubeGeo, lump, segDist, onBox, glowSprite, caveRockTex, hayMound, strands, STRAW_M, HAY_PAL } from './Silent66Tex.js';
import { createFlora, buildGrass, buildTrees, buildFarTrees } from './Silent66Flora.js';
import { buildSky, skyAt } from './Silent66Sky.js';
import { buildLights, lit, lightingAt } from './Silent66Lights.js';
import { buildWorld } from './Silent66World.js';

export { skyAt, lit, lightingAt };
const { PI, sin, cos, min, max, abs, hypot, floor, atan2, exp } = Math;
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ the path (zone C) and the terrain
export const PATH = [[10.0, 3.0, -19.0], [7.5, 2.1, -14.5], [5.6, 1.2, -9.5], [4.0, 0.4, -5.0], [2.6, 0, -1.0], [1.6, 0, 0.4]];
export const PATH_W = 2.6;
const PATH2 = PATH.map((p) => [p[0], p[2]]);
/** nearest point of the path: [distance, height there] */
function pathAt(x, z) {
  let best = 1e9, y = 0;
  for (let i = 1; i < PATH.length; i++) { const [ax, ay, az] = PATH[i - 1], [bx, by, bz] = PATH[i]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); const d = hypot(x - ax - dx * u, z - az - dz * u); if (d < best) { best = d; y = lerp(ay, by, u); } }
  return [best, y];
}
const boxDist = (x, z, x0, z0, x1, z1) => hypot(max(0, x0 - x, x - x1), max(0, z0 - z, z - z1));
export function ground66(x, z) {
  // the slope up to the camp in the north-east, a soft roll elsewhere (never on the flat places)
  let h = 3 * smooth((x - 1) / 8) * smooth((-z - 5) / 14);
  h += 0.22 * smooth((hypot(x - 4, z + 8) - 14) / 10) * (sin(x * 0.23 + 0.4) * cos(z * 0.19 - 0.8) + 0.5 * sin(x * 0.41 - z * 0.31));
  // the knoll under the second hero olive (PLAN: y 0.6)
  { const w = 1 - smooth((hypot(x - 8, z + 8) - 0.8) / 2.2); h = lerp(h, 0.6, w); }
  // the camp shelf, the flat shelter yard, then the path (it keeps its own levels)
  h = lerp(h, 3.0, 1 - smooth(boxDist(x, z, 9.6, -26, 19.2, -18.4) / 2.0));
  h = lerp(h, 0, 1 - smooth(boxDist(x, z, -4.6, -3.6, 3.8, 2.8) / 1.6));
  { const [d, y] = pathAt(x, z); h = lerp(h, y, 1 - smooth((d - 1.35) / 1.8)); }
  // the east ridge: flat crest strip x 22.35..22.75 at y 6 over z -27..-17, camp side 3 -> 6, far side falls to 4.2 at x 25.5 (hides the host before they climb)
  if (x > 19.4 && z > -36 && z < -7) {
    const ends = smooth((z + 36) / 6) * smooth((-7 - z) / 6);
    const crest = z < -25.6 ? 6 + 0.9 * smooth((-25.6 - z) / 3) : z > -18.4 ? 6 - 1.2 * smooth((z + 18.4) / 5) : 6;
    const u = clamp((x - 19.4) / 2.95);
    const prof = x < 22.35 ? lerp(3, crest, 1 - (1 - u) * (1 - u)) : x <= 22.75 ? crest : lerp(crest, 3.0, smooth((x - 22.75) / 4.6));
    h = lerp(h, max(h, prof), ends);
  }
  // beyond the places: the north rise, Bethlehem's terraced hill, the hamlet's rise and a far roll
  h += 6 * smooth((-z - 30) / 28);
  if (x > 26) { const b = 4.2 * smooth(1 - hypot((x - 42) / 15, (z - 22) / 13)); const f = b / 0.8 - floor(b / 0.8); h += 0.8 * (floor(b / 0.8) + smooth((f - 0.72) / 0.28)); }
  if (x < -18) h += 3.5 * smooth(1 - hypot((x + 33) / 12, (z - 11) / 12));
  { const r = hypot(x - 6, z + 10); if (r > 45) h += smooth((r - 45) / 40) * 2.2 * sin(x * 0.05 + 0.7) * sin(z * 0.045 - 0.3); }
  // the hillside the shelter is cut into (west of it)
  if (x < -4.7) h += 3.4 * smooth((-4.7 - x) / 2.8) * (1 - smooth((abs(z + 0.3) - 3.6) / 3.0)) * (1 - 0.45 * smooth((-9 - x) / 8));
  return h;
}

/** a grid surface fn(u, v) -> [x, y, z]; uv = [along u, along v] in metres; colour fn(c, x, y, z) */
function surf(nu, nv, fn, colorFn, uvFn) {
  const pos = [], uv = [], cc = [], idx = []; const c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; const p = fn(u, v); pos.push(p[0], p[1], p[2]); colorFn(c, p[0], p[1], p[2], u, v); cc.push(c.r, c.g, c.b); const t = uvFn ? uvFn(p, u, v) : [p[0] + p[2] * 0.7, p[1] + p[2] * 0.3]; uv.push(t[0], t[1]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** point on a polyline by length fraction */
function along(pts, s) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = clamp(s) * L[L.length - 1]; let i = 1; while (i < pts.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
  return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)];
}

// ------------------------------------------------------------------ marks (PLAN.md 1.5): { x, y, z, h } (h = heading in degrees; seats: y = seat top)
function makeMarks(seats) {
  const m = {}; const at = (id, x, z, h = 0, y = null) => { m[id] = { x, y: y ?? ground66(x, z), z, h }; };
  at('MB', -2.65, -0.15, 90, seats.MB); at('MG', -2.05, 0.55, 0, 0.5); at('MG_head', -2.05, 0.18, 0, 0.46); at('GS', -1.7, -0.8, -42, seats.GS); at('JL', -1.1, -2.45, 180, seats.JL);
  at('DK', -3.0, -1.9, 100, 0); at('SS', 3.2, 1.6, -95, seats.SS); at('G1', 0.8, 0.9, -95); at('G4', -2.85, 0.65, 90); at('TK', -1.55, 0.95, -90); at('AK', -1.55, 0.2, -90);
  at('GK', -0.85, 0.55, -90); at('JK', -0.6, -1.55, 215); at('LB', 0.9, 1.9, -100); at('DB', 1.9, 2.3, -110); at('GR', -2.6, 1.25, 90, 0);
  at('AT', 1.55, 2.35, 0, 1.05); at('LH', 1.52, -2.4, 0, 1.3); at('LS', -1.3, -2.75, 0, 0.95); at('LT', -1.3, -2.75, 0, 0.95); at('L2', -3.8, 1.4, 90, 1.2); at('AW', 1.6, 0.4, -90);
  at('DV1', 0.3, -0.6, 90, 2.72); at('DV2', 0.5, 0.1, 90, 2.72);
  at('HC', 14, -22, 0, 3); at('FR', 14.0, -22.0, 0, 3); at('BO', 12.2, -23.3, 0, 3); at('GC', 12.6, -22.8, 60, 3); at('TC', 13.15, -22.2, 80, 3); at('AC', 15.2, -23.0, -50, 3);
  at('AB', 15.75, -23.35, 0, 3); at('LC', 15.75, -22.45, -50, 3); at('BC', 14.9, -21.0, 200, 3); at('EW1', 16.6, -20.5, -120, 3); at('EW2', 17.3, -21.7, -90, 3); at('EW3', 11.0, -20.6, 60, 3);
  at('G2', 13.9, -19.7, 180, 3);
  PATH.slice(0, 5).forEach((p, i) => at('P' + (i + 1), p[0], p[2], -20, p[1]));
  [[22.4, -25], [22.7, -23], [22.7, -21], [22.4, -19]].forEach(([x, z], i) => { at('HA' + (i + 1), x, z, -90, 6); at('HS' + (i + 1), 25.5, z, -90); });
  m.ST = { x: -30, y: 18, z: 4, h: 0 };
  return m;
}

// ------------------------------------------------------------------ the set
/** opts.seats: measured seat tops { MB, GS, JL, SS } in metres (CHARACTERS' CAST.md); the plan's estimates by default */
export function buildSilent66(opts = {}) {
  const seats = { MB: 0.26, GS: 0.18, JL: 0.288, SS: 0.18, ...(opts.seats || {}) };
  const G = new THREE.Group(); G.name = 'silent66'; const R = rnd(66);
  const ST = new THREE.Group(); // static kit, merged by material at the end
  const S = { group: G, props: {}, OBSTACLES: [], marks: makeMarks(seats), ground: ground66, skyAt, lit, lightingAt, seats, PATH };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, y0: ground66(x, z), ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0 });

  const T = { rock: caveRockTex(), ground: TEX.groundTex(), wood: TEX.woodTex(41, [128, 116, 100]), weave: TEX.weaveTex(91), rug2: TEX.weaveTex(93, [[0.1, 0.18, '#D0788A'], [0.42, 0.12, '#8FAE86'], [0.7, 0.2, '#D0788A']]), cloth: TEX.weaveTex(94, [[0.84, 0.07, '#4E6FB8'], [0.93, 0.015, '#4E6FB8']]) };
  const rockMat = new THREE.MeshStandardMaterial({ map: T.rock, vertexColors: true, roughness: 0.98, side: THREE.DoubleSide });
  const stoneMat = new THREE.MeshStandardMaterial({ map: T.rock, vertexColors: true, roughness: 0.95 });
  // natural rock: blotches of base, crevice and highlight stone, moss near the mouth, darker toward the roof (no bands)
  const ROCK = { base: col('#8A7A68'), low: col('#5A4C40'), high: col('#B3A08A'), moss: col('#5E7A4A') };
  const rockC = (c, x, y, z) => {
    const n = 0.55 * sin(x * 3.1 + 1.7 * sin(y * 2.3 + z)) * sin(z * 2.7 - y * 3.3 + sin(x * 1.9)) + 0.45 * sin(x * 6.7 - y * 5.3 + z * 1.1 + 2) * sin(z * 6.1 + y * 4.7);
    c.copy(ROCK.base); if (n < -0.12) c.lerp(ROCK.low, min(1, (-n - 0.12) * 2.4)); else if (n > 0.14) c.lerp(ROCK.high, min(1, (n - 0.14) * 2.2));
    const m = sin(x * 4.3 + z * 3.1) * sin(y * 3.7 - z * 2.2 + 1) + 0.4 * sin(y * 8 + x * 5); if (x > -1.1 && m > 0.35) c.lerp(ROCK.moss, min(0.85, (m - 0.35) * 2.2) * smooth((x + 1.1) / 0.7));
    c.multiplyScalar(1 - 0.35 * clamp(y / 3.3));
  };
  const stone = (c, k = 1) => (cc) => cc.set(c).multiplyScalar(k);
  /** a rounded stone lump (vertex-coloured limestone) */
  const rock = (x, y, z, sx, sy, sz, seed, parent = ST, tint = '#8F7F6C', amp = 0.12) => mesh(lump(0.5, 2, [sx, sy, sz], seed, (c, nx, ny) => c.set(tint).multiplyScalar(0.9 + 0.14 * clamp(0.5 + 0.5 * ny)), amp), stoneMat, x, y, z, parent);

  // ---------------------------------------------------------------- sky, lights
  const sky = buildSky(G); S.sky = sky; S.star = sky.star;
  const lights = buildLights(G); S.lights = lights; S.eye = lights.eyeFrom;

  // ---------------------------------------------------------------- terrain: one vertex-coloured mesh, non-uniform grid (fine where people are)
  const axis = (stops) => { const out = [stops[0][0]]; for (let i = 0; i < stops.length - 1; i++) { const [a] = stops[i]; const [b] = stops[i + 1]; const n = Math.ceil((b - a) / stops[i][1]); for (let k = 1; k <= n; k++) out.push(a + (b - a) * k / n); } return out; };
  const XS = axis([[-200, 6], [-56, 1.6], [-12, 0.55], [30, 1.0], [60, 4], [200, 1]]), ZS = axis([[-200, 6], [-60, 1.6], [-32, 0.55], [8, 1.0], [40, 4], [200, 1]]);
  const terrainMat = new THREE.MeshStandardMaterial({ map: T.ground, vertexColors: true, roughness: 1, envMapIntensity: 0, emissive: '#FFF6EE', emissiveIntensity: 0 });
  {
    const GR = ['#94BE7C', '#A4C88A', '#84B272'].map(col), FIELDS = ['#8DB878', '#A9C884', '#7CAC74', '#BCCB8E', '#9ABE92'].map(col), HEDGE = col('#5F8A5C'), HAZE = col('#8E9CC8'), TERR = col('#B4A88E'), EARTH = col('#B8A07E'), ROCK = col('#BDB5A6'), tf = col('#000000');
    const hash = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5453; return q - floor(q); };
    const paintGround = (c, x, y, z) => {
      const n = 0.5 + 0.5 * sin(x * 0.45 + sin(z * 0.37) * 2) * sin(z * 0.41 - x * 0.19);
      c.copy(GR[0]).lerp(GR[1], n * 0.8).lerp(GR[2], smooth(0.5 + 0.5 * sin(x * 0.13 + z * 0.09)) * 0.5);
      const far = min(hypot(x, z), hypot(x - 14, z + 22), hypot(x - 6, z + 10));
      if (far > 17) { const u = x / 9 + 0.4 * sin(z / 15), v = z / 9 + 0.4 * sin(x / 19); const iu = floor(u), iv = floor(v); tf.copy(FIELDS[floor(hash(iu, iv) * FIELDS.length)]); const e = min(u - iu, 1 - (u - iu), v - iv, 1 - (v - iv)); if (e < 0.06) tf.lerp(HEDGE, 1 - e / 0.06); c.lerp(tf, smooth((far - 17) / 10)); }
      if (x > 26) { const b = 4.2 * smooth(1 - hypot((x - 42) / 15, (z - 22) / 13)); const f = b / 0.8 - floor(b / 0.8); if (b > 0.5 && f > 0.72) c.lerp(TERR, 0.8); }
      if (x > 20.6 && x < 25 && z > -30 && z < -14 && y > 4.2) c.lerp(ROCK, 0.35 * (0.5 + 0.5 * sin(x * 7 + z * 3) * sin(z * 5)));
      const [d] = pathAt(x, z); c.lerp(EARTH, 1 - smooth((d - 0.62) / 0.3));
      c.lerp(col('#B9B49A'), 0.6 * (1 - smooth((hypot(x - 14, z + 22) - 0.7) / 1.0)));
      c.lerp(HAZE, smooth((hypot(x, z) - 60) / 150) * 0.35);
    };
    const nx = XS.length - 1, nz = ZS.length - 1;
    const g = surf(nx, nz, (u, v) => { const x = XS[Math.round(u * nx)], z = ZS[Math.round(v * nz)]; let y = ground66(x, z); if (x > -4.3 && x < 0.55 && z > -3.1 && z < 3.1) y -= 0.02; return [x, y - 0.002, z]; }, paintGround, (p) => [p[0] / 2, p[2] / 2]);
    g.index.array.reverse(); g.computeVertexNormals(); // surf() winds this grid face-down: the ground was never drawn (preview v1 showed sky through it)
    const t = new THREE.Mesh(g, terrainMat); t.receiveShadow = true; t.name = 'silent66_terrain'; G.add(t);
  }
  const hillMats = [];
  const world = buildWorld(G, ground66, PATH); S.world = world;

  // ---------------------------------------------------------------- ZONE A: the shelter shell (RS). Footprint of the inner wall, mouth plane x 0, z -3..3
  const FOOT = [[0, -3], [-1.3, -2.97], [-2.6, -2.86], [-3.6, -2.42], [-4.15, -1.4], [-4.22, 0], [-4.15, 1.4], [-3.6, 2.42], [-2.6, 2.86], [-1.3, 2.97], [0, 3]];
  const ceilY = (x) => 2.7 + 0.4 * smooth(-x / 1.4);
  // outward relief in metres: 0.18 m swells (about 1 m across) plus 0.04 m of fine grain
  const bump = (x, y, z) => 0.18 * clamp(0.35 + sin(x * 4.6 + y * 2.1 + 1.3 * sin(z * 1.7)) * sin(z * 4.3 - y * 3.9 + x) + 0.4 * sin(y * 5.7 + x * 2.6 + z * 2.2)) + 0.04 * max(0, sin(x * 19 + y * 11) * sin(z * 17 - y * 15));
  const shell = (geo, name) => { const m = new THREE.Mesh(geo, rockMat); m.name = name; m.receiveShadow = true; m.castShadow = false; G.add(m); return m; };
  // walls: only ever bumped OUTWARD, so furnishings against them never sink in; calm behind the hangings and niches, closed at the roof and the mouth
  shell(surf(150, 34, (u, v) => { const [x, z] = along(FOOT, u); const y = v * (ceilY(x) - 0.3); const dx = x + 1.6, dz = z; const L = hypot(dx, dz) || 1; const furnished = x < -3.9 && abs(z) < 2.1 && y < 2.4 ? 0.3 : 1; const o = bump(x, y, z) * furnished * smooth(-x / 0.5) * smooth((1 - v) / 0.14); return [x + (dx / L) * o, y - (v === 0 ? 0.03 : 0), z + (dz / L) * o]; }, rockC), 'silent66_wall');
  shell(surf(72, 44, (u, v) => { const a = along(FOOT, u * 0.5), b = along(FOOT, 1 - u * 0.5); const x = lerp(a[0], b[0], v), z = lerp(a[1], b[1], v); const s = sin(PI * v); const y = ceilY(x) - 0.3 + 0.3 * Math.sqrt(max(0, s)) + (u > 0.02 && u < 0.98 ? bump(x, 3, z) * s : 0); return [x, y, z]; }, rockC), 'silent66_ceiling');
  // the mouth face: ring between the inner arch (x 0) and the outer outline; jambs splay back beyond |z| 3 (camera corridor C1)
  const IN = [[-3, 0], [-3, 2.4]]; for (let i = 1; i < 16; i++) { const v = i / 16; IN.push([-3 + 6 * v, 2.4 + 0.3 * Math.sqrt(sin(PI * v))]); } IN.push([3, 2.4], [3, 0]);
  const OUT = [[-4.15, -0.1], [-4.05, 1.4], [-3.85, 2.45], [-3.1, 3.02], [-1.8, 3.28], [0, 3.35], [1.8, 3.26], [3.1, 3.0], [3.85, 2.45], [4.05, 1.4], [4.15, -0.1]];
  const frontX = (z) => -0.6 * max(0, abs(z) - 3);
  shell(surf(64, 5, (u, v) => { const a = along(IN, u), b = along(OUT, u); const z = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v); const rough = sin(PI * v); return [frontX(z) - 0.02 + 0.08 * rough * sin(z * 5 + y * 4) - 0.1 * rough, y, z]; }, rockC), 'silent66_mouthFace');
  // the outer dome, running back into the hillside (overhang shoulder y 3.6 at x -3)
  shell(surf(48, 16, (u, v) => { const [z, y] = along(OUT, u); const x = lerp(frontX(z) - 0.02, -7.2, v); const swell = 1 + 0.1 * sin(PI * clamp(v * 1.35)); const n = v > 0 ? bump(x * 0.6, y * 0.7, z * 0.6) * sin(PI * v) : 0; const zz = z * (1 + 0.14 * v); return [x, y < 0 ? y : y * swell + n, zz + (z > 0 ? n : -n)]; }, rockC), 'silent66_outerRock');
  obBox('rockBack', -5.4, -4.2, -4.2, 4.2, 3.6); obBox('rockNorth', -4.2, -4.2, -0.4, -3.0, 3.6); obBox('rockSouth', -4.2, 3.0, -0.4, 4.2, 3.6);
  // strata ledges, boulders at the jambs and over the top, moss at the lip
  [[-0.9, 0.22, -4.5, 1.1, 0.75, 1.0], [-0.55, 0.14, -5.2, 0.8, 0.45, 0.7], [-1.4, 0.28, 4.55, 1.2, 0.95, 1.0], [-0.8, 0.12, 5.3, 0.7, 0.4, 0.8], [-3.2, 3.5, -1.8, 1.4, 0.55, 1.2], [-3.9, 3.55, 1.1, 1.7, 0.7, 1.4], [-5.6, 3.4, -0.6, 2.2, 1.0, 2.0], [-5.8, 2.4, 3.6, 1.8, 1.4, 1.6], [-5.8, 2.3, -3.8, 1.8, 1.4, 1.6]]
    .forEach(([x, y, z, sx, sy, sz], i) => rock(x, y, z, sx, sy, sz, 670 + i, ST, i % 2 ? '#7E6E5E' : '#8F7F6C'));
  ob('boulderN', -0.9, -4.5, 0.55, 0.6); ob('boulderS', -1.4, 4.55, 0.6, 0.75);
  for (let i = 0; i < 26; i++) { const u = 0.14 + 0.72 * (i / 25) + (R() - 0.5) * 0.02; const [z, y] = along(OUT, u); vball(0.09 + R() * 0.08, ['#6C9A56', '#7FAE62', '#5C8A50'][i % 3], frontX(z) - 0.16 - R() * 0.25, y + 0.015, z, ST, [1.3, 0.42, 1.6]); }
  // the dove perch: a small stone lip over the mouth, top y 2.72
  { const g = new THREE.BoxGeometry(0.62, 0.1, 1.42, 4, 1, 8); const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0) P.setX(i, P.getX(i) * 0.7 - 0.09); g.computeVertexNormals(); paint(g, '#8F7F6C'); mesh(g, stoneMat, 0.28, 2.67, -0.25, ST); }

  // floor: packed earth, darker along the walls
  const inner = [...FOOT, [0.02, 0]];
  { const g = surf(24, 60, (u, v) => { const a = along(FOOT, v * 0.5), b = along(FOOT, 1 - v * 0.5); const e = 1 + 0.07 * max(0, abs(u - 0.5) * 2 - 0.85) / 0.15; const z = lerp(a[1], b[1], u); return [lerp(a[0], b[0], u), 0.002, z * e]; },
      (c, x, y, z) => { const w = 1 - smooth(segDist(x, z, FOOT) / 0.4); c.set('#7A6650').multiplyScalar((0.95 + 0.09 * sin(x * 3 + z * 5) * sin(z * 2.3 - x)) * (1 - 0.3 * w)); }, (p) => [p[0], p[2]]);
    const f = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T.ground, vertexColors: true, roughness: 1, side: THREE.DoubleSide })); f.receiveShadow = true; f.name = 'silent66_floor'; G.add(f); }
  // thin loose straw in drifts over about a third of the floor, under 2 cm
  { const R2 = rnd(668); const q = []; const drift = (x, z) => sin(x * 2.6 + 1.4 * sin(z * 1.9)) * sin(z * 2.3 - 0.8 * x + 1) > 0.12 || segDist(x, z, FOOT) < 0.28;
    for (let tries = 0; q.length < 3000 && tries < 60000; tries++) { const x = -4.15 + R2() * 4.15, z = -2.9 + R2() * 5.8; const k = min(1, -x / 2.6); const half = x < -3.6 ? 2.4 - (-3.6 - x) * 1.9 : 2.97 - 0.55 * max(0, k - 0.62) / 0.38; if (abs(z) < half && drift(x, z)) q.push([x, z]); }
    let i = 0; const m = new THREE.Mesh(strands(q.length, 669, (r) => { const [x, z] = q[i++]; return [x, 0.006 + r() * 0.009, z, 0.13, PI / 2 + (r() - 0.5) * 0.08, r() * PI, PI / 2 * 0]; }, 0.003, HAY_PAL), STRAW_M);
    m.receiveShadow = true; m.name = 'silent66_floorStraw'; G.add(m); }
  const rugM = tm(T.rug2);
  const rug = (x, y, z, w, d, m, name) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const r = new THREE.Mesh(g, m); r.position.set(x, y, z); r.receiveShadow = true; r.name = name; G.add(r); for (const s of [-1, 1]) for (let k = 0; k < 22; k++) vrod([x + s * w / 2, y, z - d / 2 + d * (k + 0.5) / 22], [x + s * (w / 2 + 0.05), 0.004, z - d / 2 + d * (k + 0.5) / 22], 0.004, '#EFE6D2', ST, 3); };
  rug(-1.0, 0.019, -1.8, 1.2, 0.9, rugM, 'silent66_rug2');
  for (let i = 0; i < 270; i++) R(); // keeps the grass and flowers outside where they were (the old bedding drew these)
  // base boulders along the wall-floor seam, half bedded in the wall, never on a walk path or a place where someone is
  { const KEEP = [[[-1.3, -2.3], [0.3, -2.0], [1.4, -1.85]], [[0.3, -2.0], [-1.1, -2.45]], [[1.4, -1.85], [0, -2.3], [-1.7, -2.2], [-2.6, -1.1]], [[-1.6, 1.35], [-2.4, 1.3], [-2.55, 1.2]], [[-1.2, 1.9], [-2.75, 1.95]], [[-1.7, 1.75], [-3.05, 1.0]], [[-1.6, 1.5], [-2.55, 1.12]], [[-1.6, 1.62], [-2.3, 1.5], [-2.62, 0.68]], [[-1.6, 1.45], [-0.3, 1.4], [0.45, 2.0]]];
    const SPOTS = [[-2.65, -0.15, 0.55], [-2.05, 0.55, 0.6], [-3.05, -1.9, 0.75], [-1.1, -2.45, 0.6], [-3.0, 1.0, 0.35], [-2.75, 1.95, 0.45], [-3.45, 2.25, 0.5], [-3.87, 1.6, 0.2], [-2.05, -2.72, 0.2], [-3.92, -1.05, 0.25], [-3.95, 0.85, 0.2], [-1.3, -2.8, 0.3]];
    let n = 0; for (let i = 0; i < 46 && n < 14; i++) { const u = ((i * 0.381966) % 1) * 0.96 + 0.02; const [wx, wz] = along(FOOT, u); const r = 0.15 + 0.2 * ((i * 0.618) % 1); const dx = wx + 1.6, L = hypot(dx, wz) || 1; const x = wx + dx / L * 0.06, z = wz + wz / L * 0.06;
      if (KEEP.some((p) => segDist(x, z, p) < r + 0.28) || SPOTS.some(([a, b, q]) => hypot(x - a, z - b) < r + q) || S.OBSTACLES.some((o) => o.name.startsWith('seam') && hypot(x - o.x, z - o.z) < r + o.r)) continue;
      rock(x, r * 0.42, z, r * 2, r * 1.35, r * 1.8, 6700 + i, ST, i % 2 ? '#7E6E5E' : '#8F7F6C', 0.2); ob('seam' + n, x, z, r, r * 1.2); n++; } }
  // farm hay: a mound in the south-west corner with a pitchfork leaning on the wall, a spill under the rack
  G.add(hayMound({ x: -3.45, z: 2.2, rx: 0.45, rz: 0.36, h: 0.35, seed: 6721, n: 620, name: 'silent66_hayCorner' }).group);
  G.add(hayMound({ x: -3.2, z: -2.62, rx: 0.55, rz: 0.24, h: 0.11, seed: 6723, n: 380, name: 'silent66_haySpill' }).group);
  { const foot = [-3.55, 0.05, 1.98], head = [-3.95, 1.3, 2.12]; vrod(foot, head, 0.016, '#7A5A3A', ST, 8); vrod([-3.55, 0.09, 1.9], [-3.55, 0.09, 2.08], 0.012, '#6A6058', ST, 6); for (const dz of [-0.08, 0, 0.08]) vrod([-3.55, 0.09, 1.98 + dz], [-3.42, 0.005, 1.98 + dz * 1.1], 0.007, '#6A6058', ST, 5); }
  // stave bucket with iron bands, a tied sack, a coil of rope
  { const g = group(ST, -2.05, 0, -2.72); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; vmesh(new THREE.BoxGeometry(0.052, 0.24, 0.016), i % 2 ? '#7A5A3A' : '#6E5034', cos(a) * 0.11, 0.12, sin(a) * 0.11, g).rotation.y = PI / 2 - a; } for (const y of [0.05, 0.19]) { const t = vmesh(new THREE.TorusGeometry(0.118, 0.008, 6, 24), '#4A4A50', 0, y, 0, g); t.rotation.x = PI / 2; } vcyl(0.108, 0.108, 0.012, '#5A4430', 0, 0.01, 0, g, 16); ob('bucket', -2.05, -2.72, 0.14, 0.24); }
  { const sack = new THREE.LatheGeometry([[0, 0], [0.13, 0.01], [0.17, 0.09], [0.15, 0.24], [0.08, 0.32], [0.035, 0.35], [0.06, 0.4], [0.02, 0.41]].map(([a, b]) => new THREE.Vector2(a, b)), 18); vmesh(sack, '#C9B48A', -3.92, 0, -1.05, ST, VCM2); const t = vmesh(new THREE.TorusGeometry(0.042, 0.008, 6, 18), '#8A7456', -3.92, 0.352, -1.05, ST); t.rotation.x = PI / 2; ob('sack', -3.92, -1.05, 0.18, 0.4); }
  for (let i = 0; i < 4; i++) { const t = vmesh(new THREE.TorusGeometry(0.13 - 0.008 * i, 0.016, 6, 30), i % 2 ? '#B29C76' : '#C3AD88', -3.95 + 0.006 * i, 0.02 + i * 0.024, 0.85, ST); t.rotation.x = PI / 2; }

  // Mary's bench (MB): stone on two feet, sage linen cushion, top = seats.MB
  { const top = seats.MB; const g = group(ST, -2.65, 0, -0.15);
    for (const z of [-0.4, 0.4]) rock(0, (top - 0.09) / 2, z, 0.36, top - 0.07, 0.24, 681, g, '#7E6E5E', 0.06);
    vmesh(new THREE.BoxGeometry(0.42, 0.055, 1.1), '#8F7F6C', 0, top - 0.0675, 0, g, stoneMat);
    const cu = new THREE.BoxGeometry(0.4, 0.04, 1.04, 6, 2, 14); const P = cu.attributes.position; for (let i = 0; i < P.count; i++) { const ex = abs(P.getX(i)) / 0.2, ez = abs(P.getZ(i)) / 0.52; P.setY(i, P.getY(i) * (1 - 0.6 * max(ex ** 6, ez ** 10))); } cu.computeVertexNormals(); vmesh(cu, '#A9BC9C', 0, top - 0.02, 0, g);
    obBox('MB', -2.86, -0.7, -2.44, 0.4, top); }
  // Glory's stool, Joseph's ledge, the Star Stone
  { rock(-1.7, seats.GS / 2, -0.8, 0.4, seats.GS * 0.95, 0.4, 682, ST, '#7E6E5E', 0.03); vcyl(0.18, 0.19, 0.02, '#8F7F6C', -1.7, seats.GS - 0.01, -0.8, ST, 20); ob('GS', -1.7, -0.8, 0.2, seats.GS); }
  { rock(-1.1, seats.JL / 2 - 0.02, -2.62, 0.96, seats.JL, 0.62, 683, ST, '#7E6E5E', 0.04); vmesh(new THREE.BoxGeometry(0.9, 0.04, 0.4), '#8F7F6C', -1.1, seats.JL - 0.02, -2.45, ST, stoneMat); obBox('JL', -1.56, -2.97, -0.64, -2.25, seats.JL); }
  { rock(3.2, seats.SS / 2 - 0.02, 1.6, 0.55, seats.SS, 0.45, 684, ST, '#8F7F6C', 0.04); vmesh(new THREE.BoxGeometry(0.42, 0.02, 0.34), '#9C8C78', 3.2, seats.SS - 0.01, 1.6, ST, stoneMat); ob('SS', 3.2, 1.6, 0.28, seats.SS); }
  // lantern niche shelf (LS), its shallow alcove frame, and the rock ledge with the second lamp (L2)
  vmesh(new THREE.BoxGeometry(0.4, 0.05, 0.34), '#8F7F6C', -1.3, 0.925, -2.8, ST, stoneMat); for (const x of [-1.52, -1.08]) rock(x, 1.12, -2.93, 0.1, 0.42, 0.12, 685, ST, '#7E6E5E', 0.08);
  rock(-3.98, 1.13, 1.4, 0.5, 0.14, 0.55, 686, ST, '#8F7F6C', 0.06);
  const flameMat = new THREE.MeshBasicMaterial({ color: '#FFE2B0', toneMapped: false });
  const flames = []; const flame = (parent, x, y, z, s = 1) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.018 * s, 8, 6), flameMat); f.position.set(x, y, z); f.scale.set(1, 1.9, 1); f.name = 'silent66_flame'; parent.add(f); const gl = glowSprite(parent, x, y, z, 0.2 * s, '#FFD9A8', 0.35); gl.userData.noCollide = true; flames.push({ f, gl, s, ph: flames.length * 2.1 }); return f; };
  vcyl(0.06, 0.04, 0.045, '#B59A86', -3.8, 1.222, 1.4, ST, 14); vcyl(0.02, 0.016, 0.05, '#B59A86', -3.74, 1.235, 1.4, ST, 8).rotation.z = -1.2; flame(G, -3.72, 1.272, 1.4, 0.8);
  // water jar, folded blankets, a niche of bread: small life at the back
  { const jar = new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.15, 0.13], [0.13, 0.27], [0.06, 0.34], [0.075, 0.39], [0.066, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 22); vmesh(jar, '#B9A294', -3.87, 0, 1.6, ST, VCM2); ob('jar', -3.87, 1.6, 0.16, 0.4);
    ['#7E8FC4', '#EFE6D2', '#8FAE86'].forEach((c, i) => vball(0.2, c, -3.45, 0.36 + i * 0.055, 2.24, ST, [1.25, 0.2, 0.8])); ob('hayCorner', -3.45, 2.2, 0.42, 0.45); }

  // ---------------------------------------------------------------- awning (AW), lantern hook (LH), tie loop (AT)
  for (const z of [-2.4, 2.4]) { const g = tubeGeo([V(1.6, -0.02, z), V(1.612, 0.7, z), V(1.592, 1.45, z), V(1.6, 2.19, z)], (u) => 0.048 - 0.012 * u, (c, u, a) => c.set('#9C8E78').multiplyScalar(0.9 + 0.14 * sin(a * 3 + u * 20)), 10); mesh(g, VCM, 0, 0, 0, ST);
    for (const dx of [-0.22, 0.2]) rock(1.6 + dx * 0.4, 0.035, z + dx * 0.25, 0.2, 0.12, 0.18, 690, ST, '#C9C2B4'); vrod([1.6, 2.14, z], [2.25, 0.02, z + (z > 0 ? 0.45 : -0.45)], 0.006, '#D8CDB4', ST); ob(z < 0 ? 'poleN' : 'poleS', 1.6, z, 0.07, 2.19); }
  const clothMat = new THREE.MeshStandardMaterial({ map: T.cloth, color: '#F4EEE0', roughness: 0.95, side: THREE.DoubleSide, emissive: '#EFE6D2', emissiveIntensity: 0.06 });
  { const g = surf(8, 30, (u, v) => { const z = -2.4 + 4.8 * v; const x = lerp(0.02, 1.6, u); const y = lerp(2.6, 2.15, u) - 0.05 * sin(PI * v) * u - 0.03 * sin(PI * u) + 0.006 * sin(v * 37) * u; return [x, y, z]; }, (c) => c.set('#ffffff'), (p, u, v) => [v * 3, 1 - u]);
    g.deleteAttribute('color'); const m = new THREE.Mesh(g, clothMat); m.name = 'silent66_awning'; m.receiveShadow = true; G.add(m);
    for (let k = 0; k < 40; k++) { const v = (k + 0.5) / 40; const y = 2.15 - 0.05 * sin(PI * v) + 0.006 * sin(v * 37); vrod([1.6, y, -2.4 + 4.8 * v], [1.61, y - 0.045, -2.4 + 4.8 * v], 0.005, '#EFE6D2', ST, 3); } }
  // the hook: an iron arm from the north pole and a small crook at LH
  vrod([1.6, 1.33, -2.4], [1.52, 1.33, -2.4], 0.008, '#4A4A54', ST); { const h = vmesh(new THREE.TorusGeometry(0.02, 0.005, 6, 14, PI * 1.5), '#4A4A54', 1.52, 1.31, -2.4, ST); h.rotation.z = PI * 0.75; }
  const loop = group(G, 1.55, 1.05, 2.35); loop.name = 'silent66_awningLoop';
  { vmesh(new THREE.TorusGeometry(0.04, 0.011, 8, 18), '#D8CDB4', 0, 0, 0, loop).rotation.y = PI / 2; vrod([0.05, 0.035, 0.05], [0.05, 1.1, 0.05], 0.01, '#EFE6D2', loop); vrod([0, 0.04, 0], [0.05, 0.06, 0.05], 0.01, '#EFE6D2', loop);
    const a = new THREE.Object3D(); a.name = 'grip'; loop.add(a); loop.userData.anchors = ['grip']; S.props.awningLoop = loop; }

  // ---------------------------------------------------------------- named props
  const anchor = (parent, name, x, y, z) => { const a = new THREE.Object3D(); a.name = name; a.position.set(x, y, z); parent.add(a); (parent.userData.anchors ||= []).push(name); return a; };
  const prop = (name, x, y, z) => { const g = group(G, x, y, z); g.name = 'silent66_' + name; g.userData.held = false; S.props[name] = g; return g; };
  const bakeInto = (g, src) => bake(src, g, { lookX: 0, lookZ: 0, far: 1e9 });

  // lantern (LT): origin = centre of the base; 0.16 x 0.16 x 0.26 plus a bail whose top is y 0.335
  { const g = prop('lantern', -1.3, 0.95, -2.75); const k = new THREE.Group(); const tin = '#8E939C';
    vmesh(new THREE.BoxGeometry(0.16, 0.022, 0.16), tin, 0, 0.011, 0, k); vmesh(new THREE.BoxGeometry(0.16, 0.014, 0.16), tin, 0, 0.19, 0, k);
    for (const sx of [-0.072, 0.072]) for (const sz of [-0.072, 0.072]) vcyl(0.007, 0.007, 0.17, tin, sx, 0.105, sz, k, 8);
    vmesh(new THREE.ConeGeometry(0.108, 0.06, 4), tin, 0, 0.227, 0, k).rotation.y = PI / 4; vcyl(0.022, 0.03, 0.022, tin, 0, 0.266, 0, k, 10);
    for (let f = 0; f < 4; f++) { const s = group(k, 0, 0.1, 0, f * PI / 2); vrod([-0.07, 0, 0.074], [0.07, 0, 0.074], 0.003, tin, s); vrod([0, -0.085, 0.074], [0, 0.085, 0.074], 0.003, tin, s); }
    vmesh(new THREE.TorusGeometry(0.06, 0.005, 6, 20, PI), '#5A5E68', 0, 0.272, 0, k);
    vcyl(0.016, 0.018, 0.05, '#EFE6D2', 0, 0.047, 0, k, 10); bakeInto(g, k);
    const glass = new THREE.MeshStandardMaterial({ color: '#FFF4E4', transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false, emissive: '#FFD9A8', emissiveIntensity: 0.8 });
    const gm = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.166, 0.136), glass); gm.position.y = 0.105; gm.name = 'silent66_lanternGlass'; g.add(gm); S.lanternGlass = glass;
    flame(g, 0, 0.092, 0); anchor(g, 'base', 0, 0, 0); anchor(g, 'bail', 0, 0.332, 0); }

  // the manger (MG): a rough-hewn stone feeding trough, 0.55 x 1.0 x 0.38, long axis z; loose hay heaped round the basket and spilling down the front
  { const g = group(ST, -2.05, 0, 0.55);
    // a hewn block: faces roughened outward only (nx, ny, nz = the side that may move), so nothing pushes into the basket
    const hewn = (w, h, d, x, y, z, out, seed) => { const b = new THREE.BoxGeometry(w, h, d, max(2, Math.round(w / 0.05)), max(2, Math.round(h / 0.05)), max(2, Math.round(d / 0.05))); const P = b.attributes.position; const cc = new Float32Array(P.count * 3); const c = new THREE.Color();
      for (let i = 0; i < P.count; i++) { let px = P.getX(i), py = P.getY(i), pz = P.getZ(i); const wx = px + x, wy = py + y, wz = pz + z; const n = max(0, sin(wx * 23 + wy * 17 + seed) * sin(wz * 19 - wy * 13) + 0.6 * sin(wx * 41 + wz * 37 + wy * 29)); const e = 0.016 * n;
        if (out[0] && Math.sign(px) === out[0]) px += out[0] * e; if (out[2] && Math.sign(pz) === out[2]) pz += out[2] * e; if (py > 0) py -= 0.008 * n; P.setXYZ(i, px, py, pz);
        const m = sin(wx * 9 + wz * 7 + seed) * sin(wy * 11 - wz * 5); c.set('#8A7A68'); if (m < -0.2) c.lerp(col('#5A4C40'), min(1, -m - 0.2) * 1.4); else if (m > 0.25) c.lerp(col('#B3A08A'), min(1, m - 0.25) * 1.5); cc.set([c.r, c.g, c.b], i * 3); }
      b.setAttribute('color', new THREE.BufferAttribute(cc, 3)); b.computeVertexNormals(); mesh(b, stoneMat, x, y, z, g); };
    for (const sx of [-1, 1]) hewn(0.045, 0.24, 1.0, sx * 0.2525, 0.26, 0, [sx, 0, 0], 3 + sx);
    for (const sz of [-1, 1]) hewn(0.462, 0.24, 0.045, 0, 0.26, sz * 0.4775, [0, 0, sz], 7 + sz);
    hewn(0.53, 0.06, 0.98, 0, 0.125, 0, [0, 0, 0], 11);
    for (const z of [-0.31, 0.31]) rock(0, 0.052, z, 0.42, 0.12, 0.24, 691, g, '#7E6E5E', 0.12);
    obBox('MG', -2.33, 0.045, -1.77, 1.055, 0.38); S.props.manger = group(G, -2.05, 0, 0.55); S.props.manger.name = 'silent66_manger'; anchor(S.props.manger, 'rimEast', 0.26, 0.38, 0); anchor(S.props.manger, 'rimWest', -0.26, 0.38, 0); }
  // cream cloth lining under the basket, one corner folded over the north end
  { const se = (a, r) => { const ca = cos(a), sa = sin(a); return [Math.sign(ca) * abs(ca) ** 0.5 * r, Math.sign(sa) * abs(sa) ** 0.5 * r]; };
    const g = surf(48, 4, (u, v) => { const [a, b] = se(u * PI * 2, 1); return [-2.05 + a * lerp(0.15, 0.228, v), lerp(0.29, 0.355, v * v) + 0.006 * sin(u * 60) * v, 0.55 + b * lerp(0.33, 0.45, v)]; }, (c) => c.set('#F1ECE0'));
    const m = new THREE.Mesh(g, VCM2); m.name = 'silent66_lining'; m.receiveShadow = true; G.add(m);
    const f = surf(8, 6, (u, v) => { const x = -2.14 + 0.22 * u + 0.02 * v; const k = clamp(v / 0.4); const z = 0.11 - 0.078 * k - (v > 0.4 ? 0.004 * sin(u * 16) : 0); const y = v <= 0.4 ? lerp(0.37, 0.392, k) : 0.392 - (v - 0.4) * (0.13 + 0.05 * sin(PI * u)); return [x, y, z]; }, (c) => c.set('#EDE6D6'));
    const fm = new THREE.Mesh(f, VCM2); fm.name = 'silent66_liningFold'; fm.receiveShadow = true; G.add(fm); }
  // hay in the trough (up to 8 cm over the stone rim, outside the basket), trailing down the front and onto the floor
  { const out = (x, z) => (abs(x + 2.05) / 0.222) ** 2.5 + (abs(z - 0.55) / 0.43) ** 2.5 > 1.02; const q = new THREE.Quaternion(), e = new THREE.Euler(), d = V(), UPV = V(0, 1, 0);
    const aim = (dx, dy, dz) => { e.setFromQuaternion(q.setFromUnitVectors(UPV, d.set(dx, dy, dz).normalize())); return [e.x, e.y, e.z]; };
    const heap = new THREE.Mesh(strands(900, 6731, (r) => { let x, z; do { x = -2.05 + (r() - 0.5) * 0.53; z = 0.55 + (r() - 0.5) * 0.98; } while (!out(x, z)); const a = r() * PI * 2; const y = 0.355 + r() * 0.09 + 0.012 * sin(x * 31 + z * 23); const along = abs(x + 2.05) > 0.18 ? [(r() - 0.5) * 0.4, (r() - 0.5) * 0.5, 1] : [cos(a), (r() - 0.5) * 0.4, sin(a)]; return [x, y, z, 0.11, ...aim(...along)]; }, 0.0034, HAY_PAL), STRAW_M);
    const spill = new THREE.Mesh(strands(420, 6733, (r) => { const u = r(); const z = 0.55 + (r() - 0.5) * 0.9 * (1 - 0.35 * u); const thick = 1 - abs(z - 0.55) / 0.55; const x = -1.758 + r() * 0.035 + 0.03 * (1 - u) * thick; return [x, 0.4 - u * u * 0.34 * thick - r() * 0.03, z, 0.1, ...aim(0.25 + r() * 0.3, -1, (r() - 0.5) * 0.9)]; }, 0.0034, HAY_PAL), STRAW_M);
    heap.name = 'silent66_mangerHay'; spill.name = 'silent66_mangerSpill'; heap.receiveShadow = spill.receiveShadow = true; G.add(heap, spill);
    G.add(hayMound({ x: -1.72, z: 0.55, rx: 0.17, rz: 0.5, h: 0.07, seed: 6735, n: 300, len: 0.13, name: 'silent66_mangerFloorHay' }).group); }

  // the willow basket in the manger: 0.85 long (z) x 0.44, rim 0.50; fleece pad and pale-blue linen. Origin = centre of the rim plane's footprint at y 0
  { const g = prop('basket', -2.05, 0, 0.55); const k = new THREE.Group(); const RX = 0.205, RZ = 0.41, y0 = 0.3, y1 = 0.49;
    const ring = (y, s, rr, c, wob, ph) => { const pts = []; for (let i = 0; i <= 84; i++) { const a = i / 84 * PI * 2; const w = 1 + wob * sin(a * 24 + ph); const ca = cos(a), sa = sin(a); pts.push(V(Math.sign(ca) * abs(ca) ** 0.8 * RX * s * w, y, Math.sign(sa) * abs(sa) ** 0.8 * RZ * s * w)); } mesh(tubeGeo(pts, () => rr, (cc, u) => cc.set(c).multiplyScalar(0.92 + 0.14 * sin(u * 150)), 6), VCM, 0, 0, 0, k); };
    for (let i = 0; i < 9; i++) { const u = i / 8; ring(y0 + (y1 - y0) * u, 0.86 + 0.14 * u, 0.012, i % 2 ? '#C3AD88' : '#D2BF9C', 0.035, i % 2 ? PI : 0); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, ca = cos(a), sa = sin(a); const p = (s, y) => [Math.sign(ca) * abs(ca) ** 0.8 * RX * s, y, Math.sign(sa) * abs(sa) ** 0.8 * RZ * s]; vrod(p(0.86, y0 - 0.01), p(1.0, y1), 0.006, '#AE976F', k, 5); }
    ring(y1 + 0.004, 1.02, 0.017, '#CBB58F', 0.02, 0); ring(y1 + 0.006, 1.02, 0.012, '#B29C76', 0.028, PI);
    { const b = new THREE.CylinderGeometry(1, 0.96, 0.02, 40); b.scale(RX * 0.88, 1, RZ * 0.88); vmesh(b, '#B8A27C', 0, y0, 0, k); }
    for (const [sy, sx, sz, c, seed] of [[0.33, 0.37, 0.75, '#F1ECE0', 1], [0.355, 0.33, 0.68, '#CBDCF0', 2]]) { const pad = new THREE.SphereGeometry(0.5, 32, 14); pad.scale(sx, 0.075, sz); paint(pad, c); vmesh(pad, c, 0, sy + (seed - 1) * 0.008, 0, k); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; vball(0.018 + R() * 0.008, '#F6F1E6', cos(a) * 0.168, 0.378 + R() * 0.008, sin(a) * 0.34, k); }
    bakeInto(g, k); anchor(g, 'gripN', 0, y1, -RZ); anchor(g, 'gripS', 0, y1, RZ); anchor(g, 'head', 0, 0.4, -0.37); anchor(g, 'legs', 0, 0.42, 0.17); }
  // the baby's soft halo: a flat disc on the lining under and behind the head (never in front of the face)
  const haloMat = new THREE.MeshBasicMaterial({ map: TEX.glowTex(), color: '#FFFDF4', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), haloMat); halo.rotation.x = -PI / 2; halo.position.set(-2.05, 0.405, 0.18); halo.name = 'silent66_halo'; halo.userData.noCollide = true; G.add(halo); S.props.halo = halo;

  // Ama's gift: the folded fleece 0.42 x 0.30 x 0.03, curl tufts, rose blanket stitch. Origin = centre of its underside
  { const g = prop('fleece', 15.75, 3.045, -23.35); const k = new THREE.Group(); const b = new THREE.BoxGeometry(0.42, 0.024, 0.3, 12, 2, 10); const P = b.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, P.getY(i) * (1 - 0.5 * max((abs(x) / 0.21) ** 8, (abs(z) / 0.15) ** 8))); } b.computeVertexNormals(); vmesh(b, '#F6F1E6', 0, 0.013, 0, k);
    for (let i = 0; i < 130; i++) vball(0.009 + R() * 0.006, i % 4 ? '#F6F1E6' : '#EDE7D8', (R() - 0.5) * 0.38, 0.024, (R() - 0.5) * 0.26, k, [1, 0.6, 1], 7, 5);
    for (let i = 0; i < 44; i++) { const per = i / 44 * 1.44; let x, z; if (per < 0.42) { x = -0.21 + per; z = -0.15; } else if (per < 0.72) { x = 0.21; z = -0.15 + per - 0.42; } else if (per < 1.14) { x = 0.21 - (per - 0.72); z = 0.15; } else { x = -0.21; z = 0.15 - (per - 1.14); } vrod([x * 1.005, 0.006, z * 1.005], [x * 0.95, 0.02, z * 0.95], 0.003, '#E8A7A0', k, 4); }
    bakeInto(g, k); anchor(g, 'gripL', -0.19, 0.012, 0); anchor(g, 'gripR', 0.19, 0.012, 0); }
  // Ama's small willow basket: 0.26 across, 0.12 deep, handle arch 0.14. Origin = centre of its base
  { const g = prop('amaBasket', 15.75, 3.0, -23.35); const k = new THREE.Group();
    for (let i = 0; i < 7; i++) { const u = i / 6; const t = vmesh(new THREE.TorusGeometry(0.1 + 0.03 * u, 0.0095, 6, 36), i % 2 ? '#BFA880' : '#D2BF9C', 0, 0.012 + 0.108 * u, 0, k); t.rotation.x = PI / 2; t.rotation.z = i * 0.2; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; vrod([cos(a) * 0.1, 0.005, sin(a) * 0.1], [cos(a) * 0.132, 0.122, sin(a) * 0.132], 0.005, '#A8916A', k, 5); }
    vcyl(0.104, 0.1, 0.014, '#B29C76', 0, 0.009, 0, k, 28); const h = vmesh(new THREE.TorusGeometry(0.135, 0.01, 7, 30, PI), '#B8A27C', 0, 0.12, 0, k); h.scale.y = 1.04;
    bakeInto(g, k); anchor(g, 'handle', 0, 0.26, 0); anchor(g, 'bed', 0, 0.03, 0); }

  // ---------------------------------------------------------------- ZONE B: the hill camp
  // the small fire: a stone ring, pale embers and two little flames
  for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; rock(14 + cos(a) * 0.27, 3.035, -22 + sin(a) * 0.27, 0.16, 0.12, 0.14, 700 + i, ST, i % 2 ? '#C4BDB0' : '#B6B0A6', 0.14); }
  for (let i = 0; i < 4; i++) vrod([14 - 0.18 * cos(i * 0.8), 3.04, -22 - 0.18 * sin(i * 0.8)], [14 + 0.18 * cos(i * 0.8), 3.06, -22 + 0.18 * sin(i * 0.8)], 0.028, '#7A6E62', ST, 7);
  const ember = new THREE.MeshBasicMaterial({ color: '#FFB98A', toneMapped: false }); for (let i = 0; i < 14; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018 + R() * 0.012, 6, 4), ember); e.position.set(14 + (R() - 0.5) * 0.26, 3.045, -22 + (R() - 0.5) * 0.26); e.name = 'silent66_ember'; G.add(e); }
  flame(G, 13.97, 3.11, -22.02, 1.5); flame(G, 14.06, 3.09, -21.96, 1.1); ob('FR', 14, -22, 0.36, 0.2);
  // Grandpa's boulder with his crook, Ama's sheepskin
  rock(12.2, 3.34, -23.3, 1.1, 0.8, 0.9, 712, ST, '#C9C3B6', 0.14); ob('BO', 12.2, -23.3, 0.52, 0.8);
  { const k = group(ST, 11.72, 3.0, -22.92); const pts = [V(-0.14, 0, 0.06), V(-0.02, 0.55, 0), V(0.1, 1.08, -0.08), V(0.13, 1.2, -0.1), V(0.2, 1.24, -0.11), V(0.26, 1.18, -0.11), V(0.25, 1.1, -0.11)]; mesh(tubeGeo(pts, () => 0.018, (c, u) => c.set('#A08C70').multiplyScalar(0.9 + 0.2 * u), 8), VCM, 0, 0, 0, k); }
  { const g = new THREE.CircleGeometry(0.45, 40); const P = g.attributes.position; for (let i = 1; i < P.count; i++) { const a = atan2(P.getY(i), P.getX(i)); const w = 1 + 0.09 * sin(a * 7) + 0.05 * sin(a * 17); P.setXY(i, P.getX(i) * w, P.getY(i) * w * 0.67); } g.rotateX(-PI / 2); paint(g, '#E9E3D5'); const m = new THREE.Mesh(g, VCM2); m.position.set(15.2, 3.012, -23.0); m.receiveShadow = true; m.name = 'silent66_sheepskin'; G.add(m);
    for (let i = 0; i < 150; i++) { const a = R() * PI * 2, d = Math.sqrt(R()); vball(0.022 + R() * 0.012, i % 3 ? '#EFEADD' : '#E2DCCD', 15.2 + cos(a) * d * 0.42, 3.008, -23.0 + sin(a) * d * 0.28, ST, [1, 0.45, 1], 7, 5); } }
  // ---------------------------------------------------------------- trees (ep 63 bark and leaf-card trees), then ground cover
  const free = (x, z, m = 0.1) => {
    if (onBox(x, z, -5.2 - m, -4.2 - m, 0.7 + m, 4.2 + m)) return false; // the shelter and its floor
    if (pathAt(x, z)[0] < PATH_W / 2 + m - 0.1) return false;
    for (const o of S.OBSTACLES) { if (o.r != null) { if (hypot(x - o.x, z - o.z) < o.r + m) return false; } else if (onBox(x, z, o.x0 - m, o.z0 - m, o.x1 + m, o.z1 + m)) return false; }
    if (hypot(x - 14, z + 22) < 0.45 + m || onBox(x, z, 14.75, -23.35, 15.65, -22.65)) return false; // fire, sheepskin
    return true;
  };
  const stand = Object.entries(S.marks).filter(([k]) => !['ST', 'HC', 'MG', 'MG_head', 'AT', 'LH', 'LS', 'LT', 'L2', 'DV1', 'DV2', 'AW'].includes(k)).map(([, q]) => [q.x, q.z]);
  const nearMark = (x, z) => { let d = 1e9; for (const [a, b] of stand) d = min(d, hypot(x - a, z - b)); return d; };
  const cap = (x, z) => (nearMark(x, z) < 0.8 || pathAt(x, z)[0] < 1.8 ? 0.12 : 0.34);
  const ctx = { ground: ground66, ob, obBox, free, laneDist: (x, z) => pathAt(x, z)[0], R, cap };
  const trees = buildTrees(G, ctx); S.trees = trees;
  // round-crown far trees on the valley sides; never in the east dawn window from the shelter, nor on the camp -> shelter sight line, nor behind the host
  const spots = []; { const kinds = [['olive', 0], ['olive', 0], ['lime', 0], ['pine', 0], ['birch', 1], ['rowan', 0]]; let tries = 0;
    while (spots.length < 300 && tries++ < 12000) { const x = -55 + R() * 125, z = -68 + R() * 120;
      if (x > -11 && x < 29 && z > -31 && z < 11) continue; if (x > 2 && z > -6 - 0.45 * x && z < 5) continue; if (hypot(x - 42, z - 22) < 15 || hypot(x + 33, z - 11) < 9 || hypot(x - 16.2, z + 29) < 4) continue; if (x > 19 && z > -36 && z < -8) continue; if (segDist(x, z, [[0, 0], [14, -22]]) < 6) continue;
      const k = kinds[floor(R() * kinds.length)]; spots.push([x, z, 0.65 + R() * 0.5, k[0], k[1]]); } }
  S.farTrees = buildFarTrees(G, ctx, spots);
  // grass: one instanced mesh per zone (frustum culled), short around every mark
  const grassScale = (x, z) => (nearMark(x, z) < 0.8 ? [0.35, 0.55] : pathAt(x, z)[0] < 1.8 ? [0.5, 0.75] : [0.75, 1.35]);
  const grassCtx = { ground: ground66, free, R };
  const grasses = [
    buildGrass(G, grassCtx, 9000, [[0.6, -6, 9, 10, 3], [-12, 4.2, 9, 14, 1], [-12, -12, 1, -4.2, 1], [9, -6, 18, 10, 0.4]], grassScale),
    buildGrass(G, grassCtx, 13000, [[9, -27, 20, -17, 3], [19, -28, 23, -16, 2.5], [6, -30, 24, -13, 0.6]], grassScale),
    buildGrass(G, grassCtx, 5000, [[1, -19, 13, -5, 1]], grassScale),
  ];
  grasses.forEach((g, i) => { g.mesh.name = 'silent66_grass' + i; g.mesh.computeBoundingSphere(); g.mesh.frustumCulled = true; });
  const flora = createFlora(ctx);
  // flowers at the Star Stone's foot, along the yard and path, drifts at the camp
  flora.drift(3.35, 1.75, 0.75, 0.65, 90, ['daisy', 'cornflower', 'lilac'], 0.06, 0.14); flora.drift(2.6, 3.6, 1.8, 1.0, 150, ['daisy', 'clover'], 0.08, 0.24); flora.drift(3.6, -3.2, 1.0, 1.6, 90, ['clover', 'daisy', 'lilac']);
  flora.drift(-1.0, 6.2, 3.0, 1.4, 180, ['daisy', 'cornflower', 'clover']); flora.drift(10.5, -24.6, 1.8, 1.2, 90, ['daisy', 'clover']); flora.drift(17.6, -24.0, 1.8, 2.0, 130, ['daisy', 'lilac', 'clover']);
  flora.drift(11.5, -17.2, 2.0, 1.2, 100, ['clover', 'daisy', 'cornflower']); flora.drift(20.6, -21, 1.4, 4.5, 140, ['daisy', 'clover']); flora.drift(5.5, -13.5, 1.4, 2.5, 100, ['cornflower', 'daisy', 'lilac']);
  flora.scatter('daisy', -10, -20, 26, 14, 420, 0.07, 0.24); flora.scatter('clover', 0, -30, 24, 4, 380, 0.05, 0.18); flora.scatter('lilac', -12, 3, 12, 16, 120, 0.12, 0.3);
  S.flora = flora.finish(G); // at night the flower heads take only the moon light (no glow)
  bake(ST, G, { lookX: 5, lookZ: -10, far: 40 });

  // ---------------------------------------------------------------- update: a pure function of song time
  const place = (p, x, y, z, ry = 0) => { p.position.set(x, y, z); p.rotation.set(0, ry, 0); };
  S.update = (t, camera) => {
    sky.update(t); world.update(t); trees.update(t); grasses[0].update(t); S.flora.update?.(t);
    const L = S.props.lantern, F = S.props.fleece, B = S.props.amaBasket;
    if (!L.userData.held) { if (t < 10.8) place(L, -1.3, 0.95, -2.75); else place(L, 1.52, 1.3 - 0.332, -2.4); }
    if (!B.userData.held) { if (t < 86.04) place(B, 15.75, 3.0, -23.35); else place(B, -1.15, 0.0, -0.2); }
    if (!F.userData.held) { if (t < 86.04) place(F, 15.75, 3.045, -23.35, 0.2); else if (t < 133.2) place(F, -1.15, 0.045, -0.2, 0.2); else place(F, -2.05, 0.475, 0.72, PI / 2); }
    B.visible = t < 86.04 || t > 103; F.visible = B.visible || t >= 130.6; // off screen on the way down (the stage holds them when seen)
    lights.update(t, L);
    S.lanternGlass.emissiveIntensity = lit('lampGlass', t);
    for (const f of flames) { const k = 1 + 0.12 * sin(t * 9.3 + f.ph) + 0.07 * sin(t * 14.7 + f.ph * 2); f.f.scale.set(1, 1.9 * k, 1); f.gl.material.opacity = 0.3 * k; }
    haloMat.opacity = t < 106 ? 0 : lit('halo', t); halo.visible = t >= 106;
    const fl = lit('firstLight', t); for (const m of hillMats) m.emissiveIntensity = fl * 0.5; terrainMat.emissiveIntensity = 0.03 * fl; 
    if (camera) lights.eyeFrom(camera);
  };
  S.update(0);
  return S;
}
