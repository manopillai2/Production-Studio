// Episode 51 CAST: the people. Juno, Poppy, Bo, Nana, the eleven pipers and the twelve drummers, built on the TwelveCastRig skinned figure.
// Round big-headed toy people in the Twelve style. Everything static is merged into one skinned mesh per person (vertex colours).
import * as THREE from 'three';
import { Figure } from './TwelveCastRig.js';

const { PI, sin, cos, sqrt, atan2, asin } = Math;
export const SKIN6 = ['#ffd9bd', '#f6c29f', '#e2a679', '#c68863', '#9a6747', '#6f4631'];
export const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647 + 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const RED = '#e0353a';
/** the small red heart every person wears, with a cream edge so it reads on any colour */
function heartBadge(S, P, bone, x, y, size, push = 0.004) { heartOnTorso(S, P, bone, '#fff1d8', x, y, size * 1.32, push); heartOnTorso(S, P, bone, RED, x, y, size, push + 0.006); }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
const blushOf = (skin) => (skin === SKIN6[5] || skin === SKIN6[4] ? '#c4574f' : skin === SKIN6[3] ? '#e0736a' : '#ff8f9c');
const sk3 = (o) => o.skull || [1.03, 0.99, 1.0];
const zSkull = (P, o, x, y) => { const s = sk3(o), hr = P.hr; const a = (x / (hr * s[0])) ** 2 + (y / (hr * s[1])) ** 2; return hr * s[2] * sqrt(Math.max(0.04, 1 - a)); };

/** ring of colour around the torso ellipsoid at height y (model space), slightly proud of the surface */
function torsoRing(S, P, bone, color, y, tube, push = 0.006) {
  const T = P.torso; const f = (y - T.cy) / T.ry; const s = sqrt(Math.max(0.01, 1 - f * f)); const rx = T.rx * s + push, rz = T.rz * s + push;
  S.tor(bone, color, 1, tube, [0, y, 0], [PI / 2, 0, 0], PI * 2, [rx, rz, 1]);
}
/** heart lying on the torso surface at (x, y) */
function heartOnTorso(S, P, bone, color, x, y, size, push = 0.004) {
  const T = P.torso; const z = (T.rz) * sqrt(Math.max(0.02, 1 - (x / T.rx) ** 2 - ((y - T.cy) / T.ry) ** 2));
  const nx = x / (T.rx * T.rx), ny = (y - T.cy) / (T.ry * T.ry), nz = z / (T.rz * T.rz); const l = Math.hypot(nx, ny, nz);
  const ax = -asin(ny / l), ay = atan2(nx, nz); S.heart(bone, color, size, [x + nx / l * push, y + ny / l * push, z + nz / l * push], [ax, ay, 0]);
}

/** the common person: head, face base, torso, legs, arms. c = colours / options */
function baseBody(S, P, c) {
  const hr = P.hr, hy = P.headC, T = P.torso; const sk = sk3(c); const skin = c.skin;
  S.sph('head', skin, hr, [0, hy, 0], sk);
  S.sph('head', skin, hr * 0.34, [0, P.neckY + 0.005 * P.H, 0], [1, 1, 1]); // neck
  for (const s of [-1, 1]) {
    S.sph('head', skin, hr * 0.2, [s * hr * sk[0] * 0.97, hy - 0.04 * hr, -0.05 * hr], [0.5, 1, 0.85]); // ears
    S.sph('head', c.blush || blushOf(skin), hr * (c.cheek || 0.2), [s * hr * 0.6, hy - 0.3 * hr, zSkull(P, c, hr * 0.6, -0.3 * hr) - 0.012 * hr], [1, 0.72, 0.32], [0, -s * 0.6, 0]);
  }
  S.sph('head', c.noseCol || skin, hr * (c.nose || 0.13), [0, hy - 0.13 * hr, zSkull(P, c, 0, -0.13 * hr) + 0.01 * hr], [1, 0.9, 0.8]);
  const bc = c.brow || shade(c.hair || '#3a2a20', 0.7); const es = (c.es ?? 0.37) * hr, er = (c.er ?? 0.215) * hr, ey = (c.ey ?? 0.03) * hr;
  if (c.brows !== false) for (const s of [-1, 1]) { const x1 = s * (es + er * 0.75), x2 = s * (es - er * 0.75), yb = hy + ey + er * 1.55; S.link('head', bc, 0.026 * hr * (c.browW || 1), [x1, yb - 0.02 * hr * (c.browTilt ?? 1), zSkull(P, c, x1, yb - hy) + 0.004 * hr], [x2, yb + 0.012 * hr * (c.browTilt ?? 1), zSkull(P, c, x2, yb - hy) + 0.004 * hr]); }
  // torso (outfit colour) + pelvis
  S.sph('spine', c.torso, 1, [0, T.cy, 0], [T.rx, T.ry, T.rz]);
  S.sph('hip', c.pants, 1, [0, P.hipY + 0.012 * P.H, 0], [P.hx * 1.55, 0.062 * P.H + 0.03 * P.H * (c.hipW || 1), T.rz * 0.92 * (c.hipW || 1)]);
  const armR = (c.armR ?? 0.036) * P.H, legR = (c.legR ?? 0.047) * P.H;
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const sh = [s * P.sx, P.shY, 0], el = [s * P.sx, P.shY - P.U, 0], ha = [s * P.sx, P.shY - P.U - P.W, 0];
    S.sph('sh' + n, c.sleeve, armR * 1.12, sh); S.link('sh' + n, c.sleeve, armR, sh, el); S.sph('el' + n, c.sleeve, armR * 1.03, el);
    S.link('el' + n, c.sleeve, armR * 0.96, el, [ha[0], ha[1] + P.handR * 0.4, 0]); S.sph('el' + n, c.cuff || c.sleeve, armR * 1.12, [ha[0], ha[1] + P.handR * 0.55, 0], [1, 0.7, 1]);
    S.sph('el' + n, c.hand, P.handR * (c.handK || 1), ha, [1, 1.0, 1.0]);
    if (c.mitten) S.sph('el' + n, c.hand, P.handR * 0.45, [ha[0] + s * P.handR * 0.7, ha[1] + P.handR * 0.2, P.handR * 0.45], [1, 1, 1]);
    const hx = s * P.hx, hi = [hx, P.hipY, 0], kn = [hx, P.hipY - P.L1, 0], an = [hx, P.ankle, 0];
    S.sph('th' + n, c.pants, legR * 1.1, hi); S.link('th' + n, c.legs || c.pants, legR, hi, kn); S.sph('kn' + n, c.legs || c.pants, legR * 1.02, kn); S.link('kn' + n, c.legs || c.pants, legR * 0.92, kn, an);
    const fr = (c.footR ?? 0.062) * P.H; // boot
    S.sph('ft' + n, c.boot, fr, [hx, P.ankle + fr * 0.15, fr * 0.55], [1, 0.78, 1.55]); S.sph('ft' + n, c.sole || shade(c.boot, 0.55), fr * 0.98, [hx, P.ankle * 0.5, fr * 0.5], [1.02, 0.28, 1.58]);
    if (c.bootH) S.link('kn' + n, c.boot, legR * 1.12, [hx, P.ankle + 0.005, 0], [hx, P.ankle + (P.L2) * c.bootH, 0]);
  }
}

// =========================================================================================== the heroes
export function makeJuno() {
  const H = 1.08, skin = '#7b4d33', hair = '#171216', purple = '#8b4fd2', yellow = '#ffd23c';
  const spec = { name: 'Juno', H, prop: { headR: 0.19, hipY: 0.31, torsoW: 0.165, torsoD: 0.135, handR: 0.05 }, face: { iris: '#2a160d', es: 0.38, er: 0.215, my: -0.42, mouthCol: '#f0a9a0' } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso;
    baseBody(S, P, { skin, hair, torso: purple, sleeve: purple, cuff: '#6a3bb0', pants: '#2c3170', legs: '#2c3170', boot: '#1fa59a', bootH: 0.62, hand: '#ffd23c', mitten: true, handK: 1.12, armR: 0.042, legR: 0.046, footR: 0.064, hipW: 1.2, cheek: 0.2 });
    // quilted puffer coat: rings, a flared skirt over the hips, zip and collar
    for (const f of [-0.3, 0.45]) torsoRing(S, P, 'spine', '#7e49c8', T.cy + f * T.ry, 0.009 * H);
    S.cone('hip', purple, T.rx * 1.12, 0.12 * H, [0, P.hipY - 0.02 * H, 0], [0, 0, 0], 22, [1, 1, T.rz / T.rx * 1.05]);
    S.tor('hip', '#7440bd', T.rx * 1.12, 0.014 * H, [0, P.hipY - 0.075 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.05, 1]);
    S.box('spine', '#f0c030', [0.012 * H, T.ry * 1.55, 0.006 * H], [0, T.cy - T.ry * 0.2, T.rz * 0.99 + 0.002]);
    heartOnTorso(S, P, 'spine', RED, 0.075 * H, T.cy + 0.3 * T.ry, 0.085 * H);
    // scarf and tails
    S.tor('head', yellow, hr * 0.46, 0.055 * hr + 0.012 * H, [0, P.neckY + 0.012 * H, 0.01 * H], [PI / 2, 0, 0], PI * 2, [1, 0.95, 1]);
    S.link('spine', yellow, 0.034 * H, [0.1 * hr, P.neckY - 0.02 * H, T.rz * 0.9], [0.13 * hr, P.neckY - 0.17 * H, T.rz * 0.93]);
    S.sph('spine', '#f0b81c', 0.036 * H, [0.13 * hr, P.neckY - 0.18 * H, T.rz * 0.94], [0.9, 1.1, 0.5]);
    // hair: cap, big puff, bobble, earmuffs
    S.sph('head', hair, hr * 1.06, [0, hy + 0.06 * hr, -0.11 * hr], [1.01, 0.99, 1]);
    S.sph('head', hair, hr * 0.52, [0, hy + 0.9 * hr, -0.34 * hr], [1.08, 0.96, 1.02]); for (const s of [-1, 1]) S.sph('head', hair, hr * 0.22, [s * hr * 0.42, hy + 0.74 * hr, -0.14 * hr]);
    S.tor('head', '#ffcf40', hr * 0.3, 0.09 * hr, [0, hy + 0.58 * hr, -0.3 * hr], [PI * 0.38, 0, 0]);
    S.tor('head', yellow, hr * 1.07, 0.055 * hr, [0, hy - 0.02 * hr, 0.0], [0, 0, 0], PI);
    for (const s of [-1, 1]) { S.cyl('head', yellow, hr * 0.38, hr * 0.38, hr * 0.22, [s * hr * 1.06, hy - 0.03 * hr, -0.01 * hr], [0, 0, PI / 2], 20); S.sph('head', '#fff2b0', hr * 0.36, [s * hr * 1.12, hy - 0.03 * hr, -0.01 * hr], [0.45, 1, 1]); }
    // curly bangs under the band
    for (let i = 0; i < 6; i++) { const a = -0.62 + i * 0.25; S.sph('head', hair, hr * 0.13, [sin(a) * hr * 0.88, hy + hr * (0.62 + 0.06 * cos(a * 3)), cos(a) * hr * 0.52]); }
  });
}
export function makePoppy() {
  const H = 0.96, skin = '#f4c6a4', hair = '#a8482a', red = '#d8303c';
  const spec = { name: 'Poppy', H, prop: { headR: 0.205, hipY: 0.3, torsoW: 0.16, torsoD: 0.135, handR: 0.05 }, face: { skull: [1.07, 0.98, 1.0], iris: '#5a3a22', es: 0.38, er: 0.225, my: -0.41, mw: 0.19 } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso;
    baseBody(S, P, { skull: [1.07, 0.98, 1.0], skin, hair, torso: red, sleeve: red, cuff: '#f4efe6', pants: red, legs: '#f7f6fb', boot: '#c4202d', bootH: 0.45, hand: '#f4efe6', mitten: true, handK: 1.08, armR: 0.04, legR: 0.044, footR: 0.062, cheek: 0.23, hipW: 1.15 });
    // duffel coat: flare, hood folded at the back, toggles, badge
    S.cone('hip', red, T.rx * 1.18, 0.14 * H, [0, P.hipY - 0.0 * H, 0], [0, 0, 0], 22, [1, 1, T.rz / T.rx * 1.08]);
    S.tor('hip', '#b8222e', T.rx * 1.18, 0.014 * H, [0, P.hipY - 0.07 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.08, 1]);
    S.sph('spine', '#c52833', 0.12 * H, [0, P.neckY - 0.01 * H, -T.rz * 0.8], [1.5, 0.9, 0.8]);
    for (const [i, y] of [0.5, 0.05, -0.4].entries()) { const z = T.rz * sqrt(1 - ((y * T.ry) / T.ry) ** 2) * 0.99; S.cyl('spine', '#dcc196', 0.011 * H, 0.011 * H, 0.05 * H, [0, T.cy + y * T.ry - 0.12 * T.ry, z + 0.006], [0, 0, PI / 2], 8); S.sph('spine', '#c9a56e', 0.014 * H, [0.028 * H, T.cy + y * T.ry - 0.12 * T.ry, z + 0.006]); }
    heartBadge(S, P, 'spine', -0.075 * H, T.cy + 0.34 * T.ry, 0.052 * H);
    // hair: cap, fringe curls, two high bunches with curls and red ties
    S.sph('head', hair, hr * 1.07, [0, hy + 0.07 * hr, -0.1 * hr], [1.05, 0.99, 1]);
    for (let i = 0; i < 7; i++) { const a = -0.78 + i * 0.26; S.sph('head', hair, hr * 0.15, [sin(a) * hr * 0.9, hy + hr * (0.6 + 0.05 * cos(a * 4)), cos(a) * hr * 0.52]); }
    for (const s of [-1, 1]) {
      const c = [s * hr * 0.82, hy + hr * 0.62, -0.1 * hr]; S.sph('head', hair, hr * 0.3, c);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; S.sph('head', hair, hr * 0.17, [c[0] + cos(a) * hr * 0.27, c[1] + sin(a) * hr * 0.27 + hr * 0.04, c[2] + (i % 2 ? 0.1 : -0.08) * hr]); }
      S.sph('head', hair, hr * 0.16, [c[0] + s * hr * 0.1, c[1] - hr * 0.34, c[2]]); S.sph('head', hair, hr * 0.13, [c[0] + s * hr * 0.14, c[1] - hr * 0.5, c[2]]);
      S.tor('head', RED, hr * 0.17, 0.045 * hr, [c[0] - s * hr * 0.1, c[1] - hr * 0.22, c[2] + hr * 0.02], [0.2, s * 1.0, 0]);
    }
  });
}
export function makeBo() {
  const H = 0.78, skin = '#e6b08a', hair = '#6b4328', blue = '#2f6fe0', green = '#2fae5e';
  const spec = { name: 'Bo', H, prop: { headR: 0.225, hipY: 0.27, torsoW: 0.195, torsoD: 0.165, U: 0.16, W: 0.14, handR: 0.06, hx: 0.08 }, face: { skull: [1.09, 0.97, 1.03], iris: '#4a2e18', es: 0.4, er: 0.235, ey: 0.01, my: -0.43, mw: 0.2 } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso;
    baseBody(S, P, { skull: [1.09, 0.97, 1.03], skin, hair, torso: blue, sleeve: blue, cuff: '#2557b8', pants: blue, legs: blue, boot: '#203a86', hand: '#ffd23c', mitten: true, handK: 1.2, armR: 0.052, legR: 0.062, footR: 0.07, cheek: 0.27, nose: 0.12, hipW: 1.3, brows: true, browW: 0.8 });
    S.cone('hip', blue, T.rx * 1.12, 0.1 * H, [0, P.hipY - 0.01 * H, 0], [0, 0, 0], 22, [1, 1, T.rz / T.rx * 1.05]);
    torsoRing(S, P, 'spine', '#2a5fc8', T.cy - 0.1 * T.ry, 0.016 * H); torsoRing(S, P, 'spine', '#2a5fc8', T.cy + 0.45 * T.ry, 0.014 * H);
    S.box('spine', '#e9f0ff', [0.012 * H, T.ry * 1.2, 0.006 * H], [0, T.cy - T.ry * 0.15, T.rz * 0.99 + 0.002]);
    heartOnTorso(S, P, 'spine', RED, 0.08 * H, T.cy + 0.34 * T.ry, 0.1 * H);
    S.tor('spine', '#d94b4b', 0.17 * H, 0.007 * H, [0, P.shY + 0.004 * H, 0], [PI / 2, 0, 0], PI * 2, [1, 0.8, 1]); // mitten string over the shoulders
    for (const s of [-1, 1]) S.link('spine', '#d94b4b', 0.007 * H, [s * P.sx * 0.95, P.shY - 0.02 * H, 0.0], [s * P.sx * 1.02, P.shY - 0.1 * H, 0.01 * H]);
    // brown tuft under a green bobble hat
    for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; S.sph('head', hair, hr * 0.15, [sin(a) * hr * 0.84, hy + hr * 0.5, cos(a) * hr * 0.62]); }
    S.sph('head', hair, hr * 1.03, [0, hy + 0.04 * hr, -0.12 * hr], [1.07, 0.95, 1]);
    S.sph('head', green, hr * 1.1, [0, hy + 0.28 * hr, -0.1 * hr], [1.06, 0.9, 1.04]); S.tor('head', '#1d8a47', hr * 1.02, 0.12 * hr, [0, hy + 0.5 * hr, -0.1 * hr], [PI / 2 + 0.15, 0, 0], PI * 2, [1.07, 1.04, 1.0]);
    S.tor('head', '#f4efe6', hr * 1.0, 0.04 * hr, [0, hy + 0.58 * hr, -0.08 * hr], [PI / 2 + 0.15, 0, 0], PI * 2, [1.07, 1.04, 1.0]);
    S.sph('head', '#f4efe6', hr * 0.3, [0, hy + 1.2 * hr, -0.12 * hr]); S.sph('head', green, hr * 0.12, [0, hy + 1.2 * hr, -0.12 * hr + hr * 0.2]);
  });
}
export function makeNana() {
  const H = 1.22, skin = '#f5c3a2', silver = '#d9dde8', red = '#d8303c';
  const spec = { name: 'Nana', H, prop: { headR: 0.172, hipY: 0.36, torsoW: 0.2, torsoD: 0.17, U: 0.15, W: 0.15, handR: 0.062, hx: 0.08 }, face: { skull: [1.05, 0.99, 1.0], iris: '#3f6a8a', es: 0.38, er: 0.2, my: -0.42, mw: 0.2 } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso;
    baseBody(S, P, { skull: [1.05, 0.99, 1.0], skin, hair: silver, brow: '#aeb4c2', torso: '#f6e8d6', sleeve: '#f6e8d6', cuff: red, pants: '#274b8f', legs: '#274b8f', boot: '#5a3a2a', hand: red, handK: 1.18, mitten: true, armR: 0.04, legR: 0.045, footR: 0.056, cheek: 0.27, nose: 0.15, noseCol: '#f0b59a', hipW: 1.35 });
    // long navy skirt
    S.cone('hip', '#274b8f', T.rx * 1.08, 0.32 * H, [0, P.hipY - 0.06 * H, 0], [0, 0, 0], 28, [1, 1, T.rz / T.rx * 1.2]);
    S.tor('hip', '#f6e8d6', T.rx * 1.34, 0.013 * H, [0, P.hipY - 0.225 * H, 0], [PI / 2, 0, 0], PI * 2, [1, T.rz / T.rx * 1.2, 1]);
    // cardigan: opening, buttons, hearts
    S.box('spine', '#cbb79c', [0.01 * H, T.ry * 1.6, 0.006 * H], [0, T.cy - T.ry * 0.1, T.rz * 0.995 + 0.002]);
    for (const y of [0.55, 0.15, -0.25, -0.62]) S.sph('spine', '#c63a40', 0.013 * H, [0, T.cy + y * T.ry, sqrt(Math.max(0.0, 1 - y * y)) * T.rz + 0.004]);
    heartOnTorso(S, P, 'spine', RED, 0.1 * H, T.cy + 0.38 * T.ry, 0.075 * H); heartOnTorso(S, P, 'spine', '#e86a72', -0.1 * H, T.cy - 0.05 * T.ry, 0.055 * H); heartOnTorso(S, P, 'spine', '#e86a72', 0.12 * H, T.cy - 0.45 * T.ry, 0.05 * H); heartOnTorso(S, P, 'spine', RED, -0.12 * H, T.cy + 0.5 * T.ry, 0.05 * H);
    torsoRing(S, P, 'spine', red, T.cy - 0.7 * T.ry, 0.011 * H);
    // silver hair, bun, wisps
    S.sph('head', silver, hr * 1.04, [0, hy + 0.05 * hr, -0.1 * hr], [1.05, 0.97, 1]); S.sph('head', silver, hr * 0.42, [0, hy + 0.92 * hr, -0.3 * hr]); S.tor('head', '#b9bfcf', hr * 0.3, 0.05 * hr, [0, hy + 0.9 * hr, -0.3 * hr + hr * 0.08], [0.5, 0.4, 0]);
    for (const s of [-1, 1]) S.sph('head', silver, hr * 0.2, [s * hr * 0.95, hy - 0.2 * hr, 0.0]);
    // round glasses
    const es = 0.38 * hr, er = 0.2 * hr; for (const s of [-1, 1]) { const z = zSkull(P, { skull: [1.05, 0.99, 1.0] }, s * es, 0.03 * hr) - er * 0.1; S.tor('head', '#8e97a8', er * 1.38, 0.016 * hr, [s * es, hy + 0.03 * hr, z + er * 0.35], [0, 0, 0]); S.link('head', '#8e97a8', 0.012 * hr, [s * (es + er * 1.35), hy + 0.05 * hr, z + er * 0.2], [s * hr * 1.0, hy + 0.04 * hr, z - hr * 0.35]); }
    S.link('head', '#8e97a8', 0.012 * hr, [-es + er * 1.35, hy + 0.05 * hr, zSkull(P, { skull: [1.05, 0.99, 1.0] }, 0, 0.03 * hr) + er * 0.28], [es - er * 1.35, hy + 0.05 * hr, zSkull(P, { skull: [1.05, 0.99, 1.0] }, 0, 0.03 * hr) + er * 0.28]);
    // red bobble hat with the white heart
    S.put(new THREE.SphereGeometry(hr * 1.08, 30, 20, 0, PI * 2, 0, 1.46), 'head', red, [0, hy + 0.25 * hr, -0.04 * hr], [1.06, 0.88, 1.05]); S.tor('head', '#f7f1e6', hr * 1.1, 0.13 * hr, [0, hy + 0.405 * hr, -0.03 * hr], [PI / 2 + 0.05, 0, 0], PI * 2, [1.06, 1.05, 1.0]);
    { const d = [0, 0.5, 0.86], n = Math.hypot(...d); const c = [0, hy + 0.25 * hr, -0.04 * hr]; const R = hr * 1.08 * 1.02; S.heart('head', '#fffaf0', hr * 0.62, [c[0], c[1] + d[1] / n * R * 0.88, c[2] + d[2] / n * R * 1.05 + hr * 0.04], [-asin(d[1] / n) + 0.1, 0, 0]); }
    S.sph('head', '#f7f1e6', hr * 0.3, [0, hy + 1.18 * hr, -0.05 * hr]); S.sph('head', red, hr * 0.12, [0, hy + 1.2 * hr, -0.05 * hr + hr * 0.2]);
    // the drum-major baton in the right hand: along the forearm, silver with a red heart pompom
    const ha = -P.sx; S.cyl('elR', '#e9eaf0', 0.011 * H, 0.011 * H, 0.52 * H, [ha, P.shY - P.U - P.W - 0.17 * H, 0.0], [0, 0, 0], 8);
    S.sph('elR', RED, 0.02 * H, [ha, P.shY - P.U - P.W - 0.43 * H, 0]); S.heart('elR', RED, 0.085 * H, [ha, P.shY - P.U - P.W - 0.52 * H, 0.0], [PI, 0, 0]);
  });
}

// =========================================================================================== pipers and drummers
const HAIR = ['#2b1d16', '#6a3a1e', '#b8651f', '#1a1412', '#8a8d95', '#d8b86a', '#4a2c1a', '#c8c0b0', '#3a2a22', '#9b4a24', '#222831'];
const KILT = [['#1b2a5a', '#2a7a4a', '#c8333a'], ['#1b2a5a', '#c8333a', '#e8d27a'], ['#1b2a5a', '#2a7a4a', '#e8d27a'], ['#1f5a3a', '#1b2a5a', '#c8333a'], ['#1b2a5a', '#7a2a8a', '#ccc'], ['#7a1e2e', '#1b2a5a', '#e8d27a'], ['#1b2a5a', '#2a7a4a', '#c8333a'], ['#1b2a5a', '#c8333a', '#ccc'], ['#4a2f6e', '#1b2a5a', '#e8d27a'], ['#1b2a5a', '#2a7a4a', '#e8d27a'], ['#1b2a5a', '#c8333a', '#2a7a4a']];
export const PIPER_SPEC = (i) => {
  const hs = [1.22, 1.34, 1.17, 1.40, 1.28, 1.24, 1.37, 1.15, 1.31, 1.26, 1.20][i];
  const build = [0.9, 1.0, 1.25, 0.85, 1.1, 1.3, 0.95, 1.2, 0.88, 1.05, 1.15][i];
  const skinI = [1, 3, 0, 4, 2, 5, 1, 2, 3, 0, 4][i];
  const hairStyle = ['short', 'curly', 'bald', 'long', 'short', 'ponytail', 'curly', 'bald', 'long', 'short', 'ponytail'][i];
  const beard = ['none', 'mustache', 'beard', 'none', 'mustache', 'none', 'beard', 'none', 'mustache', 'none', 'beard'][i];
  const coat = ['#8c1f2f', '#1f4d6a', '#2d5a3a', '#4a3f6a', '#a0342a', '#2a3a70', '#6a3a1e', '#1f5f5a', '#7a2a5a', '#3a4a5a', '#8c5a1f'][i];
  const plume = ['#ffffff', '#e0353a', '#ffffff', '#4a90e0', '#ffd23c', '#ffffff', '#e0353a', '#ffffff', '#4a90e0', '#e0353a', '#ffffff'][i];
  const eyeK = [1, 1.1, 0.95, 1.05, 1, 1.15, 0.92, 1.08, 1, 1.12, 0.96][i];
  return { H: hs, build, skin: SKIN6[skinI], hairStyle, beard, coat, plume, hair: HAIR[i], kilt: KILT[i], eyeK, cap: ['#1c1d2a', '#2a2433', '#1c1d2a', '#2f2a22', '#1c1d2a', '#26303f', '#1c1d2a', '#2a2433', '#2f2a22', '#1c1d2a', '#26303f'][i] };
};
export function makePiper(i) {
  const q = PIPER_SPEC(i); const H = q.H;
  const spec = { name: 'Piper' + (i + 1), H, prop: { headR: 0.165, hipY: 0.37, torsoW: 0.13 * q.build, torsoD: 0.105 * (0.9 + 0.1 * q.build), U: 0.16, W: 0.15, handR: 0.05 }, face: { iris: ['#3a2414', '#2a3a58', '#2a5a3a', '#4a2a14'][i % 4], er: 0.2 * q.eyeK, es: 0.36 + 0.02 * (i % 3), my: -0.4, mw: 0.19 + 0.015 * (i % 3) } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso; const kilt = q.kilt;
    baseBody(S, P, { skin: q.skin, hair: q.hair, torso: q.coat, sleeve: q.coat, cuff: '#f4efe6', pants: kilt[0], legs: '#f2efe8', boot: '#2a2220', hand: q.skin, armR: 0.037, legR: 0.043, footR: 0.056, cheek: 0.2, nose: 0.12 + 0.015 * (i % 3), hipW: 1.2 });
    // kilt: navy cone with tartan stripes (cylinder slices and rings), sporran
    const kt = P.hipY + 0.07 * H, kb = P.hipY - 0.16 * H; const kr = T.rx * 1.35, kr2 = T.rx * 1.7; const kh = kt - kb; const kz = T.rz / T.rx * 1.05;
    S.cyl('hip', kilt[0], kr, kr2, kh, [0, (kt + kb) / 2, 0], [0, 0, 0], 28, [1, 1, kz]);
    for (let k = 0; k < 10; k++) { const th = k / 10 * PI * 2 + 0.2; S.cylArc('hip', k % 2 ? kilt[1] : kilt[2], kr * 1.012, kr2 * 1.012, kh * 0.998, [0, (kt + kb) / 2, 0], th, 0.1 + 0.06 * (k % 3), [0, 0, 0], 4); }
    for (const [f, c] of [[0.25, kilt[2]], [0.6, kilt[1]]]) S.tor('hip', c, kr + (kr2 - kr) * (1 - f), 0.008 * H, [0, kb + kh * f, 0], [PI / 2, 0, 0], PI * 2, [1, kz, 1]);
    S.cyl('hip', '#e8dcc2', kr * 1.02, kr2 * 1.02, 0.014 * H, [0, kb + 0.006 * H, 0], [0, 0, 0], 28, [1, 1, kz]);
    S.sph('hip', '#5a3a22', 0.045 * H, [0, kt - 0.085 * H, T.rz * 1.5], [1, 1.25, 0.7]); S.sph('hip', '#f4efe6', 0.03 * H, [0, kt - 0.045 * H, T.rz * 1.5 + 0.012 * H], [1.2, 0.7, 0.8]);
    // tunic: gold buttons, belt, cross belt, heart
    torsoRing(S, P, 'spine', '#2a2220', P.hipY + 0.05 * H, 0.011 * H);
    for (const y of [0.45, 0.1, -0.25]) S.sph('spine', '#ffd34d', 0.012 * H, [0, T.cy + y * T.ry, sqrt(1 - y * y) * T.rz + 0.003]);
    heartBadge(S, P, 'spine', -0.065 * H, T.cy + 0.38 * T.ry, 0.05 * H);
    S.tor('head', '#f4efe6', 0.052 * H, 0.012 * H, [0, P.neckY + 0.0, 0.0], [PI / 2, 0, 0]);
    // hair and face extras
    const hs = q.hairStyle;
    if (hs === 'short' || hs === 'long' || hs === 'ponytail') S.sph('head', q.hair, hr * 1.04, [0, hy + 0.06 * hr, -0.13 * hr], [1.02, 0.98, 1]);
    if (hs === 'curly') for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; S.sph('head', q.hair, hr * 0.22, [cos(a) * hr * 0.92, hy + 0.02 * hr + (k % 3) * hr * 0.12, sin(a) * hr * 0.6 - 0.2 * hr]); }
    if (hs === 'long') for (const s of [-1, 1]) S.link('head', q.hair, hr * 0.17, [s * hr * 0.95, hy + 0.1 * hr, -0.1 * hr], [s * hr * 0.9, hy - 0.8 * hr, -0.2 * hr]);
    if (hs === 'ponytail') { S.link('head', q.hair, hr * 0.15, [0, hy + 0.1 * hr, -hr * 0.95], [0, hy - 0.6 * hr, -hr * 1.15]); S.sph('head', RED, hr * 0.1, [0, hy + 0.02 * hr, -hr * 0.97]); }
    if (q.beard === 'mustache') S.link('head', q.hair, hr * 0.06, [-hr * 0.2, hy - 0.2 * hr, zSkull(P, {}, 0.2 * hr, -0.2 * hr) + 0.02 * hr], [hr * 0.2, hy - 0.2 * hr, zSkull(P, {}, 0.2 * hr, -0.2 * hr) + 0.02 * hr]);
    if (q.beard === 'beard') { S.sph('head', q.hair, hr * 0.62, [0, hy - 0.52 * hr, hr * 0.28], [1.0, 0.7, 0.85]); }
    // the tall plumed cap (feather bonnet) with chin strap
    S.cyl('head', q.cap, hr * 0.9, hr * 1.0, hr * 0.42, [0, hy + 0.55 * hr, -0.03 * hr], [0, 0, 0], 24); S.cyl('head', q.cap, hr * 0.96, hr * 1.02, 0.1 * hr, [0, hy + 0.34 * hr, -0.03 * hr], [0, 0, 0], 24);
    S.cyl('head', kilt[2], hr * 1.03, hr * 1.03, 0.06 * hr, [0, hy + 0.4 * hr, -0.03 * hr], [0, 0, 0], 24);
    S.sph('head', q.cap, hr * 0.9, [0, hy + 0.78 * hr, -0.03 * hr], [1, 0.6, 1]);
    S.link('head', q.plume, 0.1 * hr, [0, hy + 0.9 * hr, -0.1 * hr], [0.06 * hr, hy + 2.1 * hr, -0.2 * hr], 0.02 * hr); S.sph('head', q.plume, 0.2 * hr, [0.06 * hr, hy + 2.1 * hr, -0.2 * hr], [0.8, 1.6, 0.8]);
    S.sph('head', '#ffd34d', 0.11 * hr, [0, hy + 0.7 * hr, hr * 0.9]);
    // the fife: held at the lips on the left side, pointing 35 degrees down and forward-left, heart tassel at the end
    const mz = zSkull(P, {}, 0, -0.4 * hr), my = hy + (-0.4 * hr + 0.2 * hr * 0.55 + 0.0); const lip = [0, hy - 0.37 * hr, mz + 0.02 * hr]; const dir = [0.8, -0.58, 0.32]; const dl = Math.hypot(...dir); const fl = 0.3 * H * 0.9 + 0.1;
    S.bone('fife', 'head', lip); const end = [lip[0] + dir[0] / dl * fl, lip[1] + dir[1] / dl * fl, lip[2] + dir[2] / dl * fl];
    S.link('fife', '#f1d9a0', 0.017 * H, lip, end); for (const f of [0.3, 0.55, 0.8]) { const p = [lip[0] + (end[0] - lip[0]) * f, lip[1] + (end[1] - lip[1]) * f, lip[2] + (end[2] - lip[2]) * f]; S.sph('fife', '#6a4a2a', 0.0125 * H, p); }
    S.link('fife', '#b8863a', 0.019 * H, lip, [lip[0] + dir[0] / dl * 0.025, lip[1] + dir[1] / dl * 0.025, lip[2] + dir[2] / dl * 0.025]);
    S.heart('fife', RED, 0.05 * H, [end[0], end[1] - 0.05 * H, end[2]], [0, 0.4, 0]); S.link('fife', '#b02a30', 0.003 * H, end, [end[0], end[1] - 0.03 * H, end[2]]);
    S.lipPt = lip; S.fifeDir = [dir[0] / dl, dir[1] / dl, dir[2] / dl]; S.fifeLen = fl;
  });
}
export const DRUMMER_SPEC = (i) => {
  const H = [1.24, 1.12, 1.30, 1.18, 1.35, 1.10, 1.27, 1.21, 1.33, 1.15, 1.26, 1.19][i];
  const build = [1.0, 1.25, 0.88, 1.1, 0.95, 1.3, 0.9, 1.18, 1.02, 1.28, 0.86, 1.08][i];
  const skinI = [2, 0, 4, 1, 3, 5, 2, 4, 0, 3, 5, 1][i];
  const hairStyle = ['short', 'curly', 'short', 'ponytail', 'bald', 'curly', 'long', 'short', 'ponytail', 'bald', 'short', 'curly'][i];
  const beard = ['none', 'none', 'mustache', 'none', 'beard', 'none', 'none', 'mustache', 'none', 'beard', 'none', 'none'][i];
  const red = i % 2 === 0;
  return { H, build, skin: SKIN6[skinI], hairStyle, beard, red, coat: red ? '#d8303c' : '#2a56c8', trim: red ? '#ffd34d' : '#ffd34d', hair: HAIR[(i * 3 + 1) % 11], shako: red ? '#1f2c66' : '#7a1c26', eyeK: [1, 1.1, 0.95, 1.05, 1, 1.15, 0.92, 1.08, 1, 1.12, 0.96, 1.02][i] };
};
export function makeDrummer(i) {
  const q = DRUMMER_SPEC(i); const H = q.H;
  const spec = { name: 'Drummer' + (i + 1), H, sticks: true, prop: { headR: 0.17, hipY: 0.38, torsoW: 0.125 * q.build, torsoD: 0.105 * (0.9 + 0.1 * q.build), U: 0.165, W: 0.155, handR: 0.048 }, face: { iris: ['#3a2414', '#2a3a58', '#2a5a3a', '#4a2a14'][i % 4], er: 0.205 * q.eyeK, es: 0.36 + 0.02 * (i % 3), my: -0.4, mw: 0.19 + 0.015 * (i % 3) } };
  return new Figure(spec, (S, P) => {
    const hr = P.hr, hy = P.headC, T = P.torso; const white = '#f2f2f6';
    baseBody(S, P, { skin: q.skin, hair: q.hair, torso: q.coat, sleeve: q.coat, cuff: q.trim, pants: white, legs: white, boot: '#241e1c', hand: q.skin, armR: 0.038, legR: 0.043, footR: 0.056, cheek: 0.2, nose: 0.12 + 0.015 * (i % 3), hipW: 1.1 });
    S.cone('hip', q.coat, T.rx * 1.12, 0.1 * H, [0, P.hipY + 0.0 * H, 0], [0, 0, 0], 22, [1, 1, T.rz / T.rx * 1.05]);
    torsoRing(S, P, 'spine', '#2a2220', P.hipY + 0.05 * H, 0.011 * H); torsoRing(S, P, 'spine', q.trim, T.cy + 0.72 * T.ry, 0.009 * H);
    for (const y of [0.5, 0.15, -0.2]) S.sph('spine', '#ffd34d', 0.012 * H, [0.025 * H, T.cy + y * T.ry, sqrt(1 - y * y) * T.rz + 0.003]);
    for (const y of [0.62, 0.3]) S.box('spine', q.trim, [0.1 * H, 0.008 * H, 0.006 * H], [0, T.cy + y * T.ry, sqrt(1 - y * y) * T.rz + 0.003]);
    for (const s of [-1, 1]) S.sph('sh' + (s > 0 ? 'L' : 'R'), q.trim, 0.04 * H, [s * P.sx, P.shY + 0.012 * H, 0], [1.2, 0.5, 1.1]);
    heartBadge(S, P, 'spine', -0.07 * H, T.cy + 0.45 * T.ry, 0.05 * H);
    // hair and face extras
    const hs = q.hairStyle; if (hs !== 'bald') S.sph('head', q.hair, hr * 1.04, [0, hy + 0.05 * hr, -0.13 * hr], [1.02, 0.98, 1]);
    if (hs === 'curly') for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; S.sph('head', q.hair, hr * 0.22, [cos(a) * hr * 0.92, hy + 0.02 * hr + (k % 3) * hr * 0.12, sin(a) * hr * 0.6 - 0.2 * hr]); }
    if (hs === 'long') for (const s of [-1, 1]) S.link('head', q.hair, hr * 0.17, [s * hr * 0.95, hy + 0.1 * hr, -0.1 * hr], [s * hr * 0.9, hy - 0.8 * hr, -0.2 * hr]);
    if (hs === 'ponytail') { S.link('head', q.hair, hr * 0.15, [0, hy + 0.1 * hr, -hr * 0.95], [0, hy - 0.6 * hr, -hr * 1.15]); S.sph('head', RED, hr * 0.1, [0, hy + 0.02 * hr, -hr * 0.97]); }
    if (q.beard === 'mustache') S.link('head', q.hair, hr * 0.06, [-hr * 0.2, hy - 0.2 * hr, zSkull(P, {}, 0.2 * hr, -0.2 * hr) + 0.02 * hr], [hr * 0.2, hy - 0.2 * hr, zSkull(P, {}, 0.2 * hr, -0.2 * hr) + 0.02 * hr]);
    if (q.beard === 'beard') S.sph('head', q.hair, hr * 0.62, [0, hy - 0.52 * hr, hr * 0.28], [1.0, 0.7, 0.85]);
    // shako: tall cylinder, gold band and plate, visor, pompom
    S.cyl('head', q.shako, hr * 0.84, hr * 0.94, hr * 0.95, [0, hy + 0.82 * hr, -0.03 * hr], [0, 0, 0], 24); S.cyl('head', q.trim, hr * 0.96, hr * 0.96, 0.1 * hr, [0, hy + 0.42 * hr, -0.03 * hr], [0, 0, 0], 24);
    S.cyl('head', q.shako, hr * 0.88, hr * 0.88, 0.04 * hr, [0, hy + 1.31 * hr, -0.03 * hr], [0, 0, 0], 24); S.cyl('head', q.trim, hr * 0.9, hr * 0.9, 0.05 * hr, [0, hy + 1.28 * hr, -0.03 * hr], [0, 0, 0], 24);
    S.sph('head', q.shako, hr * 0.8, [0, hy + 0.5 * hr, hr * 0.42], [1.2, 0.12, 0.7]); S.sph('head', q.trim, hr * 0.17, [0, hy + 0.82 * hr, hr * 0.9], [1, 1.2, 0.5]); S.link('head', '#ffffff', 0.045 * hr, [0, hy + 1.3 * hr, -0.03 * hr], [0, hy + 1.65 * hr, -0.03 * hr]); S.sph('head', q.red ? '#ffffff' : RED, 0.2 * hr, [0, hy + 1.72 * hr, -0.03 * hr]);
    // the drum: slung on the front, tilted, with hoops and lacing; head faces up and forward
    const dr = 0.115 * H, dh = 0.1 * H; const dc = [0, P.hipY + 0.1 * H, 0.2 * H]; const tilt = 0.5; // pitch of the head plane toward the player's front-up
    S.cyl('spine', q.red ? '#2a56c8' : '#d8303c', dr, dr, dh, dc, [tilt, 0, 0], 28); S.cyl('spine', '#f9f4e6', dr * 0.99, dr * 0.99, 0.012 * H, [dc[0], dc[1] + cos(tilt) * dh * 0.5, dc[2] - sin(tilt) * dh * -0.5], [tilt, 0, 0], 28);
    for (const sg of [-1, 1]) S.cyl('spine', '#ffd34d', dr * 1.03, dr * 1.03, 0.012 * H, [dc[0], dc[1] + cos(tilt) * dh * 0.5 * sg, dc[2] - sin(tilt) * dh * 0.5 * sg * -1], [tilt, 0, 0], 28);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; const lx = cos(a) * dr * 1.0, lz = sin(a) * dr * 1.0; const ly = 0; const yy = ly * cos(tilt) - lz * sin(tilt), zz = ly * sin(tilt) + lz * cos(tilt); S.link('spine', '#fff4d6', 0.004 * H, [dc[0] + lx, dc[1] + yy - 0.4 * dh * cos(tilt), dc[2] + zz], [dc[0] + lx * 0.9, dc[1] + yy + 0.4 * dh * cos(tilt), dc[2] + zz * 0.9]); }
    S.tor('spine', '#fff4d6', T.rx * 1.05, 0.009 * H, [0, P.shY + 0.0 * H, 0.0], [0, 0, 0.0], PI, [1, 1, 1]); // cross strap
    S.link('spine', '#f4efe6', 0.011 * H, [-P.sx * 0.9, P.shY - 0.01 * H, T.rz * 0.5], [dc[0] - dr * 0.8, dc[1] + 0.03 * H, dc[2] - 0.0]); S.link('spine', '#f4efe6', 0.011 * H, [P.sx * 0.9, P.shY - 0.01 * H, T.rz * 0.5], [dc[0] + dr * 0.8, dc[1] + 0.03 * H, dc[2] - 0.0]);
    S.drum = { c: dc, r: dr, h: dh, tilt };
    // sticks (child bones of the forearms; the grip is the bone origin, the tip 0.26 m below it)
    for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1; const g = [s * P.sx, P.shY - P.U - P.W, 0]; S.cyl('stk' + n, '#ecd49a', 0.0075 * H * 1.0, 0.0105 * H, 0.31 * H * 0.9, [g[0], g[1] - 0.095 * H * 1.0, g[2]]); S.sph('stk' + n, '#ecd49a', 0.017 * H, [g[0], g[1] - 0.235 * H * 1.0, g[2]]); S.sph('stk' + n, '#ecd49a', 0.011 * H, [g[0], g[1] + 0.045 * H, g[2]]); }
    S.stickTip = 0.235 * H + 0.017 * H;
  });
}
