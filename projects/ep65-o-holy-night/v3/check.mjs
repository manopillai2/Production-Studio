// Ep 65 v3 checks on the flag-on stage (numbers only; no server, no render): node check.mjs
import fs from 'node:fs'; import { load65v2 } from '../v2/check.mjs';
const rj = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const shots = rj('./shots.json'), report = rj('./camera-report.json'), TL = rj('../music/timing-lines.json').lines;
const GAPS = [[0, 12], [28.18, 31.34], [95.52, 96.68], [102.08, 104.26], [110.44, 112.46], [145.58, 147.28], [177.72, 180.66], [185.2, 187.58], [192.84, 196.46], [207.16, 211.12], [226.56, 228.22], [244.26, 245.56], [295.36, 310]];
const sung = (t) => !GAPS.some(([a, b]) => t >= a && t < b) && TL.some((l) => t >= l.start && t <= l.end);
const { S, THREE } = await load65v2({ v3: true });
const cam = { position: new THREE.Vector3(2.5, 0.9, 3) };
const rim = { v: 0, t: 0, n: 0, missing: 0 }, mouth = {};
const worst = (k, v, t) => { if (!mouth[k] || v > mouth[k].v) mouth[k] = { v: +v.toFixed(3), t: +t.toFixed(2) }; };
for (let i = 0; i <= 3100; i++) {
  const t = i / 10; S.pose(t, cam);
  const rocking = t <= 297.5; const held = !(t > 167.6 && t < 172.8) && !(t > 183.6 && t < 187.9); // her two gestures (v2) lift the hand off the rim
  const g = S.gaps.find((x) => x.label === 'mary rim'); if (rocking && held) { if (!g) rim.missing++; else { rim.n++; if (g.gap * 100 > rim.v) { rim.v = g.gap * 100; rim.t = t; } } }
  if (sung(t)) {
    for (const n of ['mary', 'joseph']) { const w = S.faces[n].w; worst(`${n} viseme`, Math.max(0, ...Object.entries(w).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v)), t); worst(`${n} jawOpen`, w.jawOpen || 0, t); }
    const b = S.baby.state(t); if (shots.some((s) => /^C\d/.test(s.title) && t >= s.start_override && t < s.end_override)) worst('baby open/coo/yawn in cutaways', Math.max(b.open, b.coo, b.yawn), t);
  }
}
console.log('mary rim palm gap cm: worst', rim.v.toFixed(2), 'at', rim.t, `(${rim.n} samples, ${rim.missing} without contact)`);
console.log('mouths on words', JSON.stringify(mouth));
const dur = (s) => +(s.end_override - s.start_override).toFixed(2);
console.log('cutaways', shots.filter((s) => /^C\d/.test(s.title)).map((s) => `${s.title.split(' ')[0]} ${s.start_override}-${s.end_override} (${dur(s)} s)`).join('; '));
console.log('shots under 2.2 s', shots.filter((s) => dur(s) < 2.2).map((s) => `${s.title.split(' ')[0]} ${dur(s)}`).join(', '));
console.log('baby face, fewest clear points of 9 in the cutaways', report.filter((r) => r.cutaway && r.babyClearMin != null).map((r) => `${r.n} ${r.babyClearMin}`).join(', '));
// the beats are really there
const v = (t) => { S.pose(t, cam); return t; };
const head = (n) => { const d = new THREE.Vector3(0, 0, 1).applyQuaternion(S.actors[n].b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(S.actors[n].restQ.Head.clone().invert())); return Math.round(Math.atan2(d.x, d.z) * 180 / Math.PI); };
for (const [t, what] of [[9.6, 'before'], [10.8, 'C1 smile'], [106.2, 'C7 smile']]) { v(t); console.log(`mary ${what} t${t}: smile ${S.faces.mary.w.mouthSmileLeft.toFixed(2)}, head az ${head('mary')}`); }
for (const t of [61.6, 63.5, 79.7, 81.4]) { v(t); console.log(`joseph t${t}: head az ${head('joseph')}, head y ${S.actors.joseph.headPoint().y.toFixed(2)}`); }
for (const t of [29.4, 48.4, 93.6, 149, 241]) { v(t); const b = S.baby.state(t); console.log(`baby t${t}: waveL ${b.waveL.toFixed(2)} reach ${b.reach.toFixed(2)} smile ${b.smile.toFixed(2)}`); }
process.exit(0);
