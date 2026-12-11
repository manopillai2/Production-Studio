// STILLS SWEEP: renders start / middle / end stills of every shot (or a range) with the harness (tools/twelve/shoot.mjs frame format, mods=stage2) and builds labelled contact sheets (ffmpeg xstack + drawtext).
// usage: node projects/ep51-twelve-days/v2/checks/sweep.mjs --json shots.json [--out dir] [--from 1 --to 102] [--size 640x360] [--results gates.json] [--per 4]
// output: <out>/s<NNN>-a|b|c.jpg (frames), <out>/sheet-<k>.jpg (4 shots x 3 stills per sheet, labelled with the shot number, title, time and failed gates)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import * as X from '../lib2.mjs'; import { openGatePage } from './cdp.mjs';
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const jsonF = opt('json'); const out = opt('out', X.here('./work/sweep')); const from = Number(opt('from', 1)), to = Number(opt('to', 999)); const [W, H] = opt('size', '640x360').split('x').map(Number); const per = Number(opt('per', 4));
const shots = JSON.parse(fs.readFileSync(jsonF, 'utf8')); const results = opt('results') ? JSON.parse(fs.readFileSync(opt('results'), 'utf8')) : null;
fs.mkdirSync(out, { recursive: true });
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
export const lightAt = (t) => { const s = X.D.skyAt2(t); return { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI }; };
const pg = await openGatePage({ mods: 'stage2', w: W, h: H });
const FONT = 'C\\:/Windows/Fonts/arial.ttf';
const esc = (s) => s.replace(/[\\':%]/g, ' ').slice(0, 78);
const sel = shots.map((s, i) => ({ s, no: i + 1 })).filter((x) => x.no >= from && x.no <= to);
const labels = {};
for (const { s, no } of sel) {
  const t0 = s.start_override, t1 = s.end_override; const toy = s.camera.toy; const ts = [t0 + 0.15, (t0 + t1) / 2, t1 - 0.15];
  for (let k = 0; k < 3; k++) {
    const t = ts[k]; const c = X.camAt(toy, t0, t1, Math.min(t, t1 - 0.001)); const f = { t, cam: [...c.from, ...c.look, c.fov], pool: s.setting?.twelve2?.pool ?? 'auto' };
    const url = await pg.ev(`window.__g2.frame(${JSON.stringify(f)}, ${JSON.stringify(lightAt(t))})`); fs.writeFileSync(path.join(out, `s${String(no).padStart(3, '0')}-${'abc'[k]}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    labels[`${no}-${k}`] = `${String(no).padStart(2, '0')} ${esc(s.title.replace(/^\d+ /, ''))} | t ${t.toFixed(2)} ${['start', 'mid', 'end'][k]}`;
  }
  process.stdout.write(`shot ${no}\r`);
}
console.log('\nrendered', sel.length, 'shots to', out);
const info = await pg.ev('window.__info()'); console.log('info', JSON.stringify(info)); pg.close();
// ---- sheets
const sheets = []; for (let i = 0; i < sel.length; i += per) sheets.push(sel.slice(i, i + per));
sheets.forEach((grp, si) => {
  const inputs = []; const filters = []; const layout = []; let n = 0; const TW = 480, TH = 270;
  grp.forEach(({ s, no }, row) => { for (let k = 0; k < 3; k++) { inputs.push('-i', path.join(out, `s${String(no).padStart(3, '0')}-${'abc'[k]}.jpg`)); let lab = labels[`${no}-${k}`]; const fails = results?.[no]?.fails; if (k === 0 && fails?.length) lab += ' | FAIL ' + [...new Set(fails)].join(' ');
    filters.push(`[${n}:v]scale=${TW}:${TH},drawtext=fontfile='${FONT}':text='${esc(lab)}':x=6:y=6:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=3[v${n}]`); layout.push(`${k * TW}_${row * TH}`); n++; } });
  const fc = filters.join(';') + ';' + Array.from({ length: n }, (_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${layout.join('|')}[o]`;
  const f = path.join(out, `sheet-${String(si + 1).padStart(2, '0')}.jpg`); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[o]', '-q:v', '3', f], { encoding: 'utf8' }); if (r.status) console.log('ffmpeg', r.stderr.slice(0, 400)); else console.log('sheet', f, grp.map((g) => g.no).join(','));
});
process.exit(0);
