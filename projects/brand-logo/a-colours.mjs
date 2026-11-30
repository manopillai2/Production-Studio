// Colour versions of logo concept A (run concepts.mjs first). usage: node projects/brand-logo/a-colours.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const brand = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'brand');
const src = path.join(brand, 'concepts');
const out = path.join(brand, 'a-colours');
fs.mkdirSync(out, { recursive: true });

// keys are concept A's original colours
const base = { fur: '#A9D8F5', line: '#5F9FCB', halo: '#FFD24A', accent: '#FFD24A', accentD: '#F2B027', inner: '#F7A9B8', hill: '#9BD77E', grass: '#4DAF6A', word2: '#2F8250', ink: '#2B2140', pop: '#EE7F6D' };
const versions = [
  { id: 'a1-peach-sunrise', name: 'A1 · Peach Sunrise', bg: '#FFF8EC', c: { fur: '#FFD9BF', line: '#D38A68', halo: '#FFB45C', accent: '#FFC53D', accentD: '#E89A16', inner: '#F49AA9', hill: '#B5DE7C', grass: '#63A94E', word2: '#D4553F', ink: '#4A2A22', pop: '#E86A55' } },
  { id: 'a2-lilac-twilight', name: 'A2 · Lilac Twilight', bg: '#F7F3FF', c: { fur: '#D3C3F5', line: '#8D75C6', halo: '#B9A2F0', accent: '#FFD45A', accentD: '#EFAE24', inner: '#F5A8CB', hill: '#9BE0CB', grass: '#38A58C', word2: '#18735F', ink: '#33225C', pop: '#E574A8' } },
  { id: 'a3-cloud-bluebell', name: 'A3 · Cloud & Bluebell', bg: '#F2FAFF', c: { fur: '#FFF3E2', line: '#C4976A', halo: '#6CC4F2', accent: '#7CCBF4', accentD: '#2F93CF', inner: '#F7A9B8', hill: '#A8E06F', grass: '#45A94F', word2: '#2C7F3B', ink: '#1D3F66', pop: '#F08A3C' } },
];
const recolour = (svg, c) => {
  let s = svg.replace(`fill="${base.halo}" opacity=".28"`, 'fill="HALO" opacity=".3"');
  const map = Object.fromEntries(Object.keys(base).filter((k) => k !== 'halo').map((k) => [base[k], c[k]]));
  s = s.replace(new RegExp(Object.keys(map).join('|'), 'g'), (m) => map[m]);
  return s.replace('HALO', c.halo);
};
for (const v of versions) for (const [from, to] of [['concept-a.svg', `${v.id}.svg`], ['concept-a-icon.svg', `${v.id}-icon.svg`]]) fs.writeFileSync(path.join(out, to), recolour(fs.readFileSync(path.join(src, from), 'utf8'), v.c));

const url = (f) => pathToFileURL(path.join(out, f)).href;
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;width:1500px;height:900px;display:flex;font-family:Segoe UI">${versions.map((v) => `
<div style="width:500px;height:900px;text-align:center;background:${v.bg};color:${v.c.ink}"><h2 style="margin:18px 0 6px;font-size:25px">${v.name}</h2><img src="${url(`${v.id}.svg`)}" width="460">
<div style="margin:14px 16px 0;padding:18px;background:${v.c.ink};border-radius:22px"><img src="${url(`${v.id}.svg`)}" width="200"></div>
<div style="display:flex;gap:26px;justify-content:center;align-items:center;margin-top:18px">${[110, 64, 32].map((s) => `<div style="width:${s}px;height:${s}px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 0 0 2px #ddd;display:flex;align-items:center;justify-content:center"><img src="${url(`${v.id}-icon.svg`)}" width="${Math.round(s * 0.88)}"></div>`).join('')}</div></div>`).join('')}`;
const tmp = path.join(os.tmpdir(), 'bmr-a-colours.html');
fs.writeFileSync(tmp, html);
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--disable-extensions', '--disable-background-networking', '--disable-sync', '--disable-component-update', `--user-data-dir=${path.join(os.tmpdir(), 'bmr-chrome')}`, '--window-size=1500,900', '--virtual-time-budget=3000', `--screenshot=${path.join(out, 'comparison.png')}`, pathToFileURL(tmp).href], { stdio: 'ignore', timeout: 180000 });
console.log('written to', out);
