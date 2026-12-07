// Several shape attempts on one warm worker (a flat cut-out is common: try seeds / guidance and compare). usage: node tools/local-ai/variants.mjs <image> <outDir> "name|seed|guidance|steps" ...
// Prints depth/height for each (flat cut-out ~0.1, a rounded child ~0.25+), but LOOK at them: stray blobs inflate the number.
import fs from 'node:fs'; import path from 'node:path';
import * as pool from '../../server/src/localpool.js';
import { parseGLB } from '../../server/src/glbedit.js';
const [img, dir, ...specs] = process.argv.slice(2);
setInterval(() => {}, 1000);
const slot = await pool.acquire('shape', (m) => console.log('waits:', m));
const depth = (buf) => { const { json } = parseGLB(buf); const a = json.accessors[json.meshes[0].primitives[0].attributes.POSITION]; const e = a.max.map((m, i) => m - a.min[i]); return { x: +e[0].toFixed(2), y: +e[1].toFixed(2), z: +e[2].toFixed(2), ratio: +(e[2] / e[1]).toFixed(3) }; };
try {
  for (const spec of specs) {
    const [name, seed, guidance, steps, alt] = spec.split('|');
    const body = { image: fs.readFileSync(alt || img).toString('base64'), seed: +seed, octree_resolution: 256, num_inference_steps: +steps, guidance_scale: +guidance, type: 'glb', texture: false };
    const { uid } = await (await fetch(`${slot.url}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
    for (let i = 0; i < 200; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      let s; try { s = await (await fetch(`${slot.url}/status/${uid}`)).json(); } catch (e) { console.log(name, 'status check missed:', e.cause?.code || e.message); continue; }
      if (s.status === 'error') { console.log(name, 'error', s.message); break; }
      if (s.status === 'completed') { const b = Buffer.from(s.model_base64, 'base64'); fs.writeFileSync(path.join(dir, `v-${name}.glb`), b); console.log(name, JSON.stringify(depth(b))); break; }
    }
  }
} finally { slot.release(); pool.shutdown(); }
process.exit(0);
