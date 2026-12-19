// Motion QA detectors: pure functions of the sampled frames (30 Hz) -> raw events. No stage code here: an adapter feeds the numbers.
// Event: { f0, f1 (frame indices), char, issue, severity, value (number, for merging), measured, threshold, note? }
import { BI } from './core.mjs';
import { T, ROM, ROM_SEV, FPS, calibrate } from './thresholds.mjs';

const D = 180 / Math.PI;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const hyp2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(nrm(a), nrm(b))))) * D;
const qrot = (q, v) => { const [x, y, z, w] = q; const ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2]; return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; };
const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * D;
const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[s.length >> 1]; };
const corr = (x, y) => { const n = Math.min(x.length, y.length); if (n < 3) return 0; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n; let s = 0, a = 0, b = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); a += (x[i] - mx) ** 2; b += (y[i] - my) ** 2; } return a > 1e-12 && b > 1e-12 ? s / Math.sqrt(a * b) : 0; };
const pp = (xs) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
const fmt = (x, d = 1) => Number(x).toFixed(d);
const sevOf = (v, m, h, c) => (c != null && v >= c ? 'critical' : h != null && v >= h ? 'high' : v >= m ? 'medium' : null);

/** contiguous runs of frames where pred(i) is true: [[a, b], ...] inclusive */
function runs(n, pred, minLen = 1) { const out = []; let a = -1; for (let i = 0; i <= n; i++) { const on = i < n && pred(i); if (on && a < 0) a = i; if (!on && a >= 0) { if (i - a >= minLen) out.push([a, i - 1]); a = -1; } } return out; }

export function analyse({ frames, t0, chars, cuts, shotOf }) {
  const n = frames.length; const events = []; const stats = {}; const tOf = (i) => t0 + i / FPS;
  const ev = (e) => events.push(e);
  // a frame pair (i-1, i) across a cut where a body jumps is not motion (a declared cut)
  const cutPair = new Uint8Array(n); for (let i = 1; i < n; i++) if (cuts.some((c) => tOf(i - 1) < c && tOf(i) >= c)) cutPair[i] = 1;
  const minF = Math.round(T.minDur * FPS);

  for (const C of chars) {
    const id = C.id; const K = calibrate(C); const st = (stats[id] = {});
    const F = (i) => frames[i].chars[id];
    const J = (i, b) => { const a = F(i).joints, k = BI[b] * 3; return [a[k], a[k + 1], a[k + 2]]; };
    const W = (i, b) => { const a = F(i).world, k = BI[b] * 4; return [a[k], a[k + 1], a[k + 2], a[k + 3]]; };
    const Lq = (i, b) => { const a = F(i).local, k = BI[b] * 4; return [a[k], a[k + 1], a[k + 2], a[k + 3]]; };
    const Cq = (i, b) => { const h = F(i).heading; return qmul([0, -Math.sin(h / 2), 0, Math.cos(h / 2)], W(i, b)); };
    const fwd = (i) => { const h = F(i).heading; return [Math.sin(h), 0, Math.cos(h)]; };
    const left = (i) => { const h = F(i).heading; return [Math.cos(h), 0, -Math.sin(h)]; };
    const jump = (i) => cutPair[i] && hyp2(F(i).root, F(i - 1).root) > 0.3;
    const holds = (i, side) => F(i).contacts.some((c) => c.hand === side && c.w > 0.5);

    // ------------------------------------------------ root speed, walking / standing
    const speed = new Float32Array(n); for (let i = 0; i < n; i++) { const a = F(Math.max(0, i - 1)).root, b = F(Math.min(n - 1, i + 1)).root; speed[i] = jump(i) || (i + 1 < n && jump(i + 1)) ? 0 : hyp2(a, b) / ((Math.min(n - 1, i + 1) - Math.max(0, i - 1)) / FPS || 1); }
    const sm = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j < n) { s += speed[j]; c++; } } sm[i] = s / c; }
    const walking = (i) => sm[i] > T.walkSpeed; const standing = (i) => sm[i] < 0.03;
    const nStand = Array.from({ length: n }, (_, i) => standing(i)).filter(Boolean).length; st.standingShare = nStand / n;

    // ------------------------------------------------ 1-3 feet: contact, slide, float, penetration
    const feet = {};
    for (const side of ['Left', 'Right']) {
      const hh = new Float32Array(n), th = new Float32Array(n);
      for (let i = 0; i < n; i++) { const g = F(i).ground[side]; hh[i] = J(i, `${side}Foot`)[1] - C.ankleY - g[0]; th[i] = J(i, `${side}ToeBase`)[1] - C.toeY - g[1]; }
      const on = (i) => Math.min(hh[i], th[i]) < T.contactH;
      const heelOn = (i) => hh[i] < T.contactH;
      feet[side] = { hh, th, on, heelOn: (i) => hh[i] < T.contactH };
      // stances: the heel (ankle point) on the ground; travel of that point while it stays down (the audit's planted foot)
      const stances = runs(n, heelOn, 2); let count = 0; const all = []; st[`slidesFast${side}`] = 0;
      for (const [a, b] of stances) {
        let travel = 0, peak = 0;
        for (let i = a + 1; i <= b; i++) { if (jump(i)) continue; const d = hyp2(J(i, `${side}Foot`), J(i - 1, `${side}Foot`)); travel += d; peak = Math.max(peak, d * FPS); }
        all.push(travel); if (travel >= T.slide.medium && peak >= 0.05) st[`slidesFast${side}`] = (st[`slidesFast${side}`] || 0) + 1;
        const sev = peak >= T.slide.peakCritical && travel >= T.slide.medium ? 'critical' : sevOf(travel, T.slide.medium, T.slide.high, T.slide.critical);
        if (sev) { count++; ev({ f0: a, f1: b, char: id, issue: 'foot-slide', stance: true, severity: sev, value: travel, measured: `${side.toLowerCase()} foot slides ${fmt(travel * 100, 1)} cm in one stance (${fmt((b - a + 1) / FPS, 2)} s), peak ${fmt(peak, 2)} m/s`, threshold: `<= ${T.slide.medium * 1000} mm travel per stance (high >= ${T.slide.high * 100} cm, critical >= ${T.slide.critical * 100} cm or >= ${T.slide.peakCritical} m/s)` }); }
      }
      st[`slides${side}`] = count; st[`stances${side}`] = stances.length; st[`stanceTravelP50${side}`] = median(all);
      // toe drag: the toe on (or in) the ground while the heel is up and the foot moves forward (push-off or swing start)
      for (const [a, b] of runs(n, (i) => th[i] < T.contactH && !heelOn(i), 1)) {
        let travel = 0; for (let i = a + 1; i <= b; i++) if (!jump(i)) travel += hyp2(J(i, `${side}ToeBase`), J(i - 1, `${side}ToeBase`));
        if (travel > T.slide.toe) ev({ f0: a, f1: b, char: id, issue: 'foot-slide', key: 'toe', severity: travel >= T.slide.critical ? 'high' : 'medium', value: travel, measured: `${side.toLowerCase()} toe drags ${fmt(travel * 100, 1)} cm along the ground while the heel is up`, threshold: `the toe pivots in place at push-off (<= ${T.slide.toe * 100} cm)` });
      }
      // penetration
      for (const [a, b] of runs(n, (i) => Math.min(hh[i], th[i]) < -T.penetration.medium)) {
        let worst = 0; for (let i = a; i <= b; i++) worst = Math.max(worst, -Math.min(hh[i], th[i]));
        const long = (b - a + 1) / FPS >= T.penetration.dur; // a dip of a few frames (toe at push-off) reads less than a sunk foot
        const sev = worst >= T.penetration.critical ? 'critical' : worst >= T.penetration.high && long ? 'high' : 'medium';
        ev({ f0: a, f1: b, char: id, issue: 'ground-penetration', severity: sev, value: worst, measured: `${side.toLowerCase()} foot ${fmt(worst * 100)} cm below the ground for ${fmt((b - a + 1) / FPS, 2)} s`, threshold: `<= ${T.penetration.medium * 100} cm (high >= ${T.penetration.high * 100} cm for >= ${T.penetration.dur} s, critical >= ${T.penetration.critical * 100} cm)` });
      }
    }
    // floating: a stationary foot (not swinging) held 1-6 cm above the ground; both feet off while standing
    const fspeed = (side, i) => (i ? hyp2(J(i, `${side}Foot`), J(i - 1, `${side}Foot`)) * FPS : 0);
    for (const side of ['Left', 'Right']) {
      const { hh, th } = feet[side];
      const hover = (i) => { const h = Math.min(hh[i], th[i]); if (h < T.float.min || h > T.float.max) return false; for (let k = -4; k <= 4; k++) { const j = i + k; if (j > 0 && j < n && fspeed(side, j) > 0.03) return false; } return true; };
      for (const [a, b] of runs(n, hover, Math.round(T.float.dur * FPS))) {
        let worst = 0; for (let i = a; i <= b; i++) worst = Math.max(worst, Math.min(feet[side].hh[i], feet[side].th[i]));
        const other = side === 'Left' ? 'Right' : 'Left'; const both = feet[other].on((a + b) >> 1) ? false : true;
        ev({ f0: a, f1: b, char: id, issue: 'floating-feet', severity: both ? 'high' : 'medium', value: worst, measured: `${side.toLowerCase()} foot still and ${fmt(worst * 100)} cm above the ground for ${fmt((b - a + 1) / FPS)} s${both ? ' (both feet off)' : ''}`, threshold: `a resting foot is on the ground (< ${T.float.min * 100} cm) or clearly lifted (> ${T.float.max * 100} cm)` });
      }
    }

    // ------------------------------------------------ 4, 22 weight distribution and balance (standing frames)
    const segs = [['Head', 'HeadTop', 0.081], ['Hips', 'Spine2', 0.497], ['LeftArm', 'LeftForeArm', 0.028], ['RightArm', 'RightForeArm', 0.028], ['LeftForeArm', 'LeftHand', 0.016], ['RightForeArm', 'RightHand', 0.016], ['LeftHand', 'LeftHandIndex1', 0.006], ['RightHand', 'RightHandIndex1', 0.006], ['LeftUpLeg', 'LeftLeg', 0.1], ['RightUpLeg', 'RightLeg', 0.1], ['LeftLeg', 'LeftFoot', 0.0465], ['RightLeg', 'RightFoot', 0.0465], ['LeftFoot', 'LeftToeBase', 0.0145], ['RightFoot', 'RightToeBase', 0.0145]];
    const comOf = (i) => { let m = 0; let p = [0, 0, 0]; for (const [a, b, w] of segs) { const pa = J(i, a); const pb = b === 'HeadTop' ? F(i).headPoint : J(i, b); p = add(p, mul(add(pa, pb), w / 2)); m += w; } for (const L of F(i).loads || []) { p = add(p, mul(L.p, L.m)); m += L.m; } return mul(p, 1 / m); };
    const support = (i) => { const pts = []; for (const side of ['Left', 'Right']) { const { hh, th } = feet[side]; if (Math.min(hh[i], th[i]) > T.supportH) continue; const a = J(i, `${side}Foot`), b = J(i, `${side}ToeBase`); const d = nrm([b[0] - a[0], 0, b[2] - a[2]]); const l = [d[2], 0, -d[0]]; const heel = add(a, mul(d, -C.footLen * 0.2)), toe = add(a, mul(d, C.footLen * 0.8)); for (const p of [heel, toe]) for (const s of [-1, 1]) pts.push(add(p, mul(l, s * C.footW / 2))); } return pts; };
    const outside = (p, pts) => { if (pts.length < 3) return pts.length ? Math.min(...pts.map((q) => hyp2(p, q))) : Infinity; const h = hull(pts.map((q) => [q[0], q[2]])); return polyDist([p[0], p[2]], h); };
    const bal = new Float32Array(n).fill(-1);
    for (let i = 0; i < n; i++) if (standing(i) && !F(i).seat && !F(i).sitting) { const pts = support(i); /* (ep 59) seated: the seat carries the weight, not the feet */ if (!pts.length) continue; bal[i] = outside(comOf(i), pts); }
    for (const [a, b] of runs(n, (i) => bal[i] > T.comOutside.medium, Math.round(T.comOutside.dur * FPS))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, bal[i]); ev({ f0: a, f1: b, char: id, issue: 'weight-distribution', severity: w >= T.comOutside.high ? 'high' : 'medium', value: w, measured: `centre of mass ${fmt(w * 100)} cm outside the feet while standing`, threshold: `inside the support polygon (+${T.comOutside.medium * 100} cm)` }); }
    { const lean = new Float32Array(n), ratio = new Float32Array(n).fill(1);
      for (let i = 0; i < n; i++) { if (!standing(i)) continue; const f = fwd(i); const hp = J(i, 'Hips'), ch = J(i, 'Spine2'); const tr = sub(ch, hp); lean[i] = Math.atan2(dot(tr, f), tr[1]) * D; const mid = mul(add(J(i, 'LeftFoot'), J(i, 'RightFoot')), 0.5); const cf = dot(sub(ch, mid), f), hb = dot(sub(mid, hp), f); ratio[i] = cf > 0.01 ? hb / cf : 1; }
      for (const [a, b] of runs(n, (i) => standing(i) && lean[i] > T.bendLean && ratio[i] < T.hipBackRatio, minF)) { let l = 0, r = 9; for (let i = a; i <= b; i++) { l = Math.max(l, lean[i]); r = Math.min(r, ratio[i]); } ev({ f0: a, f1: b, char: id, issue: 'balance', severity: 'medium', value: l, measured: `trunk leans ${fmt(l)} deg forward while the hips stay over the feet (hips-back/chest-forward ${fmt(r, 2)})`, threshold: `hips move back >= ${T.hipBackRatio} of the chest's forward shift when leaning > ${T.bendLean} deg` }); }
      st.maxLean = Math.max(...lean);
    }

    // ------------------------------------------------ 5-7 joint angles and limits
    const restDir = {}; // rest-pose segment directions in the parent frame (for limits measured from the bind pose)
    const angles = (i) => {
      const o = {}; const f = fwd(i), l = left(i);
      for (const [side, m] of [['Left', 1], ['Right', -1]]) {
        const S = J(i, `${side}Arm`), E = J(i, `${side}ForeArm`), Wr = J(i, `${side}Hand`), Fi = J(i, `${side}HandIndex1`);
        o[`elbow${side}`] = 180 - ang(sub(S, E), sub(Wr, E));
        o[`wrist${side}`] = ang(sub(Wr, E), sub(Fi, Wr));
        const H = J(i, `${side}UpLeg`), Kn = J(i, `${side}Leg`), A = J(i, `${side}Foot`), To = J(i, `${side}ToeBase`);
        o[`knee${side}`] = 180 - ang(sub(H, Kn), sub(A, Kn));
        // knee offset from the hip-ankle line: forward = normal flexion, backward = hyperextension; medial = valgus
        const ha = sub(A, H); const u = nrm(ha); const proj = add(H, mul(u, dot(sub(Kn, H), u))); const off = sub(Kn, proj);
        o[`kneeBack${side}`] = dot(off, f) < 0 && o[`knee${side}`] > T.hyperext ? o[`knee${side}`] : 0;
        const tl = sub(Kn, H), sl = sub(A, Kn); const fx = (v) => [dot(v, l) * m, v[1]]; const a2 = fx(tl), b2 = fx(sl);
        const fr = (Math.atan2(b2[0], -b2[1]) - Math.atan2(a2[0], -a2[1])) * D; // + = shank swings outward of the thigh = knee inward (valgus)
        o[`valgus${side}`] = o[`knee${side}`] > T.valgus.minFlex ? fr : 0;
        o[`ankle${side}`] = ang(sub(Kn, A), sub(To, A));
        // hip: thigh direction in the pelvis frame
        const pq = qinv(W(i, 'Hips')); const th = qrot(pq, nrm(sub(Kn, H)));
        o[`hipFlex${side}`] = Math.atan2(th[2], -th[1]) * D; o[`hipAbd${side}`] = Math.atan2(th[0] * m, -th[1]) * D; if (F(i).seat || F(i).sitting) o[`hipAbd${side}`] = Math.asin(Math.max(-1, Math.min(1, th[0] * m))) * D; /* (ep 59) seated: the thigh is horizontal, atan2 against the vertical is degenerate; abduction = angle out of the sagittal plane */
        // shoulder: upper arm in the chest frame
        const cq = qinv(W(i, 'Spine2')); const ua = qrot(cq, nrm(sub(E, S)));
        o[`shElev${side}`] = ang(ua, [0, -1, 0]); o[`shBack${side}`] = Math.asin(Math.max(0, Math.min(1, -ua[2]))) * D; // angle of the upper arm behind the chest's frontal plane
        // clavicle: Shoulder->Arm in the chest frame, elevation angle
        const cl = qrot(cq, sub(S, J(i, `${side}Shoulder`))); o[`clav${side}`] = Math.atan2(cl[1], Math.hypot(cl[0], cl[2])) * D;
      }
      const rel = (a, b) => { const q = qmul(qinv(W(i, a)), W(i, b)); const fw = qrot(q, [0, 0, 1]), up = qrot(q, [0, 1, 0]); return { flex: Math.atan2(up[2], up[1]) * D, lat: Math.atan2(up[0], up[1]) * D, rot: Math.atan2(fw[0], fw[2]) * D }; };
      o.spine = rel('Hips', 'Spine2'); o.neck = rel('Spine2', 'Head');
      return o;
    };
    const A = new Array(n); for (let i = 0; i < n; i++) A[i] = angles(i);
    // rest values (the bind pose may not be at zero for every measure)
    const rest0 = {}; { const R = C.rest; if (R) for (const k of ['ankleLeft', 'ankleRight', 'wristLeft', 'wristRight', 'hipFlexLeft', 'hipFlexRight', 'hipAbdLeft', 'hipAbdRight', 'clavLeft', 'clavRight']) rest0[k] = R[k]; }
    for (const k of ['ankleLeft', 'ankleRight', 'wristLeft', 'wristRight', 'hipFlexLeft', 'hipFlexRight', 'hipAbdLeft', 'hipAbdRight', 'clavLeft', 'clavRight']) if (rest0[k] == null) rest0[k] = median(A.filter((_, i) => standing(i)).map((a) => a[k]).filter(Number.isFinite)) || 0;
    st.rest = rest0;
    const limits = [];
    for (const side of ['Left', 'Right']) {
      limits.push([`elbow${side}`, (a) => a[`elbow${side}`] - ROM.elbowFlex, `${side.toLowerCase()} elbow flexion`, ROM.elbowFlex]);
      limits.push([`knee${side}`, (a) => a[`knee${side}`] - ROM.kneeFlex, `${side.toLowerCase()} knee flexion`, ROM.kneeFlex]);
      limits.push([`wrist${side}`, (a) => Math.abs(a[`wrist${side}`] - rest0[`wrist${side}`]) - ROM.wrist, `${side.toLowerCase()} wrist bend from rest`, ROM.wrist]);
      limits.push([`dorsi${side}`, (a) => (rest0[`ankle${side}`] - a[`ankle${side}`]) - ROM.ankleDorsi, `${side.toLowerCase()} ankle dorsiflexion`, ROM.ankleDorsi]);
      limits.push([`plantar${side}`, (a) => (a[`ankle${side}`] - rest0[`ankle${side}`]) - ROM.anklePlantar, `${side.toLowerCase()} ankle plantarflexion`, ROM.anklePlantar]);
      limits.push([`hipFlex${side}`, (a) => a[`hipFlex${side}`] - rest0[`hipFlex${side}`] - ROM.hipFlex, `${side.toLowerCase()} hip flexion`, ROM.hipFlex]);
      limits.push([`hipExt${side}`, (a) => -(a[`hipFlex${side}`] - rest0[`hipFlex${side}`]) - ROM.hipExt, `${side.toLowerCase()} hip extension`, ROM.hipExt]);
      limits.push([`hipAbd${side}`, (a) => a[`hipAbd${side}`] - rest0[`hipAbd${side}`] - ROM.hipAbd, `${side.toLowerCase()} hip abduction`, ROM.hipAbd]);
      limits.push([`hipAdd${side}`, (a) => -(a[`hipAbd${side}`] - rest0[`hipAbd${side}`]) - ROM.hipAdd, `${side.toLowerCase()} hip adduction`, ROM.hipAdd]);
      limits.push([`shExt${side}`, (a) => a[`shBack${side}`] - ROM.shoulderExt, `${side.toLowerCase()} shoulder extension (arm behind the body)`, ROM.shoulderExt]);
    }
    limits.push(['spineFlex', (a) => a.spine.flex - ROM.spineFlex, 'trunk flexion (pelvis to chest)', ROM.spineFlex], ['spineExt', (a) => -a.spine.flex - ROM.spineExt, 'trunk extension', ROM.spineExt], ['spineLat', (a) => Math.abs(a.spine.lat) - ROM.spineLat, 'trunk side bend', ROM.spineLat], ['spineRot', (a) => Math.abs(a.spine.rot) - ROM.spineRot, 'trunk rotation', ROM.spineRot]);
    limits.push(['neckFlex', (a) => a.neck.flex - ROM.neckFlex, 'neck flexion (chest to head)', ROM.neckFlex], ['neckExt', (a) => -a.neck.flex - ROM.neckExt, 'neck extension', ROM.neckExt], ['neckLat', (a) => Math.abs(a.neck.lat) - ROM.neckLat, 'neck side bend', ROM.neckLat], ['neckRot', (a) => Math.abs(a.neck.rot) - ROM.neckRot, 'neck rotation', ROM.neckRot]);
    st.romPeak = {}; for (const [key, over, , lim] of limits) { let m = -1e9; for (let i = 0; i < n; i++) m = Math.max(m, over(A[i])); st.romPeak[key] = +(lim + m).toFixed(1); }
    for (const [key, over, what, lim] of limits) {
      for (const [a, b] of runs(n, (i) => over(A[i]) > ROM_SEV[0], 2)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, over(A[i])); ev({ f0: a, f1: b, char: id, issue: 'joint-limit', key, severity: w >= ROM_SEV[2] ? 'critical' : w >= ROM_SEV[1] ? 'high' : 'medium', value: w, measured: `${what} ${fmt(lim + w)} deg (${fmt(w)} past the limit)`, threshold: `<= ${lim} deg (AAOS normal range)` }); }
    }
    // knees: hyperextension and valgus
    for (const side of ['Left', 'Right']) {
      for (const [a, b] of runs(n, (i) => A[i][`kneeBack${side}`] > 0, 2)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, A[i][`kneeBack${side}`]); ev({ f0: a, f1: b, char: id, issue: 'knee', severity: 'critical', value: w, measured: `${side.toLowerCase()} knee bends backward ${fmt(w)} deg (hyperextension)`, threshold: `knee bends forward only (hyperextension <= ${T.hyperext} deg)` }); }
      for (const [a, b] of runs(n, (i) => A[i][`valgus${side}`] > T.valgus.medium, minF)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, A[i][`valgus${side}`]); ev({ f0: a, f1: b, char: id, issue: 'knee', severity: w >= T.valgus.high ? 'high' : 'medium', value: w, measured: `${side.toLowerCase()} knee collapses inward (valgus) ${fmt(w)} deg`, threshold: `frontal-plane knee angle <= ${T.valgus.medium} deg` }); }
    }
    // elbow lock (straight at the IK clamp) and static elbows
    let lockedStand = 0; let lockedBoth = 0;
    const locked = (i, side) => A[i][`elbow${side}`] < T.elbowLock;
    for (let i = 0; i < n; i++) if (standing(i)) { if (locked(i, 'Left') || locked(i, 'Right')) lockedStand++; if (locked(i, 'Left') && locked(i, 'Right')) lockedBoth++; }
    st.elbowLockStanding = nStand ? lockedStand / nStand : 0; st.elbowLockBothStanding = nStand ? lockedBoth / nStand : 0;
    st.elbowP50 = { Left: median(A.map((a) => a.elbowLeft)), Right: median(A.map((a) => a.elbowRight)) };
    for (const side of ['Left', 'Right']) for (const [a, b] of runs(n, (i) => locked(i, side), minF)) { let w = 99; for (let i = a; i <= b; i++) w = Math.min(w, A[i][`elbow${side}`]); ev({ f0: a, f1: b, char: id, issue: 'elbow-lock', side, severity: 'medium', value: (b - a + 1) / FPS, measured: `${side.toLowerCase()} elbow straight (${fmt(w, 2)} deg flexion) for ${fmt((b - a + 1) / FPS)} s`, threshold: `elbow flexion > ${T.elbowLock} deg (relaxed 10-25 deg; 0% of frames at the reach clamp)` }); }
    const walks = runs(n, walking, Math.round(T.walkMinDur * FPS));
    for (const side of ['Left', 'Right']) {
      for (const [a, b] of walks) { const xs = []; for (let i = a; i <= b; i++) if (!holds(i, side)) xs.push(A[i][`elbow${side}`]); if (xs.length < (b - a + 1) * 0.8) continue; const r = pp(xs); if (r < T.staticElbowWalk) ev({ f0: a, f1: b, char: id, issue: 'static-elbow', severity: 'medium', value: r, measured: `${side.toLowerCase()} elbow moves ${fmt(r)} deg in ${fmt((b - a + 1) / FPS)} s of walking`, threshold: `>= ${T.staticElbowWalk} deg elbow range while walking (gait: ~10-20 deg)` }); }
      for (const [a, b] of runs(n, standing, T.staticStandDur * FPS)) { const xs = []; for (let i = a; i <= b; i++) xs.push(A[i][`elbow${side}`]); const r = pp(xs); if (r < T.staticElbowStand) ev({ f0: a, f1: b, char: id, issue: 'static-elbow', severity: 'low', value: r, measured: `${side.toLowerCase()} elbow holds ${fmt(median(xs))} deg (+-${fmt(r / 2)}) for ${fmt((b - a + 1) / FPS)} s standing`, threshold: `>= ${T.staticElbowStand} deg range in a ${T.staticStandDur} s stand` }); }
    }

    // ------------------------------------------------ 8 rigid shoulders: clavicle share of an arm raise
    for (const side of ['Left', 'Right']) {
      const need = (i) => T.clavicle.k * (A[i][`shElev${side}`] - 30); const got = (i) => A[i][`clav${side}`] - rest0[`clav${side}`];
      for (const [a, b] of runs(n, (i) => A[i][`shElev${side}`] > T.clavicle.armAbove && got(i) < need(i), Math.round(T.clavicle.dur * FPS))) { let el = 0, cl = 0; for (let i = a; i <= b; i++) if (A[i][`shElev${side}`] > el) { el = A[i][`shElev${side}`]; cl = got(i); } ev({ f0: a, f1: b, char: id, issue: 'rigid-shoulder', severity: 'medium', value: el, measured: `${side.toLowerCase()} arm raised ${fmt(el)} deg with the clavicle up ${fmt(cl)} deg`, threshold: `clavicle elevation >= ${T.clavicle.k} x (arm elevation - 30 deg) above ${T.clavicle.armAbove} deg (scapulohumeral rhythm)` }); }
    }

    // ------------------------------------------------ 9-10 walking: arm swing, cadence, stride, pelvis
    const strikes = { Left: [], Right: [] }; for (const side of ['Left', 'Right']) for (let i = 1; i < n; i++) if (feet[side].heelOn(i) && !feet[side].heelOn(i - 1)) strikes[side].push(i);
    const walkRows = [];
    for (const [a, b] of walks) {
      const v = (() => { let s = 0; for (let i = a; i <= b; i++) s += speed[i]; return s / (b - a + 1); })();
      const all = [...strikes.Left.filter((i) => i >= a && i <= b).map((i) => [i, 'Left']), ...strikes.Right.filter((i) => i >= a && i <= b).map((i) => [i, 'Right'])].sort((x, y) => x[0] - y[0]);
      const dur = (b - a + 1) / FPS; const t1 = tOf(a), t2 = tOf(b);
      if (all.length < 3) { walkRows.push({ a, b, v, steps: all.length }); continue; }
      const cadence = (all.length - 1) / ((all.at(-1)[0] - all[0][0]) / FPS);
      const stepLen = v / cadence; const pred = K.cadence(v), fr = K.froude(v);
      const row = { a, b, t: [t1, t2], v, cadence, stepLen, stepLeg: stepLen / C.leg, pred, predStep: K.step(v), froude: fr }; walkRows.push(row);
      const ratio = cadence / pred;
      if (ratio > T.cadence.medium || ratio < T.cadence.low) ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: ratio > T.cadence.high ? 'high' : 'medium', value: ratio, measured: `cadence ${fmt(cadence, 2)} steps/s with ${fmt(stepLen * 100)} cm steps (${fmt(stepLen / C.leg, 2)} leg) at ${fmt(v, 2)} m/s; predicted ${fmt(pred, 2)} steps/s, ${fmt(K.step(v) * 100)} cm (x${fmt(ratio, 2)})`, threshold: `cadence ${T.cadence.low}-${T.cadence.medium}x the leg-length prediction (Alexander: stride/leg = 2.3 Fr^0.3); high > ${T.cadence.high}x` });
      if (fr >= T.froudeNormal[0] && fr <= T.froudeNormal[1] && (row.stepLeg < T.strideNormal[0] || row.stepLeg > T.strideNormal[1])) ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: 'medium', value: row.stepLeg, measured: `step/leg ${fmt(row.stepLeg, 2)} at a normal-walk Froude number ${fmt(fr, 2)}`, threshold: `step/leg ${T.strideNormal.join('-')} for a normal walk` });
      // pelvis rotation and sway
      const yaw = [], lat = []; for (let i = a; i <= b; i++) { const f = fwd(i), l = left(i); const pf = qrot(W(i, 'Hips'), [0, 0, 1]); yaw.push(Math.atan2(dot(pf, l), dot(pf, f)) * D); lat.push(dot(J(i, 'Hips'), l)); }
      // lateral: remove the path's own drift (straight-line fit over the window)
      const latD = detrend(lat); row.pelvisYaw = pp(detrend(yaw)); row.sway = pp(latD);
      if (dur > 2 && row.pelvisYaw < T.pelvisYaw) ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: 'medium', value: row.pelvisYaw, measured: `pelvis rotates ${fmt(row.pelvisYaw)} deg p-p while walking`, threshold: `>= ${T.pelvisYaw} deg (normal gait ~8-10 deg)` });
      if (dur > 2 && row.sway / K.stepWidth < T.swayRatio) ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: 'low', value: row.sway, measured: `pelvis sways ${fmt(row.sway * 100)} cm p-p (${fmt(row.sway / K.stepWidth, 2)} of the step width)`, threshold: `>= ${T.swayRatio} of the step width (weight transfer onto the stance foot)` });
      // trunk counter-rotation
      const cy = []; for (let i = a; i <= b; i++) { const q = qmul(qinv(W(i, 'Hips')), W(i, 'Spine2')); const fw = qrot(q, [0, 0, 1]); cy.push(Math.atan2(fw[0], fw[2]) * D); }
      row.counter = corr(detrend(yaw), detrend(cy));
      if (dur > 2 && row.counter > T.trunkCounter) ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: 'low', value: row.counter, measured: `chest turns with the pelvis (corr ${fmt(row.counter, 2)}), no counter-rotation`, threshold: `corr(pelvis yaw, chest-vs-pelvis yaw) < ${T.trunkCounter}` });
      // arm swing vs the opposite leg
      for (const [side, opp] of [['Left', 'Right'], ['Right', 'Left']]) {
        const hx = [], fx = []; let held = 0; for (let i = a; i <= b; i++) { if (holds(i, side)) held++; const f = fwd(i); const p = J(i, 'Hips'); hx.push(dot(sub(J(i, `${side}Hand`), p), f)); fx.push(dot(sub(J(i, `${opp}Foot`), p), f)); }
        if (held > (b - a + 1) * 0.2 || dur < 2) continue;
        const c = corr(detrend(hx), detrend(fx)); const amp = pp(detrend(hx)) / Math.max(1e-3, pp(detrend(fx)));
        row[`swing${side}`] = { corr: c, amp };
        if (c < T.armSwing.corr) ev({ f0: a, f1: b, char: id, issue: 'arm-swing', severity: 'medium', value: c, measured: `${side.toLowerCase()} arm swing vs ${opp.toLowerCase()} leg corr ${fmt(c, 2)}`, threshold: `in phase with the opposite leg (corr >= ${T.armSwing.corr})` });
        if (amp < T.armSwing.ampLow || amp > T.armSwing.ampHigh) ev({ f0: a, f1: b, char: id, issue: 'arm-swing', severity: amp < T.armSwing.ampLow ? 'medium' : 'low', value: amp, measured: `${side.toLowerCase()} hand swing ${fmt(amp, 2)} of the foot excursion`, threshold: `${T.armSwing.ampLow}-${T.armSwing.ampHigh} of the opposite foot's fore-aft excursion` });
      }
    }
    st.walks = walkRows.filter((r) => r.cadence).map((r) => ({ t: r.t.map((x) => +x.toFixed(2)), v: +r.v.toFixed(2), cadence: +r.cadence.toFixed(2), pred: +r.pred.toFixed(2), stepCm: +(r.stepLen * 100).toFixed(1), stepLeg: +r.stepLeg.toFixed(2), froude: +r.froude.toFixed(3), pelvisYaw: r.pelvisYaw != null ? +r.pelvisYaw.toFixed(1) : null, swayCm: r.sway != null ? +(r.sway * 100).toFixed(1) : null, counter: r.counter != null ? +r.counter.toFixed(2) : null, swing: { L: r.swingLeft, R: r.swingRight } }));
    { const ok = walkRows.filter((r) => r.cadence); if (ok.length >= 3) { const vs = ok.map((r) => r.v); if (Math.max(...vs) / Math.min(...vs) >= 1.4) { const x = ok.map((r) => Math.log(r.v)), y = ok.map((r) => Math.log(r.cadence)); const slope = linSlope(x, y); st.cadenceSlope = slope; if (slope < T.cadenceSlope) { const a = ok[0].a, b = ok.at(-1).b; ev({ f0: a, f1: b, char: id, issue: 'robotic-walk', severity: 'medium', value: slope, whole: true, measured: `constant cadence: ${ok.length} walks at ${fmt(Math.min(...vs), 2)}-${fmt(Math.max(...vs), 2)} m/s all at ${fmt(Math.min(...ok.map((r) => r.cadence)), 2)}-${fmt(Math.max(...ok.map((r) => r.cadence)), 2)} steps/s (d ln cadence / d ln speed = ${fmt(slope, 2)})`, threshold: `cadence grows with speed (slope >= ${T.cadenceSlope}; human ~0.4)` }); } } } }

    // ------------------------------------------------ 12-13 contacts: grip and hovering hands; 19 carrying
    for (const side of ['Left', 'Right']) {
      const miss = (i) => { const c = F(i).contacts.find((x) => x.hand === side && x.hold); return c ? c.miss : 0; };
      for (const [a, b] of runs(n, (i) => miss(i) > T.grip.medium, 2)) { let w = 0, obj = ''; for (let i = a; i <= b; i++) if (miss(i) > w) { w = miss(i); obj = F(i).contacts.find((x) => x.hand === side && x.hold)?.object; } ev({ f0: a, f1: b, char: id, issue: 'grip', severity: sevOf(w, T.grip.medium, T.grip.high, T.grip.critical), value: w, measured: `${side.toLowerCase()} palm ${fmt(w * 100)} cm off the ${obj} while holding it`, threshold: `<= ${T.grip.medium * 100} cm` }); }
      const near = new Float32Array(n).fill(9); const what = new Array(n);
      for (let i = 0; i < n; i++) { const p = F(i).palms[side]; for (const o of frames[i].objects) { const d = o.aabb ? boxDist(p, o.aabb[0], o.aabb[1]) : obbDist(p, o.m, o.box); const lim = o.name === 'manger' ? T.hover.rim : T.hover.max; if (d > T.hover.min && d < lim && d < near[i]) { near[i] = d; what[i] = o.name; } } }
      const free = (i) => !F(i).contacts.some((c) => c.hand === side && c.w > 0.2);
      const slow = (i) => i > 0 && len(sub(F(i).palms[side], F(i - 1).palms[side])) * FPS < T.hover.speed;
      for (const [a, b] of runs(n, (i) => near[i] < 9 && free(i) && slow(i), Math.round(T.hover.dur * FPS))) { let w = 9; for (let i = a; i <= b; i++) w = Math.min(w, near[i]); ev({ f0: a, f1: b, char: id, issue: 'floating-hand', severity: 'medium', value: (b - a + 1) / FPS, measured: `${side.toLowerCase()} hand hovers ${fmt(w * 100)} cm from the ${what[(a + b) >> 1]} for ${fmt((b - a + 1) / FPS)} s without a contact`, threshold: `a hand near an object (${T.hover.min * 100}-${T.hover.max * 100} cm) touches it or leaves within ${T.hover.dur} s` }); }
    }
    { const under = (i) => { const c = F(i).carry; if (!c?.box) return 2; let k = 0; for (const side of ['Left', 'Right']) { const p = toLocal(F(i).palms[side], c.m); const [mn, mx] = c.box; if (p[1] < (mn[1] + mx[1]) / 2 && p[0] > mn[0] - 0.03 && p[0] < mx[0] + 0.03 && p[2] > mn[2] - 0.03 && p[2] < mx[2] + 0.03) k++; } return k; };
      for (const [a, b] of runs(n, (i) => under(i) < 2, minF)) ev({ f0: a, f1: b, char: id, issue: 'carry-position', severity: 'high', value: 1, measured: `${under((a + b) >> 1)} of 2 hands under the carried ${F(a).carry.object}`, threshold: 'both hands under a carried baby' });
      for (const side of ['Left', 'Right']) for (const [a, b] of runs(n, (i) => F(i).carry && F(i).contacts.some((c) => c.hand === side && c.hold) && A[i][`elbow${side}`] < T.carryElbow, minF)) { let w = 180; for (let i = a; i <= b; i++) w = Math.min(w, A[i][`elbow${side}`]); ev({ f0: a, f1: b, char: id, issue: 'carry-position', severity: 'medium', value: w, measured: `${side.toLowerCase()} elbow ${fmt(w)} deg while cradling: a straight forearm under the baby`, threshold: `elbow >= ${T.carryElbow} deg while carrying (cradle 60-110 deg)` }); }
      for (const [a, b] of runs(n, (i) => !!F(i).seat && Math.abs(J(i, 'Hips')[1] - F(i).seat.hipY) > 0.03, minF)) ev({ f0: a, f1: b, char: id, issue: 'sit-position', severity: 'high', value: 1, measured: `hips ${fmt((J(a, 'Hips')[1] - F(a).seat.hipY) * 100)} cm from the seated height`, threshold: 'hips within 3 cm of the seat height while seated' });
    }

    // ------------------------------------------------ 14 pops and spikes, 15 root acceleration
    const POP_BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
    for (const b of POP_BONES) {
      // orientation of the segment in the character's own frame (world minus the heading): what the eye sees snap
      const w = new Float32Array(n); for (let i = 1; i < n; i++) w[i] = jump(i) ? 0 : qang(Cq(i, b), Cq(i - 1, b));
      for (let i = 1; i < n; i++) { if (w[i] > T.pop.high) ev({ f0: i - 1, f1: i, char: id, issue: 'pose-pop', bone: b, severity: w[i] >= T.pop.critical ? 'critical' : 'high', value: w[i], measured: `${b} turns ${fmt(w[i])} deg in one frame (${fmt(w[i] * FPS, 0)} deg/s)`, threshold: `<= ${T.pop.high} deg per frame at 30 Hz` }); }
      // velocity spikes: a single-frame jump well above the local median speed
      for (let i = 2; i < n - 1; i++) { if (w[i] < T.spike.minDelta || w[i] > T.pop.high) continue; const loc = []; for (let k = -15; k <= 15; k++) { const j = i + k; if (j > 0 && j < n && Math.abs(k) > 1) loc.push(w[j]); } const m = median(loc); if (w[i] * FPS > T.spike.ratio * m * FPS + T.spike.floor) ev({ f0: i - 1, f1: i, char: id, issue: 'pose-pop', bone: b, severity: 'medium', value: w[i], measured: `${b} speed spike ${fmt(w[i] * FPS, 0)} deg/s (local median ${fmt(m * FPS, 0)})`, threshold: `< ${T.spike.ratio}x the local median + ${T.spike.floor} deg/s` }); }
    }
    { const vx = new Float32Array(n), vz = new Float32Array(n); for (let i = 1; i < n; i++) { if (jump(i)) continue; vx[i] = (F(i).root[0] - F(i - 1).root[0]) * FPS; vz[i] = (F(i).root[2] - F(i - 1).root[2]) * FPS; }
      const acc = new Float32Array(n); for (let i = 3; i < n - 3; i++) { if (jump(i) || jump(i + 3) || jump(i - 2)) continue; const ax = (vx[i + 3] + vx[i + 2] - vx[i - 1] - vx[i - 2]) / 2 / (3 / FPS), az = (vz[i + 3] + vz[i + 2] - vz[i - 1] - vz[i - 2]) / 2 / (3 / FPS); acc[i] = Math.hypot(ax, az); }
      st.peakAccel = Math.max(...acc);
      for (const [a, b] of runs(n, (i) => acc[i] > T.accel.medium)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, acc[i]); ev({ f0: a, f1: b, char: id, issue: 'acceleration', severity: w >= T.accel.high ? 'high' : 'medium', value: w, measured: `body ${speed[a] > speed[b] ? 'stops' : 'starts'} at ${fmt(w, 2)} m/s^2`, threshold: `<= ${T.accel.medium} m/s^2 (human gait initiation ~1-1.5)` }); }
    }

    // ------------------------------------------------ 16 head rotation rate, eye-before-head lead
    const hr = new Float32Array(n); for (let i = 1; i < n; i++) hr[i] = jump(i) ? 0 : qang(W(i, 'Head'), W(i - 1, 'Head')) * FPS;
    st.headPeak = Math.max(...hr); st.headOver300 = hr.filter((x) => x > T.head.high).length;
    for (const [a, b] of runs(n, (i) => hr[i] > T.head.high)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, hr[i]); ev({ f0: a - 1, f1: b, char: id, issue: 'head-turn-rate', severity: w >= T.head.critical ? 'critical' : 'high', value: w, measured: `head turns at ${fmt(w, 0)} deg/s`, threshold: `<= ${T.head.high} deg/s outside cuts (critical >= ${T.head.critical})` }); }
    if (C.eyes) {
      const er = new Float32Array(n); for (let i = 1; i < n; i++) { const e0 = F(i - 1).eye, e1 = F(i).eye; er[i] = e0 && e1 && !jump(i) ? ang(e0, e1) * FPS : 0; }
      let shifts = 0, led = 0;
      for (const [a, b] of runs(n, (i) => hr[i] > T.head.shift, 2)) {
        let amp = 0; for (let i = a; i <= b; i++) amp += hr[i] / FPS; if (amp < T.head.shiftAmp) continue; shifts++;
        // when have the eyes (world gaze) and the head each done 10% of their own turn? (a threshold on speed would favour the eyes, which turn further)
        const w0 = Math.max(1, a - 9), w1 = Math.min(n - 1, b + 3); let eh = 0, ee = 0; for (let i = w0; i <= w1; i++) { eh += hr[i]; ee += er[i]; }
        const at10 = (arr, tot) => { let s = 0; for (let i = w0; i <= w1; i++) { s += arr[i]; if (s >= 0.1 * tot) return i + (0.1 * tot - (s - arr[i])) / Math.max(1e-9, arr[i]) - 1; } return w1; };
        const lead = ee > 0 ? (at10(hr, eh) - at10(er, ee)) / FPS : null; if (lead != null && lead >= 1 / FPS) { led++; continue; }
        ev({ f0: a, f1: b, char: id, issue: 'eye-lead', severity: 'medium', value: lead ?? 0, measured: `gaze shift of ${fmt(amp, 0)} deg: ${lead == null ? 'the eyes do not move' : lead >= 0 ? `eyes lead the head by only ${fmt(lead * 1000, 0)} ms` : `eyes start ${fmt(-lead * 1000, 0)} ms after the head`}`, threshold: 'the eyes start >= 1 frame (33 ms) before the head (human lead 20-100 ms)' });
      }
      st.gazeShifts = shifts; st.eyeLed = led;
    }

    // ------------------------------------------------ 17 repetitive and frozen idle
    for (const [a, b] of runs(n, standing, T.idle.minWin * FPS)) {
      const ch = [[], [], [], [], [], [], [], []];
      for (let i = a; i <= b; i++) { const f = fwd(i), l = left(i); const p = J(i, 'Hips'); const hl = sub(J(i, 'LeftHand'), p), hrr = sub(J(i, 'RightHand'), p); ch[0].push(dot(hl, f)); ch[1].push(dot(hl, l)); ch[2].push(hl[1]); ch[3].push(dot(hrr, f)); ch[4].push(dot(hrr, l)); ch[5].push(hrr[1]); const hd = sub(J(i, 'Head'), p); ch[6].push(dot(hd, l)); ch[7].push(dot(hd, f)); }
      const live = ch.map(detrend).filter((x) => std(x) > T.idle.minStd); if (!live.length) continue;
      let best = 0, lag = 0; const maxLag = Math.min(T.idle.lagMax * FPS, Math.floor((b - a + 1) / 2));
      for (let L = T.idle.lagMin * FPS; L <= maxLag; L++) { let s = 0; for (const x of live) s += corr(x.slice(0, x.length - L), x.slice(L)); s /= live.length; if (s > best) { best = s; lag = L; } }
      if (best > T.idle.corr) ev({ f0: a, f1: b, char: id, issue: 'repetitive-idle', severity: 'medium', value: best, measured: `standing motion repeats every ${fmt(lag / FPS)} s (autocorrelation ${fmt(best, 2)}) over ${fmt((b - a + 1) / FPS)} s`, threshold: `no periodic repeat < ${T.idle.lagMax} s (autocorrelation <= ${T.idle.corr})` });
    }
    { const still = (i) => { if (!i || !standing(i)) return false; for (const b of ['Hips', 'Head', 'LeftHand', 'RightHand']) if (len(sub(J(i, b), J(i - 1, b))) * FPS > T.idle.frozenSpeed) return false; return true; };
      for (const [a, b] of runs(n, still, T.idle.frozenDur * FPS)) ev({ f0: a, f1: b, char: id, issue: 'repetitive-idle', severity: 'low', value: (b - a + 1) / FPS, measured: `frozen: hips, head and hands under 1 cm/s for ${fmt((b - a + 1) / FPS)} s`, threshold: `a standing person keeps some motion (breathing, weight, hands) within ${T.idle.frozenDur} s` }); }

    // ------------------------------------------------ 18 gestures (hand speed relative to the chest while standing and free)
    const gest = [];
    for (const side of ['Left', 'Right']) {
      const v = (i) => { if (!i || jump(i)) return 0; const c0 = J(i - 1, 'Spine2'), c1 = J(i, 'Spine2'); return len(sub(sub(J(i, `${side}Hand`), c1), sub(J(i - 1, `${side}Hand`), c0))) * FPS; };
      const g = runs(n, (i) => !walking(i) && !holds(i, side) && v(i) > T.gesture.speed, 1); const merged = [];
      for (const r of g) { const last = merged.at(-1); if (last && (r[0] - last[1]) / FPS < T.gesture.gap) last[1] = r[1]; else merged.push([...r]); }
      for (const [a, b] of merged) if ((b - a + 1) / FPS >= T.gesture.minDur) gest.push({ a, b, side });
    }
    gest.sort((x, y) => x.a - y.a); st.gestures = gest.length; st.gestureTimes = gest.map((g) => `${g.side[0]}${tOf(g.a).toFixed(1)}-${tOf(g.b).toFixed(1)}`); st.gesturesPerMin = gest.length / (n / FPS / 60);
    for (let i = 0; i < gest.length; i++) { const w0 = gest[i].a; const inWin = gest.filter((g) => g.a >= w0 && g.a < w0 + T.gesture.win * FPS); const rate = inWin.length / (T.gesture.win / 60); if (rate > T.gesture.perMin) { ev({ f0: w0, f1: inWin.at(-1).b, char: id, issue: 'gesture', severity: 'low', value: rate, measured: `${inWin.length} hand gestures in ${T.gesture.win} s (${fmt(rate, 0)}/min)`, threshold: `<= ${T.gesture.perMin} per minute` }); i += inWin.length - 1; } }
    C._gest = gest;
  }

  // ------------------------------------------------ pairs: mirrored gestures, eye contact, lens looks
  for (let x = 0; x < chars.length; x++) for (let y = x + 1; y < chars.length; y++) {
    const A = chars[x], B = chars[y];
    for (const g of A._gest) for (const h of B._gest) {
      if (Math.abs(g.a - h.a) / FPS > T.gesture.syncDt) continue;
      const a = Math.max(g.a, h.a), b = Math.min(g.b, h.b); if (b - a < 4) continue;
      const sA = [], sB = []; for (let i = a; i <= b; i++) { sA.push(frames[i].chars[A.id].palms[g.side][1]); sB.push(frames[i].chars[B.id].palms[h.side][1]); }
      const c = corr(sA, sB); if (c < T.gesture.syncCorr) continue;
      ev({ f0: Math.min(g.a, h.a), f1: Math.max(g.b, h.b), char: `${A.id}+${B.id}`, issue: 'gesture-sync', severity: 'medium', value: c, measured: `${A.id} (${g.side.toLowerCase()}) and ${B.id} (${h.side.toLowerCase()}) start the same gesture ${fmt(Math.abs(g.a - h.a) / FPS * 1000, 0)} ms apart (height corr ${fmt(c, 2)})`, threshold: `two people do not gesture in unison (onsets > ${T.gesture.syncDt * 1000} ms apart or corr < ${T.gesture.syncCorr})` });
    }
  }
  for (const C of chars) {
    const id = C.id; const F = (i) => frames[i].chars[id];
    const look = (i) => F(i).eye || F(i).headFwd;
    const off = (i) => { const g = F(i).gazeTarget; if (!g?.person) return -1; return ang(look(i), sub(g.p, F(i).headPoint)); };
    for (const [a, b] of runs(n, (i) => off(i) > T.eyeContact.angle, Math.round(T.eyeContact.dur * FPS))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, off(i)); ev({ f0: a, f1: b, char: id, issue: 'eye-contact', severity: 'medium', value: w, measured: `looks ${fmt(w)} deg away from ${F(a).gazeTarget.name}'s face while the direction asks for a look at them`, threshold: `<= ${T.eyeContact.angle} deg from the partner's face` }); }
    const lens = (i) => ang(look(i), sub(frames[i].cam, F(i).headPoint));
    for (const [a, b] of runs(n, (i) => lens(i) < T.lens.angle && F(i).gazeIntent !== 'cam', Math.round(T.lens.dur * FPS))) ev({ f0: a, f1: b, char: id, issue: 'eye-contact', severity: 'medium', value: (b - a + 1) / FPS, measured: `looks into the lens for ${fmt((b - a + 1) / FPS)} s (not asked for)`, threshold: `no look within ${T.lens.angle} deg of the lens unless the direction asks for it` });
  }
  for (const C of chars) delete C._gest;
  return { events, stats };
}

// ---------------------------------------------------------------- small geometry and signal helpers
function detrend(x) { const n = x.length; if (n < 2) return x.slice(); const t = Array.from({ length: n }, (_, i) => i); const s = linSlope(t, x); const mx = x.reduce((a, b) => a + b, 0) / n, mt = (n - 1) / 2; return x.map((v, i) => v - (mx + s * (i - mt))); }
function linSlope(x, y) { const n = x.length; const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let s = 0, d = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); d += (x[i] - mx) ** 2; } return d ? s / d : 0; }
function std(x) { const n = x.length; const m = x.reduce((a, b) => a + b, 0) / n; return Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / n); }
function hull(p) { const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const q of s) { while (lo.length >= 2 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q); } for (const q of s.reverse()) { while (up.length >= 2 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
/** signed distance of a 2D point to a convex polygon: > 0 outside */
function polyDist(p, h) { let inside = true, best = Infinity; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; const cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (cr < 0) inside = false; const ab = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1))); best = Math.min(best, Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t)); } return inside ? -best : best; }
function toLocal(p, m) { // inverse of a rigid 4x4 (column-major, three.js elements)
  const x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14]; const sx = Math.hypot(m[0], m[1], m[2]) || 1, sy = Math.hypot(m[4], m[5], m[6]) || 1, sz = Math.hypot(m[8], m[9], m[10]) || 1;
  return [(x * m[0] + y * m[1] + z * m[2]) / sx / sx, (x * m[4] + y * m[5] + z * m[6]) / sy / sy, (x * m[8] + y * m[9] + z * m[10]) / sz / sz];
}
function boxDist(p, mn, mx) { const dx = Math.max(mn[0] - p[0], 0, p[0] - mx[0]), dy = Math.max(mn[1] - p[1], 0, p[1] - mx[1]), dz = Math.max(mn[2] - p[2], 0, p[2] - mx[2]); return Math.hypot(dx, dy, dz); }
function obbDist(p, m, box) { return boxDist(toLocal(p, m), box[0], box[1]); }
