// Ep 39 (What's Beneath the Christmas Tree?) Shorts: native vertical re-render of the 4K film's scene, per-shot vertical camera
// (director-ep39.page.js), karaoke from the measured word times, logo, Pip teaser, loop. 540x960 previews; FINAL=1 only after approval.
// Needs a studio server holding the v7 shots of ep 39 (private copy storage-ep39). usage: STUDIO_URL=http://localhost:5199 node .../build-ep39.mjs [id|all]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const WORK = path.join(HERE, 'work-ep39'); fs.mkdirSync(WORK, { recursive: true });
const BRAND = path.join(ROOT, 'assets/brand/v1');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PROF = path.join(process.env.TEMP || WORK, 'edgeprof-shorts2');
const cfg = JSON.parse(fs.readFileSync(path.join(HERE, 'shorts-ep39.json'), 'utf8'));
const FINAL = !!process.env.FINAL; const UHD = FINAL && !!process.env.UHD;
// UHD = vertical 4K 2160x3840
const OUT = path.join(ROOT, 'storage/media/shorts', cfg.film, UHD ? 'ep39-final-4k' : FINAL ? 'ep39-final' : 'ep39-preview'); fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, PW = UHD ? 2160 : FINAL ? 1080 : 540, PH = UHD ? 3840 : FINAL ? 1920 : 960, K = UHD ? 2 : FINAL ? 1 : 0.5, SS = UHD ? 2 : 1;
const FR = process.env.FRAMES_DIR || path.join(WORK, 'frames'); // 4K frames go outside the OneDrive folder // preview canvas; overlays are designed at 1080x1920 and scaled by K
const arg = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'all';
const url = (p) => pathToFileURL(p).href;
const FACE = `@font-face{font-family:Fredoka;src:url("${url(path.join(BRAND, 'fonts/Fredoka-Variable.ttf'))}");font-weight:300 700}`;
const base = (w, h) => `${FACE}html,body{margin:0;width:${w}px;height:${h}px;background:transparent;overflow:hidden}*{box-sizing:border-box}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const run = (bin, args, opt = {}) => execFileSync(bin, args, { stdio: ['ignore', 'ignore', 'inherit'], ...opt });

function shot(html, out, w, h) {
  const f = out.replace(/\.png$/, '.html'); fs.writeFileSync(f, html); fs.mkdirSync(PROF, { recursive: true });
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', `--force-device-scale-factor=${SS}`, `--user-data-dir=${PROF}`, '--hide-scrollbars', '--default-background-color=00000000', `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--screenshot=${out}`, url(f)], { stdio: 'ignore', timeout: 90000 });
  if (!fs.existsSync(out)) throw new Error('no png ' + out);
}
const parseSrt = (file) => { const t = (s) => { const m = s.match(/(\d+):(\d+):(\d+)[,.](\d+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000; };
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n\r?\n/).map((b) => { const l = b.trim().split(/\r?\n/); if (l.length < 3) return null; const [a, z] = l[1].split('-->'); return { start: t(a), end: t(z), text: l.slice(2).join(' ') }; }).filter(Boolean); };
const syl = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z']/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length);

// ---- overlays ----------------------------------------------------------------------------------
const CAPCSS = `.row{height:300px;display:flex;align-items:flex-end;justify-content:center;padding:0 60px 14px;text-align:center}
.t{font:700 78px/1.1 Fredoka,'Segoe UI Emoji',sans-serif;color:#fff;-webkit-text-stroke:17px #23305F;paint-order:stroke fill;text-shadow:0 9px 0 rgba(35,48,95,.5)}
.on{color:#FFD23F}`;
function captionSheet(words, hash) {
  const png = path.join(WORK, `cap2-${SS}x-${hash}.png`); const per = Math.ceil(words.length / 2); if (fs.existsSync(png)) return png;
  const rows = words.map((_, k) => `<div class=row><div class=t>${words.map((w, i) => `<span class="${i <= k ? 'on' : ''}">${esc(w)}</span>`).join(' ')}</div></div>`).join('');
  shot(`<!doctype html><meta charset=utf-8><style>${base(2160, 300 * per)}${CAPCSS}.g{display:grid;grid-auto-flow:column;grid-template-rows:repeat(${per},300px);grid-template-columns:1080px 1080px}</style><div class=g>${rows}</div>`, png, 2160, 300 * per); return png;
}
function staticOverlay(badge) {
  const png = path.join(WORK, `static-logo-${SS}x.png`);
  shot(`<!doctype html><meta charset=utf-8><style>${base(1080, 1920)}
img{position:absolute;left:34px;top:205px;width:250px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
</style>
<img src="${url(path.join(BRAND, '01-primary/bunny-meadow-horizontal.png'))}">`, png, 1080, 1920); return png;
}
function mascot() {
  const png = path.join(WORK, `mascot-${SS}x.png`);
  shot(`<!doctype html><meta charset=utf-8><style>${base(1080, 1920)}
.w{position:absolute;left:0;top:0;width:600px;height:330px}
.bub{position:absolute;left:0;top:30px;width:400px;background:#FFF9F0;border:7px solid #FFC53D;border-radius:44px;padding:20px 26px;font:700 40px/1.12 Fredoka,'Segoe UI Emoji',sans-serif;color:#23305F;text-align:center;box-shadow:0 8px 0 rgba(35,48,95,.3)}
.bub b{color:#F4679A}
img{position:absolute;left:385px;top:0;width:215px;filter:drop-shadow(0 8px 10px rgba(35,48,95,.35))}</style>
<div class=w><div class=bub>Sing with Pip!<br><b>More songs</b> on Bunny Meadow 🐰</div><img src="${url(path.join(BRAND, '04-emblem-watermark/pip-head.png'))}"></div>`, png, 1080, 1920); return png;
}

// ---- build ---------------------------------------------------------------------------------------
if (FINAL && !process.env.SHORTS_APPROVED_WORDS) throw new Error('FINAL needs SHORTS_APPROVED_WORDS="<the user\'s own words>"');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, cfg.timing), 'utf8')); const AUDIO = path.join(ROOT, cfg.audio); const OFF = 0; // times here are SCENE seconds
const staticPngs = {}; const mascotPng = mascot();
const DIRECTOR = fs.readFileSync(path.join(HERE, 'director-ep39.page.js'), 'utf8').replace(/^\/\/.*$/gm, '').replace(/^\s+/gm, '');
const list = cfg.shorts.filter((s) => arg === 'all' || String(s.id) === arg);
for (const s of list) {
  const lines = T.lines.slice(s.lines[0], s.lines[1] + 1);
  const start = s.start; const D = +(s.end - start).toFixed(3);
  console.log(`\n== Short ${s.id} ${s.title}: scene ${start}-${s.end} (${D} s), ${lines.length} lyric lines`);
  const fdir = path.join(FR, `short-${s.id}`);
  if (!process.argv.includes('--skip-render')) {
    const plan = path.join(WORK, `plan-${s.id}.json`); fs.writeFileSync(plan, JSON.stringify({ shorts: [{ id: s.id, start, end: s.end }] }));
    const dcfg = `window.__DCFG=${JSON.stringify({ lo: s.clampLo ?? start, hi: s.end - 0.01, shots: cfg.directions })};`;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        run('node', [path.join(ROOT, 'tools/render/shorts-vertical.mjs'), String(cfg.episode), '--eval', dcfg + DIRECTOR, '--plan', plan, '--out', FR, '--size', `${PW}x${PH}`, '--fps', String(FPS), ...(FINAL ? ['--q', '0.97', '--approved', process.env.SHORTS_APPROVED_WORDS, ...(UHD ? ['--approved-4k', process.env.SHORTS_APPROVED_WORDS] : [])] : ['--q', '0.92'])], { env: { ...process.env, STUDIO_URL: process.env.STUDIO_URL || 'http://localhost:5199' }, stdio: ['ignore', 'inherit', 'inherit'], timeout: UHD ? 1500000 : 420000 });
        break;
      } catch (e) { if (attempt === 3) throw e; console.log('   render attempt', attempt, 'failed; retrying'); }
    }
  }
  // karaoke caption states
  const inputs = ['-framerate', String(FPS), '-i', path.join(fdir, 'f%06d.jpg'), '-ss', String(start - OFF), '-t', String(D), '-i', AUDIO,
    '-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', path.join(fdir, 'f000000.jpg')];
  const sPng = staticPngs.logo ||= staticOverlay(); inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', sPng);
  inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', mascotPng);
  const g = []; let last = 'v0'; let n = 4; // inputs 0 frames,1 audio,2 first,3 static,4 mascot
  g.push(`[0:v]scale=${PW}:${PH}:flags=lanczos,format=yuv420p[v0]`);
  g.push(`[2:v]scale=${PW}:${PH},format=yuva420p,fade=t=in:st=${(D - 0.28).toFixed(2)}:d=0.28:alpha=1[loop]`);
  g.push(`[${last}][loop]overlay=0:0:shortest=1[b1]`); last = 'b1';
  g.push(`[3:v]scale=${PW}:${PH}[st]`); g.push(`[${last}][st]overlay=0:0[b2]`); last = 'b2';
  let ci = 0; const caps = [];
  lines.forEach((l, li) => {
    const words = l.text.split(/\s+/).filter(Boolean); if (l.words.length !== words.length) throw new Error('word times do not match: ' + l.text);
    const hash = crypto.createHash('md5').update(words.join('|')).digest('hex').slice(0, 10); const sheet = captionSheet(words, hash);
    inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', sheet); n++;
    const next = lines[li + 1]?.start ?? Infinity; const lineEnd = Math.min(D, Math.min(l.end + 0.15, next) - start);
    g.push(`[${n}:v]scale=${PW * 2}:-1,split=${words.length}${words.map((_, k) => `[s${li}_${k}]`).join('')}`);
    words.forEach((_, k) => {
      const ts = k === 0 ? (li === 0 ? 0 : l.start - start) : l.words[k].start - start; const te = k === words.length - 1 ? lineEnd : l.words[k + 1].start - start;
      const per = Math.ceil(words.length / 2); g.push(`[s${li}_${k}]crop=${PW}:${Math.round(300 * K)}:${Math.floor(k / per) * PW}:${Math.round(300 * K) * (k % per)}[c${li}_${k}]`);
      g.push(`[${last}][c${li}_${k}]overlay=0:${Math.round((1470 - 300) * K)}:enable='gte(t,${ts.toFixed(3)})*lt(t,${te.toFixed(3)})'[o${++ci}]`); last = `o${ci}`;
    });
  });
  // mascot teaser in the last 2.6 s, slides in from the right edge (top-right, clear of Shorts buttons)
  const T0 = (D - 2.6).toFixed(2);
  g.push(`[4:v]scale=${Math.round(1080 * K)}:${Math.round(1920 * K)},crop=${Math.round(600 * K)}:${Math.round(330 * K)}:0:0,format=rgba[m]`);
  g.push(`[${last}][m]overlay=x='${PW}-${Math.round(600 * K)}*min(1,(t-${T0})/0.4)*(1+0.06*sin(3.1416*min(1,(t-${T0})/0.4)))+${Math.round(20 * K)}*min(1,(t-${T0})/0.4)':y=${Math.round(190 * K)}:enable='gte(t,${T0})'[vout]`);
  const pre = `aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:st=0:d=0.02,afade=t=out:st=${(D - 0.04).toFixed(3)}:d=0.04`;
  const m = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(start - OFF), '-t', String(D), '-i', AUDIO, '-af', pre + ',loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const mj = JSON.parse((m.stderr || '').match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0] || 'null');
  g.push(`[1:a]${pre},loudnorm=I=-14:TP=-2:LRA=11:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true[aout]`);
  const gf = path.join(WORK, `graph-${s.id}.txt`); fs.writeFileSync(gf, g.join(';\n'));
  const out = path.join(OUT, `short-${s.id}-${s.slug}-ep39-${FINAL ? 'final' : 'preview'}.mp4`);
  run('ffmpeg', ['-v', 'error', '-y', '-threads', '4', ...inputs, '-/filter_complex', gf, '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-preset', 'slow', '-crf', UHD ? '16' : FINAL ? '14' : '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', String(D), '-movflags', '+faststart', out]);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
  console.log(`   -> ${path.relative(ROOT, out)}  ${(+dur).toFixed(1)} s  ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
}
console.log('\nDone.');
