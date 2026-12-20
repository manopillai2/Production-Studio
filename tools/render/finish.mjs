// Finish a render: add the channel package (intro + end card) and verify the result.
// usage: node tools/render/finish.mjs <episodeId> <File-Name-4K.mp4> <sheet.jpg>
// Takes the newest dated render folder of the episode; writes storage/media/exports/episode-<id>/final/.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { refusal } from '../../server/src/render-gate.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [ep, name, sheet] = process.argv.slice(2);
if (!ep || !name?.endsWith('4K.mp4') || !sheet) throw new Error('usage: finish.mjs <ep> <Name-4K.mp4> <sheet.jpg>');
const no = refusal(ep, await (await fetch(`${process.env.STUDIO_URL || 'http://localhost:5175'}/api/episodes/${ep}/scene`)).json());
if (no) { console.error(no); process.exit(2); }
// delivery: pin the episode's motion version (shots carry setting.motionKey when they use engine/motion)
{ const sc = await (await fetch(`${process.env.STUDIO_URL || 'http://localhost:5175'}/api/episodes/${ep}/scene`)).json();
  (await import('../motion/lock.mjs')).lockFromScene(sc, 'delivered'); }
const base = path.join(root, 'storage/media/exports', `episode-${ep}`);
const dir = fs.readdirSync(base).filter((d) => /^20/.test(d) && fs.readdirSync(path.join(base, d)).some((f) => f.endsWith('.mp4'))).sort().at(-1);
if (!dir) throw new Error('no render folder');
const render = path.join(base, dir, fs.readdirSync(path.join(base, dir)).find((f) => f.endsWith('.mp4')));
const out = path.join(base, 'final', name); fs.mkdirSync(path.dirname(out), { recursive: true });
execFileSync(process.execPath, [path.join(root, 'tools/render/add-intro.mjs'), render, out, path.join(base, dir, 'captions.srt')], { stdio: 'inherit' });

const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', f]));
const a = probe(render); const b = probe(out); const v = b.streams.find((s) => s.codec_type === 'video'); const secs = Number(b.format.duration);
const decode = spawnSync('ffmpeg', ['-v', 'error', '-i', out, '-f', 'null', '-'], { encoding: 'utf8' });
// one frame a second: a very dark picture means lost textures or a broken render
const stats = spawnSync('ffmpeg', ['-hide_banner', '-i', render, '-vf', 'fps=1,scale=160:90,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 5e7 }).stderr;
const dark = [...stats.matchAll(/YAVG=([0-9.]+)/g)].map((m, i) => [i, Number(m[1])]).filter(([, y]) => y < 60).map(([i]) => i);
const loud = (f) => (spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS/g) || []).at(-1);
const frames = Number(v.nb_frames);
const picks = [60, 240, ...Array.from({ length: 12 }, (_, i) => Math.round(150 + (frames - 300) * (i + 0.5) / 12)), frames - 220, frames - 60];
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-vf', `select='${picks.map((n) => `eq(n\\,${n})`).join('+')}',scale=480:270,tile=4x4`, '-fps_mode', 'vfr', '-frames:v', '1', sheet]);
console.log(JSON.stringify({ out: path.relative(root, out), size_MB: Math.round(b.format.size / 1e6), video: `${v.width}x${v.height} ${v.r_frame_rate}`, frames, seconds: secs,
  render_seconds: Number(a.format.duration), added_seconds: +(secs - Number(a.format.duration)).toFixed(2), decode: decode.status === 0 && !decode.stderr ? 'clean' : decode.stderr.slice(0, 300), dark_seconds: dark.length ? dark.join(',') : 'none', loudness: loud(out), render_loudness: loud(render) }));
