// Ep 58 natural motion: node-only measured gates on the posed rigs (no GPU, no server). The same measures run on the delivered
// stage for a before/after table (ROOT-CAUSES.md section 5).
//   node projects/ep58-away-in-a-manger/natural/check-natural.mjs [--old] [--both] [--hz 30] [--from a --to b] [--json out.json]
// Measures: cadence and step/leg vs speed, walk speed, body turn rate, planted-contact speed (mid-walk and at starts/stops: slide
// episodes), elbow at clamp and elbow/knee ranges (knees forward), pelvis lateral/vertical range while walking, head yaw rate, lay-down
// hips drop and trunk tilt, balance (COM over the support), hands to the baby, idle habit variety. Exit 1 when a gate fails (natural).
import fs from 'node:fs';
import { loadStage } from './harness.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const HZ = Number(opt('--hz', 30)); const FROM = Number(opt('--from', 0)); const TO = Number(opt('--to', 288.9));
const which = args.includes('--both') ? [false, true] : args.includes('--old') ? [false] : [true];
const q = (a, p) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const f2 = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const report = {};

for (const natural of which) {
  const { S, THREE } = await loadStage({ natural });
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 2, 12) };
  const names = ['mary', 'joseph']; const dt = 1 / HZ;
  // contact points of each foot (heel and toe tip) in the foot/toe bone frames, measured at bind
  const probe = {};
  for (const n of names) {
    const A = S.actors[n]; A.place(V(0, 0, 0), 0, 0, 1); A.holder.updateMatrixWorld(true); probe[n] = {};
    for (const s of ['Left', 'Right']) { const F = A.b[`${s}Foot`], T = A.b[`${s}ToeBase`]; const fp = F.getWorldPosition(V()), tp = T.getWorldPosition(V());
      const heel = V(fp.x, 0, fp.z - Math.max(0.025, fp.y * 0.6)), toe = V(tp.x, 0, tp.z + 0.03), ball = V(tp.x, 0, tp.z);
      probe[n][s] = { heel: F.worldToLocal(heel.clone()), ball: T.worldToLocal(ball.clone()), toe: T.worldToLocal(toe.clone()) }; } // the ball pad is the toe bone's (the foot turns about the toe joint)
  }
  const R = Object.fromEntries(names.map((n) => [n, { prev: null, planted: { Left: null, Right: null }, slides: [], slideOn: { Left: 0, Right: 0 }, plantedMid: [], steps: [], walkT: 0, elbows: [], elbowClampBoth: 0, standing: 0, knees: [], kneeBack: 0, headYaw: [], fast200: 0, fast300: 0, headMax: 0, lat: [], vert: [], hipsY: [], tilt: [], speeds: [], turns: [], com: [], babyMiss: [], habits: new Set(), slideAt: [], fastAt: [] }]));
  const footState = {}; let prevT = null;
  for (let t = FROM; t <= TO + 1e-9; t += dt) {
    S.pose(t, cam); S.group.updateMatrixWorld(true);
    for (const n of names) {
      const A = S.actors[n]; const r = R[n]; const root = A.holder.position.clone(); const hq = A.holder.quaternion.clone(); const head = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
      const hf = V(0, 0, 1).applyQuaternion(head); const hyaw = Math.atan2(hf.x, hf.z);
      const now = { root, yaw: A.holder.rotation.y, hyaw, hips: A.pos('Hips'), hy: A.headPoint().y };
      const p = r.prev; let speed = 0;
      if (p) {
        speed = Math.hypot(root.x - p.root.x, root.z - p.root.z) / dt; r.speeds.push(speed); r.turns.push(Math.abs(Math.atan2(Math.sin(now.yaw - p.yaw), Math.cos(now.yaw - p.yaw))) / dt * 57.3);
        if (speed > 0.12) (r.headV ||= []).push(Math.abs(now.hy - p.hy) / dt); const hr = Math.abs(Math.atan2(Math.sin(hyaw - p.hyaw), Math.cos(hyaw - p.hyaw))) / dt * 57.3; r.headMax = Math.max(r.headMax, hr); if (hr > 200) r.fast200++; if (hr > 300) { r.fast300++; r.fastAt.push(+t.toFixed(2)); }
      }
      const walking = speed > 0.12; if (walking) r.walkT += dt;
      // feet: the lowest probe point is the contact; planted = within 6 mm of the ground
      for (const s of ['Left', 'Right']) {
        const F = A.b[`${s}Foot`], T = A.b[`${s}ToeBase`]; const pts = [F.localToWorld(probe[n][s].heel.clone()), T.localToWorld(probe[n][s].ball.clone()), T.localToWorld(probe[n][s].toe.clone())];
        const g = (x, z) => S.ground(x, z); const hs = pts.map((pt) => pt.y - g(pt.x, pt.z)); const key = n + s; const fs0 = footState[key]; const planted = Math.min(...hs) < 0.006;
        if (fs0 && planted && fs0.planted) { let v = 0; pts.forEach((pt, i) => { if (hs[i] < 0.004 && fs0.hs[i] < 0.004 && hs[i] - fs0.hs[i] < 0.0015) v = Math.max(v, Math.hypot(pt.x - fs0.pts[i].x, pt.z - fs0.pts[i].z) / dt); });
          if (walking) r.plantedMid.push(v); if (v > 0.05) { if (process.env.DBG && r.slideAt.length < +(process.env.DBG_N || 6)) console.log('slide', n, s, t.toFixed(2), v.toFixed(3), hs.map((h) => (h * 1000).toFixed(1)).join(','), fs0.hs.map((h) => (h * 1000).toFixed(1)).join(',')); if (!r.slideOn[s]) r.slideAt.push(+t.toFixed(2)); r.slideOn[s] += dt; } else if (r.slideOn[s] > 0) { r.slides.push(r.slideOn[s]); r.slideOn[s] = 0; } r.maxSlide = Math.max(r.maxSlide || 0, v); }
        if (fs0 && fs0.planted && !planted) r.steps.push({ t, side: s, walking: walking || speed > 0.05 });
        const low = pts[hs.indexOf(Math.min(...hs))];
        footState[key] = { p: low, planted, pts, hs };
      }
      // joints
      const flex = (a, b, c) => 180 - Math.acos(Math.max(-1, Math.min(1, a.clone().sub(b).normalize().dot(c.clone().sub(b).normalize())))) * 57.3;
      const el = ['Left', 'Right'].map((s) => flex(A.pos(`${s}Arm`), A.pos(`${s}ForeArm`), A.pos(`${s}Hand`)));
      const kn = ['Left', 'Right'].map((s) => flex(A.pos(`${s}UpLeg`), A.pos(`${s}Leg`), A.pos(`${s}Foot`)));
      r.elbows.push(...el); r.knees.push(...kn);
      for (const s of ['Left', 'Right']) { const h = A.pos(`${s}UpLeg`), k = A.pos(`${s}Leg`), f = A.pos(`${s}Foot`); const mid = h.clone().lerp(f, 0.5); if (k.sub(mid).dot(V(0, 0, 1).applyQuaternion(hq)) < -0.005) r.kneeBack++; }
      if (!walking) { r.standing++; if (el[0] < 8 && el[1] < 8) r.elbowClampBoth++; }
      // pelvis relative to the root, character frame
      const d = now.hips.clone().sub(root).applyQuaternion(hq.clone().invert()); if (walking) { r.lat.push(d.x); r.vert.push(d.y); }
      r.hipsY.push([t, d.y]); const nk = A.pos('Neck').sub(now.hips); r.tilt.push([t, Math.acos(Math.max(-1, Math.min(1, nk.normalize().y))) * 57.3]);
      // balance: upper-body COM (hips 0.45, chest 0.4, head 0.15) horizontal distance from the middle of the planted contacts
      if (!walking) { const com = now.hips.clone().multiplyScalar(0.45).add(A.pos('Spine2').multiplyScalar(0.4)).add(A.pos('Head').multiplyScalar(0.15)); const l = footState[n + 'Left'].p, rr = footState[n + 'Right'].p; const c = l.clone().lerp(rr, 0.5); r.com.push(Math.hypot(com.x - c.x, com.z - c.z)); }
      // hands on the baby while carried
      const u = S.used?.[n]; if (u) for (const s of ['Left', 'Right']) if (u[s]?.name === 'baby' && u[s].w > 0.95) r.babyMiss.push(u[s].miss);
      if (natural && S.H) { const hb = S.H[n].idle.habit(t, 'Right', false); if (!walking) r.habits.add(hb.to); }
      r.prev = now;
    }
    prevT = t;
  }
  void prevT;
  const out = {};
  for (const n of names) {
    const r = R[n]; const walkSteps = r.steps.filter((s) => s.walking); const cad = r.walkT > 0 ? walkSteps.length / r.walkT : 0;
    const leg = S.H ? S.H[n].dims.leg : S.actors[n].leg; const meanSpeed = r.speeds.filter((v) => v > 0.12); const vAvg = meanSpeed.reduce((a, b) => a + b, 0) / Math.max(1, meanSpeed.length);
    const stepLen = cad > 0 ? vAvg / cad : 0;
    const lay = natural ? [29.65, 212.65] : [29.0, 212.4]; const drop = [], tilt = [];
    for (const c of lay) { const base = r.hipsY.filter(([t]) => t > c - 3.0 && t < c - 2.6).map(([, y]) => y); const win = r.hipsY.filter(([t]) => t > c - 2 && t < c + 2).map(([, y]) => y); if (base.length && win.length) drop.push(Math.max(...base) - Math.min(...win)); const tw = r.tilt.filter(([t]) => t > c - 2 && t < c + 2).map(([, v]) => v); if (tw.length) tilt.push(Math.max(...tw)); }
    out[n] = {
      cadence: cad, stepPerLeg: stepLen / leg, stepM: stepLen, walkSpeedAvg: vAvg, walkSpeedPeak: Math.max(...r.speeds), turnMax: Math.max(...r.turns),
      plantedP50: q(r.plantedMid, 0.5), plantedP95: q(r.plantedMid, 0.95), slideEpisodes: r.slides.length + (r.slideOn.Left > 0) + (r.slideOn.Right > 0), slideLong: r.slides.filter((d) => d > 1.5 * dt).length, slideMax: r.maxSlide || 0,
      elbowClampBothShare: r.elbowClampBoth / Math.max(1, r.standing), elbowUnder10: r.elbows.filter((e) => e < 10).length / r.elbows.length, elbowP5: q(r.elbows, 0.05), elbowP50: q(r.elbows, 0.5), elbowMax: Math.max(...r.elbows),
      kneeMin: Math.min(...r.knees), kneeMax: Math.max(...r.knees), kneeBackFrames: r.kneeBack, kneeLockedShare: r.knees.filter((k) => k < 4).length / r.knees.length,
      pelvisLatRangeCm: (q(r.lat, 0.98) - q(r.lat, 0.02)) * 100, pelvisVertRangeCm: (q(r.vert, 0.98) - q(r.vert, 0.02)) * 100,
      headYawOver200: r.fast200, headYawOver300: r.fast300, headYawMax: r.headMax, layHipsDropCm: drop.map((x) => x * 100), layTrunkTiltDeg: tilt,
      comP95cm: q(r.com, 0.95) * 100, headVertP95: q(r.headV || [], 0.95), slideAt: r.slideAt.slice(0, 40), fastAt: r.fastAt.slice(0, 40), babyMissP95: q(r.babyMiss, 0.95), babyMissMax: r.babyMiss.length ? Math.max(...r.babyMiss) : NaN, habits: [...r.habits],
    };
  }
  report[natural ? 'natural' : 'old'] = out;
  const label = natural ? `NATURAL (Manger58Natural, cast ${S.cast}, ${S.libSource})` : 'OLD (Manger58Stage, delivered v1)';
  console.log(`\n=== ${label}  ${FROM}-${TO} s at ${HZ} Hz`);
  for (const n of names) { const o = out[n]; console.log(`${n}: cadence ${f2(o.cadence)} steps/s, step ${f2(o.stepM, 3)} m = ${f2(o.stepPerLeg)} leg at avg ${f2(o.walkSpeedAvg)} m/s (peak ${f2(o.walkSpeedPeak)}), turn max ${f2(o.turnMax, 0)} deg/s
  planted contact mid-walk p50/p95 ${f2(o.plantedP50, 3)}/${f2(o.plantedP95, 3)} m/s; slide episodes ${o.slideEpisodes}, of 2+ frames ${o.slideLong} (max ${f2(o.slideMax)} m/s)
  elbows: both < 8 deg in ${f2(o.elbowClampBothShare * 100, 1)}% of standing frames; < 10 deg ${f2(o.elbowUnder10 * 100, 1)}%; p5 ${f2(o.elbowP5, 1)} p50 ${f2(o.elbowP50, 1)} max ${f2(o.elbowMax, 0)}
  knees: ${f2(o.kneeMin, 1)}-${f2(o.kneeMax, 0)} deg, < 4 deg ${f2(o.kneeLockedShare * 100, 1)}%, backward frames ${o.kneeBackFrames}
  pelvis walking lateral ${f2(o.pelvisLatRangeCm, 1)} cm, vertical ${f2(o.pelvisVertRangeCm, 1)} cm, head vertical speed p95 ${f2(o.headVertP95, 3)} m/s; head yaw > 200 deg/s ${o.headYawOver200} frames, > 300 ${o.headYawOver300} (max ${f2(o.headYawMax, 0)})
  lay-down hips drop ${o.layHipsDropCm.map((x) => f2(x, 1)).join('/')} cm, trunk tilt ${o.layTrunkTiltDeg.map((x) => f2(x, 1)).join('/')} deg; COM off support p95 ${f2(o.comP95cm, 1)} cm; palm-baby miss p95 ${f2(o.babyMissP95, 3)} max ${f2(o.babyMissMax, 3)} m; idle habits ${o.habits.length}`); if (args.includes('--where')) console.log(`  slides at ${o.slideAt.join(' ')}\n  head > 300 at ${o.fastAt.join(' ')}`); }
}
const jsonOut = opt('--json', null); if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 1));
// gates for the natural stage
if (report.natural) {
  const bad = [];
  for (const [n, o] of Object.entries(report.natural)) {
    if (o.plantedP95 > 0.02) bad.push(`${n} planted p95 ${f2(o.plantedP95, 3)} > 0.02`);
    if (o.slideLong > 0) bad.push(`${n} ${o.slideLong} slide episodes of 2+ frames`);
    if (o.elbowClampBothShare > 0) bad.push(`${n} elbows at clamp ${f2(o.elbowClampBothShare * 100, 1)}%`);
    if (o.elbowP5 < 10) bad.push(`${n} elbow p5 ${f2(o.elbowP5, 1)} < 10`);
    if (o.headYawOver300 > 0) bad.push(`${n} head yaw > 300 deg/s in ${o.headYawOver300} frames`);
    if (o.kneeBackFrames > 0) bad.push(`${n} knee backward ${o.kneeBackFrames} frames`);
    if (o.walkSpeedPeak > 0.62) bad.push(`${n} walk peak ${f2(o.walkSpeedPeak)} > 0.62`);
    if (o.turnMax > 95) bad.push(`${n} turn ${f2(o.turnMax, 0)} > 95`);
    if (o.babyMissP95 > 0.05) bad.push(`${n} palm-baby miss p95 ${f2(o.babyMissP95, 3)} > 0.05`);
  }
  console.log(bad.length ? `\nGATES: ${bad.length} FAIL\n - ${bad.join('\n - ')}` : '\nGATES: PASS'); process.exit(bad.length ? 1 : 0);
}
process.exit(0);
