// node tools/twelve/a2frames2.mjs <setname> > frames.json ; centres follow the probe of a member (or a fixed point) so each still frames the animal
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href); const m = A.buildAnimals({}); await m.ready;
const D = Math.PI / 180; const set = process.argv[2]; const AZ = [0, 90, 180, 270];
const SETS = {
  c1: [['partridgePerch', 20.5, 'partridge0', 0.7, 8], ['partridgeHop', 156.0, 'partridge0', 1.1, 8], ['partridgeHat', 299.6, 'partridge0', 1.1, 8], ['partridgeSit', 304, 'partridge0', 0.7, 8], ['doveNest', 100, 'dove0', 0.9, 8], ['doveTwig', 28.5, 'dove0', 1.0, 8], ['doveHeart', 130, 'dove1', 0.9, 8], ['doveStar', 262, 'dove0', 1.4, 8]],
  c2: [['henEnter', 22, 'hen0', 1.0, 10], ['henRamp', 134, 'hen1', 1.0, 10], ['henCanCan', 252, 'hen1', 1.4, 10], ['henPeck', 40, 'hen2', 0.9, 10], ['collyTable', 80, 'colly1', 0.9, 8], ['collyAwning', 137, 'colly2', 1.0, 8], ['collyCrumb', 150, 'colly0', 1.0, 8], ['collyFly', 132, 'colly3', 2.0, 8]],
  c3: [['ringRipple', 83.5, 'ring3', 1.5, 8], ['ringGlint', 107.5, 'ring2', 1.5, 8], ['ringCounter', 134.2, 'ring2', 1.5, 8], ['ringOne', 164, 'ring2', 1.5, 8], ['ringWave', 196, 'ring2', 1.5, 8], ['ringAll', 232.5, 'ring2', 1.6, 8], ['ringChime', 296, 'ring2', 1.5, 8], ['gooseStand', 150, 'goose2', 1.3, 8]],
  c4: [['goose6', 270, 'goose5', 0.8, 8], ['gooseLay', 160, 'goose3', 1.0, 8], ['goosePreen', 230, 'goose1', 1.2, 8], ['swanA', 100, 'swan3', 1.8, 8], ['cow', 60, 'cow3', 1.8, 8], ['cowEat', 80, 'cow5', 1.8, 8], ['cow7', 127.5, 'cow7', 1.4, 8], ['cowMoo', 156.5, 'cow2', 1.6, 8]],
  c5: [['bisSleep', 10, 'biscuit', 0.8, 10], ['bisWake', 24.5, 'biscuit', 0.8, 10], ['bisBow', 66, 'biscuit', 0.9, 10], ['bisRetreat', 71, 'biscuit', 0.9, 10], ['bisBall', 93.3, 'biscuit', 0.9, 10], ['bisFetch', 140, 'biscuit', 0.9, 10], ['bisSad', 190, 'biscuit', 0.9, 10], ['bisBound', 298.2, 'biscuit', 1.2, 10], ['bisRail', 300.4, 'biscuit', 1.0, 10]],
  form: [['swanArc', 104, 'swan3', 8, 55], ['swanCircle', 128, 'swan3', 8, 55], ['swanHeart', 157, 'swan3', 8, 55], ['swanSeven', 189.5, 'swan3', 8, 55], ['swanBow', 264.5, 'swan3', 8, 55]],
};
const out = [];
for (const [n, t, id, d, el] of SETS[set]) { const p = m.probe(t); const mem = p.members.find((x) => x.id === id); let c = mem.pos.slice(); if (/^swan(Arc|Circ|Heart|Seven|Bow)/.test(n)) c = [7.0, 2.0, -8.8]; else c[1] += (mem.kind === 'cow' ? 0.8 : mem.kind === 'puppy' ? 0.2 : mem.kind === 'goose' ? 0.4 : mem.kind === 'swan' ? 0.4 : 0.12); if (mem.kind === 'cow') { c = mem.head.slice(); c[1] -= 0.2; } const azs = /^swan(Arc|Circ|Heart|Seven|Bow)/.test(n) ? [0, 180] : AZ;
  for (const az of azs) { const a = az * D, e = el * D; out.push({ name: `${n}_${az}`, t, cam: [c[0] + d * Math.sin(a) * Math.cos(e), c[1] + d * Math.sin(e), c[2] + d * Math.cos(a) * Math.cos(e), c[0], c[1], c[2], 34] }); } }
console.log(JSON.stringify(out));
