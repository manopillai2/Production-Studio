// Pictures for the one look (or for checking a sample clip): contact sheets with 3 frames of every shot, plus detection of blank
// pictures and of a missing stage (different shots showing the same picture = the server runs an old build).
//   node tools/start/look-sheet.mjs <video.mp4> [outDir]            sheets of 12 shots each (needs the .json beside the video)
//   node tools/start/look-sheet.mjs <video.mp4> [outDir] --strip 7  12 frames of shot 7 at 6 per second (walks, hand-overs)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const a = process.argv.slice(2); const si = a.indexOf('--strip'); const strip = si >= 0 ? Number(a.splice(si, 2)[1]) : null;
const video = a[0]; if (!video) { console.error('usage: look-sheet.mjs <video.mp4> [outDir] [--strip N]'); process.exit(2); }
const rep = JSON.parse(fs.readFileSync(video.replace(/mp4$/, 'json'), 'utf8')); const seg = rep.segments;
if (!seg?.length) { console.error('no "segments" in the video report: render it with preview.mjs --sample or --candidate'); process.exit(2); }
const out = a[1] || video.replace(/\.mp4$/, '-look'); fs.mkdirSync(out, { recursive: true });
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(r.stderr.slice(-400)); return r.stderr; };
const FILM = path.resolve(video); const fps = rep.fps;
const pick = (frames, name, cols) => { // exact frame numbers, one decode
  const sel = [...new Set(frames)].sort((x, y) => x - y).map((f) => `eq(n\\,${f})`).join('+');
  const f = path.join(out, name); ff(['-i', FILM, '-vf', `select='${sel}',scale=320:-2,tile=${cols}x${Math.ceil(frames.length / cols)}:padding=4:color=white`, '-fps_mode', 'passthrough', '-frames:v', '1', f]); return f; };
if (strip) { const s = seg.find((x) => x.shot === strip); if (!s) { console.error(`shot ${strip} is not in this video`); process.exit(2); }
  const st = Math.max(1, Math.round(fps / 6)); const fr = []; for (let f = s.from; f < s.to && fr.length < 12; f += st) fr.push(f); console.log(pick(fr, `strip-${strip}.png`, 6)); process.exit(0); }
for (let i = 0; i < seg.length; i += 12) { const part = seg.slice(i, i + 12); const fr = [];
  for (const s of part) { const n = s.to - s.from; for (const p of [0.1, 0.5, 0.9]) fr.push(Math.min(s.to - 1, s.from + Math.floor(n * p))); }
  if (new Set(fr).size !== fr.length) console.log(`note: a very short shot in ${part[0].shot}-${part.at(-1).shot} repeats a frame; the grid shifts, trust the shot labels in the picture`);
  console.log(`shots ${part.map((s) => s.shot).join(', ')} (2 shots per row, 3 frames each): ${pick(fr, `sheet-${String(i / 12 + 1).padStart(2, '0')}.png`, 6)}`); }
// blank pictures: almost no brightness spread over the frame (captions excluded by cropping the lower and upper edge)
const log = ff(['-i', FILM, '-vf', `crop=iw:ih*0.6:0:ih*0.15,signalstats,metadata=print:key=lavfi.signalstats.YLOW,metadata=print:key=lavfi.signalstats.YHIGH`, '-f', 'null', '-']);
const lo = [...log.matchAll(/YLOW=([\d.]+)/g)].map((m) => +m[1]), hi = [...log.matchAll(/YHIGH=([\d.]+)/g)].map((m) => +m[1]);
const blank = seg.map((s) => ({ shot: s.shot, n: Array.from({ length: s.to - s.from }, (_, k) => s.from + k).filter((f) => hi[f] - lo[f] < 6).length })).filter((x) => x.n >= 3);
console.log(blank.length ? `BLANK PICTURES: ${blank.map((b) => `shot ${b.shot} (${b.n} frames)`).join(', ')}` : `no blank pictures (${lo.length} frames measured)`);
// missing stage: neighbouring shots with the same middle picture (32x18 grey, captions cropped away)
const mids = seg.map((s) => Math.floor((s.from + s.to) / 2)); const px = 32 * 18;
const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', FILM, '-vf', `select='${mids.map((f) => `eq(n\\,${f})`).join('+')}',crop=iw:ih*0.6:0:ih*0.15,scale=32:18,format=gray`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 }).stdout;
const same = []; for (let i = 1; i < seg.length; i++) { let d = 0; for (let k = 0; k < px; k++) d += Math.abs(raw[i * px + k] - raw[(i - 1) * px + k]); if (d / px < 1) same.push(`${seg[i - 1].shot}-${seg[i].shot}`); }
if (raw.length !== px * seg.length) console.log(`note: same-picture check read ${raw.length / px} of ${seg.length} frames`);
console.log(same.length ? `SAME PICTURE in shots ${same.join(', ')}: ${same.length > seg.length / 3 ? 'the stage is probably MISSING from the build this server runs; build it and pass STUDIO_URL' : 'check that this is intended'}` : 'every shot shows its own picture');
if (blank.length || same.length > seg.length / 3) process.exitCode = 1;
