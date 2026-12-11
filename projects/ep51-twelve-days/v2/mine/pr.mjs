// usage: node mine/pr.mjs t0 t1 step key1,key2...   (cache members: cast:juno animals:dove0 ...)
import fs from 'node:fs'; const c = JSON.parse(fs.readFileSync(new URL('./cache.json', import.meta.url)));
const [a, b, st, ks] = process.argv.slice(2); const r = (x) => Math.round(x * 100) / 100;
for (let t = +a; t <= +b + 1e-9; t += +st) { const row = []; for (const k of (ks || 'cast:juno,cast:poppy,cast:bo').split(',')) { const m = c.members[k]; const s = m?.s[Math.round(t / c.dt)]; if (!s) { row.push(k + ' -'); continue; } row.push(`${k.split(':')[1]} p(${r(s[0])},${r(s[1])},${r(s[2])}) hd(${r(s[3])},${r(s[4])},${r(s[5])}) fw(${r(s[6])},${r(s[8])}) v${s[9]} yaw${r(s[10])}`); } console.log(t, row.join(' | ')); }
