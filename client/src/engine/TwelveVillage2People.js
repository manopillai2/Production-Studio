// Episode 51 v2 VILLAGE: the villagers' bodies (PLAN-V2-A section C "Villagers", PLAN-V2-B 2.6). Each has its own height, build (rig proportions), skin, hair, headwear generated FROM the head
// ellipsoids (fit gaps measured by fitOf), clothes with detail, and a face. Built on Figure2 (v1 skinned rig + palm guard). Pure builders: no animation here.
import * as THREE from 'three';
import { Person, headEll, skinDome, bandLinks, ellPt, fitOf, sk3, zSkull, shade, PI, sin, cos, sqrt, hypot, lerp, TAU } from './TwelveVillage2Kit.js';

const RED = '#e0353a';
const blushOf = (skin) => (['#6f4631', '#9a6747'].includes(skin) ? '#c4574f' : skin === '#c68863' ? '#e0736a' : '#ff8f9c');

/** the common person (copy of the cast v2 baseBody2 with the same thumb convention so the palm normal is (-side)); c = colours and shape options */
function baseBody(S, P, c) {
  const hr = P.hr, hy = P.headC, T = P.torso; const sk = sk3(c); const skin = c.skin;
  S.sph('head', skin, hr, [0, hy, 0], sk);
  S.sph('head', skin, hr * 0.34 * (c.neckK || 1), [0, P.neckY + 0.005 * P.H, 0], [1, 1, 1]);
  for (const s of [-1, 1]) {
    S.sph('head', skin, hr * 0.2, [s * hr * sk[0] * 0.97, hy - 0.04 * hr, -0.05 * hr], [0.5, 1, 0.85]);
    S.sph('head', c.blush || blushOf(skin), hr * (c.cheek || 0.2), [s * hr * 0.6, hy - 0.3 * hr, zSkull(P, c, hr * 0.6, -0.3 * hr) - 0.012 * hr], [1, 0.72, 0.32], [0, -s * 0.6, 0]);
  }
  S.sph('head', c.noseCol || skin, hr * (c.nose || 0.13), [0, hy - 0.13 * hr, zSkull(P, c, 0, -0.13 * hr) + 0.01 * hr], [1, 0.9, 0.8]);
  const bc = c.brow || shade(c.hair || '#3a2a20', 0.7); const es = (c.es ?? 0.37) * hr, er = (c.er ?? 0.215) * hr, ey = (c.ey ?? 0.03) * hr;
  if (c.brows !== false) for (const s of [-1, 1]) { const x1 = s * (es + er * 0.75), x2 = s * (es - er * 0.75), yb = hy + ey + er * 1.55; S.link('head', bc, 0.026 * hr * (c.browW || 1), [x1, yb - 0.02 * hr * (s * (c.browSk || 0)) - 0.02 * hr, zSkull(P, c, x1, yb - hy) + 0.004 * hr], [x2, yb + 0.012 * hr + 0.02 * hr * (c.browUp || 0), zSkull(P, c, x2, yb - hy) + 0.004 * hr]); }
  S.sph('spine', c.torso, 1, [0, T.cy, 0], [T.rx, T.ry, T.rz]);
  S.sph('hip', c.pants, 1, [0, P.hipY + 0.012 * P.H, 0], [P.hx * 1.55, 0.062 * P.H + 0.03 * P.H * (c.hipW || 1), T.rz * 0.92 * (c.hipW || 1)]);
  const armR = (c.armR ?? 0.036) * P.H, legR = (c.legR ?? 0.047) * P.H;
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const sh = [s * P.sx, P.shY, 0], el = [s * P.sx, P.shY - P.U, 0], ha = [s * P.sx, P.shY - P.U - P.W, 0];
    S.sph('sh' + n, c.sleeve, armR * 1.12, sh); S.link('sh' + n, c.sleeve, armR, sh, el); S.sph('el' + n, c.sleeve, armR * 1.03, el);
    S.link('el' + n, c.sleeve, armR * 0.96, el, [ha[0], ha[1] + P.handR * 0.4, 0]);
    S.tor('el' + n, c.cuff || c.sleeve, armR * 1.0, armR * 0.2, [ha[0], ha[1] + P.handR * 0.62, 0], [PI / 2, 0, 0]);
    S.sph('el' + n, c.cuff || c.sleeve, armR * 1.12, [ha[0], ha[1] + P.handR * 0.55, 0], [1, 0.7, 1]);
    S.sph('el' + n, c.hand || skin, P.handR * (c.handK || 1), ha, [1, 1.0, 1.0]);
    S.sph('el' + n, c.hand || skin, P.handR * 0.46, [ha[0] - s * P.handR * 0.66, ha[1] + P.handR * 0.15, P.handR * 0.62], [1, 1.1, 1]); // thumb: medial-forward
    const hx = s * P.hx, hi = [hx, P.hipY, 0], kn = [hx, P.hipY - P.L1, 0], an = [hx, P.ankle, 0];
    S.sph('th' + n, c.pants, legR * 1.1, hi); S.link('th' + n, c.legs || c.pants, legR, hi, kn); S.sph('kn' + n, c.legs || c.pants, legR * 1.02, kn); S.link('kn' + n, c.legs || c.pants, legR * 0.92, kn, an);
    const fr = (c.footR ?? 0.062) * P.H;
    S.sph('ft' + n, c.boot, fr, [hx, P.ankle + fr * 0.15, fr * 0.55], [1, 0.78, 1.55]); S.sph('ft' + n, c.sole || shade(c.boot, 0.55), fr * 0.98, [hx, P.ankle * 0.5, fr * 0.5], [1.02, 0.28, 1.58]);
    if (c.bootH) S.link('kn' + n, c.boot, legR * 1.12, [hx, P.ankle + 0.005, 0], [hx, P.ankle + (P.L2) * c.bootH, 0]);
    if (c.toeCap) S.sph('ft' + n, c.toeCap, fr * 0.78, [hx, P.ankle + fr * 0.1, fr * 1.05], [0.98, 0.7, 0.75]);
  }
}
/** a coat or skirt hem: a short flared tube from the waist down (covers the pelvis), z scaled to the torso depth */
function skirt(S, P, color, rb, hLen, off, zk) { const T = P.torso, H = P.H; const top = P.hipY - off * H + hLen * H / 2, bot = P.hipY - off * H - hLen * H / 2; const yt = Math.max(top, P.hipY + 0.035 * H); const h = yt - bot; S.cyl('hip', color, T.rx * 0.97, T.rx * rb, h, [0, (yt + bot) / 2, 0], [0, 0, 0], 26, [1, 1, zk]); return bot; }
function ringTor(S, P, bone, color, y, tube, push = 0.006) { const T = P.torso; const f = (y - T.cy) / T.ry; const s = sqrt(Math.max(0.01, 1 - f * f)); S.tor(bone, color, 1, tube, [0, y, 0], [PI / 2, 0, 0], PI * 2, [T.rx * s + push, T.rz * s + push, 1]); }
const onTorso = (P, x, y, push = 0) => { const T = P.torso; const z = T.rz * sqrt(Math.max(0.0, 1 - (x / T.rx) ** 2 - ((y - T.cy) / T.ry) ** 2)); const nx = x / T.rx ** 2, ny = (y - T.cy) / T.ry ** 2, nz = z / T.rz ** 2, l = hypot(nx, ny, nz) || 1; return [x + nx / l * push, y + ny / l * push, z + nz / l * push]; };
function button(S, P, color, x, y, r) { S.sph('spine', color, r, onTorso(P, x, y, r * 0.3), [1, 1, 0.55]); }
function heart(S, P, x, y, size, color = RED) { const q = onTorso(P, x, y, 0.004); S.heart('spine', '#fff1d8', size * 1.3, q, [0, 0, 0]); const q2 = onTorso(P, x, y, 0.01); S.heart('spine', color, size, q2, [0, 0, 0]); }
// ------------------------------------------------------------------ face and hair pieces
function glasses(S, P, c, color = '#59606e', rK = 1.38) {
  const hr = P.hr, hy = P.headC; const es = (c.es ?? 0.37) * hr, er = (c.er ?? 0.215) * hr, ey = (c.ey ?? 0.03) * hr;
  for (const s of [-1, 1]) { const z = zSkull(P, c, s * es, ey) - er * 0.1; S.tor('head', color, er * rK, 0.016 * hr, [s * es, hy + ey, z + er * 0.35]); S.link('head', color, 0.012 * hr, [s * (es + er * rK * 0.98), hy + ey + 0.02 * hr, z + er * 0.2], [s * hr * 0.98, hy + 0.04 * hr, z - hr * 0.55]); }
  const zb = zSkull(P, c, 0, ey) + er * 0.28; S.link('head', color, 0.012 * hr, [-es + er * rK * 0.98, hy + ey + 0.02 * hr, zb - 0.04 * hr], [es - er * rK * 0.98, hy + ey + 0.02 * hr, zb - 0.04 * hr]);
}
function moustache(S, P, c, color, w = 0.28, droop = 0) { const hr = P.hr, hy = P.headC; const z = zSkull(P, c, w * 0.5 * hr, -0.2 * hr) + 0.03 * hr; for (const s of [-1, 1]) { S.sph('head', color, 0.16 * hr, [s * w * 0.42 * hr, hy - (0.2 + droop * 0.4) * hr, z - 0.01 * hr], [1.7, 0.7, 0.8], [0, 0, -s * (0.25 + droop)]); S.sph('head', color, 0.09 * hr, [s * w * 0.95 * hr, hy - (0.2 + droop) * hr, z - 0.05 * hr], [1.3, 1.0, 0.8]); } }
function beard(S, P, c, color, k = 1) { const hr = P.hr, hy = P.headC; S.sph('head', color, hr * 0.6 * k, [0, hy - 0.52 * hr, hr * 0.3 * (c.sk3z ?? 1)], [1.0, 0.72, 0.85]); S.sph('head', color, hr * 0.26 * k, [0, hy - 0.2 * hr, hr * 0.8], [1.6, 0.45, 0.5]); }
/** hair cap (the v1 numbers) */
function hairCap(S, P, c, color, k = 1) { const hd = headEll(P, c); const e = hd.hair; S.sph('head', color, 1, e.c, e.r.map((v) => v * k)); return hd; }
function braid(S, P, c, color, ribbon, side, len = 0.9, up = 0.4) { // a hanging braid: balls in a plait pattern from the ear to the chest
  const hr = P.hr, hy = P.headC; const x0 = side * hr * 0.9, y0 = hy - 0.15 * hr, z0 = -0.1 * hr; const n = 7; let prev = [x0, y0, z0];
  for (let i = 0; i < n; i++) { const k = i / (n - 1); const q = [x0 + side * hr * (0.16 + 0.06 * k) + side * 0.02 * sin(i * 2) * hr, y0 - k * len * hr * 1.7, z0 - hr * (0.05 + 0.14 * k * (1 - k) * 0) + (i % 2 ? 0.05 : -0.05) * hr]; S.sph('head', color, hr * (0.17 - 0.09 * k), q, [1, 1.05, 1]); prev = q; }
  S.tor('head', ribbon, hr * 0.12, 0.04 * hr, [x0 + side * hr * 0.18, y0 - 0.08 * hr, z0 - 0.02 * hr], [PI / 2, 0, 0]);
  S.sph('head', ribbon, hr * 0.13, [prev[0], prev[1] - hr * 0.1, prev[2]], [1.3, 0.8, 0.8]);
}
function bobbleHat(S, P, c, color, cuff, bob, o = {}) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const fr = hy + (o.front ?? 0.42) * hr, sd = hy + (o.side ?? 0.05) * hr, bk = hy + (o.back ?? 0.1) * hr;
  const rim = (phi) => { const a = Math.abs(((phi + PI) % TAU + TAU) % TAU - PI); return a < 0.8 ? fr : a < PI / 2 ? lerp(fr, sd, (a - 0.8) / (PI / 2 - 0.8)) : lerp(sd, bk, (a - PI / 2) / (PI / 2)); };
  skinDome(S, 'head', color, hd.env, 1.012, rim); bandLinks(S, 'head', cuff, 0.095 * hr, hd.env, 1.015, rim, 0.0, 0, TAU, 36);
  if (o.slouch) { S.sph('head', color, hr * 0.5, [0, hy + 1.18 * hr, -0.5 * hr], [1, 0.9, 1]); S.sph('head', color, hr * 0.36, [0, hy + 1.2 * hr, -0.95 * hr], [1, 0.9, 1]); S.sph('head', bob, hr * 0.26, [0, hy + 1.18 * hr, -1.28 * hr]); }
  else S.sph('head', bob, hr * (o.bobR ?? 0.28), [0, hy + 1.1 * hr + 0.2 * hr * (o.bobR ?? 0.28), -0.05 * hr]);
  return hd;
}
function flatCap(S, P, c, color, band, o = {}) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const fr = hy + (o.front ?? 0.36) * hr, sd = hy + (o.side ?? 0.12) * hr, bk = hy + (o.back ?? 0.14) * hr;
  const rim = (phi) => { const a = Math.abs(((phi + PI) % TAU + TAU) % TAU - PI); return a < 0.7 ? fr : a < PI / 2 ? lerp(fr, sd, (a - 0.7) / (PI / 2 - 0.7)) : lerp(sd, bk, (a - PI / 2) / (PI / 2)); };
  skinDome(S, 'head', color, hd.env, 1.015, rim); bandLinks(S, 'head', band, 0.05 * hr, hd.env, 1.037, rim, 0, 0, TAU, 36);
  const zf = hd.env.c[2] + hd.env.r[2] * 1.03 * 0.97; S.sph('head', color, hr * 0.62, [0, fr + 0.02 * hr, zf - 0.05 * hr + (o.peak ?? 0.2) * hr], [1.0, 0.1, 0.9], [0.18, 0, 0]);
  S.sph('head', shade(color, 0.8), hr * 0.07, [0, hy + 1.04 * hr * 1.0, -0.07 * hr]); return hd;
}
function headscarf(S, P, c, color, dots, o = {}) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const rim = (phi) => { const a = Math.abs(((phi + PI) % TAU + TAU) % TAU - PI); return a < 0.9 ? hy + 0.5 * hr : a < PI / 2 ? lerp(hy + 0.5 * hr, hy - 0.12 * hr, (a - 0.9) / (PI / 2 - 0.9)) : lerp(hy - 0.12 * hr, hy - 0.52 * hr, (a - PI / 2) / (PI / 2)); };
  skinDome(S, 'head', color, hd.env, 1.015, rim, 44, 14); bandLinks(S, 'head', shade(color, 0.9), 0.035 * hr, hd.env, 1.037, rim, 0, 0.4, TAU - 0.4, 36);
  for (let i = 0; i < 26; i++) { const phi = (i * 2.399) % TAU, y = hy + (0.15 + 0.85 * ((i * 0.618) % 1)) * hr * 0.9; const q = ellPt(hd.env, 1.037, phi, y); if (y < rim(phi) + 0.05 * hr) continue; S.sph('head', dots, 0.075 * hr, [q.p[0] + q.n[0] * 0.003, q.p[1] + q.n[1] * 0.003, q.p[2] + q.n[2] * 0.003], [1, 1, 0.5]); }
  const kz = -hd.env.r[2] * 1.03 + hd.env.c[2] - 0.03 * hr; S.sph('head', color, hr * 0.22, [0, hy - 0.3 * hr, kz], [1.1, 0.9, 0.8]); for (const s of [-1, 1]) S.link('head', color, 0.1 * hr, [s * 0.1 * hr, hy - 0.3 * hr, kz - 0.05 * hr], [s * 0.34 * hr, hy - 0.62 * hr, kz - 0.14 * hr]);
  return hd;
}
function bowler(S, P, c, color, band) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const rim = () => hy + 0.34 * hr; skinDome(S, 'head', color, hd.env, 1.02, rim, 40, 14);
  S.cyl('head', color, hr * 1.25, hr * 1.25, 0.035 * hr, [0, hy + 0.34 * hr, -0.03 * hr], [0, 0, 0], 32, [1, 1, 1.1]); bandLinks(S, 'head', band, 0.07 * hr, hd.env, 1.02, rim, 0, 0, TAU, 36); return hd;
}
function beret(S, P, c, color) { const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const rim = (phi) => hy + (0.34 + 0.14 * cos(phi - 0.4)) * hr; skinDome(S, 'head', color, hd.env, 1.012, rim); S.sph('head', color, hr * 1.06, [hr * 0.18, hy + 0.66 * hr, -0.1 * hr], [1.1, 0.34, 1.05], [0, 0, -0.18]); S.sph('head', shade(color, 0.8), hr * 0.07, [hr * 0.18, hy + 0.97 * hr, -0.1 * hr]); return hd; }
function peakCap(S, P, c, color, band, badge) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const rim = (phi) => { const a = Math.abs(((phi + PI) % TAU + TAU) % TAU - PI); return hy + (a < 0.8 ? 0.4 : 0.14) * hr; };
  skinDome(S, 'head', color, hd.env, 1.015, rim, 40, 14); bandLinks(S, 'head', band, 0.07 * hr, hd.env, 1.02, rim, 0, 0, TAU, 36);
  S.sph('head', shade(color, 0.75), hr * 0.7, [0, hy + 0.4 * hr, hd.env.c[2] + hd.env.r[2] * 1.0 + 0.08 * hr], [1.0, 0.09, 0.85], [0.2, 0, 0]); S.sph('head', color, hr * 1.12, [0, hy + 0.62 * hr, -0.04 * hr], [1.02, 0.38, 1.07]); S.sph('head', badge, hr * 0.13, [0, hy + 0.28 * hr, hd.env.c[2] + hd.env.r[2] * 1.08], [1, 1, 0.5]); return hd;
}
function earflap(S, P, c, color, trim) {
  const hd = bobbleHat(S, P, c, color, trim, shade(trim, 0.9), { front: 0.46, side: -0.1, back: 0.1, bobR: 0.2 }); const hr = hd.hr, hy = hd.hy;
  for (const s of [-1, 1]) { S.sph('head', color, hr * 0.3, [s * hr * 0.98, hy - 0.22 * hr, -0.04 * hr], [0.5, 1.5, 0.95]); S.link('head', trim, 0.04 * hr, [s * hr * 0.98, hy - 0.5 * hr, -0.04 * hr], [s * hr * 0.98, hy - 0.95 * hr, 0.03 * hr]); S.sph('head', trim, hr * 0.07, [s * hr * 0.98, hy - 0.98 * hr, 0.03 * hr]); } return hd;
}
function chefHat(S, P, c, color) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const rim = () => hy + 0.5 * hr; skinDome(S, 'head', color, hd.env, 1.02, rim, 40, 12); bandLinks(S, 'head', '#e9edf4', 0.09 * hr, hd.env, 1.02, rim, 0, 0, TAU, 40);
  S.cyl('head', color, hr * 0.8, hr * 0.7, 0.55 * hr, [0, hy + 0.75 * hr, -0.04 * hr], [0, 0, 0], 28); S.sph('head', color, hr * 0.82, [0, hy + 1.28 * hr, -0.04 * hr], [1.1, 0.8, 1.1]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; S.sph('head', color, hr * 0.34, [cos(a) * hr * 0.66, hy + 1.1 * hr, -0.04 * hr + sin(a) * hr * 0.66]); } return hd;
}
function headband(S, P, c, color, holly) {
  const hd = headEll(P, c); const hr = hd.hr, hy = hd.hy; const yFn = (phi) => hy + (0.5 - 0.22 * Math.abs(sin(phi / 2))) * hr; bandLinks(S, 'head', color, 0.075 * hr, hd.hair, 1.045, yFn, 0, 0.25, TAU - 0.25, 40);
  const q = ellPt(hd.hair, 1.06, 0.8, yFn(0.8)); for (let i = 0; i < 3; i++) { const a = i * 2.1; S.sph('head', '#2e8a4f', hr * 0.11, [q.p[0] + cos(a) * hr * 0.09, q.p[1] + sin(a) * hr * 0.09 + 0.05 * hr, q.p[2] + q.n[2] * 0.01], [1.5, 0.35, 1], [0, 0, a]); } for (let i = 0; i < 3; i++) S.sph('head', RED, hr * 0.045, [q.p[0] + (i - 1) * 0.04 * hr, q.p[1] + 0.02 * hr, q.p[2] + 0.04 * hr]); return hd;
}
// ------------------------------------------------------------------ the villagers (specs). Skins from the plan; the clothes are cool or neutral pastels, no orange cast.
const FACE = (iris, o = {}) => ({ iris, es: 0.37, er: 0.215, my: -0.41, mw: 0.2, ...o });
export const VILLAGER_SPEC = {
  bea: { H: 1.25, prop: { headR: 0.22, hipY: 0.3, torsoW: 0.22, torsoD: 0.2, U: 0.15, W: 0.135, hx: 0.1, handR: 0.06 }, skull: [1.07, 0.98, 1.02], skin: '#c68863', face: FACE('#4a2e1a', { skull: [1.07, 0.98, 1.02], my: -0.42, mw: 0.22 }) },
  ottoline: { H: 1.5, prop: { headR: 0.15, hipY: 0.42, torsoW: 0.105, torsoD: 0.085, U: 0.18, W: 0.165, hx: 0.07, handR: 0.045 }, skull: [0.97, 1.04, 0.98], skin: '#6f4631', face: FACE('#2a1a10', { skull: [0.97, 1.04, 0.98], er: 0.2, es: 0.35, my: -0.42 }) },
  melody: { H: 1.35, prop: { headR: 0.185, hipY: 0.36, torsoW: 0.14, torsoD: 0.12, U: 0.165, W: 0.15, hx: 0.08, handR: 0.052 }, skin: '#e2a679', face: FACE('#3a2412', { er: 0.22 }) },
  plum: { H: 1.2, prop: { headR: 0.24, hipY: 0.3, torsoW: 0.215, torsoD: 0.21, U: 0.145, W: 0.13, hx: 0.1, handR: 0.062, shDrop: 0.04 }, skull: [1.08, 0.97, 1.04], skin: '#f6c29f', face: FACE('#3f6a8a', { skull: [1.08, 0.97, 1.04], er: 0.21, my: -0.43, mw: 0.22 }) },
  kit: { H: 1.3, prop: { headR: 0.17, hipY: 0.4, torsoW: 0.12, torsoD: 0.1, U: 0.17, W: 0.155, hx: 0.075, handR: 0.048 }, skin: '#e6b08a', face: FACE('#2a3a58', { er: 0.205, my: -0.4 }) },
  rosa: { H: 1.4, prop: { headR: 0.19, hipY: 0.35, torsoW: 0.17, torsoD: 0.15, U: 0.16, W: 0.15, hx: 0.095, handR: 0.055 }, skin: '#9a6747', face: FACE('#2a160d', { er: 0.22, my: -0.42 }) },
  ted: { H: 1.45, prop: { headR: 0.17, hipY: 0.39, torsoW: 0.19, torsoD: 0.17, U: 0.18, W: 0.165, hx: 0.09, handR: 0.058, shDrop: 0.045 }, skull: [1.04, 1.0, 1.0], skin: '#e0b090', face: FACE('#5a7a96', { er: 0.19, es: 0.36, my: -0.43 }) },
  girl: { H: 1.0, prop: { headR: 0.22, hipY: 0.3, torsoW: 0.17, torsoD: 0.15, U: 0.155, W: 0.14, hx: 0.085, handR: 0.062 }, skull: [1.06, 0.98, 1.0], skin: '#6f4631', face: FACE('#1c1008', { skull: [1.06, 0.98, 1.0], er: 0.23, es: 0.38 }) },
  boy: { H: 1.08, prop: { headR: 0.2, hipY: 0.36, torsoW: 0.125, torsoD: 0.105, U: 0.165, W: 0.15, hx: 0.075, handR: 0.058 }, skull: [0.98, 1.03, 1.0], skin: '#ffd9bd', face: FACE('#2f5a8a', { skull: [0.98, 1.03, 1.0], er: 0.2, es: 0.37 }) },
  mum: { H: 1.32, prop: { headR: 0.18, hipY: 0.36, torsoW: 0.15, torsoD: 0.13, U: 0.165, W: 0.15, hx: 0.085, handR: 0.052 }, skin: '#ffd9bd', face: FACE('#5a6a3a', { er: 0.215 }) },
  oldman: { H: 1.28, prop: { headR: 0.19, hipY: 0.37, torsoW: 0.16, torsoD: 0.15, U: 0.165, W: 0.15, hx: 0.085, handR: 0.054, shDrop: 0.05 }, skull: [1.02, 1.0, 1.02], skin: '#9a6747', face: FACE('#2a1a10', { er: 0.19, es: 0.36, my: -0.44, mw: 0.19 }) },
  kidA: { H: 1.04, prop: { headR: 0.215, hipY: 0.31, torsoW: 0.16, torsoD: 0.14, U: 0.155, W: 0.14, hx: 0.08, handR: 0.06 }, skull: [1.05, 0.98, 1.0], skin: '#e2a679', face: FACE('#3a2412', { skull: [1.05, 0.98, 1.0], er: 0.23 }) },
  kidB: { H: 0.94, prop: { headR: 0.23, hipY: 0.29, torsoW: 0.175, torsoD: 0.16, U: 0.15, W: 0.135, hx: 0.085, handR: 0.062 }, skull: [1.08, 0.97, 1.02], skin: '#c68863', face: FACE('#2a1a10', { skull: [1.08, 0.97, 1.02], er: 0.235 }) },
  shopper: { H: 1.3, prop: { headR: 0.178, hipY: 0.38, torsoW: 0.14, torsoD: 0.12, U: 0.165, W: 0.15, hx: 0.08, handR: 0.05 }, skin: '#c68863', face: FACE('#3a2a1a', { er: 0.205 }) },
  busdriver: { H: 1.35, prop: { headR: 0.17, hipY: 0.36, torsoW: 0.18, torsoD: 0.16, U: 0.17, W: 0.155, hx: 0.09, handR: 0.055 }, skin: '#f6c29f', face: FACE('#3a4a6a', { er: 0.2 }) },
  cardriver: { H: 0.8, prop: { headR: 0.115, hipY: 0.23, torsoW: 0.08, torsoD: 0.068, U: 0.102, W: 0.092, hx: 0.048, handR: 0.031 }, skin: '#6f4631', face: FACE('#1c1008', { er: 0.21 }) },
};
const mkSpec = (id, nm) => { const q = VILLAGER_SPEC[id]; return { name: nm, H: q.H, prop: q.prop, face: q.face }; };
const C0 = (id, c) => ({ skull: VILLAGER_SPEC[id].skull, skin: VILLAGER_SPEC[id].skin, ...c });
/** every villager's build closure: (S, P) => pieces. Returns { build, c, fit } */
export const BUILD = {
  bea: (S, P) => { const H = P.H, hr = P.hr, T = P.torso; const c = C0('bea', { hair: '#4a2f22', torso: '#f2c4d2', sleeve: '#f7f0e6', cuff: '#ffffff', pants: '#e9e4f2', legs: '#e9e4f2', boot: '#7a5a4c', cheek: 0.27, nose: 0.14, hipW: 1.3, armR: 0.04, legR: 0.05, footR: 0.06 }); baseBody(S, P, c);
    skirt(S, P, '#f2c4d2', 1.2, 0.2, 0.03, T.rz / T.rx * 1.2); S.tor('hip', '#ffffff', T.rx * 1.2, 0.011 * H, [0, P.hipY - 0.13 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.2, 1]);
    // apron: a white bib and skirt over the front, pocket, neck loop and waist ties
    const zA = (y) => sqrt(Math.max(0.01, 1 - ((y - T.cy) / T.ry) ** 2)) * T.rz + 0.008; S.box('spine', '#ffffff', [T.rx * 1.3, T.ry * 0.95, 0.012 * H], [0, T.cy - T.ry * 0.22, zA(T.cy - T.ry * 0.22)], [0.05, 0, 0]); S.cone('hip', '#ffffff', T.rx * 1.06, 0.2 * H, [0, P.hipY - 0.02 * H, T.rz * 0.5], [0.12, 0, 0], 24, [1, 1, 0.38]);
    S.box('spine', '#dfe9f4', [T.rx * 0.55, 0.05 * H, 0.012 * H], [0, P.hipY - 0.07 * H, T.rz * 1.18], [0.1, 0, 0]); for (const s of [-1, 1]) { S.link('spine', '#ffffff', 0.006 * H, [s * T.rx * 0.52, T.cy + T.ry * 0.5, zA(T.cy + T.ry * 0.5)], [s * T.rx * 0.42, P.neckY - 0.01 * H, T.rz * 0.35]); S.link('hip', '#ffffff', 0.007 * H, [s * T.rx * 1.12, P.hipY + 0.03 * H, T.rz * 0.2], [s * T.rx * 1.2, P.hipY - 0.05 * H, -T.rz * 1.2]); }
    for (const [x, y] of [[0.0, 0.1], [0.06 * H, -0.2]]) heart(S, P, x, T.cy + y * T.ry, 0.04 * H); S.tor('head', '#f7f0e6', 0.055 * H, 0.012 * H, [0, P.neckY, 0.0], [PI / 2, 0, 0]);
    const hd = chefHat(S, P, c, '#ffffff'); hairCap(S, P, c, c.hair); S.sph('head', c.hair, hr * 0.3, [0, hd.hy + 0.3 * hr, -0.95 * hr]); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.17, [s * hr * 0.98, hd.hy - 0.15 * hr, -0.1 * hr]);
    S.fit = fitOf(hd, 1.02); },
  ottoline: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('ottoline', { hair: '#c9cbd2', brow: '#9aa0ad', torso: '#c5cce0', sleeve: '#c5cce0', cuff: '#e8ecf5', pants: '#59647c', legs: '#59647c', boot: '#3a3f4e', cheek: 0.17, nose: 0.15, armR: 0.032, legR: 0.04, footR: 0.056, neckK: 0.9 }); baseBody(S, P, c);
    skirt(S, P, '#c5cce0', 1.18, 0.34, 0.1, T.rz / T.rx * 1.2); ringTor(S, P, 'spine', '#9aa6c4', T.cy - 0.1 * T.ry, 0.007 * H); for (const y of [0.4, 0.05, -0.3, -0.65]) button(S, P, '#f3f0e6', 0, T.cy + y * T.ry, 0.014 * H);
    S.box('spine', '#9aa6c4', [T.rx * 0.5, T.ry * 0.5, 0.01 * H], onTorso(P, -T.rx * 0.5, T.cy + T.ry * 0.3, 0.012), [0, 0, 0]); // chest pocket
    // long striped scarf: a neck ring and two tails with stripes, one thrown back over the shoulder
    for (const [i, col] of ['#9ec1de', '#f3f0e6', '#9ec1de', '#f3f0e6'].entries()) S.tor('head', col, hr * 0.5 + i * 0.001, 0.05 * hr, [0, P.neckY + (0.012 - i * 0.012) * H, 0.01 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]);
    for (const [i, col] of ['#9ec1de', '#f3f0e6', '#9ec1de', '#f3f0e6', '#9ec1de', '#f3f0e6'].entries()) { const y = P.neckY - 0.05 * H - i * 0.062 * H; S.box('spine', col, [0.062 * H, 0.062 * H, 0.014 * H], [0.07 * H, y, T.rz * 0.97], [0, 0, 0.04]); }
    for (const [i, col] of ['#9ec1de', '#f3f0e6', '#9ec1de', '#f3f0e6'].entries()) S.box('spine', col, [0.058 * H, 0.06 * H, 0.014 * H], [-0.1 * H, P.neckY - 0.1 * H - i * 0.06 * H, -T.rz * 0.97]);
    // bare head: side tufts of grey hair, a bald dome with age spots, big round glasses and a trimmed grey beard
    for (const s of [-1, 1]) { S.sph('head', c.hair, hr * 0.3, [s * hr * 0.93, hy - 0.02 * hr, -0.1 * hr], [0.55, 1.1, 1]); S.sph('head', c.hair, hr * 0.22, [s * hr * 0.9, hy + 0.35 * hr, -0.15 * hr], [0.6, 1, 1]); } S.sph('head', c.hair, hr * 0.5, [0, hy + 0.1 * hr, -0.92 * hr], [1.45, 0.55, 0.3]);
    glasses(S, P, c, '#d9dde8', 1.45); beard(S, P, c, '#d5d7de', 0.85); moustache(S, P, c, '#d5d7de', 0.3, 0.12); },
  melody: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('melody', { hair: '#2e1c28', torso: '#f6efe4', sleeve: '#f6efe4', cuff: '#7fc4bd', pants: '#b9d9d4', legs: '#f1f1f6', boot: '#8a4a58', cheek: 0.22, nose: 0.125, hipW: 1.15, armR: 0.037, legR: 0.044 }); baseBody(S, P, c);
    skirt(S, P, '#b9d9d4', 1.14, 0.3, 0.08, T.rz / T.rx * 1.15);
    // teal cardigan front panels, buttons, collar, a hem of white
    for (const s of [-1, 1]) S.sph('spine', '#7fc4bd', 1, [s * T.rx * 0.58, T.cy - 0.06 * T.ry, T.rz * 0.2], [T.rx * 0.5, T.ry * 0.96, T.rz * 0.92]); for (const y of [0.5, 0.15, -0.2, -0.55]) button(S, P, '#ffffff', 0, T.cy + y * T.ry, 0.012 * H); heart(S, P, 0.07 * H, T.cy + 0.3 * T.ry, 0.04 * H);
    S.tor('hip', '#f1f1f6', T.rx * 1.14, 0.012 * H, [0, P.hipY - 0.23 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.15, 1]);
    // hair: cap with a centre parting, a long plait over the back with a bow, headband with a holly sprig
    const hd = hairCap(S, P, c, c.hair); const plait = []; for (let i = 0; i < 10; i++) { const k = i / 9; plait.push([sin(i * 1.2) * 0.012 * H, hy - 0.2 * hr - k * 0.36 * H, -T.rz * (1.05 + 0.3 * (1 - k)) - 0.09 * hr]); }
    S.link('head', c.hair, hr * 0.2, [0, hy - 0.1 * hr, -hr * 0.95], [0, hy - 0.5 * hr, -hr * 1.1]); for (const [i, q] of plait.entries()) S.sph('spine', i % 2 ? '#3d2635' : c.hair, 0.026 * H * (1 - 0.35 * i / 9), [q[0], q[1], q[2]], [1, 1.2, 1]); S.sph('spine', RED, 0.03 * H, [0, plait[9][1] - 0.03 * H, plait[9][2]], [1.5, 0.8, 0.8]);
    const hb = headband(S, P, c, '#ffffff', true); S.fit = fitOf(hb, 1.02); },
  plum: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('plum', { hair: '#8a8f99', brow: '#8a8f99', torso: '#f2efe6', sleeve: '#f2efe6', cuff: '#ffffff', pants: '#8f9bb0', legs: '#8f9bb0', boot: '#4a4448', cheek: 0.3, nose: 0.17, noseCol: '#f0a89a', hipW: 1.2, armR: 0.044, legR: 0.054, footR: 0.062 }); baseBody(S, P, c);
    S.box('spine', '#8ec9a0', [T.rx * 1.45, T.ry * 1.08, 0.014 * H], [0, T.cy - T.ry * 0.12, T.rz * 0.99 + 0.008], [0.04, 0, 0]); S.cone('hip', '#8ec9a0', T.rx * 1.05, 0.2 * H, [0, P.hipY - 0.01 * H, T.rz * 0.55], [0.1, 0, 0], 24, [1, 1, 0.38]);
    for (const s of [-1, 1]) S.link('spine', '#8ec9a0', 0.008 * H, [s * T.rx * 0.7, T.cy + T.ry * 0.4, T.rz * 0.8], [s * T.rx * 0.4, P.neckY, 0.0]); S.box('spine', '#7ab88e', [T.rx * 0.8, 0.07 * H, 0.014 * H], [0, P.hipY + 0.07 * H, T.rz * 1.0], [0.1, 0, 0]); for (let i = 0; i < 3; i++) S.sph('spine', '#d4e8c6', 0.012 * H, [(i - 1) * 0.04 * H, P.hipY + 0.07 * H, T.rz * 1.02]); ringTor(S, P, 'spine', '#e3dfd2', P.neckY - 0.02 * H, 0.013 * H);
    S.sph('spine', '#9ac86a', 0.03 * H, [-0.08 * H, T.cy + 0.28 * T.ry, T.rz * 1.0 + 0.012], [1, 1.3, 0.6]); S.sph('spine', '#b5de7e', 0.024 * H, [-0.08 * H, T.cy + 0.28 * T.ry + 0.02 * H, T.rz * 1.0 + 0.012], [1, 1, 0.6]);
    const hd = flatCap(S, P, c, '#cfd4dc', '#8b95a6', { front: 0.34, peak: 0.28 }); hairCap(S, P, c, c.hair); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.2, [s * hr * 0.95, hy - 0.1 * hr, -0.05 * hr], [0.6, 1, 1]); moustache(S, P, c, '#8f8f98', 0.34, 0.14); S.sph('head', c.hair, hr * 0.18, [0, hy - 0.62 * hr, hr * 0.5], [1.4, 0.7, 0.6]); S.fit = fitOf(hd, 1.015); },
  kit: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('kit', { hair: '#3a2a22', torso: '#8fb0d8', sleeve: '#8fb0d8', cuff: '#e9eff8', pants: '#46587f', legs: '#46587f', boot: '#2f3a52', cheek: 0.2, nose: 0.12, armR: 0.034, legR: 0.043, footR: 0.056 }); baseBody(S, P, c);
    skirt(S, P, '#8fb0d8', 1.12, 0.12, -0.0, T.rz / T.rx * 1.05); ringTor(S, P, 'spine', '#2f3a52', P.hipY + 0.06 * H, 0.011 * H); for (const y of [0.55, 0.2, -0.15]) button(S, P, '#f1f4fb', 0.026 * H, T.cy + y * T.ry, 0.011 * H);
    S.box('spine', '#e04a56', [0.1 * H, 0.012 * H, 0.008 * H], onTorso(P, 0.07 * H, T.cy + 0.5 * T.ry, 0.01), [0, 0, 0]); heart(S, P, -0.06 * H, T.cy + 0.4 * T.ry, 0.045 * H); ringTor(S, P, 'spine', '#e9eff8', P.neckY - 0.02 * H, 0.016 * H);
    const hd = peakCap(S, P, c, '#7d9cc6', '#2f3a52', '#f3d36a'); hairCap(S, P, c, c.hair); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.2, [s * hr * 0.95, hy - 0.1 * hr, -0.05 * hr], [0.6, 1, 1]); S.fit = fitOf(hd, 1.015); },
  rosa: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('rosa', { hair: '#241812', torso: '#e8b4c4', sleeve: '#f2e6e8', cuff: '#ffffff', pants: '#e8b4c4', legs: '#f1f1f6', boot: '#7a4a58', cheek: 0.25, nose: 0.13, hipW: 1.4, armR: 0.04, legR: 0.047 }); baseBody(S, P, c);
    skirt(S, P, '#e8b4c4', 1.22, 0.3, 0.07, T.rz / T.rx * 1.3); S.tor('hip', '#c4849a', T.rx * 1.22, 0.012 * H, [0, P.hipY - 0.22 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.3, 1]); ringTor(S, P, 'spine', '#c4849a', P.hipY + 0.06 * H, 0.014 * H);
    // cream knit shawl over the shoulders with a fringe
    S.sph('spine', '#f4efe2', 1, [0, T.cy + T.ry * 0.45, -0.005], [T.rx * 1.08, T.ry * 0.55, T.rz * 1.1]); for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2; S.link('spine', '#f4efe2', 0.006 * H, [sin(a) * T.rx * 1.0, T.cy + T.ry * 0.0, cos(a) * T.rz * 0.95], [sin(a) * T.rx * 1.0, T.cy - T.ry * 0.14, cos(a) * T.rz * 0.97]); } heart(S, P, 0.0, T.cy + 0.05 * T.ry, 0.04 * H);
    const hd = headscarf(S, P, c, '#d3c4f0', '#ffffff'); hairCap(S, P, c, c.hair); for (const s of [-1, 1]) S.sph('head', '#ffd34d', hr * 0.07, [s * hr * 1.02, hy - 0.25 * hr, 0.0]); S.fit = fitOf(hd, 1.015); },
  ted: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('ted', { hair: '#eceef2', brow: '#c9ccd4', torso: '#c9d6ea', sleeve: '#c9d6ea', cuff: '#7a8aa8', pants: '#8d8a96', legs: '#8d8a96', boot: '#4f4a52', cheek: 0.24, nose: 0.17, noseCol: '#eba08c', hipW: 1.15, armR: 0.047, legR: 0.054, footR: 0.064 }); baseBody(S, P, c);
    skirt(S, P, '#c9d6ea', 1.1, 0.12, -0.0, T.rz / T.rx * 1.05); // check jacket: vertical and horizontal red lines + patch pockets
    for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) { let prev = null; for (let i = 0; i <= 10; i++) { const y = T.cy + (-0.9 + 1.8 * i / 10) * T.ry; const xx = x * T.rx; const z = T.rz * sqrt(Math.max(0.0, 1 - (x) ** 2 - ((y - T.cy) / T.ry) ** 2)) + 0.004; const pt = [xx, y, z]; if (prev && z > 0.01) S.link('spine', '#e8a0a8', 0.0035 * H, prev, pt); prev = z > 0.01 ? pt : null; } }
    for (const yy of [-0.6, -0.2, 0.2, 0.6]) ringTor(S, P, 'spine', '#e8a0a8', T.cy + yy * T.ry, 0.0035 * H, 0.004); for (const y of [0.35, 0.0, -0.35, -0.7]) button(S, P, '#7a5a3a', 0.0, T.cy + y * T.ry, 0.014 * H); ringTor(S, P, 'spine', '#6a7a9a', P.neckY - 0.01 * H, 0.014 * H);
    const hd = bobbleHat(S, P, c, '#a9c6e8', '#f5f5f8', '#f5f5f8', { front: 0.4, side: 0.0, back: 0.0, bobR: 0.26 }); hairCap(S, P, c, c.hair); beard(S, P, c, '#f2f3f6', 1.1); moustache(S, P, c, '#f2f3f6', 0.3, 0.08); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.22, [s * hr * 0.95, hy - 0.25 * hr, -0.05 * hr], [0.6, 1, 1]); S.fit = fitOf(hd, 1.012); },
  girl: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('girl', { hair: '#150e0a', torso: '#f7bfd4', sleeve: '#f7bfd4', cuff: '#ffffff', pants: '#8aa3d6', legs: '#8aa3d6', boot: '#e0606e', hand: '#ffffff', mitten: true, cheek: 0.27, nose: 0.11, hipW: 1.2, armR: 0.052, legR: 0.056, footR: 0.07, bootH: 0.5 }); baseBody(S, P, c);
    skirt(S, P, '#f7bfd4', 1.14, 0.12, 0.01, T.rz / T.rx * 1.08); for (const f of [-0.35, 0.1, 0.5]) ringTor(S, P, 'spine', '#e79ab8', T.cy + f * T.ry, 0.011 * H); S.box('spine', '#ffffff', [0.012 * H, T.ry * 1.5, 0.006 * H], [0, T.cy - T.ry * 0.2, T.rz * 0.99 + 0.002]); heart(S, P, 0.08 * H, T.cy + 0.35 * T.ry, 0.075 * H);
    ringTor(S, P, 'spine', '#fff6fb', P.neckY - 0.012 * H, 0.03 * H); S.tor('spine', '#d6527a', 0.17 * H, 0.007 * H, [0, P.shY + 0.004 * H, 0], [PI / 2, 0, 0], PI * 2, [1, 0.8, 1]);
    const hd = headEll(P, c); hairCap(S, P, c, c.hair); for (let i = 0; i < 6; i++) { const a = -0.55 + i * 0.22; S.sph('head', c.hair, hr * 0.12, [sin(a) * hr * 0.88, hy + hr * 0.6, cos(a) * hr * 0.5]); }
    for (const s of [-1, 1]) braid(S, P, c, c.hair, '#f26a95', s, 1.0); // pink pompom beanie
    const hb = bobbleHat(S, P, c, '#fdf4f8', '#f7bfd4', '#f26a95', { front: 0.46, side: 0.18, back: 0.2, bobR: 0.24 }); S.fit = fitOf(hb, 1.012); },
  boy: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('boy', { hair: '#7a5636', torso: '#8fbdf2', sleeve: '#8fbdf2', cuff: '#e8f0fb', pants: '#4d6aa8', legs: '#4d6aa8', boot: '#2f8a62', hand: '#e8f0fb', mitten: true, cheek: 0.2, nose: 0.12, armR: 0.044, legR: 0.05, footR: 0.07 }); baseBody(S, P, c);
    skirt(S, P, '#8fbdf2', 1.1, 0.11, 0.0, T.rz / T.rx * 1.06); for (const f of [-0.2, 0.4]) ringTor(S, P, 'spine', '#6fa0dc', T.cy + f * T.ry, 0.011 * H); S.box('spine', '#ffffff', [0.012 * H, T.ry * 1.4, 0.006 * H], [0, T.cy - T.ry * 0.15, T.rz * 0.99 + 0.002]);
    S.tor('head', '#f7f3ea', hr * 0.56, 0.06 * hr + 0.012 * H, [0, P.neckY + 0.008 * H, 0.01 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]); S.link('spine', '#f7f3ea', 0.03 * H, [0.09 * hr, P.neckY - 0.02 * H, T.rz * 0.9], [0.12 * hr, P.neckY - 0.2 * H, T.rz * 0.94]);
    hairCap(S, P, c, c.hair); for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; S.sph('head', c.hair, hr * 0.14, [sin(a) * hr * 0.84, hy + hr * 0.5, cos(a) * hr * 0.62]); }
    glasses(S, P, c, '#3a4f78', 1.4); const hb = bobbleHat(S, P, c, '#7fd6a0', '#2f9a64', '#f7f3ea', { front: 0.5, side: 0.15, back: 0.12, bobR: 0.27 }); S.fit = fitOf(hb, 1.012); },
  mum: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('mum', { hair: '#7a4a2a', torso: '#cfc4f2', sleeve: '#cfc4f2', cuff: '#ffffff', pants: '#cfc4f2', legs: '#e9e4f6', boot: '#6a4a58', hand: '#f8f4ff', cheek: 0.24, nose: 0.12, hipW: 1.2, armR: 0.04, legR: 0.045, bootH: 0.6, footR: 0.058 }); baseBody(S, P, c);
    skirt(S, P, '#cfc4f2', 1.2, 0.26, 0.04, T.rz / T.rx * 1.2); for (const y of [0.5, 0.1, -0.3]) button(S, P, '#8c7ad0', 0.024 * H, T.cy + y * T.ry, 0.013 * H); ringTor(S, P, 'spine', '#8c7ad0', P.hipY + 0.05 * H, 0.011 * H);
    for (const [i, col] of ['#fffdf5', '#f6c9d6', '#fffdf5'].entries()) S.tor('head', col, hr * 0.55, 0.06 * hr + 0.012 * H, [0, P.neckY + (0.014 - i * 0.012) * H, 0.012 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]);
    hairCap(S, P, c, c.hair); for (const s of [-1, 1]) S.link('head', c.hair, hr * 0.18, [s * hr * 0.95, hy + 0.1 * hr, -0.05 * hr], [s * hr * 0.88, hy - 0.8 * hr, -0.18 * hr]); const hb = bobbleHat(S, P, c, '#f6c9d6', '#ffffff', '#ffffff', { front: 0.5, side: 0.2, back: 0.2, bobR: 0.26 }); S.fit = fitOf(hb, 1.012); },
  oldman: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('oldman', { hair: '#eef0f4', brow: '#d5d7de', torso: '#bfd2c4', sleeve: '#bfd2c4', cuff: '#7e9884', pants: '#7a8294', legs: '#7a8294', boot: '#3a3f4e', cheek: 0.2, nose: 0.17, noseCol: '#b98264', hipW: 1.1, armR: 0.043, legR: 0.05, footR: 0.062 }); baseBody(S, P, c);
    skirt(S, P, '#bfd2c4', 1.1, 0.28, 0.06, T.rz / T.rx * 1.12); for (const y of [0.45, 0.1, -0.25, -0.6]) button(S, P, '#4a5a4e', 0.0, T.cy + y * T.ry, 0.015 * H); S.box('spine', '#a9c0af', [T.rx * 0.6, 0.03 * H, 0.014 * H], [-0.0, T.cy + 0.8 * T.ry, T.rz * 0.8], [0.4, 0, 0]);
    for (const s of [-1, 1]) S.sph('spine', '#a9c0af', 0.05 * H, [s * T.rx * 0.5, T.cy + 0.68 * T.ry, T.rz * 0.72], [1.5, 0.55, 0.9], [0, 0, s * 0.4]); S.tor('head', '#f1ece0', 0.055 * H, 0.014 * H, [0, P.neckY, 0.0], [PI / 2, 0, 0]);
    const hd = bowler(S, P, c, '#a3adc4', '#4a5575'); hairCap(S, P, c, c.hair); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.2, [s * hr * 0.95, hy - 0.1 * hr, -0.05 * hr], [0.6, 1, 1]); moustache(S, P, c, '#f2f3f6', 0.36, 0.2); glasses(S, P, c, '#7a6a5a', 1.3); S.fit = fitOf(hd, 1.02); },
  kidA: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('kidA', { hair: '#2a1a10', torso: '#b9e3cf', sleeve: '#b9e3cf', cuff: '#ffffff', pants: '#4a5a86', legs: '#4a5a86', boot: '#d85a62', hand: '#fff4f6', mitten: true, cheek: 0.25, nose: 0.11, armR: 0.05, legR: 0.055, footR: 0.07, hipW: 1.15 }); baseBody(S, P, c);
    skirt(S, P, '#b9e3cf', 1.12, 0.11, 0.01, T.rz / T.rx * 1.06); for (const f of [-0.1, 0.4]) ringTor(S, P, 'spine', '#8fcdb0', T.cy + f * T.ry, 0.011 * H); heart(S, P, 0.07 * H, T.cy + 0.3 * T.ry, 0.07 * H);
    hairCap(S, P, c, c.hair); const hd = earflap(S, P, c, '#e6c9f2', '#ffffff'); S.fit = fitOf(hd, 1.012); },
  kidB: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('kidB', { hair: '#3a2214', torso: '#f2d4ea', sleeve: '#f2d4ea', cuff: '#ffffff', pants: '#59799e', legs: '#59799e', boot: '#3a8a70', hand: '#ffffff', mitten: true, cheek: 0.28, nose: 0.11, armR: 0.055, legR: 0.06, footR: 0.074, hipW: 1.25 }); baseBody(S, P, c);
    skirt(S, P, '#f2d4ea', 1.14, 0.11, 0.01, T.rz / T.rx * 1.08); for (const f of [0.0, 0.5]) ringTor(S, P, 'spine', '#d9aed0', T.cy + f * T.ry, 0.011 * H); S.box('spine', '#ffffff', [0.012 * H, T.ry * 1.3, 0.006 * H], [0, T.cy - T.ry * 0.15, T.rz * 0.99 + 0.002]);
    hairCap(S, P, c, c.hair); for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.24; S.sph('head', c.hair, hr * 0.14, [sin(a) * hr * 0.88, hy + hr * 0.58, cos(a) * hr * 0.52]); } const hd = bobbleHat(S, P, c, '#a9d9f2', '#ffffff', '#ffffff', { front: 0.5, side: 0.2, back: 0.15, slouch: true }); S.fit = fitOf(hd, 1.012); },
  shopper: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('shopper', { hair: '#2a1a14', torso: '#b9e3d2', sleeve: '#b9e3d2', cuff: '#ffffff', pants: '#b9e3d2', legs: '#3f4a6a', boot: '#5a3a32', hand: '#ffffff', cheek: 0.22, nose: 0.12, hipW: 1.15, armR: 0.038, legR: 0.044, footR: 0.057 }); baseBody(S, P, c);
    skirt(S, P, '#b9e3d2', 1.16, 0.22, 0.03, T.rz / T.rx * 1.15); for (const y of [0.4, 0.05, -0.3]) button(S, P, '#4a8a74', 0.02 * H, T.cy + y * T.ry, 0.013 * H); for (const [i, col] of ['#fffdf5', '#e86a7a', '#fffdf5'].entries()) S.tor('head', col, hr * 0.5, 0.05 * hr + 0.012 * H, [0, P.neckY + (0.014 - i * 0.011) * H, 0.012 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]);
    hairCap(S, P, c, c.hair); S.sph('head', c.hair, hr * 0.36, [0, hy + 0.1 * hr, -1.0 * hr], [1.1, 1, 0.8]); const hd = beret(S, P, c, '#d9d2f2'); S.fit = fitOf(hd, 1.012); },
  busdriver: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('busdriver', { hair: '#8a8f99', brow: '#8a8f99', torso: '#a9bfe0', sleeve: '#a9bfe0', cuff: '#ffffff', pants: '#46587f', legs: '#46587f', boot: '#2f3a52', cheek: 0.22, nose: 0.15, noseCol: '#eba08c', armR: 0.044, legR: 0.05 }); baseBody(S, P, c);
    for (const y of [0.45, 0.1, -0.25]) button(S, P, '#f3d36a', 0.03 * H, T.cy + y * T.ry, 0.014 * H); ringTor(S, P, 'spine', '#2f3a52', P.hipY + 0.06 * H, 0.012 * H); S.box('spine', '#f3d36a', [0.06 * H, 0.02 * H, 0.01 * H], onTorso(P, -0.07 * H, T.cy + 0.4 * T.ry, 0.01), [0, 0, 0]); S.tor('head', '#ffffff', 0.05 * H, 0.012 * H, [0, P.neckY, 0.0], [PI / 2, 0, 0]);
    const hd = peakCap(S, P, c, '#3e5a8e', '#f3d36a', '#f3d36a'); hairCap(S, P, c, c.hair); moustache(S, P, c, '#8f8f98', 0.3, 0.1); for (const s of [-1, 1]) S.sph('head', c.hair, hr * 0.2, [s * hr * 0.95, hy - 0.1 * hr, -0.05 * hr], [0.6, 1, 1]); S.fit = fitOf(hd, 1.015); },
  cardriver: (S, P) => { const H = P.H, hr = P.hr, T = P.torso, hy = P.headC; const c = C0('cardriver', { hair: '#150e0a', torso: '#d9c9f2', sleeve: '#d9c9f2', cuff: '#ffffff', pants: '#5a6a96', legs: '#5a6a96', boot: '#3a3f4e', cheek: 0.2, nose: 0.12, armR: 0.036, legR: 0.043 }); baseBody(S, P, c);
    for (const y of [0.4, 0.05]) button(S, P, '#8c7ad0', 0.02 * H, T.cy + y * T.ry, 0.012 * H); ringTor(S, P, 'spine', '#fffdf5', P.neckY - 0.01 * H, 0.016 * H); hairCap(S, P, c, c.hair); const hd = bobbleHat(S, P, c, '#f2a6b4', '#ffffff', '#ffffff', { front: 0.48, side: 0.12, back: 0.1, bobR: 0.25 }); S.fit = fitOf(hd, 1.012); },
};
/** create the Person for a villager id */
export function makeVillager(id, name) { const q = VILLAGER_SPEC[id]; const spec = mkSpec(id, name); return new Person(id, spec, BUILD[id], { kind: 'villager' }); }
export { baseBody, ringTor, button, heart, glasses, onTorso };
