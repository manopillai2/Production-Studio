// Episode 67 "A Little Better Every Day": every prop of the film, code-built from plain solids (0 Meshy credits): the star board and its seven felt stars, the bunting,
// the kids' floor bed, basket, rug and toy box, the bathroom trough and cup with three toothbrushes, the patio washstand, the kitchen table with apples, the balls,
// blocks, Teddy, the sapling with its blossom, the butterfly, birds and soap bubbles. buildProps(ctx) -> P { group, update(t), carry(t, handOf), anchors, STAR_AT, SQ }.
// update(t) animates what is NOT in a hand (door, board lights, stars on the board, bubbles, water, blossom, butterfly, birds, lamp); carry(t, handOf) puts the held
// things in the hands (handOf(kid, side) -> world palm point or null). Held things are a pure function of t: [from, to, kid, side, dx, dy, dz] windows.
import * as THREE from 'three';

const { PI, sin, cos, min, max, abs, floor } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const win = (t, a, b, i = 0.3, o = 0.3) => mj((t - a) / i) * (1 - mj((t - b) / o));
export const texOf = () => null;

/** the board: seven squares along z (Monday at the south end), the colours of the film's rainbow */
export const DAYCOL = ['#E8454E', '#F29A3C', '#F4D44A', '#58B96A', '#33B5B0', '#4F7FE0', '#9A6BD6'];
export const BOARD = { x: -2.5, y: 0.64, z0: 0.08, dz: 0.16, size: 0.14 };
export const SQ = (i) => V(BOARD.x + 0.045, BOARD.y, BOARD.z0 - BOARD.dz * i);
/** the pressed stars: [shot start (star in hand from), press time, kid, square] */
export const STARS = [[46.96, 47.6, 'teo', 0], [59.82, 60.55, 'ama', 1], [72.7, 73.9, 'nico', 2], [98.7, 99.45, 'teo', 3], [111.4, 112.85, 'ama', 4], [122.7, 123.38, 'nico', 5], [142.42, 143.96, 'teo', 6]];
export const LEDGE = V(-2.33, 0.64, 0.12);
const PULSES = [[6.9, 0], [7.4, 1], [7.9, 2], [8.4, 3], [8.9, 4], [9.4, 5], [9.9, 6], [14.6, 0], [137.14, 0], [138.38, 1], [139.0, 2], [139.82, 3], [141.02, 4], [142.42, 5], [143.96, 6], [144.98, 0], [145.18, 1], [145.38, 2], [145.58, 3], [145.78, 4], [145.98, 5], [146.18, 6]];
export const SPARKS = [2.2, 9.4, 14.6, 36.22, 46.4, 47.6, 60.55, 73.9, 84.6, 99.45, 112.85, 123.38, 143.96, 144.98, 157.3];

export function buildProps(C) {
  const { G, ROOMS, PATIO, WINDOW, DOOR, SAPLING, ground } = C; const g = new THREE.Group(); g.name = 'better67_props'; G.add(g);
  const M = {}; const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return (M[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o })); };
  const add = (geo, c, x, y, z, parent = g, o = {}) => { const m = new THREE.Mesh(geo, o.m || mat(c, o.mat || {})); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, c, x, y, z, parent, o) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, parent, o);
  const sph = (r, c, x, y, z, parent, o, sc) => { const m = add(new THREE.SphereGeometry(r, 14, 10), c, x, y, z, parent, o); if (sc) m.scale.set(...sc); return m; };
  const cyl = (r0, r1, h, c, x, y, z, parent, o) => add(new THREE.CylinderGeometry(r0, r1, h, 16), c, x, y, z, parent, o);
  const grp = (x, y, z, ry = 0, parent = g) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const star = (r, c, em = 0) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; sh[i ? 'lineTo' : 'moveTo'](cos(a) * rr, sin(a) * rr); } sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: r * 0.16, bevelEnabled: true, bevelSize: r * 0.04, bevelThickness: r * 0.04, bevelSegments: 1 }); geo.translate(0, 0, -r * 0.08);
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: c, emissiveIntensity: em })); };
  const P = { group: g, anchors: {}, held: {} }; const KR = ROOMS.KR, BA = ROOMS.BA, KI = ROOMS.KI;

  // ---------------------------------------------------------------- the kids' room
  { const r = KR; const bf = box(0.05, 0.62, 1.34, '#F6E6C4', BOARD.x + 0.02, BOARD.y, -0.4, g); bf.castShadow = false; box(0.02, 0.66, 1.4, '#C98E4B', BOARD.x + 0.005, BOARD.y, -0.4, g);
    P.sq = DAYCOL.map((c, i) => { const m = box(0.03, BOARD.size, BOARD.size, c, SQ(i).x - 0.012, BOARD.y, SQ(i).z, g, { mat: { emissive: c, emissiveIntensity: 0.0 } }); return m; });
    box(0.05, 0.03, 0.5, '#C98E4B', -2.35, 0.62, 0.12, g); // the ledge for the hero star
    P.big = star(0.17, '#F7C93A', 0); P.big.position.set(BOARD.x + 0.07, BOARD.y + 0.56, -0.4); P.big.rotation.y = PI / 2; g.add(P.big); // the big star above the board
    P.stars = STARS.map(([, , , sq], i) => { const s = star(i === 0 ? 0.075 : 0.065, '#F7C93A', 0.08); s.visible = false; s.rotation.y = PI / 2; g.add(s); return s; });
    // bunting along the north wall and the east wall
    const flags = ['#E8454E', '#F29A3C', '#F4D44A', '#58B96A', '#33B5B0', '#4F7FE0', '#9A6BD6'];
    for (let k = 0; k < 14; k++) { const u = (k + 0.5) / 14; const x = r.x0 + 0.1 + u * (r.x1 - r.x0 - 0.2); const sag = 0.14 * sin(PI * u); if (abs(x - WINDOW.cx) < 0.7) continue; const sh = new THREE.Shape(); sh.moveTo(-0.09, 0); sh.lineTo(0.09, 0); sh.lineTo(0, -0.2); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: flags[k % 7], roughness: 0.9, side: THREE.DoubleSide })); m.position.set(x, 2.38 - sag, r.z0 + 0.04); g.add(m); }
    box(5.1, 0.012, 0.012, '#EDE6D0', 0, 2.38, r.z0 + 0.04, g);
    // the rug, the basket, the floor bed with quilt and three pillows, the lamp, the toy box, the footstool, the window frame
    const rug = cyl(1.15, 1.15, 0.012, '#9EC6E8', 0, 0.018, 0.4, g); rug.castShadow = false; cyl(0.8, 0.8, 0.014, '#F6E6C4', 0, 0.02, 0.4, g).castShadow = false;
    P.basket = grp(1.9, 0.012, 0.0); cyl(0.3, 0.26, 0.2, '#C98E4B', 0, 0.1, 0, P.basket); cyl(0.24, 0.24, 0.05, '#F3D9D9', 0, 0.16, 0, P.basket);
    P.bed = grp(0.6, 0.012, -1.35); box(2.0, 0.12, 1.5, '#F2E7D5', 0, 0.06, 0, P.bed); P.quilt = box(2.0, 0.05, 1.0, '#6B86C8', 0, 0.145, 0.25, P.bed);
    for (let i = 0; i < 6; i++) { const q = star(0.08, '#F6E58C'); q.rotation.x = -PI / 2; q.position.set(-0.7 + 0.28 * (i % 6), 0.175, 0.25 + 0.25 * ((i % 2) - 0.5)); P.bed.add(q); }
    for (let i = 0; i < 3; i++) box(0.5, 0.1, 0.34, ['#F6D4DA', '#FBF1D0', '#CFE8F5'][i], -0.62 + 0.62 * i, 0.19, -0.55, P.bed, {}).rotation.y = 0.05 * (i - 1);
    box(0.34, 0.05, 0.34, '#C98E4B', -0.55 - 0.6, 0.025, -1.88, g); P.lamp = sph(0.1, '#FFF0D0', -1.15, 0.36, -1.88, g, { mat: { emissive: '#FFF0D0', emissiveIntensity: 0 } }); cyl(0.03, 0.04, 0.2, '#C98E4B', -1.15, 0.2, -1.88, g); cyl(0.08, 0.08, 0.04, '#C98E4B', -1.15, 0.062, -1.88, g);
    P.toybox = grp(-2.0, 0.012, 1.2); box(0.6, 0.34, 0.42, '#4F7FE0', 0, 0.17, 0, P.toybox); box(0.62, 0.03, 0.04, '#F6E6C4', 0, 0.34, 0.2, P.toybox);
    P.lid = grp(0, 0.34, -0.21, 0, P.toybox); box(0.62, 0.03, 0.44, '#6E94EA', 0, 0.015, 0.22, P.lid);
    P.stool = cyl(0.2, 0.22, 0.2, '#E7A7B5', 1.15, 0.11, -0.2, g);
    // the arched window: a sill and a pale frame (the moon and sky are drawn by the sky)
    box(WINDOW.w + 0.2, 0.05, 0.16, '#FFFFFF', WINDOW.cx, WINDOW.sill - 0.02, r.z0 + 0.06, g);
    // a French door: two leaves hinged at the walls of the opening
    P.doorL = grp(DOOR.x + 0.02, 0, DOOR.z0); P.doorR = grp(DOOR.x + 0.02, 0, DOOR.z1);
    for (const [leaf, s] of [[P.doorL, 1], [P.doorR, -1]]) { box(0.04, 2.0, 0.6, '#FFFFFF', 0, 1.0, s * 0.3, leaf); box(0.046, 1.6, 0.46, '#BFE2F4', 0, 1.05, s * 0.3, leaf, { mat: { transparent: true, opacity: 0.35 } }); }
    P.anchors.ledge = LEDGE; }
  // ---------------------------------------------------------------- Teddy and the blocks
  P.teddy = grp(0, 0, 0); { const t = P.teddy; sph(0.09, '#C98E4B', 0, 0.09, 0, t, {}, [1, 1.1, 0.9]); sph(0.065, '#C98E4B', 0, 0.23, 0.0, t); sph(0.025, '#C98E4B', -0.05, 0.28, 0, t); sph(0.025, '#C98E4B', 0.05, 0.28, 0, t); sph(0.028, '#E7C089', 0, 0.215, 0.05, t); sph(0.012, '#2A2A30', 0, 0.225, 0.068, t); sph(0.008, '#2A2A30', -0.025, 0.245, 0.055, t); sph(0.008, '#2A2A30', 0.025, 0.245, 0.055, t);
    for (const s of [-1, 1]) { sph(0.03, '#C98E4B', s * 0.09, 0.1, 0.02, t); sph(0.03, '#C98E4B', s * 0.045, 0.01, 0.05, t); } }
  P.blocks = ['#E8454E', '#F4D44A', '#58B96A', '#4F7FE0'].map((c) => box(0.11, 0.11, 0.11, c, 0, 0, 0, g)); P.duck = grp(0, 0, 0); { sph(0.05, '#F6D84A', 0, 0.05, 0, P.duck); sph(0.035, '#F6D84A', 0, 0.11, 0.04, P.duck); box(0.04, 0.012, 0.03, '#F29A3C', 0, 0.105, 0.075, P.duck); }
  // ---------------------------------------------------------------- the balls
  P.ballS = sph(0.06, '#E8454E', 0, 0.06, 0, g); P.ballB = sph(0.225, '#33B5B0', 0, 0.225, 0, g); P.ballB.visible = false;
  // ---------------------------------------------------------------- the bathroom: the trough, the mirror frame, the cup with three toothbrushes, towels, the bunny's mat
  { const r = BA; box(2.3, 0.08, 0.45, '#FFFFFF', -8.85, 0.5, -1.95, g); box(2.3, 0.5, 0.45, '#E9F4F6', -8.85, 0.25, -1.95, g); box(2.0, 0.02, 0.3, '#BFE6EE', -8.85, 0.545, -1.93, g);
    for (const [w, h, d, x, y] of [[2.0, 0.05, 0.03, -8.85, 1.72], [2.0, 0.05, 0.03, -8.85, 0.82], [0.05, 0.94, 0.03, -9.85, 1.27], [0.05, 0.94, 0.03, -7.85, 1.27]]) box(w, h, d, '#F6D4DA', x, y, r.z0 + 0.05, g);
    box(1.95, 0.88, 0.005, '#DDEFF6', -8.85, 1.27, r.z0 + 0.03, g, { mat: { roughness: 0.2, metalness: 0.2 } });
    P.cup = cyl(0.04, 0.035, 0.1, '#58B96A', -8.35, 0.6, -1.95, g); P.brush = [0, 1, 2].map((i) => { const b = grp(0, 0, 0); box(0.012, 0.16, 0.012, ['#E8454E', '#F29A3C', '#4F7FE0'][i], 0, 0.08, 0, b); box(0.02, 0.03, 0.01, '#FFFFFF', 0, 0.17, 0, b); return b; });
    box(0.5, 0.01, 0.35, '#F6D4DA', -9.2, 0.018, 0.0, g); // the bunny's mat
    box(0.3, 0.4, 0.02, '#F29A3C', -10.5, 1.2, r.z0 + 0.04, g); box(0.3, 0.4, 0.02, '#4F7FE0', -10.1, 1.2, r.z0 + 0.04, g); }
  // ---------------------------------------------------------------- the patio washstand, the water, the soap and the bubbles
  { const w = grp(4.4, PATIO.top, -0.45); box(0.7, 0.05, 0.5, '#C98E4B', 0, 0.5, 0, w); for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) box(0.05, 0.5, 0.05, '#C98E4B', x, 0.25, z, w); cyl(0.2, 0.17, 0.1, '#BFE6EE', 0, 0.58, 0, w); box(0.04, 0.12, 0.04, '#9AA3AE', 0.28, 0.58, -0.05, w);
    P.lever = box(0.18, 0.025, 0.025, '#E8454E', 0.28, 0.66, -0.05, w); P.lever.geometry.translate(0.09, 0, 0);
    P.water = cyl(0.012, 0.012, 0.3, '#BFE6EE', 0.12, 0.7, 0, w, { mat: { transparent: true, opacity: 0.6 } }); P.water.visible = false; P.anchors.wash = V(4.4, 0.62 + PATIO.top, -0.45);
    P.soap = box(0.06, 0.03, 0.04, '#F6D4DA', 0, 0, 0, g); P.dish = cyl(0.06, 0.05, 0.015, '#FFFFFF', 4.7, PATIO.top + 0.53, -0.33, g);
    const bm = new THREE.MeshStandardMaterial({ color: '#E6F4FF', roughness: 0.1, transparent: true, opacity: 0.5 }); P.bubbles = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.012 * (i % 3), 10, 8), bm); m.visible = false; g.add(m); return m; }); }
  // ---------------------------------------------------------------- the kitchen: the kids' table, three chairs, apples, cups, jug, plates
  const TT = 0.32, SEAT = 0.15, PLZ = -0.6, KX = [-4.8, -5.4, -4.2], CUPX = [-4.62, -5.22, -4.02]; // v2: plate, cup and apple at the NEAR edge, in the sitter's reach (teo, ama, nico)
  { box(1.5, 0.04, 0.8, '#F2D9A9', -4.8, TT - 0.02, -0.35, g); for (const [x, z] of [[-5.5, -0.7], [-4.1, -0.7], [-5.5, 0.0], [-4.1, 0.0]]) box(0.05, TT - 0.04, 0.05, '#C98E4B', x, (TT - 0.04) / 2, z, g);
    for (const [i, x] of [-5.4, -4.8, -4.2].entries()) { box(0.34, 0.03, 0.34, ['#E8454E', '#F4D44A', '#4F7FE0'][i], x, SEAT - 0.015, -0.97, g); for (const sx of [-0.15, 0.15]) for (const sz of [-0.15, 0.15]) box(0.03, SEAT - 0.03, 0.03, '#C98E4B', x + sx, (SEAT - 0.03) / 2, -0.97 + sz, g); box(0.34, 0.22, 0.03, ['#E8454E', '#F4D44A', '#4F7FE0'][i], x, SEAT + 0.11, -1.13, g); }
    P.apples = [-4.8, -5.4, -4.2].map((x) => { const a = grp(0, 0, 0); sph(0.045, '#8FCB4A', 0, 0.045, 0, a); box(0.006, 0.025, 0.006, '#6B4A2A', 0, 0.1, 0, a); return a; }); P.bite = P.apples.map((a) => { const b = sph(0.026, '#F3EFC8', 0.03, 0.06, 0.03, a); b.visible = false; return b; });
    for (const x of [-4.8, -5.4, -4.2]) cyl(0.11, 0.09, 0.012, '#FFFFFF', x, TT + 0.01, PLZ, g);
    P.cups = [0, 1, 2].map((i) => cyl(0.035, 0.03, 0.08, ['#4F7FE0', '#F29A3C', '#E8454E'][i], CUPX[i], TT + 0.04, PLZ - 0.02, g)); P.jug = cyl(0.05, 0.06, 0.17, '#BFE6EE', -5.1, TT + 0.085, -0.3, g, { mat: { transparent: true, opacity: 0.75 } });
    sph(0.05, '#8FCB4A', -4.3, 0.04, 0.5, g); }
  // ---------------------------------------------------------------- the lawn: the sapling with its blossom, the butterfly, two birds, the sill bird, petals
  { const s = grp(SAPLING.x, 0, SAPLING.z); cyl(0.025, 0.04, 0.9, '#8B6A44', 0, 0.45, 0, s); for (const [x, y, z, r] of [[0, 1.0, 0, 0.18], [0.12, 0.8, 0.05, 0.12], [-0.12, 0.85, -0.04, 0.12], [0.02, 1.15, 0.08, 0.1]]) sph(r, '#6FBE5C', x, y, z, s);
    P.blossom = grp(0.1, 0.98, 0.18, 0, s); for (let i = 0; i < 5; i++) { const p = sph(0.028, '#F6A8C0', cos(i * 1.2566) * 0.032, sin(i * 1.2566) * 0.032, 0, P.blossom, {}, [1, 1, 0.5]); void p; } sph(0.016, '#F4D44A', 0, 0, 0.012, P.blossom); P.blossom.scale.setScalar(0.01); P.anchors.blossom = V(SAPLING.x + 0.1, 0.98, SAPLING.z + 0.18); }
  P.butter = grp(0, 0, 0); { const wm = new THREE.MeshStandardMaterial({ color: '#F6C34A', roughness: 0.8, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), wm); w.name = `wing${s}`; w.scale.set(1, 1.3, 1); w.position.set(s * 0.03, 0, 0); P.butter.add(w); } box(0.008, 0.008, 0.05, '#3A2A1E', 0, 0, 0, P.butter); }
  P.birds = [0, 1, 2].map(() => { const b = grp(0, 0, 0); sph(0.04, '#4A5A8A', 0, 0, 0, b, {}, [1, 0.8, 1.4]); for (const s of [-1, 1]) { const w = box(0.1, 0.01, 0.05, '#4A5A8A', s * 0.06, 0, 0, b); w.name = `bw${s}`; } sph(0.03, '#4A5A8A', 0, 0.02, 0.06, b); return b; });
  P.petals = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), new THREE.MeshStandardMaterial({ color: '#F6C4D2', side: THREE.DoubleSide, roughness: 0.9 })); m.visible = false; g.add(m); return m; });
  // ---------------------------------------------------------------- sparkles (additive points) for the badges and the big star
  { const N = 36; const pos = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    P.sparkle = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFF3B0', size: 0.045, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); P.sparkle.frustumCulled = false; g.add(P.sparkle); }

  // ---------------------------------------------------------------- held things: [from, to, kid, side, dx, dy, dz] (dx along the palm's forearm side, dy up, dz forward)
  const HOLD = {
    star0: [[0, 6.6, 'teo', 'Right', 0, 0.08, 0.02], [46.96, 47.6, 'teo', 'Right', 0, 0.06, 0.03]],
    brush0: [[38.62, 44.4, 'teo', 'Right', 0, 0.02, 0.02]], brush1: [[38.62, 44.4, 'ama', 'Right', 0, 0.02, 0.02]], brush2: [[38.62, 44.4, 'nico', 'Right', 0, 0.02, 0.02]],
    ballS: [[49.5, 49.9, 'nico', 'Right', 0, 0.0, 0.04], [107.94, 109.4, 'teo', 'Right', 0, 0.05, 0.04], [119.9, 120.8, 'teo', 'Right', 0, 0.02, 0.04]],
    ballB: [[106.4, 108.0, 'nico', 'Right', 0, 0.2, 0.1]],
    soap: [[54.52, 56.4, 'nico', 'Right', 0, 0.03, 0.02]],
    teddy: [[116.2, 117.0, 'teo', 'Right', 0, -0.02, 0.05], [127.14, 134.7, 'teo', 'Right', 0, 0.0, 0.08]],
    apple0: [[92.0, 96.3, 'teo', 'Right', 0, -0.045, 0.0]], apple1: [[92.0, 96.3, 'ama', 'Right', 0, -0.045, 0.0]], apple2: [[92.0, 96.3, 'nico', 'Right', 0, -0.045, 0.0]],
    cup0: [[96.8, 98.6, 'teo', 'Right', 0, 0, 0]], cup1: [[96.8, 98.6, 'ama', 'Right', 0, 0, 0]], cup2: [[96.8, 98.6, 'nico', 'Right', 0, 0, 0]],
    blockA: [[118.6, 120.2, 'ama', 'Right', 0, 0.02, 0.03]], blockB: [[118.9, 120.5, 'nico', 'Right', 0, 0.02, 0.03]], blockC: [[119.1, 120.6, 'ama', 'Left', 0, 0.02, 0.03]], blockD: [[119.2, 120.8, 'nico', 'Left', 0, 0.02, 0.03]],
  };
  for (const [i, [, , kid, sq]] of STARS.entries()) if (i) HOLD[`star${i}`] = [[STARS[i][0], STARS[i][1], kid, 'Right', 0, 0.06, 0.03]];
  P.hold = HOLD;
  // rest places [x, y, z] by time: the prop sits there when no hold is active; [t0, [x,y,z]] keys (last t0 <= t wins)
  const scatter = [[-0.2, 0.06, 0.95], [0.15, 0.06, 0.7], [-0.45, 0.06, 0.55], [0.0, 0.17, 0.82]];
  const REST = {
    brush0: [[0, [-8.37, 0.62, -1.95]]], brush1: [[0, [-8.35, 0.62, -1.95]]], brush2: [[0, [-8.33, 0.62, -1.95]]],
    star0: [[0, LEDGE.toArray()]], ballS: [[0, [1.35, 0.06, 0.45]], [46.96, [5.1, PATIO.top + 0.06, -0.65]], [49.9, [4.9, PATIO.top + 0.06, 0.25]], [101.06, [7.9, 0.06, 0.5]], [109.4, [8.35, 0.06, 0.85]], [110.8, [8.3, 0.06, 0.8]], [113.44, [-0.5, 0.06, 0.9]], [120.8, [-2.0, 0.5, 1.2]]], ballB: [[0, [8.6, 0.225, 0.3]]],
    soap: [[0, [4.7, PATIO.top + 0.55, -0.33]], [56.4, [4.7, PATIO.top + 0.55, -0.33]]],
    teddy: [[0, [1.15, 0.22, -0.2]], [117.0, [0.35, 0.215, -1.9]], [134.7, [0.3, 0.2, -1.1]]],
    apple0: [[0, [-4.8, 0.326, PLZ]]], apple1: [[0, [-5.4, 0.326, PLZ]]], apple2: [[0, [-4.2, 0.326, PLZ]]],
    cup0: [[0, [CUPX[0], 0.36, PLZ - 0.02]]], cup1: [[0, [CUPX[1], 0.36, PLZ - 0.02]]], cup2: [[0, [CUPX[2], 0.36, PLZ - 0.02]]], blockA: [[0, scatter[0]], [120.2, [-2.0, 0.2, 1.15]]], blockB: [[0, scatter[1]], [120.5, [-2.02, 0.2, 1.22]]], blockC: [[0, scatter[2]], [120.6, [-1.96, 0.2, 1.3]]], blockD: [[0, scatter[3]], [120.8, [-2.0, 0.21, 1.2]]],
  };
  const objOf = (id) => id.startsWith('star') ? (id === 'star0' ? P.stars[0] : P.stars[+id.slice(4)]) : id.startsWith('brush') ? P.brush[+id[5]] : id.startsWith('apple') ? P.apples[+id[5]] : id.startsWith('cup') ? P.cups[+id[3]] : id.startsWith('block') ? P.blocks['ABCD'.indexOf(id[5])] : P[id];
  const restOf = (id, t) => { const K = REST[id]; if (!K) return null; let p = K[0][1]; for (const [a, q] of K) if (t >= a) p = q; return p; };
  P.carry = (t, handOf) => {
    { const f = handOf('teo', 'Right'); if (f) P.anchors.finger = f.clone().add(V(0, 0.05, 0)); }
    for (const [id, win0] of Object.entries(HOLD)) {
      const o = objOf(id); if (!o) continue; let hold = null; for (const w of win0) if (t >= w[0] - 0.001 && t <= w[1]) hold = w;
      if (id.startsWith('star') && id !== 'star0') { // a pressed star: in the presser's hand from the shot start, then on its square for good
        const i = +id.slice(4); const [t0, tp, kid, sq] = STARS[i]; o.visible = t >= t0;
        if (t >= tp) { o.position.copy(SQ(sq)).add(V(0.02, 0, 0)); o.rotation.set(0, PI / 2, 0); continue; }
        if (t < t0) continue; const h = handOf(kid, 'Right'); const sqp = SQ(sq).add(V(0.03, 0, 0)); const k = mj((t - (tp - 0.45)) / 0.45);
        if (h) { o.position.copy(h).lerp(sqp, k).add(V(0, 0.05 * (1 - k), 0)); o.rotation.set(0, PI / 2, 0); } continue; }
      if (id === 'star0') { o.visible = true; const tp = STARS[0][1]; if (t >= tp) { o.position.copy(SQ(0)).add(V(0.02, 0, 0)); o.rotation.set(0, PI / 2, 0); continue; } }
      if (hold) { const h = handOf(hold[2], hold[3]); if (h) { const k0 = mj((t - hold[0]) / 0.25), k1 = 1 - mj((t - (hold[1] - 0.25)) / 0.25); const r0 = restOf(id, hold[0] - 0.01) || [h.x, h.y, h.z]; const r1 = restOf(id, hold[1] + 0.01) || r0;
          const hp = h.clone().add(V(hold[4], hold[5], hold[6])); const from = V(...r0), to = V(...r1); o.position.copy(hp); if (k0 < 1) o.position.lerpVectors(from, hp, k0); else if (k1 < 1) o.position.lerpVectors(to, hp, k1); if (id === 'ballB') o.visible = true; continue; } }
      const r = restOf(id, t); if (r) o.position.set(...r);
      if (id === 'ballS') { /* a rolled ball: along the floor between the keys */ }
    }
    // the little ball rolls (49.5-51.5 nico to teo on the patio) and (109.5-110.8 teo to the bunny and back)
    { const roll = (a, b, p0, p1, rr) => { const k = (t - a) / (b - a); if (k >= 0 && k <= 1) { P.ballS.position.set(lerp(p0[0], p1[0], mj(k)), rr, lerp(p0[1], p1[1], mj(k))); P.ballS.visible = true; return true; } return false; };
      roll(49.9, 51.2, [5.1, -0.65], [4.9, 0.25], 0.06 + PATIO.top) || roll(109.4, 110.1, [8.35, 0.85], [8.2, 1.3], 0.06) || roll(110.2, 110.8, [8.2, 1.3], [8.3, 0.8], 0.06); }
    P.ballB.visible = t >= 101 && t < 112.06; P.blocks.forEach((b, i) => { b.rotation.y = 0.4 * i; });
    P.teddy.position.copy(objOf('teddy').position); P.duck.position.set(-0.7, 0.012, 1.2);
    for (const id of ['teddy']) if (HOLD[id] && !HOLD[id].some((w) => t >= w[0] && t <= w[1])) { const r = restOf(id, t); P.teddy.position.set(...r); }
  };
  // note: P.teddy is a Group: carry() sets position on it through objOf('teddy') = P.teddy
  // ---------------------------------------------------------------- the toothbrushes sit in the cup when not held
  P.update = (t) => {
    // the French door: opens 18.0-19.2 and 152.9-154.0 (shot 41), closes at 33
    const open = win(t, 18.0, 33.0, 1.2, 0.8) + win(t, 152.9, 160, 1.0, 0.8); P.doorL.rotation.y = -open * 1.55; P.doorR.rotation.y = open * 1.55;
    // the toy box lid
    P.lid.rotation.x = -win(t, 113.0, 123.0, 0.8, 0.8) * 1.7;
    // the board squares: sequential pulses
    P.sq.forEach((m, i) => { let k = 0; for (const [a, j] of PULSES) if (j === i) k = max(k, win(t, a, a + 0.5, 0.12, 0.35)); m.material.emissiveIntensity = 0.12 + 0.9 * k + (t > 145 && t < 152 ? 0.25 : 0); });
    // the big star: dark until the seventh star, then gold with a soft pulse
    const bigK = mj((t - 144.98) / 0.6); P.big.material.emissiveIntensity = bigK * (1.1 + 0.15 * sin(t * 4)); P.big.material.color.set('#F7C93A').multiplyScalar(0.55 + 0.45 * bigK); P.big.scale.setScalar(1 + 0.12 * bigK);
    // the three stars twinkle on "day" (84.6)
    P.stars.forEach((s, i) => { if (!s.visible) return; const tw = win(t, 84.6, 85.4, 0.1, 0.5) + win(t, 144.98, 146.5, 0.1, 0.9); s.material.emissiveIntensity = 0.08 + 0.7 * tw * (i < 3 || t > 144 ? 1 : 0); });
    // the lamp: on in the evening, dims on "rest your head"
    const lampK = mj((t - 123.0) / 0.8) * (1 - 0.7 * mj((t - 132.5) / 1.8)) * (1 - mj((t - 135.6) / 1.4)); P.lamp.material.emissiveIntensity = 1.6 * lampK; P.anchors.lampK = lampK;
    // the tap lever and the water (from 52.0 to 59.8)
    P.lever.rotation.z = -0.6 * win(t, 51.7, 59.8, 0.3, 0.4); P.water.visible = t >= 52.0 && t <= 59.8; if (P.water.visible) { P.water.scale.y = 0.9 + 0.1 * sin(t * 24); }
    // bubbles rise from the washstand (58.82-62.0); one pops on the bunny's nose at 59.0
    P.bubbles.forEach((b, i) => { const t0 = 58.6 + 0.2 * i; const u = (t - t0) / 2.2; b.visible = u > 0 && u < 1 && !(i === 2 && t > 59.0); if (b.visible) b.position.set(4.35 + 0.2 * sin(i * 2.1 + u * 3), PATIO.top + 0.66 + 0.9 * u, -0.45 + 0.12 * cos(i * 1.7 + u * 2)); });
    // the sapling's blossom opens 156.8-157.6
    P.blossom.scale.setScalar(0.01 + 0.99 * mj((t - 156.8) / 0.8));
    // the butterfly: arrives, lands on the blossom 158.5-165, then flies to Teo's finger at 169.4
    { const bf = P.butter; const wing = 0.9 * abs(sin(t * 17)); bf.children.forEach((c) => { if (c.name === 'wing1') c.rotation.y = -wing; if (c.name === 'wing-1') c.rotation.y = wing; });
      const bl = P.anchors.blossom; const fl = (a, b, p0, p1) => { const k = clamp((t - a) / (b - a)); return V(lerp(p0.x, p1.x, mj(k)) + 0.12 * sin(t * 3 + a) * (1 - k) * k * 4, lerp(p0.y, p1.y, mj(k)) + 0.1 * sin(t * 5) * k * (1 - k) * 4, lerp(p0.z, p1.z, mj(k))); };
      bf.visible = t > 157.4; let p;
      if (t < 158.5) p = fl(157.4, 158.5, V(bl.x + 0.5, bl.y + 0.4, bl.z + 0.2), bl.clone().add(V(0, 0.02, 0.02)));
      else if (t < 167.2) p = bl.clone().add(V(0, 0.02, 0.02)); else if (t < 169.4) p = fl(167.2, 169.4, bl, P.anchors.finger || bl); else p = (P.anchors.finger || bl).clone();
      bf.position.copy(p); bf.rotation.y = 0.8 * sin(t * 2); if ((t >= 158.5 && t < 167.2) || t >= 169.4) bf.scale.setScalar(1 + 0.0); }
    // two birds cross at 66.5 (high, east to west); one lands on the sill at 136.2 and stays
    P.birds.forEach((b, i) => { const u = (t - (66.3 + 0.35 * i)) / 3.2; const sillU = (t - 136.0) / 1.0; let vis = false;
      if (i < 2 && u > 0 && u < 1) { b.position.set(lerp(14, -8, u), 7.5 + 0.8 * i + 0.4 * sin(u * 9), -6 + 2 * i); b.rotation.y = -PI / 2; vis = true; }
      if (i === 2 && sillU > -1) { const k = mj(sillU); b.position.set(lerp(1.6, WINDOW.cx + 0.3, k), lerp(2.3, WINDOW.sill + 0.06, k), lerp(-3.4, KR.z0 + 0.12, k)); b.rotation.y = 0; vis = t > 135.0; }
      b.visible = vis; b.children.forEach((c) => { if (c.name === 'bw1') c.rotation.z = 0.7 * sin(t * 22 + i); if (c.name === 'bw-1') c.rotation.z = -0.7 * sin(t * 22 + i); }); if (i === 2 && t > 137.0) b.children.forEach((c) => { c.rotation.z = 0; }); });
    // petals drift from the oak 166.5-170.5
    P.petals.forEach((m, i) => { const u = (t - (166.4 + 0.45 * i)) / 3.0; m.visible = u > 0 && u < 1; if (m.visible) { m.position.set(11.0 + 1.6 * sin(i * 1.7) + 0.6 * u, 4.2 - 3.6 * u, -3.6 + 1.4 * cos(i * 2.1)); m.rotation.set(u * 6 + i, u * 5, i); } });
    // sparkles: short bursts around the cue points
    let burst = null; for (const c of SPARKS) if (t >= c && t < c + 1.2) burst = c;
    const sp = P.sparkle.geometry.attributes.position; const ctr = P.anchors.sparkAt?.(burst) || V(BOARD.x + 0.2, BOARD.y + 0.4, -0.4);
    if (burst != null) { const u = (t - burst) / 1.2; for (let i = 0; i < sp.count; i++) { const a = i * 2.399 + burst, r = 0.1 + 0.5 * u * (0.5 + 0.5 * sin(i * 3.1)); sp.setXYZ(i, ctr.x + 0.1 * u * (0.5 - (i % 3) * 0.5), ctr.y + r * sin(a), ctr.z + r * cos(a)); } sp.needsUpdate = true; P.sparkle.material.opacity = 0.9 * sin(PI * u); } else P.sparkle.material.opacity = 0;
    P.anchors.sparkAt = (c) => (c != null && c < 3 ? (P.anchors.finger ? P.anchors.finger.clone().add(V(0, 0.12, 0)) : null) : c != null && c >= 36 && c < 37 ? V(-8.85, 1.2, -1.9) : c != null && c >= 156 ? P.anchors.blossom : c != null && c >= 143 ? V(BOARD.x + 0.25, BOARD.y + 0.3, -0.4) : null);
    P.bite[0].visible = t > 94.45; P.bite[1].visible = t > 94.6; P.bite[2].visible = t > 94.3; P.doorAngle = open;
  };
  return P;
}
