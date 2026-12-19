// OBJECT ATTACHMENT: carried things stay in the hands that carry them (palm surface to the object's surface while held), follow the
// hand without a frame of lag (velocity cross-correlation), do not slip in the grip; things put down rest on a surface (no floating,
// no sinking, no snap at the release, no teleport); a carried baby has the head and body supported.
// meta.objectGeometry = { id: { box, cloud } } (from the sampler) gives the surfaces. Output: result() of util.mjs.
import { ATTACH, CONTACT } from './thresholds.mjs';
import { dist, sub, len, runs, finding, mergeFindings, result, timeline, r1, r2, sevOf } from './util.mjs';
import { surface } from './geom.mjs';

export function check(frames, meta) {
  const { fps, n, tOf, cutPair } = timeline(frames, meta); const out = []; const numbers = {}; const G = meta.objectGeometry || {};
  if (n < 2) return result('attachment', { measured: false, notMeasured: ['no frames'] });
  const ids = Object.keys(frames[0].objects || {}).filter((id) => frames[0].objects[id].kind !== 'set');
  const palmHalf = (who) => CONTACT.palmHalf * ((meta.people?.[who]?.height || 1.6) / 1.6);
  for (const id of ids) {
    const O = (i) => frames[i].objects[id]; const num = (numbers[id] = { heldFrames: 0, worstGripCm: 0, worstGripAt: null, floatCmMax: 0, holds: [] });
    const holdKey = (i) => { const h = O(i)?.heldBy; return h && (h.mode === 'held' || (id === 'baby' && h.mode === 'place')) ? `${h.who}|${h.hand}` : null; };
    const handsOf = (i) => { const h = O(i).heldBy; const sides = h.hand === 'both' ? ['Left', 'Right'] : [h.hand]; return sides.map((s) => ({ s, p: frames[i].people?.[h.who]?.palms?.[s] })).filter((x) => x.p); };
    // grip: palm surface to the object surface while held (worst hand)
    const gap = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) { if (!holdKey(i)) continue; num.heldFrames++; const who = O(i).heldBy.who; let w = -Infinity; for (const { p } of handsOf(i)) { const d = surface(p, O(i), G[id]); if (d != null) w = Math.max(w, d - palmHalf(who)); } if (Number.isFinite(w)) { gap[i] = w; if (w > num.worstGripCm / 100) { num.worstGripCm = r1(w * 100); num.worstGripAt = r2(tOf(i)); } } }
    for (const [a, b] of runs(n, (i) => gap[i] > ATTACH.grip.med, 2)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, gap[i]); const h = O(a).heldBy; out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: h.who, issue: 'grip-gap', severity: sevOf(w, ATTACH.grip), value: w, measured: `${id} ${r1(w * 100)} cm off ${h.who}'s ${h.hand === 'both' ? 'hands' : h.hand.toLowerCase() + ' hand'} while carried`, threshold: `palm surface <= ${ATTACH.grip.med * 100} cm from the object (high >= ${ATTACH.grip.high * 100}; user: <= 3 cm)`, extra: { object: id } })); }
    // each hold: lag and slip
    for (const [a, b] of runs(n, (i) => !!holdKey(i) && holdKey(i) === holdKey(Math.max(0, i - 1)), Math.round(fps))) {
      const h = O(a).heldBy; const vo = [], vh = []; let moving = 0;
      for (let i = a + 1; i <= b; i++) { const ps = handsOf(i), qs = handsOf(i - 1); if (!ps.length || ps.length !== qs.length) continue; const pm = ps.reduce((s, x) => [s[0] + x.p[0] / ps.length, s[1] + x.p[1] / ps.length, s[2] + x.p[2] / ps.length], [0, 0, 0]); const qm = qs.reduce((s, x) => [s[0] + x.p[0] / qs.length, s[1] + x.p[1] / qs.length, s[2] + x.p[2] / qs.length], [0, 0, 0]); const dh = sub(pm, qm), dob = sub(O(i).p, O(i - 1).p); vh.push(dh); vo.push(dob); if (len(dh) * fps > ATTACH.lag.minSpeed) moving++; }
      const row = { who: h.who, hand: h.hand, t: [r2(tOf(a)), r2(tOf(b))] };
      if (moving > fps * 0.5) { const L = bestLagPerAxis(vh, vo, 4); row.lagFrames = L.lag; row.lagCorr = r2(L.c);
        if (L.lag !== 0 && L.c >= ATTACH.lag.corr) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: h.who, issue: 'object-lag', severity: 'high', value: L.lag, measured: `${id} follows ${h.who}'s hand ${Math.abs(L.lag)} frame(s) ${L.lag > 0 ? 'late' : 'early'} (velocity corr ${r2(L.c)})`, threshold: 'a held object moves in the same frame as the hand (lag 0)', extra: { object: id } })); }
      const gs = []; for (let i = a; i <= b; i++) if (Number.isFinite(gap[i])) gs.push(gap[i]); if (gs.length) { const s = Math.max(...gs) - Math.min(...gs); row.slipCm = r1(s * 100); if (s > ATTACH.slip.med) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: h.who, issue: 'grip-slip', severity: 'medium', value: s, measured: `${id}: palm-to-surface distance changes ${r1(s * 100)} cm during one hold`, threshold: `<= ${ATTACH.slip.med * 100} cm p-p (the object does not move in the hand)`, extra: { object: id } })); }
      num.holds.push(row);
    }
    // unheld: floating, sinking, teleport, snap after the release
    const fl = (i) => { const o = O(i); return !o.heldBy && o.support != null ? o.bottom - o.support : null; };
    for (const [a, b] of runs(n, (i) => { const v = fl(i); return v != null && v > ATTACH.float.med; }, Math.round(ATTACH.float.dur * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, fl(i)); num.floatCmMax = Math.max(num.floatCmMax, r1(w * 100)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'floating-object', severity: w >= ATTACH.float.high ? 'high' : 'medium', value: w, measured: `${id} rests ${r1(w * 100)} cm above the surface below it, not held`, threshold: `<= ${ATTACH.float.med * 100} cm above its support when put down` })); }
    for (const [a, b] of runs(n, (i) => { const v = fl(i); return v != null && v < -ATTACH.sunk.med; }, Math.round(ATTACH.float.dur * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, -fl(i)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'sunk-object', severity: 'medium', value: w, measured: `${id} bottom ${r1(w * 100)} cm below the surface it rests on`, threshold: `<= ${ATTACH.sunk.med * 100} cm` })); }
    for (let i = 1; i < n; i++) {
      const d = dist(O(i).p, O(i - 1).p);
      if (!O(i).heldBy && !O(i - 1).heldBy && d > ATTACH.teleport && !cutPair[i]) out.push(finding({ t0: tOf(i - 1), t1: tOf(i), shot: frames[i].shot, who: id, issue: 'teleport', severity: 'critical', value: d, measured: `${id} jumps ${r2(d)} m in one frame without a hand`, threshold: `< ${ATTACH.teleport} m per frame` }));
      // a snap: the object moves after the release more than its own pre-release motion carried on (3 frames at the last speed)
      if (O(i - 1).heldBy && !O(i).heldBy && i + 2 < n) { const s = dist(O(i + 2).p, O(i - 1).p); if (s > ATTACH.snap + len(sub(O(i - 1).p, O(Math.max(0, i - 2)).p)) * 3) out.push(finding({ t0: tOf(i - 1), t1: tOf(i + 2), shot: frames[i].shot, who: id, issue: 'release-snap', severity: 'medium', value: s, measured: `${id} moves ${r1(s * 100)} cm in the 2 frames after ${O(i - 1).heldBy.who} lets go`, threshold: `<= ${ATTACH.snap * 100} cm (it is already resting when released)` })); }
    }
  }
  // the carried baby: the head and the body supported
  if (frames[0].objects?.baby && frames[0].animals?.baby) {
    const hs = new Float32Array(n).fill(NaN), bs = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) { const o = frames[i].objects.baby; const h = o.heldBy; if (!h || h.mode !== 'held') continue; const P = frames[i].people?.[h.who]; if (!P) continue; const head = frames[i].animals.baby.head;
      const pts = []; for (const s of ['Left', 'Right']) { if (P.palms?.[s]) pts.push(P.palms[s]); const e = P.j?.[`${s}ForeArm`], w = P.j?.[`${s}Hand`]; if (e && w) for (const k of [0.25, 0.5, 0.75]) pts.push([e[0] + (w[0] - e[0]) * k, e[1] + (w[1] - e[1]) * k, e[2] + (w[2] - e[2]) * k]); }
      hs[i] = Math.min(...pts.map((p) => dist(p, head))); let wb = 0; for (const s of ['Left', 'Right']) { const p = P.palms?.[s]; if (p) wb = Math.max(wb, (surface(p, o, G.baby) ?? 0) - palmHalf(h.who)); } bs[i] = wb; }
    const nb = (numbers.babyCarry = { frames: hs.filter(Number.isFinite).length, headSupportCmMax: r1(Math.max(0, ...Array.from(hs).filter(Number.isFinite)) * 100), palmGapCmMax: r1(Math.max(0, ...Array.from(bs).filter(Number.isFinite)) * 100) }); void nb;
    for (const [a, b] of runs(n, (i) => hs[i] > ATTACH.babyHead.med, 2)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, hs[i]); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: frames[a].objects.baby.heldBy.who, issue: 'baby-head-unsupported', severity: w > ATTACH.babyHead.high ? 'high' : 'medium', value: w, measured: `nearest supporting forearm or palm ${r1(w * 100)} cm from the baby's head while carried`, threshold: `<= ${ATTACH.babyHead.med * 100} cm (a newborn's head and neck are always supported)` })); }
    for (const [a, b] of runs(n, (i) => bs[i] > ATTACH.babyPalm.med, 2)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, bs[i]); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: frames[a].objects.baby.heldBy.who, issue: 'baby-body-unsupported', severity: 'medium', value: w, measured: `a palm ${r1(w * 100)} cm off the swaddle while carrying`, threshold: `both palms <= ${ATTACH.babyPalm.med * 100} cm from the swaddle` })); }
  }
  return result('attachment', { findings: mergeFindings(out), numbers, notMeasured: ['Finger closure round a held object (no finger contact model): close stills.'], measured: ids.length > 0 });
}
/** best common lag of the object velocity behind the hand velocity over x, y, z */
function bestLagPerAxis(vh, vo, maxLag) {
  let best = { lag: 0, c: -2 };
  for (let L = -maxLag; L <= maxLag; L++) { let s = 0, k = 0; for (let ax = 0; ax < 3; ax++) { const a = [], b = []; for (let i = 0; i < vh.length; i++) { const j = i + L; if (j < 0 || j >= vo.length) continue; a.push(vh[i][ax]); b.push(vo[j][ax]); } const c = corrOf(a, b); if (Number.isFinite(c)) { s += c; k++; } } const c = k ? s / k : -2; if (c > best.c + 1e-9) best = { lag: L, c }; }
  return best;
}
function corrOf(x, y) { const n = x.length; if (n < 3) return NaN; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n; let s = 0, a = 0, b = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); a += (x[i] - mx) ** 2; b += (y[i] - my) ** 2; } return a > 1e-14 && b > 1e-14 ? s / Math.sqrt(a * b) : NaN; }
