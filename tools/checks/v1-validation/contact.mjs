// PHYSICAL CONTACT: every declared touch (the stage's hand jobs: laying the baby, stroking and tucking the swaddle, hands on the
// manger rim, gifts in the hands) is classified per frame from the palm surface to the touched surface: HOVERING (> 1.5 cm off) or
// PENETRATING (> 1.5 cm in; suspected, the clipping gate confirms); contact onsets that arrive too fast; handovers between two people
// (both hands on the object together); hugs (chest gap); and UNDECLARED hands that hover next to an object (no touch, no clearance).
// Output: result() of util.mjs.
import { CONTACT } from './thresholds.mjs';
import { dist, runs, finding, mergeFindings, result, timeline, r1, r2, sevOf } from './util.mjs';
import { surface, toLocal, boxDepth } from './geom.mjs';

export function check(frames, meta) {
  const { fps, n, tOf } = timeline(frames, meta); const out = []; const numbers = {}; const G = meta.objectGeometry || {};
  if (n < 2) return result('contact', { measured: false, notMeasured: ['no frames'] });
  const kinds = meta.declaredTouchKinds || {}; const objOf = (name, i) => { const O = frames[i].objects || {}; if (O[name]) return name; const k = kinds[name]; if (k && O[k]) return k; return Object.keys(O).find((id) => name.startsWith(id)) || null; };
  const cheap = (p, o) => (o.aabb ? boxDepth(p, o.aabb[0], o.aabb[1]) : o.m && o.box ? boxDepth(toLocal(p, o.m), o.box[0], o.box[1]) : 9);
  const gapOf = (p, id, i, who) => { const o = frames[i].objects[id]; if (!o) return null; if (cheap(p, o) > 0.06) return cheap(p, o); const d = surface(p, o, G[id]); return d == null ? null : d - CONTACT.palmHalf * ((meta.people?.[who]?.height || 1.6) / 1.6); };
  let declared = 0;
  for (const id of Object.keys(meta.people || {})) {
    if (!frames[0].people?.[id]) continue; const num = (numbers[id] = { touchFrames: 0, hoverCmMax: 0, insideCmMax: 0 });
    for (const side of ['Left', 'Right']) {
      const target = new Array(n).fill(null); const gap = new Float32Array(n).fill(NaN); const w = new Float32Array(n);
      for (let i = 0; i < n; i++) { const P = frames[i].people[id]; const h = P?.holds?.find((x) => x.hand === side); if (!h) continue; w[i] = h.w; if (h.w < 0.9) continue; const ob = objOf(h.object, i); if (!ob) continue; const o = frames[i].objects[ob]; if (o.heldBy && o.heldBy.who === id && o.heldBy.mode === 'held') continue; // carrying: the attachment check owns it
        const g = gapOf(P.palms[side], ob, i, id); if (g == null) continue; target[i] = ob; gap[i] = g; num.touchFrames++; declared++; }
      for (const [a, b] of runs(n, (i) => target[i] && gap[i] > CONTACT.hover.med, 2)) { let v = 0; for (let i = a; i <= b; i++) v = Math.max(v, gap[i]); num.hoverCmMax = Math.max(num.hoverCmMax, r1(v * 100)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'contact-hover', severity: sevOf(v, CONTACT.hover), value: v, measured: `${side.toLowerCase()} palm ${r1(v * 100)} cm above the ${target[a]} during a declared touch`, threshold: `palm surface within ${CONTACT.hover.med * 100} cm of the touched surface (high >= ${CONTACT.hover.high * 100})`, extra: { object: target[a] } })); }
      for (const [a, b] of runs(n, (i) => target[i] && gap[i] < -CONTACT.inside.med, 2)) { let v = 0; for (let i = a; i <= b; i++) v = Math.max(v, -gap[i]); num.insideCmMax = Math.max(num.insideCmMax, r1(v * 100)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'contact-inside', severity: sevOf(v, CONTACT.inside), value: v, measured: `${side.toLowerCase()} palm ~${r1(v * 100)} cm inside the ${target[a]} (suspected; see the clipping gate)`, threshold: `<= ${CONTACT.inside.med * 100} cm in`, extra: { object: target[a] } })); }
      // onsets: the palm arrives slowly
      for (let i = 1; i < n; i++) if (w[i] >= 0.9 && w[i - 1] < 0.9 && target[i]) { const p = frames[i].people[id].palms[side], q = frames[i - 1].people[id].palms[side]; const v = dist(p, q) * fps; if (v > CONTACT.onsetSpeed) out.push(finding({ t0: tOf(i - 1), t1: tOf(i), shot: frames[i].shot, who: id, issue: 'contact-onset', severity: 'medium', value: v, measured: `${side.toLowerCase()} hand reaches the ${target[i]} at ${r2(v)} m/s`, threshold: `<= ${CONTACT.onsetSpeed} m/s at contact (a reach slows to ~0 at the touch)` })); }
      // undeclared: a free hand hovering next to an object it does not touch
      const near = new Array(n).fill(null); const ng = new Float32Array(n).fill(NaN);
      for (let i = 1; i < n; i++) { const P = frames[i].people[id]; if (!P?.palms?.[side]) continue; if ((P.holds || []).some((x) => x.hand === side && x.w > 0.2)) continue; if (dist(P.palms[side], frames[i - 1].people[id].palms[side]) * fps > 0.15) continue;
        for (const ob of Object.keys(frames[i].objects || {})) { const o = frames[i].objects[ob]; if (o.heldBy?.who === id) continue; const g = gapOf(P.palms[side], ob, i, id); if (g != null && g > CONTACT.nearFree.min && g < CONTACT.nearFree.max && !(ng[i] < g)) { near[i] = ob; ng[i] = g; } } }
      for (const [a, b] of runs(n, (i) => !!near[i], Math.round(CONTACT.nearFree.dur * fps))) { let v = 9; for (let i = a; i <= b; i++) v = Math.min(v, ng[i]); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'hand-hover-near', severity: 'medium', value: v, measured: `${side.toLowerCase()} hand rests ${r1(v * 100)} cm from the ${near[(a + b) >> 1]} without touching it`, threshold: `a hand near an object (${CONTACT.nearFree.min * 100}-${CONTACT.nearFree.max * 100} cm) touches it (declared) or clears it within ${CONTACT.nearFree.dur} s` })); }
    }
  }
  // handovers: an object passes from one person to another; both must hold it together for a moment
  for (const ob of Object.keys(frames[0].objects || {})) for (let i = 1; i < n; i++) {
    const a = frames[i - 1].objects[ob]?.heldBy, b = frames[i].objects[ob]?.heldBy; if (!a || !b || a.who === b.who) continue;
    const R = frames; let both = 0; for (let k = Math.max(0, i - Math.round(0.5 * fps)); k < i; k++) { const P = R[k].people[b.who]; if (!P) continue; const g = Math.min(...['Left', 'Right'].map((s) => gapOf(P.palms[s], ob, k, b.who) ?? 9)); if (g < CONTACT.handover.gap) both++; }
    const s = both / fps; (numbers.handovers ||= []).push({ object: ob, from: a.who, to: b.who, at: r2(tOf(i)), sharedS: r2(s) });
    if (s < CONTACT.handover.overlap) out.push(finding({ t0: tOf(i - 1), t1: tOf(i), shot: frames[i].shot, who: `${a.who}+${b.who}`, issue: 'handover', severity: 'high', value: s, measured: `${ob} passes from ${a.who} to ${b.who} with ${r2(s)} s of both holding it`, threshold: `both hands on it >= ${CONTACT.handover.overlap} s (no teleport between hands)` }));
  }
  // hugs (declared by the adapter: meta.hugs [{ a, b, from, to }]): chest to chest
  for (const H of meta.hugs || []) { for (const [x, y] of runs(n, (i) => { const t = tOf(i); if (t < H.from || t > H.to) return false; const A = frames[i].people[H.a], B = frames[i].people[H.b]; if (!A || !B) return false; const g = dist(A.j.Spine2, B.j.Spine2) - 0.12 * ((meta.people[H.a].height || 1.6) + (meta.people[H.b].height || 1.6)) / 2; return g > CONTACT.hug; }, 2)) out.push(finding({ t0: tOf(x), t1: tOf(y), who: `${H.a}+${H.b}`, issue: 'hug-gap', severity: 'medium', value: 0, measured: 'the chests do not meet in a declared hug', threshold: `chest gap <= ${CONTACT.hug * 100} cm` })); }
  numbers.declaredTouchFrames = declared;
  return result('contact', { findings: mergeFindings(out), numbers, notMeasured: ['Finger placement on the surface (only the palm point is measured).', 'Touches of a person\'s own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.'] });
}
