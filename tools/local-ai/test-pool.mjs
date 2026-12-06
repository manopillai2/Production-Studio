// Smoke test for the local AI pool: runs N image→3D jobs at once through server/src/localpool.js and prints what the scheduler measured.
// usage: STORAGE_DIR=storage node tools/local-ai/test-pool.mjs [jobs=2] [image.png ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as pool from '../../server/src/localpool.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const n = Number(process.argv[2]) || 2;
const imgs = process.argv.slice(3);
const demo = path.join(here, 'Hunyuan3D-2/assets/demo.png');
const outDir = path.join(here, 'test-out'); fs.mkdirSync(outDir, { recursive: true });
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

log('capacity before:', JSON.stringify(await pool.capacity()));
const t0 = Date.now();
const one = async (i) => {
  const image = fs.readFileSync(imgs[i % imgs.length] || demo).toString('base64');
  const slot = await pool.acquire('shape', (m) => log(`job ${i} waits:`, m));
  log(`job ${i} got worker ${slot.url}`);
  try {
    const r = await fetch(`${slot.url}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image, seed: 1234 + i, octree_resolution: 256, num_inference_steps: 30, guidance_scale: 5, texture: false, type: 'glb' }) });
    const { uid } = await r.json();
    for (;;) {
      await new Promise((res) => setTimeout(res, 2000));
      const s = await (await fetch(`${slot.url}/status/${uid}`)).json();
      if (s.status === 'error') throw new Error(s.message);
      if (s.status === 'completed') { const f = path.join(outDir, `job${i}.glb`); fs.writeFileSync(f, Buffer.from(s.model_base64, 'base64')); log(`job ${i} done → ${f} (${(fs.statSync(f).size / 1e6).toFixed(1)} MB) in ${((Date.now() - t0) / 1000).toFixed(0)} s`); return; }
    }
  } finally { slot.release(); }
};
const sampler = setInterval(async () => { const c = await pool.capacity(); log(`measure: CPU ${c.measured.cpu}% · GPU ${c.measured.gpu?.util}% · VRAM free ${c.measured.gpu?.freeGB.toFixed(1)} GB · RAM free ${c.measured.freeRamGB.toFixed(1)} GB · workers ${c.workers.map((w) => w.state).join(',')} · fits now ${c.parallelNow.shape}`); }, 10000);
await Promise.all(Array.from({ length: n }, (_, i) => one(i)));
clearInterval(sampler);
log('capacity after:', JSON.stringify(await pool.capacity()));
pool.shutdown(); process.exit(0);
