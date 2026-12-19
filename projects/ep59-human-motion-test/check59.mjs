// Ep 59 movement test: node-only measured numbers per scene on the posed rigs (no GPU, no server).
//   node projects/ep59-human-motion-test/check59.mjs [--scene n] [--hz 30] [--json out.json]
// Per scene and person: planted-contact speed (p95, max) and slide episodes (> 5 cm/s on a planted pad), cadence, elbows near the
// clamp when standing, head yaw rate (max, frames > 300 deg/s), pose pops (a core bone turning > 25 deg in one frame, cuts excluded),
// knees bending backwards; scene 7: hip joints above the seat top when seated; scene 8: hand-to-grip distance in contact;
// scenes 6/9: hands to the baby; scene 11: hand-to-hand; scene 9: lay hips drop / trunk tilt.
import fs from 'node:fs';
import { loadTest } from './harness59.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const HZ = Number(opt('--hz', 30)); const ONLY = opt('--scene', null);
const q = (a, p) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const { S, THREE } = await loadTest({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 2, 12) }; const names = ['mary', 'joseph']; const dt = 1 / HZ;
const probe = {};
for (const n of names) { const A = S.actors[n]; A.place(V(0, 0, 0), 0, 0, 1); A.holder.updateMatrixWorld(true); probe[n] = {};
  for (const s of ['Left', 'Right']) { const F = A.b[`${s}Foot`], T = A.b[`${s}ToeBase`]; const fp = F.getWorldPosition(V()), tp = T.getWorldPosition(V());
    probe[n][s] = { heel: F.worldToLocal(V(fp.x, 0, fp.z - Math.max(0.025, fp.y * 0.6))), ball: T.worldToLocal(V(tp.x, 0, tp.z)), toe: T.worldToLocal(V(tp.x, 0, tp.z + 0.03)) }; } }
const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
const flex = (a, b, c) => 180 - Math.acos(Math.max(-1, Math.min(1, a.clone().sub(b).normalize().dot(c.clone().sub(b).normalize())))) * 57.3;
const report = {}; let fails = 0;
for (const seg of S.segs) {
  if (ONLY && +ONLY !== seg.num) continue; const sc = seg.sc; const R = {}; const fsx = {};
  for (const n of names) R[n] = { prev: null, planted: [], slides: 0, slideOn: {}, steps: 0, walkT: 0, elbowClamp: 0, standing: 0, headMax: 0, h300: 0, pops: [], kneeBack: 0, miss: {}, sitGap: [], hipsY: [], tilt: [] };
  for (let u = 0; u <= sc.dur - dt / 2; u += dt) {
    const t = seg.from + u; S.pose(t, cam); S.group.updateMatrixWorld(true);
    for (const n of names) {
      const A = S.actors[n]; const r = R[n]; const root = A.holder.position.clone(); const hq = A.holder.quaternion.clone(); const hi = hq.clone().invert();
      const head = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const hf = V(0, 0, 1).applyQuaternion(head); const hyaw = Math.atan2(hf.x, hf.z);
      const bq = Object.fromEntries(BONES.map((b) => [b, hi.clone().multiply(A.b[b].getWorldQuaternion(new THREE.Quaternion()))]));
      const p = r.prev; let speed = 0;
      if (p) { speed = Math.hypot(root.x - p.root.x, root.z - p.root.z) / dt; const hr = Math.abs(Math.atan2(Math.sin(hyaw - p.hyaw), Math.cos(hyaw - p.hyaw))) / dt * 57.3; r.headMax = Math.max(r.headMax, hr); if (hr > 300) r.h300++;
        for (const b of BONES) { const a = 2 * Math.acos(Math.min(1, Math.abs(bq[b].dot(p.bq[b])))) * 57.3; if (a > 25) r.pops.push(`${u.toFixed(2)} ${b} ${a.toFixed(0)}`); } }
      const walking = speed > 0.12; if (walking) r.walkT += dt;
      for (const s of ['Left', 'Right']) {
        const F = A.b[`${s}Foot`], T = A.b[`${s}ToeBase`]; const pts = [F.localToWorld(probe[n][s].heel.clone()), T.localToWorld(probe[n][s].ball.clone()), T.localToWorld(probe[n][s].toe.clone())];
        const hs = pts.map((pt) => pt.y - S.ground(pt.x, pt.z)); const key = n + s; const f0 = fsx[key]; const planted = Math.min(...hs) < 0.006;
        if (f0 && planted && f0.planted) { let v = 0; pts.forEach((pt, i) => { if (hs[i] < 0.004 && f0.hs[i] < 0.004 && hs[i] - f0.hs[i] < 0.0015) v = Math.max(v, Math.hypot(pt.x - f0.pts[i].x, pt.z - f0.pts[i].z) / dt); });
          r.planted.push(v); if (v > 0.05) { if (!r.slideOn[s]) { r.slides++; if (process.env.DBG) console.log('slide', seg.num, n, s, u.toFixed(2), v.toFixed(3)); } r.slideOn[s] = 1; } else r.slideOn[s] = 0; }
        if (f0 && f0.planted && !planted && (walking || speed > 0.05)) r.steps++;
        fsx[key] = { planted, pts, hs };
      }
      const el = ['Left', 'Right'].map((s) => flex(A.pos(`${s}Arm`), A.pos(`${s}ForeArm`), A.pos(`${s}Hand`)));
      if (!walking) { r.standing++; if (el[0] < 8 && el[1] < 8) r.elbowClamp++; }
      for (const s of ['Left', 'Right']) { const h = A.pos(`${s}UpLeg`), k = A.pos(`${s}Leg`), ft = A.pos(`${s}Foot`); if (k.clone().sub(h.clone().lerp(ft, 0.5)).dot(V(0, 0, 1).applyQuaternion(hq)) < -0.005) r.kneeBack++; }
      const used = S.used?.[n] || {}; for (const s of ['Left', 'Right']) { const x = used[s]; if (x && x.w > 0.95 && Number.isFinite(x.miss)) (r.miss[x.name] ||= []).push(x.miss); }
      const d = S.H[n].dir.at(u); if (d.sit && d.sit.k > 0.98) { const sit = sc.actions[n].find((a) => a.type === 'sit'); const hipY = (A.pos('LeftUpLeg').y + A.pos('RightUpLeg').y) / 2; r.sitGap.push(hipY - sit.seat[1]); }
      const hips = A.pos('Hips'); r.hipsY.push([u, hips.clone().sub(root).applyQuaternion(hi).y]); const nk = A.pos('Neck').sub(hips); r.tilt.push([u, Math.acos(Math.max(-1, Math.min(1, nk.normalize().y))) * 57.3]);
      r.prev = { root, hyaw, bq };
    }
  }
  const out = {};
  for (const n of names) {
    const r = R[n]; const o = { plantedP95: q(r.planted, 0.95), plantedMax: Math.max(0, ...r.planted), slides: r.slides, cadence: r.walkT > 1 ? r.steps / r.walkT : NaN, elbowClampPct: r.standing ? (100 * r.elbowClamp) / r.standing : 0,
      headMax: r.headMax, head300: r.h300, pops: r.pops.length, kneeBack: r.kneeBack, miss: Object.fromEntries(Object.entries(r.miss).map(([k, v]) => [k, { p95: q(v, 0.95), max: Math.max(...v), n: v.length }])) };
    if (r.sitGap.length) o.sitHipAboveSeat = { min: Math.min(...r.sitGap), max: Math.max(...r.sitGap) };
    const lay = (sc.actions?.[n] || []).find((a) => a.type === 'lay'); if (lay) { const c = lay.contact; const base = r.hipsY.filter(([u]) => u > c - 3 && u < c - 2.6).map(([, y]) => y); const win = r.hipsY.filter(([u]) => u > c - 2 && u < c + 2).map(([, y]) => y); o.layHipsDropCm = (Math.max(...base) - Math.min(...win)) * 100; o.layTiltDeg = Math.max(...r.tilt.filter(([u]) => u > c - 2 && u < c + 2).map(([, x]) => x)); }
    const pk = (sc.actions?.[n] || []).find((a) => a.type === 'pick'); if (pk) o.pickTiltDeg = Math.max(...r.tilt.filter(([u]) => Math.abs(u - pk.contact) < 1).map(([, x]) => x));
    out[n] = o; if (o.slides > 0 || o.plantedP95 > 0.02 || o.head300 > 0 || o.pops > 0) fails++;
    console.log(`S${String(seg.num).padStart(2)} ${n.padEnd(6)} planted p95 ${f(o.plantedP95, 3)} max ${f(o.plantedMax, 3)} slides ${o.slides} cad ${f(o.cadence)} elbowClamp ${f(o.elbowClampPct, 1)}% head max ${f(o.headMax, 0)} >300 ${o.head300} pops ${o.pops} kneeBack ${o.kneeBack}`
      + Object.entries(o.miss).map(([k, v]) => ` | ${k} miss p95 ${f(v.p95 * 100, 1)}cm max ${f(v.max * 100, 1)}cm (${v.n})`).join('')
      + (o.sitHipAboveSeat ? ` | hip joints above seat ${f(o.sitHipAboveSeat.min * 100, 1)}..${f(o.sitHipAboveSeat.max * 100, 1)} cm` : '') + (o.layHipsDropCm != null ? ` | lay hips drop ${f(o.layHipsDropCm, 1)}cm tilt ${f(o.layTiltDeg, 0)}deg` : '') + (o.pickTiltDeg != null ? ` | pick trunk tilt ${f(o.pickTiltDeg, 0)}deg` : ''));
    if (process.env.POPS && r.pops.length) console.log('   ', r.pops.slice(0, 12).join(' / '));
  }
  report[seg.num] = out;
}
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
console.log(fails ? `${fails} person-scenes with slides / foot speed / head / pops to look at` : 'all scenes clean on the foot/head/pop measures');
process.exit(0);
