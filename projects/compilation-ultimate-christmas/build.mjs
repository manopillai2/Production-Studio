// Ultimate Christmas compilation builder (needs the shared render lock; run only when priority-03.json says RUNNING).
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { ROOT } from './songs.mjs';
const P = JSON.parse(fs.readFileSync('plan.json', 'utf8'));
const OUTDIR = path.join(ROOT, 'storage/media/exports/compilation-ultimate-christmas'); const W = path.join(OUTDIR, '_work'); fs.mkdirSync(W, { recursive: true });
const FINAL = path.join(OUTDIR, 'Ultimate-Christmas-Songs-for-Kids-16-Favorites-4K.mp4');
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', '-an'];
const CP = ['-c:v', 'copy', '-video_track_timescale', '15360', '-an', '-avoid_negative_ts', 'make_zero'];
const r = (x) => Math.round(x * 1000) / 1000; const list = [];
const frames = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim());
const seg = (name, args, expect) => { const o = path.join(W, name); if (!(fs.existsSync(o) && frames(o) === expect)) { ff([...args, o]); } const n = frames(o); if (n !== expect) throw new Error(`${name}: ${n} frames, expected ${expect}`); list.push(o); return o; };
const fps = 30; const F = (sec) => Math.round(sec * fps);
// intro (copied, original channel intro as already baked into film 1)
const s1 = P.songs[0], s16 = P.songs[15];
seg('00-intro.mp4', ['-ss', '0', '-i', s1.file, '-frames:v', '150', ...CP], 150);
for (const s of P.songs) {
  const id = String(s.n).padStart(2, '0'); const fi = s.fadeIn, fo = s.fadeOut;
  const fade = (len, st, t) => `fade=t=${t}:st=${st}:d=${len}`;
  if (!s.copy) { // whole song re-encoded (different encoder settings in the source film)
    const vf = [fi ? fade(fi, 0, 'in') : null, fade(fo, r(s.main - fo), 'out')].filter(Boolean).join(',');
    seg(`${id}-full.mp4`, ['-ss', String(r(s.S - 0.005)), '-i', s.file, '-frames:v', String(s.frames), '-vf', vf, ...ENC], s.frames); continue;
  }
  if (s.Kh > s.S) seg(`${id}-a-head.mp4`, ['-ss', String(r(s.S - 0.005)), '-i', s.file, '-frames:v', String(F(s.Kh - s.S)), '-vf', fade(fi, 0, 'in'), ...ENC], F(s.Kh - s.S));
  seg(`${id}-b-body.mp4`, ['-ss', String(r(s.Kh + 0.005)), '-i', s.file, '-frames:v', String(F(s.Kt - s.Kh)), ...CP], F(s.Kt - s.Kh));
  seg(`${id}-c-tail.mp4`, ['-ss', String(r(s.Kt - 0.005)), '-i', s.file, '-frames:v', String(F(s.E - s.Kt)), '-vf', fade(fo, r(s.E - s.Kt - fo), 'out'), ...ENC], F(s.E - s.Kt));
}
seg('99-endcard.mp4', ['-ss', String(r(s16.E + 0.005)), '-i', s16.file, '-frames:v', '150', ...CP], 150);
fs.writeFileSync(path.join(W, 'video.txt'), list.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
// audio: one continuous track, static gain per song to a common loudness, short fades at the joins
const inputs = []; const g = []; const parts = [];
P.songs.forEach((s, i) => inputs.push('-i', s.file));
g.push(`[0:a]atrim=start=0:end=5,asetpts=PTS-STARTPTS[ai]`); parts.push('[ai]');
for (const [i, s] of P.songs.entries()) {
  const ain = s.n === 1 ? 0.12 : s.fadeIn, aout = s.fadeOut;
  g.push(`[${i}:a]atrim=start=${s.S}:end=${r(s.S + s.frames / 30)},asetpts=PTS-STARTPTS,volume=${s.gainDb}dB,afade=t=in:st=0:d=${ain}:curve=qsin,afade=t=out:st=${r(s.main - aout)}:d=${aout}:curve=qsin[a${i}]`); parts.push(`[a${i}]`);
}
g.push(`[15:a]atrim=start=${r(s16.E)}:end=${r(s16.E + 5)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.05[ae]`); parts.push('[ae]');
g.push(`${parts.join('')}concat=n=${parts.length}:v=0:a=1,aresample=48000,aformat=channel_layouts=stereo[aout]`);
const AUD = path.join(W, 'audio.m4a');
if (!fs.existsSync(AUD)) ff([...inputs, '-filter_complex', g.join(';'), '-map', '[aout]', '-c:a', 'aac', '-b:a', '256k', AUD]);
ff(['-f', 'concat', '-safe', '0', '-i', path.join(W, 'video.txt'), '-i', AUD, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', FINAL]);
console.log('built', FINAL, fs.statSync(FINAL).size);
