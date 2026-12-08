// Regression test: do delivered episodes still look the same on the current code?
// Copies a storage folder to a temporary one, starts a server on it, re-renders a delivered episode as a draft and
// compares every shot with the delivered preview's cached shot by SSIM. Real storage is only read.
// usage: node tools/studio/regression.mjs [--storage storage-ep41] [--episode 43] [--min 0.98] [--no-build] [--ref <git ref>] [--keep]
//   --ref builds the client as committed at that ref, ignoring uncommitted edits (to tell whose change moved a picture).
//   --keep leaves the temporary folder (re-rendered shots) for inspection.
// The engine is not bit-exact between runs (a few shots differ by under 1% SSIM), so the test is a threshold, not a hash.
import { spawn, execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
// A frozen copy of the storage if there is one: live folders change while other work runs, which fails every shot.
const frozen = 'tools/local-ai/bin/regression-fixture';
const source = path.resolve(ROOT, opt('--storage', fs.existsSync(path.join(ROOT, frozen)) ? frozen : 'storage-ep41'));
const episode = opt('--episode', '43');
const min = Number(opt('--min', 0.98));
const port = Number(opt('--port', 5191));
const url = `http://localhost:${port}`;

const baseline = path.join(source, 'media', 'previews', `episode-${episode}`, 'cache');
if (!fs.existsSync(baseline)) throw new Error(`no delivered preview cache to compare with: ${baseline}`);

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-regression-'));
for (const name of fs.readdirSync(source)) {
  if (/^secrets|\.env/i.test(name)) continue; // never copy credentials
  const from = path.join(source, name);
  fs.cpSync(from, path.join(work, name), { recursive: true, filter: (f) => !f.includes(`${path.sep}previews`) });
}

// Build into the temporary folder: client/dist may be in use by the running studio and by other sessions' previews.
const dist = path.join(work, 'dist');
if (args.includes('--no-build')) fs.cpSync(path.join(ROOT, 'client', 'dist'), dist, { recursive: true });
else {
  let from = path.join(ROOT, 'client');
  const ref = opt('--ref', null);
  if (ref) {
    const tar = path.join(work, 'client.tar');
    execFileSync('git', ['archive', '--output', tar, ref, 'client'], { cwd: ROOT });
    execFileSync('tar', ['-xf', 'client.tar'], { cwd: work });
    from = path.join(work, 'client');
    fs.symlinkSync(path.join(ROOT, 'client', 'node_modules'), path.join(from, 'node_modules'), 'junction');
  }
  execFileSync(process.execPath, [path.join(ROOT, 'client', 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dist, '--emptyOutDir'], { cwd: from, stdio: 'ignore' });
  if (ref) fs.rmSync(path.join(from, 'node_modules'), { recursive: false, force: true }); // remove the junction itself, never its target
}

const env = { ...process.env, CLIENT_DIST: dist, STORAGE_DIR: work, PORT: String(port), STUDIO_URL: url };
const server = spawn(process.execPath, ['server/src/index.js'], { cwd: ROOT, env, stdio: 'ignore' });
let failed = false;
try {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) {
    await new Promise((r) => setTimeout(r, 500));
    up = await fetch(`${url}/api/health`).then((r) => r.ok, () => false);
  }
  if (!up) throw new Error(`the test server did not start on port ${port}`);
  for (const route of ['/api/dashboard', '/api/episodes', '/api/items?kind=character', '/api/world', `/api/episodes/${episode}/scene`]) {
    const res = await fetch(url + route);
    console.log(res.ok ? 'ok  ' : 'FAIL', route, res.status);
    failed ||= !res.ok;
  }

  const run = spawnSync(process.execPath, ['tools/render/preview.mjs', episode, '--draft', '--force'], { cwd: ROOT, env, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`preview failed:\n${run.stderr.slice(-2000)}`);
  const cache = path.join(work, 'media', 'previews', `episode-${episode}`, 'cache');
  const shots = fs.readdirSync(baseline).filter((f) => /^shot-\d+\.mp4$/.test(f));
  const results = shots.map((f) => {
    const now = path.join(cache, f);
    if (!fs.existsSync(now)) return { shot: f, ssim: 0 };
    const out = spawnSync('ffmpeg', ['-hide_banner', '-i', path.join(baseline, f), '-i', now, '-lavfi', 'ssim', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    return { shot: f, ssim: Number(/All:([0-9.]+)/.exec(out)?.[1] || 0) };
  });
  const bad = results.filter((r) => r.ssim < min);
  const worst = results.reduce((a, b) => (b.ssim < a.ssim ? b : a), { ssim: 1 });
  console.log(`episode ${episode}: ${results.length - bad.length}/${results.length} shots at SSIM >= ${min}; worst ${worst.shot || '-'} ${worst.ssim}`);
  for (const r of bad) console.log('  FAIL', r.shot, r.ssim);
  failed ||= bad.length > 0 || results.length === 0;
} finally {
  server.kill();
  await new Promise((r) => setTimeout(r, 1000));
  if (args.includes('--keep')) console.log('kept:', work); else fs.rmSync(work, { recursive: true, force: true });
}
console.log(failed ? 'REGRESSION: FAIL' : 'REGRESSION: PASS');
process.exit(failed ? 1 : 0);
