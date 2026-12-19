// v2b-joseph: 12 fps stick-figure sheet of Joseph's walk from jwalk --sheet dumps (side view: forward/up in his heading frame;
// front view: sideways/up). Left limbs blue, right limbs red, trunk/head black. Writes a PPM; convert with ffmpeg to PNG.
//   node v2/measure/jstrip.mjs out.ppm t0 before.json after.json
import fs from 'node:fs';
const [out, t0s, ...files] = process.argv.slice(2); const t0 = +t0s; const N = 12, CW = 110, CH = 175, S = 95;
const rowsDef = []; for (const f of files) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); rowsDef.push({ d, view: 'side' }, { d, view: 'front' }); }
const W = N * CW, H = rowsDef.length * CH; const img = Buffer.alloc(W * H * 3, 255);
const px = (x, y, c) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const i = (Y * W + X) * 3; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; } };
const line = (a, b, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1; for (let i = 0; i <= n; i++) px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c); };
const K = [['Hips', 'Spine2', 0], ['Spine2', 'Neck', 0], ['Neck', 'Head', 0], ['Spine2', 'LeftArm', 1], ['LeftArm', 'LeftForeArm', 1], ['LeftForeArm', 'LeftHand', 1], ['Spine2', 'RightArm', 2], ['RightArm', 'RightForeArm', 2], ['RightForeArm', 'RightHand', 2],
  ['Hips', 'LeftUpLeg', 1], ['LeftUpLeg', 'LeftLeg', 1], ['LeftLeg', 'LeftFoot', 1], ['LeftFoot', 'LeftToeBase', 1], ['Hips', 'RightUpLeg', 2], ['RightUpLeg', 'RightLeg', 2], ['RightLeg', 'RightFoot', 2], ['RightFoot', 'RightToeBase', 2]];
const COL = [[0, 0, 0], [30, 80, 230], [220, 30, 30]];
rowsDef.forEach((R, ri) => { for (let c = 0; c < N; c++) { const t = t0 + c / 12; const fr = R.d.reduce((b, x) => (Math.abs(x.t - t) < Math.abs(b.t - t) ? x : b));
  const fw = [Math.sin(fr.yaw), Math.cos(fr.yaw)], lat = [Math.cos(fr.yaw), -Math.sin(fr.yaw)]; const h = fr.p.Hips;
  const P = (n) => { const p = fr.p[n]; if (!p) return null; const dx = p[0] - h[0], dz = p[2] - h[2]; const u = R.view === 'side' ? dx * fw[0] + dz * fw[1] : -(dx * lat[0] + dz * lat[1]); return [c * CW + CW / 2 + u * S, ri * CH + CH - 12 - p[1] * S]; };
  for (const [a, b, k] of K) { const A = P(a), B = P(b); if (A && B) line(A, B, COL[k]); }
  for (let y = ri * CH; y < ri * CH + CH; y++) px(c * CW, y, [200, 200, 200]); } for (let x = 0; x < W; x++) px(x, ri * CH, [120, 120, 120]); });
fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), img]));
