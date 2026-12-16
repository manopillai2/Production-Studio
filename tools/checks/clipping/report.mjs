// Per-frame hits -> declared / undeclared -> merged findings (time ranges) -> JSON + Markdown.
import { coveredBy } from './manifest.mjs';
import { ACCESSORY } from './regions.mjs';

export const CATEGORIES = {
  cc: 'Character-to-character intersections',
  self: 'Character self-intersections',
  acc: 'Hair, hats, braids, clothing and accessory intersections',
  cs: 'Character-to-environment intersections',
  cp: 'Character-to-prop intersections',
  pp: 'Prop-to-prop and prop-to-environment intersections',
  animal: 'Animal-to-character and animal-to-environment intersections',
  hold: 'Object handling, gripping and handover intersections',
  motion: 'Walking, dancing, sitting and turning animation collisions',
  between: 'Collisions occurring during intermediate animation frames',
  spacing: 'Incorrect character spacing and movement paths',
  near: 'Camera near-plane intersections',
};
const HANDISH = /hand|forearm/;
const BODY = /torso|thigh|shin|head|upperarm/;

/** primary category and tags of one hit */
export function categorize(h, extra = {}) {
  const tags = new Set(); let main = h.cat;
  const acc = ACCESSORY.test(`${h.aMesh} ${h.bMesh}`);
  if (h.cat === 'layer') main = 'acc';
  else if (h.cat === 'self') main = acc && !HANDISH.test(h.aPart + h.bPart) ? 'acc' : 'self';
  else if (h.cat === 'ps') main = 'pp';
  else if (h.cat === 'cp') main = HANDISH.test(h.aPart) || extra.hold ? 'hold' : 'cp';
  if (acc && main !== 'acc') tags.add('acc');
  if (h.cat === 'cp' && main !== 'cp') tags.add('cp');
  if (h.cat === 'cp' && extra.hold) tags.add('hold');
  if ((h.cat === 'cc' && BODY.test(h.aPart) && BODY.test(h.bPart)) || (h.cat === 'cs' && /torso|thigh|shin/.test(h.aPart))) tags.add('spacing');
  if (extra.moving) tags.add('motion');
  if (extra.sub) tags.add('between');
  if (h.cat === 'near') main = 'near';
  return { main, tags: [...tags].filter((x) => x !== main) };
}

const symmetric = new Set(['cc', 'self', 'pp', 'animal']);
const keyOf = (h, main) => {
  // one finding per pair of owners (set pieces by name, not position); the parts are listed inside it
  let A = h.a, B = h.b === 'set' || h.b === 'ground' ? `${h.b}:${String(h.bPart).split(' @')[0]}` : h.b;
  if (h.cat === 'layer') B += `:${h.bMesh}`;
  if (symmetric.has(h.cat) && A > B) [A, B] = [B, A];
  return `${main}|${A}|${B}`;
};

/**
 * frames: [{ t, shot, sub, fov, hits: [...], moving: {ownerName: m/s} }]
 * returns { findings, declared } where findings are merged ranges of undeclared or over-depth hits.
 */
export function merge(frames, contacts, { fps, gap = 0.5 } = {}) {
  const rows = new Map(); const declared = new Map(); const dt = 1 / fps;
  const sorted = [...frames].sort((a, b) => a.t - b.t);
  for (const f of sorted) for (const h of f.hits) {
    const cov = coveredBy(contacts, h, f.t);
    if (cov && !cov.exceeds) { const k = `${cov.contact.source}#${cov.contact.idx ?? ''} ${cov.contact.reason}`; const d = declared.get(k) || declared.set(k, { contact: cov.contact, frames: 0, maxCm: 0, pairs: new Set() }).get(k); d.frames++; d.maxCm = Math.max(d.maxCm, +(h.d * 100).toFixed(1)); d.pairs.add(`${h.a} ${h.aPart} / ${h.b} ${h.bPart}`); continue; }
    const hold = contacts.some((c) => c.source === 'stage grab' && (c.a === h.a || c.a === h.b) && (c.b === h.a || c.b === h.b) && f.t > Number(c.from) - 1 && f.t < Number(c.to) + 1);
    const { main, tags } = categorize(h, { hold, moving: (f.moving?.[h.a] || 0) > 0.25 || (f.moving?.[h.b] || 0) > 0.25, sub: f.sub });
    const key = `${f.shot}|${keyOf(h, main)}`;
    const list = rows.get(key) || rows.set(key, []).get(key); let r = list.at(-1);
    if (!r || f.t - r.to > gap) list.push((r = { key: keyOf(h, main).split('|').slice(1).join('~'), shot: f.shot + 1, main, tags: new Set(), a: h.a, aPart: h.aPart, b: h.b, bPart: h.bPart, meshes: new Set(), from: f.t, to: f.t, frames: [], peak: null, exceeds: null, subOnly: true }));
    r.to = f.t; tags.forEach((x) => r.tags.add(x)); r.meshes.add(`${h.aMesh || '-'} / ${h.bMesh || '-'}`); const pk = symmetric.has(h.cat) && h.a !== h.b ? `${h.a} ${h.aPart} / ${h.b} ${h.bPart}` : `${h.aPart} / ${h.bPart}`; (r.parts ||= new Map()).set(pk, Math.max(r.parts.get(pk) || 0, h.d));
    if (!f.sub) r.subOnly = false;
    if (cov?.exceeds) r.exceeds = cov.contact;
    const fr = { t: f.t, sub: !!f.sub, d: h.d, z: h.z, fov: f.fov, inFrame: h.inFrame, p: h.p, q: h.q, pts: h.pts };
    // the label is the deepest hit's, both sides from the same hit (a symmetric pair can be hit either way round)
    r.frames.push(fr); if (!r.peak || h.d > r.peak.d) { r.peak = fr; r.a = h.a; r.b = h.b; r.aPart = h.aPart; r.bPart = h.bPart; r.peakMesh = `${h.aMesh || '-'} / ${h.bMesh || '-'}`; }
  }
  const findings = [...rows.values()].flat().map((r) => {
    const z = r.peak.z || 3; const px = (r.peak.d / (Math.max(0.05, z) * 2 * Math.tan((r.peak.fov || 40) * Math.PI / 360))) * 1080;
    const id = `s${r.shot}:${r.main}:${r.key}@${(Math.round(r.from * 4) / 4).toFixed(2)}`.replace(/\s+/g, '_');
    return { id, shot: r.shot, from: +r.from.toFixed(3), to: +(r.to + 1 / fps).toFixed(3), category: CATEGORIES[r.main], cat: r.main, tags: [...r.tags].map((x) => CATEGORIES[x]),
      a: r.a, aPart: r.aPart, b: r.b, bPart: r.bPart, parts: [...r.parts].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, d]) => `${k} ${(d * 100).toFixed(1)} cm`), meshes: [r.peakMesh, ...[...r.meshes].filter((x) => x !== r.peakMesh)].slice(0, 6), depthCm: +(r.peak.d * 100).toFixed(1), peakT: r.peak.t, peakPx1080: +px.toFixed(1),
      frames: r.frames.filter((x) => !x.sub).length, subFrames: r.frames.filter((x) => x.sub).length, subOnly: r.subOnly, inFrame: r.frames.some((x) => x.inFrame),
      exceeds: r.exceeds ? { reason: r.exceeds.reason, maxDepthCm: r.exceeds.maxDepthCm, source: r.exceeds.source } : null, _frames: r.frames };
  });
  return { findings, declared: [...declared.values()].map((d) => ({ source: d.contact.source, reason: d.contact.reason, a: d.contact.a, aPart: d.contact.aPart || '', b: d.contact.b, bPart: d.contact.bPart || '', from: d.contact.from ?? null, to: d.contact.to ?? null, maxDepthCm: d.contact.maxDepthCm, frames: d.frames, deepestCm: d.maxCm, pairs: [...d.pairs].slice(0, 8) })) };
}

/**
 * One fault, one entry: the ranges of the same pair (a figure's own parts and its clothing count as one pair; set pieces by name)
 * that follow each other with less than `gap` seconds between them, across shot cuts too, are one fault with a time range and the
 * list of its ranges. Severity, depth and still come from its worst visible range; it is visible if any range is.
 */
const RANK = { high: 3, medium: 2, low: 1, hidden: 0 };
export function group(findings, { gap = 1.0 } = {}) {
  const fam = (f) => (f.a === f.b && (f.cat === 'self' || f.cat === 'acc') ? 'own' : f.cat);
  const pairOf = (f) => { const B = f.b === 'set' || f.b === 'ground' ? `${f.b}:${String(f.bPart).split(' @')[0]}` : f.b; return symmetric.has(f.cat) || fam(f) === 'own' ? [f.a, B].sort().join('~') : `${f.a}~${B}`; };
  const open = new Map(); const faults = [];
  for (const f of [...findings].sort((x, y) => x.from - y.from)) {
    const key = `${fam(f)}|${pairOf(f)}`; let g = open.get(key);
    if (!g || f.from - g.to > gap) { g = { key, members: [] }; open.set(key, g); faults.push(g); }
    g.members.push(f); g.to = Math.max(g.to ?? -Infinity, f.to);
  }
  return faults.map((g) => {
    const m = g.members; const vis = m.filter((f) => f.visible);
    const worst = [...(vis.length ? vis : m)].sort((x, y) => (RANK[y.severity] - RANK[x.severity]) || (y.peakPx1080 - x.peakPx1080) || (y.depthCm - x.depthCm))[0];
    const shots = [...new Set(m.map((f) => f.shot))];
    const parts = new Map(); for (const f of m) for (const p of f.parts || []) { const i = p.lastIndexOf(' '); const k = p.slice(0, p.lastIndexOf(' ', i - 1)); const d = parseFloat(p.slice(p.lastIndexOf(' ', i - 1))); parts.set(k, Math.max(parts.get(k) || 0, d)); }
    const waivedAll = vis.length > 0 && vis.every((f) => f.waiver);
    return {
      id: `F:${worst.id}`, key: g.key.replace(/\s+/g, '_'), from: Math.min(...m.map((f) => f.from)), to: Math.max(...m.map((f) => f.to)), shots, category: worst.category, cat: worst.cat,
      tags: [...new Set(m.flatMap((f) => f.tags))], a: worst.a, aPart: worst.aPart, b: worst.b, bPart: worst.bPart,
      parts: [...parts].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, d]) => `${k} ${d.toFixed(1)} cm`),
      depthCm: Math.max(...m.map((f) => f.depthCm)), peakPx1080: worst.peakPx1080 ?? null, severity: vis.length ? worst.severity : 'hidden', visible: vis.length > 0,
      waived: waivedAll, still: worst.still || null, stillT: worst.stillT ?? worst.peakT,
      ranges: m.map((f) => ({ id: f.id, shot: f.shot, from: f.from, to: f.to, depthCm: f.depthCm, severity: f.severity, visible: f.visible })),
    };
  });
}

/** severity from how big the penetration looks on a 1080-line screen, its depth and how long it lasts */
export function severity(f) {
  // px: the penetration depth as it would measure on a 1920x1080 frame at the deepest visible moment
  const px = f.peakPx1080; const long = f.to - f.from >= 0.75;
  if (px >= 40 || (px >= 25 && long) || f.depthCm >= 8) return 'high';
  if (px >= 15 || (px >= 8 && long) || f.depthCm >= 4) return 'medium';
  return 'low';
}

const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
export function markdown(R) {
  const L = [];
  L.push(`# Clipping gate: episode ${R.episode}: ${R.status}`, '');
  L.push(`Server ${R.server}, build ${R.fingerprint.build}, direction ${R.fingerprint.direction}, made ${R.at}. Runtime ${R.runtimeS} s.`);
  L.push(`Frames: ${R.coverage.frames} at ${R.coverage.fps} fps (every rendered frame of ${R.coverage.duration.toFixed(2)} s) + ${R.coverage.subFrames} in-between samples (swept test: no step moves two nearby parts closer by more than ${R.coverage.deltaCm} cm).`);
  L.push(`Thresholds (cm): ${Object.entries(R.coverage.tauCm).map(([k, v]) => `${k} ${v}`).join(', ')}. Manifest: ${R.manifest.file || 'none'}${R.manifest.sha ? ` (${R.manifest.sha})` : ''}.`, '');
  if (R.failures.length) { L.push('## Why it fails', ''); for (const x of R.failures) L.push(`- ${x}`); L.push(''); }
  const table = (list, still) => {
    L.push(`| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | ${still ? 'Still' : 'Note'} |`, '|---|---|---|---|---|---|---|---|---|---|');
    list.forEach((f, i) => L.push(`| ${i + 1} | ${mmss(f.from)}-${mmss(f.to)} | ${f.shot} | ${f.a} (${f.aPart}) / ${f.b} (${f.bPart}) | ${f.depthCm} | ${f.peakPx1080} | ${f.severity} | ${f.category}${f.tags.length ? `; also: ${f.tags.join('; ')}` : ''} | ${f.visible ? 'yes' : 'no'} | ${still && f.still ? `[still](${f.still})` : ''}${f.exceeds ? ` deeper than declared (${f.exceeds.maxDepthCm} cm: ${f.exceeds.reason})` : ''}${f.waiver ? ` WAIVED: ${f.waiver.reason}` : ''} \`${f.id}\` |`));
    L.push('');
  };
  if (R.faults) {
    const fv = R.faults.filter((f) => f.visible && !f.waived);
    L.push(`## Visible faults (${fv.length}): one row per fault (the ranges of one pair that follow each other within ${R.groupGapS} s)`, '');
    L.push('| # | Time | Shots | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Ranges | Still |', '|---|---|---|---|---|---|---|---|---|---|');
    fv.forEach((f, i) => L.push(`| ${i + 1} | ${mmss(f.from)}-${mmss(f.to)} | ${f.shots.length > 1 ? `${f.shots[0]}-${f.shots.at(-1)}` : f.shots[0]} | ${f.a} (${f.aPart}) / ${f.b} (${f.bPart}) | ${f.depthCm} | ${f.peakPx1080} | ${f.severity} | ${f.category} | ${f.ranges.length} | ${f.still ? `[still](${f.still})` : ''} \`${f.id}\` |`));
    L.push('', 'The ranges of every fault are listed below (finding ids, for waivers).', '');
  }
  const vis = R.findings.filter((f) => f.visible && !f.waiver); const waived = R.findings.filter((f) => f.waiver); const hidden = R.findings.filter((f) => !f.visible);
  L.push(`## Visible ranges, not waived (${vis.length})`, ''); if (vis.length) table(vis, true); else L.push('None.', '');
  if (waived.length) { L.push(`## Waived findings (${waived.length})`, ''); table(waived, true); }
  L.push(`## Hidden from the camera (${hidden.length}): not on screen or covered by something nearer`, ''); if (hidden.length) table(hidden.slice(0, 300), false); else L.push('None.', '');
  L.push(`## Declared contacts used (${R.declared.length})`, '', '| Source | Who / what | Window (s) | Allowed (cm) | Deepest seen (cm) | Frames | Reason |', '|---|---|---|---|---|---|---|');
  for (const d of R.declared) L.push(`| ${d.source} | ${d.a}${d.aPart ? ` (${d.aPart})` : ''} / ${d.b}${d.bPart ? ` (${d.bPart})` : ''} | ${d.from ?? 'all'}-${d.to ?? 'all'} | ${d.maxDepthCm} | ${d.deepestCm} | ${d.frames} | ${d.reason} |`);
  L.push('', '## What was scanned', '', `Stage: ${R.scene.stage}. Owners: ${R.scene.owners.map((o) => `${o.name} (${o.kind})`).join(', ')}.`);
  L.push(`Meshes: ${R.scene.meshes} solid meshes; not solid and not tested: ${Object.entries(R.scene.skipped).map(([k, v]) => `${v} ${k}`).join(', ')}.`);
  if (R.blindSpots.length) { L.push('', '## Blind spots of this run', ''); for (const b of R.blindSpots) L.push(`- ${b}`); }
  return L.join('\n') + '\n';
}
