// Put the channel intro in front of a finished render and the end card after it (standard for every new video and rework).
// usage: node tools/render/add-intro.mjs <video.mp4> <out.mp4> [captions.srt]   (writes <out>.srt, shifted by the intro)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [video, out, srt] = process.argv.slice(2);
const MARK = process.env.WATERMARK; // a transparent layer laid over the main video only (never over the intro)
if (!video || !out) throw new Error('usage: add-intro.mjs <video.mp4> <out.mp4> [captions.srt]');
if (path.resolve(video) === path.resolve(out)) throw new Error('write to a new file');
const END = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../assets/brand/endcard-test/endcard-B-mascot-closeup-4k.mp4'); // approved end card
const INTRO = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../assets/brand/v2/07-intro/bunny-meadow-intro-4k.mp4');
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', f]));
const main = probe(video); const v = main.streams.find((s) => s.codec_type === 'video'); const intro = Number(probe(INTRO).format.duration);
const pic = (i) => `[${i}:v]scale=${v.width}:${v.height}:flags=lanczos:out_range=tv,fps=30,setsar=1,format=yuv420p[v${i}]`;
const snd = (i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo[a${i}]`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', INTRO, '-i', video, '-i', END, ...(MARK ? ['-i', MARK] : []), '-filter_complex', `${pic(0)};${MARK ? `[1:v]scale=${v.width}:${v.height}:flags=lanczos:out_range=tv,fps=30,setsar=1[m];[m][3:v]overlay=0:0,format=yuv420p[v1]` : pic(1)};${snd(0)};${snd(1)};${pic(2)};${snd(2)};[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]`,
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', process.env.PRESET || 'medium', '-crf', process.env.CRF || '16', '-threads', process.env.THREADS || '0', // GPU PC (16 cores, 31 GB): better compression, all cores. The old laptop needed veryfast, 4 threads and rc-lookahead=10:ref=2 to fit in memory (set PRESET=veryfast THREADS=4 there)
   '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (srt) {
  const ms = (h, m, s, x) => ((+h * 60 + +m) * 60 + +s) * 1000 + +x;
  const text = (t) => { const p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(t / 3600000))}:${p(Math.floor(t / 60000) % 60)}:${p(Math.floor(t / 1000) % 60)},${p(t % 1000, 3)}`; };
  fs.writeFileSync(out.replace(/\.mp4$/i, '.srt'), fs.readFileSync(srt, 'utf8').replace(/(\d+):(\d\d):(\d\d),(\d{3})/g, (_, h, m, s, x) => text(ms(h, m, s, x) + Math.round(intro * 1000))));
}
console.log('intro and end card added:', out, `(${(intro + Number(main.format.duration) + Number(probe(END).format.duration)).toFixed(2)} s)`);
