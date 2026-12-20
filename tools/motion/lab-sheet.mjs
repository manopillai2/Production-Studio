// One still per scene of a scene file, tiled into a sheet, for a single visual pass.
//   node tools/motion/lab-sheet.mjs <scene-file> <out.jpg> [fraction-of-duration]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import { kit, engine, ROOT } from './node-stage.mjs';
const [file, outArg, frac = '0.55'] = process.argv.slice(2); const out = path.resolve(outArg);
await kit(); const list = (await import(engine(`motion/lab/scenes/${file}.js`))).default;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')); const queue = list.map((s, i) => ({ s, i })); const bad = [];
const one = ({ s, i }) => new Promise((done) => {
  const t = +(s.duration * +frac).toFixed(1); const p = spawn(process.execPath, [path.join(ROOT, 'tools/motion/lab-render.mjs'), s.id, '--still', String(t), '--out', dir], { cwd: ROOT });
  let log = ''; p.stdout.on('data', (d) => { log += d; }); p.stderr.on('data', (d) => { log += d; });
  p.on('close', () => { const f = path.join(dir, `${s.id}-${t}.jpg`); if (fs.existsSync(f)) fs.renameSync(f, path.join(dir, `n${String(i).padStart(2, '0')}.jpg`)); else bad.push(`${s.id}: ${log.split('\n').find((l) => /FAIL|rror/.test(l)) || 'no still'}`); done(); });
});
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await one(queue.shift()); }));
const jpgs = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
jpgs.forEach((f, k) => fs.renameSync(path.join(dir, f), path.join(dir, `s${String(k).padStart(2, '0')}.jpg`)));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, 's%02d.jpg'), '-vf', `scale=640:-1,tile=2x${Math.ceil(jpgs.length / 2)}`, '-frames:v', '1', out]);
fs.rmSync(dir, { recursive: true, force: true }); console.log(`${jpgs.length}/${list.length} stills -> ${out}`); if (bad.length) console.log(bad.join('\n'));
