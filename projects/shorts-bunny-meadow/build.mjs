// Bunny Meadow Shorts builder: cuts YouTube Shorts (1080x1920) from an existing finished 4K film.
// Read-only on the source film. Output: storage/media/shorts/<film>/. Not published anywhere.
// Usage: node projects/shorts-bunny-meadow/build.mjs [id|all] [--keep]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const WORK = path.join(HERE, 'work');
const BRAND = path.join(ROOT, 'assets/brand/v1');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const EDGE_PROFILE = path.join(process.env.TEMP || WORK, 'edgeprof-shorts');

const film = JSON.parse(fs.readFileSync(path.join(HERE, 'shorts.json'), 'utf8'));
const SRC = path.join(ROOT, film.source);
const OUT = path.join(ROOT, 'storage/media/shorts', film.film);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(WORK, { recursive: true });

// ---- layout (1080x1920 canvas) ------------------------------------------
const CW = 1080, CH = 1920;
const SRC_W = 3840;
const WIN_W = 1332, WIN_H = 1850;      // window cut from the 4K frame (above the burned-in lyric strip and corner logo)
const FG_H = 1500, FG_Y = 150;         // window is shown 1080x1500 at y=150 (bottom UI band starts ~y=1530)
const FPS = 30, OUTRO_S = 2.8;

const url = (p) => pathToFileURL(p).href;
const font = url(path.join(BRAND, 'fonts/Fredoka-Variable.ttf'));
const FACE = `@font-face{font-family:Fredoka;src:url("${font}");font-weight:300 700}`;
const BASE = `${FACE}html,body{margin:0;width:${CW}px;height:${CH}px;background:transparent;overflow:hidden}*{box-sizing:border-box}`;

function parseSrt(file) {
  const t = (s) => { const m = s.match(/(\d+):(\d+):(\d+)[,.](\d+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000; };
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n\r?\n/).map((b) => {
    const l = b.trim().split(/\r?\n/); if (l.length < 3) return null;
    const [a, z] = l[1].split('-->'); return { start: t(a), end: t(z), text: l.slice(2).join(' ') };
  }).filter(Boolean);
}

function renderPng(html, out) {
  const htmlFile = out.replace(/\.png$/, '.html');
  fs.writeFileSync(htmlFile, html);
  fs.mkdirSync(EDGE_PROFILE, { recursive: true });
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', `--user-data-dir=${EDGE_PROFILE}`, '--hide-scrollbars', '--default-background-color=00000000',
    `--window-size=${CW},${CH}`, '--virtual-time-budget=3000', `--screenshot=${out}`, url(htmlFile)], { stdio: 'ignore', timeout: 90000 });
  if (!fs.existsSync(out)) throw new Error('PNG not produced: ' + out);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const capHtml = (text) => `<!doctype html><meta charset=utf-8><style>${BASE}
.cap{position:absolute;left:70px;right:70px;bottom:${CH - 1470}px;text-align:center;font:700 76px/1.12 Fredoka,sans-serif;color:#fff;-webkit-text-stroke:16px #23305F;paint-order:stroke fill;text-shadow:0 9px 0 rgba(35,48,95,.5)}
</style><div class=cap>${esc(text)}</div>`;
const hookHtml = (text) => `<!doctype html><meta charset=utf-8><style>${BASE}
.w{position:absolute;left:0;right:0;top:310px;text-align:center}.h{display:inline-block;max-width:980px;text-align:center;font:700 62px/1.12 Fredoka,'Segoe UI Emoji',sans-serif;color:#23305F;background:rgba(255,249,240,.94);border:8px solid #FFC53D;border-radius:60px;padding:22px 48px;box-shadow:0 10px 0 rgba(35,48,95,.35)}
</style><div class=w><div class=h>${esc(text)}</div></div>`;
const uiHtml = () => `<!doctype html><meta charset=utf-8><style>${BASE}
img{position:absolute;left:36px;top:${FG_Y + 22}px;width:270px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
</style><img src="${url(path.join(BRAND, '01-primary/bunny-meadow-horizontal.png'))}">`;
const outroHtml = (extra) => `<!doctype html><meta charset=utf-8><style>${BASE}
body{background:linear-gradient(#BDE6FA 0%,#E7F6FF 55%,#FFF9F0 100%)}
.hill1{position:absolute;left:-200px;right:-200px;bottom:-330px;height:760px;border-radius:50%;background:#A6DC6B}
.hill2{position:absolute;left:-60px;right:-420px;bottom:-420px;height:700px;border-radius:50%;background:#4CAF5A}
.logo{position:absolute;left:50%;top:150px;width:860px;transform:translateX(-50%)}
.pip{position:absolute;left:50%;top:520px;width:440px;transform:translateX(-50%);filter:drop-shadow(0 14px 18px rgba(35,48,95,.3))}
.t{position:absolute;left:60px;right:60px;top:1010px;text-align:center;font:700 82px/1.1 Fredoka,'Segoe UI Emoji',sans-serif;color:#23305F}
.t b{color:#F4679A}
.x{position:absolute;left:60px;right:60px;top:880px;text-align:center;font:700 64px Fredoka,'Segoe UI Emoji',sans-serif;color:#2C7A45}
.pill{position:absolute;left:50%;top:1330px;transform:translateX(-50%);background:#F4679A;color:#fff;font:700 62px Fredoka,'Segoe UI Emoji',sans-serif;padding:20px 64px;border-radius:70px;box-shadow:0 10px 0 #C4437A;white-space:nowrap}
</style><div class=hill1></div><div class=hill2></div>
<img class=logo src="${url(path.join(BRAND, '01-primary/bunny-meadow-horizontal.png'))}">
<img class=pip src="${url(path.join(BRAND, '06-youtube/profile-circle-3d-800.png'))}">
${extra ? `<div class=x>${esc(extra)}</div>` : ''}
<div class=t>Check our <b>YouTube</b> channel for more!</div>
<div class=pill>▶ Subscribe 🔔</div>`;

// smooth pan path: keyframes [[abs_time, centre_fraction_of_frame_width]] -> ffmpeg expression in t (seconds from segment start)
function centreExpr(keys, start) {
  const k = keys.map(([t, c]) => [+(t - start).toFixed(3), c]);
  const parts = [`lt(t,${k[0][0]})*${k[0][1]}`, `gte(t,${k[k.length - 1][0]})*${k[k.length - 1][1]}`];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, c0] = k[i], [t1, c1] = k[i + 1], u = `((t-${t0})/${(t1 - t0).toFixed(3)})`;
    parts.push(`gte(t,${t0})*lt(t,${t1})*(${c0}+(${(c1 - c0).toFixed(4)})*${u}*${u}*(3-2*${u}))`);
  }
  return parts.join('+');
}

const cues = parseSrt(SRC.replace(/\.mp4$/, '.srt'));
const arg = process.argv[2] || 'all';
const list = film.shorts.filter((s) => arg === 'all' || String(s.id) === arg);
const run = (bin, args) => execFileSync(bin, args, { stdio: ['ignore', 'ignore', 'inherit'] });

// shared overlays
renderPng(uiHtml(), path.join(WORK, 'ui.png'));

for (const s of list) {
  const D = +(s.end - s.start).toFixed(3);
  const dir = path.join(WORK, `short-${s.id}`);
  fs.mkdirSync(dir, { recursive: true });
  console.log(`\n== Short ${s.id}: ${s.title} (${D}s)`);

  // overlays: ui, hook, captions
  const overlays = [{ png: path.join(WORK, 'ui.png'), on: null }];
  renderPng(hookHtml(s.hook), path.join(dir, 'hook.png'));
  overlays.push({ png: path.join(dir, 'hook.png'), on: `lt(t,3.2)` });
  const caps = cues.filter((c) => c.end > s.start + 0.2 && c.start < s.end - 0.1)
    .map((c) => ({ text: c.text, a: Math.max(0, c.start - s.start - 0.05), b: Math.min(D, c.end - s.start + 0.1) }));
  if (s.extraCaption) caps.push({ text: s.extraCaption.text, a: s.extraCaption.from - s.start, b: s.extraCaption.to - s.start });
  caps.forEach((c, i) => { const p = path.join(dir, `cap-${i}.png`); renderPng(capHtml(c.text), p); overlays.push({ png: p, on: `between(t,${c.a.toFixed(2)},${c.b.toFixed(2)})` }); });
  console.log('   captions:', caps.map((c) => `${c.a.toFixed(1)}-${c.b.toFixed(1)} "${c.text}"`).join(' | '));

  // body: window pan on 4K + blurred backdrop + overlays
  const centre = centreExpr(s.keys, s.start);
  const fx = `max(0,min(${SRC_W - WIN_W},(${centre})*${SRC_W}-${WIN_W / 2}))`;
  const bw = CW / 3; // backdrop is cut from a 640px-high copy, then blurred and enlarged
  const g = [];
  g.push(`[0:v]fps=${FPS},split=2[a][b]`);
  g.push(`[a]crop=${WIN_W}:${WIN_H}:x='${fx}':y=0,scale=${CW}:${FG_H}:flags=lanczos,format=yuv420p[fg]`);
  g.push(`[b]crop=iw:${WIN_H}:0:0,scale=-2:640,crop=${bw}:640:x='max(0,min(iw-${bw},(${centre})*iw-${bw / 2}))':y=0,gblur=sigma=6,scale=${CW}:${CH}:flags=bicubic,eq=saturation=1.35:brightness=-0.05[bg]`);
  g.push(`[bg][fg]overlay=0:${FG_Y}[v0]`);
  let last = 'v0';
  overlays.forEach((o, i) => { const out = `v${i + 1}`; g.push(`[${last}][${i + 1}:v]overlay=0:0${o.on ? `:enable='${o.on}'` : ''}[${out}]`); last = out; });
  g.push(`[${last}]fade=t=in:st=0:d=0.25,fade=t=out:st=${(D - 0.3).toFixed(2)}:d=0.3:color=0xBDE6FA[vout]`);
  g.push(`[0:a]afade=t=in:st=0:d=0.06,afade=t=out:st=${(D - 0.45).toFixed(2)}:d=0.45[aout]`);
  const script = path.join(dir, 'graph.txt');
  fs.writeFileSync(script, g.join(';\n'));

  const body = path.join(dir, 'body.mp4');
  const inputs = ['-ss', String(s.start), '-t', String(D), '-i', SRC];
  overlays.forEach((o) => inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', o.png));
  run('ffmpeg', ['-v', 'error', '-y', '-threads', '4', ...inputs, '-/filter_complex', script, '-map', '[vout]', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '256k', '-t', String(D), body]);

  // outro card
  const outPng = path.join(dir, 'outro.png');
  renderPng(outroHtml(s.outroExtra), outPng);
  const outro = path.join(dir, 'outro.mp4');
  run('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', String(FPS), '-t', String(OUTRO_S), '-i', outPng, '-i', path.join(BRAND, '07-intro/bunny-meadow-signature.wav'),
    '-filter_complex', `[0:v]zoompan=z='1+0.0007*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${CW}x${CH}:fps=${FPS},fade=t=in:st=0:d=0.25:color=0xBDE6FA,format=yuv420p[v];[1:a]atrim=0:${OUTRO_S},afade=t=out:st=${OUTRO_S - 0.5}:d=0.5,aresample=48000,aformat=channel_layouts=stereo[a]`,
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'fast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '256k', '-t', String(OUTRO_S), outro]);

  // final: concat + loudness for Shorts (-14 LUFS)
  const final = path.join(OUT, `short-${s.id}-${s.slug}.mp4`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', body, '-i', outro, '-filter_complex', '[0:v]setsar=1[s0];[1:v]setsar=1[s1];[s0][0:a][s1][1:a]concat=n=2:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]',
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', final]);
  // cover still (hook visible) + QA sheet
  run('ffmpeg', ['-v', 'error', '-y', '-ss', '1.6', '-i', final, '-frames:v', '1', '-q:v', '2', path.join(OUT, `short-${s.id}-${s.slug}-cover.jpg`)]);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final]).toString().trim();
  console.log(`   -> ${path.relative(ROOT, final)}  ${(+dur).toFixed(1)}s  ${(fs.statSync(final).size / 1048576).toFixed(1)} MB`);
}
console.log('\nDone.');
