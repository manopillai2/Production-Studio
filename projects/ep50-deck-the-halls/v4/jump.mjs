import { pathToFileURL } from 'node:url';
const R = await import(pathToFileURL('client/src/engine/Hall50Routes4.js').href);
const ids = ['auntie','teddy','pia','bo','noor','biscuit','mitten']; const prev = {};
for (let t = 0; t < 174; t += 0.05) { const m = R.placed(t); for (const n of ids) { const q = m[n]?.q; if (!q) continue; if (prev[n]) { const v = Math.hypot(q[0]-prev[n][0], q[1]-prev[n][1]) / 0.05; if (v > (+process.env.V || 2.2)) console.log(n, t.toFixed(2), v.toFixed(2), q.map((x) => x.toFixed(2)).join(',')); } prev[n] = q; } }
