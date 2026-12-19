// Ep 61 v2 FACE-GAZE measurement (node, the real stage via check.mjs load61; no browser, no server, no render).
// Per person per frame: where the eyes and the head point against the intended gaze target, head-on-chest turn and speed, head
// shake (velocity reversals) and high-frequency head jitter, blinks, expression changes, frozen faces; Mary's mouth against the vocal
// envelope (env60, band 200-3500 Hz of the mix) and against the word onsets (timing.json, Whisper word times measured from the song).
//   node projects/ep61-away-in-a-manger-v2/v2/face-gaze/measure.mjs [--fps 12] [--from 0] [--to 289] [--json out.json] [--tag before]
// Eye angle convention (drawn face, measured from the GLBs): eyeLook* moves the iris 3.05 mm (Mary) per weight 1 inside a white whose
// free travel is 6.75 mm each side; read as an equivalent eye-in-head angle of 13.5 deg yaw / 10 deg pitch per weight (cap 1.6 =
// 21.6 / 16 deg). The intended target: the stage's gaze schedule when it has one (S.gaze.intent), else the LOOK table (v1).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61, ROOT } = await import(pathToFileURL(path.join(HERE, '../../check.mjs')).href);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = +arg('--fps', 12), T0 = +arg('--from', 0), T1 = +arg('--to', 288.9), TAG = arg('--tag', 'run');
const EYE_YAW = 13.5, EYE_PITCH = 10.0; const R2D = 180 / Math.PI;
const { S, THREE, M } = await load61({});
const SHOTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'projects/ep61-away-in-a-manger-v2/shots.json'), 'utf8'));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
const shotAt = (t) => { for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].start_override && t < SHOTS[i].end_override) return i; return SHOTS.length - 1; };
// eye centres in the Head bone's frame (rest)
const eyeLocal = {}; const iris = {};
for (const n of M.NAMES) { const A = S.actors[n]; const c = V(); let k = 0; A.obj.traverse((o) => { if (o.isSkinnedMesh && /Eye_white/.test(o.name)) { o.geometry.computeBoundingBox(); const hi = o.skeleton.bones.indexOf(A.b.Head); c.add(o.geometry.boundingBox.getCenter(V()).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[hi])); k++; } if (o.isMesh && o.name === 'm_LeftEye_iris') iris[n] = o; });
  eyeLocal[n] = c.multiplyScalar(1 / k); } // eye centre in the Head bone's frame (bind pose)
if (process.env.V1) { S.gaze = null; S.sing = null; } // the v1 look and mouth on the same body state (before)
// v1 intended target from the LOOK table (the last key's target; null = none)
const lookTarget = (n, t) => { let tg = null; for (const [at, target] of M.LOOK[n] || []) { if (t < at) break; tg = target; } return tg; };
const rows = []; const t00 = Date.now();
for (let f = Math.round(T0 * FPS); f / FPS <= T1; f++) {
  const t = f / FPS; const si = shotAt(t); const sh = SHOTS[si]; const D = sh.end_override - sh.start_override; S.camera(cam, sh, t - sh.start_override, D);
  S.pose(t, cam);
  const r = { t, shot: si + 1, p: {} };
  for (const n of M.NAMES) {
    const A = S.actors[n]; const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const cq = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert());
    const fh = V(0, 0, 1).applyQuaternion(hq); const rel = V(0, 0, 1).applyQuaternion(cq.clone().invert().multiply(hq));
    const e = eyeLocal[n].clone().applyMatrix4(A.b.Head.matrixWorld);
    const I = iris[n].morphTargetInfluences, Dd = iris[n].morphTargetDictionary; const wv = (k) => (k in Dd ? I[Dd[k]] : 0);
    const ey = (wv('eyeLookLeft') - wv('eyeLookRight')) * EYE_YAW, ep = (wv('eyeLookDown') - wv('eyeLookUp')) * EYE_PITCH;
    const g = V(0, 0, 1).applyEuler(new THREE.Euler(ep / R2D, ey / R2D, 0, 'YXZ')).applyQuaternion(hq);
    let tgt = null, label = null, kind = 'primary';
    if (S.gaze?.intent) { const it = S.gaze.intent(n, t, cam.position); if (it) { tgt = it.p; label = it.label; kind = it.kind; } }
    else { const lt = lookTarget(n, t); if (lt != null) { tgt = S.lookPoint(lt, n, cam.position); label = Array.isArray(lt) ? 'point' : lt; } }
    const lt1 = lookTarget(n, t); const tgt1 = lt1 != null ? S.lookPoint(lt1, n, cam.position) : null;
    const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.clone().normalize().dot(b.clone().normalize())))) * R2D;
    const hp = A.headPoint(); const ndc = hp.clone().project(cam); const inFrame = ndc.z < 1 && Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1 && hp.clone().sub(cam.position).dot(cam.getWorldDirection(V())) > 0;
    const F = S.faces[n].w;
    r.p[n] = { rel: [rel.x, rel.y, rel.z], yaw: Math.atan2(rel.x, rel.z) * R2D, pitch: -Math.asin(Math.max(-1, Math.min(1, rel.y))) * R2D, wy: Math.atan2(fh.x, fh.z) * R2D, wp: -Math.asin(fh.y) * R2D, ey, ep,
      gErr: tgt ? ang(g, tgt.clone().sub(e)) : null, hErr: tgt ? ang(fh, tgt.clone().sub(e)) : null, g1Err: tgt1 ? ang(g, tgt1.clone().sub(e)) : null, label, kind, inFrame,
      blink: F.eyeBlinkLeft, smile: F.mouthSmileLeft, brow: F.browInnerUp, wide: F.eyeWideLeft, jaw: F.jawOpen || 0,
      open: Math.max((F.jawOpen || 0) / 0.34, Object.entries(F).filter(([k]) => k.startsWith('viseme_') && k !== 'viseme_PP' && k !== 'viseme_FF').reduce((a, [, v]) => a + v, 0) / 0.6), pp: F.viseme_PP || 0 };
  }
  rows.push(r);
  if (f % (FPS * 20) === 0) process.stderr.write(`t ${t.toFixed(0)} (${((Date.now() - t00) / 1000).toFixed(0)} s)\n`);
}
// ------------------------------------------------------------------ metrics
const out = { tag: TAG, fps: FPS, from: T0, to: T1, eyeDegPerW: [EYE_YAW, EYE_PITCH], people: {}, shots: {}, lips: {} };
const q = (a, p) => { const s = a.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2) : null; };
const dt = 1 / FPS;
for (const n of M.NAMES) {
  const P = rows.map((r) => r.p[n]); const tg = P.filter((p) => p.gErr != null && p.kind !== 'glance');
  const hit = (arr, key, lim) => arr.length ? +(arr.filter((p) => p[key] <= lim).length / arr.length * 100).toFixed(1) : null;
  // head-on-chest angular speed (deg/s), reversals ("shakes": yaw velocity sign flips, both sides > 15 deg/s, within 0.5 s)
  const sp = []; for (let i = 1; i < P.length; i++) { const a = P[i].rel, b = P[i - 1].rel; sp.push(Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * R2D / dt); } // angle between consecutive head directions (chest frame): no yaw wrap near vertical
  const vy = []; for (let i = 1; i < P.length; i++) vy.push(Math.abs(P[i].pitch) > 60 ? 0 : (((P[i].yaw - P[i - 1].yaw + 540) % 360) - 180) / dt);
  let shakes = 0; let lastSign = 0, lastT = -9; for (let i = 0; i < vy.length; i++) { if (Math.abs(vy[i]) < 15) continue; const s = Math.sign(vy[i]); const tt = rows[i + 1].t; if (lastSign && s !== lastSign && tt - lastT < 0.5) shakes++; lastSign = s; lastT = tt; }
  // head SHAKES (oscillation): turning points of the head-on-chest yaw; a shake = two consecutive swings each > 4 deg within 0.6 s (>= 1.7 Hz)
  const tp = []; { let yawU = 0; const ys = [0]; for (let i = 0; i < vy.length; i++) { yawU += vy[i] * dt; ys.push(yawU); } let dir = 0, ext = 0; for (let i = 1; i < ys.length; i++) { const d = Math.sign(ys[i] - ys[i - 1]); if (!d) continue; if (dir && d !== dir) tp.push([rows[i - 1].t, ys[i - 1]]); dir = d; } }
  let osc = 0; const oscT = []; for (let i = 2; i < tp.length; i++) { const a1 = Math.abs(tp[i - 1][1] - tp[i - 2][1]), a2 = Math.abs(tp[i][1] - tp[i - 1][1]); if (a1 > 4 && a2 > 4 && tp[i][0] - tp[i - 2][0] < 0.6) { osc++; oscT.push(+tp[i - 1][0].toFixed(2)); } }
  // jitter: head yaw/pitch minus its 0.5 s centred moving average, RMS (deg)
  const W = Math.max(1, Math.round(FPS * 0.25)); let js = 0, jn = 0; for (let i = W; i < P.length - W; i++) { let my = 0, mp = 0; for (let j = -W; j <= W; j++) { my += P[i + j].yaw; mp += P[i + j].pitch; } my /= 2 * W + 1; mp /= 2 * W + 1; js += (P[i].yaw - my) ** 2 + (P[i].pitch - mp) ** 2; jn++; }
  // blinks: rising edges of blink > 0.5; duration = time with blink > 0.1 around it
  const bl = []; for (let i = 1; i < P.length; i++) if (P[i].blink > 0.5 && P[i - 1].blink <= 0.5) { let a = i, b = i; while (a > 0 && P[a - 1].blink > 0.35) a--; while (b < P.length - 1 && P[b + 1].blink > 0.35) b++; /* (the keyed lids reach 0.3) */ bl.push({ t: rows[i].t, dur: (b - a + 1) * dt }); }
  const gaps = bl.slice(1).map((b, i) => b.t - bl[i].t);
  // expression changes: face channel vector every 0.5 s; an event = |delta| over 1 s > 0.08 (peaks counted once per 1.5 s)
  const st = Math.max(1, Math.round(FPS * 0.5)); let ex = 0, lastEx = -9; for (let i = 2 * st; i < P.length; i += st) { const a = P[i - 2 * st], b = P[i]; const d = Math.max(Math.abs(b.smile - a.smile), Math.abs(b.brow - a.brow), Math.abs(b.wide - a.wide)); if (d > 0.08 && rows[i].t - lastEx > 1.5) { ex++; lastEx = rows[i].t; } }
  // frozen face: 10 s windows with every channel's range < 0.02 (blinks excluded)
  let frozen = 0; const w10 = FPS * 10; for (let i = 0; i + w10 <= P.length; i += w10) { const sl = P.slice(i, i + w10); const rg = (k) => Math.max(...sl.map((p) => p[k])) - Math.min(...sl.map((p) => p[k])); if (rg('smile') < 0.02 && rg('brow') < 0.02 && rg('wide') < 0.02) frozen += 10; }
  const glance = P.filter((p) => p.kind === 'glance').length * dt;
  const g1 = P.filter((p) => p.g1Err != null);
  out.people[n] = {
    targetedS: +(tg.length * dt).toFixed(1), untargetedS: +(P.filter((p) => p.gErr == null).length * dt).toFixed(1), glanceS: +glance.toFixed(1),
    gazeHit10: hit(tg, 'gErr', 10), gazeHit20: hit(tg, 'gErr', 20), gazeErrMed: q(tg.map((p) => p.gErr), 0.5), gazeErrP90: q(tg.map((p) => p.gErr), 0.9), headErrMed: q(tg.map((p) => p.hErr), 0.5), headHit20: hit(tg, 'hErr', 20),
    v1TargetHit10: hit(g1, 'g1Err', 10), v1TargetErrMed: q(g1.map((p) => p.g1Err), 0.5),
    headSpeedP95: q(sp, 0.95), headSpeedMax: q(sp, 1), headSpeedTop: sp.map((v, i) => [v, rows[i + 1].t]).sort((x, y) => y[0] - x[0]).filter((x, i, arr) => arr.findIndex((y) => Math.abs(y[1] - x[1]) < 1) === i).slice(0, 5).map(([v, t]) => `${v.toFixed(0)}@${t.toFixed(2)}`).join(' '), fastTurnsOver200: sp.filter((v) => v > 200).length, shakesPerMin: +(shakes / ((T1 - T0) / 60)).toFixed(2), oscPerMin: +(osc / ((T1 - T0) / 60)).toFixed(2), oscAt: oscT, jitterRmsDeg: +Math.sqrt(js / Math.max(1, jn)).toFixed(2),
    neckYawMax: q(P.map((p) => Math.abs(p.yaw)), 1), neckYawP99: q(P.map((p) => Math.abs(p.yaw)), 0.99), neckPitchMin: q(P.map((p) => p.pitch), 0), neckPitchMax: q(P.map((p) => p.pitch), 1),
    eyeYawAbsP95: q(P.map((p) => Math.abs(p.ey)), 0.95), eyePitchP95: q(P.map((p) => Math.abs(p.ep)), 0.95),
    blinks: bl.length, blinksPerMin: +(bl.length / ((T1 - T0) / 60)).toFixed(1), blinkGapMin: q(gaps, 0), blinkGapMed: q(gaps, 0.5), blinkGapMax: q(gaps, 1), blinkDurMed: q(bl.map((b) => b.dur), 0.5), blinkDurMax: q(bl.map((b) => b.dur), 1),
    exprChanges: ex, frozenFaceS: frozen, smileRange: [q(P.map((p) => p.smile), 0.02), q(P.map((p) => p.smile), 0.98)], maxJawNonSinger: n === 'mary' ? null : q(P.map((p) => p.jaw), 1),
  };
}
// per shot: in-frame people's gaze hit (<= 10 / 20 deg) on their primary target
for (const r of rows) for (const n of M.NAMES) { const p = r.p[n]; if (!p.inFrame || p.gErr == null || p.kind === 'glance') continue; const o = out.shots[r.shot] ||= { n: 0, h10: 0, h20: 0, who: {} }; o.n++; if (p.gErr <= 10) o.h10++; if (p.gErr <= 20) o.h20++; o.who[n] = 1; }
for (const [k, o] of Object.entries(out.shots)) out.shots[k] = { hit10: +(o.h10 / o.n * 100).toFixed(0), hit20: +(o.h20 / o.n * 100).toFixed(0), who: Object.keys(o.who).join(',') };
// ------------------------------------------------------------------ lips (Mary): against env60 and the word onsets
{ const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engine/manger61-data.json'), 'utf8')); const env = DATA.env60; const envAt = (t) => { const x = t * 60, i = Math.floor(x); return i < 0 || i >= env.length - 1 ? 0 : env[i] + (env[i + 1] - env[i]) * (x - i); };
  // the mouth sampled at 60 Hz straight from the stage's face() (pure in t) for exact lag resolution
  const lines = []; const LAGS = 18; // +-0.3 s
  for (const L of DATA.lines) { if (L.end < T0 || L.start > T1) continue; const m = [], v = []; for (let t = L.start; t < L.end; t += 1 / 60) { const F = S.face("mary", t).w; m.push(Math.max((F.jawOpen || 0) / 0.34, ['viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U'].reduce((a, k) => a + (F[k] || 0), 0) / 0.6)); v.push(envAt(t)); }
    const norm = (a) => { const mu = a.reduce((x, y) => x + y, 0) / a.length; const sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / a.length) || 1; return a.map((x) => (x - mu) / sd); };
    const mn = norm(m), vn = norm(v); let best = -9, bl = 0; const cAt = (l) => { let c = 0, k = 0; for (let i = 0; i < mn.length; i++) { const j = i + l; if (j < 0 || j >= vn.length) continue; c += mn[i] * vn[j]; k++; } return c / Math.max(1, k); };
    for (let l = -LAGS; l <= LAGS; l++) { const c = cAt(l); if (c > best) { best = c; bl = l; } }
    // word onsets: first time the mouth opens past 35 % of the line's 95th percentile after (word start - 0.25 s)
    const p95 = [...m].sort((a, b) => a - b)[Math.floor(m.length * 0.95)] || 1; const ons = [];
    for (const w of L.words || []) { if (w.p != null && w.p < 0.5) continue; const i0 = Math.max(0, Math.round((w.start - 0.25 - L.start) * 60)); for (let i = Math.max(1, i0); i < Math.min(m.length, i0 + 45); i++) if (m[i] >= 0.35 * p95 && m[i - 1] < 0.35 * p95) { ons.push((L.start + i / 60 - w.start) * 1000); break; } }
    const closedBefore = (() => { const F = S.face("mary", L.start - 0.15).w; return +Math.max(F.jawOpen || 0, F.viseme_aa || 0).toFixed(2); })();
    // bilabials: during viseme_PP the jaw should be nearly shut
    lines.push({ i: L.i, start: L.start, corr0: +cAt(0).toFixed(3), best: +best.toFixed(3), lagMs: Math.round(bl / 60 * 1000), openFrac: +(m.filter((x) => x > 0.15).length / m.length).toFixed(2), onsetMedMs: ons.length ? Math.round([...ons].sort((a, b) => a - b)[ons.length >> 1]) : null, onsets: ons.length, closedBefore });
  }
  // the lag sign: lagMs > 0 = the mouth LEADS the voice (shapes before the sound), < 0 = it trails
  const med = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  // PP shape check over the whole film: frames with viseme_PP > 0.2 and jaw > 0.05 or aa > 0.1
  let ppN = 0, ppBad = 0; for (const r of rows) { const p = r.p.mary; if (p.pp > 0.2) { ppN++; if (p.jaw > 0.05) ppBad++; } }
  out.lips = { lines, corr0Med: med(lines.map((l) => l.corr0)), bestMed: med(lines.map((l) => l.best)), lagMsMed: med(lines.map((l) => l.lagMs)), onsetMsMed: med(lines.map((l) => l.onsetMedMs)), linesCorrUnder05: lines.filter((l) => l.best < 0.5).length, ppFrames: ppN, ppJawOpenFrames: ppBad };
}
console.log(`\n${TAG}: ${rows.length} frames at ${FPS} fps, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
console.table(Object.fromEntries(Object.entries(out.people).map(([n, p]) => [n, { tgtS: p.targetedS, hit10: p.gazeHit10, hit20: p.gazeHit20, errMed: p.gazeErrMed, errP90: p.gazeErrP90, headHit20: p.headHit20, v1hit10: p.v1TargetHit10, spdP95: p.headSpeedP95, spdMax: p.headSpeedMax, shake: p.shakesPerMin, osc: p.oscPerMin, jitter: p.jitterRmsDeg, yawMax: p.neckYawMax, pMin: p.neckPitchMin, pMax: p.neckPitchMax }])));
console.table(Object.fromEntries(Object.entries(out.people).map(([n, p]) => [n, { eyeYawP95: p.eyeYawAbsP95, blinkPM: p.blinksPerMin, gapMin: p.blinkGapMin, gapMed: p.blinkGapMed, gapMax: p.blinkGapMax, durMed: p.blinkDurMed, durMax: p.blinkDurMax, expr: p.exprChanges, frozenS: p.frozenFaceS, smile: p.smileRange.join('-'), jawMax: p.maxJawNonSinger }])));
console.log('lips', JSON.stringify({ ...out.lips, lines: undefined }));
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(out, null, 1));
process.exit(0);
