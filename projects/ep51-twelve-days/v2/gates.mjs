// Ep 51 v2: THE GATES of PLAN-V2-C 2l as pure functions on a shot and a data provider. One definition used twice:
//   direction2.mjs scores camera candidates against the probe cache (provider = cache, level 0/1 cheap, level 2 full)
//   checks/run-all.mjs audits the final shots on LIVE browser data (provider = per-sample browser probe with lens-aware gaze + real-mesh ray results)
// shot = { id, k, title, t0, t1, toy, need: [...], meta: { family, size, side, hq, lead, v, role, entry: n|null, ... }, set }
// need = { type: 'group'|'kids'|'nana'|'sign'|'pts'|'sled', n, a, b, cone, minPx, label, soft, counted }
import * as X from './lib2.mjs';
const { L, D, mkCam, proj, add, sub, mul, dot, norm, len, dist, lerp, clamp, r2, wrapDeg, R2D, camAt } = X;
const { sin, cos, atan2, hypot, min, max, abs, sqrt } = Math;
export const GATES = ['G-CUT', 'G-FACE', 'G-OCCLUDE', 'G-ENCLOSURE', 'G-FG', 'G-BOARD', 'G-COUNT', 'G-ENTRY', 'G-SIDE', 'G-MOVE', 'G-SAME', 'G-LIGHT', 'G-PERF'];
export const MARGIN = 0.96; // 4% frame margin
export const FENCE_ID = /^(fence|gate-post|hedge-post|road-bridge-rail|deck-pole|dovecote-ledge|bird-table|coop-ramp|band-shell-wall)/;
export const FENCE_ONLY = /^(fence|gate-post|hedge-post|road-bridge-rail)/;
export const sampleTimes = (a, b, step = 0.25) => { const o = []; for (let t = a; t <= b + 1e-6; t += step) o.push(r2(t)); if (o.length && o.at(-1) < b - 0.05) o.push(r2(b)); return o; };

// ---------------------------------------------------------------- providers
/** the cache provider: members from the probe cache (no lens-aware gaze) */
export const cacheProvider = {
  name: 'cache',
  members(need, t) {
    if (need.type === 'group') { let ms = X.group(need.n, t); if (need.n === 8) ms = ms.filter((m) => m.kind === 'maid' || m.kind === 'cow'); return ms.filter((m) => m.vis); }
    if (need.type === 'kids') return X.group('kids', t).filter((m) => m.vis);
    if (need.type === 'nana') return X.group(13, t).filter((m) => m.vis);
    if (need.type === 'sled') return X.group('sled', t).filter((m) => m.vis);
    return [];
  },
  caps: (t) => X.allCaps(t),
  meshBlocked: null, // (shotId, t, key) -> boolean[9] from the browser (runner only)
  fgMesh: null, // (shotId, t) -> { d, what } nearest mesh within 1.5 m of the lens (runner only)
};
export const memberTypes = (need, ms) => (need.type === 'group' && need.n === 8 ? ms.filter((m) => m.kind === 'maid') : ms);
const isBirdy = (m) => m.h < 0.75 && m.kind !== 'child';
export const minPxOf = (m, need) => (need.minPx ?? (need.type === 'kids' && need.hdr ? 120 * min(1, m.h / 0.96) : isBirdy(m) || m.kind === 'ring' ? 35 : 80));
const FACEKIND = (m) => !['cow', 'sled', 'egg', 'ring', 'puppy'].includes(m.kind);

// ---------------------------------------------------------------- the evaluator
/** returns { fails: [{ g, msg, w, t?, soft? }], info }. level 0 cheap, 1 occlusion on 3 points at fewer samples, 2 full nine points at 4 Hz */
export function evaluate(shot, prev = null, P = cacheProvider, { level = 2 } = {}) {
  const fails = []; const info = {}; const push = (g, msg, w = 10, soft = false, t) => fails.push({ g, msg, w, soft, t });
  const { t0, t1, toy } = shot; const dur = t1 - t0; const meta = shot.meta || {};
  // ---- G-CUT: length, static/moving caps
  const stat = X.toyStatic(toy); const minLen = meta.exceptShort ? 1.5 : 1.81 - 1e-6;
  if (dur < minLen) push('G-CUT', `shot ${dur.toFixed(2)} s < ${minLen === 1.5 ? 1.5 : 1.81} s`, 30);
  if (stat && dur > 4.8 + 1e-6) push('G-CUT', `static shot ${dur.toFixed(2)} s > 4.8 s`, 30); if (!stat && dur > 7.2 + 1e-6) push('G-CUT', `moving shot ${dur.toFixed(2)} s > 7.2 s`, 30);
  const fovs = toy.track ? [].concat(toy.track.fov) : toy.keys ? toy.keys.map((k) => k.fov) : [toy.fov, toy.fov2 ?? toy.fov]; if (fovs.some((f) => f < 28 - 1e-6 || f > 45 + 1e-6)) push('G-CUT', `fov ${fovs.join('/')} outside 28-45`, 30);
  // ---- camera samples
  const times = sampleTimes(t0, t1 - 0.02); const cams = times.map((t) => camAt(toy, t0, t1, min(t, t1 - 0.001)));
  // ---- G-FG / ground / inside solids along the whole shot
  let fgMin = 1e9, fgId = null;
  for (let i = 0; i < times.length; i += level >= 2 ? 1 : 2) {
    const c = cams[i], t = times[i]; const g = X.surfY(c.from[0], c.from[2]); if (c.from[1] < g + 0.25) push('G-FG', `lens ${r2(c.from[1] - g)} m above ground at t=${times[i]} (min 0.25)`, 40, false, t);
    const cl = X.solidClearance(c.from, t); if (cl.d < fgMin) { fgMin = cl.d; fgId = cl.id; } if (cl.d < 1.5 - 1e-6 && !meta.fgOk?.includes(cl.id)) push('G-FG', `lens ${cl.d.toFixed(2)} m from ${cl.id} at t=${t} (min 1.5)`, 25 + (1.5 - cl.d) * 20, false, t);
    if (P.fgMesh) { const f = P.fgMesh(shot.id, t); if (f && f.d < 1.5) push('G-FG', `lens ${f.d.toFixed(2)} m from mesh ${f.what} at t=${t}`, 25, false, t); }
    for (const m of P.caps(t)) { const dd = hypot(c.from[0] - m.p[0], c.from[2] - m.p[2]); if (dd < 1.0 && c.from[1] < m.p[1] + m.h + 0.3 && c.from[1] > m.p[1] - 0.2) push('G-FG', `lens ${dd.toFixed(2)} m from ${m.id} at t=${t}`, 30, false, t); }
  }
  info.fgMin = fgMin;
  for (let i = 0; i < times.length; i += (level >= 1 ? 2 : 4)) { const c = cams[i], t = times[i]; for (const s of D.solidsAt(t)) { if (s.tags?.includes('water') || s.kind === 'ell') continue; if (hypot(s.centre[0] - c.from[0], s.centre[2] - c.from[2]) > 14) continue; const a = X.solidArea(c, s); if (a > 0.12 && !meta.areaOk?.includes(s.id)) push('G-FG', `${s.id} covers ${(a * 100).toFixed(0)}% of the frame at t=${t} (max 12%)`, 20, false, t); } }
  // ---- needs
  let nHeadBack = new Map();
  for (const need of shot.need || []) {
    const a = max(need.a ?? t0, t0), b = min(need.b ?? t1, t1 - 0.02); if (b < a - 1e-6) continue; const tgt = need.soft ? 'soft' : 'hard';
    const sm = sampleTimes(a, b, level >= 2 ? 0.25 : max(0.5, (b - a) / 3));
    if (need.type === 'sign') {
      for (const t of sm) { const c = camAt(toy, t0, t1, min(t, t1 - 0.001)); const st = D.STATION[need.n]; const bd = [st.sign[0], st.sign[1] + 1.1, st.sign[2]]; const q = proj(c, bd); const top = [st.sign[0], st.sign[1] + 1.75, st.sign[2]];
        const pp = [bd, [bd[0], bd[1] + 0.45, bd[2]], [bd[0], bd[1] - 0.45, bd[2]], top]; if (pp.some((p) => { const z = proj(c, p); return !z.ok || abs(z.x) > MARGIN || abs(z.y) > MARGIN; })) { push('G-COUNT', `sign ${need.n} not fully in frame at t=${t}`, 12, true, t); break; }
        const R = X.pxHeight(c, [st.sign[0], st.sign[1] + 0.65, st.sign[2]], [st.sign[0], st.sign[1] + 1.55, st.sign[2]]); if (need.numeral && R * 0.5 < 14) { push('G-COUNT', `numeral ${need.n} only ${(R * 0.5).toFixed(0)} px at t=${t}`, 8, true, t); break; } void q; }
      continue;
    }
    if (need.type === 'pts') { for (const t of sm) { const c = camAt(toy, t0, t1, min(t, t1 - 0.001)); for (const p of need.pts) { const z = proj(c, p); if (!z.ok || abs(z.x) > MARGIN || abs(z.y) > MARGIN) { push('G-COUNT', `${need.label || 'point'} outside the frame at t=${t}`, 12, !!need.soft, t); break; } } } continue; }
    // member-based needs
    const worst = { face: 0, faceId: '', faceT: 0 }; const blockedRec = new Map(); const outRec = new Map(); const smallRec = new Map(); const encRec = new Map(); let countShort = 0; let widthMax = 0, widthMin = 9; let headFence = new Map();
    for (const t of sm) {
      const c = camAt(toy, t0, t1, min(t, t1 - 0.001)); const ms = memberTypes(need, P.members(need, t));
      if (need.type === 'group' && need.counted !== false) { const N = X.countOf[need.n]; if (ms.length < N) { countShort = max(countShort, N - ms.length); if (!outRec.has('count@' + t)) outRec.set('count@' + t, `${ms.length}/${N} visible`); } }
      // extents for width
      const rect = X.screenRect(c, ms.flatMap((m) => [m.p, [m.p[0], m.p[1] + m.h, m.p[2]]])); if (rect) { widthMax = max(widthMax, rect.w); widthMin = min(widthMin, rect.w); }
      const caps = P.caps(t);
      for (const m of ms) {
        const top = [m.p[0], m.p[1] + m.h, m.p[2]];
        // frame + 4% margin
        if (!need.faceOnly) { const pts = [m.p, top, [m.p[0], m.p[1] + m.h * 0.5, m.p[2]]]; const bad = pts.some((p) => { const z = proj(c, p); return !z.ok || abs(z.x) > MARGIN || abs(z.y) > MARGIN; }); if (bad) { const e = outRec.get(m.id) || { n: 0, t }; e.n++; outRec.set(m.id, e); }
        else if (need.type !== 'pts') { const px = X.pxHeight(c, m.p, top); const mp = need.pxFrom != null && (t < need.pxFrom || t > need.pxTo) ? 50 : minPxOf(m, need); if (m.kind !== 'cow' && px < mp) { const e = smallRec.get(m.id) || { n: 0, t, px }; e.n++; e.px = min(e.px, px); smallRec.set(m.id, e); } } }
        // face cone (head forward vs the lens)
        if (need.cone && FACEKIND(m)) { const v = sub(c.from, m.head); const person = m.mod === 'cast' || m.mod === 'crowd'; const ang = X.angBetween(P.name === 'cache' && person ? m.body : m.fwd, v); const lim = need.cone + (P.name === 'cache' ? (person ? 35 : 15) : 0); if (ang > lim && ang > worst.face) { worst.face = ang; worst.faceId = m.id; worst.faceT = t; } }
        // occlusion (nine points), level 0 skips
        if (!need.noOcc && !need.faceOnly) {
          const p9 = X.body9(m, c.from); const sel = level >= 2 ? p9 : level === 1 ? [p9[2], p9[5], p9[6]] : [p9[5]]; let nb = 0; const why = []; const lim = level >= 2 ? 1 : 0;
          const mb = P.meshBlocked ? P.meshBlocked(shot.id, t, m.key) : null;
          sel.forEach((pt, i) => { let r = X.blockedBySolid(c.from, pt, t, { tail: 0.06, ignore: need.ignoreSolid }); let hit = r?.id; if (!hit) { const k = X.blockedByActor(c.from, pt, caps, m.key); if (k) hit = k; } if (!hit && mb && mb[level >= 2 ? i : level === 1 ? [2, 5, 6][i] : 5]) hit = 'mesh'; if (hit) { nb++; why.push(hit); } });
          if (nb > lim) { const e = blockedRec.get(m.id) || { n: 0, t, nb, why }; e.n++; e.nb = max(e.nb, nb); blockedRec.set(m.id, e); }
          // fence / gate / rail across the head
          for (const pt of [p9[5], p9[6]]) { const r = X.blockedBySolid(c.from, pt, t, { tail: 0.06 }); if (r && FENCE_ONLY.test(r.id) && !(need.fenceOk)) { const e = headFence.get(m.id) || { n: 0, t, id: r.id }; e.n++; headFence.set(m.id, e); } }
          // enclosure: the centre ray crosses a fence / gate (unless the lens is >= 0.8 m above its top with fov >= 38)
          const r = X.blockedBySolid(c.from, p9[3], t, { tail: 0.06 }); if (r && FENCE_ONLY.test(r.id)) { const s = D.SOLIDS.find((q) => q.id === r.id); const top = s ? s.centre[1] + s.size[1] / 2 : 1; const fv = c.fov; if (!(c.from[1] >= top + 0.8 && fv >= 38)) { const e = encRec.get(m.id) || { n: 0, t, id: r.id }; e.n++; encRec.set(m.id, e); } }
        }
      }
    }
    const lab = need.label || need.type + (need.n ?? '');
    for (const [k, v] of outRec) { if (typeof v === 'string') { push('G-COUNT', `${lab}: ${v} (module) at ${k.split('@')[1]}`, 6, true); continue; } push('G-COUNT', `${lab}: ${k} outside the 4% margin at ${v.n}/${sm.length} samples (first t=${v.t})`, (tgt === 'soft' ? 4 : 14) + 6 * v.n / sm.length, !!need.soft, v.t); }
    if (countShort) push('G-COUNT', `${lab}: ${countShort} members not visible (module) in the window`, 5, true);
    for (const [k, v] of smallRec) push('G-COUNT', `${lab}: ${k} only ${v.px.toFixed(0)} px tall (min ${need.type === 'kids' && need.hdr ? 120 : 'size'}) at ${v.n} samples (first t=${v.t})`, 8 + v.n, !!need.soft, v.t);
    if (worst.face > 0) push('G-FACE', `${lab}: ${worst.faceId} head ${worst.face.toFixed(0)} deg off the lens at t=${worst.faceT} (cone ${need.cone})`, 6 + (worst.face - need.cone) * 0.5, !!need.soft, worst.faceT);
    for (const [k, v] of blockedRec) push('G-OCCLUDE', `${lab}: ${k} ${v.nb}/9 points blocked by ${[...new Set(v.why)].join(',')} at ${v.n} samples (first t=${v.t})`, 16 + v.nb * 2, !!need.soft, v.t);
    for (const [k, v] of headFence) push('G-OCCLUDE', `${lab}: ${v.id} crosses the head of ${k} (t=${v.t})`, 24, false, v.t);
    for (const [k, v] of encRec) push('G-ENCLOSURE', `${lab}: sightline to ${k} crosses ${v.id} at ${v.n} samples (t=${v.t})`, 24, !!need.soft, v.t);
    if (need.type === 'group' && need.fill && widthMax > 0) { const lo = need.fill[0], hi = need.fill[1]; if (widthMax < lo * 0.85 || widthMax > hi * 1.08) push('G-COUNT', `${lab}: group fills ${(widthMax * 100).toFixed(0)}% of the width (want ${lo * 100}-${hi * 100}%)`, 3, true); }
    info['width' + (need.n ?? need.type)] = widthMax;
  }
  // ---- any visible head > 20 px turned > 100 deg away from the lens for >= 0.5 s: back-view test on everybody in frame
  if (!shot.meta.noBackTest) {
    const bt = new Map(); for (let i = 0; i < times.length; i++) { const t = times[i], c = cams[i]; for (const n of [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 'kids']) for (const m of P.members({ type: n === 'kids' ? 'kids' : n === 13 ? 'nana' : 'group', n }, t)) { if (!FACEKIND(m)) continue; const q = proj(c, m.head); if (!q.ok || abs(q.x) > 1 || abs(q.y) > 1) continue; const px = X.pxHeight(c, m.p, [m.p[0], m.p[1] + m.h, m.p[2]]) * 0.2; if (px < 20 * 0.2 * 1 && m.h > 0.7) continue; const hd = max(8, X.pxHeight(c, [m.head[0], m.head[1] - 0.06, m.head[2]], [m.head[0], m.head[1] + 0.12, m.head[2]])); if (hd < 20) continue; const ang = X.angBetween(P.name === 'cache' && (m.mod === 'cast' || m.mod === 'crowd') ? m.body : m.fwd, sub(c.from, m.head)); if (ang > 100) { const e = bt.get(m.id) || { n: 0, t, ang }; e.n++; e.ang = max(e.ang, ang); bt.set(m.id, e); } } }
    for (const [k, v] of bt) if (v.n >= 2) push('G-FACE', `back view: ${k} head ${v.ang.toFixed(0)} deg away at ${v.n} samples (first t=${v.t})`, 14 + v.n, P.name === 'cache' && v.ang < 130, v.t);
  }
  // ---- G-BOARD
  if (level >= 1) for (let i = 0; i < times.length; i += 2) { const c = cams[i], t = times[i]; for (let n = 1; n <= 12; n++) { const st = D.STATION[n]; const bc = [st.sign[0], st.sign[1] + 1.1, st.sign[2]]; const q = proj(c, bc); if (!q.ok || abs(q.x) > 1.1 || abs(q.y) > 1.1) continue; const area = X.pxHeight(c, [bc[0], bc[1] - 0.44, bc[2]], [bc[0], bc[1] + 0.44, bc[2]]) * X.pxHeight(c, [bc[0], bc[1] - 0.44, bc[2]], [bc[0], bc[1] + 0.44, bc[2]]) * 0.9 / (360 * 360 / 1.78); if (area < 0.005) continue; const nrm = [sin(st.hF), 0, cos(st.hF)]; const v = norm(sub(c.from, bc)); if (dot(nrm, v) <= 0.2) push('G-BOARD', `sign board ${n} seen from behind/edge (dot ${dot(nrm, v).toFixed(2)}) at t=${t}`, 18, false, t); } }
  if (level >= 1) for (const f of entryGate(shot)) fails.push({ w: 10, soft: false, ...f });
  // ---- G-MOVE
  Object.assign(info, moveMetrics(shot, cams, times)); const mv = info.move; const lead = !!meta.lead;
  if (mv) {
    if (!lead && mv.speed > 0.62 + 1e-6) push('G-MOVE', `lens moves ${mv.speed.toFixed(2)} m/s (max 0.6 lateral)`, 20);
    if (lead && mv.speed > (meta.leadMax ?? 1.0) + 0.05) push('G-MOVE', `lead track ${mv.speed.toFixed(2)} m/s faster than its walkers (${meta.leadMax ?? 1.0})`, 20);
    if (mv.push3 > 0.25 + 1e-6 && !meta.pullback) push('G-MOVE', `push ${(mv.push3 * 100).toFixed(0)}% in 3 s (max 25%)`, 15); if (mv.pull3 > 0.6) push('G-MOVE', `pull-back ${(mv.pull3 * 100).toFixed(0)}% (max 60%)`, 15);
    if (mv.arc > 40 + 1e-6) push('G-MOVE', `arc ${mv.arc.toFixed(0)} deg total (max 40)`, 15); if (mv.arcRate > 10.5) push('G-MOVE', `arc ${mv.arcRate.toFixed(1)} deg/s (max 10)`, 15);
    if (mv.crane > 3.5 + 1e-6) push('G-MOVE', `crane ${mv.crane.toFixed(1)} m (max 3.5)`, 15); if (mv.crane > 0.8 && dur < 2.5) push('G-MOVE', `crane over ${dur.toFixed(1)} s < 2.5 s`, 10);
  }
  info.cam0 = cams[0]; return { fails, info };
}
function moveMetrics(shot, cams, times) {
  if (cams.length < 2) return { move: { speed: 0, push3: 0, pull3: 0, arc: 0, arcRate: 0, crane: 0 } };
  const c0 = cams[0]; let speed = 0, arcRate = 0, push3 = 0, pull3 = 0; const D0 = (c) => dist(c.from, c.look); let crane = 0, arcTot = 0;
  const hyaw = (c) => atan2(c.from[0] - c.look[0], c.from[2] - c.look[2]) * R2D;
  for (let i = 1; i < cams.length; i++) { const dt = times[i] - times[i - 1] || 0.25; const dx = hypot(cams[i].from[0] - cams[i - 1].from[0], cams[i].from[2] - cams[i - 1].from[2]); speed = max(speed, dx / dt); const dy = cams[i].from[1] - cams[i - 1].from[1]; void dy; arcRate = max(arcRate, abs(wrapDeg(hyaw(cams[i]) - hyaw(cams[i - 1]))) / dt); }
  const ys = cams.map((c) => c.from[1]); crane = max(...ys) - min(...ys); arcTot = abs(wrapDeg(hyaw(cams.at(-1)) - hyaw(c0)));
  for (let i = 0; i < cams.length; i++) for (let j = i + 1; j < cams.length; j++) { const w = times[j] - times[i]; if (w > 3.05) break; if (w < 1.0) continue; const d0 = D0(cams[i]), d1 = D0(cams[j]); const r = (d1 - d0) / d0; const r3 = abs(r) * 3 / w; if (r < 0) push3 = max(push3, r3); else pull3 = max(pull3, abs(r) * (w > 3 ? 1 : 1)); }
  return { move: { speed, push3, pull3, arc: arcTot, arcRate, crane } };
}
// cross-shot gates (need the neighbour) ---------------------------------------------------------------------------------
export const sizeOf = (fov) => (fov <= 31.5 ? 'close' : fov <= 36 ? 'group' : 'wide');
export function describe(shot) {
  const c0 = camAt(shot.toy, shot.t0, shot.t1, shot.t0 + 0.01); const ctr = shot.meta.focus || c0.look; const a = wrapDeg(atan2(c0.from[0] - ctr[0], c0.from[2] - ctr[2]) * R2D - (shot.meta.faceAz ?? 0));
  const side = a < -12 ? 'L' : a > 12 ? 'R' : 'C'; const hh = c0.from[1] - X.surfY(c0.from[0], c0.from[2]); const hc = hh < 0.7 ? 'lo' : hh < 1.4 ? 'mid' : 'hi';
  const stat = X.toyStatic(shot.toy); const fam = shot.meta.family || (stat ? 'S' : shot.toy.track ? 'T' : 'M'); const fov0 = shot.toy.track ? [].concat(shot.toy.track.fov)[0] : shot.toy.keys ? shot.toy.keys[0].fov : shot.toy.fov;
  return { family: fam, size: sizeOf(fov0), side: side + hc };
}
export function gSame(shot, prev) { if (!prev || shot.meta.continues) return null; const a = describe(shot), b = describe(prev); const same = (a.family === b.family) + (a.size === b.size) + (a.side === b.side); return same >= 2 ? { g: 'G-SAME', w: 8, msg: `like the previous shot in ${same} of family/size/side (${a.family}/${a.size}/${a.side} vs ${b.family}/${b.size}/${b.side})` } : null; }
/** G-SIDE: inside a verse, kids stay on the same screen side of the arriving group (x of kids centre minus x of group centre) in every shot that holds both */
export function screenSide(shot, P = cacheProvider) {
  const t = (shot.t0 + shot.t1) / 2; const n = shot.meta.v; if (!n || n > 12) return null; const c = camAt(shot.toy, shot.t0, shot.t1, t); const g = P.members({ type: 'group', n }, t), k = P.members({ type: 'kids' }, t); if (!g.length || !k.length) return null;
  const sx = (ms) => { let s = 0, c2 = 0; for (const m of ms) { const q = proj(c, m.head); if (q.ok && abs(q.x) < 1.05) { s += q.x; c2++; } } return c2 ? s / c2 : null; }; const a = sx(k), b = sx(g); if (a == null || b == null) return null; return a - b > 0 ? 1 : -1;
}

// ---------------------------------------------------------------- G-ENTRY (cache data: visibility flags are camera independent)
let TV = null;
export function firstVisible() { if (TV) return TV; TV = {}; for (let n = 1; n <= 13; n++) { let tv = null; for (let t = 0; t <= 304.8 && tv == null; t += 0.25) if (X.group(n, t).some((m) => m.vis)) tv = t; TV[n] = tv; } return TV; }
export function entryGate(shot) {
  const fails = []; const { t0, t1, toy } = shot; const c0 = camAt(toy, t0, t1, t0 + 0.02); const tv = firstVisible(); const inF = (c, m, k = 1.0) => [m.p, [m.p[0], m.p[1] + m.h * 0.5, m.p[2]], [m.p[0], m.p[1] + m.h, m.p[2]]].some((p) => { const q = proj(c, p); return q.ok && abs(q.x) <= k && abs(q.y) <= k; });
  for (let n = 1; n <= 13; n++) {
    const t = tv[n]; if (t == null) continue; if (t > t1) continue; if (n === 13 && t < 200) continue; // Nana is around from the first verse; only her V12 arrival is an entrance
    if (t >= t0 - 0.3 && t <= t0 + 0.3) { const ms = X.group(n, t0 + 0.02).filter((m) => m.vis); const bad = ms.find((m) => inF(c0, m)); if (bad) fails.push({ g: 'G-ENTRY', w: 40, msg: `${bad.id} (group ${n}) already in frame at the first frame (arrives at ${t.toFixed(2)}): must enter across a frame edge`, t: t0 }); }
    else if (t > t0 + 0.02 && t <= t1) { // appears inside this shot: not in the middle of the frame
      const c = camAt(toy, t0, t1, min(t + 0.1, t1 - 0.001)); const ms = X.group(n, t + 0.1).filter((m) => m.vis); const mid = ms.find((m) => inF(c, m, 0.8)); if (mid) fails.push({ g: 'G-ENTRY', w: 30, msg: `${mid.id} (group ${n}) appears at t=${t.toFixed(2)} inside the frame (no edge entry)`, t });
    }
  }
  if (shot.meta.entry && tv[shot.meta.entry] != null && tv[shot.meta.entry] <= t1) { let seen = false; for (let t = max(t0, tv[shot.meta.entry]); t <= t1 && !seen; t += 0.25) { const c = camAt(toy, t0, t1, min(t, t1 - 0.001)); if (X.group(shot.meta.entry, t).some((m) => m.vis && inF(c, m, 0.96))) seen = true; } if (!seen) fails.push({ g: 'G-ENTRY', w: 8, soft: true, msg: `group ${shot.meta.entry} never seen entering in its arrival shot` }); }
  return fails;
}
/** G-SIDE over a list of shots (verse by verse): the kids keep the same screen side of the arriving group; returns { shotIndex: msg } for the minority shots */
export function sideGate(shots, P = cacheProvider) {
  const out = {}; const byV = {}; shots.forEach((s, i) => { const v = s.meta?.v; if (!v || v > 12) return; if (!['H', 'T', 'G', 'HT', 'TG'].includes(s.meta.kind) && s.meta.role !== 'G') return; const n = s.u ? v : v; const sd = (() => { const t = (s.t0 + s.t1) / 2; const c = camAt(s.toy, s.t0, s.t1, t); const g = P.members({ type: 'group', n }, t), k = P.members({ type: 'kids' }, t); if (!g.length || !k.length) return null; const sx = (ms) => { let a = 0, c2 = 0; for (const m of ms) { const q = proj(c, m.head); if (q.ok && abs(q.x) < 1.05) { a += q.x; c2++; } } return c2 ? a / c2 : null; }; const a = sx(k), b = sx(g); if (a == null || b == null) return null; return a - b > 0 ? 1 : -1; })(); if (sd != null) (byV[v] ||= []).push([i, sd]); });
  for (const [v, arr] of Object.entries(byV)) { const pos = arr.filter((x) => x[1] > 0).length, neg = arr.length - pos; if (!pos || !neg) continue; const minority = pos < neg ? 1 : -1; for (const [i, sd] of arr) if (sd === minority) out[i] = `kids are on the ${sd > 0 ? 'right' : 'left'} of the V${v} group here but on the other side in ${Math.max(pos, neg)} of ${arr.length} shots of the verse`; }
  return out;
}
