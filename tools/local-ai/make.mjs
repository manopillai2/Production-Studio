// One step of picture -> 3D through the measured worker pool, with the same settings the app uses.
// usage: node tools/local-ai/make.mjs shape   <image.png> <out.glb>
//        node tools/local-ai/make.mjs texture <image.png> <out.glb> <shape.glb>
import fs from 'node:fs';
import * as pool from '../../server/src/localpool.js';
import { matteIfUnset } from '../../server/src/glbedit.js';

const [kind, imgF, outF, meshF] = process.argv.slice(2);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const t0 = Date.now();
setInterval(() => {}, 1000); // keep the event loop alive while queued
const slot = await pool.acquire(kind, (m) => log('waits:', m));
log('worker ready after', Math.round((Date.now() - t0) / 1000), 's');
let failed = false;
try {
  const body = { image: fs.readFileSync(imgF).toString('base64'), seed: 1234, octree_resolution: 256, num_inference_steps: 30, guidance_scale: 5, type: 'glb', texture: kind === 'texture' };
  if (kind === 'texture') body.mesh = fs.readFileSync(meshF).toString('base64');
  const { uid } = await (await fetch(`${slot.url}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  let missed = 0;
  for (;;) {
    await new Promise((r) => setTimeout(r, 3000));
    let s; try { s = await (await fetch(`${slot.url}/status/${uid}`)).json(); missed = 0; }
    catch (e) { log('status check missed:', e.cause?.code || e.message); if (++missed >= 20) throw e; continue; } // a busy worker can drop a status request
    if (s.status === 'error') throw new Error(s.message);
    if (s.status === 'completed' && s.model_base64) { fs.writeFileSync(outF, matteIfUnset(Buffer.from(s.model_base64, 'base64'))); log('done', outF, (fs.statSync(outF).size / 1e6).toFixed(1), 'MB after', Math.round((Date.now() - t0) / 1000), 's'); break; }
  }
} catch (e) { failed = true; log('FAILED:', e.message); }
finally { slot.release(); pool.shutdown(); }
process.exit(failed ? 1 : 0);
