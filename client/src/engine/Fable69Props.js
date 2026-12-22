// Episode 69 v2 "A Little Better Every Day" (Fable direction; user feedback V1): every prop that MOVES or is HELD, and the hero Week Flower Bed.
// buildProps(ctx) -> P { group, update(t, pts), carry(t, handOf, pts), anchors, track }.
// OBJECT TRACKS (v2, the cure for the flying teddy and toys): every held thing has ONE timeline of states [from, to, mode, args]:
//   'rest' (a world point on a support), 'palm' (in one palm), 'both' (between the palms), 'hug' (against a child's chest, facing out), 'brush' (grip in the palm,
//   the head at the lips), 'in' (inside the basket, moves with it), 'fn' (a physical path: roll, drop and bounce, fall into the chest).
// A state changes only at a cut or where a hand job brings the palm to the thing (the grab) or the thing to its support (the release); a short ease (gi / go <= 0.15 s)
// absorbs the last few centimetres of IK error. Nothing ever lerps across the room. Everything is a pure function of song time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { kit, mat, canvasTex } from './Fable69Kit.js';
import { BOARD, SQ, DAYCOL, DAYS, DINE, VANITY, Z0, BED, DOOR, FB, PLAY, BASIN, WASHB, TOYS, V as LV } from './Fable69Layout.js';
import { heroPlant, Bucket, addShrub, leafGeo, rnd, LEAF, LEAF2, LEAF3 } from './Fable69Plants.js';
import { wingOutline, wingTex, WING } from './Rose60Tex.js';

export { BOARD, SQ, DAYCOL };
const { PI, sin, cos, min, max, abs, floor, sqrt, hypot } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const win = (t, a, b, i = 0.3, o = 0.3) => mj((t - a) / i) * (1 - mj((t - b) / o));
export const texOf = () => null;

export const SPARKS = [8.9, 47.2, 60.0, 73.3, 98.9, 112.3, 142.6, 144.2, 145.4];
export const WASH = { x: WASHB.x, z: WASHB.zb, bowls: { ama: WASHB.ama.x, teo: WASHB.teo.x, nico: WASHB.nico.x } };
/** a bloom opens: [start, fully open] per day (PLAN shots 15, 20, 25, 33, 38, 48): UNCHANGED from v1 (protected) */
export const BLOOM = [[47.0, 48.3], [59.8, 61.1], [73.2, 74.0], [98.7, 100.0], [112.1, 113.4], [142.4, 143.7], [144.0, 145.3]];
export const CAN = { x: -4.0, z: 2.95 };
export const BUNT = { x0: -7.4, x1: -2.2, z: 3.6, y: 2.45 };
export const CAP = FB.soil + 0.035;
export const TEDDY_S = 0.62, TEDDY_C = 0.15 * 0.62; // the teddy's one scale everywhere, and its centre height above its bottom
export const lidAngle = (t) => -win(t, 115.75, 121.9, 0.6, 0.4) * 1.7; // v4: Ama lifts the lid as Saturday starts and holds it until the last toy is in
export const LEVER_T0 = { ama: 51.6, teo: 52.0, nico: 52.2 };
export const leverAngle = (kid, t) => 0.5 * win(t, LEVER_T0[kid] + 0.35, 59.8, 0.3, 0.4);
export const rollX = (t) => { const u = clamp((t - 109.05) / 1.2); return lerp(6.65, 8.08, 1 - (1 - u) * (1 - u)); }; // the top of the bed's terracotta coping

// ------------------------------------------------------------------ the day signs: one big picture + the day name (Friday adds BIG / SMALL under its two balls)
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function ballPic(c, x, y, r) { const cols = ['#E8454E', '#F4D44A', '#4F7FE0', '#58B96A']; for (let k = 0; k < 4; k++) { c.fillStyle = cols[k]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2 + k * PI / 2 + 0.25, -PI / 2 + (k + 1) * PI / 2 + 0.25); c.closePath(); c.fill(); }
  c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(2, r * 0.09); for (let k = 0; k < 4; k++) { const a = -PI / 2 + k * PI / 2 + 0.25; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a + 0.5) * r * 0.55, y + sin(a + 0.5) * r * 0.55, x + cos(a) * r, y + sin(a) * r); c.stroke(); }
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, r * 0.16, 0, 2 * PI); c.fill(); c.strokeStyle = 'rgba(40,40,60,0.55)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.12, -0.6, 0, 2 * PI); c.fill(); }
function hand(c, x, y, s, flip) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.fillStyle = '#F4C9A8'; c.strokeStyle = '#C98E6E'; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, 0, 24, 28, 0, 0, 2 * PI); c.fill(); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(-15 + k * 10, -30 - (k === 1 || k === 2 ? 6 : 0), 5, 13, 0, 0, 2 * PI); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(26, 4, 6, 13, -0.9, 0, 2 * PI); c.fill(); c.stroke(); c.restore(); }
function drawIcon(c, i, cx, cy) {
  const circ = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); }; const rect = (x, y, w, h, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
  const line = (x0, y0, x1, y1, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  if (i === 0) { rect(cx - 62, cy + 6, 118, 22, '#F4D44A', 11); rect(cx + 40, cy - 14, 40, 24, '#FFFFFF', 5); c.strokeStyle = '#F4D44A'; c.lineWidth = 4; c.strokeRect(cx + 40, cy - 14, 40, 24); for (let k = 0; k < 5; k++) rect(cx + 44 + k * 7, cy - 34, 5, 22, '#33B5B0', 2); circ(cx - 30, cy - 36, 8, '#BFE6EE'); circ(cx - 8, cy - 52, 6, '#BFE6EE'); circ(cx + 6, cy - 34, 5, '#BFE6EE'); }
  else if (i === 1) { // TUESDAY: a tap, a stream of blue water, two open hands under it, soap bubbles
    rect(cx - 70, cy - 92, 84, 22, '#9AA6B4', 10); rect(cx - 6, cy - 92, 22, 44, '#9AA6B4', 8); rect(cx - 34, cy - 104, 22, 16, '#E8454E', 5);
    c.fillStyle = '#5AB4F0'; c.beginPath(); c.moveTo(cx - 2, cy - 48); c.quadraticCurveTo(cx + 4, cy - 10, cx - 4, cy + 4); c.lineTo(cx + 18, cy + 4); c.quadraticCurveTo(cx + 18, cy - 10, cx + 12, cy - 48); c.closePath(); c.fill();
    hand(c, cx - 22, cy + 30, 1.05, false); hand(c, cx + 36, cy + 30, 1.05, true); for (let k = 0; k < 6; k++) circ(cx - 30 + k * 13, cy + 8 + (k % 2) * 8, 5, '#5AB4F0');
    for (const [x, y, r] of [[-70, -30, 13], [62, -40, 11], [74, 8, 9], [-78, 14, 8], [40, -70, 7]]) { circ(cx + x, cy + y, r, 'rgba(190,230,250,0.85)'); c.strokeStyle = '#6BAAD0'; c.lineWidth = 3; c.beginPath(); c.arc(cx + x, cy + y, r, 0, 2 * PI); c.stroke(); circ(cx + x - r * 0.35, cy + y - r * 0.35, r * 0.25, '#FFFFFF'); } }
  else if (i === 2) { circ(cx, cy - 56, 19, '#F4C9A8'); line(cx, cy - 38, cx, cy + 20, 14, '#58B96A'); line(cx, cy - 28, cx - 50, cy - 74, 11, '#F4C9A8'); line(cx, cy - 28, cx + 50, cy - 74, 11, '#F4C9A8'); line(cx, cy + 16, cx - 26, cy + 68, 13, '#4F7FE0'); line(cx, cy + 16, cx + 26, cy + 68, 13, '#4F7FE0'); circ(cx + 70, cy - 78, 15, '#F4D44A'); }
  else if (i === 3) { circ(cx - 14, cy + 10, 50, '#E8454E'); circ(cx + 6, cy + 4, 10, 'rgba(255,255,255,0.35)'); line(cx - 14, cy - 36, cx - 8, cy - 62, 7, '#7A5A3A'); c.fillStyle = '#58B96A'; c.beginPath(); c.ellipse(cx + 10, cy - 54, 22, 9, -0.5, 0, 2 * PI); c.fill(); }
  else if (i === 4) { // FRIDAY: two matching balls, one BIG and one SMALL, with a clear gap
    ballPic(c, cx - 38, cy - 14, 54); ballPic(c, cx + 70, cy + 18, 22);
    c.fillStyle = '#1F2A55'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BIG', cx - 38, cy + 62); c.fillText('SMALL', cx + 70, cy + 62); }
  else if (i === 5) { rect(cx - 64, cy + 6, 128, 64, '#4F7FE0', 8); c.save(); c.translate(cx - 70, cy + 4); c.rotate(-0.5); rect(0, -26, 144, 22, '#6E94EA', 8); c.restore(); rect(cx - 36, cy - 30, 30, 30, '#E8454E', 5); rect(cx + 2, cy - 44, 30, 30, '#F4D44A', 5); circ(cx + 42, cy - 14, 16, '#58B96A');
    c.fillStyle = '#F29A3C'; c.beginPath(); c.moveTo(cx - 6, cy - 92); c.lineTo(cx + 22, cy - 92); c.lineTo(cx + 22, cy - 70); c.lineTo(cx + 34, cy - 70); c.lineTo(cx + 8, cy - 50); c.lineTo(cx - 18, cy - 70); c.lineTo(cx - 6, cy - 70); c.closePath(); c.fill(); circ(cx, cy + 38, 10, '#FFFFFF'); }
  else { circ(cx - 10, cy - 8, 56, '#F6D84A'); circ(cx + 18, cy - 20, 50, '#FFFFFF'); for (const [x, y, r] of [[56, -52, 9], [-60, -56, 7], [60, 30, 7]]) circ(cx + x, cy + y, r, '#F6D84A'); }
}
const signTexture = (i) => canvasTex(256, 290, (c, w, h) => {
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); const col = DAYCOL[i] === '#FFFFFF' ? '#B8B8D0' : DAYCOL[i]; c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
  drawIcon(c, i, 128, i === 4 ? 112 : 122);
  c.fillStyle = '#1F2A55'; c.font = `bold ${i === 2 || i === 5 ? 40 : 44}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], 128, 252);
}, null, 8);

// ------------------------------------------------------------------ shared object builders
/** a children's playground ball: curved multicolour gores (red, yellow, blue, green) with rounded light seams, white pole caps, a valve; rubber sheen */
export function panelBall(r) {
  const g = new THREE.SphereGeometry(r, 44, 30); const P = g.attributes.position; const cols = ['#E8454E', '#F4D44A', '#4F7FE0', '#58B96A'].map((c) => new THREE.Color(c)); const white = new THREE.Color('#F7F4EC'); const seam = new THREE.Color('#FFFFFF');
  const cl = new Float32Array(P.count * 3); const c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const yy = y / r; const ph = Math.atan2(z, x) + 0.85 * yy; const u = ((ph / (PI / 2)) % 4 + 4) % 4; const k = floor(u); const f = u - k; const edge = min(f, 1 - f) * (PI / 2) * sqrt(max(0, 1 - yy * yy));
    c.copy(cols[k]); if (abs(yy) > 0.9) c.copy(white); else if (edge < 0.035) c.lerp(seam, 0.85 * (1 - edge / 0.035)); else c.multiplyScalar(0.97 + 0.03 * sin(x * 90) * sin(z * 80)); cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0 })); m.castShadow = true; m.receiveShadow = true;
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.05, r * 0.06, r * 0.06, 10), new THREE.MeshStandardMaterial({ color: '#D8D8D8', roughness: 0.5 })); valve.position.set(0, r * 0.995, 0); m.add(valve);
  const holder = new THREE.Group(); holder.add(m); holder.userData.r = r; holder.userData.mesh = m; return holder;
}
/** a recognisable plush teddy (sitting, bottom at y 0, facing +z): eyes with highlights ON the head surface, muzzle, nose, stitched smile, round ears with inner felt, arms, legs, paw pads, a bow */
export function buildTeddy(K, parent) {
  const t = K.grp(0, 0, 0, 0, parent); const fur = '#E3CBA0', felt = '#F3E6CC', pad = '#6E94EA', dark = '#2A2024';
  const plush = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1.0 });
  const S = (r, c, x, y, z, sc, m) => { const s = K.sph(r, c, x, y, z, t, { m: m || plush(c) }, sc); return s; };
  S(0.092, fur, 0, 0.112, 0, [1, 1.1, 0.86]); S(0.06, felt, 0, 0.105, 0.05, [1, 1.15, 0.5]); // body, felt tummy
  S(0.08, fur, 0, 0.268, 0.0); // head (front surface z 0.08)
  S(0.036, felt, 0, 0.25, 0.064, [1.15, 0.85, 0.8]); S(0.012, '#3A2620', 0, 0.262, 0.094, [1.35, 0.9, 0.85]); // muzzle, nose
  for (const s of [-1, 1]) { const ex = s * 0.03, ey = 0.29; const ez = sqrt(max(0, 0.08 * 0.08 - ex * ex - (ey - 0.268) ** 2)); S(0.0125, dark, ex, ey, ez - 0.004, [1, 1.1, 0.7], new THREE.MeshStandardMaterial({ color: dark, roughness: 0.25 })); S(0.0036, '#FFFFFF', ex + s * -0.003, ey + 0.004, ez + 0.006, null, new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.4 })); }
  { const sm = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0022, 6, 14, PI * 0.8), new THREE.MeshStandardMaterial({ color: '#3A2620', roughness: 0.8 })); sm.position.set(0, 0.25, 0.096); sm.rotation.z = PI + PI * 0.1; t.add(sm);
    K.cyl(0.0018, 0.0018, 0.016, '#3A2620', 0, 0.249 + 0.006, 0.097, t, { rot: [0.15, 0, 0] }); }
  for (const s of [-1, 1]) { S(0.033, fur, s * 0.062, 0.335, -0.004, [1, 1, 0.55]); S(0.019, felt, s * 0.062, 0.333, 0.009, [1, 1, 0.4]); }
  for (const s of [-1, 1]) { const arm = K.cyl(0.027, 0.03, 0.1, fur, s * 0.098, 0.14, 0.035, t, { rot: [0.9, 0, s * -0.5], m: plush(fur) }); void arm; S(0.032, fur, s * 0.118, 0.098, 0.082, null); S(0.018, felt, s * 0.12, 0.098, 0.108, [1, 1, 0.5]);
    S(0.045, fur, s * 0.055, 0.04, 0.055, [1, 0.88, 1.35]); S(0.028, pad, s * 0.055, 0.04, 0.112, [1, 1.05, 0.35]); }
  for (const s of [-1, 1]) K.cone(0.022, 0.04, '#E8454E', s * 0.024, 0.205, 0.072, t, { rot: [0, 0, s * PI / 2] }); K.sph(0.011, '#E8454E', 0, 0.205, 0.076, t);
  t.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return t;
}
/** a child's toothbrush: rounded handle with a thicker rubber grip, slim neck, a head with bristles (+z) and a dab of paste; along +y from the origin (0.16 m) */
function buildBrush(K, parent, color) {
  const b = K.grp(0, 0, 0, 0, parent); const handleM = new THREE.MeshStandardMaterial({ color, roughness: 0.35 }); const grip = '#' + new THREE.Color(color).lerp(new THREE.Color('#FFFFFF'), 0.45).getHexString();
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.09, 4, 10), handleM); cap.position.y = 0.055; b.add(cap);
  K.cyl(0.0098, 0.0098, 0.045, grip, 0, 0.038, 0, b, { mat: { roughness: 0.8 } }, 14); K.cyl(0.0048, 0.006, 0.035, color, 0, 0.115, 0, b, { m: handleM }, 10);
  K.rbox(0.017, 0.03, 0.009, color, 0, 0.142, 0, b, { m: handleM }, 0.004);
  const br = K.rbox(0.014, 0.024, 0.011, '#FFFFFF', 0, 0.143, 0.009, b, { mat: { roughness: 0.9 } }, 0.003); void br; K.rbox(0.006, 0.02, 0.0115, '#7FC8F0', 0, 0.143, 0.0092, b, { mat: { roughness: 0.9 } }, 0.002);
  K.sph(0.0062, '#E6F6FF', 0, 0.146, 0.017, b, { mat: { roughness: 0.5 } }, [1.2, 1.5, 0.8]); b.userData.head = 0.143; return b;
}

export function buildProps(C) {
  const { G, house, decor } = C; const g = new THREE.Group(); g.name = 'fable69_props'; G.add(g); const K = kit(g); const { box, rbox, cyl, sph, grp } = K;
  const P = { group: g, anchors: {}, held: {} }; const D = DINE;

  // ================================================================ THE WEEK FLOWER BED (hero): one continuous raised bed, stone base, terracotta coping, rich soil, pebbles, ground foliage, seven plants, seven signs
  { const x0 = FB.plX0, x1 = FB.plX1, z0 = FB.plZ0, z1 = FB.plZ1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, pw = x1 - x0, pd = z1 - z0; const R = rnd(6901);
    // the stone wall: two courses of rounded natural stones with colour variation, merged
    { const geos = []; const tone = ['#B9AE9C', '#A89C88', '#C4B8A2', '#9E927E', '#B3A48C'].map((c) => new THREE.Color(c)); const put = (w, h, d, x, y, z, ry, ci) => { const gg = new RoundedBoxGeometry(w, h, d, 2, min(0.035, h / 2.2, w / 2.2)); gg.rotateY(ry); gg.translate(x, y, z); const n = gg.attributes.position.count; const cl = new Float32Array(n * 3); const c = tone[ci % tone.length].clone().multiplyScalar(0.94 + 0.12 * R()); for (let i = 0; i < n; i++) { cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b; } gg.setAttribute('color', new THREE.BufferAttribute(cl, 3)); geos.push(gg.index ? gg.toNonIndexed() : gg); };
      const course = (y, h, off) => { const run = (ax0, ax1, fixed, alongX) => { let s = ax0 + off * 0.11; let i = 0; while (s < ax1 - 0.02) { const w = min(ax1 - s, 0.16 + 0.1 * R()); const c = s + w / 2; if (alongX) put(w - 0.012, h, 0.11, c, y, fixed, (R() - 0.5) * 0.05, i++); else put(0.11, h, w - 0.012, fixed, y, c, (R() - 0.5) * 0.05, i++); s += w; } };
        run(x0 - 0.06, x1 + 0.06, z1 + 0.0, true); run(x0 - 0.06, x1 + 0.06, z0 - 0.0, true); run(z0 + 0.05, z1 - 0.05, x0 - 0.0, false); run(z0 + 0.05, z1 - 0.05, x1 + 0.0, false); };
      course(0.068, 0.13, 0); course(0.2, 0.125, 1);
      const m = new THREE.Mesh(mergeAll(geos), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.castShadow = true; m.receiveShadow = true; m.name = 'fable69_bed_stones'; g.add(m); }
    // the terracotta coping (rounded caps all round)
    const tc = new THREE.MeshStandardMaterial({ color: '#C8734F', roughness: 0.8 });
    for (const [w, d, x, z] of [[pw + 0.2, 0.15, cx, z1 + 0.0], [pw + 0.2, 0.15, cx, z0 - 0.0], [0.15, pd - 0.1, x0, cz], [0.15, pd - 0.1, x1, cz]]) rbox(w, 0.045, d, '#C8734F', x, FB.soil + 0.012, z, g, { m: tc }, 0.02);
    // the soil: a gently domed, tilled surface in three browns
    { const nx = 60, nz = 8; const sg = new THREE.PlaneGeometry(pw - 0.1, pd - 0.1, nx, nz); sg.rotateX(-PI / 2); const Ps = sg.attributes.position; const cl = new Float32Array(Ps.count * 3); const B1 = new THREE.Color('#5A3E2B'), B2 = new THREE.Color('#6E4C33'), B3 = new THREE.Color('#47311F'); const c = new THREE.Color();
      for (let i = 0; i < Ps.count; i++) { const x = Ps.getX(i), z = Ps.getZ(i); const u = (z + (pd - 0.1) / 2) / (pd - 0.1); const n = 0.5 + 0.5 * sin(x * 23 + z * 41) * sin(x * 7.3 - z * 13); Ps.setY(i, 0.018 * sin(PI * u) + 0.006 * n); c.copy(B1).lerp(B2, n).lerp(B3, 0.4 * (0.5 + 0.5 * sin(x * 3.1 + z * 17))); cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b; }
      sg.computeVertexNormals(); sg.setAttribute('color', new THREE.BufferAttribute(cl, 3)); const soil = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); soil.position.set(cx, FB.soil - 0.012, cz); soil.receiveShadow = true; soil.name = 'fable69_bed_soil'; g.add(soil);
      box(pw - 0.1, FB.soil - 0.05, pd - 0.1, '#4A3424', cx, (FB.soil - 0.05) / 2 + 0.01, cz, g, { cast: false }); }
    // pebbles and low ground foliage (kept clear of every stem and sign stake)
    { const B = new Bucket(); const near = (x, z) => { for (let i = 0; i < 7; i++) if (hypot(x - (FB.x0 + FB.dx * i), z - FB.z) < 0.09 || hypot(x - (FB.x0 + FB.dx * i), z - FB.signZ) < 0.05) return true; return false; };
      for (let k = 0; k < 70; k++) { const x = x0 + 0.1 + R() * (pw - 0.2), z = z0 + 0.07 + R() * (pd - 0.14); if (near(x, z)) continue; const pg = new THREE.IcosahedronGeometry(0.009 + 0.012 * R(), 1); pg.scale(1.3, 0.55, 1); B.add(['#D8D2C4', '#BDB4A4', '#E6DDCC', '#A89E8E'][k % 4] + '|solid', pg, new THREE.Matrix4().makeTranslation(x, FB.soil + 0.012, z)); }
      for (let k = 0; k < 26; k++) { const x = x0 + 0.12 + R() * (pw - 0.24), z = z0 + 0.08 + R() * (pd - 0.16); if (near(x, z)) continue; for (let j = 0; j < 5; j++) { const lg = leafGeo(0.03 + 0.012 * R(), 0.018, 0.2, 0.2); B.add(j % 2 ? LEAF : LEAF2, lg, new THREE.Matrix4().compose(V(x, FB.soil + 0.014, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, j * 1.26 + R(), 0.25)), V(1, 1, 1))); } }
      // two soft shrubs framing the ends of the bed (outside the seven stations)
      addShrub(B, x0 - 0.45, z0 - 0.12, 0.26, 0.36, 77, { n: 6, flowers: 6, colors: ['#F29AB0', '#FFFFFF'] }); addShrub(B, x1 + 0.45, z0 - 0.12, 0.26, 0.38, 78, { n: 6, flowers: 6, colors: ['#F6D4DA', '#E8454E'], roses: true });
      B.finish(g, 'fable69_bedfoliage'); }
    // the front ledge (flat paving stones; the bunny sits here)
    for (let i = 0; i < 9; i++) { const w = pw / 9; rbox(w - 0.02, 0.06, 0.22, ['#CDBB98', '#D8C8A8', '#C4B08E'][i % 3], x0 + w * (i + 0.5), 0.03, z1 + 0.16, g, {}, 0.02); }
    P.flowers = []; P.signs = [];
    for (let i = 0; i < 7; i++) { const x = FB.x0 + FB.dx * i; const hp = heroPlant(DAYCOL[i], i + 1, DAYCOL[i] === '#F4D44A' ? '#F29A3C' : '#F4D44A'); hp.pl.position.set(x, FB.soil + 0.004, FB.z); g.add(hp.pl);
      hp.fl.scale.setScalar(1.3); for (const lf of hp.leaves) lf.scale.multiplyScalar(1.2); // v4: mature heads +30% (top stays under the sign's lower edge), fuller leaves
      if (i === 6) hp.petals.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set('#FFFFFF'); o.material.emissive = new THREE.Color('#FFF3C8'); o.material.emissiveIntensity = 0.22; } }); // v4: the seventh (white) bloom glows softly against the pale sign
      hp.petals.scale.setScalar(0.01); hp.cen.visible = false; P.flowers.push({ ...hp, x, top: hp.stemTop.clone() });
      const sg = grp(x, 0, FB.signZ); box(0.014, FB.signY0 + 0.02, 0.014, '#8B5E3C', 0, (FB.signY0 + 0.02) / 2, -0.014, sg); rbox(FB.signW + 0.035, FB.signH + 0.035, 0.016, '#8B5E3C', 0, FB.signY0 + FB.signH / 2, -0.007, sg, {}, 0.008);
      K.plane(FB.signW, FB.signH, '#FFFFFF', 0, FB.signY0 + FB.signH / 2, 0.002, sg, { m: new THREE.MeshStandardMaterial({ map: signTexture(i), color: '#FFFFFF', roughness: 0.9 }) }); P.signs.push(sg); }
    P.anchors.bloom = (i) => { const f = P.flowers[i]; f.fl.updateWorldMatrix(true, false); return f.fl.getWorldPosition(V()); };
    // the watering can (yellow) and its stream
    P.can = grp(0, 0, 0); cyl(0.07, 0.075, 0.13, '#F4D44A', 0, 0.065, 0, P.can); cyl(0.073, 0.073, 0.012, '#E8B72A', 0, 0.13, 0, P.can); cyl(0.012, 0.016, 0.16, '#F4D44A', 0.1, 0.12, 0, P.can, { rot: [0, 0, -0.9] }); cyl(0.025, 0.012, 0.03, '#E8B72A', 0.175, 0.185, 0, P.can, { rot: [0, 0, -0.9] });
    { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), mat('#E8B72A')); h.position.set(-0.04, 0.135, 0); h.rotation.z = 0.3; P.can.add(h); }
    P.canWater = cyl(0.008, 0.008, 1, '#BFE6EE', 0, 0, 0, g, { mat: { transparent: true, opacity: 0.6 } }); P.canWater.visible = false;
    // the bunting
    { const b = new THREE.Group(); b.name = 'fable69_bunting'; g.add(b); for (const x of [BUNT.x0, BUNT.x1]) cyl(0.035, 0.045, BUNT.y + 0.1, '#8B5E3C', x, (BUNT.y + 0.1) / 2, BUNT.z, g);
      const flags = ['#E8454E', '#F29A3C', '#F4D44A', '#58B96A', '#33B5B0', '#4F7FE0', '#9A6BD6']; const N = 16; const pts = [];
      for (let k = 0; k <= N; k++) { const u = k / N; pts.push(V(lerp(BUNT.x0, BUNT.x1, u), BUNT.y - 0.28 * sin(PI * u), BUNT.z)); }
      b.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#EDE6D0' })));
      for (let k = 0; k < N; k++) { const u = (k + 0.5) / N; const sh = new THREE.Shape(); sh.moveTo(-0.1, 0); sh.lineTo(0.1, 0); sh.lineTo(0, -0.26); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: flags[k % 7], roughness: 0.9, side: THREE.DoubleSide })); m.position.set(lerp(BUNT.x0, BUNT.x1, u), BUNT.y - 0.28 * sin(PI * u) - 0.01, BUNT.z); b.add(m); }
      P.bunting = b; P.cord = cyl(0.006, 0.006, 1, '#EDE6D0', BUNT.x1 - 0.03, 1.3, BUNT.z + 0.03, g); }
  }
  // ================================================================ playroom: toy chest (lid), woven basket with two side handles, toys; the teddy; the balls
  { const [cx, cz] = PLAY.chest; P.toybox = grp(cx, 0.012, cz); box(0.7, 0.04, 0.42, '#3A62C0', 0, 0.02, 0, P.toybox); for (const [w, d, x, z] of [[0.7, 0.03, 0, 0.195], [0.7, 0.03, 0, -0.195], [0.03, 0.42, 0.335, 0], [0.03, 0.42, -0.335, 0]]) rbox(w, 0.36, d, '#4F7FE0', x, 0.18, z, P.toybox, {}, 0.012);
    box(0.64, 0.005, 0.36, '#2F4F9A', 0, 0.045, 0, P.toybox, { cast: false }); box(0.72, 0.03, 0.04, '#F6E6C4', 0, 0.36, 0.2, P.toybox); P.lid = grp(0, 0.36, -0.21, 0, P.toybox); rbox(0.72, 0.03, 0.44, '#6E94EA', 0, 0.015, 0.22, P.lid, {}, 0.012); for (const s of [-1, 1]) sph(0.025, '#E3C060', s * 0.26, 0.36, 0.2, P.toybox); }
  P.basket = grp(0, 0, 0); { const prof = []; for (let i = 0; i <= 6; i++) { const u = i / 6; prof.push(new THREE.Vector2(0.11 + 0.035 * u, 0.13 * u)); } const lg = new THREE.LatheGeometry(prof, 28); const Pb = lg.attributes.position; const cl = new Float32Array(Pb.count * 3); const a = new THREE.Color('#C98E4B'), b2 = new THREE.Color('#A8723A'), c = new THREE.Color();
    for (let i = 0; i < Pb.count; i++) { const x = Pb.getX(i), y = Pb.getY(i), z = Pb.getZ(i); const ang = Math.atan2(z, x); const weave = (floor(y / 0.022) + floor((ang + PI) / (PI / 14))) % 2; c.copy(weave ? a : b2); cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b; } lg.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    const body = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); body.castShadow = true; P.basket.add(body); cyl(0.11, 0.11, 0.008, '#8B5E3C', 0, 0.004, 0, P.basket); K.torus(0.146, 0.008, '#8B5E3C', 0, 0.13, 0, P.basket).rotation.x = PI / 2;
    for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, PI), mat('#8B5E3C')); hd.position.set(s * 0.148, 0.12, 0); hd.rotation.y = PI / 2; P.basket.add(hd); }
    P.basket.userData.handle = (s) => V(s * 0.148, 0.15, 0); }
  P.teddy = buildTeddy(K, g); P.teddy.scale.setScalar(TEDDY_S);
  P.blocks = ['#E8454E', '#F4D44A', '#58B96A', '#4F7FE0'].map((c) => rbox(0.08, 0.08, 0.08, c, 0, 0, 0, g, {}, 0.018));
  P.train = grp(0, 0, 0); { for (let i = 0; i < 3; i++) { rbox(0.1, 0.06, 0.07, ['#E8454E', '#F4D44A', '#4F7FE0'][i], i * 0.115, 0.05, 0, P.train, {}, 0.012); for (const dz of [-0.04, 0.04]) for (const dx of [-0.03, 0.03]) cyl(0.016, 0.016, 0.012, '#3A2A24', i * 0.115 + dx, 0.02, dz, P.train, { rot: [PI / 2, 0, 0] }); if (i) box(0.02, 0.008, 0.008, '#8B5E3C', i * 0.115 - 0.058, 0.03, 0, P.train); }
    rbox(0.05, 0.05, 0.065, '#E8454E', -0.02, 0.1, 0, P.train, {}, 0.01); cyl(0.016, 0.02, 0.05, '#2B2B30', 0.03, 0.105, 0, P.train); }
  P.duck = grp(0, 0, 0); { const pm = new THREE.MeshStandardMaterial({ color: '#F6D84A', roughness: 1 }); K.sph(0.05, '#F6D84A', 0, 0.05, 0, P.duck, { m: pm }, [1, 0.9, 1.2]); K.sph(0.034, '#F6D84A', 0, 0.105, 0.035, P.duck, { m: pm }); box(0.035, 0.01, 0.028, '#F29A3C', 0, 0.1, 0.07, P.duck); for (const s of [-1, 1]) sph(0.006, '#2A2024', s * 0.016, 0.115, 0.062, P.duck); }
  P.ballB = panelBall(0.15); g.add(P.ballB); P.ballS = panelBall(0.07); g.add(P.ballS); P.toyBall = panelBall(0.06); g.add(P.toyBall);
  // ================================================================ bathroom: three cups and three toothbrushes (Ama red, Nico blue, Teo yellow)
  const BRC = { teo: '#F4D44A', ama: '#E8454E', nico: '#4F7FE0' }; const KIDI = ['teo', 'ama', 'nico'];
  { const cz = (VANITY.z0 + VANITY.z1) / 2; P.cups3 = KIDI.map((kid) => cyl(0.034, 0.03, 0.09, BRC[kid], BASIN[kid][0] + 0.17, VANITY.top + 0.045, cz + 0.08, g));
    P.cupAt = (kid) => [BASIN[kid][0] + 0.17, VANITY.top + 0.03, cz + 0.08];
    P.brush = KIDI.map((kid) => buildBrush(K, g, BRC[kid])); P.foamDot = sph(0.01, '#FFFFFF', 0, 0, 0, g); P.foamDot.visible = false; }
  // ================================================================ the garden wash stand: three wooden sections at each child's height, enamel basins, taps on the FAR side, a lever toward the child, a pump soap bottle per basin
  P.lever = []; P.water = []; P.anchors.bowl = {}; P.anchors.under = {}; P.anchors.pump = {}; P.anchors.leverTip = {};
  { const wood = mat('#C98E4B'), dark = mat('#8B5E3C'); const brass = new THREE.MeshStandardMaterial({ color: '#C9A24A', roughness: 0.35, metalness: 0.6 });
    for (const kid of ['ama', 'teo', 'nico']) { const { x: bx, rim } = WASHB[kid]; const top = rim - 0.05, zc = WASHB.z; const sec = grp(bx, 0, zc);
      rbox(0.78, 0.05, 0.5, '#C98E4B', 0, top - 0.025, 0, sec, { m: wood }, 0.015); for (const [x, z] of [[-0.35, -0.21], [0.35, -0.21], [-0.35, 0.21], [0.35, 0.21]]) box(0.05, top - 0.05, 0.05, '#C98E4B', x, (top - 0.05) / 2, z, sec, { m: wood }); box(0.74, 0.03, 0.44, '#B5805A', 0, 0.14, 0, sec, { m: dark });
      const r = kid === 'teo' ? 0.125 : 0.145; const zb = WASHB.zb - zc; const prof = []; for (let i = 0; i <= 8; i++) { const u = i / 8; prof.push(new THREE.Vector2(r * (0.55 + 0.45 * sin(PI / 2 * u)), -0.075 + 0.085 * u)); }
      const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color: '#FAFAF6', roughness: 0.2, side: THREE.DoubleSide })); bowl.position.set(0, rim - 0.01, zb); bowl.castShadow = true; sec.add(bowl); K.torus(r, 0.008, { ama: '#BFE6EE', teo: '#F6D4DA', nico: '#FFF1B8' }[kid], 0, rim, zb, sec).rotation.x = PI / 2;
      // the tap: a brass post at the FAR (south) edge, a goose-neck over the basin centre, a red lever pointing back to the child
      // v4: the tap stands at the WEST side of the basin (not between the camera and the face), a short low spout reaches over the basin centre 10 cm above the rim, the red lever on the post top points back to the child
      const xp = -(r + 0.09); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.115, 12), brass); post.position.set(xp, top + 0.058, zb); sec.add(post);
      const neck = new THREE.CatmullRomCurve3([V(xp, top + 0.11, zb), V(xp + 0.02, top + 0.13, zb), V(-0.02, top + 0.13, zb), V(0, top + 0.12, zb)]); const ng = new THREE.Mesh(new THREE.TubeGeometry(neck, 16, 0.010, 8), brass); sec.add(ng);
      const lv = grp(xp, top + 0.12, zb, 0, sec); const arm = box(0.014, 0.012, 0.09, '#E8454E', 0, 0, -0.045, lv); void arm; sph(0.013, '#E8454E', 0, 0, -0.09, lv); P.lever.push(lv); P.anchors.leverTip[kid] = V(bx + xp, top + 0.12, zc + zb - 0.09);
      const wt = cyl(0.0075, 0.006, 1, '#9FD6F0', 0, 0, zb, sec, { mat: { transparent: true, opacity: 0.7, roughness: 0.1 } }); wt.visible = false; wt.userData = { y0: top + 0.112, y1: rim - 0.06 }; P.water.push(wt);
      // the pump soap bottle at the east corner of the section
      const pb = grp(0.27, top, zb + 0.06, 0, sec); cyl(0.028, 0.03, 0.1, '#F6B7C6', 0, 0.05, 0, pb, { mat: { roughness: 0.25, transparent: true, opacity: 0.92 } }); cyl(0.012, 0.012, 0.03, '#FFFFFF', 0, 0.115, 0, pb); const ph = grp(0, 0.13, 0, 0, pb); cyl(0.017, 0.017, 0.014, '#FFFFFF', 0, 0.0, 0, ph); box(0.008, 0.008, 0.035, '#FFFFFF', 0, 0.0, -0.022, ph); (P.pumpHeads ||= {})[kid] = ph; P.anchors.pump[kid] = V(bx + 0.27, top + 0.145, WASHB.zb + 0.06);
      P.anchors.bowl[kid] = V(bx, rim - 0.02, WASHB.zb); P.anchors.under[kid] = V(bx, rim + 0.02, WASHB.zb); } // v4: palms just over the rim, under the spout (10 cm above the rim)
    P.anchors.washKid = (kid) => P.anchors.under[kid].clone();
    cyl(0.1, 0.08, 0.15, '#4F7FE0', 3.45, 0.075, 4.98, g); // a bucket beside the stand
    for (let i = 0; i < 3; i++) { const px = 3.1 - i * 0.34, pz = 4.8; cyl(0.13, 0.11, 0.04, '#9AA3AE', px, 0.02, pz, g); cyl(0.115, 0.115, 0.012, '#6B4A2A', px, 0.045, pz, g); sph(0.04, '#6B4A2A', px, 0.06, pz, g, {}, [1, 0.6, 1]); }
    cyl(0.12, 0.12, 0.6, '#8B6A44', 6.75, 0.12, 5.05, g, { rot: [0, 0, PI / 2] }); P.anchors.log = V(6.75, 0.26, 5.05);
    P.mud = Array.from({ length: 6 }, () => sph(0.022, '#6B4A2A', 0, 0, 0, g, {}, [1, 0.35, 1])); P.mud.forEach((m) => { m.visible = false; });
    P.foam = Array.from({ length: 12 }, () => sph(0.014, '#FFFFFF', 0, 0, 0, g, { mat: { roughness: 0.6 } })); P.foam.forEach((m) => { m.visible = false; });
    const bm = new THREE.MeshStandardMaterial({ color: '#E6F4FF', roughness: 0.1, transparent: true, opacity: 0.5 }); P.bubbles = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.012 * (i % 3), 10, 8), bm); m.visible = false; g.add(m); return m; }); }
  // ================================================================ the kitchen things that move: Teo's apple (bitten), Nico's cup; apple slices and carrot sticks on every plate (static, Fable69Decor), the jug
  const APX = { teo: D.kx.teo, ama: D.kx.ama, nico: D.kx.nico }; const PLZ = (kid) => D.plateZ + (D.plateDz[kid] || 0); const PLATE_TOP = D.top + 0.012;
  P.apples = KIDI.map(() => { const a = grp(0, 0, 0); sph(0.038, '#8FCB4A', 0, 0.036, 0, a, {}, [1, 0.92, 1]); sph(0.034, '#E8454E', 0.008, 0.038, 0.006, a, { mat: { roughness: 0.5 } }, [1, 0.9, 1]); box(0.005, 0.022, 0.005, '#6B4A2A', 0, 0.078, 0, a); K.add(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.02, 0.012, 0.035, 0); s.quadraticCurveTo(0.02, -0.01, 0, 0); return s; })()), '#58B96A', 0.002, 0.08, 0, a, { mat: { side: THREE.DoubleSide } }); return a; });
  P.bite = P.apples.map((a) => { const b = sph(0.02, '#F6F1CF', 0.0, 0.045, 0.03, a, {}, [1.1, 1.0, 0.55]); b.visible = false; return b; });
  P.cups = KIDI.map((kid) => { const c = grp(0, 0, 0); cyl(0.032, 0.027, 0.075, { teo: '#E8454E', ama: '#F4D44A', nico: '#4F7FE0' }[kid], 0, 0.0375, 0, c, { mat: { roughness: 0.4 } }); cyl(0.027, 0.027, 0.004, '#BFE6EE', 0, 0.063, 0, c, { mat: { transparent: true, opacity: 0.85 } }); const h = K.torus(0.02, 0.005, { teo: '#E8454E', ama: '#F4D44A', nico: '#4F7FE0' }[kid], 0.035, 0.04, 0, c); h.rotation.y = 0; return c; });
  P.cupRest = (kid) => [APX[kid] + 0.2, D.top, PLZ(kid) - 0.02];
  P.applePos = (kid) => [APX[kid] + 0.01, PLATE_TOP, PLZ(kid) + 0.01];
  P.anchors.dine = { apple: APX, plateTop: PLATE_TOP, plateZ: PLZ, top: D.top };
  // ================================================================ the butterfly (the hero butterfly of ep 60 Ringa Ringa Roses: two-lobed wings each side (fore + hind), gradients, border spots, veins; slender body, two antennae)
  P.butter = grp(0, 0, 0); { const S = 1.25; const pts = wingOutline(60).map(([x, y]) => new THREE.Vector2(x * WING.L * S, y * WING.L * S)); const mk = (mirror) => { const src = mirror ? pts.map((p) => new THREE.Vector2(-p.x, p.y)) : pts; const gg = new THREE.ShapeGeometry(new THREE.Shape(src)); gg.rotateX(-PI / 2); const Pp = gg.attributes.position, uv = gg.attributes.uv;
      for (let i = 0; i < Pp.count; i++) { const x = abs(Pp.getX(i)) / (WING.L * S), y = -Pp.getZ(i) / (WING.L * S); uv.setXY(i, x / WING.U, 1 - (y - WING.y0) / (WING.y1 - WING.y0)); } return gg; };
    let up = null, dn = null; try { up = wingTex('#F29AB0', 'upper', 5); dn = wingTex('#F6D4DA', 'under', 9); } catch { /* no canvas in the node tests */ }
    const mU = new THREE.MeshStandardMaterial({ color: up ? '#FFFFFF' : '#F29AB0', map: up, side: THREE.FrontSide, roughness: 0.6, alphaTest: 0.4 }), mD = new THREE.MeshStandardMaterial({ color: dn ? '#FFFFFF' : '#F6D4DA', map: dn, side: THREE.BackSide, roughness: 0.6, alphaTest: 0.4 });
    P.wings = {}; for (const [side, mirror] of [['R', false], ['L', true]]) { const w = new THREE.Group(); const gg = mk(mirror); w.add(new THREE.Mesh(gg, mU), new THREE.Mesh(gg, mD)); P.butter.add(w); P.wings[side] = w; }
    const bodyM = mat('#3A2A24', { roughness: 0.7 }); const bg = new THREE.CapsuleGeometry(0.0075, 0.05, 3, 8); bg.rotateX(PI / 2); P.butter.add(new THREE.Mesh(bg, bodyM)); sph(0.0078, '#3A2A24', 0, 0, 0.032, P.butter, { m: bodyM });
    for (const s of [-1, 1]) { const a = cyl(0.0007, 0.0007, 0.04, '#3A2A24', s * 0.004, 0.012, 0.045, P.butter, { rot: [PI / 2 - 0.55, 0, -s * 0.35], m: bodyM }, 4); sph(0.0026, '#3A2A24', 0, 0.02, 0, a, { m: bodyM }); } P.butter.traverse((o) => { if (o.isMesh) o.castShadow = false; }); }
  P.birds = [0, 1, 2].map(() => { const b = grp(0, 0, 0); sph(0.04, '#4A5A8A', 0, 0, 0, b, {}, [1, 0.8, 1.4]); for (const s of [-1, 1]) { const w = box(0.1, 0.01, 0.05, '#4A5A8A', s * 0.06, 0, 0, b); w.name = `bw${s}`; } sph(0.03, '#4A5A8A', 0, 0.02, 0.06, b); return b; });
  { const N = 36; const pos = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    P.sparkle = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFF3B0', size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); P.sparkle.frustumCulled = false; g.add(P.sparkle); }
  // ================================================================ the QUILT: a shaped patchwork comforter draped over the sleeper's body (a height field from the body's bone capsules, rebuilt each frame)
  { const NX = 30, NZ = 34; const qx0 = BED.x0 - 0.05, qx1 = BED.x1 + 0.05; const geo = new THREE.PlaneGeometry(1, 1, NX, NZ); geo.rotateX(-PI / 2); const patch = canvasTex(256, 256, (c, w, h) => { const cs = ['#E9C46A', '#F4A6A0', '#9EC6E8', '#BFE3B4', '#F6E6C4', '#CDB4DB']; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.fillStyle = cs[(i * 3 + j * 5 + (i * j) % 3) % cs.length]; c.fillRect(i * 32, j * 32, 32, 32); c.strokeStyle = 'rgba(120,90,70,0.35)'; c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(i * 32 + 2, j * 32 + 2, 28, 28); } });
    const q = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: patch ? '#FFFFFF' : '#F4C9A8', map: patch, roughness: 1, side: THREE.DoubleSide })); q.castShadow = true; q.receiveShadow = true; q.name = 'fable69_quilt2'; q.frustumCulled = false; g.add(q);
    P.quilt = { mesh: q, NX, NZ, qx0, qx1 }; }

  // ================================================================ OBJECT TRACKS
  const [chx, chz] = PLAY.chest; const BX = TOYS.basket;
  const cupPos = (kid) => P.cupAt(kid); const bedCap = (x, z) => [x, CAP, z];
  const T = {
    can: [[-1, 6.8, 'palm', { kid: 'teo', side: 'Right', off: [0.04, -0.14, 0] }], [6.8, 999, 'rest', [-4.62, 0, 3.42]]],
    teddy: [[-1, 10.2, 'hug', { kid: 'nico' }], [10.2, 113.4, 'rest', bedCap(FB.plX1 - 0.12, FB.plZ1 + 0.0), { ry: -0.25 }], [113.4, 123.25, 'rest', [TOYS.teddyPlay[0], 0.012, TOYS.teddyPlay[1]], { ry: 0.3 }], [123.25, 999, 'hug', { kid: 'teo', gi: 0.45 }]],
    brush0: [[-1, 38.1, 'rest', cupPos('teo'), { up: true }], [38.1, 47.0, 'brush', { kid: 'teo' }], [47.0, 999, 'rest', cupPos('teo'), { up: true }]],
    brush1: [[-1, 38.1, 'rest', cupPos('ama'), { up: true }], [38.1, 47.0, 'brush', { kid: 'ama' }], [47.0, 999, 'rest', cupPos('ama'), { up: true }]],
    brush2: [[-1, 38.1, 'rest', cupPos('nico'), { up: true }], [38.1, 47.0, 'brush', { kid: 'nico' }], [47.0, 999, 'rest', cupPos('nico'), { up: true }]],
    apple0: [[-1, 91.95, 'rest', P.applePos('teo')], [91.95, 96.35, 'palm', { kid: 'teo', side: 'Right', off: [0, -0.042, 0], gi: 0.14, go: 0.14, to: P.applePos('teo') }], [96.35, 999, 'rest', P.applePos('teo')]],
    apple1: [[-1, 999, 'rest', P.applePos('ama')]], apple2: [[-1, 999, 'rest', P.applePos('nico')]],
    cup0: [[-1, 999, 'rest', P.cupRest('teo')]], cup1: [[-1, 999, 'rest', P.cupRest('ama')]],
    cup2: [[-1, 96.6, 'rest', P.cupRest('nico')], [96.6, 98.5, 'both', { kid: 'nico', off: [0, -0.035, 0], gi: 0.14, go: 0.14, to: P.cupRest('nico'), tilt: (t) => 0.95 * win(t, 97.55, 98.05, 0.3, 0.2) }], [98.5, 999, 'rest', P.cupRest('nico')]],
    ballB: [[-1, 106.75, 'rest', [6.4, 0.15, 5.42]], [106.75, 109.05, 'both', { kid: 'ama', gi: 0.15, go: 0.15, to: [6.65, 0.15, 5.3] }], [109.05, 110.25, 'fn', 'rollB'], [110.25, 110.95, 'both', { kid: 'nico', gi: 0.1, go: 0.12, to: [8.1, 0.5, 5.3] }], [110.95, 111.95, 'fn', 'bounceB'], [111.95, 999, 'rest', [8.12, 0.15, 5.52]]],
    ballS: [[-1, 107.85, 'rest', [7.35, 0.07, 5.77]], [107.85, 112.1, 'both', { kid: 'teo', gi: 0.15, off: [0, 0.0, 0.0] }], [112.1, 999, 'rest', [7.35, 0.07, 5.77]]],
    toyBall: [[-1, 116.05, 'rest', [TOYS.ball[0], 0.06, TOYS.ball[1]]], [116.05, 117.0, 'both', { kid: 'nico', gi: 0.12, go: 0.15, toIn: [0.03, 0.085, 0.02] }], [117.0, 999, 'in', [0.03, 0.085, 0.02]]],
    duck: [[-1, 999, 'in', [-0.05, 0.03, -0.04]]], // v4: already in Nico's basket (Ama holds the lid)
    train: [[-1, 999, 'in', [-0.06, 0.07, 0.05]]],
    basket: [[-1, 118.15, 'rest', [BX[0], 0.012, BX[1]], { ry: -55 * PI / 180 }], [118.15, 120.05, 'handles', { kid: 'nico', gi: 0.12, go: 0.15, to: [chx - 0.14, 0.058, chz] }], [120.05, 999, 'rest', [chx - 0.14, 0.058, chz], { ry: PI }]],
    blockA: [[-1, 116.4, 'rest', [TOYS.block[0], 0.052, TOYS.block[1]]], [116.4, 120.95, 'palm', { kid: 'teo', side: 'Right', off: [0, -0.03, 0], gi: 0.12 }], [120.95, 121.25, 'fn', 'blockFall'], [121.25, 999, 'rest', [chx + 0.2, 0.085, chz + 0.08], { ry: PI }]],
    blockB: [[-1, 999, 'rest', [PLAY.shelf[0] - 0.35, 0.49, PLAY.shelf[1]]]], blockC: [[-1, 999, 'rest', [PLAY.shelf[0] - 0.25, 0.49, PLAY.shelf[1] + 0.02]]], blockD: [[-1, 999, 'rest', [PLAY.shelf[0] - 0.3, 0.57, PLAY.shelf[1] + 0.01]]],
  };
  P.track = T;
  const objOf = (id) => id.startsWith('brush') ? P.brush[+id[5]] : id.startsWith('apple') ? P.apples[+id[5]] : id.startsWith('cup') ? P.cups[+id[3]] : id.startsWith('block') ? P.blocks['ABCD'.indexOf(id[5])] : P[id];
  const segOf = (id, t) => { const L = T[id]; for (let i = 0; i < L.length; i++) if (t >= L[i][0] && t < L[i][1]) return [L[i], L[i - 1], L[i + 1]]; return [L[L.length - 1], null, null]; };
  const restPos = (s) => V(...s[3]);
  const qY = (ry) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry);
  P.kidQ = () => new THREE.Quaternion();
  /** world transform of an object at t (position, quaternion) given the hands */
  const fns = {
    rollB: (t, o) => { const x = rollX(t); o.position.set(x, 0.15, 5.3); o.userData.mesh.quaternion.setFromAxisAngle(V(0, 0, 1), -(x - 6.65) / 0.15); },
    bounceB: (t, o) => { const t0 = 110.95, y0 = 0.5, r = 0.15, gg = 9.8; let tt = t - t0, y = r, sq = 1; const fall = sqrt(2 * (y0 - r) / gg); let v = gg * fall;
      if (tt < fall) y = y0 - 0.5 * gg * tt * tt; else { tt -= fall; let e = 0.55; let done = false; for (let n = 0; n < 3 && !done; n++) { v *= e; const T2 = 2 * v / gg; if (tt < T2) { y = r + v * tt - 0.5 * gg * tt * tt; done = true; if (tt < 0.04) sq = 1 - 0.12 * (1 - tt / 0.04) * (v / 2); } else tt -= T2; e = 0.4; } if (!done) y = r; }
      const dz = 0.22 * clamp((t - t0) / 1.0); o.position.set(8.1 + 0.02 * clamp((t - t0) / 1.0), y, 5.3 + dz); o.userData.mesh.scale.set(1 + (1 - sq) * 0.5, sq, 1 + (1 - sq) * 0.5); o.userData.mesh.position.y = -(1 - sq) * r; },
    blockFall: (t, o, prev) => { const u = clamp((t - 120.95) / 0.3); o.position.set(lerp(prev.x, chx + 0.2, u), max(0.085, lerp(prev.y, 0.085, u * u)), lerp(prev.z, chz + 0.08, u)); o.quaternion.copy(qY(PI)); },
  };
  const lastHeld = {};
  P.carry = (t, handOf, pts) => {
    P.pts = pts || P.pts; P.canTilt = 0.62 * win(t, 3.7, 6.0, 0.7, 0.6);
    P.basket.updateMatrixWorld(true);
    const order = Object.keys(T).sort((a, b) => (a === 'basket' ? -1 : b === 'basket' ? 1 : 0));
    for (const id of order) {
      const o = objOf(id); if (!o) continue; const [s, prev, next] = segOf(id, t); const mode = s[2], A = s[3] || {}; o.userData.held = false;
      if (o.userData.mesh) { o.userData.mesh.scale.set(1, 1, 1); o.userData.mesh.position.y = 0; }
      if (mode === 'rest') { o.position.copy(restPos(s)); const ro = s[4] || {}; o.quaternion.copy(qY(ro.ry || 0)); if (ro.up) o.quaternion.identity(); if (id === 'basket') o.updateMatrixWorld(true); continue; }
      if (mode === 'in') { o.position.copy(P.basket.localToWorld(V(...A))); o.quaternion.copy(P.basket.quaternion); continue; }
      if (mode === 'fn') { if (o.userData.mesh) o.userData.mesh.quaternion.identity(); fns[A](t, o, lastHeld[id] || o.position.clone()); continue; }
      const kid = A.kid; const K2 = pts.actor(kid); if (!K2) continue; o.userData.held = true;
      const fwd = K2.dir(0, 0, 1), left = K2.dir(1, 0, 0); const kq = K2.holder.getWorldQuaternion(new THREE.Quaternion());
      let p = null; let q = kq.clone();
      if (mode === 'palm') { const h = handOf(kid, A.side); if (!h) continue; const off = A.off || [0, 0, 0]; p = h.clone().add(V(off[0], off[1], off[2])); }
      else if (mode === 'both') { const a = handOf(kid, 'Left'), b = handOf(kid, 'Right'); if (!a || !b) continue; const off = A.off || [0, 0, 0]; p = a.clone().add(b).multiplyScalar(0.5).add(V(...off)); if (A.tilt) q = new THREE.Quaternion().setFromAxisAngle(left, -A.tilt(t)).multiply(kq); }
      else if (mode === 'handles') { const a = handOf(kid, 'Left'), b = handOf(kid, 'Right'); if (!a || !b) continue; p = a.clone().add(b).multiplyScalar(0.5).add(V(0, -0.15, 0)); }
      else if (mode === 'hug') { const H = pts.hug(kid); if (!H) continue; p = H.p; q = H.q; }
      else if (mode === 'brush') { const h = handOf(kid, 'Right'); if (!h) continue; const M = pts.mouth(kid); const w = win(t, 38.75, 44.45, 0.45, 0.45);
        const lat = clamp(h.clone().sub(M).dot(left), -0.022, 0.022); const tip = M.clone().addScaledVector(fwd, 0.016).addScaledVector(left, lat * 0.8);
        const axA = tip.clone().sub(h).normalize(); const axB = fwd.clone().multiplyScalar(0.35).add(V(0, 1, 0)).normalize(); const ax = axB.clone().lerp(axA, w).normalize();
        const head = o.userData.head || 0.143; const origin = w > 0.5 ? tip.clone().addScaledVector(ax, -head) : h.clone().addScaledVector(ax, -0.04); if (w > 0.02 && w <= 0.5) origin.lerp(tip.clone().addScaledVector(ax, -head), w * 2);
        const zz = fwd.clone().multiplyScalar(-1).addScaledVector(ax, fwd.dot(ax)).normalize(); const xx = new THREE.Vector3().crossVectors(ax, zz).normalize(); const zz2 = new THREE.Vector3().crossVectors(xx, ax);
        q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, ax, zz2)); p = origin; P.anchors.brushGap = P.anchors.brushGap || {}; P.anchors.brushGap[kid] = origin.clone().addScaledVector(ax, 0.038).distanceTo(h); }
      if (!p) continue;
      // the grab and the release: ease the last few centimetres between the support and the palm
      const gi = A.gi || 0, go = A.go || 0;
      const qOf = (sg) => (!sg ? null : sg[2] === 'rest' ? ((sg[4] || {}).up ? new THREE.Quaternion() : qY((sg[4] || {}).ry || 0)) : sg[2] === 'in' ? P.basket.quaternion.clone() : null);
      if (gi && prev && t < s[0] + gi) { const k = mj((t - s[0]) / gi); const from = prev[2] === 'rest' ? restPos(prev) : prev[2] === 'in' ? P.basket.localToWorld(V(...prev[3])) : null; if (from) p = from.lerp(p, k); const qf = qOf(prev); if (qf) q = qf.slerp(q, k); }
      if (go && next && t > s[1] - go) { const k = mj((t - (s[1] - go)) / go); const to = A.to ? V(...A.to) : A.toIn ? P.basket.localToWorld(V(...A.toIn)) : next[2] === 'rest' ? restPos(next) : null; if (to) p = p.clone().lerp(to, k); const qt = qOf(next); if (qt) q = q.clone().slerp(qt, k); }
      o.position.copy(p); o.quaternion.copy(q); lastHeld[id] = p.clone(); if (id === 'basket') o.updateMatrixWorld(true);
      if (id === 'can') { o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -P.canTilt)); }
    }
    // a block dropped into the chest falls from the release point (lastHeld at the release time); for a cold start (a segment rendered alone) use the planned point
    if (!lastHeld.blockA || t < 116.4) lastHeld.blockA = V(chx + 0.2, 0.42, chz + 0.11);
    // the pour: the can's spout tip and the stream down to Monday's soil
    if (P.canWater) { const tip = P.can.localToWorld(V(0.19, 0.2, 0)); const on = t >= 3.9 && t <= 6.1; P.canWater.visible = on; if (on) { const ey = FB.soil + 0.02; const len = max(0.05, tip.y - ey); P.canWater.scale.set(1, len, 1); P.canWater.position.set(tip.x, ey + len / 2, tip.z); } }
    P.apples.forEach((a, i) => { if (!a.userData.held) a.rotation.y = 0.5 * i; });
    // the quilt drapes over whoever is in the bed
    drapeQuilt(t, pts);
  };
  function drapeQuilt(t, pts) {
    const Q = P.quilt; const geo = Q.mesh.geometry; const Pq = geo.attributes.position; const kidA = pts && pts.actor ? pts.actor('teo') : null;
    const inBedNow = t >= 124.0 && t < 137.14 && kidA; const caps = [];
    if (inBedNow) { const b = (n) => kidA.pos(n); for (const s of ['Left', 'Right']) { caps.push([b(`${s}UpLeg`), b(`${s}Leg`), 0.06]); caps.push([b(`${s}Leg`), b(`${s}Foot`), 0.05]); caps.push([b(`${s}Foot`), b(`${s}ToeBase`), 0.04]); } caps.push([b('Hips'), b('Spine2'), 0.095]); }
    const rec = mj((t - 130.4) / 1.4) * (1 - mj((t - 134.9) / 1.2)); const fold = inBedNow ? max(kidA.pos('Spine2').z + 0.05, kidA.pos('Hips').z - 0.3) + 0.0 * rec : BED.z0 + 0.75; /* v4: the top edge follows the sleeper: at the hips while he sits, under the chest when he lies (never up to the shoulders) */ const zq0 = fold, zq1 = BED.z1 + 0.06; const base = BED.top + 0.03;
    const ab = V(), ap = V(); const tb = inBedNow && P.teddy ? new THREE.Box3().setFromObject(P.teddy) : null;
    for (let i = 0; i < Pq.count; i++) { const iu = i % (Q.NX + 1), iv = floor(i / (Q.NX + 1)); const u = iu / Q.NX, v = iv / Q.NZ; let x = lerp(Q.qx0, Q.qx1, u), z = lerp(zq0, zq1, v);
      let y = base; const edgeX = min(u, 1 - u) * (Q.qx1 - Q.qx0), edgeZ = (1 - v) * (zq1 - zq0);
      for (const [a, b2, r] of caps) { ab.subVectors(b2, a); const L2 = ab.x * ab.x + ab.z * ab.z; let k = L2 > 1e-8 ? ((x - a.x) * ab.x + (z - a.z) * ab.z) / L2 : 0; k = clamp(k); ap.copy(a).addScaledVector(ab, k); const d = hypot(x - ap.x, z - ap.z); const R2 = r + 0.03; const hc = min(0.17, ap.y + R2 - base); const top = d < R2 ? base + hc * sqrt(1 - (d / R2) ** 2 * 0.35) : base + hc * 0.8 * Math.exp(-(((d - R2) / 0.11) ** 2)); if (top > y) y = top; } /* v4: soft rounded falloff, capped 17 cm over the mattress (no tent peaks) */
      if (tb && x > tb.min.x - 0.02 && x < tb.max.x + 0.02 && z > tb.min.z - 0.02 && z < tb.max.z + 0.02) y = max(base, min(y, tb.min.y - 0.006)); // v4: Teddy sits ON the comforter (the cover dips under him, never over him)
      if (edgeX < 0.05) { const k = 1 - edgeX / 0.05; y = lerp(y, BED.top - 0.17, k * k); }
      if (edgeZ < 0.04) { y = lerp(y, BED.top + 0.012, 1 - edgeZ / 0.04); } // the turned-down fold edge
      Pq.setXYZ(i, x, y, z); }
    Pq.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  }
  // ================================================================ per-time animation of what is not in a hand
  P.update = (t, pts0) => {
    const pts = pts0 || P.pts;
    { const open = win(t, 17.0, 38.3, 1.2, 0.8); if (house.fdoor) house.fdoor.rotation.y = -open * 1.75; P.doorAngle = open; }
    P.lid.rotation.x = lidAngle(t);
    P.canTilt = 0.62 * win(t, 3.7, 6.0, 0.7, 0.6);
    // the bunting is hauled up on Nico's cord (10.9 to 12.5); the cord ends in his hands
    { P.bunting.visible = t > 10.85; P.cord.visible = t > 10.85 && t < 13.3; const u = mj((t - 10.9) / 1.6); P.bunting.position.y = -1.35 * (1 - u); const top = BUNT.y + P.bunting.position.y; const hnd = pts && pts.hand ? pts.hand('nico', 'Right') : null; const hp = hnd && hnd.distanceTo(V(BUNT.x1, hnd.y, BUNT.z)) < 0.6 ? hnd : V(BUNT.x1 - 0.03, 1.0, BUNT.z + 0.03);
      const a = V(BUNT.x1 - 0.03, top, BUNT.z + 0.03); const len = max(0.05, a.distanceTo(hp)); P.cord.scale.set(1, len, 1); P.cord.position.copy(a).add(hp).multiplyScalar(0.5); P.cord.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(hp).normalize()); P.anchors.cord = hp.clone(); }
    // the flowers: bud wiggle and one leaf unfurls on Monday (6.8-9.6), the seven bloom openings (UNCHANGED timing; the petals also unfurl from a cup), the recap bobs, the sway of the biggest Grow
    P.flowers.forEach((f, i) => {
      const [a, b] = BLOOM[i]; const k = mj((t - a) / (b - a)); const k2 = i === 0 ? mj((t - 6.8) / 2.4) : 0;
      f.petals.scale.setScalar(0.01 + 0.99 * k); f.bud.visible = k < 0.1; f.cen.visible = k > 0.2; f.bud.scale.set(1 + 0.15 * k2 * sin(t * 14) * (t < 9.6 ? 1 : 0), 1 + 0.1 * k2 * (t < 9.6 ? 1 : 0), 1);
      for (const pv of f.petalPivots) pv.rotation.x = pv.userData.open + 1.1 * (1 - k);
      f.leaves[1].rotation.z = 0.55 + (i === 0 ? 0.9 * (1 - k2) : 0); let bob = 0; for (const [tb, j] of [[137.1, 0], [138.4, 1], [139.0, 2], [139.8, 3], [141.0, 4]]) if (j === i) bob = max(bob, win(t, tb, tb + 0.6, 0.12, 0.35)); f.fl.position.y = f.top.y + 0.025 * bob; P.signs[i].rotation.x = 0.16 * bob;
      const sw = (t > 162.4 && t < 166.8) ? sin(PI * clamp((t - 162.4) / 4.4)) : 0; f.pl.rotation.z = 0.07 * sw * sin(t * 3 + i); f.pl.rotation.x = -0.18 * sw;
    });
    // wash stand: levers, streams, mud and small soap foam on the palms (never above the wrist line), bubbles, pump heads
    P.lever.forEach((l, i) => { l.rotation.x = leverAngle(['ama', 'teo', 'nico'][i], t); });
    P.water.forEach((w, i) => { const t0 = [51.95, 52.35, 52.55][i]; w.visible = t >= t0 && t <= 59.8; if (w.visible) { const { y0, y1 } = w.userData; const L = y0 - y1; w.scale.set(1, L * (0.97 + 0.03 * sin(t * 24 + i)), 1); w.position.y = (y0 + y1) / 2; } });
    for (const [kid, a] of [['ama', 54.35], ['teo', 54.55], ['nico', 54.45]]) if (P.pumpHeads?.[kid]) P.pumpHeads[kid].position.y = 0.13 - 0.015 * win(t, a, a + 0.35, 0.1, 0.15);
    { const mudOn = t >= 50.9 && t < 56.8; const mk = mudOn ? 1 - mj((t - 55.4) / 1.2) : 0; let mi = 0; for (const kid of ['teo', 'ama', 'nico']) for (const side of ['Left', 'Right']) { const m = P.mud[mi++]; const h = pts && pts.hand ? pts.hand(kid, side) : null; m.visible = !!h && mk > 0.02 && t > 50.9; if (m.visible) { m.position.copy(h); m.scale.set(1, 0.35, 1).multiplyScalar(mk); } } }
    { let fi = 0; for (const [kid, a, b] of [['teo', 54.9, 58.6], ['ama', 54.75, 58.5], ['nico', 54.85, 58.6]]) for (const side of ['Left', 'Right']) { const h = pts && pts.hand ? pts.hand(kid, side) : null; const grow = mj((t - a) / 0.9) * (1 - mj((t - b) / 0.5)); for (let j = 0; j < 2; j++) { const m = P.foam[fi++]; m.visible = !!h && grow > 0.03; if (m.visible) { m.position.copy(h).add(V(0.014 * (j ? 1 : -1), -0.008, 0.01 * (j ? 1 : -1))); m.scale.setScalar(0.5 + 0.7 * grow); } } } }
    P.bubbles.forEach((b, i) => { const t0 = (t < 80 ? 59.8 : t < 170 ? 162.4 : 170.9) + 0.25 * i; const u = (t - t0) / 2.6; b.visible = u > 0 && u < 1 && (abs(t - 60.6) < 2.6 || (t > 162 && t < 176)); if (b.visible) { const cx = t < 100 ? FB.x0 + FB.dx * 1.5 : FB.x0 + FB.dx * 3; b.position.set(cx + 1.3 * ((i % 6) / 5 - 0.5) + 0.1 * sin(i * 2.1 + u * 3), 0.7 + 1.3 * u, FB.z + 0.5 + 0.2 * cos(i * 1.7 + u * 2)); } });
    P.foamDot.visible = false;
    P.bite[0].visible = t > 94.45; P.bite[1].visible = false; P.bite[2].visible = false;
    // the butterfly: a curved flight in to Thursday's new bloom, a soft landing, the wings fold and open slowly while it rests (98.8-101.2)
    { const bf = P.butter; bf.visible = t > 98.75 && t < 101.2; if (bf.visible) { const bl = P.anchors.bloom(3).add(V(0.0, 0.058, 0.016)); /* v4: on the +30% head */ const land = 99.95; const u = clamp((t - 98.8) / (land - 98.8));
        const path = new THREE.CatmullRomCurve3([bl.clone().add(V(0.85, -0.06, 0.55)), bl.clone().add(V(0.48, -0.02, 0.4)), bl.clone().add(V(0.18, 0.0, 0.22)), bl.clone().add(V(0.05, 0.02, 0.07)), bl.clone()] /* v4: in low from the east, under the Thursday sign's lower edge (never across the sign) */); const k = 1 - (1 - u) * (1 - u) * (1 - 0.0);
        const p = path.getPointAt(min(1, k)); if (u < 1) p.y += 0.012 * sin(t * 9) * (1 - u); bf.position.copy(p); const tan = path.getTangentAt(min(0.999, k)); const head = u < 1 ? Math.atan2(tan.x, tan.z) : 0.4; bf.rotation.set(u < 1 ? 0.15 : 0.05, head, 0);
        const flap = u < 0.98 ? 0.15 + 0.95 * abs(sin(t * 2 * PI * 7)) : 1.25 - 0.5 * (0.5 + 0.5 * sin((t - land) * 2 * PI * 0.6)); P.wings.R.rotation.z = flap; P.wings.L.rotation.z = -flap; } }
    P.birds.forEach((b, i) => { const sillU = (t - 136.0) / 1.0; let vis = false; if (i === 2 && sillU > -1) { const k = mj(sillU); b.position.set(lerp(-12.0, -13.4, k), lerp(3.3, 1.46, k), lerp(-4.4, Z0 + 0.12, k)); b.rotation.y = 0; vis = t > 135.0 && t < 137.1; } b.visible = vis; b.children.forEach((c) => { if (c.name === 'bw1') c.rotation.z = 0.7 * sin(t * 22 + i); if (c.name === 'bw-1') c.rotation.z = -0.7 * sin(t * 22 + i); }); });
    let burst = null; for (const c of SPARKS) if (t >= c && t < c + 1.2) burst = c;
    const sp = P.sparkle.geometry.attributes.position; const bi = burst == null ? -1 : [47.2, 60.0, 73.3, 98.9, 112.3, 142.6, 144.2].indexOf(burst); const ctr = bi >= 0 ? P.anchors.bloom(bi).add(V(0, 0.05, 0.1)) : burst === 8.9 ? P.anchors.bloom(0).add(V(0, 0.05, 0.1)) : burst === 145.4 ? P.anchors.bloom(3).add(V(0, 0.1, 0.1)) : V(0, 0, 0);
    if (burst != null) { const u = (t - burst) / 1.2; for (let i = 0; i < sp.count; i++) { const a = i * 2.399 + burst, r = 0.05 + 0.3 * u * (0.5 + 0.5 * sin(i * 3.1)); sp.setXYZ(i, ctr.x + r * cos(a), ctr.y + r * sin(a), ctr.z + 0.1 * u * (0.5 - (i % 3) * 0.5)); } sp.needsUpdate = true; P.sparkle.material.opacity = 0.9 * sin(PI * u); } else P.sparkle.material.opacity = 0;
    const lampK = mj((t - 123.0) / 0.8) * (1 - 0.7 * mj((t - 132.5) / 1.8)) * (1 - mj((t - 135.6) / 1.4)); (decor.lampShades || []).forEach((s) => { s.material.emissiveIntensity = 1.5 * lampK; }); P.anchors.lampK = lampK;
  };
  P.hideable = [...P.cups3, P.foamDot, ...P.brush];
  void LV; void DOOR; void DAYS; void LEAF3; void rbox;
  return P;
}
function mergeAll(list) { // a local merge (vertex colours kept)
  let n = 0; for (const g of list) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); return m;
}
