// Ep 66 look numbers from a rendered mp4 (PLAN-V3 sections 2-3): mean luma, colour share, R/B, per shot and over the film. Local ffmpeg only, no picture review.
//   node projects/ep66-silent-night/measure-look.mjs <video.mp4> [--fps 2] [--baseline <older.mp4>]
// Colour share = pixels with HSV saturation >= 0.4 and value >= 0.25 whose hue is outside green (70-170) and sky blue (195-250). Target 10-15 % (film), 8-18 % per shot.
// Not measured here (needs face positions): Glory's face-box luma >= 0.40 and >= 1.6 x its background, listeners >= 0.30.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const file = process.argv[2]; if (!file) { console.error('usage: measure-look.mjs <video.mp4> [--fps 2] [--baseline old.mp4]'); process.exit(1); }
const fps = Number(arg('fps', 2)); const W = 320, H = 180;
const shots = JSON.parse(fs.readFileSync(path.join(HERE, 'shots.json'), 'utf8'));

function measure(video) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', video, '-vf', `fps=${fps},scale=${W}:${H}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1024 ** 3 });
  if (r.status !== 0) throw new Error(String(r.stderr || r.error));
  const b = r.stdout, size = W * H * 3; const frames = [];
  for (let f = 0; (f + 1) * size <= b.length; f++) {
    let luma = 0, n = 0, red = 0, blue = 0;
    for (let i = f * size; i < (f + 1) * size; i += 3) {
      const R = b[i], G = b[i + 1], B = b[i + 2]; luma += 0.2126 * R + 0.7152 * G + 0.0722 * B; red += R; blue += B;
      const mx = Math.max(R, G, B), d = mx - Math.min(R, G, B);
      if (mx < 0.25 * 255 || d < 0.4 * mx) continue;
      let h = mx === R ? (G - B) / d : mx === G ? 2 + (B - R) / d : 4 + (R - G) / d; h = (h * 60 + 360) % 360;
      if (!(h >= 70 && h <= 170) && !(h >= 195 && h <= 250)) n++;
    }
    frames.push({ t: (f + 0.5) / fps, luma: luma / (W * H * 255), share: n / (W * H), rb: red / Math.max(1, blue) });
  }
  return frames;
}
const mean = (list, k) => list.reduce((a, f) => a + f[k], 0) / Math.max(1, list.length);
const frames = measure(file); const base = arg('baseline') ? measure(arg('baseline')) : null;
const inShot = (list, s) => list.filter((f) => f.t >= s.start_override && f.t < s.end_override);
console.log(`${path.basename(file)}: ${frames.length} frames at ${fps} fps${base ? `, baseline ${path.basename(arg('baseline'))}` : ''}`);
console.log('shot  seconds        luma   colour%  R/B   luma vs baseline');
shots.forEach((s, i) => {
  if (s.start_override == null || s.end_override == null) return;
  const f = inShot(frames, s); if (!f.length) return; const share = mean(f, 'share') * 100;
  const d = base ? `${((mean(f, 'luma') / mean(inShot(base, s), 'luma') - 1) * 100).toFixed(0)} %` : '';
  console.log(`${String(i + 1).padStart(4)}  ${`${s.start_override}-${s.end_override}`.padEnd(13)}  ${mean(f, 'luma').toFixed(3)}  ${share.toFixed(1).padStart(5)}${share < 8 || share > 18 ? '*' : ' '}  ${mean(f, 'rb').toFixed(2)}  ${d}`);
});
console.log(`film: mean luma ${mean(frames, 'luma').toFixed(3)}, colour share ${(mean(frames, 'share') * 100).toFixed(1)} % (target 10-15), R/B ${mean(frames, 'rb').toFixed(2)}${base ? `, luma vs baseline ${((mean(frames, 'luma') / mean(base, 'luma') - 1) * 100).toFixed(1)} % (target -25 to -35)` : ''}`);
