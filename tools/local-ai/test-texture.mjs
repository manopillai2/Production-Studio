// Texture a generated mesh through the pool. usage: STORAGE_DIR=storage node tools/local-ai/test-texture.mjs <mesh.glb> <image.png> <out.glb>
import fs from 'node:fs';
import * as pool from '../../server/src/localpool.js';
const [meshF, imgF, outF] = process.argv.slice(2);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const t0 = Date.now();
setInterval(() => {}, 1000); // keep the event loop alive while queued
const slot = await pool.acquire('texture', (m) => log('waits:', m));
log('worker', slot.url, 'after', ((Date.now() - t0) / 1000).toFixed(0), 's');
try {
  const body = { image: fs.readFileSync(imgF).toString('base64'), mesh: fs.readFileSync(meshF).toString('base64'), texture: true, seed: 1234, type: 'glb' };
  const { uid } = await (await fetch(`${slot.url}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  for (;;) {
    await new Promise((r) => setTimeout(r, 3000));
    const s = await (await fetch(`${slot.url}/status/${uid}`)).json();
    if (s.status === 'error') throw new Error(s.message);
    if (s.status === 'completed') { fs.writeFileSync(outF, Buffer.from(s.model_base64, 'base64')); log('done', outF, (fs.statSync(outF).size / 1e6).toFixed(1), 'MB in', ((Date.now() - t0) / 1000).toFixed(0), 's'); break; }
  }
} finally { slot.release(); pool.shutdown(); }
process.exit(0);
