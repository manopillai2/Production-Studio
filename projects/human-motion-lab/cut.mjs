// Cuts a lab draft (storage/media/previews/episode-33/draft-N.mp4) into one review file per test in storage/media/motion-lab/,
// plus frame strips (12 fps, tiled) for our own visual check in projects/human-motion-lab/strips/<draft>/.
//   node cut.mjs <draft.mp4> [--only id,id] [--strips]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { SCENES } from './scenes.mjs';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2); const src = args[0]; const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const out = path.join(ROOT, 'storage/media/motion-lab'); fs.mkdirSync(out, { recursive: true });
const strips = path.join(ROOT, 'projects/human-motion-lab/strips', path.basename(src, '.mp4')); if (args.includes('--strips')) fs.mkdirSync(strips, { recursive: true });
let from = 0;
for (const sc of SCENES) {
  const a = from; from += sc.dur; if (only && !only.includes(sc.id)) continue;
  const file = path.join(out, `${sc.file}.mp4`);
  // re-encode (frame-accurate cut at the scene boundaries; 640x360 24 fps, no audio: the lab track is silent)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', a.toFixed(3), '-i', src, '-t', sc.dur.toFixed(3), '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  if (args.includes('--strips')) {
    const n = Math.ceil(sc.dur * 12); const cols = 12; const rows = Math.ceil(n / cols);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `fps=12,scale=213:120,tile=${cols}x${rows}`, '-frames:v', '1', path.join(strips, `${sc.file}.jpg`)]);
  }
  console.log('wrote', file);
}
