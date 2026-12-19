// V1 VALIDATION: the eight automatic checks of the delivered-preview pipeline (user, ep 61 v2 feedback item 8, 17 Dec 2026):
// natural movement, foot sliding, clipping, object attachment, eye tracking, animal behaviour, facial expressions, physical contact.
// validate(frames, meta) runs them all on frames in the format of README.md and returns { status, areas[], summary }.
// Each area: { area, status PASS|WARN|FAIL|NOT-MEASURED|ERROR, counts, numbers, findings[{ from, to, at 'm:ss.s-m:ss.s', shot, who,
// issue, severity, value, measured, threshold }], notMeasured[], summary }.
import * as movement from './movement.mjs';
import * as feet from './foot-sliding.mjs';
import * as clipping from './clipping.mjs';
import * as attachment from './attachment.mjs';
import * as gaze from './gaze.mjs';
import * as animals from './animals.mjs';
import * as faces from './faces.mjs';
import * as contact from './contact.mjs';

export const AREAS = [['movement', movement], ['foot-sliding', feet], ['clipping', clipping], ['attachment', attachment], ['gaze', gaze], ['animals', animals], ['faces', faces], ['contact', contact]];

export function validate(frames, meta, { only = null } = {}) {
  const areas = [];
  for (const [name, mod] of AREAS) {
    if (only && !only.includes(name)) continue; const t0 = Date.now();
    try { const r = mod.check(frames, meta); r.ms = Date.now() - t0; areas.push(r); }
    catch (e) { areas.push({ area: name, status: 'ERROR', counts: {}, numbers: {}, findings: [], notMeasured: [], summary: `${name}: ERROR ${e.message}`, error: String(e.stack || e).slice(0, 2000) }); }
  }
  const st = areas.map((a) => a.status);
  const status = st.includes('ERROR') || st.includes('FAIL') ? 'FAIL' : st.includes('WARN') ? 'WARN' : 'PASS';
  const counts = { critical: 0, high: 0, medium: 0, low: 0 }; for (const a of areas) for (const k of Object.keys(counts)) counts[k] += a.counts?.[k] || 0;
  return { status, counts, areas, summary: { status, counts, areas: Object.fromEntries(areas.map((a) => [a.area, { status: a.status, counts: a.counts, line: a.summary }])) } };
}
