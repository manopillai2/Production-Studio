// usage: node cand.mjs out.jpg t cam1 cam2 ... (cam = fx,fy,fz,lx,ly,lz,fov); t may be "t1/t2/.." to render each cam at those times (rows)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import * as X from '../../lib2.mjs'; import { openGatePage } from '../../checks/cdp.mjs';
const [out, tt, ...cams] = process.argv.slice(2); const W = 560, H = 315;
const pg = await openGatePage({ mods: 'stage2', w: W, h: H });
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
const ts = tt.split('/').map(Number); const files = [];
for (const [ti, t] of ts.entries()) for (const [i, c] of cams.entries()) {
  const s = X.D.skyAt2(t); const light = { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI };
  const url = await pg.ev(`window.__g2.frame(${JSON.stringify({ t, cam: c.split(',').map(Number), pool: 'auto' })}, ${JSON.stringify(light)})`);
  const f = out.replace('.jpg', `-${ti}-${i}.jpg`); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f);
}
pg.close();
const nc = cams.length; const inp = files.flatMap((f) => ['-i', f]);
const lay = files.map((_, k) => `${(k % nc) * W}_${Math.floor(k / nc) * H}`).join('|');
const fc = files.length > 1 ? `xstack=inputs=${files.length}:layout=${lay}` : 'null';
spawnSync('ffmpeg', ['-v', 'error', '-y', ...inp, '-filter_complex', fc, out]); for (const f of files) fs.unlinkSync(f); process.exit(0);
