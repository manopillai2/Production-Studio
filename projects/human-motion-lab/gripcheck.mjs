// Held objects in a scene: palm distance to the object's surface (box: exact SDF; basket: cylinder) per frame, while fully held,
// and the object's drift relative to the midpoint of the palms (sliding). Finger tips inside the object are reported too.
//   node gripcheck.mjs [scene-id=pick-place]
import { loadLab } from './harness.mjs';
const id = process.argv[2] || 'pick-place'; const { S, THREE } = await loadLab({}); const sc = S.scenes.find((x) => x.id === id); const V = () => new THREE.Vector3();
const H = await import('../../client/src/engine/Manger58Hands.js'); const cam = { position: new THREE.Vector3(0, 2, 12) };
const sdf = (P, p) => { const q = p.clone().applyMatrix4(P.group.matrixWorld.clone().invert()); if (!(P.grip > P.h * 0.6)) { /* box */ const dx = Math.abs(q.x) - P.w / 2, dy = Math.abs(q.y - P.h / 2) - P.h / 2, dz = Math.abs(q.z) - P.d / 2; const o = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)); return o > 0 ? o : Math.max(dx, dy, dz); } return Math.max(Math.hypot(q.x, q.z) - P.w / 2, Math.abs(q.y - P.h / 2) - P.h / 2); };
const stat = {}; let prevRel = {};
for (let f = 0; f < sc.dur * 30; f++) { const u = f / 30; S.pose(sc.from + u, cam); S.group.updateMatrixWorld(true);
  for (const p of sc.props.filter((x) => x.kind === 'box' || x.kind === 'basket')) { const P = S.props[`${sc.num}:${p.id}`]; const A = S.actors[p.who]; const held = u >= P.from + 0.05 && u <= P.to - 0.05; const z = stat[p.id] || (stat[p.id] = { n: 0, maxGap: 0, over1: 0, maxIn: 0, slide: 0, from: P.from, to: P.to, rest: [] });
    if (!held) continue; z.n++;
    for (const s of ['Left', 'Right']) { const d = sdf(P, H.palmAt(A, s)); z.maxGap = Math.max(z.maxGap, Math.abs(d)); if (Math.abs(d) > 0.01) z.over1++;
      for (const fn of ['Index3', 'Middle3', 'Ring3', 'Pinky3']) { const b = A.b[`${s}Hand${fn}`]; if (b) z.maxIn = Math.max(z.maxIn, -sdf(P, b.getWorldPosition(V()))); } }
    const mid = H.palmAt(A, 'Left').add(H.palmAt(A, 'Right')).multiplyScalar(0.5); const rel = P.group.position.clone().sub(mid); if (prevRel[p.id]) z.slide = Math.max(z.slide, rel.distanceTo(prevRel[p.id]) * 100); prevRel[p.id] = rel; } }
for (const [k, z] of Object.entries(stat)) console.log(`${k}: held ${z.from.toFixed(2)}-${z.to.toFixed(2)} s, ${z.n} frames; palm-to-surface max ${(z.maxGap * 100).toFixed(1)} cm, frames > 1 cm: ${z.over1}; finger tips inside max ${(z.maxIn * 100).toFixed(1)} cm; object vs palms max step ${z.slide.toFixed(2)} cm/frame`);
process.exit(0);
