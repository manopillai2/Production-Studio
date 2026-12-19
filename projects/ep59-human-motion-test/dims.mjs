// Rest dimensions of the v3 cast (for authoring seat heights, crate heights, marks). node projects/ep59-human-motion-test/dims.mjs
import { loadStage } from '../ep58-away-in-a-manger/natural/harness.mjs';
const { S } = await loadStage({ natural: true, lib: 'synthetic' });
for (const n of ['mary', 'joseph']) {
  const A = S.actors[n]; A.place(new (A.pos('Hips').constructor)(), 0); A.holder.updateMatrixWorld(true); const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(',');
  const P = Object.fromEntries(Object.keys(A.b).map((k) => [k, A.pos(k)]));
  console.log(n, 'height', A.height, 'hips', f(P.Hips), 'upleg', f(P.LeftUpLeg), 'knee', f(P.LeftLeg), 'ankle', f(P.LeftFoot), 'shoulder', f(P.LeftArm), 'wrist', f(P.LeftHand), 'belly', A.belly?.toFixed(3), 'hem', A.hem?.toFixed(3));
  console.log('  robe/cloak bones:', Object.keys(A.b).filter((k) => /^(Robe|Cloak)/.test(k)).map((k) => `${k}(${A.b[k].parent.name}) ${f(P[k])}`).join(' | '));
  // lowest skin under the hip joints (z within +-0.12 of the joint, behind or under): buttock depth
  let lowBack = 9, back = 0, side = 0; const p = new (A.pos('Hips').constructor)();
  A.obj.traverse((o) => { if (!o.isSkinnedMesh) return; const g = o.geometry; for (let i = 0; i < g.attributes.position.count; i++) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); if (p.y > P.Hips.y - 0.02 && p.y < P.Hips.y + 0.05) { back = Math.max(back, -p.z); side = Math.max(side, Math.abs(p.x)); } } });
  console.log('  body half-depth behind hips', back.toFixed(3), 'half-width at hips', side.toFixed(3));
}
process.exit(0);
