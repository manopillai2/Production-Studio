// Runs the private servers (copied DB) only while the builds run, then stops them. usage: node run.mjs <storageDir> <id> [id...]
import { spawn, spawnSync } from 'node:child_process';
const [storage, ...rest] = process.argv.slice(2); const flags = rest.filter((x) => x.startsWith('--')); const ids = rest.filter((x) => !x.startsWith('--'));
const env = { ...process.env, STORAGE_DIR: storage, PORT: '5196' };
const kids = [spawn('node', ['server/src/index.js'], { env, stdio: 'ignore' }), spawn('node', ['projects/shorts-bunny-meadow/ring-your-little-bells/vite-private.mjs'], { stdio: 'ignore' })];
let failed = 0;
try {
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { await new Promise((r) => setTimeout(r, 1000)); try { ok = (await fetch('http://localhost:5197/api/episodes/43')).ok; } catch {} }
  if (!ok) throw new Error('private servers did not serve episode 43');
  for (const id of ids) {
    const r = spawnSync('node', ['projects/shorts-bunny-meadow/build-ep43.mjs', id, ...flags], { stdio: 'inherit', env: { ...process.env, STUDIO_URL: 'http://localhost:5197' } });
    if (r.status !== 0) { failed = 1; break; }
  }
} finally { kids.forEach((k) => k.kill()); }
process.exit(failed);
