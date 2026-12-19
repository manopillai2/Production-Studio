// Ep 64 v2 night gate (PLAN-V2 section 9). Node only; decodes stills through ffmpeg (scaled to 640x360 RGB).
//   node projects/ep64-twinkle-twinkle/v2/night-gate.mjs <folder> [meta.json] [--out report.json]
// meta.json (optional): { "file.png": { "sky": true, "face": [x,y,w,h] (640x360 px), "hero": true, "moon": true, "sung": true } }
// Without a face box the face checks are SKIPPED and listed as "unchecked" (not passed). Flags default: sky = true.
// Checks per still: frame mean luma 55-105; top-30% band mean luma 22-70 with B > R+20; >= 80 star blobs (luma >= 170) when sky; hero star core >= 6 px (hero);
// moon >= 18 px tall (moon); face mean luma >= 115, R/B 0.85-1.3, face height >= 8% of frame (sung); luma<20 <= 8% of frame; no connected region luma<28 over 3% (160x90 flood fill); whole-frame R/B < 1.5.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const args = process.argv.slice(2); const oi = args.indexOf('--out'); const outFile = oi >= 0 ? args.splice(oi, 2)[1] : null;
const [dir, metaFile] = args; if (!dir) { console.error('usage: night-gate.mjs <folder> [meta.json] [--out report.json]'); process.exit(2); }
const meta = metaFile && fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const W = 640, H = 360; const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
if (!files.length) { console.error('no stills in', dir); process.exit(2); }
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
function load(file) { const r = spawnSync(FFMPEG, ['-v', 'error', '-i', path.join(dir, file), '-vf', `scale=${W}:${H}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-frames:v', '1', '-'], { maxBuffer: W * H * 3 + 1e6 }); if (r.status !== 0 || r.stdout.length < W * H * 3) throw new Error('ffmpeg could not decode ' + file + ': ' + (r.stderr || '').toString().slice(0, 200)); return r.stdout; }
function blobs(Y, thr) { // 4-connected components of Y >= thr; returns [{area, w, h}]
  const seen = new Uint8Array(W * H), res = [], st = [];
  for (let i = 0; i < W * H; i++) { if (seen[i] || Y[i] < thr) continue; let a = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.length = 0; st.push(i); seen[i] = 1; while (st.length) { const p = st.pop(); const x = p % W, y = (p / W) | 0; a++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [p - 1, p + 1, p - W, p + W]) { if (q < 0 || q >= W * H || seen[q] || Y[q] < thr) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === W - 1)) continue; seen[q] = 1; st.push(q); } } res.push({ area: a, w: x1 - x0 + 1, h: y1 - y0 + 1, y0, x0 }); }
  return res; }
function darkRegion(Y) { // downsample to 160x90 by 4x4 mean, flood fill luma < 28, return largest region as a fraction of the 160x90 frame
  const w = 160, h = 90, g = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) s += Y[(y * 4 + j) * W + x * 4 + i]; g[y * w + x] = s / 16; }
  const seen = new Uint8Array(w * h); let best = 0; const st = [];
  for (let i = 0; i < w * h; i++) { if (seen[i] || g[i] >= 28) continue; let a = 0; st.length = 0; st.push(i); seen[i] = 1; while (st.length) { const p = st.pop(); a++; const x = p % w; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) { if (q < 0 || q >= w * h || seen[q] || g[q] >= 28) continue; seen[q] = 1; st.push(q); } } if (a > best) best = a; }
  return best / (w * h); }
const report = []; let failed = 0;
for (const f of files) {
  const m = meta[f] || {}; const sky = m.sky !== false; const rgb = load(f); const Y = new Float32Array(W * H);
  let sumY = 0, sr = 0, sb = 0, dark20 = 0, bandY = 0, bandR = 0, bandB = 0, bandN = 0; const bandRows = Math.round(H * 0.3);
  for (let i = 0; i < W * H; i++) { const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2]; const y = lum(r, g, b); Y[i] = y; sumY += y; sr += r; sb += b; if (y < 20) dark20++; if (i < W * bandRows) { bandY += y; bandR += r; bandB += b; bandN++; } }
  const fails = [], unchecked = [], v = {}; const chk = (name, ok, val) => { v[name] = val; if (!ok) fails.push(`${name} ${typeof val === 'number' ? Math.round(val * 1000) / 1000 : val}`); };
  const meanY = sumY / (W * H); chk('frameLuma55-105', meanY >= 55 && meanY <= 105, meanY);
  const bl = blobs(Y, 170);
  if (sky) {
    const bY = bandY / bandN, bR = bandR / bandN, bB = bandB / bandN; chk('skyBandLuma22-70', bY >= 22 && bY <= 70, bY); chk('skyBandB>R+20', bB > bR + 20, bB - bR);
    const stars = bl.filter((b) => b.y0 < H * 0.6).length; chk('starBlobs>=80', stars >= 80, stars);
    if (m.hero) { const core = Math.max(0, ...bl.map((b) => Math.min(b.w, b.h))); chk('heroStarCore>=6px', core >= 6, core); }
    if (m.moon) { const mh = Math.max(0, ...bl.map((b) => b.h)); chk('moonHeight>=18px', mh >= 18, mh); }
  }
  if (m.sung) { if (m.face) { const [fx, fy, fw, fh] = m.face; let s = 0, r = 0, b = 0, n = 0; for (let y = fy; y < Math.min(H, fy + fh); y++) for (let x = fx; x < Math.min(W, fx + fw); x++) { const i = y * W + x; s += Y[i]; r += rgb[i * 3]; b += rgb[i * 3 + 2]; n++; } chk('faceLuma>=115', s / n >= 115, s / n); chk('faceR/B0.85-1.3', r / b >= 0.85 && r / b <= 1.3, r / b); chk('faceHeight>=8%', fh / H >= 0.08, fh / H); } else unchecked.push('face (no face box in meta)'); }
  chk('luma<20<=8%', dark20 / (W * H) <= 0.08, dark20 / (W * H)); chk('darkRegion<28<=3%', darkRegion(Y) <= 0.03, darkRegion(Y)); chk('frameR/B<1.5', sr / sb < 1.5, sr / sb);
  if (fails.length) failed++; report.push({ file: f, pass: !fails.length, fails, unchecked, values: v }); console.log(`${fails.length ? 'FAIL' : 'ok  '} ${f}${fails.length ? '  ' + fails.join('; ') : ''}${unchecked.length ? '  [unchecked: ' + unchecked.join(', ') + ']' : ''}`);
}
console.log(`\n${files.length} stills, ${failed} failed`); if (outFile) fs.writeFileSync(outFile, JSON.stringify(report, null, 1)); process.exit(failed ? 1 : 0);
