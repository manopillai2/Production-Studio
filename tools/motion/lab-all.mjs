// The whole Motion Lab as one video: every scene rendered (several at a time), then joined in group order.
//   node tools/motion/lab-all.mjs [--jobs 3] [--out review/motion-lab] [--name motion-lab-all.mp4]
import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import { kit, engine, ROOT } from './node-stage.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const jobs = +opt('--jobs', 3); const out = path.resolve(ROOT, opt('--out', 'review/motion-lab')); const name = opt('--name', 'motion-lab-all.mp4');
const ORDER = ['Walking', 'Running', 'Jumping', 'Dancing', 'Sit and stand', 'Bend and kneel', 'Stairs', 'Together', 'Objects', 'Rides', 'Emotions', 'Toy and pet'];
await kit();
const dir = path.join(ROOT, 'client/src/engine/motion/lab/scenes'); const all = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort()) {
  try { all.push(...(await import(engine(`motion/lab/scenes/${f}`))).default); } catch (e) { console.log(`FAIL ${f}: ${e.message}`); process.exitCode = 1; }
}
const rank = (s) => { const i = ORDER.indexOf(s.group); return i < 0 ? ORDER.length : i; };
all.sort((a, b) => rank(a) - rank(b) || String(a.group).localeCompare(String(b.group)));
fs.mkdirSync(out, { recursive: true });
const reuse = args.includes('--reuse'); const have = (s) => reuse && fs.existsSync(path.join(out, `${s.id}.mp4`));
const queue = all.filter((s) => !have(s)); const failed = [];
console.log(`rendering ${queue.length} of ${all.length} scenes`);
// a browser that hangs is stopped after 90 s (its whole process tree) and tried once more
const run = (s) => new Promise((done) => {
  const p = spawn(process.execPath, [path.join(ROOT, 'tools/motion/lab-render.mjs'), s.id, '--out', out], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) => { log += d; }); p.stderr.on('data', (d) => { log += d; });
  const timer = setTimeout(() => { log += 'FAIL timed out after 90 s'; try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F']); } catch { p.kill(); } }, 90000);
  p.on('close', (code) => { clearTimeout(timer); done(code || /FAIL |page errors/.test(log) ? log.split('\n').filter((l) => /FAIL|error/i.test(l)).slice(0, 3).join(' | ') || `exit ${code}` : null); });
});
const one = async (s) => {
  let err = await run(s); if (err) { fs.rmSync(path.join(out, `${s.id}.mp4`), { force: true }); console.log(`retry ${s.id}: ${err}`); err = await run(s); }
  if (err) { fs.rmSync(path.join(out, `${s.id}.mp4`), { force: true }); failed.push(s.id); console.log(`FAIL ${s.id}: ${err}`); }
};
await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) await one(queue.shift()); }));
const made = all.filter((s) => !failed.includes(s.id)).map((s) => path.join(out, `${s.id}.mp4`)).filter((f) => fs.existsSync(f));
const list = path.join(out, 'list.txt'); fs.writeFileSync(list, made.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(out, name)]); fs.unlinkSync(list);
console.log(`${made.length} of ${all.length} scenes joined: ${path.join(out, name)}`);
if (failed.length) process.exitCode = 1;
