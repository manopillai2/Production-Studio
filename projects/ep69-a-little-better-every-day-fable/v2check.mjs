// Ep 69 v2 deterministic checks (user feedback V1 section 19), numbers only:
//  1 lens inside geometry (6-ray probe at start/middle/end of every shot)  2 child-child clearance every 0.1 s (arm/hand/head points; approved contact windows excluded)
//  3 child-furniture (dining table underside, bed, toy chest, wash stand)  4 hand-to-object gap at every grab and release  5 teddy on the chest during the hug  6 the balls on the ground
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const L = await import(engine('Fable69Layout.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL(process.env.SHOTS || 'shots-v2.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const out = []; const say = (x) => { out.push(x); console.log(x); };
const shotAt = (t) => shots.find((h) => t >= h.start_override && t < h.end_override) || shots.at(-1);
const camAt = (sh, u) => { const toy = sh.camera.toy; const l = (x, y) => x.map((v, i) => v + (y[i] - v) * u); cam.position.set(...l(toy.from, toy.to)); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.lookAt(...l(toy.look, toy.look2)); cam.updateMatrixWorld(true); };
const poseAt = (t) => { const sh = shotAt(t); camAt(sh, (t - sh.start_override) / (sh.end_override - sh.start_override)); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true); return sh; };
// ---- 1 lens inside
{ const rc = new THREE.Raycaster(); const dirs = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)]; const bad = [];
  for (const sh of shots) for (const u of [0.02, 0.5, 0.98]) { const t = sh.start_override + u * (sh.end_override - sh.start_override); poseAt(t); const meshes = []; s.group.traverse((o) => { if (o.isMesh && o.visible) { for (let p = o; p; p = p.parent) if (!p.visible) return; meshes.push(o); } });
    let close = 0, near = 9; for (const d of dirs) { rc.set(cam.position, d); rc.far = 0.25; const h = rc.intersectObjects(meshes, false)[0]; if (h) { close++; near = Math.min(near, h.distance); } }
    rc.set(cam.position, cam.getWorldDirection(V(0, 0, 0))); rc.far = 0.3; const front = rc.intersectObjects(meshes, false)[0];
    if (close >= 3 || front) bad.push(`${sh.title.split(' ')[0]}@${t.toFixed(2)} (${close} close rays, nearest ${near.toFixed(2)} m${front ? `, ${front.object.name || front.object.parent?.name} ${front.distance.toFixed(2)} m in front of the lens` : ''})`); }
  say(`1 lens inside or against geometry: ${bad.length ? bad.join('; ') : 'none (57 shots x 3 times)'}`); }
// ---- 2..6 over the song
const KIDS = ['teo', 'ama', 'nico']; const PTS = ['Head', 'LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm', 'LeftArm', 'RightArm', 'Spine2', 'Hips', 'LeftLeg', 'RightLeg'];
const OK_CONTACT = [[150.3, 154.6], [121.8, 122.4]]; const okc = (t) => OK_CONTACT.some(([a, b]) => t >= a && t <= b);
const R = { Head: 0.09, Spine2: 0.09, Hips: 0.08 }; const rad = (n, A) => (R[n] || 0.035) * A.height / 0.9;
let minKK = { d: 9 }; const kk = []; const furn = []; const step = +(process.env.STEP || 0.1);
const D = L.DINE, B = L.BED, CH = L.PLAY.chest, W = L.WASHB;
for (let t = 0; t < 185.2; t += step) { const sh = poseAt(t); if (/sign|flower opens/i.test(sh.title)) continue; const A = s.actors;
  // 2 child-child
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = A[KIDS[i]], b = A[KIDS[j]]; for (const p of PTS) for (const q of PTS) { const d = a.pos(p).distanceTo(b.pos(q)) - rad(p, a) - rad(q, b); if (d < minKK.d && !okc(t)) minKK = { d, t, w: `${KIDS[i]}.${p}-${KIDS[j]}.${q}` }; if (d < 0 && !okc(t)) kk.push(`${t.toFixed(1)} ${KIDS[i]}.${p}/${KIDS[j]}.${q} ${(d * 100).toFixed(1)} cm`); } }
  // 3 child-furniture
  for (const n of KIDS) { const a = A[n];
    if (t >= 88.2 && t < 98.7) { for (const p of ['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg']) { const v = a.pos(p); if (v.z > D.z0 + 0.02 && v.x > D.x0 && v.x < D.x1 && v.y + 0.05 > D.top - 0.05) furn.push(`${t.toFixed(1)} ${n}.${p} at the table underside (y ${v.y.toFixed(2)})`); }
      for (let k = 0; k <= 4; k++) { const c = a.pos('Hips').lerp(a.pos('Spine2'), k / 4); const r = 0.075 * a.height / 0.9; if (c.z + r > D.z0 && c.y - r < D.top && c.y + r > D.top - 0.05) { furn.push(`${t.toFixed(1)} ${n} trunk in the table edge (z ${(c.z + r).toFixed(2)} y ${c.y.toFixed(2)})`); break; } } }
    if (t >= 123.9 && t < 137.14 && n !== 'teo') for (const p of PTS) { const v = a.pos(p); if (v.x > B.x0 && v.x < B.x1 && v.z > B.z0 && v.z < B.z1 + 0.05 && v.y < B.top + 0.03) furn.push(`${t.toFixed(1)} ${n}.${p} inside the bed`); }
    if (t >= 115.1 && t < 123.9) for (const p of ['Hips', 'Spine2', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot']) { const v = a.pos(p); if (Math.abs(v.x - CH[0]) < 0.36 && Math.abs(v.z - CH[1]) < 0.22 && v.y < 0.4) furn.push(`${t.toFixed(1)} ${n}.${p} inside the toy chest`); }
    if (t >= 47.0 && t < 62.2) for (const p of ['Hips', 'Spine2', 'LeftUpLeg', 'RightUpLeg']) { const v = a.pos(p); for (const k of ['ama', 'teo', 'nico']) { const top = W[k].rim - 0.05; if (Math.abs(v.x - W[k].x) < 0.39 && Math.abs(v.z - W.z) < 0.25 && v.y < top + 0.02) furn.push(`${t.toFixed(1)} ${n}.${p} inside the ${k} wash stand`); } } }
}
const uniq = (l) => { const m = new Map(); for (const x of l) { const k = x.replace(/^[\d.]+ /, '').replace(/\(.*\)|-?\d+\.\d cm/g, '').trim(); m.set(k, (m.get(k) || []).concat(x.split(' ')[0])); } return [...m].map(([k, ts]) => `${k} x${ts.length} (${ts[0]}-${ts.at(-1)} s)`); };
say(`2 child-child: closest ${(minKK.d * 100).toFixed(1)} cm (${minKK.w} at ${minKK.t?.toFixed(1)} s); intersections outside the hug/high-five: ${kk.length ? uniq(kk).join('; ') : 'none'}`);
say(`3 child-furniture: ${furn.length ? uniq(furn).join('; ') : 'none'}`);
// ---- 4 grab and release gaps
{ const P = s.P; const T = P.track; const gaps = [];
  const handPt = (kid, side) => { const a = s.actors[kid]; const h = a.pos(`${side}Hand`); return h.addScaledVector(h.clone().sub(a.pos(`${side}ForeArm`)).normalize(), 0.035); };
  const objOf = (id) => id.startsWith('brush') ? P.brush[+id[5]] : id.startsWith('apple') ? P.apples[+id[5]] : id.startsWith('cup') ? P.cups[+id[3]] : id.startsWith('block') ? P.blocks['ABCD'.indexOf(id[5])] : P[id];
  for (const [id, segs] of Object.entries(T)) for (const sg of segs) { const [a, b, mode, A2] = sg; if (!['palm', 'both', 'handles'].includes(mode)) continue;
    for (const [tt, what] of [[a + (A2.gi || 0) + 0.02, 'grab'], [b - (A2.go || 0) - 0.02, 'release']]) { poseAt(tt); const o = objOf(id); const c = o.getWorldPosition(V(0, 0, 0)); const kid = A2.kid;
      const hs = mode === 'palm' ? [handPt(kid, A2.side)] : [handPt(kid, 'Left'), handPt(kid, 'Right')]; const r = mode === 'palm' ? 0 : id === 'ballB' ? 0.15 : id === 'ballS' ? 0.07 : id === 'toyBall' ? 0.06 : id.startsWith('cup') ? 0.032 : 0.148;
      const mid = mode === 'palm' ? c : c.clone().add(V(0, mode === 'handles' ? 0.15 : 0, 0));
      const g = Math.max(...hs.map((h) => Math.abs(h.distanceTo(mid) - (mode === 'palm' ? Math.hypot(...(A2.off || [0, 0, 0])) : r))));
      // and how far the object is from where it rests / goes (the hand job must bring the palm there)
      gaps.push([g, `${id} ${what} ${tt.toFixed(2)}: palm gap ${(g * 100).toFixed(1)} cm`]); } }
  const bad = gaps.filter(([g]) => g > 0.06); say(`4 hand-object at grab/release: ${gaps.length} events, ${bad.length} over 6 cm${bad.length ? ': ' + bad.map((x) => x[1]).join('; ') : ''}; worst ${Math.max(...gaps.map((x) => x[0])) * 100 | 0} cm`); }
// ---- 5 teddy hug, 6 balls on the ground
{ const P = s.P; let worst = 0, inside = 0, n = 0; for (const t of [1, 5, 9, 124, 127, 131, 134, 140, 152, 160, 175, 184]) { poseAt(t); const kid = t < 11 ? 'nico' : 'teo'; const A = s.actors[kid]; const H = (await import(engine('Fable69Hands.js'))).hugFrame(A);
    const lh = A.pos('LeftHand'); const d = lh.distanceTo(H.c); worst = Math.max(worst, d); const dz = P.teddy.getWorldPosition(V(0, 0, 0)).add(H.up.clone().multiplyScalar(0.09)).sub(A.pos('Spine2')).dot(H.n); if (dz < 0.05) inside++; n++; }
  say(`5 teddy: left hand to teddy centre at most ${(worst * 100).toFixed(1)} cm over ${n} hug samples; teddy centre within 5 cm of the chest bone in ${inside}`);
  let bw = 0; for (let t = 101.1; t < 115.1; t += 0.05) { poseAt(t); const y = P.ballB.position.y - 0.15 + P.ballB.userData.mesh.position.y; const held = P.ballB.userData.held; if (!held && (t < 110.95 || t > 111.95)) bw = Math.max(bw, Math.abs(y)); }
  say(`6 big ball off the ground while resting or rolling: at most ${(bw * 100).toFixed(1)} cm`); }
fs.writeFileSync(new URL('V2-CHECKS.txt', import.meta.url), out.join('\n') + '\n'); process.exit(0);
