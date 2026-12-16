const f = (n, t) => { const p = S.rootOf(n, t); return [n, t, +p.x.toFixed(3), +p.z.toFixed(3)].join(' '); };
const o = []; for (const t of [0, 3, 5.9, 6.5, 30]) o.push(f('nico', t)); for (const t of [0, 5, 6.2, 6.6, 7.0, 7.5, 64.5, 67]) o.push(f('granny', t)); for (const t of [106.5, 107.2, 107.6, 108.1]) o.push(f('ama', t));
o.push(JSON.stringify(S.obs.filter((x) => /fence|gate|counter|hedge/.test(x.name))));
o.push(JSON.stringify(S.space)); return o.join('\n');
