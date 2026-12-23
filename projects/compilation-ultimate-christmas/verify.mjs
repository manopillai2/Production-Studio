// Verification of the finished compilation against the sources and the plan (numeric only).
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs';
const P = JSON.parse(fs.readFileSync('plan.json', 'utf8'));
const OUT = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/storage/media/exports/compilation-ultimate-christmas/Ultimate-Christmas-Songs-for-Kids-16-Favorites-4K.mp4';
const res = { songs: [] }; const sp = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const psnr = (t1, f2, t2) => { const r = sp(['-ss', t1.toFixed(4), '-i', OUT, '-ss', t2.toFixed(4), '-i', f2, '-frames:v', '1', '-lavfi', '[0:v][1:v]psnr', '-f', 'null', '-']); const m = r.stderr.match(/average:(\S+)/); return m ? m[1] : 'n/a'; };
const yavg = (t) => { const r = sp(['-ss', t.toFixed(4), '-i', OUT, '-frames:v', '1', '-vf', 'scale=480:270,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-']); const m = r.stderr.match(/YAVG=([\d.]+)/); return m ? Number(m[1]) : null; };
const lufs = (ss, t) => { const r = sp(['-ss', String(ss), '-t', String(t), '-i', OUT, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr; const x = r.slice(r.lastIndexOf('Summary:')); const g = (re) => { const m = x.match(re); return m ? Number(m[1]) : null; }; return { I: g(/I:\s+(-?[\d.]+) LUFS/), LRA: g(/LRA:\s+([\d.]+) LU/), TP: g(/Peak:\s+(-?[\d.]+) dBFS/) }; };
const edge = (ss, t) => { const r = sp(['-ss', ss.toFixed(4), '-t', String(t), '-i', OUT, '-vn', '-af', 'astats=metadata=1:reset=0', '-f', 'null', '-']).stderr; const m = [...r.matchAll(/Overall[\s\S]*?RMS level dB: (-?[\w.]+)/g)]; return m.length ? m[m.length - 1][1] : null; };
for (const s of P.songs) {
  const o = s.offset; const q = (x) => Math.round(x * 30) / 30;
  const r = { n: s.n, title: s.title, offset: o, startPSNR: psnr(q(o + 2.5), s.file, q(5 + 2.5)), endPSNR: psnr(q(o + s.main - 2.5), s.file, q(5 + s.main - 2.5)),
    yFirst: yavg(o + 0.001), yBefore: s.n > 1 ? yavg(o - 1 / 30) : null, yLast: yavg(o + s.main - 1 / 30), loud: lufs(o, s.main),
    audEdgeIn: edge(o, 0.1), audEdgeOutPrev: s.n > 1 ? edge(o - 0.1, 0.1) : null };
  res.songs.push(r); console.log(JSON.stringify(r));
}
res.intro = { psnr: psnr(2, P.songs[0].file, 2), y0: yavg(1) }; res.end = { psnr: psnr(P.total - 2.5, P.songs[15].file, P.songs[15].dur - 2.5), yLast: yavg(P.total - 1 / 30) };
res.total = lufs(0, P.total); console.log('intro/end', JSON.stringify(res.intro), JSON.stringify(res.end), 'total', JSON.stringify(res.total));
const dec = spawnSync('ffmpeg', ['-v', 'error', '-i', OUT, '-f', 'null', '-'], { encoding: 'utf8' }); res.decode = dec.status === 0 && !dec.stderr ? 'clean' : dec.stderr.slice(0, 600);
console.log('decode', res.decode);
fs.writeFileSync('verify.json', JSON.stringify(res, null, 1));
