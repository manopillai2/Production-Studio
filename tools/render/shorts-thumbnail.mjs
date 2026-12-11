// Shorts cover/thumbnail in the studio "B5c sticker" style, vertical 1080x1920 (user, 10 Dec 2026).
// Same look as tools/render/thumbnail-style.mjs: Segoe Print Bold, mixed case, red #E3112B, white outline + navy ring, centred near the top,
// rhyme name as white subtitle, Bunny Meadow wordmark bottom-left. The source is a RAW engine frame (no captions, no logo burned in).
// usage: node tools/render/shorts-thumbnail.mjs --in <frame.jpg> --out <cover.jpg> --title "Dashing Through|the Snow" --sub "Jingle Bells" [--size 120] [--soft 0.5]
//   "|" in the title starts a new line.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const IN = opt('in'), OUT = opt('out'); if (!IN || !OUT) { console.error('need --in and --out'); process.exit(2); }
const lines = String(opt('title', 'Jingle Bells')).split('|'); const SUB = opt('sub', ''); const SIZE = Number(opt('size', 104)); const soft = Number(opt('soft', 0.5));
const LOGO = opt('logo', path.join(ROOT, 'client/public/brand/wordmark-candy.png'));
const font = "fontfile='C\\:/Windows/Fonts/segoeprb.ttf'";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sthumb-')); const tf = (name, text) => { const p = path.join(tmp, name); fs.writeFileSync(p, text, 'utf8'); return p.replace(/\\/g, '/').replace(':', '\\:'); };
const g = []; g.push(`[0:v]scale=1080:1920:flags=lanczos,format=yuv420p,eq=saturation=${(1.1 + 0.2 * soft).toFixed(2)}:contrast=${(1.02 - 0.06 * soft).toFixed(2)}[v0]`);
g.push(`[v0]split[c][d]`, `[d]gblur=sigma=20[e]`, `[c][e]blend=all_mode=screen:all_opacity=${(0.3 * soft).toFixed(2)}[v1]`);
const LH = Math.round(SIZE * 1.18); const Y0 = 62; let chain = '';
lines.forEach((ln, i) => { const y = Y0 + i * LH; const t = (extra) => `drawtext=${font}:textfile='${tf('t' + i + '.txt', ln)}':fontsize=${SIZE}:fontcolor=0xE3112B:${extra}x=(w-text_w)/2:y=${y}`;
  chain += (chain ? ',' : '') + [t('bordercolor=0x14285A:borderw=30:'), t('bordercolor=white:borderw=17:'), t('')].join(','); });
if (SUB) chain += `,drawtext=${font}:textfile='${tf('s.txt', SUB)}':fontsize=60:fontcolor=white:bordercolor=0x14285A:borderw=9:x=(w-text_w)/2:y=${Y0 + lines.length * LH + 20}`;
g.push(`[v1]${chain}[b]`, `[1:v]scale=420:-1[lg]`, `[b][lg]overlay=24:H-h-40[out]`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', IN, '-i', LOGO, '-filter_complex', g.join(';'), '-map', '[out]', '-frames:v', '1', '-q:v', '2', OUT], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true }); console.log('wrote', OUT, Math.round(fs.statSync(OUT).size / 1024), 'KB');
