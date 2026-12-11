// usage: node batch.mjs jobs.json outdir [W H] ; jobs = [{name,t,cam:[fx,fy,fz,lx,ly,lz,fov]}]
import fs from 'node:fs'; import path from 'node:path'; import * as X from '../../lib2.mjs'; import { openGatePage } from '../../checks/cdp.mjs';
const [jf, out, W = 640, H = 360] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jf, 'utf8')); fs.mkdirSync(out, { recursive: true });
const pg = await openGatePage({ mods: 'stage2', w: +W, h: +H });
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
for (const j of jobs) {
  const s = X.D.skyAt2(j.t); const light = { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI };
  const url = await pg.ev(`window.__g2.frame(${JSON.stringify({ t: j.t, cam: j.cam, pool: 'auto' })}, ${JSON.stringify(light)})`);
  fs.writeFileSync(path.join(out, j.name + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); console.log('ok', j.name, new Date().toISOString());
}
pg.close(); process.exit(0);
