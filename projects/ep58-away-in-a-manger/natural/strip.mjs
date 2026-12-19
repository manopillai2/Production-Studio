// Stick-figure frame strips of the posed rigs (no GPU, no ffmpeg): side and front views per time, written as PNG.
//   node projects/ep58-away-in-a-manger/natural/strip.mjs <who> <t1,t2,...> [out.png] [--old] [--view side|front|both]
// Each panel: the person's skeleton in their own frame (side = looking from their left, front = facing them), the ground line,
// the baby's swaddle centre (dot) and the planted feet marked. Panels are 200 x 290 px, 1 px = 6.7 mm.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
import { loadStage, ROOT } from './harness.mjs';
const args = process.argv.slice(2); const who = args[0] || 'mary'; const times = (args[1] || '27,28,28.5,29,29.6,30.5,31.5,32.5').split(',').map(Number);
const out = args[2] && !args[2].startsWith('--') ? args[2] : path.join(ROOT, `projects/ep58-away-in-a-manger/natural/strips/${who}-${times[0]}.png`);
const view = args.includes('--view') ? args[args.indexOf('--view') + 1] : 'both'; const views = view === 'both' ? ['side', 'front'] : [view];
const { S, THREE } = await loadStage({ natural: !args.includes('--old') });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 2, 12) };
const PW = 200, PH = 290, SC = 150; // px per m (1 px = 6.7 mm)
const W = PW * times.length, H = PH * views.length; const img = new Uint8Array(W * H * 3).fill(250);
const px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; };
const line = (x0, y0, x1, y1, c, w = 1) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0); const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { for (let a = -w; a <= w; a++) for (let b = -w; b <= w; b++) px(x0 + a, y0 + b, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
const dot = (x, y, r, c) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) px(Math.round(x) + a, Math.round(y) + b, c); };
const CH = [['Hips', 'Spine'], ['Spine', 'Spine1'], ['Spine1', 'Spine2'], ['Spine2', 'Neck'], ['Neck', 'Head'], ['Spine2', 'LeftShoulder'], ['LeftShoulder', 'LeftArm'], ['LeftArm', 'LeftForeArm'], ['LeftForeArm', 'LeftHand'], ['LeftHand', 'LeftHandIndex1'],
  ['Spine2', 'RightShoulder'], ['RightShoulder', 'RightArm'], ['RightArm', 'RightForeArm'], ['RightForeArm', 'RightHand'], ['RightHand', 'RightHandIndex1'], ['Hips', 'LeftUpLeg'], ['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['LeftFoot', 'LeftToeBase'],
  ['Hips', 'RightUpLeg'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot'], ['RightFoot', 'RightToeBase']];
// 5x7 digits for the time labels
const FONT = { '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111', '3': '11111000100010000010000011000101110', '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110', '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010001001100', '.': '00000000000000000000000000110001100' };
const text = (s, x, y, c) => { for (const ch of s) { const g = FONT[ch]; if (g) for (let i = 0; i < 35; i++) if (g[i] === '1') { px(x + (i % 5) * 2, y + Math.floor(i / 5) * 2, c); px(x + (i % 5) * 2 + 1, y + Math.floor(i / 5) * 2, c); px(x + (i % 5) * 2, y + Math.floor(i / 5) * 2 + 1, c); px(x + (i % 5) * 2 + 1, y + Math.floor(i / 5) * 2 + 1, c); } x += 12; } };
times.forEach((t, k) => {
  S.pose(t, cam); S.group.updateMatrixWorld(true); const A = S.actors[who]; const root = A.holder.position.clone(); const inv = A.holder.quaternion.clone().invert();
  const loc = (p) => p.clone().sub(root).applyQuaternion(inv); const gy = S.ground(root.x, root.z) - root.y;
  views.forEach((vw, r) => {
    const ox = k * PW + PW / 2, oy = r * PH + PH - 30; const P = (p) => { const l = loc(p); return vw === 'side' ? [ox + l.z * SC, oy - l.y * SC] : [ox - l.x * SC, oy - l.y * SC]; };
    for (let x = k * PW; x < (k + 1) * PW; x++) px(x, r * PH, [200, 200, 200]); for (let y = r * PH; y < (r + 1) * PH; y++) px(k * PW, y, [200, 200, 200]);
    line(k * PW + 5, oy - gy * SC, (k + 1) * PW - 5, oy - gy * SC, [150, 120, 80]);
    for (const [a, b] of CH) { if (!A.b[a] || !A.b[b]) continue; const c = /Left/.test(b) ? [40, 90, 200] : /Right/.test(b) ? [200, 60, 50] : [30, 30, 30]; const [x0, y0] = P(A.pos(a)); const [x1, y1] = P(A.pos(b)); line(x0, y0, x1, y1, c, 1); }
    const hd = P(A.headPoint()); dot(hd[0], hd[1], Math.round(A.headHalf * SC * 0.9), [235, 205, 170]); const hf = loc(A.headPoint()).add(V(0, 0, 0)); void hf;
    const look = V(0, 0, 0.12).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert())).add(A.headPoint()); const lk = P(look); line(hd[0], hd[1], lk[0], lk[1], [20, 140, 60], 0);
    if (S.bp && (who === 'mary')) { const b = P(S.bp.pos); dot(b[0], b[1], 7, [230, 220, 160]); const bh = P(S.babyHead()); dot(bh[0], bh[1], 4, [240, 190, 150]); }
    for (const s of ['Left', 'Right']) { const u = S.used?.[who]?.[s]; if (u && u.w > 0.5) { const p = P(u.p); dot(p[0], p[1], 3, [0, 160, 160]); } }
    text(t.toFixed(1), k * PW + 6, r * PH + 6, [0, 0, 0]); if (k === 0) text(vw === 'side' ? '5' : '7', k * PW + PW - 20, r * PH + 6, [150, 150, 150]);
  });
});
// PNG encoder (RGB, no filter)
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(img.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', out, `${W}x${H}`);
process.exit(0);
