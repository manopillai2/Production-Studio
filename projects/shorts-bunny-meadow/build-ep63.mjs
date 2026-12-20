// Ep 63 Baa Baa Black Sheep Shorts (copy of build-ep60.mjs). Adds the number + colour badge (the film's overlay, not part of the 3D picture) in the portrait safe zone.
// Shorts builder for ep 57 (We Wish You a Merry Christmas) and ep 1 (Little by Little, Watch It Glow!) - copy of build-ep5556.mjs; --probe renders a framing sheet (3 frames per shot) instead of the Short, Stage 6 standards. Native 9:16 engine re-render; per-shot pan/zoom from shorts-ep5X.json
// (render-time only, no engine change); a Short may join two video segments over continuous audio (instrumental parts only). 540x960 previews.
// framing = { "<shot index>": [cx_from, cx_to, zoom, cy?] }: aim point as a fraction of the 16:9 film frame, eased across the shot.
// usage: STUDIO_URL=http://localhost:5201 node projects/shorts-bunny-meadow/build-ep57-1.mjs <57|1> [id|all] [--skip-render]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const EP = +process.argv[2]; if (EP !== 63) throw new Error('first argument: 63');
const FOURK = !!process.env.FOURK; // 2160x3840: only with approved_4k_words in the plan
const WORK = FOURK ? path.join(process.env.LOCALAPPDATA, `Temp/bm-shorts-ep${EP}-4k`) : path.join(HERE, `work-ep${EP}`); // 4K frames stay outside OneDrive
fs.mkdirSync(WORK, { recursive: true });
const BRAND = path.join(ROOT, 'assets/brand/v1');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PROF = path.join(process.env.TEMP || WORK, `edgeprof-shorts${EP}-${process.argv[3] || 'all'}`);
const cfg = JSON.parse(fs.readFileSync(path.join(HERE, `shorts-ep${EP}.json`), 'utf8'));
const FINAL = FOURK || !!process.env.FINAL; const OUT = path.join(ROOT, 'storage/media/shorts', cfg.film, FOURK ? `ep${EP}-final-4k` : FINAL ? `ep${EP}-final` : `ep${EP}-preview`); fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, PW = FOURK ? 2160 : FINAL ? 1080 : 540, PH = PW * 16 / 9, K = PW / 1080; // preview canvas; overlays are designed at 1080x1920 and scaled by K
const arg = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : 'all';
const url = (p) => pathToFileURL(p).href;
const FACE = `@font-face{font-family:Fredoka;src:url("${url(path.join(BRAND, 'fonts/Fredoka-Variable.ttf'))}");font-weight:300 700}`;
const base = (w, h) => `${FACE}html,body{margin:0;width:${w}px;height:${h}px;background:transparent;overflow:hidden}*{box-sizing:border-box}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const run = (bin, args, opt = {}) => execFileSync(bin, args, { stdio: ['ignore', 'ignore', 'inherit'], ...opt });

function shot(html, out, w, h) {
  const f = out.replace(/\.png$/, '.html'); fs.writeFileSync(f, html); fs.mkdirSync(PROF, { recursive: true });
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', `--user-data-dir=${PROF}`, '--hide-scrollbars', `--force-device-scale-factor=${FOURK ? 2 : 1}`, '--default-background-color=00000000', `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--screenshot=${out}`, url(f)], { stdio: 'ignore', timeout: 90000 });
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
  const png = path.join(WORK, `cap-${hash}.png`); if (fs.existsSync(png)) return png;
  const R = Math.ceil(words.length / 2);
  const rows = words.map((_, k) => `<div class=row style="position:absolute;width:1080px;left:${k < R ? 0 : 1080}px;top:${300 * (k % R)}px"><div class=t>${words.map((w, i) => `<span class="${i <= k ? 'on' : ''}">${esc(w)}</span>`).join(' ')}</div></div>`).join('');
  shot(`<!doctype html><meta charset=utf-8><style>${base(2160, 300 * R)}${CAPCSS}</style>${rows}`, png, 2160, 300 * R); return png;
}
function staticOverlay(badge) {
  const png = path.join(WORK, 'static-logo.png'); if (fs.existsSync(png)) return png;
  shot(`<!doctype html><meta charset=utf-8><style>${base(1080, 1920)}
img{position:absolute;left:34px;top:205px;width:250px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
</style>
<img src="${url(path.join(BRAND, '01-primary/bunny-meadow-horizontal.png'))}">`, png, 1080, 1920); return png;
}
function mascot() {
  const png = path.join(WORK, 'mascot.png'); if (fs.existsSync(png)) return png;
  shot(`<!doctype html><meta charset=utf-8><style>${base(1080, 1920)}
.w{position:absolute;left:0;top:0;width:600px;height:330px}
.bub{position:absolute;left:0;top:30px;width:400px;background:#FFF9F0;border:7px solid #FFC53D;border-radius:44px;padding:20px 26px;font:700 40px/1.12 Fredoka,'Segoe UI Emoji',sans-serif;color:#23305F;text-align:center;box-shadow:0 8px 0 rgba(35,48,95,.3)}
.bub b{color:#F4679A}
img{position:absolute;left:385px;top:0;width:215px;filter:drop-shadow(0 8px 10px rgba(35,48,95,.35))}</style>
<div class=w><div class=bub>Sing with us!<br><b>More songs</b> on Bunny Meadow 🐰</div><img src="${url(path.join(BRAND, '04-emblem-watermark/pip-head.png'))}"></div>`, png, 1080, 1920); return png;
}

// ---- build ---------------------------------------------------------------------------------------
const srt = parseSrt(path.join(ROOT, cfg.source_srt)); const AUDIO = path.join(ROOT, cfg.audio); const OFF = cfg.introOffset;
const staticPngs = {}; const mascotPng = mascot();
const list = cfg.shorts.filter((s) => arg === 'all' || String(s.id) === arg);
const EVAL = (clamp) => `(()=>{window.__E._applyHq&&window.__E._applyHq();const F=${JSON.stringify(cfg.framing)};const C=${JSON.stringify(clamp)};const base=window.__shoot;window.__shoot=(ts,q)=>ts.map(t0=>{const t=Math.min(Math.max(t0,C[0]),C[1]);const E=window.__E;let k=0;for(let i=0;i<E.times.length;i++)if(t>=E.times[i].start-0.0001)k=i;const s=E.times[k];const [a,b,z0=1,cy0=0.5,cy1=cy0,z1=z0]=F[k]||[0.5,0.5,1];let u=Math.min(1,Math.max(0,((t-s.start)/(s.end-s.start)-0.12)/0.76));u=u*u*(3-2*u);const cx=a+(b-a)*u;const cy=cy0+(cy1-cy0)*u;const z=z0+(z1-z0)*u;const c=E.camera;c.zoom=z;c.setViewOffset(${PW},${PH},(cx-0.5)*(256/81)*z*${PW},(cy-0.5)*z*${PH},${PW},${PH});E.renderAt(t);const src=E.renderer.domElement;const cv=window.__bc||(window.__bc=document.createElement('canvas'));cv.width=src.width;cv.height=src.height;const g=cv.getContext('2d');g.drawImage(src,0,0);window.__drawNumberBadge(g,cv.width,cv.height,t,[[55.18,59.5,1,'red','#e5383b'],[60.5,62.98,2,'blue','#2f6fe0'],[62.98,67.3,3,'yellow','#f5c518']],{cx:cv.width*0.8,cy:cv.height*0.27,r:cv.width*0.1});return cv.toDataURL('image/jpeg',q);});return 1})()`;
if (process.argv.includes('--probe')) {
  const times = JSON.parse(fs.readFileSync(path.join(WORK, 'times.json'), 'utf8'));
  for (const s of list) {
    const [a, b] = [s.segments[0][0], s.segments.at(-1)[1]]; const ts = [];
    times.forEach(([x, y], k) => { const lo = Math.max(a, x), hi = Math.min(b, y); if (hi - lo > 0.3) [0.1, 0.5, 0.9].forEach((f) => ts.push([k, +(lo + (hi - lo) * f).toFixed(2)])); });
    const dir = path.join(WORK, 'probe', `short-${s.id}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    run('node', [path.join(ROOT, 'tools/render/shorts-vertical.mjs'), String(cfg.episode), '--eval', EVAL(s.clamp || [0, 1e9]), '--probe', ts.map((x) => x[1]).join(','), '--out', dir, '--size', `${PW}x${PH}`], { env: { ...process.env, STUDIO_URL: process.env.STUDIO_URL || 'http://localhost:5173' }, stdio: ['ignore', 'inherit', 'inherit'], timeout: 600000 });
    // sheet: one row per shot (3 frames), rows of up to 4 shots per sheet image
    const byShot = {}; ts.forEach(([k, t]) => (byShot[k] ||= []).push(path.join(dir, `probe-${String(t).replace('.', '_')}.jpg`)));
    const ks = Object.keys(byShot); for (let g = 0; g < ks.length; g += 4) { const grp = ks.slice(g, g + 4); const fr = grp.flatMap((k) => byShot[k]); const ins = fr.flatMap((f) => ['-i', f]);
      const rows = []; for (let r = 0; r < fr.length; r += 6) rows.push(fr.slice(r, r + 6).map((_, i) => r + i));
      const fc = fr.map((_, i) => `[${i}:v]scale=270:480[p${i}]`); rows.forEach((r, ri) => fc.push(`${r.map((i) => `[p${i}]`).join('')}hstack=${r.length}${rows.length > 1 ? `,pad=1620:480[r${ri}]` : ''}`));
      if (rows.length > 1) fc.push(`${rows.map((_, ri) => `[r${ri}]`).join('')}vstack=${rows.length}`);
      run('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', fc.join(';'), '-frames:v', '1', path.join(dir, `sheet-shots-${grp.join('-')}.jpg`)]); }
    console.log(`probe short ${s.id}: shots ${ks.join(',')} -> ${dir}`);
  }
  process.exit(0);
}
for (const s of list) {
  const lines = s.extraCaptions ? [] : srt.filter((l) => l.start >= s.film_start - 0.05 && l.end <= s.film_end + 0.4);
  const start = s.film_start; const end = s.film_end; const D = +s.segments.reduce((a, [x, y]) => a + (y - x), 0).toFixed(3);
  console.log(`\n== Short ${s.id} ${s.title}: film ${start}-${end} (${D} s), ${lines.length} lyric lines`);
  const fdir = path.join(WORK, 'frames', `short-${s.id}`);
  if (!process.argv.includes('--skip-render')) {
    const plan = path.join(WORK, `plan-${s.id}.json`); fs.writeFileSync(plan, JSON.stringify({ shorts: s.segments.map(([x, y], i) => ({ id: `${s.id}-${i}`, start: x, end: y })) }));
    const clamp = s.clamp || [0, 1e9];
    // per-shot zoom/pan and first/last-shot hold, wrapped around the page's frame grabber (the engine is untouched)
    const ev = `(()=>{window.__E._applyHq&&window.__E._applyHq();const F=${JSON.stringify(cfg.framing)};const C=${JSON.stringify(clamp)};const base=window.__shoot;window.__shoot=(ts,q)=>ts.map(t0=>{const t=Math.min(Math.max(t0,C[0]),C[1]);const E=window.__E;let k=0;for(let i=0;i<E.times.length;i++)if(t>=E.times[i].start-0.0001)k=i;const s=E.times[k];const [a,b,z0=1,cy0=0.5,cy1=cy0,z1=z0]=F[k]||[0.5,0.5,1];let u=Math.min(1,Math.max(0,((t-s.start)/(s.end-s.start)-0.12)/0.76));u=u*u*(3-2*u);const cx=a+(b-a)*u;const cy=cy0+(cy1-cy0)*u;const z=z0+(z1-z0)*u;const c=E.camera;c.zoom=z;c.setViewOffset(${PW},${PH},(cx-0.5)*(256/81)*z*${PW},(cy-0.5)*z*${PH},${PW},${PH});E.renderAt(t);const src=E.renderer.domElement;const cv=window.__bc||(window.__bc=document.createElement('canvas'));cv.width=src.width;cv.height=src.height;const g=cv.getContext('2d');g.drawImage(src,0,0);window.__drawNumberBadge(g,cv.width,cv.height,t,[[55.18,59.5,1,'red','#e5383b'],[60.5,62.98,2,'blue','#2f6fe0'],[62.98,67.3,3,'yellow','#f5c518']],{cx:cv.width*0.8,cy:cv.height*0.27,r:cv.width*0.1});return cv.toDataURL('image/jpeg',q);});return 1})()`;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        run('node', [path.join(ROOT, 'tools/render/shorts-vertical.mjs'), String(cfg.episode), '--plan', plan, '--eval', ev, '--out', path.join(WORK, 'frames'), '--size', `${PW}x${PH}`, '--fps', String(FPS), ...(FINAL ? ['--q', '0.97', '--approved', FOURK ? cfg.approved_4k_words : cfg.approved_words, ...(FOURK ? ['--approved-4k', cfg.approved_4k_words] : [])] : ['--q', '0.92'])], { env: { ...process.env, STUDIO_URL: process.env.STUDIO_URL || 'http://localhost:5173' }, stdio: ['ignore', 'inherit', 'inherit'], timeout: FOURK ? 3600000 : 420000 });
        break;
      } catch (e) { if (attempt === 4) throw e; console.log('   render attempt', attempt, 'failed (page load race); retrying'); }
    }
    fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir, { recursive: true }); let k = 0;
    s.segments.forEach((_, i) => { const d = path.join(WORK, 'frames', `short-${s.id}-${i}`); for (const f of fs.readdirSync(d).sort()) fs.renameSync(path.join(d, f), path.join(fdir, `f${String(k++).padStart(6, '0')}.jpg`)); fs.rmSync(d, { recursive: true, force: true }); });
  }
  // karaoke caption states
  const inputs = ['-framerate', String(FPS), '-i', path.join(fdir, 'f%06d.jpg'), '-ss', String(+(start - OFF).toFixed(3)), '-t', String(D), '-i', AUDIO,
    '-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', path.join(fdir, 'f000000.jpg')];
  const sPng = staticPngs[s.badge] ||= staticOverlay(s.badge); inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', sPng);
  inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', mascotPng);
  const g = []; let last = 'v0'; let n = 4; // inputs 0 frames,1 audio,2 first,3 static,4 mascot
  g.push(`[0:v]scale=${PW}:${PH}:flags=lanczos,format=yuv420p[v0]`);
  g.push(`[2:v]scale=${PW}:${PH},format=yuva420p,fade=t=in:st=${(D - 0.28).toFixed(2)}:d=0.28:alpha=1[loop]`);
  g.push(`[${last}][loop]overlay=0:0:shortest=1[b1]`); last = 'b1';
  g.push(`[3:v]scale=${PW}:${PH}[st]`); g.push(`[${last}][st]overlay=0:0[b2]`); last = 'b2';
  let ci = 0; const caps = [];
  const ls = [...lines.map((l) => ({ ...l })), ...(s.extraCaptions || []).map((x) => ({ start: x.film_from, end: x.film_to, text: x.text, extra: true }))];
  ls.forEach((l, li) => {
    const words = l.text.split(/\s+/).filter(Boolean); const hash = crypto.createHash('md5').update(words.join('|')).digest('hex').slice(0, 10);
    const sheet = captionSheet(words, hash); const dur = (l.end - l.start) * (l.extra ? 1 : 0.9); const w = words.map(syl); const tot = w.reduce((a, b) => a + b, 0);
    inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(D), '-i', sheet); n++;
    const a0 = li === 0 && !l.extra ? 0 : l.start - start; const next = ls[li + 1]; const lineEnd = Math.min(D, l.end - start + 0.1, next ? next.start - start - 0.001 : D);
    g.push(`[${n}:v]scale=${2 * PW}:-1,split=${words.length}${words.map((_, k) => `[s${li}_${k}]`).join('')}`);
    let acc = 0;
    words.forEach((_, k) => {
      const ts = k === 0 ? a0 : l.start - start + (acc / tot) * dur; acc += w[k]; const te = k === words.length - 1 ? lineEnd : l.start - start + (acc / tot) * dur;
      g.push(`[s${li}_${k}]crop=${PW}:${Math.round(300 * K)}:${k < Math.ceil(words.length / 2) ? 0 : PW}:${Math.round(300 * K) * (k % Math.ceil(words.length / 2))}[c${li}_${k}]`);
      g.push(`[${last}][c${li}_${k}]overlay=0:${Math.round((1470 - 300) * K)}:enable='between(t,${ts.toFixed(3)},${te.toFixed(3)})'[o${++ci}]`); last = `o${ci}`;
    });
  });
  // mascot teaser in the last 2.6 s, slides in from the right edge (top-right, clear of Shorts buttons)
  const T0 = (D - 2.6).toFixed(2);
  g.push(`[4:v]scale=${Math.round(1080 * K)}:${Math.round(1920 * K)},crop=${Math.round(600 * K)}:${Math.round(330 * K)}:0:0,format=rgba[m]`);
  g.push(`[${last}][m]overlay=x='${PW}-${Math.round(600 * K)}*min(1,(t-${T0})/0.4)*(1+0.06*sin(3.1416*min(1,(t-${T0})/0.4)))+${Math.round(20 * K)}*min(1,(t-${T0})/0.4)':y=${Math.round((s.teaserY || 240) * K)}:enable='gte(t,${T0})'[vout]`);
  const pre = `aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:st=0:d=0.02,afade=t=out:st=${(D - 0.04).toFixed(3)}:d=0.04`;
  const m = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(+(start - OFF).toFixed(3)), '-t', String(D), '-i', AUDIO, '-af', pre + ',loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const mj = JSON.parse((m.stderr || '').match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0] || 'null');
  g.push(`[1:a]${pre},loudnorm=I=-14:TP=-2:LRA=11:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true[aout]`);
  const gf = path.join(WORK, `graph-${s.id}.txt`); fs.writeFileSync(gf, g.join(';\n'));
  const out = path.join(OUT, `short-${s.id}-${s.slug}-ep${EP}-${FINAL ? 'final' : 'preview'}.mp4`);
  run('ffmpeg', ['-v', 'error', '-y', '-threads', '4', ...inputs, '-/filter_complex', gf, '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-preset', 'slow', '-crf', FOURK ? '16' : FINAL ? '14' : '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', String(D), '-movflags', '+faststart', out]);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
  console.log(`   -> ${path.relative(ROOT, out)}  ${(+dur).toFixed(1)} s  ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
}
console.log('\nDone.');
