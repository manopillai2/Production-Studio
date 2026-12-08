// Santa9 home (PLAN-V7 "Home + door"): a bigger, warm two-storey house with a real interior, a porch, a window with frost on
// the glass and a door that opens outward as a pure function of song time (26.0-26.7 s).
// Front face z = -1.0; window x -10.62..-9.34 (y 0.56-1.72); door clear opening x -9.1..-8.0 (1.1 m), hinged on the WEST post,
// the open leaf lies at x -9.1 from z -1.0 to +0.1. Room (outer) x -11.8..-7.4, z -1.0..-4.2, ceiling 2.6 m.
import * as THREE from 'three';
import { Batch, Frame, rnd, ease, ramp, glowSprite, pool, glowTex, V } from './Santa9Set-batch.js';
import { frostTexture, starWallpaper, oakPlanks, knitStripes, ovalRug, pictureArt } from './santa9-textures.js';

const { PI, sin, cos, min, max } = Math;
export const HOME = { x0: -11.8, x1: -7.4, zf: -1.0, zb: -4.2, wall: 0.2, h: 2.6, win: { a: -10.62, b: -9.34, lo: 0.56, hi: 1.72 }, door: { a: -9.1, b: -8.0, hi: 2.1, hinge: [-9.1, -1.0] }, fireAt: [-10.2, -4.1], chimney: [-10.2, -3.8] };
export const DOOR_RAMP = [26.0, 26.7];
/** door opening 0 (shut) .. 1 (open), smoothstep over 26.0-26.7 s; a pure function of song time */
export const doorOpenAt = (t) => ease((t - DOOR_RAMP[0]) / (DOOR_RAMP[1] - DOOR_RAMP[0]));

const CREAM = '#F6E7CC';
/** opt-in switch for later versions (default = the V9 home unchanged) */
export const HOME_OPT = { candleX: -9.6 };

function snowflakeTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.fillStyle = 'rgba(255,255,255,0.95)'; g.lineCap = 'round';
  const flake = (x, y, r, k) => { g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * r, y + sin(a) * r); g.stroke(); for (const f of [0.55, 0.8]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + cos(a) * r * f, y + sin(a) * r * f); g.lineTo(x + cos(a + s * 0.7) * (r * f + r * 0.22), y + sin(a + s * 0.7) * (r * f + r * 0.22)); g.stroke(); } } };
  flake(36, 40, 26, 0.2); flake(212, 34, 20, 0.5); flake(130, 96, 15, 0.9); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const tex = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, ...o });
const quiet = (m) => { m.castShadow = false; return m; };

export function buildHome(world) {
  const B = new Batch('home'); const { x0, x1, zf, zb, h } = HOME; const W = HOME.win; const D = HOME.door; const T = 0.2;
  const wallC = '#B8574F', trim = '#FFF0D6', roofC = '#4B3D7A';
  const out = { colliders: [], occluders: [], spots: {}, parts: {} }; const meshes = [];
  const add = (m) => { world.add(m); return m; };
  // ---- shell: front wall in pieces around the window and the door ----
  const fw = (a, b, y0, y1) => B.box('matte', wallC, b - a, y1 - y0, T, (a + b) / 2, (y0 + y1) / 2, zf - T / 2);
  fw(x0, W.a, 0, h); fw(W.a, W.b, 0, W.lo); fw(W.a, W.b, W.hi, h); fw(W.b, D.a, 0, h); fw(D.a, D.b, D.hi, h); fw(D.b, x1, 0, h);
  B.box('matte', wallC, 4.4, 1.5, T, (x0 + x1) / 2, h + 0.75, zf - T / 2); // upper storey front 2.6..4.1
'matte', wallC, 4.4, h + 1.5, T,   B.box('matte', wallC, 4.4, h + 1.5, T, (x0 + x1) / 2, (h + 1.5) / 2, zb + T / 2);
  B.box('matte', wallC, T, h + 1.5, zf - zb, x0 + T / 2, (h + 1.5) / 2, (zf + zb) / 2); B.box('matte', wallC, T, h + 1.5, zf - zb, x1 - T / 2, (h + 1.5) / 2, (zf + zb) / 2);
  B.box('matte', '#E9D2A8', 4.4, 0.15, zf - zb, (x0 + x1) / 2, h + 0.075, (zf + zb) / 2); // floor slab between the storeys (the ceiling below)
  B.box('matte', '#8E8AA6', 4.6, 0.3, 3.4, (x0 + x1) / 2, -0.11, (zf + zb) / 2); // stone footing (partly below ground)
  B.box('matte', trim, 4.44, 0.1, T + 0.06, (x0 + x1) / 2, h + 0.1, zf - T / 2 + 0.02); // belt course
  // gables + roof (ridge along x at z mid, span 3.2 + overhang)
  const zm = (zf + zb) / 2; const top = h + 1.5; const rise = 1.5;
  for (const s of [x0 + T / 2, x1 - T / 2]) B.gable('matte', wallC, 3.2, T, rise, s, top, zm, PI / 2);
  B.roof('matte', roofC, 2.4, 3.2, 4.4 + 0.5, rise, (x0 + x1) / 2, top, zm, PI / 2, 0.12);
  // frame trim, window sill, door trim (outside)
  const wy = (W.lo + W.hi) / 2, wh = W.hi - W.lo, wx = (W.a + W.b) / 2, ww = W.b - W.a;
  for (const [bx, by, bw, bh] of [[wx, W.hi + 0.04, ww + 0.2, 0.09], [wx, W.lo - 0.02, ww + 0.2, 0.08], [W.a - 0.04, wy, 0.09, wh], [W.b + 0.04, wy, 0.09, wh]]) B.box('matte', trim, bw, bh, 0.1, bx, by, zf + 0.04);
  B.box('snow', '#EAF1FF', ww + 0.26, 0.1, 0.22, wx, W.lo - 0.08, zf + 0.1);
  B.box('matte', '#F6E7CC', ww, 0.05, 0.22, wx, W.lo + 0.01, zf - 0.1); // inner sill
  B.box('matte', trim, 0.1, D.hi, 0.1, D.a - 0.05, D.hi / 2, zf + 0.04); B.box('matte', trim, 0.1, D.hi, 0.1, D.b + 0.05, D.hi / 2, zf + 0.04); B.box('matte', trim, D.b - D.a + 0.3, 0.12, 0.12, (D.a + D.b) / 2, D.hi + 0.06, zf + 0.05);
  B.box('snow', '#EAF1FF', 1.3, 0.04, 0.6, (D.a + D.b) / 2, 0.02, zf + 0.3); // snowy step
  // upper-storey windows (dim) and the lit dormer
  for (const x of [-11.2, -8.0]) { B.box('lit', '#6C7FD8', 0.5, 0.6, 0.03, x, 3.35, zf + 0.01); for (const [bx, by, bw, bh] of [[0, 0.33, 0.6, 0.06], [0, -0.33, 0.6, 0.06], [-0.28, 0, 0.06, 0.66], [0.28, 0, 0.06, 0.66], [0, 0, 0.03, 0.6]]) B.box('matte', trim, bw, bh, 0.07, x + bx, 3.35 + by, zf + 0.03); B.box('snow', '#EAF1FF', 0.7, 0.07, 0.15, x, 3.0, zf + 0.08); }
  B.box('matte', wallC, 1.1, 1.0, 0.8, -9.6, 4.55, -1.55); B.gable('matte', wallC, 1.1, 0.7, 0.55, -9.6, 5.05, -1.6); B.roof('matte', roofC, 1.8, 1.1, 0.8, 0.55, -9.6, 5.05, -1.6, 0, 0.1);
  B.box('lit', '#FFC070', 0.55, 0.6, 0.03, -9.6, 4.55, -1.13); for (const [bx, by, bw, bh] of [[0, 0.33, 0.66, 0.06], [0, -0.33, 0.66, 0.06], [-0.3, 0, 0.06, 0.66], [0.3, 0, 0.06, 0.66], [0, 0, 0.03, 0.6]]) B.box('matte', trim, bw, bh, 0.07, -9.6 + bx, 4.55 + by, -1.12);
  // chimney through the roof at the fireplace
  const [cx, cz] = HOME.chimney; B.box('matte', '#8A4A3A', 0.62, 2.0, 0.62, cx, 5.05, cz); B.box('matte', '#6E342C', 0.76, 0.12, 0.76, cx, 6.1, cz); B.sph('snow', '#EAF1FF', 0.3, cx, 6.2, cz, 1.2, 0.5, 1.2, 8);
  // porch: roof on two posts, beam garland with warm bulbs, lantern
  const px = [-9.35, -7.75]; for (const x of px) { B.cyl('matte', trim, 0.06, 0.07, 2.5, x, 1.25, -0.2, 10); B.box('snow', '#EAF1FF', 0.22, 0.04, 0.22, x, 0.02, -0.2); out.colliders.push({ kind: 'circle', x, z: -0.2, r: 0.1, id: 'porchPost' }); }
  B.box('matte', '#5E4A9A', 2.3, 0.1, 1.15, -8.55, 2.62, -0.45, 0, -0.07); B.box('snow', '#EAF1FF', 2.34, 0.16, 1.2, -8.55, 2.74, -0.45, 0, -0.07); B.box('matte', trim, 1.95, 0.1, 0.1, -8.55, 2.5, -0.2);
  { const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(V(-9.35 + k * 1.6, 2.46 - 0.12 * sin(k * PI), -0.14)); if (i % 2 === 0 && i > 0 && i < 24) B.sph('lit', ['#FFD45A', '#FF8B6B', '#FFE9A0', '#9DE8B0'][(i / 2) % 4], 0.032, pts[i].x, pts[i].y - 0.04, pts[i].z + 0.02, 1, 1, 1, 6); }
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 6, false), 'matte', '#1F6E44'); }
  B.box('lit', '#FFD982', 0.13, 0.19, 0.13, -7.62, 1.62, -0.95); B.cone('matte', '#2B3550', 0.12, 0.1, -7.62, 1.76, -0.95, 4, PI / 4); // door lantern
  // chimney smoke + glow sprites are created below; snowman, sled, firewood
  const snowman = (sx, sz) => { B.sph('snow', '#F4F8FF', 0.34, sx, 0.3, sz); B.sph('snow', '#F4F8FF', 0.25, sx, 0.78, sz); B.sph('snow', '#F4F8FF', 0.18, sx, 1.14, sz); B.sph('matte', '#1A1A1E', 0.025, sx - 0.06, 1.18, sz + 0.15, 1, 1, 1, 6); B.sph('matte', '#1A1A1E', 0.025, sx + 0.06, 1.18, sz + 0.15, 1, 1, 1, 6); B.cone('glossy', '#F08A24', 0.025, 0.2, sx, 1.13, sz + 0.2, 8, 0); B.parts.glossy.at(-1).rotateX(PI / 2);
    for (const k of [0, 1, 2]) B.sph('matte', '#1A1A1E', 0.022, sx, 0.62 - k * 0.14, sz + 0.24, 1, 1, 1, 6); B.cyl('matte', '#2B2B33', 0.1, 0.11, 0.2, sx, 1.4, sz, 12); B.cyl('matte', '#2B2B33', 0.16, 0.16, 0.02, sx, 1.3, sz, 14); B.cyl('matte', '#D9283F', 0.105, 0.105, 0.04, sx, 1.34, sz, 12);
    B.add(new THREE.TorusGeometry(0.17, 0.045, 8, 18), 'matte', '#D9283F', sx, 1.0, sz, PI / 2, 0, 0); for (const s of [-1, 1]) B.cyl('matte', '#5A3826', 0.012, 0.012, 0.5, sx + s * 0.34, 0.85, sz, 5, 0, 0, s * 0.9); };
  snowman(-11.4, 0.6); out.colliders.push({ kind: 'circle', x: -11.4, z: 0.6, r: 0.38, id: 'snowman' });
  { const F = new Frame(B, -11.55, -0.82, 0.12); F.box('matte', '#B8262E', 0.34, 0.04, 1.0, 0, 0.45, 0, 0, -1.05); F.box('matte', '#8A5A3C', 0.03, 0.03, 1.1, -0.14, 0.4, 0.0, 0, -1.05); F.box('matte', '#8A5A3C', 0.03, 0.03, 1.1, 0.14, 0.4, 0, 0, -1.05); F.box('gold', '#F2C250', 0.03, 0.02, 0.12, 0, 0.9, 0.4, 0, -1.05); F.box('snow', '#EAF1FF', 0.34, 0.05, 0.4, 0, 0.88, 0.32, 0, -1.05);
    out.colliders.push({ kind: 'box', x: -11.55, z: -0.7, hw: 0.2, hd: 0.3, ry: 0.12, id: 'sled' }); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { const zz = -1.45 - 0.2 - i * 0.17 - r * 0.085; const yy = 0.12 + r * 0.14; B.cyl('matte', i % 2 ? '#8A5A36' : '#9C6A40', 0.07, 0.07, 0.34, -7.25, yy, zz, 10, 0, 0, PI / 2); B.cyl('matte', '#E8C9A0', 0.05, 0.05, 0.01, -7.08, yy, zz, 8, 0, 0, PI / 2); }
  B.box('snow', '#EAF1FF', 0.38, 0.06, 0.95, -7.25, 0.47, -1.78); out.colliders.push({ kind: 'box', x: -7.25, z: -1.78, hw: 0.2, hd: 0.5, ry: 0, id: 'firewood' });
  // wall colliders
  for (const [a, b] of [[x0, D.a], [D.b, x1]]) out.colliders.push({ kind: 'box', x: (a + b) / 2, z: zf - T / 2, hw: (b - a) / 2, hd: T / 2, ry: 0, id: 'frontWall' });
  out.colliders.push({ kind: 'box', x: (x0 + x1) / 2, z: zb + T / 2, hw: 2.2, hd: T / 2, ry: 0, id: 'backWall' }, { kind: 'box', x: x0 + T / 2, z: zm, hw: T / 2, hd: 1.6, ry: 0, id: 'westWall' }, { kind: 'box', x: x1 - T / 2, z: zm, hw: T / 2, hd: 1.6, ry: 0, id: 'eastWall' });

  // ---- interior (inside faces: x -11.6..-7.6, z -4.0..-1.2) ----
  const ix0 = x0 + T, ix1 = x1 - T, iz1 = zf - T, iz0 = zb + T; const iw = ix1 - ix0, id = iz1 - iz0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(iw, id), tex(oakPlanks())); floor.rotation.x = -PI / 2; floor.position.set((ix0 + ix1) / 2, 0.025, (iz0 + iz1) / 2); floor.receiveShadow = true; add(floor);
  const wallM = tex(starWallpaper()); const wp = (w, hh, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; add(m); return m; };
  wp(iw, h, (ix0 + ix1) / 2, h / 2, iz0 + 0.005, 0); wp(id, h, ix0 + 0.005, h / 2, (iz0 + iz1) / 2, PI / 2); wp(id, h, ix1 - 0.005, h / 2, (iz0 + iz1) / 2, -PI / 2);
  { // inner front wall (cream) in pieces, so it is not see-through from inside
    const I = new Batch('homeIn'); const ifw = (a, b, y0, y1) => I.box('matte', CREAM, b - a, y1 - y0, 0.02, (a + b) / 2, (y0 + y1) / 2, iz1 + 0.012);
    ifw(ix0, W.a, 0, h); ifw(W.a, W.b, 0, W.lo); ifw(W.a, W.b, W.hi, h); ifw(W.b, D.a, 0, h); ifw(D.a, D.b, D.hi, h); ifw(D.b, ix1, 0, h);
    I.box('matte', '#E9D2A8', iw, 0.04, id, (ix0 + ix1) / 2, h - 0.02, (iz0 + iz1) / 2); // ceiling underside (warm)
    for (const [x, z, w, d] of [[(ix0 + ix1) / 2, iz0 + 0.025, iw, 0.05], [ix0 + 0.025, (iz0 + iz1) / 2, 0.05, id], [ix1 - 0.025, (iz0 + iz1) / 2, 0.05, id]]) I.box('matte', '#7A4A2C', w, 0.16, d, x, 0.1, z); // skirting
    // fireplace (back wall, centre -10.2): stone surround, dark opening with logs and flames, mantel with garland and stockings
    const fx = HOME.fireAt[0], fz = iz0; I.box('matte', '#8D887F', 1.5, 1.35, 0.4, fx, 0.675, fz + 0.2); I.box('matte', '#2A1A14', 0.74, 0.62, 0.05, fx, 0.42, fz + 0.41); I.box('matte', '#8D887F', 1.0, 1.3, 0.4, fx, 2.0, fz + 0.2);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) I.box('matte', `#${(0x7A + ((r * 6 + i) % 4) * 10).toString(16)}${(0x75 + ((r + i) % 3) * 8).toString(16)}6C`, 0.22, 0.14, 0.04, fx - 0.65 + i * 0.26 + (r % 2) * 0.1, 0.09 + r * 0.16, fz + 0.41, 0, 0, (rnd(r, i) - 0.5) * 0.05);
    I.box('matte', '#6E4A30', 1.9, 0.1, 0.5, fx, 1.4, fz + 0.27); I.box('matte', '#4B3220', 0.6, 0.1, 0.18, fx, 0.15, fz + 0.28, 0.2); I.box('matte', '#3A281C', 0.58, 0.1, 0.18, fx, 0.25, fz + 0.3, -0.3);
    for (let i = 0; i < 3; i++) I.cone('lit', ['#FF7A24', '#FFB02E', '#FFD966'][i], 0.1 - i * 0.025, 0.34 - i * 0.08, fx - 0.12 + i * 0.12, 0.34 + 0.02 * i, fz + 0.34, 6);
    { const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(V(fx - 0.95 + k * 1.9, 1.5 - 0.1 * sin(k * PI) + 0.02 * sin(k * 40), fz + 0.5)); if (i % 2 === 1) I.sph('lit', ['#FFD45A', '#FF7B6B', '#7FE0A0'][i % 3], 0.025, pts[i].x, pts[i].y - 0.02, pts[i].z + 0.04, 1, 1, 1, 6); if (i % 4 === 2) I.sph('glossy', '#D9283F', 0.025, pts[i].x, pts[i].y + 0.03, pts[i].z + 0.03, 1, 1, 1, 6); }
      I.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.03, 6, false), 'matte', '#1F6E44'); }
    for (const [dx, c, sc] of [[-0.45, '#C8323C', 1], [0.0, '#2F8F57', 1.04], [0.45, '#F3E6CC', 0.96]]) { const sx = fx + dx, sy = 1.34, sz = fz + 0.56; I.box('matte', '#FFFFFF', 0.12 * sc, 0.05, 0.1, sx, sy + 0.02, sz); I.box('matte', c, 0.1 * sc, 0.3 * sc, 0.08, sx, sy - 0.14 * sc, sz); I.box('matte', c, 0.2 * sc, 0.1 * sc, 0.08, sx + 0.05 * sc, sy - 0.3 * sc, sz); I.box('matte', '#FFFFFF', 0.1 * sc, 0.06, 0.04, sx + 0.1 * sc, sy - 0.3 * sc, sz + 0.04); }
    // the indoor tree (1.7 m) with warm lights, at (-8.3,-3.2)
    const tx = -8.3, tz = -3.2; I.cyl('matte', '#7A4A2C', 0.22, 0.18, 0.28, tx, 0.14, tz, 12); I.cyl('matte', '#5A3826', 0.05, 0.07, 0.4, tx, 0.4, tz, 8);
    const tiers = [[0.3, 0.9, 0.6], [0.62, 0.74, 0.52], [0.95, 0.6, 0.46], [1.25, 0.46, 0.4], [1.5, 0.3, 0.34]]; let n = 0;
    for (const [y, R, hh] of tiers) { const g = new THREE.ConeGeometry(R, hh, 14, 1, true); I.addShaded(g, 'leaf', (qx, qy) => (qy - y + hh / 2) / hh > 0.5 ? '#1F6E48' : '#17573A', tx, y + hh * 0.5, tz); I.add(new THREE.ConeGeometry(R * 0.55, hh * 0.35, 10, 1, true), 'snow', '#EAF1FF', tx, y + hh * 0.72, tz);
      const cnt = Math.round(R * 22); for (let i = 0; i < cnt; i++) { const a = i / cnt * PI * 2 + n; const rr = R * (0.82 + 0.1 * rnd(i, n)); I.sph('lit', ['#FFD45A', '#FF8B6B', '#FFE9A0', '#9DE8B0', '#8FC4FF'][(i + n) % 5], 0.022, tx + cos(a) * rr * 0.9, y + 0.02, tz + sin(a) * rr * 0.9, 1, 1, 1, 6); if (i % 3 === 0) I.sph('glossy', ['#D9283F', '#F4C04A', '#2E63C8'][(i / 3 + n) % 3 | 0], 0.032, tx + cos(a + 0.2) * rr * 0.86, y + 0.08, tz + sin(a + 0.2) * rr * 0.86, 1, 1, 1, 8); } n++; }
    I.sph('glossy', '#D9283F', 0.04, -8.55, 1.2, -2.85, 1, 1, 1, 10); I.cyl('gold', '#F2C250', 0.01, 0.012, 0.03, -8.55, 1.245, -2.85, 6); I.cyl('matte', '#F6E7CC', 0.003, 0.003, 0.08, -8.55, 1.29, -2.85, 4); // the bauble Mommy touches
    I.add(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.045 : 0.1; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } s.closePath(); return s; })(), { depth: 0.03, bevelEnabled: false }), 'lit', '#FFE08A', tx, 1.78, tz - 0.015);
    out.colliders.push({ kind: 'circle', x: tx, z: tz, r: 0.5, id: 'indoorTree' });
    // armchair (-10.9,-2.8) facing east, with a striped blanket (textured, below), side table + lamp, bookshelf, clock, picture
    { const F = new Frame(I, -10.9, -2.8, PI / 2); F.box('matte', '#2F6B4F', 0.78, 0.2, 0.74, 0, 0.3, 0); F.box('matte', '#3A8A64', 0.7, 0.14, 0.62, 0, 0.45, 0.04); F.box('matte', '#2F6B4F', 0.78, 0.62, 0.16, 0, 0.62, -0.34); F.box('matte', '#2F6B4F', 0.14, 0.4, 0.7, -0.38, 0.52, 0); F.box('matte', '#2F6B4F', 0.14, 0.4, 0.7, 0.38, 0.52, 0); for (const sx of [-0.33, 0.33]) for (const sz of [-0.3, 0.3]) F.box('matte', '#5A3826', 0.06, 0.16, 0.06, sx, 0.08, sz); out.colliders.push({ kind: 'box', x: -10.9, z: -2.8, hw: 0.4, hd: 0.4, ry: 0, id: 'armchair' }); }
    { const sx = -11.3, sz = -2.2; I.cyl('matte', '#6E4A30', 0.2, 0.2, 0.04, sx, 0.52, sz, 16); I.cyl('matte', '#6E4A30', 0.03, 0.03, 0.5, sx, 0.26, sz, 8); I.cyl('matte', '#6E4A30', 0.15, 0.17, 0.04, sx, 0.02, sz, 12);
      I.cyl('matte', '#C9A66B', 0.05, 0.07, 0.2, sx, 0.64, sz, 10); I.cone('lit', '#FFD38A', 0.13, 0.16, sx, 0.84, sz, 12); out.colliders.push({ kind: 'circle', x: sx, z: sz, r: 0.22, id: 'sideTable' }); out.spots.lamp = [sx, 0.86, sz]; }
    { const F = new Frame(I, -11.45, -3.0, 0); F.box('matte', '#6E4A30', 0.3, 1.8, 1.05, 0, 0.9, 0); for (let k = 0; k < 5; k++) { F.box('matte', '#4B3220', 0.3, 0.03, 1.02, 0.01, 0.28 + k * 0.34, 0); for (let i = 0; i < 12; i++) { const bh = 0.2 + 0.08 * rnd(i, k * 3 + 1); F.box('matte', ['#C8323C', '#2F6B4F', '#E8B53A', '#3B5BA8', '#F3E6CC', '#8A4A7A', '#D9824A'][(i + k) % 7], 0.2, bh, 0.06, 0.07, 0.3 + k * 0.34 + bh / 2, -0.46 + i * 0.085); } } out.colliders.push({ kind: 'box', x: -11.45, z: -3.0, hw: 0.16, hd: 0.53, ry: 0, id: 'bookshelf' }); }
    { const F = new Frame(I, ix1, -2.2, -PI / 2); F.cyl('matte', '#6E4A30', 0.2, 0.2, 0.06, 0, 1.9, 0.03, 20, PI / 2); F.cyl('matte', '#FFF6E8', 0.17, 0.17, 0.02, 0, 1.9, 0.07, 20, PI / 2); F.box('matte', '#2A1A14', 0.012, 0.13, 0.01, 0, 1.94, 0.09); F.box('matte', '#2A1A14', 0.1, 0.012, 0.01, 0.04, 1.9, 0.09); }
    I.box('matte', '#6E4A30', 0.7, 0.55, 0.05, -9.2, 1.7, iz0 + 0.04); // picture frame (art plane added as a textured quad below)
    // sill candle + paper chain garland on the picture rail
    I.cyl('matte', '#F6EBD8', 0.025, 0.025, 0.12, HOME_OPT.candleX, 0.66, iz1 - 0.06, 10); I.sph('lit', '#FFC060', 0.025, HOME_OPT.candleX, 0.74, iz1 - 0.06, 1, 1.5, 1, 6);
    out.spots.candle = [-9.6, 0.76, iz1 - 0.06];
    add(I.build({ shadow: false })); out.parts.interior = I;
  }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.43), tex(pictureArt())); m.position.set(-9.2, 1.7, zb + T + 0.075); add(m); }
  { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), tex(ovalRug())); m.scale.set(1.0, 0.7, 1); m.rotation.x = -PI / 2; m.position.set(-9.8, 0.032, -2.6); m.receiveShadow = true; add(m); out.spots.rug = [-9.8, 0.03, -2.6]; }
  { const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.7), tex(knitStripes())); m.position.set(-10.9, 0.55, -2.74); m.rotation.set(0.1, 0.3, -0.05); add(m); const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), tex(knitStripes())); m2.position.set(-10.9, 0.28, -2.48); m2.rotation.set(-0.7, 0.3, 0); add(m2); }
  // ---- window glass with frost, paper snowflakes (inside) ----
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: frostTexture(512, 460, 3, { clear: 0.62 }), transparent: true, depthWrite: false, color: '#DDE8FF', toneMapped: false }));
  frost.position.set(wx, wy, zf - 0.04); frost.renderOrder = 4; frost.userData.noOccluder = true; frost.name = 'frostGlass'; add(frost); out.frost = frost;
  const flakes = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.98, wh * 0.98), new THREE.MeshBasicMaterial({ map: snowflakeTexture(), transparent: true, depthWrite: false, toneMapped: false })); flakes.position.set(wx, wy, zf - 0.06); flakes.userData.noOccluder = true; flakes.renderOrder = 5; flakes.name = 'windowFlakes'; add(flakes);
  const wreathSill = new Frame(B, -9.5, zf + 0.16, 0); wreathSill.add(new THREE.TorusGeometry(0.12, 0.035, 8, 20), 'matte', '#1F7A48', 0, W.lo + 0.15, 0.0); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; wreathSill.sph('glossy', i % 3 ? '#D9283F' : '#F4C04A', 0.02, cos(a) * 0.12, W.lo + 0.15 + sin(a) * 0.12, 0.03, 1, 1, 1, 6); }
  B.cyl('matte', '#F6EBD8', 0.028, 0.028, 0.14, -9.9, W.lo + 0.07, zf + 0.12, 10); B.sph('lit', '#FFC060', 0.028, -9.9, W.lo + 0.17, zf + 0.12, 1, 1.5, 1, 6);
  // ---- the door leaf: its own group, hinge (-9.1, -1.0), local x = along the leaf, z = thickness (inside = negative) ----
  const leaf = new THREE.Group(); leaf.position.set(D.hinge[0], 0.05, D.hinge[1]); add(leaf);
  const LW = D.b - D.a, LH = D.hi - 0.05; const lm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const lb = (w, hh, d, c, x, y, z, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), lm(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; leaf.add(m); return m; };
  lb(LW - 0.02, LH, 0.06, '#A8272F', LW / 2, LH / 2, -0.03); for (const [py, ph] of [[0.4, 0.5], [1.4, 0.5]]) { for (const px of [0.28, 0.82]) lb(0.38, ph, 0.02, '#8E1F28', px, py, 0.01); } lb(0.3, 0.9, 0.02, '#8E1F28', 0.28, 0.95, 0.01); lb(0.3, 0.9, 0.02, '#8E1F28', 0.82, 0.95, 0.01);
  const kn = (z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: '#F2C250', metalness: 0.75, roughness: 0.28 })); m.position.set(LW - 0.12, 0.95, z); leaf.add(m); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 6), m.material); st.rotation.x = PI / 2; st.position.set(LW - 0.12, 0.95, z * 0.5); leaf.add(st); return m; };
  kn(0.1); const inner = kn(-0.15); out.parts.knobInner = inner; // inside lever/knob: world (-8.12, 0.99, -1.15) when shut
  { const g = new THREE.Group(); g.position.set(LW / 2, 1.5, 0.05); const r = 0.17; g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.3, 8, 22), lm('#1F7A48'))); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const s = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 6, 6), lm(i % 3 ? '#D9283F' : '#F4C04A')); s.position.set(cos(a) * r, sin(a) * r, r * 0.26); g.add(s); } const bow = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 8, 6), lm('#D9283F')); bow.scale.set(1.6, 0.8, 0.5); bow.position.set(0, -r, r * 0.3); g.add(bow); leaf.add(g); }
  out.leaf = leaf; leaf.traverse((m) => { if (m.isMesh) m.name = 'doorLeaf'; });
  // porch light: warm spill on snow from the door and the window
  const spill = pool(-8.55, 0.7, 2.6, 2.4, '#FFB36B', 0.15); add(spill); const winGlow = pool(-10.0, 0.5, 2.8, 2.0, '#FFB36B', 0.3); add(winGlow);
  // lights: room (warm), fireplace (flicker)
  const room = new THREE.PointLight('#FFB36B', 2.0, 8, 1.4); room.position.set(-9.6, 2.1, -2.5); add(room);
  const fire = new THREE.PointLight('#FF9A4A', 3.0, 5, 1.6); fire.position.set(HOME.fireAt[0], 0.55, -3.6); add(fire);
  const upstairs = new THREE.PointLight('#FFC074', 0.6, 3, 1.5); upstairs.position.set(-9.6, 4.4, -1.6); add(upstairs);
  // chimney smoke: 7 soft puffs, a pure function of time
  const puffs = Array.from({ length: 7 }, (_, i) => { const s = glowSprite('#E6ECFA', 0.5, 0); s.material.blending = THREE.NormalBlending; s.material.fog = true; world.add(s); return s; });
  const group = B.build(); world.add(group); out.group = group; out.batch = B; out.meshes = [...group.children];
  out.update = (t) => {
    leaf.rotation.y = -PI / 2 * doorOpenAt(t);
    const f = 1 + 0.1 * (0.6 * sin(2 * PI * 3 * t) + 0.4 * sin(2 * PI * 7.3 * t + 1.3)); fire.intensity = 3.0 * f;
    const d = doorOpenAt(t); spill.material.opacity = 0.12 + 0.5 * d; room.intensity = 2.0 + 0.3 * d; winGlow.material.opacity = 0.28 + 0.03 * sin(t * 1.1);
    puffs.forEach((s, i) => { const k = ((t * 0.16 + i / 7) % 1); s.position.set(HOME.chimney[0] + 0.1 * sin(k * 5 + i) + k * 0.5, 6.35 + k * 1.9, HOME.chimney[1] + 0.05 * cos(k * 4 + i)); s.scale.setScalar(0.28 + 0.7 * k); s.material.opacity = 0.34 * sin(PI * k) * (1 - 0.4 * k); });
  };
  out.leafSegment = (t) => { const a = -PI / 2 * doorOpenAt(t); const hx = D.hinge[0], hz = D.hinge[1]; return [[hx, hz], [hx + cos(a) * LW, hz - sin(a) * LW]]; };
  out.spots.door = [-8.55, 1.0, -1.0]; out.spots.doorHandleInside = [-8.12, 0.95, -1.12]; out.spots.baubleTop = [-8.55, 1.2, -2.85]; out.spots.window = [wx, wy, zf]; out.spots.hinge = [D.hinge[0], 0, D.hinge[1]];
  return out;
}
