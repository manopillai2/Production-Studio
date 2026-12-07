// Santa9 village: nine distinct houses (PLAN-V7 "Village + plaza") and a far row of hazed silhouettes, all batched.
// Each builder takes a Frame (local x east, z toward the camera = the front) and returns its footprint.
import * as THREE from 'three';
import { Frame, rnd, col } from './Santa9Set-batch.js';

const { PI, sin, cos, abs, min, max } = Math;
const WARM = '#FFD27A';

/** lit window with white (or given) trim, cross bars and a snowy sill */
function win(F, x, y, z, w, h, trim = '#FFF0D6', glow = WARM, bars = true) {
  F.box('lit', glow, w, h, 0.03, x, y, z);
  for (const [bx, by, bw, bh] of [[0, h / 2, w + 0.1, 0.05], [0, -h / 2, w + 0.1, 0.05], [-w / 2, 0, 0.05, h], [w / 2, 0, 0.05, h]]) F.box('matte', trim, bw, bh, 0.06, x + bx, y + by, z + 0.015);
  if (bars) { F.box('matte', trim, 0.025, h, 0.05, x, y, z + 0.02); F.box('matte', trim, w, 0.025, 0.05, x, y + h * 0.1, z + 0.02); }
  F.box('snow', '#EAF1FF', w + 0.18, 0.06, 0.14, x, y - h / 2 - 0.04, z + 0.06);
}
function door(F, x, w, h, color, z, knob = true) { F.box('matte', color, w, h, 0.07, x, h / 2, z); if (knob) F.sph('gold', '#F2C250', 0.03, x + w * 0.32, h * 0.48, z + 0.06, 1, 1, 1, 8); F.box('snow', '#EAF1FF', w + 0.3, 0.07, 0.3, x, 0.05, z + 0.18); }
function wreath(F, x, y, z, r = 0.12) { F.add(new THREE.TorusGeometry(r, r * 0.3, 8, 20), 'matte', '#1F7A48', x, y, z); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; F.sph('glossy', i % 3 ? '#D9283F' : '#F4C04A', r * 0.13, x + cos(a) * r, y + sin(a) * r, z + r * 0.25, 1, 1, 1, 6); } F.sph('matte', '#D9283F', r * 0.3, x, y - r, z + r * 0.3, 1.6, 0.8, 0.5, 6); }
function chimney(F, x, y, z, color = '#9A4A3A', h = 0.6) { F.box('matte', color, 0.3, h, 0.3, x, y + h / 2, z); F.box('matte', '#6E342C', 0.38, 0.09, 0.38, x, y + h, z); F.sph('snow', '#EAF1FF', 0.17, x, y + h + 0.07, z, 1.2, 0.5, 1.2, 8); }
function lantern(F, x, y, z) { F.box('lit', '#FFD982', 0.13, 0.19, 0.13, x, y, z); F.cone('matte', '#2B3550', 0.12, 0.1, x, y + 0.14, z, 4, PI / 4); F.box('matte', '#2B3550', 0.02, 0.1, 0.02, x, y + 0.22, z); }
const icicles = (F, w, y, z, n) => { for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n); const l = 0.06 + 0.14 * rnd(i, 21) ** 2; const g = new THREE.ConeGeometry(0.016, l, 5); g.rotateX(PI); F.add(g, 'snow', '#E6F2FF', x, y - l / 2, z); } };
const fp = (x, z, hw, hd, ry, top, name) => ({ x, z, hw, hd, ry, top, name });

/** H1 blue gingerbread cottage, white scalloped trim, steep red roof, round attic window */
function h1(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 2.3, d = 1.7, h = 1.7;
  F.box('matte', '#E6DAC4', w + 0.12, 0.26, d + 0.12, 0, 0.13, 0);
  F.box('matte', '#8FB7E0', w, h, d, 0, h / 2 + 0.05, 0);
  for (let i = 0; i < 13; i++) { const cx = -w / 2 + 0.09 + i * ((w - 0.18) / 12); F.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14, 1, false, 0, PI), 'matte', '#FFFFFF', cx, h - 0.08, d / 2 + 0.03, PI / 2, 0, PI); }
  F.box('matte', '#FFFFFF', w + 0.04, 0.07, 0.06, 0, h + 0.0, d / 2 + 0.03);
  for (const s of [-1, 1]) F.box('matte', '#FFFFFF', 0.1, h, 0.1, s * (w / 2), h / 2 + 0.05, d / 2);
  F.gable('matte', '#8FB7E0', w, d - 0.1, 1.55, 0, h + 0.05, 0); F.roof('matte', '#B5363A', 1, w, d, 1.55, 0, h + 0.05, 0);
  F.cyl('lit', WARM, 0.17, 0.17, 0.03, 0, h + 0.55, d / 2 + 0.04, 18, PI / 2); F.add(new THREE.TorusGeometry(0.18, 0.03, 8, 22), 'matte', '#FFFFFF', 0, h + 0.55, d / 2 + 0.05);
  win(F, -0.62, 1.05, d / 2 + 0.02, 0.44, 0.52, '#FFFFFF'); win(F, 0.78, 1.05, d / 2 + 0.02, 0.44, 0.52, '#FFFFFF');
  door(F, 0.08, 0.46, 1.0, '#B5363A', d / 2 + 0.02); wreath(F, 0.08, 0.9, d / 2 + 0.07, 0.1);
  chimney(F, w * 0.28, h + 0.9, -0.2, '#B5363A', 0.7); icicles(F, w, h + 0.05, d / 2 + 0.16, 14);
  for (let i = 0; i < 7; i++) F.sph('glossy', ['#FFFFFF', '#E8447A', '#F2B22E'][i % 3], 0.045, -w / 2 + 0.2 + i * 0.32, 0.38, d / 2 + 0.05, 1, 1, 0.6, 8); // candy dots on the base
  return fp(x, z, w / 2 + 0.1, d / 2 + 0.1, ry, h + 1.6, 'H1');
}
/** H2 half-timbered two-storey, cream with brown beams, slate roof, two chimneys */
function h2(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 2.3, d = 1.8, h1_ = 1.5, h2_ = 1.3; const wc = '#F1E3C6', beam = '#5A3A28';
  F.box('matte', '#8E8AA6', w + 0.1, 0.24, d + 0.1, 0, 0.12, 0); F.box('matte', wc, w, h1_, d, 0, 0.24 + h1_ / 2 - 0.12, 0);
  F.box('matte', wc, w + 0.22, h2_, d + 0.22, 0, 0.12 + h1_ + h2_ / 2, 0); // jettied upper storey
  for (const [lo, hi, ww, dd, zz] of [[0.12, 0.12 + h1_, w, d, d / 2 + 0.01], [0.12 + h1_, 0.12 + h1_ + h2_, w + 0.22, d + 0.22, (d + 0.22) / 2 + 0.01]]) {
    const hh = hi - lo; for (let i = 0; i <= 5; i++) F.box('matte', beam, 0.07, hh, 0.05, -ww / 2 + 0.04 + i * ((ww - 0.08) / 5), lo + hh / 2, zz);
    F.box('matte', beam, ww, 0.08, 0.06, 0, lo + 0.04, zz); F.box('matte', beam, ww, 0.08, 0.06, 0, hi - 0.04, zz);
    F.box('matte', beam, 0.9, 0.06, 0.05, -ww * 0.26, lo + hh / 2, zz, 0, 0, 0.7); F.box('matte', beam, 0.9, 0.06, 0.05, ww * 0.26, lo + hh / 2, zz, 0, 0, -0.7);
  }
  F.gable('matte', wc, w + 0.22, d + 0.12, 1.25, 0, 0.12 + h1_ + h2_, 0); F.roof('matte', '#4E5A72', 1, w + 0.22, d + 0.22, 1.25, 0, 0.12 + h1_ + h2_, 0);
  win(F, -0.62, 0.95, d / 2 + 0.03, 0.4, 0.5, '#5A3A28'); win(F, 0.85, 0.95, d / 2 + 0.03, 0.4, 0.5, '#5A3A28'); win(F, -0.62, 2.35, d / 2 + 0.14, 0.4, 0.5, '#5A3A28'); win(F, 0.62, 2.35, d / 2 + 0.14, 0.4, 0.5, '#5A3A28', '#FFB864');
  door(F, 0.1, 0.46, 1.0, '#7A3A2A', d / 2 + 0.02); chimney(F, -0.7, 3.0, -0.2, '#8A4A3A', 0.8); chimney(F, 0.8, 2.85, 0.1, '#7A3C30', 0.8); icicles(F, w + 0.22, 0.12 + h1_ + h2_, (d + 0.22) / 2 + 0.17, 14);
  return fp(x, z, w / 2 + 0.12, d / 2 + 0.15, ry, 4.1, 'H2');
}
/** H3 stone cottage, thick snow roof, green door, lantern */
function h3(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 2.4, d = 1.6, h = 1.55;
  F.box('matte', '#8D887F', w + 0.08, h + 0.1, d + 0.08, 0, h / 2, 0);
  for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { const sx = -w / 2 + 0.14 + i * ((w - 0.2) / 8) + (r % 2) * 0.12; const v = 0.9 + 0.2 * rnd(r * 9 + i, 3); F.box('matte', `#${[0x9A, 0x95, 0x8C].map((c) => Math.round(c * v).toString(16).padStart(2, '0')).join('')}`, 0.25, 0.19, 0.05, sx, 0.15 + r * 0.22, d / 2 + 0.04, 0, 0, (rnd(r, i) - 0.5) * 0.05); }
  F.gable('matte', '#8D887F', w, d - 0.1, 1.05, 0, h + 0.05, 0); F.roof('matte', '#5E5A68', 2.6, w, d, 1.05, 0, h + 0.05, 0, 0, 0.1);
  win(F, -0.65, 0.95, d / 2 + 0.07, 0.42, 0.5, '#E8E2D4'); win(F, 0.85, 0.95, d / 2 + 0.07, 0.4, 0.5, '#E8E2D4');
  door(F, 0.1, 0.5, 1.05, '#2E7D4F', d / 2 + 0.07); F.box('matte', '#E8E2D4', 0.64, 0.07, 0.08, 0.1, 1.1, d / 2 + 0.07); lantern(F, -0.28, 1.25, d / 2 + 0.2);
  chimney(F, 0.7, h + 0.8, -0.2, '#7A746C', 0.7);
  return fp(x, z, w / 2 + 0.1, d / 2 + 0.1, ry, h + 1.8, 'H3');
}
/** H4 gambrel barn-roof house, red with white trim and a loft door */
function h4(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 1.9, d = 1.2, h = 1.2;
  F.box('matte', '#8E8AA6', w + 0.08, 0.2, d + 0.08, 0, 0.1, 0); F.box('matte', '#A8322D', w, h, d, 0, h / 2 + 0.05, 0);
  for (const s of [-1, 1]) F.box('matte', '#FFFFFF', 0.08, h, 0.07, s * (w / 2), h / 2 + 0.05, d / 2); F.box('matte', '#FFFFFF', w, 0.07, 0.07, 0, h + 0.03, d / 2);
  // gambrel: lower steep slope + upper shallow slope, as a profile shape extruded along z
  const sh = new THREE.Shape(); const hw = w / 2 + 0.05; sh.moveTo(-hw, 0); sh.lineTo(-hw * 0.72, 0.55); sh.lineTo(0, 0.98); sh.lineTo(hw * 0.72, 0.55); sh.lineTo(hw, 0); sh.closePath();
  const gg = new THREE.ExtrudeGeometry(sh, { depth: d - 0.05, bevelEnabled: false }); gg.translate(0, 0, -(d - 0.05) / 2); F.add(gg, 'matte', '#A8322D', 0, h + 0.05, 0);
  for (const s of [-1, 1]) { const len1 = Math.hypot(hw * 0.28, 0.55), a1 = Math.atan2(0.55, hw * 0.28), len2 = Math.hypot(hw * 0.72, 0.43), a2 = Math.atan2(0.43, hw * 0.72);
    F.box('matte', '#4A2E26', len1 + 0.12, 0.08, d + 0.28, s * hw * 0.86, h + 0.05 + 0.27 + 0.03, 0, 0, 0, s * a1 * -1); F.box('matte', '#4A2E26', len2 + 0.12, 0.08, d + 0.28, s * hw * 0.36, h + 0.05 + 0.77 + 0.03, 0, 0, 0, -s * a2);
    F.box('snow', '#EAF1FF', len1 + 0.1, 0.11, d + 0.3, s * hw * 0.86 - s * 0.03, h + 0.05 + 0.27 + 0.1, 0, 0, 0, -s * a1); F.box('snow', '#EAF1FF', len2 + 0.1, 0.12, d + 0.3, s * hw * 0.36, h + 0.05 + 0.77 + 0.1, 0, 0, 0, -s * a2); }
  F.box('matte', '#FFFFFF', 0.4, 0.36, 0.07, 0, h + 0.5, d / 2 + 0.02); F.box('matte', '#6E3B2A', 0.34, 0.3, 0.05, 0, h + 0.5, d / 2 + 0.05); F.box('matte', '#FFFFFF', 0.4, 0.03, 0.06, 0, h + 0.5, d / 2 + 0.07, 0, 0, 0.78); F.box('matte', '#FFFFFF', 0.4, 0.03, 0.06, 0, h + 0.5, d / 2 + 0.07, 0, 0, -0.78);
  F.box('matte', '#FFFFFF', 0.64, 0.95, 0.07, -0.3, 0.55, d / 2 + 0.02); F.box('matte', '#8A2A28', 0.5, 0.88, 0.07, -0.3, 0.53, d / 2 + 0.04); F.box('matte', '#FFFFFF', 0.03, 0.88, 0.08, -0.3, 0.53, d / 2 + 0.06);
  win(F, 0.55, 0.78, d / 2 + 0.03, 0.4, 0.46, '#FFFFFF'); lantern(F, 0.05, 1.05, d / 2 + 0.15);
  F.box('snow', '#EAF1FF', 1.1, 0.07, 0.3, -0.3, 0.08, d / 2 + 0.2); chimney(F, 0.6, h + 0.95, -0.2, '#6E2E2A', 0.5);
  return fp(x, z, w / 2 + 0.1, d / 2 + 0.1, ry, h + 1.1, 'H4');
}
/** H5 ochre townhouse with a round tower (r 0.7, h 5.5), green cone roof, weathervane and rainbow lights */
function h5(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 2.0, d = 1.5, h = 2.4; const rainbow = ['#FF5B5B', '#FFA94A', '#FFE45A', '#6EE08C', '#5FB8FF', '#B58CFF'];
  F.box('matte', '#8E8AA6', w + 0.1, 0.24, d + 0.1, 0, 0.12, 0); F.box('matte', '#E5B85C', w, h, d, 0, h / 2, 0);
  F.gable('matte', '#E5B85C', w, d - 0.1, 0.95, 0, h, 0); F.roof('matte', '#6E3A4A', 1, w, d, 0.95, 0, h, 0);
  // the round tower on the east side
  const tx = w / 2 + 0.3, tz = -0.1; F.cyl('matte', '#E9C46E', 0.7, 0.72, 5.5, tx, 2.75, tz, 24); F.cyl('matte', '#B98A3A', 0.74, 0.74, 0.1, tx, 0.9, tz, 24); F.cyl('matte', '#B98A3A', 0.74, 0.74, 0.1, tx, 2.9, tz, 24); F.cyl('matte', '#B98A3A', 0.74, 0.74, 0.1, tx, 4.6, tz, 24);
  F.cone('matte', '#2F6B4F', 0.95, 1.55, tx, 6.25, tz, 24); F.cone('snow', '#EAF1FF', 0.55, 0.5, tx, 6.7, tz, 18); F.cyl('gold', '#F2C250', 0.012, 0.012, 0.55, tx, 7.3, tz, 6); F.box('gold', '#F2C250', 0.3, 0.08, 0.02, tx + 0.1, 7.45, tz, 0); F.cone('gold', '#F2C250', 0.05, 0.12, tx + 0.28, 7.45, tz, 3, -PI / 2); F.sph('gold', '#F2C250', 0.04, tx, 7.1, tz);
  for (const [yy, a] of [[1.7, 0.5], [3.4, 0.2], [5.0, -0.2]]) { const ax = tx + sin(a) * 0.7, az = tz + cos(a) * 0.7; F.add(new THREE.PlaneGeometry(0.3, 0.42), 'lit', yy > 3 ? '#FFC877' : WARM, ax, yy, az + 0.02, 0, a, 0); F.add(new THREE.TorusGeometry(0.2, 0.03, 6, 20, PI), 'matte', '#6E3A4A', ax, yy + 0.2, az + 0.03, 0, a, 0); }
  // rainbow lights along the eave and the tower rim
  for (let i = 0; i < 18; i++) F.sph('lit', rainbow[i % 6], 0.04, -w / 2 + 0.06 + i * ((w - 0.12) / 17), h - 0.06 + 0.04 * sin(i * 1.3), d / 2 + 0.09, 1, 1, 1, 6);
  for (let i = 0; i < 14; i++) { const a = -PI / 2 + i / 13 * PI; F.sph('lit', rainbow[(i + 2) % 6], 0.04, tx + sin(a) * 0.73, 3.0, tz + cos(a) * 0.73, 1, 1, 1, 6); }
  win(F, -0.5, 1.05, d / 2 + 0.03, 0.42, 0.52, '#FFF0D6'); win(F, 0.45, 1.05, d / 2 + 0.03, 0.42, 0.52, '#FFF0D6'); win(F, -0.05, 1.95, d / 2 + 0.03, 0.4, 0.3, '#FFF0D6', '#FFB864');
  door(F, -0.05, 0.46, 1.0, '#7A3A2A', d / 2 + 0.02, false); chimney(F, -0.6, h + 0.6, -0.2, '#8A4A3A', 0.6);
  return { ...fp(x + 0.5 * cos(ry), z - 0.5 * sin(ry), 1.55, 0.85, ry, 7.5, 'H5'), tower: { r: 0.7, h: 5.5 } };
}
/** H6 cocoa shop: striped awning, warm display window, a cup sign (no lettering) */
function h6(B, x, z, ry, extra) {
  const F = new Frame(B, x, z, ry); const w = 2.1, d = 1.5, h = 1.6;
  F.box('matte', '#8E8AA6', w + 0.1, 0.24, d + 0.1, 0, 0.12, 0); F.box('matte', '#8A5A3E', w, h, d, 0, h / 2 + 0.05, 0);
  F.box('lit', '#FFC970', 1.2, 0.8, 0.03, -0.1, 0.95, d / 2 + 0.02); for (const [bx, by, bw, bh] of [[-0.1, 1.37, 1.3, 0.07], [-0.1, 0.53, 1.3, 0.07], [-0.74, 0.95, 0.07, 0.9], [0.54, 0.95, 0.07, 0.9], [-0.1, 0.95, 0.03, 0.8]]) F.box('matte', '#FFF0D6', bw, bh, 0.08, bx, by, d / 2 + 0.03);
  for (let i = 0; i < 4; i++) { F.box('matte', '#E8E0D0', 0.1, 0.12, 0.1, -0.5 + i * 0.28, 0.65, d / 2 + 0.08); F.box('glossy', ['#D9283F', '#F4C04A', '#6B4226', '#E78AB0'][i], 0.12, 0.1, 0.1, -0.5 + i * 0.28, 0.76, d / 2 + 0.08); }
  F.box('snow', '#EAF1FF', 1.4, 0.07, 0.3, -0.1, 0.47, d / 2 + 0.12);
  for (let i = 0; i < 9; i++) F.box('matte', i % 2 ? '#FFF6E8' : '#D9283F', 0.24, 0.05, 0.42, -w / 2 + 0.22 + i * ((w - 0.2) / 8.2), 1.62 - 0.0, d / 2 + 0.2, 0, 0.5, 0); // awning slats
  for (let i = 0; i < 9; i++) F.add(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 12, 1, false, 0, PI), 'matte', i % 2 ? '#FFF6E8' : '#D9283F', -w / 2 + 0.22 + i * ((w - 0.2) / 8.2), 1.52, d / 2 + 0.4, PI / 2, 0, PI);
  F.gable('matte', '#8A5A3E', w, d - 0.1, 0.8, 0, h + 0.05, 0); F.roof('matte', '#5A3560', 1.4, w, d, 0.8, 0, h + 0.05, 0);
  door(F, 0.75, 0.4, 1.0, '#4A2A1E', d / 2 + 0.02); chimney(F, -0.6, h + 0.7, -0.1, '#7A3C30', 0.6);
  // hanging cup sign: bracket, white cup with a handle, a small heart; steam is added by the update (a sprite in the extra list)
  F.box('matte', '#2B3550', 0.4, 0.03, 0.03, w / 2 + 0.15, 1.35, d / 2 + 0.05); F.box('matte', '#2B3550', 0.03, 0.4, 0.03, w / 2 - 0.04, 1.2, d / 2 + 0.05);
  F.cyl('glossy', '#FFF6E8', 0.12, 0.085, 0.17, w / 2 + 0.3, 1.14, d / 2 + 0.08, 14); F.add(new THREE.TorusGeometry(0.055, 0.015, 6, 12), 'glossy', '#FFF6E8', w / 2 + 0.4, 1.14, d / 2 + 0.08); F.cyl('matte', '#5A3220', 0.1, 0.1, 0.01, w / 2 + 0.3, 1.225, d / 2 + 0.08, 14);
  F.sph('matte', '#D9283F', 0.035, w / 2 + 0.27, 1.14, d / 2 + 0.2, 1, 1, 0.5, 8); F.sph('matte', '#D9283F', 0.035, w / 2 + 0.33, 1.14, d / 2 + 0.2, 1, 1, 0.5, 8);
  extra.steam = F.w(w / 2 + 0.3, 1.38, d / 2 + 0.08);
  return fp(x, z, w / 2 + 0.2, d / 2 + 0.2, ry, 3.2, 'H6');
}
/** H7 lavender A-frame chalet with a lit triangular window */
function h7(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 1.6, d = 1.8, rise = 2.5;
  F.box('matte', '#6E6A82', w + 0.1, 0.2, d + 0.1, 0, 0.1, 0);
  F.gable('matte', '#A89BD6', w, d, rise, 0, 0.18, 0); F.roof('matte', '#7B6CB5', 2.2, w, d, rise, 0, 0.18, 0, 0, 0.12);
  const tri = new THREE.Shape(); tri.moveTo(-0.5, 0); tri.lineTo(0, 1.35); tri.lineTo(0.5, 0); tri.closePath(); const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false }); F.add(tg, 'lit', '#FFD27A', 0, 0.55, d / 2 + 0.02);
  const tf = new THREE.Shape(); tf.moveTo(-0.58, 0); tf.lineTo(0, 1.55); tf.lineTo(0.58, 0); tf.lineTo(0.5, 0); tf.lineTo(0, 1.35); tf.lineTo(-0.5, 0); tf.closePath(); F.add(new THREE.ExtrudeGeometry(tf, { depth: 0.06, bevelEnabled: false }), 'matte', '#FFF0D6', 0, 0.54, d / 2 + 0.02);
  F.box('matte', '#FFF0D6', 0.04, 1.3, 0.06, 0, 1.2, d / 2 + 0.04); F.box('matte', '#FFF0D6', 0.8, 0.04, 0.06, 0, 1.05, d / 2 + 0.04);
  door(F, -0.85, 0.4, 0.95, '#5A3560', d / 2 + 0.02); F.box('matte', '#6E4A30', 0.9, 0.08, 0.5, 0.6, 0.5, d / 2 + 0.3); F.box('matte', '#6E4A30', 0.06, 0.5, 0.06, 1.0, 0.25, d / 2 + 0.5); F.box('snow', '#EAF1FF', 0.95, 0.07, 0.55, 0.6, 0.56, d / 2 + 0.3);
  lantern(F, -0.45, 1.2, d / 2 + 0.1);
  return fp(x, z, w / 2 + 0.1, d / 2 + 0.15, ry, rise + 0.3, 'H7');
}
/** H8 mint cottage with a plum hip roof */
function h8(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 2.2, d = 1.7, h = 1.45;
  F.box('matte', '#8E8AA6', w + 0.1, 0.22, d + 0.1, 0, 0.11, 0); F.box('matte', '#9FD8C0', w, h, d, 0, h / 2 + 0.05, 0);
  for (const s of [-1, 1]) F.box('matte', '#FFFFFF', 0.08, h, 0.08, s * (w / 2), h / 2 + 0.05, d / 2);
  // hip roof = four-sided pyramid scaled to the footprint
  F.add(new THREE.ConeGeometry(1, 1, 4), 'matte', '#6B3A5C', 0, h + 0.05 + 0.5 * 0.85, 0, 0, PI / 4, 0, (w + 0.5) / Math.SQRT2, 0.85, (d + 0.5) / Math.SQRT2);
  F.add(new THREE.ConeGeometry(1, 1, 4), 'snow', '#EAF1FF', 0, h + 0.05 + 0.5 * 0.85 + 0.075, 0, 0, PI / 4, 0, (w + 0.52) / Math.SQRT2 * 0.98, 0.85 * 0.98, (d + 0.52) / Math.SQRT2 * 0.98);
  win(F, -0.6, 0.95, d / 2 + 0.03, 0.45, 0.5, '#FFFFFF'); win(F, 0.85, 0.95, d / 2 + 0.03, 0.4, 0.5, '#FFFFFF'); door(F, 0.12, 0.48, 1.0, '#6B3A5C', d / 2 + 0.02); wreath(F, 0.12, 0.9, d / 2 + 0.07, 0.1);
  chimney(F, 0.55, h + 0.55, -0.15, '#8A6A7A', 0.5); icicles(F, w + 0.3, h + 0.06, d / 2 + 0.2, 14);
  return fp(x, z, w / 2 + 0.25, d / 2 + 0.25, ry, h + 1.2, 'H8');
}
/** H9 white chapel with a red door and a 7 m bell tower */
function h9(B, x, z, ry) {
  const F = new Frame(B, x, z, ry); const w = 1.8, d = 2.6, h = 1.9;
  F.box('matte', '#8E8AA6', w + 0.1, 0.22, d + 0.1, 0, 0.11, 0); F.box('matte', '#F6F2EC', w, h, d, 0, h / 2, 0);
  F.gable('matte', '#F6F2EC', w, d - 0.1, 1.0, 0, h, 0); F.roof('matte', '#5E5A78', 1.3, w, d, 1.0, 0, h, 0);
  door(F, 0, 0.7, 1.35, '#B8262E', d / 2 + 0.02, false); F.add(new THREE.CylinderGeometry(0.35, 0.35, 0.07, 14, 1, false, 0, PI), 'matte', '#B8262E', 0, 1.35, d / 2 + 0.02, PI / 2, 0, PI); F.box('matte', '#E0D8CC', 0.9, 0.06, 0.1, 0, 0.14, d / 2 + 0.1);
  F.cyl('lit', '#FFD27A', 0.16, 0.16, 0.03, 0, 1.62, d / 2 + 0.05, 16, PI / 2);
  for (const s of [-1, 1]) for (const zz of [-0.5, 0.5]) { F.add(new THREE.PlaneGeometry(0.28, 0.5), 'lit', WARM, s * (w / 2 + 0.02), 0.95, zz, 0, s * PI / 2, 0); F.add(new THREE.CircleGeometry(0.14, 12, 0, PI), 'lit', WARM, s * (w / 2 + 0.02), 1.2, zz, 0, s * PI / 2, 0); }
  // bell tower on the front: square 0.9, to 4.6 m, open belfry with a bell, spire to 7 m
  const tz = d / 2 - 0.1; F.box('matte', '#F6F2EC', 0.95, 4.6, 0.95, 0, 2.3, tz); for (const yy of [1.3, 2.6]) F.box('matte', '#D9D2C6', 1.0, 0.07, 1.0, 0, yy, tz);
  F.box('lit', '#FFD27A', 0.2, 0.4, 0.03, 0, 3.4, tz + 0.49); F.add(new THREE.CircleGeometry(0.1, 10, 0, PI), 'lit', '#FFD27A', 0, 3.6, tz + 0.49);
  F.box('matte', '#2A2438', 0.5, 0.7, 0.04, 0, 4.15, tz + 0.48); F.box('matte', '#F6F2EC', 0.12, 0.7, 0.96, -0.41, 4.2, tz); F.box('matte', '#F6F2EC', 0.12, 0.7, 0.96, 0.41, 4.2, tz); F.cyl('gold', '#F2C250', 0.14, 0.04, 0.3, 0, 4.2, tz, 12);
  F.cone('matte', '#5E5A78', 0.75, 2.1, 0, 5.95, tz, 4, PI / 4); F.cone('snow', '#EAF1FF', 0.4, 0.5, 0, 6.5, tz, 4, PI / 4); F.cyl('gold', '#F2C250', 0.012, 0.012, 0.6, 0, 7.0, tz, 6); F.box('gold', '#F2C250', 0.3, 0.03, 0.03, 0, 7.15, tz); F.box('gold', '#F2C250', 0.03, 0.2, 0.03, 0, 7.1, tz);
  return { ...fp(x, z, w / 2 + 0.1, d / 2 + 0.1, ry, 7.3, 'H9'), tower: { h: 7 } };
}

export const HOUSES = [
  { id: 'H1', at: [-14.0, -2.6], ry: 0.25, make: h1 }, { id: 'H2', at: [-5.4, -4.4], ry: 0.0, make: h2 }, { id: 'H3', at: [-0.1, -6.6], ry: 0.0, make: h3 },
  { id: 'H4', at: [5.3, -6.2], ry: -0.05, make: h4 }, { id: 'H5', at: [13.6, -5.4], ry: -0.3, make: h5 }, { id: 'H6', at: [14.2, -1.4], ry: -0.9, make: h6 },
  { id: 'H7', at: [-3.2, -4.6], ry: 0.0, make: h7 }, { id: 'H8', at: [7.8, -9.0], ry: 0.1, make: h8 }, { id: 'H9', at: [17.0, -3.5], ry: -0.5, make: h9 },
];
export function buildHouses(B) { const extra = {}; const list = HOUSES.map((h) => ({ id: h.id, ...h.make(B, h.at[0], h.at[1], h.ry, extra) })); return { list, extra }; }

/** Far row: eight hazed silhouettes (gable, tower, A-frame, two-storey) in two colours with warm windows, at z -12.5..-14. */
export function buildFarRow(B) {
  const cols = ['#7C86B8', '#9A8FC0']; const roofs = ['#5C6598', '#74699C']; const kinds = ['gable', 'tower', 'aframe', 'two', 'gable', 'two', 'tower', 'aframe'];
  const xs = [-17.5, -12.2, -7.0, -1.8, 3.6, 9.0, 14.2, 19.5];
  kinds.forEach((k, i) => {
    const x = xs[i] + (rnd(i, 61) - 0.5) * 1.2, z = -12.3 - 1.8 * rnd(i, 62), c = cols[i % 2], rc = roofs[i % 2]; const F = new Frame(B, x, z, (rnd(i, 63) - 0.5) * 0.3); const warm = ['#FFC77A', '#FFB864'];
    const w = 2.0 + rnd(i, 64) * 0.8;
    if (k === 'gable') { F.box('far', c, w, 1.7, 1.5, 0, 0.85, 0); F.gable('far', rc, w + 0.2, 1.7, 1.2, 0, 1.7, 0); F.box('far', warm[0], 0.4, 0.45, 0.04, -0.4, 0.95, 0.77); F.box('far', warm[1], 0.4, 0.45, 0.04, 0.5, 0.95, 0.77); }
    else if (k === 'tower') { F.box('far', c, w, 1.6, 1.4, 0, 0.8, 0); F.gable('far', rc, w + 0.2, 1.5, 1.0, 0, 1.6, 0); F.box('far', c, 0.9, 4.2, 0.9, w / 2 + 0.2, 2.1, 0); F.cone('far', rc, 0.75, 1.5, w / 2 + 0.2, 4.95, 0, 4, PI / 4); F.box('far', warm[0], 0.2, 0.4, 0.04, w / 2 + 0.2, 3.2, 0.47); }
    else if (k === 'aframe') { F.gable('far', rc, w, 1.6, 2.6, 0, 0, 0); F.box('far', warm[1], 0.5, 0.8, 0.04, 0, 0.9, 0.82); }
    else { F.box('far', c, w, 2.8, 1.4, 0, 1.4, 0); F.gable('far', rc, w + 0.2, 1.5, 1.1, 0, 2.8, 0); F.box('far', warm[0], 0.4, 0.45, 0.04, -0.4, 0.9, 0.72); F.box('far', warm[1], 0.4, 0.45, 0.04, 0.45, 2.0, 0.72); F.box('far', warm[0], 0.4, 0.45, 0.04, -0.4, 2.0, 0.72); }
  });
}
