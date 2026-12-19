// Smoke test: build the stage, pose every scene at a few times, check purity (out-of-order posing gives the same bones).
import { loadTest } from './harness59.mjs';
const { S, THREE } = await loadTest({});
console.log('created in', S.createMs, 'ms; lib', S.libSource, 'arm bake', S.armBakeMs, 'ms');
const cam = { position: new THREE.Vector3(0, 2, 10) };
const snap = () => ['mary', 'joseph'].map((n) => Object.values(S.actors[n].b).map((b) => b.getWorldPosition(new THREE.Vector3()).toArray().map((x) => x.toFixed(5)).join(',')).join(';')).join('|');
const T = []; for (const sg of S.segs) for (const f of [0.1, 0.5, 0.9]) T.push(sg.from + sg.sc.dur * f);
const first = {}; for (const t of T) { S.pose(t, cam); first[t] = snap(); }
let worst = 0; for (const t of [...T].reverse()) { S.pose(t, cam); if (snap() !== first[t]) worst++; }
console.log('poses', T.length, 'impure', worst);
for (const sg of S.segs) { const r = S.armRepairs?.[sg.num]; console.log(sg.num, sg.sc.title.slice(0, 40), 'repairs', r ? Object.entries(r).map(([n, x]) => `${n} L${x.Left.length} R${x.Right.length}`).join(' ') : '-'); }
process.exit(0);
