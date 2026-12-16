const o = []; for (const n of ['ama', 'pip', 'teo', 'nico', 'granny']) for (const w of S.J[n].walks) if (w.b > 100 && w.a < 113) o.push(`${n} ${w.a.toFixed(2)}-${w.b.toFixed(2)} ` + w.pts.map((p) => `(${p.x.toFixed(2)},${p.z.toFixed(2)})`).join(' '));
for (const n of ['ama', 'pip', 'teo']) { const r = []; for (let t = 103; t < 113; t += 0.5) { const p = S.rootOf(n, t); r.push(`${t}:(${p.x.toFixed(2)},${p.z.toFixed(2)})`); } o.push(n + ' ' + r.join(' ')); }
return o.join('\n');
