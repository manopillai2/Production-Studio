// Per-scene PREVIEW video (draft 1280x720): the scene's pictures + the scene's narration, directed by pictures/scene-NN/direction.json.
// Never a final render. One scene at a time, so each scene can be reviewed and corrected on its own; the whole film is compiled only after the author approves all scenes.
//   node stories-ta/engine/scene-preview.mjs <story> <scene> --lines     prints the narration lines with start times (to write direction.json)
//   node stories-ta/engine/scene-preview.mjs <story> <scene>             builds review/Scene NN - vK.mp4 (K = next version)
// REVIEW FOLDER (author, 12 Dec 2026): stories/<story>/review/ holds only the latest video of each scene; older versions are moved to review/versions/.
// The direction snapshot of each build goes to video/scene-NN/, so the review folder holds nothing but the videos to watch.
// direction.json: { "tail": 1.4, "pictures": [ { "file": "v1/beat-01.png", "line": 0, "word": 0, "camera": "push-in", "note": "why this picture here" }, ... ] }
//   "at": "a few spoken words" (preferred) or line/word = where in the narration this picture appears (the first picture always starts at 0). Cameras: push-in, pull-out, pan-left, pan-right, drift-up, drift-down, hold.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
// --4k: the FINAL picture size, only on the author's word (first given 14 Dec 2026). Writes final/4k/scene-NN.mp4 and leaves review/ alone.
const UHD = process.argv.includes('--4k');
const FPS = 30, FADE = 0.5, W = UHD ? 3840 : 1280, H = UHD ? 2160 : 720, STRENGTH = 0.09;
const PRE = UHD ? 1.5 : 2; // room above the output size so the slow camera move does not jitter
const story = process.argv[2], sceneNo = Number(process.argv[3]);
if (!story || !sceneNo) { console.error('usage: scene-preview.mjs <story> <scene> [--lines]'); process.exit(2); }
const nn = String(sceneNo).padStart(2, '0');
const S = path.join(ROOT, 'stories', story);
const pics = path.join(S, 'pictures', `scene-${nn}`);
const audioDir = path.join(S, 'audio', `scene-${nn}`); // newest audio version; from v2 on it carries its own word timings
const audioVer = Math.max(...fs.readdirSync(audioDir).map((d) => Number(/^v(\d+)$/.exec(d)?.[1] || 0)).filter((v) => v === 1 || fs.existsSync(path.join(audioDir, `v${v}`, `scene-${nn}.mp3`))));
const audioFile = path.join(audioDir, `v${audioVer}`, `scene-${nn}.mp3`);
const engDir = path.join(S, 'work', 'engine', `s${nn}`, 'work');
const style = JSON.parse(fs.readFileSync(path.join(ROOT, 'style', 'style.json'), 'utf8'));

function find(dir, name) { // first file called `name` one folder below dir
  for (const d of fs.readdirSync(dir)) { const f = path.join(dir, d, name); if (fs.existsSync(f)) return f; }
  throw new Error(`${name} not found under ${dir}`);
}
const timed = (name) => (audioVer > 1 ? path.join(audioDir, `v${audioVer}`, name) : find(engDir, name));
const words = JSON.parse(fs.readFileSync(timed('words.json'), 'utf8')).words;
const asm = JSON.parse(fs.readFileSync(timed('asm.json'), 'utf8'));
const text = new Map(); for (const b of asm.blocks) for (const w of b.words) text.set(`${w.line}:${w.idx}`, w.text);
const wordText = (w) => text.get(`${w.line}:${w.idx}`) || '';
const lineIds = [...new Set(words.map((w) => w.line))];

function run(cmd, args, opts = {}) {
  return new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts }); let e = ''; p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} failed (${c}):\n${e.slice(-1500)}`)))); });
}
function probe(file) {
  return new Promise((res, rej) => { const p = spawn(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]); let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('close', () => (o ? res(Number(o)) : rej(new Error('ffprobe')))); });
}

if (process.argv.includes('--lines')) {
  for (const id of lineIds) {
    const ws = words.filter((w) => w.line === id);
    console.log(`line ${id}  ${ws[0].start.toFixed(1)}s-${ws.at(-1).end.toFixed(1)}s  (${ws.length} words)  ${ws.slice(0, 9).map(wordText).join(' ')}${ws.length > 9 ? ' ...' : ''}`);
  }
  process.exit(0);
}

const dirFile = path.join(pics, 'direction.json');
if (!fs.existsSync(dirFile)) { console.error(`write ${dirFile} first (run with --lines to see the narration)`); process.exit(2); }
const dir = JSON.parse(fs.readFileSync(dirFile, 'utf8'));
const audioLen = await probe(audioFile);
const tail = dir.tail ?? 1.2;

// when does each picture appear
const startOf = (line, word = 0) => { const w = words.find((x) => x.line === line && x.idx === word) || words.find((x) => x.line === line); if (!w) throw new Error(`no word at line ${line}`); return w.start; };
const bare = (t) => t.replace(/[^\u0B80-\u0BFF0-9]/g, '');
const spoken = words.map((w) => bare(wordText(w)));
let from = 0; // "at" phrases are looked for in order, so a repeated phrase means its next occurrence
function startAt(phrase) {
  const want = phrase.split(/\s+/).map(bare).filter(Boolean);
  for (let i = from; i + want.length <= spoken.length; i++) if (want.every((t, k) => spoken[i + k].startsWith(t))) { from = i + 1; return words[i].start; }
  throw new Error(`phrase not found in the narration (after the previous picture): ${phrase}`);
}
const items = dir.pictures.map((p, i) => ({ ...p, img: path.join(pics, p.file), start: i === 0 ? 0 : p.at ? startAt(p.at) : startOf(p.line, p.word ?? 0) }));
for (const it of items) if (!fs.existsSync(it.img)) throw new Error(`missing picture ${it.img}`);
for (let i = 0; i < items.length; i++) items[i].end = i === items.length - 1 ? audioLen + tail : items[i + 1].start;
// a picture on screen for under a second (the new wording is quicker there) takes the time it needs from the one before it
for (let i = items.length - 1; i > 0; i--) if (items[i].end - items[i].start < 1) items[i - 1].end = items[i].start = items[i].end - 1;
for (const it of items) if (it.end - it.start < 1) throw new Error(`picture ${it.file} would show for only ${(it.end - it.start).toFixed(2)} s: move its anchor`);

const outDir = path.join(S, 'video', `scene-${nn}`); fs.mkdirSync(outDir, { recursive: true });
const reviewDir = path.join(S, 'review'), oldDir = path.join(reviewDir, 'versions'); fs.mkdirSync(oldDir, { recursive: true });
const mine = new RegExp(`^Scene ${nn} - v(\\d+)\\.mp4$`);
const ver = 1 + Math.max(0, ...[reviewDir, oldDir].flatMap((d) => fs.readdirSync(d)).map((f) => Number(mine.exec(f)?.[1] || 0)));
const work = path.join(outDir, `work-v${ver}`); fs.mkdirSync(work, { recursive: true });

function motion(camera, N) {
  const s = STRENGTH, cx = 'iw/2-(iw/zoom/2)', cy = 'ih/2-(ih/zoom/2)';
  switch (camera) {
    case 'pull-out': return { z: `${1 + s}-${s}*on/${N}`, x: cx, y: cy };
    case 'pan-left': return { z: `${1 + s}`, x: `(iw-iw/zoom)*(1-on/${N})`, y: cy };
    case 'pan-right': return { z: `${1 + s}`, x: `(iw-iw/zoom)*(on/${N})`, y: cy };
    case 'drift-up': return { z: `${1 + s}`, x: cx, y: `(ih-ih/zoom)*(1-on/${N})` };
    case 'drift-down': return { z: `${1 + s}`, x: cx, y: `(ih-ih/zoom)*(on/${N})` };
    case 'hold': return { z: `1+0.02*on/${N}`, x: cx, y: cy };
    default: return { z: `1+${s}*on/${N}`, x: cx, y: cy };
  }
}

const clips = []; const lens = [];
for (const [i, it] of items.entries()) {
  const last = i === items.length - 1;
  const len = +(it.end - it.start + (last ? 0 : FADE)).toFixed(3);
  const frames = Math.max(2, Math.round(len * FPS));
  const m = motion(it.camera || 'push-in', frames);
  const out = path.join(work, `clip-${String(i + 1).padStart(2, '0')}.mp4`);
  const vf = `scale=${W * PRE}:${H * PRE}:flags=lanczos,${UHD ? 'unsharp=5:5:0.5:5:5:0,' : ''}zoompan=z='${m.z}':x='${m.x}':y='${m.y}':d=${frames}:s=${W}x${H}:fps=${FPS},format=yuv420p`;
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', it.img, '-vf', vf, '-frames:v', String(frames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', UHD ? '16' : '17', '-r', String(FPS), out]);
  clips.push(path.basename(out)); lens.push(len);
  process.stdout.write(`clip ${i + 1}/${items.length} (${it.file}, ${len}s, ${it.camera || 'push-in'})\n`);
}

// captions (Tamil only), a few words at a time
const ts = (t) => { const cs = Math.round(t * 100); return `${Math.floor(cs / 360000)}:${String(Math.floor((cs % 360000) / 6000)).padStart(2, '0')}:${String(Math.floor((cs % 6000) / 100)).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`; };
const events = [];
for (const id of lineIds) {
  const ws = words.filter((w) => w.line === id);
  // greedy chunks: at most 4 words and 34 characters, so a caption never runs off the screen
  for (let a = 0; a < ws.length;) {
    let b = a, chars = 0;
    while (b < ws.length && b - a < 4 && (b === a || chars + wordText(ws[b]).length + 1 <= 34)) { chars += wordText(ws[b]).length + 1; b++; }
    const chunk = ws.slice(a, b); const start = chunk[0].start; const end = Math.max(chunk.at(-1).end + 0.15, start + 0.6);
    events.push(`Dialogue: 0,${ts(start)},${ts(end)},Caption,,0,0,0,,{\\fn${style.captions.tamilFont}\\fs${style.captions.tamilSize}\\b1}${chunk.map(wordText).join(' ').replace(/[{}\\]/g, '')}`);
    a = b;
  }
}
fs.writeFileSync(path.join(work, 'captions.ass'), `[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Enc\nStyle: Caption,${style.captions.latinFont},${style.captions.latinSize},&H00FFFFFF&,&H00FFFFFF&,&H00000000&,&H80000000&,0,0,0,0,100,100,0,0,1,5,1,2,80,80,60,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n${events.join('\n')}\n`, 'utf8');

// join with dissolves, burn captions, add narration
const lines = []; let label = '[0:v]'; let acc = lens[0];
for (let i = 1; i < clips.length; i++) { const offset = +(acc - FADE).toFixed(3); lines.push(`${label}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset}[x${i}]`); label = `[x${i}]`; acc = offset + lens[i]; }
lines.push(`${label}subtitles=filename=captions.ass:fontsdir='${style.captions.fontsDir.replace(':', '\\:')}'[vout]`);
lines.push(`[${clips.length}:a]highpass=f=70,loudnorm=I=${style.audio.loudness}:TP=-1.5:LRA=11,apad[aout]`);
fs.writeFileSync(path.join(work, 'final.filter'), lines.join(';'));
const total = (audioLen + tail).toFixed(2);
const built = path.join(work, 'preview.mp4'); // built out of sight, so the review folder never holds a half-made video
await run(FFMPEG, ['-y', '-loglevel', 'error', ...clips.flatMap((c) => ['-threads', '2', '-i', c]), '-i', audioFile, '-/filter_complex', 'final.filter', '-map', '[vout]', '-map', '[aout]', '-t', total,
  '-c:v', 'libx264', '-preset', UHD ? 'medium' : 'veryfast', '-crf', UHD ? '19' : '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', UHD ? '192k' : '160k', '-ar', '48000', '-movflags', '+faststart', built], { cwd: work });
fs.writeFileSync(path.join(outDir, `scene-${nn}-preview-v${ver}.direction.json`), JSON.stringify({ ...dir, built: new Date().toISOString(), seconds: Number(total), timing: items.map((i) => ({ file: i.file, from: +i.start.toFixed(2), to: +i.end.toFixed(2), camera: i.camera || 'push-in' })) }, null, 1));
if (UHD) {
  const d = path.join(S, 'final', '4k'); fs.mkdirSync(d, { recursive: true });
  fs.renameSync(built, path.join(d, `scene-${nn}.mp4`)); fs.rmSync(work, { recursive: true, force: true });
  console.log(`4k ${path.join(d, `scene-${nn}.mp4`)}  (${total} s)`); process.exit(0);
}
const outFile = path.join(reviewDir, `Scene ${nn} - v${ver}.mp4`);
fs.renameSync(built, outFile);
for (const f of fs.readdirSync(reviewDir).filter((f) => mine.test(f) && f !== path.basename(outFile))) {
  try { fs.renameSync(path.join(reviewDir, f), path.join(oldDir, f)); }
  catch (e) { console.warn(`could not move ${f} to review/versions (is it open in a player?): ${e.code}`); }
}
fs.rmSync(work, { recursive: true, force: true });
console.log(`preview ${outFile}  (${total} s, 1280x720 draft)`);
