// node tools/twelve/bake-cast2-sample.mjs <out.bin> [--slow]   samples poppyRoot/junoRootFn/boRoot/sledAt/nanaRoot at 2000 seeded t values (bit pattern). Compare the .bin of a slow and a baked run.
import fs from 'node:fs'; const slow = process.argv.includes('--slow'); if (slow) globalThis.__NOBAKE = true;
const t0 = Date.now(); const C = await import('../../client/src/engine/TwelveCast2Choreo.js'); const t1 = Date.now(); const o = { x: 0, z: 0, h: 0, psi: 0 };
let s = 12345; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const out = []; for (let i = 0; i < 2000; i++) { const t = rnd() * 310 - 2; for (const f of [C.poppyRoot, C.junoRootFn, C.boRoot, C.nanaRoot]) { f(t, o); out.push(o.x, o.z, o.h); } C.sledAt(t, o); out.push(o.x, o.z, o.psi); C.boYawAt(t, 0.3); }
const a = new Float64Array(out); fs.writeFileSync(process.argv[2], Buffer.from(a.buffer));
console.log(slow ? 'slow' : 'baked', 'import', (t1 - t0) / 1000, 's; first PLAN + 2000 samples', (Date.now() - t1) / 1000, 's; NaN:', out.some(Number.isNaN), 'PLAN_FAILS', (await import('../../client/src/engine/TwelveNav2.js')).PLAN_FAILS.length);
