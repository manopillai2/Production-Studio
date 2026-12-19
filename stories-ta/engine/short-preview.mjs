// YouTube Short (9:16) cut from a finished Tamil story scene: its own narration, its own pictures panned in portrait, word-by-word captions,
// a subtle "search the full story" line at the end, and the last 0.3 s blended back into the first frame so it loops.
// PREVIEW only (720x1280). Final 1080x1920 only on the author's word (--final).
//   node stories-ta/engine/short-preview.mjs <story> --plan            print, for every Short in shorts/spec.json, the pictures it uses and their times
//   node stories-ta/engine/short-preview.mjs <story> <n|all> [--final]  build Short n (or all) into stories/<story>/shorts/NN - <slug>.mp4 (+ cover png)
// spec.json: { "series": "...", "searchLine": "...", "shorts": [ { "n":1, "slug":"...", "scene":2, "lines":[10,14], "focus": { "<picture file name>": [x0, x1] } } ] }
//   focus = where the portrait window sits across the picture (0 = far left, 1 = far right) at the start and at the end of that picture's time.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
const story = process.argv[2]; const which = process.argv[3];
const FINAL = process.argv.includes('--final');
if (!story || !which) { console.error('usage: short-preview.mjs <story> <--plan|n|all> [--final]'); process.exit(2); }
const W = FINAL ? 1080 : 720, H = FINAL ? 1920 : 1280, FPS = 30, LOOP = 0.3;
const S = path.join(ROOT, 'stories', story);
const spec = JSON.parse(fs.readFileSync(path.join(S, 'shorts', 'spec.json'), 'utf8'));
const style = JSON.parse(fs.readFileSync(path.join(ROOT, 'style', 'style.json'), 'utf8'));
const nn = (n) => String(n).padStart(2, '0');

function run(cmd, args, opts = {}) {
  return new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts }); let e = ''; p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} failed (${c}):\n${e.slice(-1500)}`)))); });
}
function probe(file) {
  return new Promise((res, rej) => { const p = spawn(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]); let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('close', () => (o ? res(Number(o)) : rej(new Error('ffprobe')))); });
}

function sceneData(sc) {
  const audioDir = path.join(S, 'audio', `scene-${nn(sc)}`);
  const ver = Math.max(...fs.readdirSync(audioDir).map((d) => Number(/^v(\d+)$/.exec(d)?.[1] || 0)).filter((v) => fs.existsSync(path.join(audioDir, `v${v}`, `scene-${nn(sc)}.mp3`))));
  const vd = path.join(audioDir, `v${ver}`);
  const words = JSON.parse(fs.readFileSync(path.join(vd, 'words.json'), 'utf8')).words;
  const asm = JSON.parse(fs.readFileSync(path.join(vd, 'asm.json'), 'utf8'));
  const text = new Map(); for (const b of asm.blocks) for (const w of b.words) text.set(`${w.line}:${w.idx}`, w.text);
  const dirDir = path.join(S, 'video', `scene-${nn(sc)}`);
  const tv = Math.max(...fs.readdirSync(dirDir).map((f) => Number(/^scene-\d+-preview-v(\d+)\.direction\.json$/.exec(f)?.[1] || 0)));
  const timing = JSON.parse(fs.readFileSync(path.join(dirDir, `scene-${nn(sc)}-preview-v${tv}.direction.json`), 'utf8'));
  return { audio: path.join(vd, `scene-${nn(sc)}.mp3`), words, wt: (w) => text.get(`${w.line}:${w.idx}`) || '', timing: timing.timing, pics: path.join(S, 'pictures', `scene-${nn(sc)}`) };
}

function plan(sh) {
  const d = sceneData(sh.scene);
  const inRange = d.words.filter((w) => w.line >= sh.lines[0] && w.line <= sh.lines[1]);
  const t0 = Math.max(0, inRange[0].start - 0.08), t1 = inRange.at(-1).end + 0.3;
  const segs = [];
  for (const it of d.timing) {
    const a = Math.max(it.from, t0), b = Math.min(it.to, t1);
    if (b - a > 0.05) segs.push({ file: it.file, start: a - t0, end: b - t0, focus: sh.focus?.[it.file] || sh.focus?.[path.basename(it.file)] || [0.5, 0.5], img: path.resolve(d.pics, it.file) });
  }
  for (let i = segs.length - 1; i > 0; i--) if (segs[i].end - segs[i].start < 0.8) { segs[i - 1].end = segs[i].end; segs.splice(i, 1); }   // too short to read: the picture before it stays
  if (segs[0] && segs[0].end - segs[0].start < 0.8 && segs[1]) { segs[1].start = 0; segs.shift(); }
  segs[0].start = 0; segs.at(-1).end = t1 - t0;
  for (let i = 1; i < segs.length; i++) segs[i].start = segs[i - 1].end;
  return { d, t0, t1, dur: t1 - t0, segs, inRange };
}

if (which === '--plan') {
  for (const sh of spec.shorts) {
    const p = plan(sh);
    console.log(`\nShort ${sh.n} "${sh.slug}"  scene ${sh.scene} lines ${sh.lines.join('-')}  ${p.t0.toFixed(1)}s-${p.t1.toFixed(1)}s  (${p.dur.toFixed(1)} s)`);
    for (const s of p.segs) console.log(`   ${s.start.toFixed(1)}-${s.end.toFixed(1)}  ${s.file}  focus ${s.focus.join('->')}`);
  }
  process.exit(0);
}

const ts = (t) => { const cs = Math.round(t * 100); return `${Math.floor(cs / 360000)}:${String(Math.floor((cs % 360000) / 6000)).padStart(2, '0')}:${String(Math.floor((cs % 6000) / 100)).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`; };
const esc = (t) => t.replace(/[{}\\]/g, '');

async function build(sh) {
  const p = plan(sh);
  const outDir = path.join(S, 'shorts'); fs.mkdirSync(outDir, { recursive: true });
  const work = path.join(outDir, `work-${nn(sh.n)}`); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
  const D = p.dur;
  // 1. portrait clips: the picture scaled a little over the screen height, a window panned across it
  const clips = [];
  for (const [i, s] of p.segs.entries()) {
    const len = +(s.end - s.start + (i < p.segs.length - 1 ? 0.3 : 0)).toFixed(3);   // 0.3 s overlap for the dissolve to the next picture
    const out = path.join(work, `c${i}.mp4`);
    const sc = Math.round(H * 1.1 / 2) * 2;
    const [f0, f1] = s.focus; const moveX = f0 !== f1;
    const x = `(iw-ow)*(${f0}+(${f1}-${f0})*t/${len})`;
    const y = `(ih-oh)*(${moveX ? 0.5 : 0.25}+${moveX ? 0 : 0.5}*t/${len})`;
    const vf = `scale=-2:${sc},crop=${W}:${H}:x='${x}':y='${y}',format=yuv420p`;
    await run(FFMPEG, ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', String(FPS), '-t', String(len), '-i', s.img, '-vf', vf, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', out]);
    clips.push({ out, len });
  }
  // 2. captions: word by word (karaoke), at most 4 words / 34 characters, two lines at most; badge, series, search line
  const ev = [];
  const ws = p.inRange; const lines = [...new Set(ws.map((w) => w.line))];
  const FS = 84;
  const cap = `{\\fn${style.captions.tamilFont}\\fs${FS}\\b1\\an2}`;
  for (const id of lines) {
    const lw = ws.filter((w) => w.line === id);
    for (let a = 0; a < lw.length;) {
      let b = a, chars = 0;
      while (b < lw.length && b - a < 4 && (b === a || chars + p.d.wt(lw[b]).length + 1 <= 34)) { chars += p.d.wt(lw[b]).length + 1; b++; }
      const chunk = lw.slice(a, b);
      const start = Math.max(0, (a === 0 && id === lines[0] ? 0 : chunk[0].start - p.t0));
      const nextStart = (b < lw.length ? lw[b].start : (lines.indexOf(id) < lines.length - 1 ? ws.find((w) => w.line > id).start : p.t1)) - p.t0;
      const end = Math.min(D, Math.max(chunk.at(-1).end - p.t0 + 0.12, Math.min(nextStart, chunk.at(-1).end - p.t0 + 0.5)));
      const body = chunk.map((w, k) => { const dur = Math.max(5, Math.round(((k + 1 < chunk.length ? chunk[k + 1].start : w.end) - w.start) * 100)); return `{\\kf${dur}}${esc(p.d.wt(w))}`; }).join(' ');
      const lead = Math.max(0, Math.round((chunk[0].start - p.t0 - start) * 100));
      ev.push(`Dialogue: 1,${ts(start)},${ts(end)},Cap,,0,0,0,,${cap}${lead ? `{\\k${lead}}` : ''}${body}`);
      a = b;
    }
  }
  ev.push(`Dialogue: 2,${ts(0)},${ts(D)},Badge,,0,0,0,,{\\fn${style.captions.tamilFont}\\an7\\pos(70,230)\\fs46\\b1}${esc(spec.series)} ${sh.n}/${spec.shorts.length}`);
  const sl = Math.max(0, D - 3.0);
  ev.push(`Dialogue: 3,${ts(sl)},${ts(D)},Search,,0,0,0,,{\\fn${style.captions.tamilFont}\\an8\\pos(540,330)\\fs60\\b1\\fad(300,0)}${esc(spec.searchLine)}`);
  fs.writeFileSync(path.join(work, 'cap.ass'), `[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Enc\nStyle: Cap,${style.captions.tamilFont},${FS},&H0000F0FF&,&H00FFFFFF&,&H005A2814&,&H80000000&,1,0,0,0,100,100,0,0,1,7,2,2,70,70,500,1\nStyle: Badge,${style.captions.tamilFont},46,&H00FFFFFF&,&H00FFFFFF&,&H005A2814&,&H80000000&,1,0,0,0,100,100,0,0,1,5,1,7,70,70,230,1\nStyle: Search,${style.captions.tamilFont},54,&H0000F0FF&,&H0000F0FF&,&H005A2814&,&H80000000&,1,0,0,0,100,100,0,0,1,6,1,8,80,80,330,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n${ev.join('\n')}\n`, 'utf8');
  // 3. join with dissolves, blend the end back into the first frame (loop), burn captions; audio cut from the scene narration
  const first = path.join(work, 'first.mp4');
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', clips[0].out, '-t', String(LOOP), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', first]);
  const f = []; let label = '[0:v]'; let acc = clips[0].len;
  for (let i = 1; i < clips.length; i++) { const off = +(acc - 0.3).toFixed(3); f.push(`${label}[${i}:v]xfade=transition=fade:duration=0.3:offset=${off}[x${i}]`); label = `[x${i}]`; acc = off + clips[i].len; }
  const fi = clips.length;
  f.push(`${label}trim=duration=${D.toFixed(3)},setpts=PTS-STARTPTS[body]`);
  f.push(`[body][${fi}:v]xfade=transition=fade:duration=${LOOP}:offset=${(D - LOOP).toFixed(3)}[loop]`);
  f.push(`[loop]ass=filename=cap.ass:fontsdir='${style.captions.fontsDir.replace(':', '\\:')}'[vout]`);
  fs.writeFileSync(path.join(work, 'v.filter'), f.join(';'));
  const vid = path.join(work, 'video.mp4');
  await run(FFMPEG, ['-y', '-loglevel', 'error', ...clips.flatMap((c) => ['-i', path.basename(c.out)]), '-i', 'first.mp4', '-/filter_complex', 'v.filter', '-map', '[vout]', '-t', D.toFixed(3), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), 'video.mp4'], { cwd: work });
  // audio: cut, -14 LUFS, 20 ms in / 40 ms out only (no padding filter and the fast AAC coder: the default coder hangs on some of this narration)
  const wav = path.join(work, 'a.wav');
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-ss', p.t0.toFixed(3), '-t', D.toFixed(3), '-i', p.d.audio, '-af', `highpass=f=70,loudnorm=I=-12.8:TP=-1.5:LRA=9,afade=t=in:d=0.02,afade=t=out:st=${(D - 0.04).toFixed(3)}:d=0.04`, '-ar', '48000', '-ac', '1', wav]);
  const name = `${nn(sh.n)} - ${sh.slug}`;
  const outFile = path.join(outDir, `${name}${FINAL ? ' (1080x1920)' : ''}.mp4`);
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', vid, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-aac_coder', 'fast', '-b:a', '160k', '-t', D.toFixed(3), '-movflags', '+faststart', outFile]);
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-ss', '1.2', '-i', outFile, '-frames:v', '1', path.join(outDir, `${name}${FINAL ? ' (1080x1920)' : ''} - cover.png`)]);
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`short ${sh.n}: ${outFile} (${D.toFixed(1)} s, ${W}x${H})`);
}

const list = which === 'all' ? spec.shorts : spec.shorts.filter((s) => String(s.n) === which);
for (const sh of list) await build(sh);
