import fs from 'node:fs';
const f = new URL('../../shotfix2/cam3.json', import.meta.url); const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const S = (c) => ({ toy: { from: c.slice(0, 3), look: c.slice(3, 6), fov: c[6] } });
j[53] = S([-9.5, 5.6, -7.0, -9.2, 4.0, -15.6, 44]);
j[76] = S([-11, 5.6, -7.5, -9.5, 4.1, -15.4, 44]);
const t = j[75].toy.track, n = t.from.length;
t.from[n - 2] = [224.0, 8.7, 4.5, -10.5]; t.from[n - 1] = [224.8, 8.7, 4.5, -10.5]; t.look[n - 2] = [224.0, 7.8, 5.2, -21.3]; t.look[n - 1] = [224.8, 7.8, 5.2, -21.3]; t.fov = [38, 32];
fs.writeFileSync(f, JSON.stringify(j)); console.log('ok');
