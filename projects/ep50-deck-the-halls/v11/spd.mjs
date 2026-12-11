import { pathToFileURL } from 'node:url';
const R = await import(pathToFileURL('client/src/engine/Hall50Routes11.js').href);
for (const n of ['pia','teddy','bo','auntie']) { let prev = R.placed(0)[n]; for (let t = 0.1; t < 170; t += 0.1) { const c = R.placed(t)[n]; if (!c || !prev) { prev = c; continue; } const v = Math.hypot(c[0] - prev[0], c[1] - prev[1]) / 0.1; if (v > 2.2) console.log(n, t.toFixed(1), v.toFixed(2)); prev = c; } }
