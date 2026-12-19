// CLIPPING: the clipping gate (check-clipping.mjs, every rendered frame, mesh against mesh) stays the authority and is NOT re-run here:
// its report (logs/clipping/episode-<ep>/report.json) is read and summarised with its confirmed / visible findings as time ranges,
// and its freshness. Added from the posed frames: feet, paws and hooves below the floor (the gate tests floors at 2 cm; this flags
// 1.5 cm for 2+ frames, with the time range). meta.clipping = { report, gate: { ok, problems } | null } is filled by the runner.
import { CLIP } from './thresholds.mjs';
import { runs, finding, mergeFindings, result, timeline, r1 } from './util.mjs';

export function check(frames, meta) {
  const { n, tOf } = timeline(frames, meta); const out = []; const numbers = {}; const notMeasured = [];
  const C = meta.clipping || {}; const R = C.report;
  if (!R) { out.push(finding({ t0: 0, t1: 0, who: 'film', issue: 'no-clipping-report', severity: 'high', value: 1, measured: 'no clipping gate report for this episode', threshold: 'node tools/checks/check-clipping.mjs <ep> before the delivered preview (CLAUDE.md rule 12)' })); }
  else {
    numbers.gate = { status: R.status, at: R.at, counts: R.counts || null, frames: R.coverage?.frames ?? null, fps: R.coverage?.fps ?? null, tauCm: R.coverage?.tauCm ?? null, partial: R.partial || null };
    if (R.status !== 'PASS') out.push(finding({ t0: 0, t1: 0, who: 'film', issue: 'clipping-gate', severity: 'high', value: 1, measured: `clipping gate ${R.status}: ${(R.failures || []).slice(0, 3).join('; ')}`, threshold: 'gate PASS: zero confirmed clipping' }));
    if (R.partial) out.push(finding({ t0: 0, t1: 0, who: 'film', issue: 'clipping-partial', severity: 'high', value: 1, measured: `the report covers only ${R.partial}`, threshold: 'the whole film' }));
    for (const f of R.findings || []) {
      if (f.waiver) continue;
      const sev = f.visible ? 'high' : f.severity === 'confirmed' ? 'medium' : 'low';
      out.push(finding({ t0: f.from, t1: f.to, shot: f.shot, who: f.a === f.b ? f.a : `${f.a}+${f.b}`, issue: `clip:${f.cat || 'other'}`, severity: sev, value: f.depthCm / 100, measured: `${f.aPart} / ${f.bPart} ${f.depthCm} cm${f.visible ? ' VISIBLE' : ' (hidden from the shot camera)'} (${f.id})`, threshold: `no interpenetration > gate tau (${R.coverage?.tauCm?.self ?? 1.5} cm); hidden ones are listed, not blocking` }));
    }
    numbers.waivers = (R.findings || []).filter((f) => f.waiver).length;
    if (C.gate && !C.gate.ok) for (const p of C.gate.problems.filter((x) => /stale|another version|manifest/.test(x))) out.push(finding({ t0: 0, t1: 0, who: 'film', issue: 'clipping-stale', severity: 'high', value: 1, measured: p, threshold: 'the clipping report matches this build, direction, manifest and scanner' }));
    if (!C.gate) notMeasured.push('Clipping report freshness against the served build and direction was not checked (studio server not reachable from this run); preview.mjs and release-gate.mjs check it.');
  }
  // ground penetration from the posed frames
  const sink = (who, label, hOf) => { let worst = 0; for (const [a, b] of runs(n, (i) => { const h = hOf(i); return h != null && h < -CLIP.ground.med; }, CLIP.ground.frames)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, -hOf(i)); worst = Math.max(worst, w); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who, issue: 'below-floor', severity: w >= CLIP.ground.high ? 'high' : 'medium', value: w, measured: `${label} ${r1(w * 100)} cm below the floor`, threshold: `<= ${CLIP.ground.med * 100} cm (gate floors 2 cm)` })); } return worst; };
  for (const id of Object.keys(meta.people || {})) { const P = meta.people[id]; if (!frames[0].people?.[id]) continue;
    for (const s of ['Left', 'Right']) { const w = sink(id, `${s.toLowerCase()} foot`, (i) => { const f = frames[i].people[id]; if (!f?.j?.[`${s}Foot`]) return null; const g = f.g?.[s] || [0, 0]; return Math.min(f.j[`${s}Foot`][1] - g[0] - (P.ankleY ?? 0.08), (f.j[`${s}ToeBase`]?.[1] ?? 9) - g[1] - (P.toeY ?? 0.03)); }); (numbers.belowFloorCm ||= {})[`${id}.${s}`] = r1(w * 100); } }
  for (const id of Object.keys(meta.animals || {})) { const a0 = frames[0].animals?.[id]; if (!a0) continue;
    for (const k of Object.keys(a0.feet || {})) { const w = sink(id, `${k} ${a0.species === 'cow' || a0.species === 'sheep' ? 'hoof' : 'paw'}`, (i) => { const a = frames[i].animals?.[id]; return a && a.posture !== 'lie' && a.posture !== 'curl' ? a.footH?.[k] ?? null : null; }); (numbers.belowFloorCm ||= {})[`${id}.${k}`] = r1(w * 100); } }
  notMeasured.push('Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).');
  return result('clipping', { findings: mergeFindings(out), numbers, notMeasured });
}
