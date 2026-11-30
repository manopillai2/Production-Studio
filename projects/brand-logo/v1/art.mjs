// Bunny Meadow vector artwork, version 1: palette, 2D Pip (full / simple / one-colour), lettering and layouts.
// Runs in Node and in the browser. `G` is the content of glyphs.json.
export const PALETTE = {
  pipBlue: '#74C6EC', pipShade: '#3E93C4', cream: '#FFF9F0', blush: '#F59BB0', gold: '#FFC53D', goldShade: '#E59A12',
  carrot: '#F58B45', meadowLight: '#A6DC6B', meadow: '#4CAF5A', meadowDeep: '#2C7A45', sky: '#BDE6FA', ink: '#23305F', iris: '#8A4B2A', night: '#1B2550',
  letterPink: '#F4679A', letterYellow: '#FFD23A',
};
const P = PALETTE;
const n = (v) => +v.toFixed(1);

export const flower = (x, y, s, petal = '#fff', mid = P.gold) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-15" rx="10.5" ry="15" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="9.5" fill="${mid}"/></g>`;
export const note = (x, y, s, fill, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${fill}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M5 38V-34q0-9 9-6 30 12 31 38 0 9-6 17 1-20-22-27v54c0 11-12 20-25 18s-17-12-10-21 15-11 23-9z"/></g>`;

/** Pip, drawn in a 1000 x 820 box. mode: 'full' | 'simple' | 'mono'. head: crop to the head only (small sizes). */
export function pip2d({ mode = 'full', head = false, ink = P.ink } = {}) {
  const mono = mode === 'mono'; const full = mode === 'full';
  const c = mono ? { fur: ink, line: ink, white: '#fff', pink: '#fff', gold: '#fff', nose: ink, eye: ink }
    : { fur: P.pipBlue, line: P.pipShade, white: P.cream, pink: P.blush, gold: P.gold, nose: P.carrot, eye: '#2A1A2E' };
  const grad = (id, a, b, cx = '38%', cy = '28%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const fur = full ? 'url(#fur)' : c.fur;
  const outline = `stroke="${c.line}" stroke-width="${mono ? 0 : 9}" stroke-linejoin="round"`;
  const eye = (x) => (mono ? `<ellipse cx="${x}" cy="405" rx="50" ry="60" fill="#fff"/><ellipse cx="${x}" cy="410" rx="33" ry="42" fill="${ink}"/><circle cx="${x + 12}" cy="390" r="13" fill="#fff"/>`
    : `<ellipse cx="${x}" cy="405" rx="48" ry="59" fill="${c.eye}"/>${full ? `<ellipse cx="${x}" cy="424" rx="37" ry="35" fill="url(#iris)"/><ellipse cx="${x}" cy="414" rx="21" ry="25" fill="${c.eye}"/>` : ''}<circle cx="${x + 16}" cy="381" r="18" fill="#fff"/><circle cx="${x - 17}" cy="434" r="8" fill="#fff"/>`);
  const paw = (x, gold) => { const line = mono ? ink : gold ? P.goldShade : c.line; return `<g><path d="M${x - 66} 625c-4-50 26-76 66-76s70 26 66 76c-3 28-30 38-66 38s-63-10-66-38z" fill="${gold ? (full ? 'url(#gold)' : c.gold) : fur}" stroke="${line}" stroke-width="${mono ? 14 : 9}"/><path d="M${x - 22} 655v-28M${x + 22} 655v-28" stroke="${line}" stroke-width="9" stroke-linecap="round"/></g>`; };
  const body = `
${full ? `<defs>${grad('fur', '#A5DEF7', '#5FB3E0')}${grad('gold', '#FFE07A', '#F6AE1F')}${grad('iris', '#C98046', '#6E3620', '50%', '75%')}${grad('white', '#FFFFFF', '#FFF1E2', '45%', '35%')}</defs>
<circle cx="500" cy="355" r="318" fill="${P.sky}" opacity=".75"/>` : ''}
<path d="M405 300C318 232 268 88 330 38s140 78 135 232z" fill="${fur}" ${outline}/>
<path d="M404 256c-50-48-82-148-48-172s72 62 80 160z" fill="${c.pink}"/>
<path d="M528 272C524 130 590 22 676 32c82 10 90 112 36 160-22 20-34 14-26-8 20-52 2-80-24-70-40 16-50 82-40 164z" fill="${fur}" ${outline}/>
<path d="M556 240c0-98 42-172 98-174 44-1 62 36 52 74-10-26-34-40-62-28-42 18-62 70-66 130z" fill="${full ? 'url(#gold)' : c.gold}"/>
<path d="M500 218c148 0 236 80 244 182 3 34 22 50 24 78-10-2-18 0-24 4 4 16 2 30-4 40-38 72-132 116-240 116s-202-44-240-116c-6-10-8-24-4-40-6-4-14-6-24-4 2-28 21-44 24-78 8-102 96-182 244-182z" fill="${fur}" ${outline}/>
<path d="M500 428c28 0 44 22 78 22 58 0 108 20 112 66-20 68-100 112-190 112s-170-44-190-112c4-46 54-66 112-66 34 0 50-22 78-22z" fill="${full ? 'url(#white)' : c.white}"/>
<path d="M450 232c-4-30 6-48 24-52-2 14 2 22 10 26 2-34 20-52 46-54-12 16-12 30-4 42 14-12 28-12 40-6-22 8-32 22-34 44-26-10-56-10-82 0z" fill="${c.white}" ${mono ? '' : `stroke="${c.line}" stroke-width="6" stroke-linejoin="round"`}/>
${mono ? '' : `<path d="M352 322q36-34 84-14M564 308q48-20 84 14" fill="none" stroke="${c.eye}" stroke-width="12" stroke-linecap="round" opacity=".8"/>`}
${eye(402)}${eye(598)}
${mono ? '' : [322, 678].map((x) => `<ellipse cx="${x}" cy="485" rx="42" ry="25" fill="${c.pink}" opacity=".7"/>`).join('')}
<path d="M476 462q24-16 48 0-4 22-24 28-20-6-24-28z" fill="${c.nose}"/>
<path d="M500 490v14" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
<path d="M448 502q52 18 104 0-6 66-52 66t-52-66z" fill="${mono ? ink : '#7E2C4C'}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
${mono ? '' : `<path d="M470 549q30-26 60 0-14 17-30 17t-30-17z" fill="${P.blush}"/>`}`;
  if (head) return body;
  const hills = mono
    ? `<path d="M130 668C262 572 398 596 500 628c132 40 238-34 370 30v40c-120-34-250 28-370 26S250 676 130 712z" fill="${ink}"/>`
    : `<path d="M105 700C235 570 405 590 510 628c135 49 252-48 385 36q18 14 12 36c-4 20-22 28-52 28H145c-34 0-54-12-54-30q2-24 14-39z" fill="${P.meadowLight}"/>
<path d="M105 722c150-74 292-6 424-2s232-64 368-16q16 40-45 40H148q-50 0-43-22z" fill="${P.meadow}"/>`;
  const extras = full ? `${flower(178, 676, 1.35)}${flower(826, 668, 1.45, '#FFC2D1')}${flower(262, 720, 0.8, '#FFF2B0', P.carrot)}${note(838, 262, 1.35, P.carrot, 12)}${note(150, 318, 1.05, P.meadow, -14)}` : '';
  return `${body}${hills}${paw(350, false)}${paw(650, true)}${extras}`;
}

/** One word of the name as paths, centred on x=0 with a gentle arch and per-letter tilt. */
export function word(G, name, { fill, edge = '#fff', drop = P.ink, edgeW = 30, flowerO = true, petal = '#fff' }) {
  const g = G[name]; const W = g.at(-1).x + g.at(-1).w;
  const tilt = name === 'Bunny' ? [-5, 2, -2, 3, 6] : [-5, -2, 1, -1, 2, 5];
  const letters = g.map((l, i) => {
    const cx = l.x + l.w / 2 - W / 2; const lift = (cx / (W / 2)) ** 2 * 14;
    return { d: l.d, ch: l.ch, t: `translate(${n(cx)} ${n(lift)}) rotate(${tilt[i]} 0 -60) translate(${n(-l.w / 2)} 0)`, cx, lift, w: l.w, tilt: tilt[i] };
  });
  const layer = (attrs, dy = 0) => letters.map((l) => `<g transform="translate(0 ${dy})"><path transform="${l.t}" d="${l.d}" ${attrs}/></g>`).join('');
  // a small meadow flower sits inside the "o" of Meadow
  const o = flowerO && letters.find((l) => l.ch === 'o');
  return { width: W, letters, svg: `${layer(`fill="${drop}" stroke="${drop}" stroke-width="${edgeW + 6}" stroke-linejoin="round"`, 13)}${layer(`fill="${edge}" stroke="${edge}" stroke-width="${edgeW}" stroke-linejoin="round"`)}${layer(`fill="${fill}"`)}${o ? `<g transform="${o.t}">${flower(n(o.w / 2), -52, 0.78, petal)}</g>` : ''}` };
}

// bunny / meadow = letter colours; edge = band around the letters; drop = outer shadow edge
export const THEMES = {
  light: { bunny: P.ink, meadow: P.meadowDeep, edge: '#FFFFFF', drop: P.ink },
  dark: { bunny: '#FFF6DF', meadow: '#B7EC7C', edge: '#31437F', drop: '#0E1536' },
  candy: { bunny: P.letterPink, meadow: P.letterYellow, edge: '#FFFFFF', drop: P.ink, inner: P.ink },
};

/** Complete layouts as standalone SVG. kind: stacked | horizontal | emblem | head | wordmark */
export function logo(G, { kind = 'stacked', mode = 'full', theme = 'light', bg = null, ink = P.ink } = {}) {
  const T = THEMES[theme]; const mono = mode === 'mono';
  const one = (name, fill) => {
    if (mono) return word(G, name, { fill: ink, edge: '#fff', drop: ink, edgeW: 20, flowerO: false }).svg;
    // pink and yellow need a thin dark keyline so they stay readable on light backgrounds
    if (T.inner) {
      const base = word(G, name, { fill, edge: T.edge, drop: T.drop, edgeW: 40, flowerO: false });
      const key = word(G, name, { fill, edge: T.inner, drop: 'none', edgeW: 13, flowerO: mode === 'full', petal: '#FFFFFF' });
      return `${base.svg}${key.svg.replace(/<g transform="translate\(0 13\)">.*?<\/g>/g, '')}`;
    }
    return word(G, name, { fill, edge: T.edge, drop: T.drop, flowerO: mode === 'full' }).svg;
  };
  const w1 = one('Bunny', T.bunny); const w2 = one('Meadow', T.meadow);
  const at = (x, y, s, w) => `<g transform="translate(${x} ${y}) scale(${s})">${w}</g>`;
  let box; let body;
  if (kind === 'stacked') { box = [0, 0, 1000, 1160]; body = `${pip2d({ mode, ink })}${at(500, 900, 1.12, w1)}${at(500, 1086, 1.12, w2)}`; }
  else if (kind === 'horizontal') { const half = Math.max(...['Bunny', 'Meadow'].map((k) => word(G, k, { fill: ink }).width)) * 0.75 + 45; const x = Math.round(960 + half); box = [0, 0, Math.round(x + half + 25), 760]; body = `<g transform="translate(0 15) scale(.93)">${pip2d({ mode, ink })}</g>${at(x, 322, 1.5, w1)}${at(x, 592, 1.5, w2)}`; }
  else if (kind === 'wordmark') { box = [0, 0, 1000, 460]; body = `${at(500, 195, 1.12, w1)}${at(500, 385, 1.12, w2)}`; }
  else if (kind === 'emblem') { box = [60, 0, 880, 750]; body = pip2d({ mode, ink }); }
  else { box = [190, 0, 620, 660]; body = pip2d({ mode: mode === 'full' ? 'simple' : mode, head: true, ink }); }
  const back = bg ? `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}"><title>Bunny Meadow</title>${back}${body}</svg>`;
}
