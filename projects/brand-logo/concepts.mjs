// Three logo concepts for Bunny Meadow, drawn as SVG and rendered to PNG with headless Chrome.
// usage: node projects/brand-logo/concepts.mjs <fontsCssFile>   -> assets/brand/concepts/
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = path.join(root, 'assets', 'brand', 'concepts');
fs.mkdirSync(out, { recursive: true });
const fonts = fs.readFileSync(process.argv[2], 'utf8');

const C = { ink: '#2B2140', cream: '#FFF8EC', sky: '#8FD0F4', skyD: '#4FA9DE', pip: '#A9D8F5', pipD: '#5F9FCB', leaf: '#4DAF6A', leafD: '#2F8250', mint: '#9BD77E', sun: '#FFD24A', gold: '#F2B027', coral: '#EE7F6D', pink: '#F7A9B8', white: '#FFFFFF' };
const FONT = "font-family:'Fredoka';font-weight:700";

const word = (x, y, text, size, fill, { stroke = C.white, sw = 18, anchor = 'middle', font = FONT, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="${font};font-size:${size}px;paint-order:stroke;stroke:${stroke};stroke-width:${sw}px;stroke-linejoin:round" fill="${fill}" ${extra}>${text}</text>`;
const note = (x, y, s, fill, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${fill}"><ellipse cx="0" cy="40" rx="17" ry="13" transform="rotate(-20 0 40)"/><path d="M11 38V-34q0-6 6-4 28 9 29 34 0 9-5 17 0-20-22-26v51z"/></g>`;
const flower = (x, y, s, petal) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-15" rx="10" ry="15" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="${C.sun}"/></g>`;
const eye = (x, y, r = 30) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${C.ink}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.34}" fill="#fff"/><circle cx="${x - r * 0.35}" cy="${y + r * 0.4}" r="${r * 0.16}" fill="#fff"/>`;
const cheeks = (x1, x2, y) => [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="21" fill="${C.pink}" opacity=".75"/>`).join('');
const nose = (x, y) => `<path d="M${x - 17} ${y}q17-12 34 0-4 16-17 20-13-4-17-20z" fill="${C.coral}"/>`;

// ---------- A: Pip peeking over the meadow ----------
const markA = () => `
<circle cx="500" cy="330" r="285" fill="${C.sun}" opacity=".28"/>
<g stroke="${C.pipD}" stroke-width="10" stroke-linejoin="round">
 <path d="M408 290C330 220 300 95 355 55s115 70 118 215z" fill="${C.pip}"/>
 <path d="M540 265C535 130 600 35 672 50c62 16 55 112-8 140 20-34 10-72-18-70-34 4-52 70-48 160z" fill="${C.pip}"/>
</g>
<path d="M405 245C365 195 347 128 372 106s62 50 68 135z" fill="${C.pink}"/>
<path d="M566 235c2-92 44-162 90-160 30 4 36 36 20 62 2-30-16-42-36-32-34 18-52 72-56 132z" fill="${C.gold}"/>
<path d="M500 225c142 0 222 92 222 190 0 105-95 160-222 160s-222-55-222-160c0-98 80-190 222-190z" fill="${C.pip}" stroke="${C.pipD}" stroke-width="10"/>
<ellipse cx="500" cy="478" rx="105" ry="72" fill="${C.white}" opacity=".85"/>
${eye(410, 395, 36)}${eye(590, 395, 36)}${cheeks(352, 648, 465)}${nose(500, 437)}
<path d="M462 477q38 62 76 0-38 14-76 0z" fill="#8A3350" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
<path d="M150 590C270 505 400 520 500 548c125 34 220-30 350 28v70H150z" fill="${C.mint}"/>
<path d="M150 622C300 568 420 610 520 610s210-52 330-10v46H150z" fill="${C.leaf}"/>
<g stroke-width="9"><ellipse cx="372" cy="553" rx="52" ry="38" fill="${C.pip}" stroke="${C.pipD}"/><ellipse cx="628" cy="553" rx="52" ry="38" fill="${C.sun}" stroke="${C.gold}"/></g>
${flower(222, 590, 1.1, C.white)}${flower(785, 582, 1.2, C.pink)}${note(790, 265, 1.25, C.coral, 12)}${note(200, 315, 0.95, C.leaf, -14)}`;
const lockA = () => `${markA()}
${word(500, 755, 'Bunny', 150, C.ink)}
${word(500, 890, 'Meadow', 150, C.leafD)}`;

// ---------- B: singing meadow badge ----------
const bunnyB = () => `
<g stroke="#D9C3AE" stroke-width="9">
 <path d="M432 385C375 330 345 215 392 188s98 65 100 187z" fill="${C.cream}"/>
 <path d="M520 372c8-120 62-205 108-188s26 135-52 205z" fill="${C.cream}"/>
</g>
<path d="M437 345c-34-44-52-108-30-124s52 42 60 120zM545 340c10-70 42-128 66-118s8 84-38 132z" fill="${C.pink}"/>
<ellipse cx="500" cy="475" rx="172" ry="142" fill="${C.cream}" stroke="#D9C3AE" stroke-width="9"/>
<g fill="none" stroke="${C.ink}" stroke-width="15" stroke-linecap="round"><path d="M397 455q35-42 70 0M533 455q35-42 70 0"/></g>
${cheeks(375, 625, 505)}${nose(500, 483)}
<path d="M452 522q48-12 96 0-8 72-48 72t-48-72z" fill="#8A3350" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
<ellipse cx="500" cy="574" rx="25" ry="13" fill="${C.coral}"/>`;
const markB = () => `
<circle cx="500" cy="450" r="440" fill="${C.leafD}"/><circle cx="500" cy="450" r="418" fill="${C.sun}"/>
<clipPath id="in"><circle cx="500" cy="450" r="398"/></clipPath>
<g clip-path="url(#in)"><rect x="60" y="0" width="880" height="900" fill="${C.sky}"/>
 <path d="M60 590C200 470 360 520 480 575c150 65 290-110 460-30v360H60z" fill="${C.mint}"/>
 <path d="M60 665c190-90 300 20 450 15s260-100 430-35v260H60z" fill="${C.leaf}"/></g>
${bunnyB()}
${flower(205, 590, 1.3, C.white)}${flower(800, 585, 1.3, C.pink)}${note(205, 390, 1.2, C.ink, -12)}${note(782, 370, 1.35, C.white, 12)}`;
const lockB = () => `${markB()}
<path id="arc" d="M168 450a332 332 0 0 1 664 0" fill="none"/>
<text style="${FONT};font-size:104px;paint-order:stroke;stroke:#fff;stroke-width:16px;stroke-linejoin:round;letter-spacing:10px" fill="${C.ink}"><textPath href="#arc" startOffset="50%" text-anchor="middle">BUNNY</textPath></text>
<path d="M120 665l115 28v110l-115 22 36-80zM880 665l-115 28v110l115 22-36-80z" fill="#C75A4C"/>
<path d="M205 662q295 70 590 0v132q-295 78-590 0z" fill="${C.coral}" stroke="${C.white}" stroke-width="10" stroke-linejoin="round"/>
${word(500, 786, 'Meadow', 112, C.white, { stroke: '#A9473C', sw: 9 })}`;

// ---------- C: ear-note monogram ----------
const markC = () => `
<rect x="90" y="40" width="820" height="820" rx="250" fill="${C.coral}"/>
<path d="M90 650c180-110 330 10 460 5s230-90 360-40v-5 0c0 160-110 250-250 250H340C200 860 90 770 90 650z" fill="${C.leaf}"/>
<g fill="${C.cream}">
 <path d="M345 480C282 400 262 205 330 170s118 90 112 300z"/>
 <path d="M522 470V185c0-45 30-62 70-50 95 30 165 100 160 195-2 38-18 66-40 82 14-90-40-150-100-163v221z"/>
 <ellipse cx="475" cy="560" rx="235" ry="180" transform="rotate(-8 475 560)"/>
</g>
<path d="M362 420c-34-60-42-168-12-186s56 60 52 180z" fill="${C.pink}"/>
${eye(395, 535, 32)}<path d="M532 522q36-40 72-8" fill="none" stroke="${C.ink}" stroke-width="18" stroke-linecap="round"/>
${cheeks(340, 622, 605)}${nose(488, 585)}
<path d="M448 625q20 30 40 4 22 24 44-6" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>`;
const lockC = () => `<g transform="translate(250 0) scale(.5)">${markC()}</g>
${word(500, 665, 'Bunny', 210, C.coral, { sw: 22 })}
${word(500, 805, 'Meadow', 150, C.leafD)}
<path d="M185 855q160-48 315-10t315-22" fill="none" stroke="${C.leaf}" stroke-width="20" stroke-linecap="round"/>${flower(828, 820, 0.9, C.pink)}`;

const concepts = [
  { id: 'a', name: 'A · Pip Peeks Over the Meadow', mark: markA, lock: lockA, markBox: '130 20 740 640' },
  { id: 'b', name: 'B · The Singing Meadow Badge', mark: markB, lock: lockB, markBox: '40 -10 920 920' },
  { id: 'c', name: 'C · The Ear-Note Bunny', mark: markC, lock: lockC, markBox: '70 20 860 860' },
];
const svg = (body, box, size = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${size}><style>${fonts}</style>${body}</svg>`;
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const shoot = (html, file, w, h) => {
  const tmp = path.join(os.tmpdir(), `bmr-${path.basename(file)}.html`);
  fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><body style="margin:0">${html}`);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--disable-background-networking', '--disable-sync', '--disable-component-update', '--hide-scrollbars', `--user-data-dir=${path.join(os.tmpdir(), 'bmr-chrome')}`, `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--screenshot=${file}`, pathToFileURL(tmp).href], { stdio: 'ignore', timeout: 120000 });
};
for (const c of concepts) {
  fs.writeFileSync(path.join(out, `concept-${c.id}.svg`), svg(c.lock(), '0 0 1000 930'));
  fs.writeFileSync(path.join(out, `concept-${c.id}-icon.svg`), svg(c.mark(), c.markBox));
  shoot(`<div style="width:1200px;height:1200px;background:${C.cream};display:flex;align-items:center;justify-content:center"><img src="${pathToFileURL(path.join(out, `concept-${c.id}.svg`))}" width="1080"></div>`, path.join(out, `concept-${c.id}.png`), 1200, 1200);
}
const img = (f, w, style = '') => `<img src="${pathToFileURL(path.join(out, f))}" width="${w}" style="${style}">`;
shoot(`<div style="width:1500px;height:900px;background:${C.cream};display:flex;font-family:Segoe UI;color:${C.ink}">${concepts.map((c) => `
<div style="width:500px;text-align:center"><h2 style="margin:18px 0 6px;font-size:25px">${c.name}</h2>${img(`concept-${c.id}.svg`, 460)}
<div style="margin:14px 16px 0;padding:18px;background:#1F2A4D;border-radius:22px">${img(`concept-${c.id}.svg`, 200)}</div>
<div style="display:flex;gap:26px;justify-content:center;align-items:center;margin-top:18px">${[110, 64, 32].map((s) => `<div style="width:${s}px;height:${s}px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 0 0 2px #ddd;display:flex;align-items:center;justify-content:center">${img(`concept-${c.id}-icon.svg`, Math.round(s * 0.88))}</div>`).join('')}</div></div>`).join('')}</div>`, path.join(out, 'comparison.png'), 1500, 900);
console.log('written to', out);
