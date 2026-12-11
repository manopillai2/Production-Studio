// Episode 51 v2 CAST: the four heroes with distinct body shapes, dress detail, FITTED headwear/glasses and held props (map card, drum + strap + sticks, baton, needles, basket).
// Built on TwelveCast2Rig.Figure2 (v1 rig, skinned, vertex colours). Pipers/drummers/colours helpers are re-exported from the v1 figures module (unchanged).
// Fit data: every hat/headband/earmuff/glasses part is generated FROM the hair/skull ellipsoids, and fig.S.fit holds the analytic gaps on 24 rays (see fitReport).
import * as THREE from 'three';
import { Figure2 } from './TwelveCast2Rig.js';
import { makePiper, makeDrummer, PIPER_SPEC, DRUMMER_SPEC, hash, SKIN6 } from './TwelveCastFigures.js';
export { makePiper, makeDrummer, PIPER_SPEC, DRUMMER_SPEC, hash, SKIN6 };
const { PI, sin, cos, sqrt, atan2, asin, hypot, max, min, abs } = Math;
const RED = '#e0353a';
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
const blushOf = (skin) => (skin === SKIN6[5] || skin === SKIN6[4] ? '#c4574f' : skin === SKIN6[3] ? '#e0736a' : '#ff8f9c');
const sk3 = (o) => o.skull || [1.03, 0.99, 1.0];
const zSkull = (P, o, x, y) => { const s = sk3(o), hr = P.hr; const a = (x / (hr * s[0])) ** 2 + (y / (hr * s[1])) ** 2; return hr * s[2] * sqrt(Math.max(0.04, 1 - a)); };

// ============================================================================ the body table (PLAN-V2-A section E); heights unchanged
export const BODY = {
  Juno: { H: 1.08, prop: { headR: 0.175, hipY: 0.40, torsoW: 0.14, torsoD: 0.115, U: 0.17, W: 0.155, hx: 0.075, handR: 0.05 } },
  Poppy: { H: 0.96, prop: { headR: 0.21, hipY: 0.31, torsoW: 0.17, torsoD: 0.15, U: 0.155, W: 0.14, hx: 0.09, handR: 0.05 }, skull: [1.09, 0.97, 1.0] },
  Bo: { H: 0.78, prop: { headR: 0.24, hipY: 0.26, torsoW: 0.20, torsoD: 0.18, U: 0.15, W: 0.13, hx: 0.085, handR: 0.065 }, skull: [1.09, 0.97, 1.03] },
  Nana: { H: 1.22, prop: { headR: 0.17, hipY: 0.34, torsoW: 0.21, torsoD: 0.19, U: 0.15, W: 0.145, hx: 0.09, handR: 0.062, shDrop: 0.05 }, skull: [1.05, 0.99, 1.0] },
};
export const STOOP = { Juno: 0, Poppy: 0, Bo: 0, Nana: 0.087 }; // Nana's base stoop (5 degrees), applied to the torso pitch by the cast update

// ============================================================================ ellipsoid helpers and fit measurement
/** far intersection distance of the ray o + t d (d unit, o inside) with the ellipsoid {c, r} */
export function rayEll(e, o, d) {
  let A = 0, B = 0, C = -1; for (let k = 0; k < 3; k++) { const q = 1 / (e.r[k] * e.r[k]); A += d[k] * d[k] * q; B += (o[k] - e.c[k]) * d[k] * q; C += (o[k] - e.c[k]) ** 2 * q; }
  const disc = B * B - A * C; return disc < 0 ? 0 : (-B + sqrt(disc)) / A;
}
const ELL = (c, r, s = [1, 1, 1]) => ({ c, r: [r * s[0], r * s[1], r * s[2]] });
const grow = (e, g) => ({ c: e.c, r: e.r.map((v) => v + g) });
/** point and outward normal on the ellipsoid by azimuth phi (0 = front +z, +pi/2 = +x) and height y (absolute) */
function ellPoint(e, phi, y) {
  const E = asin(clamp((y - e.c[1]) / e.r[1], -0.999, 0.999)); const x = e.r[0] * cos(E) * sin(phi), yy = e.r[1] * sin(E), z = e.r[2] * cos(E) * cos(phi);
  const n = [x / (e.r[0] ** 2), yy / (e.r[1] ** 2), z / (e.r[2] ** 2)]; const l = hypot(...n); return { p: [e.c[0] + x, e.c[1] + yy, e.c[2] + z], n: [n[0] / l, n[1] / l, n[2] / l] };
}
/** the 24 rays of the fit gate: 8 azimuths x elevations 40, 58, 76 degrees (hat region) from the head centre. head surface = max over the hair/skull ellipsoids */
export function fitReport(hc, headEll, innerEll) {
  const gaps = []; for (const el of [40, 58, 76]) for (let k = 0; k < 8; k++) { const az = k * PI / 4 + 0.2, e = el * PI / 180; const d = [sin(az) * cos(e), sin(e), cos(az) * cos(e)]; let th = 0; for (const h of headEll) th = max(th, rayEll(h, hc, d)); const ti = rayEll(innerEll, hc, d); gaps.push(ti - th); }
  return { min: min(...gaps), max: max(...gaps), n: gaps.length };
}

// ============================================================================ geometry builders: dome (hat shell) and band paths
function domeGeo(ell, rimY, nPhi = 44, nV = 14) {
  const pos = [], idx = []; const E0 = PI / 2;
  for (let j = 0; j <= nV; j++) for (let i = 0; i < nPhi; i++) {
    const phi = i / nPhi * PI * 2; const Er = asin(clamp((rimY(phi) - ell.c[1]) / ell.r[1], -0.99, 0.99)); const E = E0 + (Er - E0) * (j / nV);
    pos.push(ell.c[0] + ell.r[0] * cos(E) * sin(phi), ell.c[1] + ell.r[1] * sin(E), ell.c[2] + ell.r[2] * cos(E) * cos(phi));
  }
  for (let j = 0; j < nV; j++) for (let i = 0; i < nPhi; i++) { const a = j * nPhi + i, b = j * nPhi + (i + 1) % nPhi, c = (j + 1) * nPhi + i, d = (j + 1) * nPhi + (i + 1) % nPhi; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a tube following a path on the offset ellipsoid; yFn(phi) -> height; returns the points */
function bandPoints(ell, yFn, off, phi0, phi1, n) { const out = []; for (let i = 0; i <= n; i++) { const phi = lerp(phi0, phi1, i / n); const q = ellPoint(ell, phi, yFn(phi)); out.push([q.p[0] + q.n[0] * off, q.p[1] + q.n[1] * off, q.p[2] + q.n[2] * off, q.n]); } return out; }
function chain(S, bone, color, r, pts) { for (let i = 1; i < pts.length; i++) S.link(bone, color, r, pts[i - 1].slice(0, 3), pts[i].slice(0, 3)); }
/** smooth rim: plateau at the front, falls to the sides and the back (a pulled-down beanie) */
const rimFn = (hy, hr, front, side, back, plateau = 0.7) => (phi) => { let a = abs(((phi + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI); const f = a < plateau ? front : a < PI / 2 ? lerp(front, side, sm((a - plateau) / (PI / 2 - plateau))) : lerp(side, back, sm((a - PI / 2) / (PI / 2))); return hy + f * hr; };

// ============================================================================ common body
function torsoRing(S, P, bone, color, y, tube, push = 0.006) { const T = P.torso; const f = (y - T.cy) / T.ry; const s = sqrt(Math.max(0.01, 1 - f * f)); S.tor(bone, color, 1, tube, [0, y, 0], [PI / 2, 0, 0], PI * 2, [T.rx * s + push, T.rz * s + push, 1]); }
function heartOnTorso(S, P, bone, color, x, y, size, push = 0.004) {
  const T = P.torso; const z = T.rz * sqrt(Math.max(0.02, 1 - (x / T.rx) ** 2 - ((y - T.cy) / T.ry) ** 2));
  const nx = x / (T.rx * T.rx), ny = (y - T.cy) / (T.ry * T.ry), nz = z / (T.rz * T.rz); const l = Math.hypot(nx, ny, nz); S.heart(bone, color, size, [x + nx / l * push, y + ny / l * push, z + nz / l * push], [-asin(ny / l), atan2(nx, nz), 0]);
}
const heartBadge = (S, P, bone, x, y, size) => { heartOnTorso(S, P, bone, '#fff1d8', x, y, size * 1.32, 0.004); heartOnTorso(S, P, bone, RED, x, y, size, 0.01); };
const torsoPt = (P, x, y, push = 0) => { const T = P.torso; const z = T.rz * sqrt(Math.max(0.0, 1 - (x / T.rx) ** 2 - ((y - T.cy) / T.ry) ** 2)); const nx = x / (T.rx ** 2), ny = (y - T.cy) / (T.ry ** 2), nz = z / (T.rz ** 2); const l = hypot(nx, ny, nz) || 1; return [x + nx / l * push, y + ny / l * push, z + nz / l * push]; };

/** the person: head, ears (earK pulls them in under headwear), neck, torso, pelvis, arms with mittens whose thumb sits medial-forward (palm normal = -side), legs, boots. The coat/skirt flare lives on the 'skirt' bone (squashes when seated). */
function baseBody2(S, P, c) {
  const hr = P.hr, hy = P.headC, T = P.torso; const sk = sk3(c); const skin = c.skin;
  S.sph('head', skin, hr, [0, hy, 0], sk);
  S.sph('head', skin, hr * 0.34, [0, P.neckY + 0.005 * P.H, 0], [1, 1, 1]);
  for (const s of [-1, 1]) {
    S.sph('head', skin, hr * 0.2, [s * hr * sk[0] * (c.earK ?? 0.97), hy - 0.04 * hr, -0.05 * hr], [0.5, 1, 0.85]);
    S.sph('head', c.blush || blushOf(skin), hr * (c.cheek || 0.2), [s * hr * 0.6, hy - 0.3 * hr, zSkull(P, c, hr * 0.6, -0.3 * hr) - 0.012 * hr], [1, 0.72, 0.32], [0, -s * 0.6, 0]);
  }
  S.sph('head', c.noseCol || skin, hr * (c.nose || 0.13), [0, hy - 0.13 * hr, zSkull(P, c, 0, -0.13 * hr) + 0.01 * hr], [1, 0.9, 0.8]);
  const bc = c.brow || shade(c.hair || '#3a2a20', 0.7); const es = (c.es ?? 0.37) * hr, er = (c.er ?? 0.215) * hr, ey = (c.ey ?? 0.03) * hr;
  if (c.brows !== false) for (const s of [-1, 1]) { const x1 = s * (es + er * 0.75), x2 = s * (es - er * 0.75), yb = hy + ey + er * 1.55; S.link('head', bc, 0.026 * hr * (c.browW || 1), [x1, yb - 0.02 * hr, zSkull(P, c, x1, yb - hy) + 0.004 * hr], [x2, yb + 0.012 * hr, zSkull(P, c, x2, yb - hy) + 0.004 * hr]); }
  S.sph('spine', c.torso, 1, [0, T.cy, 0], [T.rx, T.ry, T.rz]);
  S.sph('hip', c.pants, 1, [0, P.hipY + 0.012 * P.H, 0], [P.hx * 1.55, 0.062 * P.H + 0.03 * P.H * (c.hipW || 1), T.rz * 0.92 * (c.hipW || 1)]);
  const armR = (c.armR ?? 0.036) * P.H, legR = (c.legR ?? 0.047) * P.H;
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const sh = [s * P.sx, P.shY, 0], el = [s * P.sx, P.shY - P.U, 0], ha = [s * P.sx, P.shY - P.U - P.W, 0];
    S.sph('sh' + n, c.sleeve, armR * 1.12, sh); S.link('sh' + n, c.sleeve, armR, sh, el); S.sph('el' + n, c.sleeve, armR * 1.03, el);
    S.link('el' + n, c.sleeve, armR * 0.96, el, [ha[0], ha[1] + P.handR * 0.4, 0]);
    S.tor('el' + n, c.cuff || c.sleeve, armR * 1.0, armR * 0.2, [ha[0], ha[1] + P.handR * 0.62, 0], [PI / 2, 0, 0]); // ribbed cuff ring
    S.sph('el' + n, c.cuff || c.sleeve, armR * 1.12, [ha[0], ha[1] + P.handR * 0.55, 0], [1, 0.7, 1]);
    S.sph('el' + n, c.hand, P.handR * (c.handK || 1), ha, [1, 1.0, 1.0]);
    S.sph('el' + n, c.hand, P.handR * 0.46, [ha[0] - s * P.handR * 0.66, ha[1] + P.handR * 0.15, P.handR * 0.62], [1, 1.1, 1]); // thumb: medial-forward, so the palm normal is (-side)
    const hx = s * P.hx, hi = [hx, P.hipY, 0], kn = [hx, P.hipY - P.L1, 0], an = [hx, P.ankle, 0];
    S.sph('th' + n, c.pants, legR * 1.1, hi); S.link('th' + n, c.legs || c.pants, legR, hi, kn); S.sph('kn' + n, c.legs || c.pants, legR * 1.02, kn); S.link('kn' + n, c.legs || c.pants, legR * 0.92, kn, an);
    const fr = (c.footR ?? 0.062) * P.H;
    S.sph('ft' + n, c.boot, fr, [hx, P.ankle + fr * 0.15, fr * 0.55], [1, 0.78, 1.55]); S.sph('ft' + n, c.sole || shade(c.boot, 0.55), fr * 0.98, [hx, P.ankle * 0.5, fr * 0.5], [1.02, 0.28, 1.58]);
    if (c.bootH) S.link('kn' + n, c.boot, legR * 1.12, [hx, P.ankle + 0.005, 0], [hx, P.ankle + (P.L2) * c.bootH, 0]);
    if (c.toeCap) S.sph('ft' + n, c.toeCap, fr * 0.78, [hx, P.ankle + fr * 0.1, fr * 1.05], [0.98, 0.7, 0.75]);
  }
}
const SKIRT = (S, P) => S.bone('skirt', 'hip', [0, P.hipY, 0]);

/** hair shell ellipsoid helper: sphere r at c with scale -> ellipsoid */
function hairCap(S, P, color, r, c, sc) { S.sph('head', color, r, c, sc); return ELL(c, r, sc); }

// ============================================================================ JUNO: slim and leggy; purple quilted puffer, yellow ribbed scarf, earmuffs, teal wellies, map card
export function makeJuno() {
  const B = BODY.Juno, H = B.H, skin = '#7b4d33', hair = '#171216', purple = '#8b4fd2', yellow = '#ffd23c';
  const spec = { name: 'Juno', H, prop: B.prop, face: { iris: '#2a160d', es: 0.38, er: 0.215, my: -0.42, mouthCol: '#f0a9a0' } };
  return new Figure2(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso; SKIRT(S, P);
    baseBody2(S, P, { skin, hair, torso: purple, sleeve: purple, cuff: '#6a3bb0', pants: '#2c3170', legs: '#2c3170', boot: '#1fa59a', toeCap: '#f4f1ea', bootH: 0.62, hand: '#ffd23c', handK: 1.12, armR: 0.042, legR: 0.046, footR: 0.064, hipW: 1.2, cheek: 0.2, earK: 1.033 });
    // ---- quilted puffer to mid-thigh: 4 raised bands with darker seams between, flare on the skirt bone, zip, collar
    const yb = [-0.62, -0.2, 0.22, 0.62].map((f) => T.cy + f * T.ry), ys = [-0.41, 0.01, 0.42].map((f) => T.cy + f * T.ry);
    for (const y of yb) torsoRing(S, P, 'spine', '#9a5ee0', y, 0.017 * H, 0.004);
    for (const y of ys) torsoRing(S, P, 'spine', '#5a2f95', y, 0.006 * H, 0.002);
    S.cone('skirt', purple, T.rx * 1.12, 0.14 * H, [0, P.hipY - 0.03 * H, 0], [0, 0, 0], 24, [1, 1, T.rz / T.rx * 1.05]);
    S.tor('skirt', '#9a5ee0', T.rx * 1.12, 0.017 * H, [0, P.hipY - 0.082 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.05, 1]);
    S.tor('skirt', '#5a2f95', T.rx * 1.0, 0.006 * H, [0, P.hipY - 0.02 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.05, 1]);
    S.box('spine', '#f0c030', [0.012 * H, T.ry * 1.55, 0.006 * H], [0, T.cy - T.ry * 0.2, T.rz * 0.99 + 0.002]);
    heartOnTorso(S, P, 'spine', RED, 0.075 * H, T.cy + 0.34 * T.ry, 0.085 * H, 0.01);
    // pocket (left) the map goes into
    { const pk = torsoPt(P, 0.085 * H, P.hipY + 0.045 * H, 0.004); S.box('spine', '#7b43c4', [0.062 * H, 0.05 * H, 0.012 * H], pk, [0.35, 0.0, 0]); }
    // ---- hood down on the back: purple shell with a cream fleece lining ring round its opening
    S.sph('spine', purple, 0.11 * H, [0, P.neckY - 0.012 * H, -T.rz * 0.92], [1.35, 0.95, 0.62]);
    S.tor('spine', '#f4ecd8', 0.082 * H, 0.025 * H, [0, P.neckY + 0.012 * H, -T.rz * 0.55], [PI / 2 - 0.5, 0, 0], PI * 2, [1.3, 1.0, 1]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; S.sph('spine', '#fff7e6', 0.016 * H, [cos(a) * 0.1 * H, P.neckY + 0.012 * H + sin(a) * 0.04 * H, -T.rz * 0.55 + sin(a) * -0.045 * H], [1, 1, 1]); }
    // ---- ribbed yellow scarf: collar ring, rib lines, two tails with 6 fringe strands
    S.tor('head', yellow, hr * 0.46, 0.058 * hr + 0.012 * H, [0, P.neckY + 0.012 * H, 0.01 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]);
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; S.link('head', '#e6b628', 0.004 * H, [cos(a) * hr * 0.46, P.neckY + 0.012 * H + 0.012 * H, 0.01 * H + sin(a) * hr * 0.46 * 0.95], [cos(a) * hr * 0.46, P.neckY + 0.012 * H - 0.012 * H, 0.01 * H + sin(a) * hr * 0.46 * 0.95]); }
    { const a0 = torsoPt(P, 0.1 * hr, P.neckY - 0.02 * H, 0.01), a1 = torsoPt(P, 0.13 * hr, P.neckY - 0.19 * H, 0.012); S.link('spine', yellow, 0.034 * H, a0, a1); S.link('spine', '#e6b628', 0.012 * H, a0, a1, 0.004);
      for (let k = 0; k < 6; k++) S.link('spine', yellow, 0.0035 * H, [a1[0] - 0.022 * H + k * 0.0088 * H, a1[1] - 0.012 * H, a1[2] + 0.002], [a1[0] - 0.022 * H + k * 0.0088 * H + (k - 2.5) * 0.001, a1[1] - 0.052 * H, a1[2] + 0.002]); }
    // ---- mittens on a string over the shoulders
    S.tor('spine', '#d94b4b', 0.17 * H, 0.0055 * H, [0, P.shY + 0.004 * H, 0], [PI / 2, 0, 0], PI * 2, [1, 0.8, 1]);
    for (const s of [-1, 1]) S.link('spine', '#d94b4b', 0.0055 * H, [s * P.sx * 0.95, P.shY - 0.02 * H, 0.0], [s * P.sx * 1.04, P.shY - 0.12 * H, 0.012 * H]);
    // ---- hair (cap + back puff + bangs) and fitted earmuffs
    const H1 = hairCap(S, P, hair, hr * 1.06, [0, hy + 0.06 * hr, -0.11 * hr], [1.01, 0.99, 1]);
    S.sph('head', hair, hr * 0.48, [0, hy + 0.2 * hr, -0.95 * hr], [1.15, 1.0, 0.9]); S.sph('head', hair, hr * 0.3, [0, hy + 0.6 * hr, -0.82 * hr], [1.2, 1, 0.9]);
    for (let i = 0; i < 6; i++) { const a = -0.62 + i * 0.25; S.sph('head', hair, hr * 0.13, [sin(a) * hr * 0.88, hy + hr * (0.62 + 0.06 * cos(a * 3)), cos(a) * hr * 0.52]); }
    // earmuffs: cups centred 1 cm from the ear spheres (ears sit on the hair surface under the cups), inner faces 1.5 mm off the hair, band = arc through both cup axes tilted back 14 degrees
    const sk0 = sk3({})[0], earY = hy - 0.04 * hr, earZ = -0.05 * hr; const fit = { earmuff: { centre: [], innerGap: [] } };
    const hairX = H1.r[0] * sqrt(max(0, 1 - ((earY - H1.c[1]) / H1.r[1]) ** 2 - ((earZ - H1.c[2]) / H1.r[2]) ** 2)); const earX = hr * sk0 * 1.033; const thick = 0.085 * hr, inner = hairX + 0.0015, cx = inner + thick / 2;
    for (const s of [-1, 1]) {
      S.cyl('head', yellow, hr * 0.38, hr * 0.38, thick, [s * cx, earY, earZ], [0, 0, PI / 2], 22); S.sph('head', '#fff2b0', hr * 0.34, [s * (cx + thick * 0.44), earY, earZ], [0.4, 1, 1]);
      fit.earmuff.centre.push(abs(cx - earX)); fit.earmuff.innerGap.push(inner - hairX);
    }
    { const tilt = 14 * PI / 180, n = 28, pts = []; const O = [0, earY, earZ];
      for (let i = 0; i <= n; i++) { const th = i / n * PI; const d = [cos(th), sin(th) * cos(tilt), -sin(th) * sin(tilt)]; const t = rayEll(H1, O, d); const base = [O[0] + d[0] * t, O[1] + d[1] * t, O[2] + d[2] * t]; const nn = [(base[0] - H1.c[0]) / H1.r[0] ** 2, (base[1] - H1.c[1]) / H1.r[1] ** 2, (base[2] - H1.c[2]) / H1.r[2] ** 2]; const l = hypot(...nn); pts.push([base[0] + nn[0] / l * 0.0105, base[1] + nn[1] / l * 0.0105, base[2] + nn[2] / l * 0.0105]); }
      chain(S, 'head', yellow, 0.0085, pts); }
    S.fit = fit;
    // ---- the map card: two panels on hinge bones, 12 filled hearts that pop per day (bones mh1..mh12), carried by the pose code
    mapCard(S, P);
  });
}
/** map card: bone 'map' (centre), 'mapL' and 'mapR' hinge panels; pale hearts printed + red 'filled' hearts on their own scale bones (mh1..mh12) */
function mapCard(S, P) {
  const W = 0.07, Hh = 0.105, th = 0.006; const base = [0, P.hipY + 0.2, 0.5]; // bind position parked away from the body; the pose code places it
  const m = S.bone('map', 'spine', base); const bL = S.bone('mapL', 'map', [base[0] - W, base[1], base[2]]), bR = S.bone('mapR', 'map', [base[0] + W, base[1], base[2]]);
  const panel = (bone, sx, hearts) => {
    const cx = base[0] + sx * W; S.box(bone, '#f3e7c6', [2 * W, Hh * 2, th], [cx, base[1], base[2]]); S.box(bone, '#c8a35a', [2 * W * 0.96, 0.006, th * 1.4], [cx, base[1] + Hh * 0.94, base[2]]); S.box(bone, '#c8a35a', [2 * W * 0.96, 0.006, th * 1.4], [cx, base[1] - Hh * 0.94, base[2]]);
    for (const [k, q] of hearts) { const p = [cx + q[0], base[1] + q[1], base[2] + th * 0.9]; S.heart(bone, '#f3c9c4', 0.026, p, [0, 0, 0]); S.bone('mh' + k, bone, p); S.heart('mh' + k, RED, 0.03, [p[0], p[1], p[2] + 0.004], [0, 0, 0]); }
  };
  const path = (k) => { const col = (k - 1) % 6, row = k > 6 ? 1 : 0; const u = col / 5; return [(u - 0.5) * 2 * W * 0.8, 0.055 * (row === 0 ? 1 : -1) * 0 + (k % 2 ? 0.045 : -0.045) + (k > 6 ? 0.0 : 0)]; };
  const L = [], R = [];
  for (let k = 1; k <= 12; k++) { const gx = (k - 1) % 3, gy = floor3((k - 1) / 3) % 2, panelR = k > 6; const kk = (k - 1) % 6; const q = [(kk % 3 - 1) * 0.04, (kk < 3 ? 0.05 : -0.04)]; (panelR ? R : L).push([k, q]); }
  panel('mapL', -1, L); panel('mapR', 1, R);
  // dotted trail across the card
  for (let k = 0; k < 14; k++) { const u = k / 13; S.sph(k < 7 ? 'mapL' : 'mapR', '#b5473c', 0.005, [base[0] + (u - 0.5) * 2 * W * 0.9, base[1] + 0.012 * sin(u * 9), base[2] + th * 0.7]); }
  S.sph('map', '#ffffff', 0.0001, base);
}
const floor3 = Math.floor;

// ============================================================================ POPPY: round tummy, big head; red duffel coat with toggles, white knit headband with red pompom flower, bunches
export function makePoppy() {
  const B = BODY.Poppy, H = B.H, skin = '#f4c6a4', hair = '#a8482a', red = '#d8303c';
  const spec = { name: 'Poppy', H, prop: B.prop, face: { skull: B.skull, iris: '#5a3a22', es: 0.38, er: 0.225, my: -0.41, mw: 0.19 } };
  return new Figure2(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso;
    SKIRT(S, P);
    baseBody2(S, P, { skull: B.skull, skin, hair, torso: red, sleeve: red, cuff: '#f4efe6', pants: red, legs: '#f7f6fb', boot: '#c4202d', bootH: 0.45, hand: '#f4efe6', handK: 1.08, armR: 0.04, legR: 0.044, footR: 0.062, cheek: 0.26, hipW: 1.15, earK: 0.93 });
    // ---- duffel coat: flare, hem band, placket, 4 toggles with rope loops, flap pockets, folded hood with white fur on its widest loop only
    S.cone('skirt', red, T.rx * 1.18, 0.14 * H, [0, P.hipY - 0.0 * H, 0], [0, 0, 0], 24, [1, 1, T.rz / T.rx * 1.08]);
    S.tor('skirt', '#b8222e', T.rx * 1.18, 0.014 * H, [0, P.hipY - 0.07 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.08, 1]);
    S.box('spine', '#a81d29', [0.026 * H, T.ry * 1.7, 0.006 * H], [0, T.cy - T.ry * 0.1, T.rz * 0.995 + 0.002]);
    for (const [i, f] of [0.52, 0.12, -0.28, -0.66].entries()) { const y = T.cy + f * T.ry; const q = torsoPt(P, 0, y, 0.008); S.cyl('spine', '#dcc196', 0.0105 * H, 0.0105 * H, 0.056 * H, [q[0], q[1], q[2]], [0, 0, PI / 2], 8); S.sph('spine', '#c9a56e', 0.0135 * H, [q[0] + 0.03 * H, q[1], q[2]]); S.sph('spine', '#c9a56e', 0.0135 * H, [q[0] - 0.03 * H, q[1], q[2]]);
      const lq = torsoPt(P, -0.045 * H, y, 0.004); S.tor('spine', '#6b4a2a', 0.016 * H, 0.0035 * H, lq, [0.3, 0.9, 0]); }
    for (const s of [-1, 1]) { const pk = torsoPt(P, s * 0.1 * H, P.hipY + 0.05 * H, 0.004); S.box('spine', '#c52833', [0.07 * H, 0.04 * H, 0.012 * H], pk, [0.3, 0, 0]); }
    S.sph('spine', '#c52833', 0.12 * H, [0, P.neckY - 0.01 * H, -T.rz * 0.8], [1.5, 0.9, 0.8]); S.tor('spine', '#fbf6ee', 0.15 * H, 0.03 * H, [0, P.neckY + 0.0 * H, -T.rz * 0.8 - 0.02 * H], [0.2, 0, 0], PI * 2, [1.2, 0.95, 1]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; S.sph('spine', '#ffffff', 0.016 * H, [cos(a) * 0.18 * H, P.neckY + sin(a) * 0.14 * H, -T.rz * 0.8 - 0.02 * H - 0.012 * H]); }
    heartBadge(S, P, 'spine', -0.075 * H, T.cy + 0.34 * T.ry, 0.052 * H);
    // ---- hair: cap, fringe curls, two high bunches; headband sits below the bunches, above the brows
    const H1 = hairCap(S, P, hair, hr * 1.07, [0, hy + 0.07 * hr, -0.1 * hr], [1.05, 0.99, 1]);
    for (let i = 0; i < 7; i++) { const a = -0.78 + i * 0.26; S.sph('head', hair, hr * 0.15, [sin(a) * hr * 0.9, hy + hr * (0.68 + 0.05 * cos(a * 4)), cos(a) * hr * 0.5]); }
    for (const s of [-1, 1]) {
      const c = [s * hr * 0.82, hy + hr * 0.9, -0.1 * hr]; S.sph('head', hair, hr * 0.3, c);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; S.sph('head', hair, hr * 0.17, [c[0] + cos(a) * hr * 0.27, c[1] + sin(a) * hr * 0.27 + hr * 0.04, c[2] + (i % 2 ? 0.1 : -0.08) * hr]); }
      S.sph('head', hair, hr * 0.16, [c[0] + s * hr * 0.1, c[1] - hr * 0.34, c[2]]); S.sph('head', hair, hr * 0.13, [c[0] + s * hr * 0.14, c[1] - hr * 0.5, c[2]]);
      S.tor('head', RED, hr * 0.17, 0.045 * hr, [c[0] - s * hr * 0.1, c[1] - hr * 0.22, c[2] + hr * 0.02], [0.2, s * 1.0, 0]);
    }
    // headband: a tube 0.065 hr thick on the hair ellipsoid + 2 mm; front at 0.5 hr (brow top is at 0.38 hr), tilted down toward the back; passes over the ears' top
    const tube = 0.065 * hr, gap = 0.002; const yBand = (phi) => hy + hr * (0.5 - 0.17 * (1 - cos(phi)) / 2 - 0.12 * sin(abs(phi)) * 0.0);
    const pts = bandPoints(H1, yBand, tube + gap, -PI * 0.96, PI * 0.96, 44); chain(S, 'head', '#f7f4ee', tube, pts);
    const pts2 = bandPoints(H1, (phi) => yBand(phi) + 0.032 * hr, tube * 0.45 + gap, -PI * 0.96, PI * 0.96, 44); chain(S, 'head', '#e8e2d6', tube * 0.2, pts2);
    // red pompom flower at the left temple (phi = +75 degrees)
    { const q = ellPoint(H1, 75 * PI / 180, yBand(75 * PI / 180)); const o = tube * 2 + gap + 0.002; const cc = [q.p[0] + q.n[0] * o, q.p[1] + q.n[1] * o, q.p[2] + q.n[2] * o]; const up = [0, 1, 0], side = [q.n[2], 0, -q.n[0]]; const sl = hypot(...side) || 1;
      for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const px = side[0] / sl * cos(a) * hr * 0.13, py = sin(a) * hr * 0.13, pz = side[2] / sl * cos(a) * hr * 0.13; S.sph('head', '#d8303c', hr * 0.085, [cc[0] + px + q.n[0] * 0.004, cc[1] + py, cc[2] + pz + q.n[2] * 0.004]); }
      S.sph('head', '#ffd23c', hr * 0.06, [cc[0] + q.n[0] * 0.013, cc[1], cc[2] + q.n[2] * 0.013]); }
    // fit report: band inner edge vs hair along the same rays (radial)
    { const hc = [0, hy, 0]; const gaps = []; for (let k = 0; k < 24; k++) { const phi = -PI * 0.96 + (k + 0.5) / 24 * PI * 1.92; const q = ellPoint(H1, phi, yBand(phi)); const p = [q.p[0] + q.n[0] * (tube + gap), q.p[1] + q.n[1] * (tube + gap), q.p[2] + q.n[2] * (tube + gap)]; const d0 = [p[0] - hc[0], p[1] - hc[1], p[2] - hc[2]]; const l = hypot(...d0); const d = d0.map((v) => v / l); let th = 0; for (const e of [H1, ELL([0, hy, 0], hr, B.skull)]) th = max(th, rayEll(e, hc, d)); gaps.push(l - tube - th); }
      S.fit = { headband: { min: min(...gaps), max: max(...gaps), n: 24 } }; }
  });
}

// ============================================================================ BO: pear shape, short legs; blue snowsuit with padded knees, green bobble hat, drum on a strap, short sticks
export function makeBo() {
  const B = BODY.Bo, H = B.H, skin = '#e6b08a', hair = '#6b4328', blue = '#2f6fe0', green = '#2fae5e';
  const spec = { name: 'Bo', H, sticks: true, prop: B.prop, face: { skull: B.skull, iris: '#4a2e18', es: 0.4, er: 0.235, ey: 0.01, my: -0.43, mw: 0.2 } };
  return new Figure2(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso; SKIRT(S, P);
    baseBody2(S, P, { skull: B.skull, skin, hair, torso: blue, sleeve: blue, cuff: '#2557b8', pants: blue, legs: blue, boot: '#203a86', hand: '#ffd23c', handK: 1.2, armR: 0.052, legR: 0.062, footR: 0.07, cheek: 0.27, nose: 0.12, hipW: 1.3, brows: true, browW: 0.8, earK: 0.9 });
    // ---- one-piece snowsuit: quilt rings, zip + pull, padded knees, hood folded behind, mitten string
    S.cone('skirt', blue, T.rx * 1.12, 0.1 * H, [0, P.hipY - 0.01 * H, 0], [0, 0, 0], 22, [1, 1, T.rz / T.rx * 1.05]);
    for (const f of [-0.35, 0.05, 0.45]) torsoRing(S, P, 'spine', '#2a5fc8', T.cy + f * T.ry, 0.016 * H, 0.004);
    S.box('spine', '#e9f0ff', [0.014 * H, T.ry * 1.5, 0.006 * H], [0, T.cy - T.ry * 0.1, T.rz * 0.99 + 0.002]); S.box('spine', '#cfd8ea', [0.03 * H, 0.03 * H, 0.008 * H], [0, T.cy + T.ry * 0.78, T.rz * 0.93 + 0.004]);
    heartOnTorso(S, P, 'spine', RED, 0.09 * H, T.cy + 0.3 * T.ry, 0.1 * H, 0.01);
    for (const [n, s] of [['L', 1], ['R', -1]]) { const hx = s * P.hx, kn = P.hipY - P.L1; S.sph('kn' + n, '#2a5fc8', 0.062 * H, [hx, kn, 0.052 * H], [1.05, 1.0, 0.62]); S.tor('kn' + n, '#1f4aa3', 0.052 * H, 0.005 * H, [hx, kn, 0.0795 * H], [0, 0, 0], PI * 2, [1, 1, 1]); S.link('kn' + n, '#2a5fc8', 0.0088 * H, [hx, kn - 0.05 * H, 0.04 * H], [hx, kn + 0.05 * H, 0.04 * H]); }
    S.sph('spine', '#2a5fc8', 0.1 * H, [0, P.neckY - 0.012 * H, -T.rz * 0.9], [1.3, 0.9, 0.6]);
    S.tor('spine', '#d94b4b', 0.17 * H, 0.007 * H, [0, P.shY + 0.004 * H, 0], [PI / 2, 0, 0], PI * 2, [1, 0.8, 1]); for (const s of [-1, 1]) S.link('spine', '#d94b4b', 0.007 * H, [s * P.sx * 0.95, P.shY - 0.02 * H, 0.0], [s * P.sx * 1.02, P.shY - 0.1 * H, 0.01 * H]);
    // ---- hair cap and the fitted green bobble hat (dome generated from the hair ellipsoid + 8 mm; cuff follows its rim; rim pulled down over the upper ears)
    const H1 = hairCap(S, P, hair, hr * 1.03, [0, hy + 0.04 * hr, -0.12 * hr], [1.07, 0.95, 1]);
    for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; S.sph('head', hair, hr * 0.13, [sin(a) * hr * 0.76, hy + hr * 0.4, cos(a) * hr * 0.66]); }
    const gap = 0.002, shell = 0.006; const inner = grow(H1, gap), outer = grow(H1, gap + shell); const rim = rimFn(hy, hr, 0.46, 0.12, -0.02, 0.75);
    S.put(domeGeo(outer, rim), 'head', green); const cuff = bandPoints(outer, rim, 0.0, -PI, PI, 48).map((q) => [q[0] + q[3][0] * 0.07 * hr * 0.55, q[1] + q[3][1] * 0.07 * hr * 0.55, q[2] + q[3][2] * 0.07 * hr * 0.55, q[3]]);
    chain(S, 'head', '#1d8a47', 0.075 * hr, cuff); chain(S, 'head', '#f4efe6', 0.03 * hr, bandPoints(outer, (phi) => rim(phi) + 0.06 * hr, 0.07 * hr * 0.55, -PI, PI, 48));
    { const top = [0, outer.c[1] + outer.r[1], outer.c[2]]; S.sph('head', '#f4efe6', hr * 0.3, [top[0], top[1] + 0.2 * hr, top[2]]); S.sph('head', green, hr * 0.12, [0, top[1] + 0.2 * hr, top[2] + 0.2 * hr]); }
    S.fit = { hat: fitReport([0, hy, 0], [H1, ELL([0, hy, 0], hr, B.skull)], inner) };
    // ---- drum on a strap at the left hip (radius 0.09, tilted 12 degrees), strap from the right shoulder, sticks 0.14 m
    const dr = 0.09, dh = 0.058; const dcz = T.rz + 0.075, dcy = P.hipY + 0.02 * H + 0.03, dcx = 0.115 * H + 0.015; const tilt = 12 * PI / 180; const ct = cos(tilt), st = sin(tilt);
    const dl = (x, y, z) => [dcx + x, dcy + y * ct - z * st, dcz + y * st + z * ct]; // drum-local -> model (axis y tilted forward by 'tilt')
    S.cyl('spine', '#d94b4b', dr, dr, dh, [dcx, dcy, dcz], [tilt, 0, 0], 28); { const q = dl(0, dh / 2 + 0.002, 0); S.cyl('spine', '#f9f4e6', dr * 0.985, dr * 0.985, 0.005, q, [tilt, 0, 0], 28); }
    for (const sg of [-1, 1]) { const q = dl(0, sg * dh * 0.5, 0); S.cyl('spine', '#ffd34d', dr * 1.02, dr * 1.02, 0.007, q, [tilt, 0, 0], 28); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, a2 = (k + 1) / 12 * PI * 2; const lp = (aa, yy) => dl(cos(aa) * dr * 1.0, yy, sin(aa) * dr * 1.0); S.link('spine', '#fff4d6', 0.0022, lp(a, dh * 0.42), lp(a2, -dh * 0.42)); S.link('spine', '#fff4d6', 0.0022, lp(a2, -dh * 0.42), lp(a2, dh * 0.42)); }
    { const pts = 14; const ft = [], bk = []; for (let i = 0; i <= pts; i++) { const u = i / pts; const x = lerp(-P.sx * 0.85, dcx - dr * 0.7, u), y = lerp(P.shY - 0.01 * H, dcy + 0.02, u); const q = torsoPt(P, x * 0.92, y, 0.012); ft.push(q); bk.push([q[0], q[1], -q[2]]); }
      chain(S, 'spine', '#f4efe6', 0.0085, ft); chain(S, 'spine', '#e5ded0', 0.0075, bk); S.link('spine', '#f4efe6', 0.0085, ft[pts], dl(-dr * 0.9, 0, 0)); }
    for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1; const g = [s * P.sx, P.shY - P.U - P.W, 0]; S.cyl('stk' + n, '#ecd49a', 0.0055, 0.0065, 0.13, [g[0], g[1] - 0.045, g[2]]); S.sph('stk' + n, '#c8a05a', 0.0105, [g[0], g[1] - 0.11, g[2]]); S.sph('stk' + n, '#ecd49a', 0.0068, [g[0], g[1] + 0.02, g[2]]); }
    S.stickLen = 0.13; S.drumInfo = { c: [dcx, dcy, dcz], r: dr, h: dh, tilt };
  });
}

// ============================================================================ NANA: sloped shoulders, wide hips, base stoop; cable-knit cardigan, pearl brooch, navy skirt with red hem, red bobble hat, round glasses, baton, needles, basket
export function makeNana() {
  const B = BODY.Nana, H = B.H, skin = '#f5c3a2', silver = '#d9dde8', red = '#d8303c', cream = '#f6e8d6';
  const spec = { name: 'Nana', H, sticks: true, prop: B.prop, face: { skull: B.skull, iris: '#3f6a8a', es: 0.38, er: 0.2, my: -0.42, mw: 0.2 } };
  return new Figure2(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso; SKIRT(S, P);
    baseBody2(S, P, { skull: B.skull, skin, hair: silver, brow: '#aeb4c2', torso: cream, sleeve: cream, cuff: red, pants: '#274b8f', legs: '#274b8f', boot: '#5a3a2a', hand: red, handK: 1.18, armR: 0.04, legR: 0.045, footR: 0.056, cheek: 0.27, nose: 0.15, noseCol: '#f0b59a', hipW: 1.45, earK: 0.9 });
    // ---- navy mid-calf skirt with a red hem stripe (skirt bone: it flattens over the thighs when she sits)
    S.cone('skirt', '#274b8f', T.rx * 1.08, 0.32 * H, [0, P.hipY - 0.06 * H, 0], [0, 0, 0], 30, [1, 1, T.rz / T.rx * 1.2]);
    S.tor('skirt', red, T.rx * 1.08 * 1.0, 0.014 * H, [0, P.hipY - 0.215 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.2, 1]); S.tor('skirt', '#f6e8d6', T.rx * 1.075, 0.005 * H, [0, P.hipY - 0.195 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.2, 1]);
    // ---- cable-knit cardigan: placket, buttons, 3 twisted cables each side (chains of beads along sine paths), hearts, red hem ring, pearl brooch
    S.box('spine', '#cbb79c', [0.01 * H, T.ry * 1.6, 0.006 * H], [0, T.cy - T.ry * 0.1, T.rz * 0.995 + 0.002]);
    for (const y of [0.55, 0.15, -0.25, -0.62]) S.sph('spine', '#c63a40', 0.013 * H, [0, T.cy + y * T.ry, sqrt(Math.max(0.0, 1 - y * y)) * T.rz + 0.004]);
    for (const sx of [-1, 1]) for (const [ci, cx] of [0.28, 0.5, 0.72].entries()) { const rows = 13; for (let k = 0; k <= rows; k++) { const u = k / rows; const y = T.cy + (-0.72 + 1.3 * u) * T.ry; const tw = sin(u * PI * 5 + ci) * 0.012 * H; const q = torsoPt(P, sx * cx * T.rx + tw, y, 0.0035); S.sph('spine', ci === 1 ? '#fff5e4' : '#efe0c8', 0.0072 * H, q); } }
    heartOnTorso(S, P, 'spine', RED, 0.11 * H, T.cy - 0.38 * T.ry, 0.05 * H, 0.008); heartOnTorso(S, P, 'spine', '#e86a72', -0.115 * H, T.cy - 0.42 * T.ry, 0.045 * H, 0.008);
    torsoRing(S, P, 'spine', red, T.cy - 0.78 * T.ry, 0.011 * H);
    { const b = torsoPt(P, 0.115 * H, T.cy + 0.5 * T.ry, 0.01); S.tor('spine', '#d9b45a', 0.02 * H, 0.0035 * H, b, [0.15, 0.0, 0], PI * 2); S.sph('spine', '#fbf8f0', 0.0165 * H, [b[0], b[1], b[2] + 0.004]); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; S.sph('spine', '#f1ebe0', 0.0055 * H, [b[0] + cos(a) * 0.027 * H, b[1] + sin(a) * 0.027 * H, b[2]]); } }
    // ---- silver hair: cap, nape bun below the hat, side wisps
    const H1 = hairCap(S, P, silver, hr * 1.04, [0, hy + 0.05 * hr, -0.1 * hr], [1.05, 0.97, 1]);
    S.sph('head', silver, hr * 0.36, [0, hy - 0.12 * hr, -0.95 * hr]); S.tor('head', '#b9bfcf', hr * 0.26, 0.045 * hr, [0, hy - 0.12 * hr, -0.95 * hr - 0.16 * hr], [0.2, 0.0, 0]);
    for (const s of [-1, 1]) S.sph('head', silver, hr * 0.15, [s * hr * 0.97, hy - 0.3 * hr, -0.02 * hr]);
    // ---- red bobble hat, dome from the hair ellipsoid + 8 mm, rim: 0.46 hr over the brow, down to the middle of the ears, nape lower; white knit cuff following the rim; heart applique
    const gap = 0.002, shell = 0.006; const inner = grow(H1, gap), outer = grow(H1, gap + shell); const rim = rimFn(hy, hr, 0.46, -0.04, -0.14, 0.62);
    S.put(domeGeo(outer, rim), 'head', red); const cuffPts = bandPoints(outer, rim, 0.0, -PI, PI, 52).map((q) => [q[0] + q[3][0] * 0.066 * hr, q[1] + q[3][1] * 0.066 * hr, q[2] + q[3][2] * 0.066 * hr, q[3]]);
    chain(S, 'head', '#f7f1e6', 0.12 * hr, cuffPts); chain(S, 'head', '#e8dfcc', 0.035 * hr, bandPoints(outer, (phi) => rim(phi) + 0.07 * hr, 0.1 * hr, -PI, PI, 52));
    { const q = ellPoint(outer, 0, hy + 0.9 * hr); const n = q.n; S.heart('head', '#fffaf0', hr * 0.56, [q.p[0] + n[0] * 0.004, q.p[1] + n[1] * 0.004, q.p[2] + n[2] * 0.004], [-asin(clamp(n[1], -1, 1)), atan2(n[0], n[2]), 0]); }
    { const top = outer.c[1] + outer.r[1]; S.sph('head', '#f7f1e6', hr * 0.3, [0, top + 0.18 * hr, outer.c[2]]); S.sph('head', red, hr * 0.12, [0, top + 0.2 * hr, outer.c[2] + hr * 0.2]); }
    // ---- round glasses: lens rings in front of the eyes, bridge resting on the nose (1 mm), arms along the skull to the ears
    const es = 0.38 * hr, er = 0.2 * hr; const skE = [hr * B.skull[0], hr * B.skull[1], hr * B.skull[2]]; const surf = (x, y) => skE[2] * sqrt(max(0.04, 1 - (x / skE[0]) ** 2 - (y / skE[1]) ** 2));
    const lensZ = surf(es, 0.03 * hr) + er * 0.42; const gc = '#8e97a8', gr = 0.014 * hr;
    for (const s of [-1, 1]) { S.tor('head', gc, er * 1.34, gr, [s * es, hy + 0.03 * hr, lensZ], [0, 0, 0]); }
    const noseC = [0, hy - 0.13 * hr, surf(0, -0.13 * hr) + 0.01 * hr], noseR = [0.15 * hr, 0.15 * hr * 0.9, 0.15 * hr * 0.8]; const nE = { c: noseC, r: noseR }; const bd = (() => { const d = [0, 0.55, 0.835]; const l = hypot(...d); const dn = d.map((v) => v / l); const t = rayEll(nE, noseC, dn); const pt = [noseC[0] + dn[0] * t, noseC[1] + dn[1] * t, noseC[2] + dn[2] * t]; const nn = [pt[0] / noseR[0] ** 2 * 0, (pt[1] - noseC[1]) / noseR[1] ** 2, (pt[2] - noseC[2]) / noseR[2] ** 2]; const nl = hypot(...nn); return { pt, n: nn.map((v) => v / nl) }; })();
    const bridgeR = 0.012 * hr, bGap = 0.001; const bc = [bd.pt[0] + bd.n[0] * (bridgeR + bGap), bd.pt[1] + bd.n[1] * (bridgeR + bGap), bd.pt[2] + bd.n[2] * (bridgeR + bGap)];
    S.link('head', gc, bridgeR, [-es + er * 1.34, hy + 0.05 * hr, lensZ], [bc[0], bc[1], bc[2]]); S.link('head', gc, bridgeR, [bc[0], bc[1], bc[2]], [es - er * 1.34, hy + 0.05 * hr, lensZ]);
    for (const s of [-1, 1]) { const pts = [[s * (es + er * 1.34), hy + 0.05 * hr, lensZ - er * 0.05]]; for (let k = 1; k <= 5; k++) { const u = k / 5; const x = lerp(s * (es + er * 1.34), s * hr * B.skull[0] * 0.995, sm(u) * 1.0), z = lerp(lensZ, -0.04 * hr, u); const y = hy + 0.05 * hr; const lim = skE[0] * sqrt(max(0.0, 1 - ((y - hy) / skE[1]) ** 2 - (z / skE[2]) ** 2)); pts.push([s * max(abs(x), lim + 0.004), y, z]); } chain(S, 'head', gc, gr * 0.9, pts); }
    S.fit = { glasses: { bridgeGapMm: bGap * 1000 }, hat: fitReport([0, hy, 0], [H1, ELL([0, hy, 0], hr, B.skull)], inner) };
    // ---- props: baton on stkR (shaft 0.45 m, heart pompom at the far end), knitting needles on custom bones, basket on a custom bone, small heart for pinning
    { const g = [-P.sx, P.shY - P.U - P.W, 0]; S.cyl('stkR', '#e9eaf0', 0.0085, 0.0085, 0.45, [g[0], g[1] - 0.11, g[2]]); S.sph('stkR', RED, 0.016, [g[0], g[1] + 0.05, g[2]]); S.heart('stkR', RED, 0.062, [g[0], g[1] - 0.355, g[2]], [PI, 0, 0]); S.sph('stkR', '#fffaf0', 0.012, [g[0], g[1] - 0.332, g[2]]); }
    for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1; const g = [s * P.sx, P.shY - P.U - P.W, 0]; S.bone('ndl' + n, 'el' + n, g); S.cyl('ndl' + n, '#d8c9a0', 0.0032, 0.0022, 0.24, [g[0], g[1] - 0.1, g[2]]); S.sph('ndl' + n, '#c8453f', 0.0072, [g[0], g[1] + 0.022, g[2]]); }
    { const g = [P.sx, P.shY - P.U - P.W, 0]; S.bone('bsk', 'elL', g); const by = g[1] - 0.15; // basket hangs 0.15 m below the fist
      S.cyl('bsk', '#b98a4e', 0.095, 0.075, 0.09, [g[0], by, g[2]], [0, 0, 0], 22); S.tor('bsk', '#8c6232', 0.095, 0.007, [g[0], by + 0.045, g[2]], [PI / 2, 0, 0]); S.tor('bsk', '#8c6232', 0.075, 0.007, [g[0], by - 0.045, g[2]], [PI / 2, 0, 0]);
      for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; S.link('bsk', '#9a7040', 0.004, [g[0] + cos(a) * 0.092, by + 0.045, g[2] + sin(a) * 0.092], [g[0] + cos(a) * 0.074, by - 0.045, g[2] + sin(a) * 0.074]); }
      S.tor('bsk', '#8c6232', 0.095, 0.0075, [g[0], by + 0.045, g[2]], [0, 0, 0], PI); S.heart('bsk', RED, 0.07, [g[0] + 0.01, by + 0.075, g[2] + 0.03], [0.2, 0.3, 0.1]); S.heart('bsk', '#e86a72', 0.06, [g[0] - 0.025, by + 0.07, g[2] - 0.03], [0.1, -0.5, 0.2]); }
    { const g = [-P.sx, P.shY - P.U - P.W, 0]; S.bone('hrt', 'elR', g); S.heart('hrt', RED, 0.075, [g[0], g[1] - 0.02, g[2] + 0.03], [0, 0, 0]); S.heart('hrt', '#fff1d8', 0.09, [g[0], g[1] - 0.02, g[2] + 0.024], [0, 0, 0]); }
  });
}
