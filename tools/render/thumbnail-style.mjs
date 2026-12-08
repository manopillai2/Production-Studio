// Studio thumbnail style "B5c sticker" (user choice, 6 Dec 2026; standard for every new thumbnail).
// Title: Segoe Print Bold, mixed case, red #E3112B, white outline + outer navy ring, centred, near the top (y 70).
// Subtitle (the rhyme name): Segoe Print Bold, white, navy outline, centred under the title. Bunny Meadow wordmark bottom-left, 700 px wide at 1920.
// Output 1920x1080 JPEG (YouTube: 16:9, under 2 MB, readable at 160x90).
// usage: node tools/render/thumbnail-style.mjs --in <frame.png> --out <thumb.jpg> --title "Christmas Tree Song" --sub "Little by Little, Watch It Glow!"
//   [--crop W:H:X:Y]            source crop (px of the input), default = whole frame; keep captions and corner watermarks outside it
//   [--boost tree,star,bowl]    enlarge props with a feathered 2D blow-up (regions are in source px, Christmas-room frame of episode 1; edit REGIONS for other shots)
//   [--sparkle]                 gold sparkles around the star      [--soft 0..1] bloom + low-contrast colourful grade (default 0.6)
//   [--tree tree.png]           lay a thumbnail-only tree (tools/render/thumbnail-tree.mjs) over the old one; a wall patch hides the old tree top (--patch x:y:w:h:srcx in output px, default 1380:175:450:535:1850)
//   [--size px]                 title font size (default 135; smaller for long titles)
//   [--logo-right]              wordmark bottom-right, when the bottom-left holds a character
//   [--logo path]               default client/public/brand/wordmark-candy.png
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : (a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[i + 1]); };
const IN = opt('in'), OUT = opt('out'); if (!IN || !OUT) { console.error('need --in and --out'); process.exit(2); }
const TITLE = opt('title', 'Christmas Tree Song'), SUB = opt('sub', '');
const [CW, CH, CX, CY] = String(opt('crop', '3840:2160:0:0')).split(':').map(Number);
const boost = String(opt('boost', '')).split(',').filter(Boolean); const soft = Number(opt('soft', 0.6)); const sparkle = !!opt('sparkle', false);
const TREE = opt('tree', ''); const PATCH = String(opt('patch', '1380:175:450:535:1850')).split(':').map(Number);
const LOGO = opt('logo', path.join(ROOT, 'client/public/brand/wordmark-candy.png'));
const K = 1920 / CW; const O = (v, c) => Math.round((v - c) * K); // source px -> output px
// props in SOURCE px of the episode 1 family frame (x0, x1, y0; bottom = crop bottom, anchored), factor
const REGIONS = { tree: { x0: 2600, x1: 3800, y0: 120, f: Number(opt('treef', 1.12)) }, bowl: { x0: 2050, x1: 2500, y0: 1560, f: Number(opt('bowlf', 1.15)) } };
const STAR = { cx: 3175, cy: 360, w: 300, h: 260, f: 1.7 };
const font = "fontfile='C\\:/Windows/Fonts/segoeprb.ttf'"; const sym = "fontfile='C\\:/Windows/Fonts/seguisym.ttf'";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thumb-')); const tf = (name, text) => { const p = path.join(tmp, name); fs.writeFileSync(p, text, 'utf8'); return p.replace(/\\/g, '/').replace(':', '\\:'); };
let g = []; let cur = 'v0';
g.push(`[0:v]crop=${CW}:${CH}:${CX}:${CY},scale=1920:1080:flags=lanczos,format=yuv420p[${cur}]`);
let n = 0;
if (TREE) { n++; const [px, py, pw, ph, sx] = PATCH; g.push(`[${cur}]split[pb${n}][ps${n}]`, `[ps${n}]crop=40:${ph}:${sx}:${py},scale=${pw}:${ph}[pr${n}]`, `color=c=black:s=${pw}x${ph},format=gray,geq=lum='255*clip(min(min(X,W-X)/90,min(Y,H-Y)/70),0,1)'[pm${n}]`, `[pr${n}][pm${n}]alphamerge[pa${n}]`, `[pb${n}][pa${n}]overlay=${px}:${py}[pv${n}]`, `[2:v]scale=1920:1080:flags=lanczos,format=rgba[tr${n}]`, `[pv${n}][tr${n}]overlay=0:0[v${n}]`); cur = 'v' + n; }
const lift = (name, w, h, mask) => { /* returns label of an alpha-feathered ellipse mask */ };
for (const name of boost) {
  n++; let label;
  if (name === 'star') {
    const w = Math.round(STAR.w * K), h = Math.round(STAR.h * K), x = O(STAR.cx - STAR.w / 2, CX), y = O(STAR.cy - STAR.h / 2, CY); const nw = Math.round(w * STAR.f), nh = Math.round(h * STAR.f);
    g.push(`[${cur}]split[b${n}][s${n}]`, `[s${n}]crop=${w}:${h}:${x}:${y},scale=${nw}:${nh}:flags=lanczos[r${n}]`,
      `color=c=black:s=${nw}x${nh},format=gray,geq=lum='255*clip((1-hypot((X-W/2)/(W/2),(Y-H/2)/(H/2)))*4,0,1)'[m${n}]`, `[r${n}][m${n}]alphamerge[a${n}]`,
      `[b${n}][a${n}]overlay=${x - Math.round((nw - w) / 2)}:${y - Math.round((nh - h) / 2)}[${label = 'v' + n}]`);
  } else {
    const R = REGIONS[name]; if (!R) throw new Error('unknown prop ' + name);
    const x = Math.max(0, O(R.x0, CX)), y = Math.max(0, O(R.y0, CY)), w = Math.min(1920 - x, Math.round((R.x1 - R.x0) * K)), h = 1080 - y; const nw = Math.round(w * R.f), nh = Math.round(h * R.f);
    g.push(`[${cur}]split[b${n}][s${n}]`, `[s${n}]crop=${w}:${h}:${x}:${y},scale=${nw}:${nh}:flags=lanczos[r${n}]`,
      // feather the sides and top, opaque at the bottom edge so the base stays glued to the floor
      `color=c=black:s=${nw}x${nh},format=gray,geq=lum='255*clip((1-hypot((X-W/2)/(W/2),if(gt(Y,H*0.5),0,(Y-H*0.5)/(H*0.5))))*2.6,0,1)'[m${n}]`, `[r${n}][m${n}]alphamerge[a${n}]`,
      `[b${n}][a${n}]overlay=${x - Math.round((nw - w) / 2)}:${1080 - nh}[${label = 'v' + n}]`);
  }
  cur = label;
}
// colourful but gentle: lifted blacks, mild saturation/vibrance, soft bloom (screen blend of a blurred copy)
n++; g.push(`[${cur}]eq=saturation=${(1.12 + 0.2 * soft).toFixed(2)}:contrast=${(1.02 - 0.08 * soft).toFixed(2)}:gamma=${(1.02 + 0.05 * soft).toFixed(2)},vibrance=intensity=${(0.35 * soft).toFixed(2)},curves=all='0/${(0.05 * soft).toFixed(3)} 0.5/0.54 1/0.98',split[c${n}][d${n}]`,
  `[d${n}]gblur=sigma=22,eq=brightness=-0.02[e${n}]`, `[c${n}][e${n}]blend=all_mode=screen:all_opacity=${(0.38 * soft).toFixed(2)}[v${n}]`); cur = 'v' + n;
if (sparkle) {
  const sp = [[2900, 700, 62, 'white'], [3560, 640, 56, '0xFFE9A0'], [3330, 880, 50, 'white'], [3000, 1180, 56, '0xFFE9A0'], [3560, 1080, 52, 'white'], [3200, 500, 44, '0xFFE9A0'], [2760, 1000, 46, 'white']];
  sp.slice(0, Number(opt('sparkle')) || sp.length).forEach(([sx, sy, size, col], i) => { n++; const x = O(sx, CX), y = O(sy, CY); const s = Math.round(size * K * 2.2);
    g.push(`[${cur}]drawtext=${sym}:textfile='${tf('sp' + i + '.txt', '✦')}':fontsize=${s}:fontcolor=${col}:shadowcolor=0xFFC84A@0.9:shadowx=0:shadowy=0:borderw=3:bordercolor=0xFFC84A@0.8:x=${x}-text_w/2:y=${y}-text_h/2[v${n}]`); cur = 'v' + n; });
}
// the B5c sticker title
const title = (extra, y) => `drawtext=${font}:textfile='${tf('t.txt', TITLE)}':fontsize=${Number(opt('size', 135))}:fontcolor=0xE3112B:${extra}x=(w-text_w)/2:y=${y}`;
n++; g.push(`[${cur}]${title('bordercolor=0x14285A:borderw=34:', 70)},${title('bordercolor=white:borderw=20:', 70)},${title('', 70)}${SUB ? `,drawtext=${font}:textfile='${tf('s.txt', SUB)}':fontsize=54:fontcolor=white:bordercolor=0x14285A:borderw=9:x=(w-text_w)/2:y=250` : ''}[b${n}]`,
  `[1:v]scale=700:-1[lg]`, `[b${n}][lg]overlay=${opt('logo-right', false) ? 'W-w-14' : 14}:H-h-6[out]`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', IN, '-i', LOGO, ...(TREE ? ['-i', TREE] : []), '-filter_complex', g.join(';'), '-map', '[out]', '-frames:v', '1', '-q:v', '2', OUT], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', OUT, Math.round(fs.statSync(OUT).size / 1024), 'KB');
