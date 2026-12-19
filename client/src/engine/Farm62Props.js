// Episode 62 "Old MacDonald Had a Farm": the three props of the performance, code-built (no files, 0 credits), and how they travel
// between hands and the ground (MOVE-14, MOVE-16). The grip machinery is Manger61Props.GiftTracks (imported unchanged: held = fixed in the
// palm frame, two hands = centred between the palms, pick / place = min-jerk paths, hands follow the object).
//   tuft : a clump of tall grass (Ama picks it at TG 23.2-24.2, Daisy eats it 26.6 / 28.2): one hand at the stems, 0.20 m
//   ball : the red ball, radius 0.09 (Pip picks it up 158.6, rolls it 163.0; Farm62.js rolls it, rests under Patch from about 166.4)
//   hat  : MacDonald's straw hat, red band: the proxy that leaves his head for the tips (the GLB's own m_hat is hidden meanwhile)
// Warm colour only on small objects (SCENE-02): the tuft is green, the ball red, the hat pale straw with a red band.
import * as THREE from 'three';
import { GiftTracks } from './Manger61Props.js';

const { PI, sin, cos } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const mesh = (g, geo, mat, p = [0, 0, 0], s = null, r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };

/** a clump of tall grass: 30 blades bound by the hand (bottom at the origin, up = +y); one hand */
function buildTuft() {
  const g = new THREE.Group(); g.name = 'farm62_tuft'; const cols = ['#5da64a', '#6bb454', '#4f9a45', '#78bd5c'].map((c) => std(c, { roughness: 0.8, side: THREE.DoubleSide }));
  for (let i = 0; i < 30; i++) { const a = i * 2.399, r = 0.012 * Math.sqrt(i % 10); const len = 0.15 + 0.05 * ((i * 7) % 5) / 4; const lean = 0.08 + 0.18 * (r / 0.04);
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.007, len, 1, 3), cols[i % 4]); blade.position.set(r * cos(a), len / 2, r * sin(a)); blade.rotation.set(sin(a) * lean, a, -cos(a) * lean); blade.castShadow = true; g.add(blade); }
  mesh(g, new THREE.CylinderGeometry(0.016, 0.014, 0.03, 8), std('#9bb36a', { roughness: 0.9 }), [0, 0.02, 0]);
  return { group: g, kind: 'tuft', hands: 'one', h: 0.22, w: 0.06, gripY: 0.03, grip: { one: V(0, 0.03, 0) }, len: 0.2 };
}
/** the red ball (origin = bottom centre), two hands at its sides; round (the grip never spins through it) */
function buildBall() {
  const g = new THREE.Group(); g.name = 'farm62_ball'; const red = std('#d03a3a', { roughness: 0.45 }), white = std('#f4f1ea', { roughness: 0.5 });
  mesh(g, new THREE.SphereGeometry(0.09, 28, 18), red, [0, 0.09, 0]);
  for (let k = 0; k < 3; k++) mesh(g, new THREE.TorusGeometry(0.0905, 0.006, 6, 36), white, [0, 0.09, 0], null, [k * PI / 3 * 0, k * PI / 3, 0]); // three white seams
  return { group: g, kind: 'ball', hands: 'both', h: 0.18, w: 0.18, d: 0.18, gap: 0.015, liftK: 0.4, centre: 1, round: true, gripY: 0.09, len: 0.18, grip: { one: V(0, 0.09, 0) } };
}
/** MacDonald's straw hat (origin = the crown's bottom centre, up +y): a wide brim, a low round crown, a red band */
export function buildHat(r = 0.2) {
  const g = new THREE.Group(); g.name = 'farm62_hat'; const straw = std('#e1c98a', { roughness: 0.92 }), band = std('#c43b35', { roughness: 0.7 });
  mesh(g, new THREE.CylinderGeometry(r * 1.5, r * 1.55, 0.012, 36), straw, [0, 0.006, 0]);
  mesh(g, new THREE.SphereGeometry(r * 0.95, 28, 14, 0, PI * 2, 0, PI / 2), straw, [0, 0.01, 0], [1, 0.62, 1]);
  mesh(g, new THREE.CylinderGeometry(r * 0.96, r * 0.98, 0.026, 32, 1, true), band, [0, 0.03, 0]);
  return g;
}
export function buildFarmProps() { return { tuft: buildTuft(), ball: buildBall() }; }

/** the held tracks (song seconds). rest = [x, y, z, yawDeg, tiltDeg]. tuft: TG 23.9 pick, then it stays in Ama's hand (eaten, see tuftScale);
 *  ball: BL, Pip picks it up 158.6, set down at her feet 162.9 (rollAt 163.0 takes over: Farm62.js ballRoll) */
export const BALL_REL = { t: 162.9 };
export function giftTracks62(M) {
  const BL = M.BL || [4.7, 0.09, 3.2];
  return {
    tuft: [{ t: 0, rest: [-2.1, 0.0, 3.6, 0, 0] }, { t: 24.9, held: 'ama', hand: 'Right' }],
    ball: [{ t: 0, rest: [BL[0], 0, BL[2], 0, 0] }, { t: 158.6, held: 'pip', hand: 'both' }, { t: BALL_REL.t, rest: M.BALL_REL ? [...M.BALL_REL, 0, 0] : [3.8, 0, 2.0, 0, 0] }],
  };
}
/** the tuft eaten: full until 26.6, half until 28.2, gone after the second bite (PLAN.md interactions 2) */
export const tuftScale = (t) => (t < 26.45 ? 1 : t < 26.75 ? 1 - 0.5 * (t - 26.45) / 0.3 : t < 28.05 ? 0.5 : t < 28.35 ? 0.5 * (1 - (t - 28.05) / 0.3) : 0);
export { GiftTracks };

// =====================================================================================================================================
// v2 (18 Dec 2026): the natural farm yard, the ice-cream cone, the ice-cream stall. All code-built. Colour from SURFACES (the light stays near white).
import * as TX from './Farm62Tex.js';
const { vbx, vball, vcyl, vrod, vmesh, group: grp, lump, strands, paint, col, clamp } = TX;
const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, max = Math.max, min = Math.min, atan2 = Math.atan2;
const rad = (d) => d * PI / 180;

// ---------------------------------------------------------------- the cone for the children (exported for the people builder)
let WAFFLE = null;
function waffleTex() {
  if (WAFFLE) return WAFFLE; const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#D9A55B'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#A8742E'; x.lineWidth = 3;
  for (let i = -128; i < 256; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); }
  WAFFLE = new THREE.CanvasTexture(c); WAFFLE.colorSpace = THREE.SRGBColorSpace; WAFFLE.wrapS = WAFFLE.wrapT = THREE.RepeatWrapping; WAFFLE.repeat.set(3, 2); return WAFFLE;
}
/** makeCone(colorHex, { sprinkles }) -> THREE.Group. Origin = the middle of the waffle cone (the grip centre); +y up; tip at y -0.08, rim at +0.08 (cone 0.16 m), scoop r 0.055 centred y +0.105, drip ring just under the scoop.
 *  userData: { gripY: 0, tipY: -0.08, rimY: 0.08, topY: 0.16, scoop: Mesh }. Cast shadows on; named 'farm62_cone'. */
export function makeCone(colorHex = '#F6EBC8', { sprinkles = false } = {}) {
  const g = new THREE.Group(); g.name = 'farm62_cone';
  const cg = new THREE.CylinderGeometry(0.033, 0.004, 0.16, 14, 1, true); const cone = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ map: waffleTex(), roughness: 0.85, side: THREE.DoubleSide })); cone.castShadow = true; g.add(cone);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0335, 0.0045, 6, 16), new THREE.MeshStandardMaterial({ color: '#C48A44', roughness: 0.8 })); rim.rotation.x = PI / 2; rim.position.y = 0.08; g.add(rim);
  const sm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42 }); const sg = new THREE.SphereGeometry(0.055, 18, 12); const P = sg.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setY(i, y * (y < 0 ? 0.62 : 1.0)); const a = atan2(P.getZ(i), P.getX(i)); const k = 1 + 0.045 * sin(a * 5 + y * 60) * (y < 0.012 ? 1 : 0.3); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } sg.computeVertexNormals();
  const scoop = new THREE.Mesh(sg, sm); scoop.position.y = 0.105; scoop.castShadow = true; g.add(scoop); g.userData.scoop = scoop;
  const drip = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.013, 8, 20), sm); drip.rotation.x = PI / 2; drip.position.y = 0.082; g.add(drip); // the melted ring
  for (const a of [0.4, 2.4, 4.3]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 5), sm); d.scale.set(1, 2.6, 1); d.position.set(cos(a) * 0.034, 0.05, sin(a) * 0.034); g.add(d); } // three drips running down the waffle
  if (sprinkles) { const cs = ['#E8423A', '#F4C23A', '#3A8FD0', '#FFFFFF', '#4FB35A', '#E87FB0']; for (let i = 0; i < 18; i++) { const a = i * 2.399, u = 0.35 + 0.6 * ((i * 7) % 11) / 11; const r = 0.055 * sqrt(1 - u * u) * 1.01; const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.007, 2, 4), new THREE.MeshStandardMaterial({ color: cs[i % 6], roughness: 0.5 })); s.position.set(cos(a) * r, 0.105 + 0.055 * u, sin(a) * r); s.lookAt(s.position.clone().multiplyScalar(2)); s.rotateX(PI / 2); g.add(s); } }
  Object.assign(g.userData, { gripY: 0, tipY: -0.08, rimY: 0.08, topY: 0.16 }); return g;
}

// ---------------------------------------------------------------- hay material (spiral caps for round bales)
let HAYM = null, SPIRAL = null;
function hayMats() {
  if (HAYM) return HAYM; const side = TX.TEX.hayTex(); side.repeat.set(3, 1); const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#C9B67A'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) { x.strokeStyle = pass ? '#E2D3A0' : '#8E7C4A'; x.lineWidth = pass ? 2 : 4; x.beginPath(); for (let a = 0; a < 6.283 * 9; a += 0.05) { const r = 4 + a * 2.6 + pass * 2; const px = 128 + cos(a) * r, py = 128 + sin(a) * r; if (a === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); }
  SPIRAL = new THREE.CanvasTexture(c); SPIRAL.colorSpace = THREE.SRGBColorSpace;
  HAYM = { side: new THREE.MeshStandardMaterial({ map: side, roughness: 1 }), cap: new THREE.MeshStandardMaterial({ map: SPIRAL, roughness: 1 }), net: new THREE.MeshStandardMaterial({ color: '#E9E4D2', roughness: 0.9 }) }; return HAYM;
}
/** a round bale lying on its side (axis along the group's x), radius 0.62, width 1.0; spiral strands on both ends, twine rings, loose straw at the edges */
export function roundBale(parent, x, y0, z, heading = 0) {
  const m = hayMats(); const g = grp(parent, x, y0, z, heading); const geo = new THREE.CylinderGeometry(0.62, 0.62, 1.0, 28, 1); geo.rotateZ(PI / 2);
  const b = new THREE.Mesh(geo, [m.side, m.cap, m.cap]); b.position.y = 0.62; b.castShadow = true; b.receiveShadow = true; g.add(b);
  for (const sx of [-0.28, 0.28]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.625, 0.006, 4, 32), m.net); t.rotation.y = PI / 2; t.position.set(sx, 0.62, 0); g.add(t); }
  const sg = strands(110, 700 + floor(x * 10 + z * 3), (r) => { const a = r() * 6.283, sx = r() < 0.5 ? -0.5 : 0.5; return [sx + (r() - 0.5) * 0.06, 0.62 + cos(a) * 0.62, sin(a) * 0.62, 0.14, sx * 0.9 + (r() - 0.5), (r() - 0.5) * 3, cos(a) * 1.2 + (r() - 0.5)]; });
  const sm = new THREE.Mesh(sg, TX.STRAW_M); sm.castShadow = false; g.add(sm); return g;
}
/** a loose hay heap: lumpy mound plus strands (origin on the ground) */
export function hayHeap(parent, x, z, r = 0.55, y0 = 0, seed = 620, flat = 0.55) {
  const g = grp(parent, x, y0, z, (seed % 7) * 0.9);
  g.add(TX.mesh(lump(r, 2, [1, flat, 0.85], seed, (c, nx, ny) => c.set('#CDB878').lerp(col('#E2D4A0'), clamp(0.3 + 0.5 * ny)).multiplyScalar(0.9 + ((nx * 7.3 + ny * 3.1) % 1) * 0.1), 0.16), TX.VCM, 0, 0.02, 0));
  g.add(TX.mesh(strands(150, seed + 1, (rr) => { const a = rr() * 6.28, d = rr() * r * 0.9; return [cos(a) * d, 0.12 + rr() * r * flat * (1 - d / r * 0.8), sin(a) * d, 0.24, (rr() - 0.5) * 1.8, rr() * 6.28, (rr() - 0.5) * 1.8]; }), TX.STRAW_M, 0, 0, 0)); return g;
}
/** a conical haystack with a peaked cap and a few straw tufts at its foot (r about 0.85, height 1.6) */
export function haystack(parent, x, z, seed = 640) {
  const g = grp(parent, x, 0, z, seed * 0.37); const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; const r = 0.88 * (1 - 0.3 * Math.pow(u, 1.5)) * Math.sqrt(1 - Math.pow(u, 2.2)) * (1 + 0.04 * sin(u * 20)); pts.push(new THREE.Vector2(max(0.02, r), u * 1.6)); }
  const lg = new THREE.LatheGeometry(pts, 20); const P = lg.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getZ(i), P.getX(i)); const k = 1 + 0.06 * sin(a * 5 + P.getY(i) * 7); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } lg.computeVertexNormals();
  const cc = new Float32Array(P.count * 3); const tc = col('#D2BE80'), tc2 = col('#B79F62'), cm = new THREE.Color(); for (let i = 0; i < P.count; i++) { cm.copy(tc).lerp(tc2, clamp(((P.getY(i) * 5 + sin(i)) % 1 + 1) % 1)).lerp(col('#E4D7A6'), P.getY(i) / 1.6 * 0.4); cc.set([cm.r, cm.g, cm.b], i * 3); } lg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); lg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2));
  g.add(TX.mesh(lg, TX.VCM2, 0, 0, 0)); g.add(TX.mesh(strands(130, seed, (r) => { const a = r() * 6.28, u = r(); const rr = 0.9 * (1 - 0.3 * u ** 1.5) * Math.sqrt(1 - u ** 2.2); return [cos(a) * rr, u * 1.55, sin(a) * rr, 0.2, cos(a) * 1.0, a, sin(a) * 1.0]; }), TX.STRAW_M, 0, 0, 0)); return g;
}
/** the cut-grass heap TG (green blades, r 0.3) with the hay fork stuck in a short post beside it */
export function grassHeap(parent, x, z) {
  const g = grp(parent, x, 0, z, 0); g.add(TX.mesh(lump(0.3, 2, [1, 0.45, 0.9], 6401, (c, nx, ny) => c.set('#6FA64A').lerp(col('#9DBA5A'), clamp(0.3 + 0.5 * ny)).multiplyScalar(0.9 + ((nx * 5.1) % 1) * 0.1), 0.14), TX.VCM, 0, 0.01, 0));
  for (let i = 0; i < 60; i++) { const a = i * 2.399, d = 0.28 * sqrt((i % 30) / 30); const bl = new THREE.ConeGeometry(0.01, 0.2 + (i % 5) * 0.03, 3, 1); bl.translate(0, 0.1, 0); bl.rotateZ(0.4 + (i % 4) * 0.3); bl.rotateY(a * 3); bl.translate(cos(a) * d, 0.04 + 0.05 * (1 - d / 0.3), sin(a) * d); paint(bl, ['#5FA04A', '#7CB85A', '#9DBA5A', '#6FAF52'][i % 4]); g.add(TX.mesh(bl.toNonIndexed(), TX.VCM2, 0, 0, 0)); }
  vbx(0.1, 0.5, 0.1, '#7A5E42', 0.5, 0.25, 0.1, g); const fk = grp(g, 0.5, 0.45, 0.05, 0); fk.rotation.z = -0.22; vrod([0, -0.05, 0], [0, 1.3, 0], 0.014, '#8A6A48', fk, 5); for (const dz of [-0.07, -0.025, 0.025, 0.07]) vrod([0, 1.3, dz], [0, 1.6, dz * 1.1], 0.006, '#9A9EA4', fk, 4); vbx(0.01, 0.01, 0.16, '#9A9EA4', 0, 1.3, 0, fk); return g;
}

// ---------------------------------------------------------------- the tractor with the hay wagon (red, mud on the wheels), faces +z in its own frame
function wheel(parent, x, y, z, r, w, c = '#26282C', hub = '#C8322B') {
  const g = grp(parent, x, y, z, 0); const cy = new THREE.CylinderGeometry(r, r, w, 20); cy.rotateZ(PI / 2); g.add(vmesh(cy, c, 0, 0, 0)); for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; const l = new THREE.BoxGeometry(w * 1.05, r * 0.14, r * 0.16); l.rotateX(a); l.translate(0, cos(a) * r * 0.98, sin(a) * r * 0.98); g.add(vmesh(l, '#1C1E22', 0, 0, 0)); }
  const hc = new THREE.CylinderGeometry(r * 0.5, r * 0.5, w * 1.04, 12); hc.rotateZ(PI / 2); g.add(vmesh(hc, hub, 0, 0, 0));
  for (let k = 0; k < 5; k++) g.add(vball(r * 0.1, '#6B5640', (k % 2 ? 1 : -1) * w * 0.3, (k - 2) * r * 0.25, r * 0.85 * (k % 2 ? 1 : -1), g, [1.2, 0.5, 1])); return g;
}
export function tractor(parent, x, z, heading, { ground = () => 0 } = {}) {
  const g = grp(parent, x, ground(x, z), z, heading); const RED = '#C8322B', RED2 = '#A82820', GR = '#3A3E44';
  vbx(0.6, 0.22, 1.7, GR, 0, 0.5, 0.05, g); vbx(0.58, 0.42, 0.85, RED, 0, 0.84, 0.55, g); vbx(0.5, 0.06, 0.75, RED2, 0, 1.07, 0.55, g); vbx(0.5, 0.34, 0.05, '#2E3238', 0, 0.8, 0.99, g); for (let k = -2; k <= 2; k++) vbx(0.04, 0.3, 0.02, '#8A8E94', k * 0.09, 0.8, 1.02, g);
  for (const s of [-1, 1]) { vball(0.06, '#FFF1B8', s * 0.2, 0.9, 1.0, g, [1, 1, 0.6]); vbx(0.2, 0.05, 0.5, RED2, s * 0.43, 0.86, -0.25, g); }
  vbx(0.64, 0.05, 0.62, '#D8D4C8', 0, 1.78, -0.3, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) vbx(0.04, 0.78, 0.04, '#D8D4C8', sx * 0.3, 1.38, -0.3 + sz * 0.28, g); vbx(0.56, 0.5, 0.03, '#B8D8E6', 0, 1.4, 0.0, g); vbx(0.5, 0.06, 0.42, '#3E3A36', 0, 0.8, -0.3, g); vbx(0.5, 0.4, 0.06, '#3E3A36', 0, 1.02, -0.5, g);
  vcyl(0.035, 0.03, 0.8, '#2A2A2A', 0.18, 1.45, 0.78, g); vcyl(0.045, 0.045, 0.04, '#2A2A2A', 0.18, 1.86, 0.78, g); const sw = TX.vtorus(0.1, 0.012, '#2A2A2A', 0, 1.15, 0.08, g); sw.rotation.x = 1.0;
  for (const s of [-1, 1]) { wheel(g, s * 0.5, 0.48, -0.42, 0.48, 0.24); wheel(g, s * 0.38, 0.28, 0.72, 0.28, 0.16); vbx(0.06, 0.1, 0.56, RED2, s * 0.62, 1.0, -0.42, g).rotation.x = 0; }
  vbx(0.06, 0.06, 0.4, '#2A2A2A', 0, 0.38, -0.95, g);
  return g;
}
export function hayWagon(parent, x, z, heading, { ground = () => 0 } = {}) {
  const g = grp(parent, x, ground(x, z), z, heading); const W = '#8A6A48', WD = '#6E5238';
  vbx(1.05, 0.07, 1.9, WD, 0, 0.5, 0, g); for (const s of [-1, 1]) { vbx(0.05, 0.3, 1.9, W, s * 0.52, 0.68, 0, g); for (const k of [-0.9, -0.3, 0.3, 0.9]) vbx(0.07, 0.34, 0.07, WD, s * 0.52, 0.68, k, g); }
  for (const s of [-1, 1]) vbx(1.05, 0.28, 0.05, W, 0, 0.66, s * 0.93, g); for (const s of [-1, 1]) { wheel(g, s * 0.56, 0.3, -0.6, 0.3, 0.1, '#3A3228', '#8A6A48'); wheel(g, s * 0.56, 0.3, 0.6, 0.3, 0.1, '#3A3228', '#8A6A48'); }
  vrod([0, 0.42, 0.95], [0, 0.4, 1.9], 0.03, '#5E4630', g, 5); hayHeap(g, 0, 0, 0.55, 0.52, 650, 0.9).scale.set(1.0, 1.0, 1.55); return g;
}

// ---------------------------------------------------------------- cart, sacks, barrels, scarecrow, pumpkins, corn shocks, silo
export function cart(parent, x, z, heading) {
  const g = grp(parent, x, 0, z, heading); const W = '#9A7A52', WD = '#6E5238'; vbx(0.9, 0.06, 1.3, WD, 0, 0.5, 0, g); for (const s of [-1, 1]) { vbx(0.05, 0.28, 1.3, W, s * 0.45, 0.67, 0, g); vbx(0.9, 0.28, 0.05, W, 0, 0.67, s * 0.65, g); }
  for (const s of [-1, 1]) { const w = grp(g, s * 0.5, 0.36, 0.05, 0); const t = TX.vtorus(0.34, 0.03, WD, 0, 0, 0, w); t.rotation.y = PI / 2; for (let k = 0; k < 6; k++) vrod([0, 0, 0], [0, cos(k / 6 * PI * 2) * 0.33, sin(k / 6 * PI * 2) * 0.33], 0.014, W, w, 4); vcyl(0.05, 0.05, 0.1, WD, 0, 0, 0, w, 8).rotation.z = PI / 2; }
  vrod([-0.3, 0.45, 0.6], [-0.25, 0.3, 1.9], 0.03, WD, g, 5); vrod([0.3, 0.45, 0.6], [0.25, 0.3, 1.9], 0.03, WD, g, 5); vbx(0.5, 0.04, 0.06, WD, 0, 0.3, 1.9, g); return g;
}
export function sack(parent, x, z, y = 0, seed = 1, c = '#CDBE9A') {
  const g = grp(parent, x, y, z, seed * 1.3); g.add(TX.mesh(lump(0.2, 2, [0.85, 1.0, 0.7], 660 + seed, (cc, nx, ny) => cc.set(c).multiplyScalar(0.88 + 0.1 * clamp(ny * 0.5 + 0.5)), 0.12), TX.VCM, 0, 0.2, 0)); vball(0.05, '#B8A880', 0.0, 0.42, 0, g, [1.3, 0.7, 1.3]); const r = vcyl(0.045, 0.045, 0.02, '#8A5A34', 0, 0.38, 0, g, 8); void r; return g;
}
export function barrel(parent, x, z, c = '#7A5A3A') { const g = grp(parent, x, 0, z, 0); const cy = new THREE.CylinderGeometry(0.26, 0.26, 0.7, 14); const P = cy.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.1 * (1 - Math.abs(P.getY(i)) / 0.35); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } cy.computeVertexNormals(); vmesh(cy, c, 0, 0.35, 0, g); for (const y of [0.12, 0.58]) TX.vtorus(0.28, 0.012, '#3A3E44', 0, y, 0, g).rotation.x = PI / 2; return g; }
export function pumpkin(parent, x, z, r = 0.16, c = '#E8832A', y = 0) {
  const g = grp(parent, x, y, z, x * 3.1 + z); const geo = new THREE.SphereGeometry(r, 14, 10); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getZ(i), P.getX(i)); const k = 1 + 0.07 * Math.cos(a * 10); const yy = P.getY(i); P.setXYZ(i, P.getX(i) * k * 1.15, yy * 0.82, P.getZ(i) * k * 1.15); } geo.computeVertexNormals();
  vmesh(geo, c, 0, r * 0.8, 0, g); vcyl(0.018, 0.026, 0.07, '#5E7A34', 0, r * 1.6 + 0.01, 0, g, 6); return g;
}
export function cornShock(parent, x, z) {
  const g = grp(parent, x, 0, z, x * 2); const cl = ['#C8B070', '#B89C58', '#D8C486', '#A88C50']; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; const sl = 0.12 + 0.02 * (i % 3); vrod([cos(a) * 0.34, 0, sin(a) * 0.34], [cos(a) * 0.04, 1.35 + 0.1 * (i % 4), sin(a) * 0.04], 0.012, cl[i % 4], g, 4); for (let k = 0; k < 2; k++) { const lf = new THREE.PlaneGeometry(0.08, 0.5); lf.translate(0, 0.25, 0); lf.rotateZ(0.7); lf.rotateY(a * 2 + k * 3); lf.translate(cos(a) * 0.2, 0.5 + k * 0.3, sin(a) * 0.2); paint(lf, cl[(i + k) % 4]); g.add(TX.mesh(lf.toNonIndexed(), TX.VCM2, 0, 0, 0)); } }
  TX.vtorus(0.12, 0.014, '#8A6A3A', 0, 0.95, 0, g).rotation.x = PI / 2; vball(0.1, '#B8924A', 0, 1.42, 0, g, [1, 1.4, 1]); return g;
}
export function scarecrow(parent, x, z, heading = 0.3) {
  const g = grp(parent, x, 0, z, heading); vrod([0, 0, 0], [0, 1.75, 0], 0.035, '#6E5238', g, 6); vrod([-0.8, 1.38, 0], [0.8, 1.35, 0], 0.03, '#6E5238', g, 6);
  vball(0.2, '#C8322B', 0, 1.1, 0, g, [1.4, 1.6, 0.9]); vbx(0.42, 0.34, 0.26, '#3E6A8A', 0, 1.15, 0, g); vbx(0.43, 0.08, 0.27, '#C8322B', 0, 1.0, 0, g); for (const s of [-1, 1]) { vbx(0.5, 0.18, 0.18, '#B8452F', s * 0.5, 1.37, 0, g); vball(0.08, '#D8C486', s * 0.84, 1.33, 0, g, [1, 1, 1]); for (let k = 0; k < 5; k++) vrod([s * 0.84, 1.33, 0], [s * (0.95 + 0.02 * k), 1.26 - 0.03 * k, 0.04 * (k - 2)], 0.006, '#D8C486', g, 3); }
  vball(0.13, '#D8C486', 0, 1.62, 0.02, g); vcyl(0.17, 0.2, 0.04, '#6E5238', 0, 1.7, 0.02, g, 12); vcyl(0.1, 0.1, 0.16, '#6E5238', 0, 1.78, 0.02, g, 12); vbx(0.2, 0.03, 0.01, '#C8322B', 0, 1.74, 0.115, g);
  for (const [dx, dy] of [[-0.05, 1.64], [0.05, 1.64]]) vball(0.014, '#2A2A2A', dx, dy, 0.13, g); vball(0.018, '#E8832A', 0, 1.6, 0.14, g, [1, 1, 1.6]); for (let k = 0; k < 8; k++) vrod([0.1 * (k - 3.5) * 0.4, 1.0, 0.1], [0.1 * (k - 3.5) * 0.6, 0.86, 0.12], 0.008, '#D8C486', g, 3); return g;
}
export function silo(parent, x, z) {
  const g = grp(parent, x, 0, z, 0); const cy = new THREE.CylinderGeometry(0.9, 0.9, 4.6, 24); vmesh(cy, '#B8C2C8', 0, 2.3, 0, g); for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; vbx(0.04, 4.55, 0.04, '#A4AFB6', cos(a) * 0.91, 2.3, sin(a) * 0.91, g).rotation.y = -a; } for (const y of [0.4, 1.4, 2.4, 3.4, 4.3]) TX.vtorus(0.915, 0.02, '#8A949C', 0, y, 0, g, PI * 2, 24).rotation.x = PI / 2;
  const dm = new THREE.SphereGeometry(0.92, 20, 10, 0, PI * 2, 0, PI / 2); vmesh(dm, '#C8322B', 0, 4.6, 0, g); vbx(0.5, 0.8, 0.04, '#8A949C', 0, 0.45, 0.9, g); vrod([0.5, 0.3, 0.9], [0.5, 4.5, 0.9], 0.02, '#6E5238', g, 4); vrod([0.62, 0.3, 0.9], [0.62, 4.5, 0.9], 0.02, '#6E5238', g, 4); for (let y = 0.5; y < 4.4; y += 0.35) vrod([0.5, y, 0.9], [0.62, y, 0.9], 0.012, '#6E5238', g, 3); return g;
}
/** muddy ruts: two dark clay strips from a to b (decals just above the ground), plus mud patches */
export function ruts(parent, ground, pts, w = 0.2, gap = 0.55) {
  const PO = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }; const m = new THREE.MeshStandardMaterial({ color: '#6B5D50', roughness: 0.5, ...PO });
  for (const s of [-1, 1]) for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = hypot(bx - ax, bz - az); const dx = (bx - ax) / L, dz = (bz - az) / L; const px = -dz * gap / 2 * s, pz = dx * gap / 2 * s; const g = new THREE.PlaneGeometry(w * (0.85 + 0.3 * ((i * 37) % 5) / 5), L + 0.1); g.rotateX(-PI / 2); const mm = new THREE.Mesh(g, m); mm.position.set((ax + bx) / 2 + px, ground((ax + bx) / 2, (az + bz) / 2) + 0.004, (az + bz) / 2 + pz); mm.rotation.y = atan2(dx, dz); mm.receiveShadow = true; mm.renderOrder = 1; parent.add(mm); }
}

/** the whole north yard + patch + tractor; every solid registers an obstacle. ctx: { ground, ob, obBox, R } */
export function buildYardProps(G, ST, ctx) {
  const { ground, ob } = ctx; const out = {};
  // round bales (spiral strands), loose heaps, haystacks
  for (const [x, z, h] of [[5.6, -6.0, 0.4], [6.7, -5.3, -0.5], [-6.2, -7.4, 1.0]]) { roundBale(G, x, ground(x, z), z, h); ob('roundBale', x, z, 0.75, 1.25, { low: true }); }
  for (const [x, z, r, sd] of [[-4.6, -5.0, 0.6, 671], [8.4, -6.8, 0.7, 672], [-1.8, -11.4, 0.6, 673]]) { hayHeap(ST, x, z, r, ground(x, z), sd); ob('hayHeap', x, z, r + 0.1, 0.4, { low: true }); }
  for (const [x, z, sd] of [[-7.6, -6.6, 641], [-8.4, -4.6, 642]]) { haystack(ST, x, z, sd); ob('haystack', x, z, 0.95, 1.6); }
  // tractor + wagon: tractor faces -70 deg (WNW), the wagon trails behind (ESE), ruts run to the barn door and back out
  const th = rad(-70); const tx = -0.6, tz = -5.3; tractor(G, tx, tz, th, { ground }); const wx = tx - sin(th) * 2.6, wz = tz - cos(th) * 2.6; hayWagon(G, wx, wz, th, { ground });
  ob('tractor', tx, tz, 0.95, 1.9); ob('hayWagon', wx, wz, 1.1, 1.2);
  ruts(G, ground, [[-3.2, -5.1], [-1.9, -5.3], [-0.6, -5.3], [1.6, -5.9], [3.4, -6.6]], 0.2, 0.55); ruts(G, ground, [[-1.0, -5.4], [-1.2, -4.6], [-1.3, -3.9]], 0.2, 0.5);
  // sacks, cart, barrels beside the barn (west)
  cart(ST, -5.7, -5.1, 0.5); ob('cart', -5.7, -5.1, 0.9, 1.0, { low: true }); [[-6.7, -6.1, 1], [-7.0, -5.6, 2], [-6.5, -5.6, 3], [-6.9, -6.5, 4]].forEach(([x, z, s]) => sack(ST, x, z, 0, s, ['#CDBE9A', '#D8CCA6', '#BFB08A'][s % 3])); barrel(ST, -4.4, -6.6); ob('barrel', -4.4, -6.6, 0.3, 0.7, { low: true });
  // pumpkin and corn-shock patch with the scarecrow
  const R = ctx.R; for (let i = 0; i < 18; i++) { const x = -8.8 + R() * 1.7, z = -3.5 + R() * 2.5; if (hypot(x + 7.9, z + 2.2) < 0.6) continue; pumpkin(ST, x, z, 0.12 + R() * 0.14, ['#E8832A', '#D86A1E', '#F09A38', '#C8561E', '#E8B04A'][i % 5]); } for (const [x, z] of [[-8.6, -3.2], [-7.4, -3.3], [-8.7, -1.3], [-7.3, -1.2]]) { cornShock(ST, x, z); ob('cornShock', x, z, 0.4, 1.5, { low: true }); }
  scarecrow(ST, -7.9, -2.2, 0.35); ob('scarecrow', -7.9, -2.2, 0.35, 1.8, { low: true }); silo(ST, 0.4, -8.8); ob('silo', 0.4, -8.8, 1.0, 5.4);
  return out;
}

// ---------------------------------------------------------------- the ice-cream stall (-1.6, 6.45), faces +x: counter z 6.15..6.75 top 0.62, awning, ICE CREAM sign, cooler, apples+pumpkins, cone rack on the north corner
function signTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#F4EEDC'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#8EC3E6'; x.lineWidth = 10; x.strokeRect(6, 6, 500, 116); x.fillStyle = '#C8322B'; x.font = 'bold 76px "Arial Black", Impact, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ICE CREAM', 256, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function iceCreamStall(parent, G, ctx) {
  const { ob, obBox } = ctx; const g = grp(parent, -1.6, 0, 6.45, 0); const WH = '#F4EEDC', BL = '#8EC3E6', WD = '#9A7A52';
  vbx(0.55, 0.5, 0.62, WH, 0, 0.25, 0, g); vbx(0.62, 0.05, 0.7, BL, 0, 0.525, 0, g); vbx(0.6, 0.05, 0.68, '#B8956A', 0, 0.595, 0, g); // counter body, blue edge, wooden top (top y 0.67)
  for (const dz of [-0.31, 0.31]) vbx(0.5, 0.5, 0.03, BL, 0.02, 0.28, dz, g); vbx(0.03, 0.46, 0.5, '#C8DCEC', 0.29, 0.3, 0, g);
  for (const sz of [-1, 1]) { vbx(0.05, 1.9, 0.05, WD, -0.28, 1.12, sz * 0.62, g); vbx(0.05, 1.5, 0.05, WD, 0.3, 0.92, sz * 0.62, g); }
  vbx(0.05, 0.5, 1.4, BL, -0.3, 1.88, 0, g); vbx(0.03, 0.36, 1.1, '#2A2E34', -0.3, 1.4, 0, g); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.26), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.6 })); sg.position.set(-0.27, 1.88, 0); sg.rotation.y = PI / 2; g.add(sg);
  for (let k = 0; k < 7; k++) { const x0 = k - 3; const a = vbx(0.78, 0.03, 0.2, k % 2 ? WH : BL, 0.0, 1.74, x0 * 0.2, g); a.rotation.z = -0.5; vbx(0.02, 0.12, 0.2, k % 2 ? WH : BL, 0.34, 1.56, x0 * 0.2, g); }
  vbx(0.34, 0.2, 0.4, '#F0F2F4', -0.12, 0.72, 0.14, g); vbx(0.36, 0.03, 0.42, '#8EC3E6', -0.12, 0.83, 0.14, g);
  for (let i = 0; i < 5; i++) { const a = new THREE.SphereGeometry(0.045, 8, 6); vmesh(a, ['#C8322B', '#8DB04A', '#D8442E', '#B8262E', '#9DB04A'][i], 0.08, 0.7, -0.18 + (i % 3) * 0.07, g); } for (const [dz, r] of [[-0.05, 0.07], [0.2, 0.06]]) { vmesh(new THREE.SphereGeometry(r, 8, 6).scale(1, 0.8, 1), '#E8832A', 0.1, 0.7, dz - 0.0, g); }
  // the cone rack on the north corner: wooden block with six holes, empty waffle cones standing in it (the children's scoops are added by the people builder)
  const rk = grp(g, 0.15, 0.62, -0.22, 0); vbx(0.2, 0.05, 0.3, WD, 0, 0.025, 0, rk); const rc = ['#F6EBC8', '#7A4A32', '#F4A6B8', '#B5D59A'];
  for (let k = 0; k < 6; k++) { const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.004, 0.16, 12, 1, true), new THREE.MeshStandardMaterial({ map: waffleTex(), roughness: 0.85, side: THREE.DoubleSide })); cn.position.set(-0.05 + (k % 2) * 0.1, 0.13, -0.1 + Math.floor(k / 2) * 0.1); cn.castShadow = true; rk.add(cn); void rc; }
  // wooden crates of pumpkins at the south end
  vbx(0.4, 0.2, 0.5, WD, 0.1, 0.1, 0.62 + 0.35, g); for (const [dx, dz] of [[0.02, 0.88], [0.18, 1.04], [0.1, 0.96]]) vmesh(new THREE.SphereGeometry(0.1, 8, 6).scale(1.1, 0.8, 1.1), '#E8832A', dx, 0.28, dz, g);
  obBox('iceStall', -1.95, 6.1, -1.25, 6.8, 0.7); obBox('iceStallPosts', -1.95, 5.75, -1.3, 7.2, 2.0, 1.2, { low: false });
  return g;
}
