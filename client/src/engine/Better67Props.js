// Episode 68 v3 "A Little Better Every Day": every prop that MOVES or is HELD: the detailed star board (north wall of the living room, facing the lens, seven day columns with a picture and the day's task),
// its seven felt stars and the big star, the toothbrushes and cup, the patio washstand with water, soap and bubbles, the apples, cups and jug, the balls, blocks, Teddy, toy box, the sapling with its blossom,
// the butterfly, birds and petals. Static furnishings are in Better67Decor.js. buildProps(ctx) -> P { group, update(t), carry(t, handOf), anchors }.
// update(t) animates what is NOT in a hand; carry(t, handOf) puts the held things in the hands (handOf(kid, side) -> world palm point or null). Held things are a pure function of t: [from, to, kid, side, dx, dy, dz] windows.
import * as THREE from 'three';
import { kit, mat, canvasTex } from './Better67Kit.js';
import { BOARD, SQ, DAYCOL, DAYS, DINE, VANITY, Z0, BED, DOOR, V as LV } from './Better67Layout.js';

export { BOARD, SQ, DAYCOL };
const { PI, sin, cos, min, max, abs, floor } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const win = (t, a, b, i = 0.3, o = 0.3) => mj((t - a) / i) * (1 - mj((t - b) / o));
export const texOf = () => null;

/** the pressed stars: [shot start (star in hand from), press time, kid, column] */
export const STARS = [[46.96, 47.6, 'teo', 0], [59.82, 60.55, 'ama', 1], [72.7, 73.9, 'nico', 2], [98.7, 99.45, 'teo', 3], [111.4, 112.85, 'ama', 4], [122.7, 123.38, 'nico', 5], [142.42, 143.96, 'teo', 6]];
export const LEDGE = V(BOARD.x0 - 0.05, BOARD.y0 - 0.02, BOARD.z + 0.1); // the hero star rests on the board's ledge
const PULSES = [[6.9, 0], [7.4, 1], [7.9, 2], [8.4, 3], [8.9, 4], [9.4, 5], [9.9, 6], [14.6, 0], [137.14, 0], [138.38, 1], [139.0, 2], [139.82, 3], [141.02, 4], [142.42, 5], [143.96, 6], [144.98, 0], [145.18, 1], [145.38, 2], [145.58, 3], [145.78, 4], [145.98, 5], [146.18, 6]];
const DAY_ACTIVE = [[36.22, 47.6], [49.32, 60.55], [62.24, 73.9], [88.16, 99.45], [101.06, 112.85], [113.44, 123.38], [123.86, 134.7]];
export const SPARKS = [2.2, 9.4, 14.6, 36.22, 46.4, 47.6, 60.55, 73.9, 84.6, 99.45, 112.85, 123.38, 143.96, 144.98, 157.3];
export const WASH = { x: 4.6, z: -1.1, bowls: { ama: 4.0, teo: 4.6, nico: 5.2 } };

// ------------------------------------------------------------------ the board picture (one canvas: header, seven day cards with a picture and the task)
const TASKS = [['Brush our', 'teeth'], ['Wash our', 'hands'], ['Stretch', '& move'], ['Eat healthy', 'food'], ['Look', 'and see'], ['Tidy our', 'toys'], ['Rest and', 'dream']];
const CAPTION = [['top to low,', 'shiny white'], ['soap and water,', 'rub, scrub'], ['up high, down low,', 'up and down'], ['an apple and', 'some water'], ['big and small,', 'round the tree'], ['pick them up,', 'put them there'], ['moon, teddy,', 'goodnight']];
function drawIcon(c, i, cx, cy) {
  const circ = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); }; const rect = (x, y, w, h, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
  const line = (x0, y0, x1, y1, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  circ(cx, cy, 98, '#FFFFFF');
  if (i === 0) { rect(cx - 62, cy + 8, 100, 20, '#4F7FE0', 10); rect(cx + 28, cy - 12, 38, 20, '#FFFFFF', 4); for (let k = 0; k < 5; k++) rect(cx + 32 + k * 7, cy - 32, 5, 22, '#33B5B0', 2); circ(cx - 25, cy - 40, 30, '#FFFFFF'); c.strokeStyle = '#4F7FE0'; c.lineWidth = 5; c.beginPath(); c.arc(cx - 25, cy - 40, 30, 0, 2 * PI); c.stroke(); circ(cx + 55, cy + 55, 8, '#FFE9A6'); }
  else if (i === 1) { circ(cx - 22, cy + 6, 36, '#F4C9A8'); circ(cx + 22, cy + 6, 36, '#F4C9A8'); for (let k = 0; k < 4; k++) { circ(cx - 46 + k * 9, cy - 38, 7, '#F4C9A8'); circ(cx + 12 + k * 9, cy - 38, 7, '#F4C9A8'); } for (const [x, y, r] of [[-62, -52, 14], [60, -58, 11], [0, -70, 16], [-8, 52, 9], [34, 46, 12]]) { circ(cx + x, cy + y, r, 'rgba(158,214,240,0.9)'); } }
  else if (i === 2) { circ(cx, cy - 52, 17, '#F4C9A8'); line(cx, cy - 36, cx, cy + 16, 12, '#58B96A'); line(cx, cy - 26, cx - 46, cy - 70, 10, '#F4C9A8'); line(cx, cy - 26, cx + 46, cy - 70, 10, '#F4C9A8'); line(cx, cy + 14, cx - 24, cy + 62, 12, '#4F7FE0'); line(cx, cy + 14, cx + 24, cy + 62, 12, '#4F7FE0'); circ(cx + 66, cy - 74, 14, '#F4D44A'); }
  else if (i === 3) { circ(cx - 24, cy + 8, 44, '#E8454E'); circ(cx - 24, cy + 8, 44, 'rgba(255,255,255,0.0)'); line(cx - 24, cy - 32, cx - 20, cy - 54, 6, '#7A5A3A'); c.fillStyle = '#58B96A'; c.beginPath(); c.ellipse(cx - 6, cy - 46, 18, 8, -0.5, 0, 2 * PI); c.fill(); rect(cx + 28, cy - 8, 44, 60, '#CFE6F6', 8); rect(cx + 28, cy + 16, 44, 36, '#9EC6E8', 6); }
  else if (i === 4) { line(cx - 30, cy + 70, cx - 30, cy - 10, 14, '#8B5E3C'); circ(cx - 30, cy - 36, 46, '#58B96A'); circ(cx - 58, cy - 12, 28, '#58B96A'); circ(cx + 5, cy - 18, 28, '#58B96A'); circ(cx + 52, cy + 38, 30, '#33B5B0'); circ(cx + 54, cy + 62, 14, '#E8454E'); }
  else if (i === 5) { rect(cx - 62, cy + 6, 124, 62, '#4F7FE0', 8); rect(cx - 70, cy - 8, 140, 24, '#6E94EA', 8); rect(cx - 44, cy - 56, 34, 34, '#E8454E', 4); rect(cx - 4, cy - 66, 34, 34, '#F4D44A', 4); rect(cx + 28, cy - 44, 34, 34, '#58B96A', 4); circ(cx, cy + 36, 10, '#FFFFFF'); }
  else { circ(cx - 12, cy - 12, 52, '#F6D84A'); circ(cx + 14, cy - 24, 46, '#FFFFFF'); for (const [x, y, r] of [[48, -52, 8], [-56, -54, 6], [56, 26, 6]]) circ(cx + x, cy + y, r, '#F6D84A'); rect(cx - 62, cy + 44, 124, 26, '#9A6BD6', 8); rect(cx - 62, cy + 30, 36, 18, '#FFFFFF', 8); }
}
function boardTexture() {
  const W = 2048, H = Math.round(W * (BOARD.y1 - BOARD.y0) / BOARD.w), ppm = W / BOARD.w; // px per metre
  return canvasTex(W, H, (c) => {
    c.fillStyle = '#FFF4DC'; c.fillRect(0, 0, W, H);
    const hh = (BOARD.y1 - 1.2) * ppm; c.fillStyle = '#2F6F8F'; c.fillRect(0, 0, W, hh); c.fillStyle = '#FFFFFF'; c.font = 'bold 96px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OUR STAR WEEK', W / 2, hh * 0.42); c.font = 'italic 44px sans-serif'; c.fillStyle = '#FFE9A6'; c.fillText('a little better every day', W / 2, hh * 0.82);
    for (const [x, y, r] of [[120, hh * 0.5, 34], [W - 120, hh * 0.5, 34], [240, hh * 0.3, 20], [W - 240, hh * 0.7, 20]]) { c.fillStyle = '#F7C93A'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); c.fill(); }
    const colW = BOARD.dx * ppm, x0 = (BOARD.x0 - BOARD.dx / 2 - (BOARD.cx - BOARD.w / 2)) * ppm;
    for (let i = 0; i < 7; i++) {
      const x = x0 + i * colW + 6, w = colW - 12, top = hh + 12, bot = H - 10; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(x, top, w, bot - top, 22); c.fill(); c.strokeStyle = DAYCOL[i]; c.lineWidth = 8; c.stroke();
      c.fillStyle = DAYCOL[i]; c.beginPath(); c.roundRect(x, top, w, 70, [22, 22, 0, 0]); c.fill(); c.fillStyle = '#FFFFFF'; c.font = 'bold 33px sans-serif'; c.fillText(DAYS[i], x + w / 2, top + 36);
      drawIcon(c, i, x + w / 2, top + 215);
      c.fillStyle = '#2B2B30'; c.font = 'bold 37px sans-serif'; c.fillText(TASKS[i][0], x + w / 2, top + 372); c.fillText(TASKS[i][1], x + w / 2, top + 415);
      c.fillStyle = '#6B5B4A'; c.font = 'italic 25px sans-serif'; c.fillText(CAPTION[i][0], x + w / 2, top + 462); c.fillText(CAPTION[i][1], x + w / 2, top + 494);
      const sy = (BOARD.y1 - BOARD.slotY) * ppm; c.setLineDash([12, 9]); c.strokeStyle = DAYCOL[i]; c.lineWidth = 6; c.beginPath(); c.arc(x + w / 2, sy, BOARD.size * ppm * 0.5, 0, 2 * PI); c.stroke(); c.setLineDash([]);
    }
  }, null, 8);
}

export function buildProps(C) {
  const { G, PATIO, SAPLING, house, decor } = C; const g = new THREE.Group(); g.name = 'better67_props'; G.add(g); const K = kit(g); const { box, rbox, cyl, sph, grp, star } = K;
  const P = { group: g, anchors: {}, held: {} }; const D = DINE;

  // ---------------------------------------------------------------- the star board: frame, picture, ledge, seven glows, seven felt stars, the big star
  { const bt = boardTexture(); const cz = BOARD.z; const cy = (BOARD.y0 + BOARD.y1) / 2; const bh = BOARD.y1 - BOARD.y0;
    box(BOARD.w + 0.1, bh + 0.1, 0.04, '#C98E4B', BOARD.cx, cy, cz - 0.02, g, { cast: false });
    const pic = K.plane(BOARD.w, bh, '#FFFFFF', BOARD.cx, cy, cz + 0.002, g, { m: new THREE.MeshStandardMaterial({ map: bt, color: '#FFFFFF', roughness: 0.9 }) });
    box(BOARD.w + 0.1, 0.035, 0.14, '#C98E4B', BOARD.cx, BOARD.y0 - 0.06, cz + 0.05, g); box(BOARD.w + 0.1, 0.03, 0.03, '#C98E4B', BOARD.cx, BOARD.y0 - 0.03, cz + 0.11, g);
    for (const s of [-1, 1]) { sph(0.03, '#E3C060', BOARD.cx + s * (BOARD.w / 2 + 0.02), BOARD.y1 + 0.02, cz + 0.02, g); cyl(0.004, 0.004, 0.4, '#6B4A2A', BOARD.cx + s * (BOARD.w / 2 - 0.2), BOARD.y1 + 0.2, cz + 0.03, g, { rot: [0, 0, s * 0.5] }); }
    P.glow = DAYCOL.map((c, i) => K.plane(BOARD.dx - 0.04, bh - 0.3, c, SQ(i).x, cy - 0.07, cz + 0.006, g, { m: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }) }));
    P.big = star(0.22, '#F7C93A', 0); P.big.position.set(BOARD.cx, BOARD.y1 + 0.42, cz + 0.05); g.add(P.big);
    P.stars = STARS.map((s, i) => { const st = star(i === 0 ? 0.085 : 0.08, '#F7C93A', 0.1); st.visible = false; g.add(st); return st; });
    for (const [x, s] of [[BOARD.cx - 0.75, 0.06], [BOARD.cx + 0.75, 0.06]]) { const st = star(s, '#F7C93A', 0.4); st.position.set(x, BOARD.y1 + 0.36, cz + 0.03); g.add(st); }
    // the flag garland over the board
    const flags = ['#E8454E', '#F29A3C', '#F4D44A', '#58B96A', '#33B5B0', '#4F7FE0', '#9A6BD6'];
    for (let k = 0; k < 20; k++) { const u = (k + 0.5) / 20; const x = BOARD.cx - 1.5 + u * 3.0; const sag = 0.14 * sin(PI * u); const sh = new THREE.Shape(); sh.moveTo(-0.07, 0); sh.lineTo(0.07, 0); sh.lineTo(0, -0.17); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: flags[k % 7], roughness: 0.9, side: THREE.DoubleSide })); m.position.set(x, 2.5 - sag, cz + 0.05); g.add(m); }
    box(3.0, 0.01, 0.01, '#EDE6D0', BOARD.cx, 2.5, cz + 0.05, g); P.anchors.ledge = LEDGE; }
  // ---------------------------------------------------------------- toy box, Teddy, blocks, duck, balls
  P.toybox = grp(-0.3, 0.012, 1.5); box(0.6, 0.34, 0.42, '#4F7FE0', 0, 0.17, 0, P.toybox); box(0.62, 0.03, 0.04, '#F6E6C4', 0, 0.34, 0.2, P.toybox); P.lid = grp(0, 0.34, -0.21, 0, P.toybox); box(0.62, 0.03, 0.44, '#6E94EA', 0, 0.015, 0.22, P.lid); for (const s of [-1, 1]) sph(0.025, '#E3C060', s * 0.22, 0.34, 0.2, P.toybox);
  P.teddy = grp(0, 0, 0); { const t = P.teddy; sph(0.09, '#C98E4B', 0, 0.09, 0, t, {}, [1, 1.1, 0.9]); sph(0.065, '#C98E4B', 0, 0.23, 0.0, t); sph(0.025, '#C98E4B', -0.05, 0.28, 0, t); sph(0.025, '#C98E4B', 0.05, 0.28, 0, t); sph(0.028, '#E7C089', 0, 0.215, 0.05, t); sph(0.012, '#2A2A30', 0, 0.225, 0.068, t); sph(0.008, '#2A2A30', -0.025, 0.245, 0.055, t); sph(0.008, '#2A2A30', 0.025, 0.245, 0.055, t);
    for (const s of [-1, 1]) { sph(0.03, '#C98E4B', s * 0.09, 0.1, 0.02, t); sph(0.03, '#C98E4B', s * 0.045, 0.01, 0.05, t); } box(0.1, 0.02, 0.02, '#E8454E', 0, 0.17, 0.05, t); }
  P.blocks = ['#E8454E', '#F4D44A', '#58B96A', '#4F7FE0'].map((c) => box(0.11, 0.11, 0.11, c, 0, 0, 0, g)); P.duck = grp(0, 0, 0); { sph(0.05, '#F6D84A', 0, 0.05, 0, P.duck); sph(0.035, '#F6D84A', 0, 0.11, 0.04, P.duck); box(0.04, 0.012, 0.03, '#F29A3C', 0, 0.105, 0.075, P.duck); }
  P.ballS = sph(0.06, '#E8454E', 0, 0.06, 0, g); P.ballB = sph(0.225, '#33B5B0', 0, 0.225, 0, g); P.ballB.visible = false;
  // ---------------------------------------------------------------- the bathroom cup and three toothbrushes (on the vanity)
  { const cz = (VANITY.z0 + VANITY.z1) / 2; P.cup = cyl(0.04, 0.035, 0.1, '#58B96A', -8.47, VANITY.top + 0.05, cz, g); P.brush = [0, 1, 2].map((i) => { const b = grp(0, 0, 0); box(0.012, 0.16, 0.012, ['#E8454E', '#F29A3C', '#4F7FE0'][i], 0, 0.08, 0, b); box(0.022, 0.03, 0.012, '#FFFFFF', 0, 0.17, 0, b); return b; }); }
  // ---------------------------------------------------------------- the patio washstand, the water, the soap and the bubbles
  { const w = grp(WASH.x, PATIO.top, WASH.z); box(2.0, 0.06, 0.55, '#C98E4B', 0, 0.5, 0, w); for (const [x, z] of [[-0.95, -0.22], [0.95, -0.22], [-0.95, 0.22], [0.95, 0.22]]) box(0.06, 0.5, 0.06, '#C98E4B', x, 0.25, z, w); box(2.0, 0.04, 0.5, '#B5805A', 0, 0.2, 0, w);
    P.lever = []; P.water = []; P.anchors.bowl = {};
    for (const [kid, bx] of Object.entries(WASH.bowls)) { const lx = bx - WASH.x; cyl(0.17, 0.14, 0.09, ['#BFE6EE', '#F6D4DA', '#FFF1B8'][['ama', 'teo', 'nico'].indexOf(kid)], lx, 0.58, 0, w); box(0.04, 0.14, 0.04, '#9AA3AE', lx, 0.62, -0.2, w); const lv = box(0.12, 0.02, 0.02, '#E8454E', lx, 0.7, -0.2, w); lv.geometry.translate(0.06, 0, 0); P.lever.push(lv); const wt = cyl(0.01, 0.01, 0.1, '#BFE6EE', lx, 0.63, -0.13, w, { mat: { transparent: true, opacity: 0.6 } }); wt.visible = false; P.water.push(wt); P.anchors.bowl[kid] = V(bx, PATIO.top + 0.62, WASH.z); }
    P.anchors.wash = (A) => { const x = A.pos('Hips').x; let best = 'teo', d = 9; for (const [k, bx] of Object.entries(WASH.bowls)) if (Math.abs(bx - x) < d) { d = Math.abs(bx - x); best = k; } return P.anchors.bowl[best].clone(); };
    P.soap = box(0.06, 0.03, 0.04, '#F6D4DA', 0, 0, 0, g); P.dish = cyl(0.06, 0.05, 0.015, '#FFFFFF', WASH.x + 0.3, PATIO.top + 0.54, WASH.z + 0.18, g);
    cyl(0.1, 0.08, 0.15, '#4F7FE0', WASH.x - 1.25, PATIO.top + 0.075, WASH.z + 0.3, g); // a bucket
    const bm = new THREE.MeshStandardMaterial({ color: '#E6F4FF', roughness: 0.1, transparent: true, opacity: 0.5 }); P.bubbles = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.012 * (i % 3), 10, 8), bm); m.visible = false; g.add(m); return m; }); }
  // ---------------------------------------------------------------- the kitchen things that move: apples (bitten), cups, the jug Mom pours from
  const APX = [D.kx.teo, D.kx.ama, D.kx.nico]; const CUPX = APX.map((x) => x + 0.27); const PLATE_TOP = D.top + 0.014;
  P.apples = APX.map(() => { const a = grp(0, 0, 0); sph(0.045, '#8FCB4A', 0, 0.045, 0, a); box(0.006, 0.025, 0.006, '#6B4A2A', 0, 0.1, 0, a); return a; }); P.bite = P.apples.map((a) => { const b = sph(0.026, '#F3EFC8', 0.03, 0.06, 0.03, a); b.visible = false; return b; });
  P.cups = [0, 1, 2].map((i) => cyl(0.035, 0.03, 0.08, ['#4F7FE0', '#F29A3C', '#E8454E'][i], CUPX[i], D.top + 0.04, D.plateZ - 0.02, g)); P.jug = cyl(0.05, 0.06, 0.17, '#BFE6EE', -3.65, D.top + 0.085, -0.28, g, { mat: { transparent: true, opacity: 0.75 } }); sph(0.0, '#FFFFFF', 0, 0, 0, g).visible = false;
  P.anchors.dine = { apple: APX, cup: CUPX, plateTop: PLATE_TOP, plateZ: D.plateZ, top: D.top };
  // ---------------------------------------------------------------- the lawn: the sapling with its blossom, the butterfly, birds, the sill bird, petals
  { const s = grp(SAPLING.x, 0, SAPLING.z); cyl(0.025, 0.04, 0.9, '#8B6A44', 0, 0.45, 0, s); for (const [x, y, z, r] of [[0, 1.0, 0, 0.18], [0.12, 0.8, 0.05, 0.12], [-0.12, 0.85, -0.04, 0.12], [0.02, 1.15, 0.08, 0.1]]) sph(r, '#6FBE5C', x, y, z, s);
    P.blossom = grp(0.1, 0.98, 0.18, 0, s); for (let i = 0; i < 5; i++) sph(0.028, '#F6A8C0', cos(i * 1.2566) * 0.032, sin(i * 1.2566) * 0.032, 0, P.blossom, {}, [1, 1, 0.5]); sph(0.016, '#F4D44A', 0, 0, 0.012, P.blossom); P.blossom.scale.setScalar(0.01); P.anchors.blossom = V(SAPLING.x + 0.1, 0.98, SAPLING.z + 0.18); }
  P.butter = grp(0, 0, 0); { const wm = new THREE.MeshStandardMaterial({ color: '#F6C34A', roughness: 0.8, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), wm); w.name = `wing${s}`; w.scale.set(1, 1.3, 1); w.position.set(s * 0.03, 0, 0); P.butter.add(w); } box(0.008, 0.008, 0.05, '#3A2A1E', 0, 0, 0, P.butter); }
  P.birds = [0, 1, 2].map(() => { const b = grp(0, 0, 0); sph(0.04, '#4A5A8A', 0, 0, 0, b, {}, [1, 0.8, 1.4]); for (const s of [-1, 1]) { const w = box(0.1, 0.01, 0.05, '#4A5A8A', s * 0.06, 0, 0, b); w.name = `bw${s}`; } sph(0.03, '#4A5A8A', 0, 0.02, 0.06, b); return b; });
  P.petals = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), new THREE.MeshStandardMaterial({ color: '#F6C4D2', side: THREE.DoubleSide, roughness: 0.9 })); m.visible = false; g.add(m); return m; });
  { const N = 36; const pos = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    P.sparkle = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFF3B0', size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); P.sparkle.frustumCulled = false; g.add(P.sparkle); }
  // chimney smoke puffs (exterior shots)
  P.smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: '#F4F4F4', transparent: true, opacity: 0.0, roughness: 1 })); m.castShadow = false; g.add(m); return m; });

  // ---------------------------------------------------------------- held things: [from, to, kid, side, dx, dy, dz]
  const HOLD = {
    star0: [[0, 6.6, 'teo', 'Right', 0, 0.08, 0.02], [46.96, 47.6, 'teo', 'Left', 0, 0.06, 0.03]],
    brush0: [[39.2, 44.4, 'teo', 'Right', 0, 0.02, 0.02]], brush1: [[39.2, 44.4, 'ama', 'Right', 0, 0.02, 0.02]], brush2: [[39.2, 44.4, 'nico', 'Right', 0, 0.02, 0.02]],
    ballS: [[51.3, 51.75, 'nico', 'Right', 0, 0.0, 0.04], [107.94, 109.4, 'teo', 'Right', 0, 0.05, 0.04], [119.9, 120.8, 'teo', 'Right', 0, 0.02, 0.04]],
    ballB: [[106.4, 108.0, 'nico', 'Right', 0, 0.2, 0.1]], soap: [[54.52, 56.4, 'nico', 'Right', 0, 0.03, 0.02]],
    teddy: [[116.2, 117.0, 'teo', 'Right', 0, -0.02, 0.05], [127.14, 134.7, 'teo', 'Right', 0, 0.0, 0.08]],
    apple0: [[92.0, 96.3, 'teo', 'Right', 0, -0.045, 0.0]], apple1: [[92.0, 96.3, 'ama', 'Right', 0, -0.045, 0.0]], apple2: [[92.0, 96.3, 'nico', 'Right', 0, -0.045, 0.0]],
    cup0: [[96.8, 98.6, 'teo', 'Right', 0, 0, 0]], cup1: [[96.8, 98.6, 'ama', 'Right', 0, 0, 0]], cup2: [[96.8, 98.6, 'nico', 'Right', 0, 0, 0]],
    jug: [[90.9, 93.6, 'mom', 'Right', 0, 0.0, 0.0]],
    blockA: [[118.6, 120.2, 'ama', 'Right', 0, 0.02, 0.03]], blockB: [[118.9, 120.5, 'nico', 'Right', 0, 0.02, 0.03]], blockC: [[119.1, 120.6, 'ama', 'Left', 0, 0.02, 0.03]], blockD: [[119.2, 120.8, 'nico', 'Left', 0, 0.02, 0.03]],
  };
  for (const [i, [, , kid]] of STARS.entries()) if (i) HOLD[`star${i}`] = [[STARS[i][0], STARS[i][1], kid, 'Left', 0, 0.06, 0.03]];
  P.hold = HOLD;
  const scatter = [[-0.2, 0.06, 0.55], [0.25, 0.06, 0.8], [-0.55, 0.06, 0.8], [0.0, 0.17, 0.62]]; const bx = (BED.x0 + BED.x1) / 2; const WT = PATIO.top;
  const REST = {
    brush0: [[0, [-8.50, VANITY.top + 0.02, -3.06]]], brush1: [[0, [-8.47, VANITY.top + 0.02, -3.04]]], brush2: [[0, [-8.44, VANITY.top + 0.02, -3.06]]],
    star0: [[0, LEDGE.toArray()]],
    ballS: [[0, [1.35, 0.06, 0.45]], [51.3, [WASH.x + 0.55, WT + 0.06, WASH.z - 0.45]], [52.7, [WASH.x - 0.3, WT + 0.06, WASH.z + 0.9]], [101.06, [7.9, 0.06, 0.5]], [109.4, [8.35, 0.06, 0.85]], [110.8, [8.3, 0.06, 0.8]], [113.44, [-0.5, 0.06, 0.9]], [120.8, [-0.3, 0.5, 1.5]]], ballB: [[0, [8.6, 0.225, 0.3]]],
    soap: [[0, [WASH.x + 0.3, WT + 0.55, WASH.z + 0.12]], [56.4, [WASH.x + 0.3, WT + 0.55, WASH.z + 0.12]]],
    teddy: [[0, [-1.45, 0.42, 0.1]], [117.0, [-1.45, 0.42, 0.1]], [123.0, [bx - 0.5, BED.top + 0.14, -2.55]], [134.7, [bx - 0.5, BED.top + 0.14, -2.6]]],
    apple0: [[0, [APX[0], PLATE_TOP, D.plateZ]]], apple1: [[0, [APX[1], PLATE_TOP, D.plateZ]]], apple2: [[0, [APX[2], PLATE_TOP, D.plateZ]]],
    cup0: [[0, [CUPX[0], D.top + 0.04, D.plateZ - 0.02]]], cup1: [[0, [CUPX[1], D.top + 0.04, D.plateZ - 0.02]]], cup2: [[0, [CUPX[2], D.top + 0.04, D.plateZ - 0.02]]], jug: [[0, [-3.65, D.top + 0.085, -0.28]]],
    blockA: [[0, scatter[0]], [120.2, [-0.3, 0.2, 1.45]]], blockB: [[0, scatter[1]], [120.5, [-0.32, 0.2, 1.52]]], blockC: [[0, scatter[2]], [120.6, [-0.26, 0.2, 1.6]]], blockD: [[0, scatter[3]], [120.8, [-0.3, 0.21, 1.5]]],
  };
  const objOf = (id) => id.startsWith('star') ? (id === 'star0' ? P.stars[0] : P.stars[+id.slice(4)]) : id.startsWith('brush') ? P.brush[+id[5]] : id.startsWith('apple') ? P.apples[+id[5]] : id.startsWith('cup') ? P.cups[+id[3]] : id.startsWith('block') ? P.blocks['ABCD'.indexOf(id[5])] : P[id];
  const restOf = (id, t) => { const Kk = REST[id]; if (!Kk) return null; let p = Kk[0][1]; for (const [a, q] of Kk) if (t >= a) p = q; return p; };
  const starPos = (sq) => V(SQ(sq).x, SQ(sq).y, BOARD.z + 0.014);
  P.carry = (t, handOf) => {
    { const f = handOf('teo', 'Right'); if (f) P.anchors.finger = f.clone().add(V(0, 0.05, 0)); }
    for (const [id, win0] of Object.entries(HOLD)) {
      const o = objOf(id); if (!o) continue; let hold = null; for (const w of win0) if (t >= w[0] - 0.001 && t <= w[1]) hold = w;
      if (id.startsWith('star') && id !== 'star0') { const i = +id.slice(4); const [t0, tp, kid, sq] = STARS[i]; o.visible = t >= t0;
        if (t >= tp) { o.position.copy(starPos(sq)); o.rotation.set(0, 0, 0); continue; }
        if (t < t0) continue; const h = handOf(kid, 'Left'); const sqp = starPos(sq).add(V(0, 0, 0.02)); const k = mj((t - (tp - 0.45)) / 0.45);
        if (h) { o.position.copy(h).lerp(sqp, k).add(V(0, 0.05 * (1 - k), 0)); o.rotation.set(0, 0, 0); } continue; }
      if (id === 'star0') { o.visible = true; const tp = STARS[0][1]; if (t >= tp) { o.position.copy(starPos(0)); o.rotation.set(0, 0, 0); continue; } }
      if (hold) { const h = handOf(hold[2], hold[3]); if (h) { const k0 = mj((t - hold[0]) / 0.25), k1 = 1 - mj((t - (hold[1] - 0.25)) / 0.25); const r0 = restOf(id, hold[0] - 0.01) || [h.x, h.y, h.z]; const r1 = restOf(id, hold[1] + 0.01) || r0;
          const hp = h.clone().add(V(hold[4], hold[5], hold[6])); const from = V(...r0), to = V(...r1); o.position.copy(hp); if (k0 < 1) o.position.lerpVectors(from, hp, k0); else if (k1 < 1) o.position.lerpVectors(to, hp, k1); if (id === 'ballB') o.visible = true; continue; } }
      const r = restOf(id, t); if (r) o.position.set(...r);
    }
    { const roll = (a, b, p0, p1, rr) => { const k = (t - a) / (b - a); if (k >= 0 && k <= 1) { P.ballS.position.set(lerp(p0[0], p1[0], mj(k)), rr, lerp(p0[1], p1[1], mj(k))); P.ballS.visible = true; return true; } return false; };
      roll(51.75, 52.7, [WASH.x + 0.55, WASH.z - 0.45], [WASH.x - 0.3, WASH.z + 0.9], 0.06 + WT) || roll(109.4, 110.1, [8.35, 0.85], [8.2, 1.3], 0.06) || roll(110.2, 110.8, [8.2, 1.3], [8.3, 0.8], 0.06); }
    P.ballB.visible = t >= 101 && t < 112.06; P.blocks.forEach((b, i) => { b.rotation.y = 0.4 * i; });
    P.duck.position.set(0.4, 0.012, 1.2);
  };
  // ---------------------------------------------------------------- per-time animation
  P.update = (t) => {
    const open = win(t, 18.0, 33.0, 1.2, 0.8) + win(t, 152.9, 160, 1.0, 0.8); house.doorL.rotation.y = -open * 1.55; house.doorR.rotation.y = open * 1.55; P.doorAngle = open;
    P.lid.rotation.x = -win(t, 113.0, 123.0, 0.8, 0.8) * 1.7;
    // the board: each day's card glows while its day is sung and until its star is placed; short pulses at the count-along and the recap
    P.glow.forEach((m, i) => { let k = 0; for (const [a, j] of PULSES) if (j === i) k = max(k, win(t, a, a + 0.6, 0.12, 0.4)); const [a0, a1] = DAY_ACTIVE[i]; k = max(k, 0.55 * win(t, a0, a1, 0.5, 0.8)); m.material.opacity = 0.34 * k + (t > 145 && t < 152 ? 0.1 : 0); });
    const bigK = mj((t - 144.98) / 0.6); P.big.material.emissiveIntensity = bigK * (1.1 + 0.15 * sin(t * 4)); P.big.material.color.set('#F7C93A').multiplyScalar(0.55 + 0.45 * bigK); P.big.scale.setScalar(1 + 0.12 * bigK);
    P.stars.forEach((s, i) => { if (!s.visible) return; const tw = win(t, 84.6, 85.4, 0.1, 0.5) + win(t, 144.98, 146.5, 0.1, 0.9); s.material.emissiveIntensity = 0.1 + 0.7 * tw * (i < 3 || t > 144 ? 1 : 0); });
    // the bedside lamp: on in the evening, dims when Mom says goodnight
    const lampK = mj((t - 123.0) / 0.8) * (1 - 0.7 * mj((t - 132.5) / 1.8)) * (1 - mj((t - 135.6) / 1.4)); (decor.lampShades || []).forEach((s) => { s.material.emissiveIntensity = 1.5 * lampK; }); P.anchors.lampK = lampK;
    P.lever.forEach((l) => { l.rotation.z = -0.6 * win(t, 51.7, 59.8, 0.3, 0.4); }); P.water.forEach((w, i) => { w.visible = t >= 52.0 + 0.2 * i && t <= 59.8; if (w.visible) w.scale.y = 0.9 + 0.1 * sin(t * 24 + i); });
    P.bubbles.forEach((b, i) => { const t0 = 58.6 + 0.2 * i; const u = (t - t0) / 2.2; b.visible = u > 0 && u < 1 && !(i === 2 && t > 59.0); if (b.visible) b.position.set(WASH.x - 0.6 + 0.3 * (i % 5) + 0.1 * sin(i * 2.1 + u * 3), PATIO.top + 0.66 + 0.9 * u, WASH.z + 0.12 * cos(i * 1.7 + u * 2)); });
    P.blossom.scale.setScalar(0.01 + 0.99 * mj((t - 156.8) / 0.8));
    { const bf = P.butter; const wing = 0.9 * abs(sin(t * 17)); bf.children.forEach((c) => { if (c.name === 'wing1') c.rotation.y = -wing; if (c.name === 'wing-1') c.rotation.y = wing; });
      const bl = P.anchors.blossom; const fl = (a, b, p0, p1) => { const k = clamp((t - a) / (b - a)); return V(lerp(p0.x, p1.x, mj(k)) + 0.12 * sin(t * 3 + a) * (1 - k) * k * 4, lerp(p0.y, p1.y, mj(k)) + 0.1 * sin(t * 5) * k * (1 - k) * 4, lerp(p0.z, p1.z, mj(k))); };
      bf.visible = t > 157.4; let p;
      if (t < 158.5) p = fl(157.4, 158.5, V(bl.x + 0.5, bl.y + 0.4, bl.z + 0.2), bl.clone().add(V(0, 0.02, 0.02)));
      else if (t < 167.2) p = bl.clone().add(V(0, 0.02, 0.02)); else if (t < 169.4) p = fl(167.2, 169.4, bl, P.anchors.finger || bl); else p = (P.anchors.finger || bl).clone();
      bf.position.copy(p); bf.rotation.y = 0.8 * sin(t * 2); }
    P.birds.forEach((b, i) => { const u = (t - (66.3 + 0.35 * i)) / 3.2; const sillU = (t - 136.0) / 1.0; let vis = false;
      if (i < 2 && u > 0 && u < 1) { b.position.set(lerp(14, -8, u), 7.5 + 0.8 * i + 0.4 * sin(u * 9), -6 + 2 * i); b.rotation.y = -PI / 2; vis = true; }
      if (i === 2 && sillU > -1) { const k = mj(sillU); const wx = -13.7; b.position.set(lerp(-12.0, wx + 0.3, k), lerp(3.3, 1.4 + 0.06, k), lerp(-4.4, Z0 + 0.12, k)); b.rotation.y = 0; vis = t > 135.0; }
      b.visible = vis; b.children.forEach((c) => { if (c.name === 'bw1') c.rotation.z = 0.7 * sin(t * 22 + i); if (c.name === 'bw-1') c.rotation.z = -0.7 * sin(t * 22 + i); }); if (i === 2 && t > 137.0) b.children.forEach((c) => { c.rotation.z = 0; }); });
    P.petals.forEach((m, i) => { const u = (t - (166.4 + 0.45 * i)) / 3.0; m.visible = u > 0 && u < 1; if (m.visible) { m.position.set(11.0 + 1.6 * sin(i * 1.7) + 0.6 * u, 4.2 - 3.6 * u, -3.6 + 1.4 * cos(i * 2.1)); m.rotation.set(u * 6 + i, u * 5, i); } });
    P.smoke.forEach((m, i) => { const u = ((t * 0.18 + i / 6) % 1); m.position.set(-2.3 + 0.9 * u + 0.1 * sin(i * 3 + t), 5.2 + 1.6 * u, -1.6 + 0.2 * sin(i + t * 0.7)); m.scale.setScalar(0.6 + 1.0 * u); m.material.opacity = 0.55 * sin(PI * u) * (t > 33.8 && t < 36.3 ? 1 : 0.0) + (t > 152 ? 0.35 * sin(PI * u) : 0); });
    let burst = null; for (const c of SPARKS) if (t >= c && t < c + 1.2) burst = c;
    const sp = P.sparkle.geometry.attributes.position; const ctr = P.anchors.sparkAt?.(burst) || V(BOARD.cx, 1.0, BOARD.z + 0.25);
    if (burst != null) { const u = (t - burst) / 1.2; for (let i = 0; i < sp.count; i++) { const a = i * 2.399 + burst, r = 0.1 + 0.5 * u * (0.5 + 0.5 * sin(i * 3.1)); sp.setXYZ(i, ctr.x + r * cos(a), ctr.y + r * sin(a), ctr.z + 0.1 * u * (0.5 - (i % 3) * 0.5)); } sp.needsUpdate = true; P.sparkle.material.opacity = 0.9 * sin(PI * u); } else P.sparkle.material.opacity = 0;
    const PRESS = { 47.6: 0, 60.55: 1, 73.9: 2, 99.45: 3, 112.85: 4, 123.38: 5, 143.96: 6 };
    P.anchors.sparkAt = (c) => (c != null && c < 3 ? (P.anchors.finger ? P.anchors.finger.clone().add(V(0, 0.12, 0)) : null) : c != null && PRESS[c] != null ? SQ(PRESS[c]).add(V(0, 0, 0.06)) : c != null && c >= 156 ? P.anchors.blossom : c != null && c >= 143 ? V(BOARD.cx, 1.1, BOARD.z + 0.3) : c === 36.22 ? V(SQ(0).x, 1.0, BOARD.z + 0.2) : null);
    P.bite[0].visible = t > 94.45; P.bite[1].visible = t > 94.6; P.bite[2].visible = t > 94.3;
  };
  void LV; void DOOR; void floor; void rbox; void mat;
  return P;
}
