// usage: node still.mjs out.jpg t fx fy fz lx ly lz fov [W H]
import fs from 'node:fs'; import * as X from '../../lib2.mjs'; import { openGatePage } from '../../checks/cdp.mjs';
const a = process.argv.slice(2); const [out, t, ...r] = a; const n = r.map(Number);
const W = n[8] || 800, H = n[9] || 450;
const pg = await openGatePage({ mods: 'stage2', w: W, h: H });
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
const s = X.D.skyAt2(+t); const light = { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI };
const url = await pg.ev(`window.__g2.frame(${JSON.stringify({ t: +t, cam: n.slice(0, 7), pool: 'auto' })}, ${JSON.stringify(light)})`);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); pg.close(); process.exit(0);
