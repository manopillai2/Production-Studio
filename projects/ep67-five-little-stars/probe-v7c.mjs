// Ep 67 v7 numbers (node, no render): shot 54 arms behind the torso, roof support/height and in-frame for shots 50-52, star-to-face screen gaps at the user's times.
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Stars67RStage } = await import(engine('Stars67R.js'));
const S = await import(engine('Stars67RScript.js'));
const s = await Stars67RStage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 1600);
const shotAt = (t) => shots.find((x) => t >= x.start_override && t < x.end_override);
const at = (t) => { const sh = shotAt(t); const toy = sh.camera.toy; const k = (t - sh.start_override) / (sh.end_override - sh.start_override); const l = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * k);
  s._shot = sh; cam.position.set(...l(toy.from, toy.to)); cam.lookAt(...l(toy.look, toy.look2)); cam.fov = toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); s.pose(t, cam); s.group.updateMatrixWorld(true); return sh; };
const A = s.actors; const out = {};
// 1. shot 54 arms: hand or elbow behind the chest plane (toward the back) by more than 4 cm
{ let bad = { ama: 0, teo: 0, nico: 0 }, n = 0, worst = {};
  for (let t = 152.8; t < 155.5; t += 1 / 24) { at(t); n++; for (const k of ['ama', 'teo', 'nico']) { const a = A[k]; const ch = a.pos('Hips'); const f = a.dir(0, 0, 1);
    for (const j of ['LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm']) { const d = a.pos(j).sub(ch).dot(f); if (d < -0.04) { bad[k]++; worst[k] = Math.min(worst[k] ?? 0, d); (out.who ||= []).push(`${t.toFixed(2)} ${k} ${j} ${d.toFixed(2)}`); break; } } } }
  out.shot54_arms_behind = { frames: n, bad, worst_m: worst }; }
// 2. roof: height over the base top, gap to nearest palm, in frame (ndc) for 140-152
{ const rows = []; let off = 0, n = 0, maxGap = 0, maxUp = -9;
  for (let t = 139.5; t < 152.7; t += 1 / 24) { const sh = at(t); n++; const r = s.set.roof.getWorldPosition(new THREE.Vector3()); const b = s.set.blue.getWorldPosition(new THREE.Vector3());
    const q = r.clone().project(cam); if (Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95 || q.z > 1) off++;
    let g = 9; for (const k of ['ama', 'teo']) for (const sd of ['Left', 'Right']) g = Math.min(g, A[k].pos(`${sd}Hand`).distanceTo(r));
    const up = r.y - b.y; maxUp = Math.max(maxUp, up); if (t > 140 && t < 148.5) { maxGap = Math.max(maxGap, g); if (g > 0.1) (out.gap ||= []).push(`${t.toFixed(2)} ${g.toFixed(2)} y ${r.y.toFixed(2)}`); }
    if (Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95) rows.push(`${t.toFixed(1)} shot ${parseInt(sh.title)} roof-base ${up.toFixed(2)} palm ${g.toFixed(3)} ndc ${q.x.toFixed(2)},${q.y.toFixed(2)} blueUp ${s.set.blue.getWorldQuaternion(new THREE.Quaternion()).angleTo(new THREE.Quaternion()).toFixed(2)}`); }
  out.roof = { frames: n, offFrame: off, maxPalmGap140_148: +maxGap.toFixed(3), maxAboveBase: +maxUp.toFixed(2) }; out.roofRows = rows; }
// 3. star vs face on screen (gap in units of the face radius; < 0 = overlap)
{ const T = [[66, 1], [96, 2], [137, 4], [196, 0], [197, 0]]; out.starFace = [];
  for (const [t0, i] of T) { let worst = 9; for (let t = t0 - 0.5; t <= t0 + 1.5; t += 1 / 24) { at(t); const g = s.stars?.[i]?.g || s.set.stars?.[i]?.g; if (!g) continue; const p = g.getWorldPosition(new THREE.Vector3()); const sn = p.clone().project(cam); const z = p.clone().applyMatrix4(cam.matrixWorldInverse).z * -1; const tn = Math.tan(cam.fov * Math.PI / 360);
      for (const k of ['ama', 'teo', 'nico']) { const h = A[k].headPoint(); h.y -= 0.08 * (A[k].height || 1); const hn = h.clone().project(cam); const hz = -h.clone().applyMatrix4(cam.matrixWorldInverse).z; if (hz < 0.1 || z < 0.1 || Math.abs(hn.x) > 1.1 || Math.abs(hn.y) > 1.1) continue;
        const rs = 0.6 * g.scale.x / (z * tn), rf = 0.15 * (A[k].height || 1) / (hz * tn); const d = Math.hypot((sn.x - hn.x) * 16 / 9, sn.y - hn.y); worst = Math.min(worst, (d - rs - rf) / rf); } }
    out.starFace.push({ t: t0, star: S.NAMES[i], worstGapFaceRadii: +worst.toFixed(2) }); } }
console.log(JSON.stringify(out, null, 1)); fs.writeFileSync(new URL('v7-trace.json', import.meta.url), JSON.stringify(out, null, 1)); process.exit(0);
