import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const P = JSON.parse(fs.readFileSync('plan.json', 'utf8'));
const OUT = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/storage/media/exports/compilation-ultimate-christmas/Ultimate-Christmas-Songs-for-Kids-16-Favorites-4K.mp4';
const sp = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const B = 0.005;
const grab = (f, t, o) => { try { fs.unlinkSync(o); } catch {} sp(['-ss', (t - B).toFixed(4), '-i', f, '-frames:v', '1', o]); };
const psnr = (t1, f2, t2) => { grab(OUT, t1, 'tmp-a.png'); grab(f2, t2, 'tmp-b.png'); if (!fs.existsSync('tmp-a.png') || !fs.existsSync('tmp-b.png')) return 'MISSING'; const r = sp(['-i', 'tmp-a.png', '-i', 'tmp-b.png', '-lavfi', 'psnr', '-f', 'null', '-']); const m = r.stderr.match(/average:(\S+)/); return m ? m[1] : 'n/a'; };
const yavg = (t) => { const r = sp(['-ss', (t - B).toFixed(4), '-i', OUT, '-frames:v', '1', '-vf', 'scale=480:270,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-']); const m = r.stderr.match(/YAVG=([\d.]+)/); return m ? Number(m[1]) : null; };
const q = (x) => Math.round(x * 30) / 30; const out = [];
for (const s of P.songs) { const o = s.offset;
  // three points per song inside the stream-copied body, so cut alignment is proven where frames are bit-identical
  const mid = q(s.copy ? (s.Kh + s.Kt) / 2 : 40) - 5; // film time minus intro => song time
  const r = { n: s.n, title: s.title, bodyMidPSNR: psnr(q(o + mid), s.file, q(5 + mid)), startPlus3: psnr(q(o + 3), s.file, q(8)), endMinus3: psnr(q(o + s.main - 3), s.file, q(5 + s.main - 3)),
    lastFrameY: yavg(q(o + s.main - 1 / 30)), firstFrameY: s.n > 1 ? yavg(q(o)) : null };
  out.push(r); console.log(JSON.stringify(r)); }
console.log('lastSongFrame vs endcard', yavg(q(P.total - 5 - 1 / 30)), yavg(q(P.total - 5 + 0.2)));
