// usage: node compose.mjs <art.png> <out.png> : puts the exact poster wording over the art, 2160x2160
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { CHROME } from '../../../tools/browser-path.mjs';
const [art, out] = process.argv.slice(2).map((p) => path.resolve(p));
const url = (p) => pathToFileURL(p).href;
const font = url(path.resolve(import.meta.dirname, '../../../assets/brand/v1/fonts/Fredoka-Variable.ttf'));
const S = 2160;
// sticker lettering: navy drop, white edge, colour face (three stacked copies of the same text)
const word = (t, x, y, size, fill, edge = 0.2) => ['#23305F', '#fff', fill].map((c, i) =>
  `<text x="${x}" y="${y + (i === 0 ? size * 0.07 : 0)}" font-size="${size}" fill="${c}"${i < 2 ? ` stroke="${c}" stroke-width="${size * edge}"` : ''}>${t}</text>`).join('');
const html = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:F;src:url("${font}");font-weight:300 700}
html,body{margin:0;width:${S}px;height:${S}px;overflow:hidden}svg{display:block}text{font-family:F;font-weight:700;text-anchor:middle;stroke-linejoin:round}</style>
<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<image href="${url(art)}" width="${S}" height="${S}" preserveAspectRatio="xMidYMid slice"/>
<rect width="${S}" height="${S * 0.36}" fill="url(#t)"/>
${word('Welcome to', 1080, 235, 180, '#D62839')}
${word('Bunny Meadow!', 1080, 465, 250, '#2C7A45')}
<rect x="440" y="548" width="1280" height="108" rx="54" fill="#FFF9F0" opacity=".94"/>
<text x="1080" y="621" font-size="62" fill="#23305F">Songs • Learning • Fun • Magic</text>
<rect x="170" y="1826" width="1820" height="150" rx="75" fill="#D62839" stroke="#FFC53D" stroke-width="10"/>
<text x="1080" y="1924" font-size="70" fill="#fff">Parents, subscribe for new songs every week!</text>
<rect x="540" y="2010" width="1080" height="96" rx="48" fill="#FFF9F0" opacity=".95"/>
<text x="1080" y="2075" font-size="56" fill="#2C7A45">Join our Bunny Meadow family!</text>
</svg>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'poster-')); const page = path.join(tmp, 'p.html'); fs.writeFileSync(page, html);
execFileSync(CHROME, ['--headless=new', `--user-data-dir=${path.join(tmp, 'u')}`, '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${S},${S}`, '--virtual-time-budget=5000', `--screenshot=${out}`, url(page)], { stdio: 'ignore' });
console.log('wrote', out);
