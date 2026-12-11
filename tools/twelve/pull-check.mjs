// Ep 51 "pull and joy" numeric check (node only, no browser): rope end vs Juno's right hand, rope at the tow ring, rope clearance to the snow, kid speeds, sled speed/heading/pops,
// runner clearance, foot plant error (ankle bone vs planned foot), sled deviation from the planner path. usage: node tools/twelve/pull-check.mjs [t0=0] [t1=226] [dt=0.2]
import { pathToFileURL } from 'node:url'; import path from 'node:path';
globalThis.__A2_NO_CAST = false;
const root = path.resolve(import.meta.dirname, '../..'); const imp = (f) => import(pathToFileURL(path.join(root, 'client/src/engine', f)).href);
const THREE = await import(pathToFileURL(path.join(root, 'client/node_modules/three/build/three.module.js')).href);
const Cast = await imp('TwelveCast2.js'); const C = await imp('TwelveCast2Choreo.js'); const D = await imp('TwelveData2.js');
const [t0 = 0, t1 = 226, dt = 0.2] = process.argv.slice(2).map(Number); const { group, update } = Cast.buildCast({ marchers: false }); const H = Cast._debugInst().heroes;
const rope = group.children.find((c) => c.isInstancedMesh); const m4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
const seg = (i) => { rope.getMatrixAt(i, m4); m4.decompose(P, Q, S); const a = P.clone(), e = up.clone().applyQuaternion(Q).multiplyScalar(S.y).add(a); return [a, e]; };
const R = { handMax: 0, ringMax: 0, ropeLow: 9, ropeMaxLen: 0, ropeMinLen: 9, segGap: 0 }; const sp = { Juno: 0, Poppy: 0, Bo: 0 }, spAcc = { Juno: 0, Poppy: 0 }, prev = {}; let sledV = 0, sledA = 0, sledW = 0, runnerLow = 9, runnerHigh = 0, plantMax = 0, devMax = 0, pv = null, pw = null, pop = 0, swayMax = 0, leanMin = 9, leanMax = 0;
const fr = {}, raw = {}, w = new THREE.Vector3(); const ringW = {}; let rpv = null, rpw = null, rV = 0, rA = 0, rW = 0, rLow = 9, rHigh = 0;
for (let t = t0; t <= t1 + 1e-9; t += dt) {
  update(t, null); const J = H.Juno; const [a0] = seg(0), [, eN] = seg(rope.count - 1);
  R.handMax = Math.max(R.handMax, eN.distanceTo(J.fig.hand[1])); Cast.sledFrame(t, fr); Cast.sledPoint(fr, 1.1, 0, 0.36, w); R.ringMax = Math.max(R.ringMax, a0.distanceTo(w));
  let len = 0; for (let i = 0; i < rope.count; i++) { const [a, e] = seg(i); len += a.distanceTo(e); const gy = D.groundY(a.x, a.z); R.ropeLow = Math.min(R.ropeLow, a.y - gy - 0.022); if (i) R.segGap = Math.max(R.segGap, a.distanceTo(seg(i - 1)[1])); } R.ropeMaxLen = Math.max(R.ropeMaxLen, len); R.ropeMinLen = Math.min(R.ropeMinLen, len);
  for (const n of ['Juno', 'Poppy', 'Bo']) { const p = H[n].p; if (prev[n]) { const v = Math.hypot(p.x - prev[n][0], p.z - prev[n][1]) / dt; if (n !== 'Bo' || H.Bo.mode !== 'bo') sp[n] = Math.max(sp[n], v); } prev[n] = [p.x, p.z]; }
  for (const n of ['Juno', 'Poppy']) { const a = H[n]; for (const s of ['L', 'R']) { a.fig.b['ft' + s].getWorldPosition(w); const i = s === 'L' ? 0 : 1; plantMax = Math.max(plantMax, Math.hypot(w.x - a.p.foot[i].x, w.z - a.p.foot[i].z)); } }
  { const sx = fr.x, sz = fr.z; if (pv) { const v = Math.hypot(sx - pv[0], sz - pv[1]) / dt; if (pw !== null) { sledA = Math.max(sledA, Math.abs(v - pw) / dt); } sledV = Math.max(sledV, v); pw = v; const dh = Math.atan2(Math.sin(fr.psi - pv[2]), Math.cos(fr.psi - pv[2])) / dt; sledW = Math.max(sledW, Math.abs(dh)); } pv = [sx, sz, fr.psi];
    // runners: four points under the rails
    for (const [u, v] of [[1.0, 0.2], [1.0, -0.2], [-1.0, 0.2], [-1.0, -0.2], [0, 0.2], [0, -0.2]]) { Cast.sledPoint({ ...fr, y: fr.y + 0, roll: 0 }, u, v + Math.sin(fr.roll || 0) * 0, 0.0, w); const rollY = (v > 0 ? 1 : -1) * 0.2 * Math.sin(fr.roll || 0); const rel = w.y + rollY - D.groundY(w.x, w.z); runnerLow = Math.min(runnerLow, rel); runnerHigh = Math.max(runnerHigh, rel); }
    C.sledAt(t, raw); { const hh = C.SLED.half, yF = D.groundY(raw.x + Math.sin(raw.psi) * hh, raw.z + Math.cos(raw.psi) * hh), yR = D.groundY(raw.x - Math.sin(raw.psi) * hh, raw.z - Math.cos(raw.psi) * hh); const rf = { x: raw.x, z: raw.z, psi: raw.psi, y: (yF + yR) / 2, pitch: Math.atan2(yF - yR, 2 * hh) }; for (const [u, v] of [[1.0, 0.2], [1.0, -0.2], [-1.0, 0.2], [-1.0, -0.2], [0, 0.2], [0, -0.2]]) { Cast.sledPoint(rf, u, v, 0.0, w); const rel = w.y - D.groundY(w.x, w.z); rLow = Math.min(rLow, rel); rHigh = Math.max(rHigh, rel); }
      if (rpv) { const v = Math.hypot(raw.x - rpv[0], raw.z - rpv[1]) / dt; if (rpw !== null) rA = Math.max(rA, Math.abs(v - rpw) / dt); rV = Math.max(rV, v); rpw = v; rW = Math.max(rW, Math.abs(Math.atan2(Math.sin(raw.psi - rpv[2]), Math.cos(raw.psi - rpv[2])) / dt)); } rpv = [raw.x, raw.z, raw.psi]; } devMax = Math.max(devMax, Math.hypot(raw.x - fr.x, raw.z - fr.z)); }
  const l = H.Juno.p.lean; leanMin = Math.min(leanMin, t > 5 && J.speed > 0.4 ? l : 9); leanMax = Math.max(leanMax, l);
}
const f = (x) => (Math.round(x * 1000) / 1000);
console.log(JSON.stringify({ window: [t0, t1, dt], ropeEndToHand_m: f(R.handMax), ropeStartToRing_m: f(R.ringMax), ropeLowestAboveSnow_m: f(R.ropeLow), ropeLen: [f(R.ropeMinLen), f(R.ropeMaxLen)], segGapMax: f(R.segGap), kidVmax: { Juno: f(sp.Juno), Poppy: f(sp.Poppy) }, sledVmax: f(sledV), plannerSled: { vmax: f(rV), accMax: f(rA), yawRateMax: f(rW), runnerAboveSnow: [f(rLow), f(rHigh)] }, sledAccMax: f(sledA), sledYawRateMax: f(sledW), runnerAboveSnow_m: [f(runnerLow), f(runnerHigh)], plantErrMax_m: f(plantMax), sledDevFromPlanner_cm: f(devMax * 100), junoLean: [f(leanMin), f(leanMax)] }, null, 1));
process.exit(0);
