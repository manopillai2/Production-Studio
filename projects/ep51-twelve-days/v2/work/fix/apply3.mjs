import fs from 'node:fs';
const f = new URL('../../shotfix2/cam3.json', import.meta.url); const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const S = (c, x = {}) => ({ toy: { from: c.slice(0, 3), look: c.slice(3, 6), fov: c[6], ...x } });
j[99] = S([5.5, 6.0, -26.5, 1.5, 5.6, -31, 36]);
j[81] = S([0.3, 2.2, 13.5, 0.2, 3.3, 7, 38]);
j[101] = S([0.2, 2.3, 16.5, 1.6, 0.8, 11.4, 34]);
j[102] = S([0.2, 2.3, 16.5, 1.6, 0.8, 11.4, 34], { to: [3, 7, 22], look2: [1, 3, -14], fov2: 44 });
fs.writeFileSync(f, JSON.stringify(j)); console.log('ok');
