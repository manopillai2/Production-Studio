// Smoke test: build the lab stage, pose every scene, purity (out-of-order posing gives the same bones), positions per scene.
import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({});
console.log('created in', S.createMs, 'ms (bake', S.bakeMs, 'ms); total', S.total, 's; L', Object.fromEntries(['mary', 'joseph'].map((n) => [n, S.actors[n].restPos.Hips.y.toFixed(3)])));
const cam = { position: new THREE.Vector3(0, 1, 6) };
const snap = () => ['mary', 'joseph'].map((n) => Object.values(S.actors[n].b).map((b) => b.getWorldPosition(new THREE.Vector3()).toArray().map((x) => x.toFixed(5)).join(',')).join(';')).join('|');
const T = []; for (const sc of S.scenes) for (const f of [0.05, 0.5, 0.95]) T.push(sc.from + sc.dur * f);
const first = {}; for (const t of T) { S.pose(t, cam); first[t] = snap(); }
let bad = 0; for (const t of [...T].reverse()) { S.pose(t, cam); if (snap() !== first[t]) bad++; }
console.log('poses', T.length, 'impure', bad);
for (const sc of S.scenes) { const r = []; for (const f of [0, 0.5, 1]) { S.pose(sc.from + Math.min(sc.dur - 0.01, sc.dur * f), cam); for (const n of ['mary', 'joseph']) { const h = S.actors[n].pos('Hips'); r.push(`${n[0]}(${h.x.toFixed(2)},${h.y.toFixed(2)},${h.z.toFixed(2)})`); } } console.log(sc.num, sc.id.padEnd(16), r.join(' ')); }
process.exit(0);
