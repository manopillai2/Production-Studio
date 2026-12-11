// persistent renderer: node serve.mjs ; drop q/NAME.json = {out:'outdir', jobs:[{name,t,cam}]} ; creates q/NAME.done when finished
import fs from 'node:fs'; import path from 'node:path'; import * as X from '../../lib2.mjs'; import { openGatePage } from '../../checks/cdp.mjs';
const pg = await openGatePage({ mods: 'stage2', w: 640, h: 360 });
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
console.log('READY'); fs.writeFileSync('q/READY', '1');
for (;;) {
  for (const f of fs.readdirSync('q').filter((x) => x.endsWith('.json'))) {
    const p = path.join('q', f); const job = JSON.parse(fs.readFileSync(p, 'utf8')); fs.renameSync(p, p + '.run'); fs.mkdirSync(job.out, { recursive: true });
    for (const j of job.jobs) { try { const s = X.D.skyAt2(j.t); const light = { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI };
      const url = await pg.ev(`window.__g2.frame(${JSON.stringify({ t: j.t, cam: j.cam, pool: 'auto' })}, ${JSON.stringify(light)})`); fs.writeFileSync(path.join(job.out, j.name + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); } catch (e) { console.log('ERR', j.name, String(e).slice(0, 200)); } }
    fs.writeFileSync(p.replace('.json', '.done'), '1'); console.log('done', f);
  }
  await new Promise((r) => setTimeout(r, 700));
}
