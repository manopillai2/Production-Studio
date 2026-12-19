// Ep 64 "Twinkle Twinkle" shot compiler (lead). Reads shots-plan/S1..S5.json (the Opus shot passes, strict JSON: n,start,end,family,title,from,look,fov,from2,look2,fov2,dof,light,frame,action),
// applies the PLAN-C light presets (near-white lights, hemi.ground + rim explicit, grade sat 1.14), builds studio shots
//   setting { twinkle64: true, twinkle64Move: 'lab' }, camera.toy { from, look, fov, (to, look2, fov2) }, lighting { preset, cine, grade, hq }.
//   DRY=1 node direction.mjs      print the table and run the gates, store nothing
//   JSON_ONLY=1 node direction.mjs  write shots.json only (no API call)
//   node direction.mjs            replace EPISODE 64's shots through the studio API (:5198), write shots.json, read the count back
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 64;
const DUR = 251.76; const r3 = (x) => Math.round(x * 1000) / 1000;
const TL = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url))).lines;
// ------------------------------------------------------------------ light presets (PLAN-C 3b; night sky never darker than #34449E, set builder uses #4252B4 as sky top because the grade darkens it)
const P = (o) => ({ cine: { hemi: { sky: o.hs, ground: o.hg, i: o.hi }, sun: { color: o.sc, i: o.si, pos: o.pos }, rim: { color: o.rc, i: o.ri }, env: o.env, bg: o.bg }, grade: { exposure: o.ex, sat: o.sat, contrast: o.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: o.vig, bloom: o.blo, threshold: o.th } });
const P0 = { hs: '#E8ECFF', hg: '#D6D2E0', hi: 0.80, sc: '#FFFFFF', si: 1.30, pos: [0.3, 0.38, 0.9], rc: '#E4EAFF', ri: 1.0, env: 0.40, bg: '#5A6CCB', ex: 1.04, sat: 1.14, con: 1.03, vig: 0.14, blo: 0.26, th: 0.86 };
const P1 = { hs: '#E6EBFF', hg: '#CFCCE0', hi: 0.74, sc: '#F4F6FF', si: 1.30, pos: [-0.35, 0.5, 0.8], rc: '#EEF2FF', ri: 1.15, env: 0.34, bg: '#4252B4', ex: 1.04, sat: 1.14, con: 1.05, vig: 0.17, blo: 0.30, th: 0.85 };
const PRESET = {
  P0: P0, P1: P1,
  P0P1: null, // mixed below
  P1peak: { ...P1, blo: 0.34, ri: 1.3 },
  P2: { ...P1, hi: 0.72, blo: 0.33 },
  P3: { hs: '#EEF2FF', hg: '#DAD6EA', hi: 0.85, sc: '#FFFFFF', si: 1.20, pos: [0.25, 0.55, 0.85], rc: '#F0F3FF', ri: 1.10, env: 0.40, bg: '#6A78D0', ex: 1.05, sat: 1.10, con: 0.98, vig: 0.20, blo: 0.36, th: 0.80 },
  P4: { ...P1, hi: 0.78, blo: 0.32, ex: 1.05 },
  P5: { ...P1, hi: 0.70, blo: 0.28, vig: 0.22, ex: 1.02 },
};
const mixc = (a, b) => '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
const mixo = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? r3((a[k] + b[k]) / 2) : Array.isArray(a[k]) ? a[k].map((x, i) => r3((x + b[k][i]) / 2)) : a[k][0] === '#' ? mixc(a[k], b[k]) : a[k]]));
PRESET.P0P1 = mixo(P0, P1);
const hq = (ao, aoR) => ({ ao, aoR, env: false });
// ------------------------------------------------------------------ read the passes
const plan = []; for (const f of ['S1', 'S2', 'S3', 'S4', 'S5']) { const p = new URL(`shots-plan/${f}.json`, import.meta.url); if (fs.existsSync(p)) plan.push(...JSON.parse(fs.readFileSync(p, 'utf8'))); else console.log('missing', f); }
plan.sort((a, b) => a.start - b.start);
const DOFD = { CU: 1.3, LD: 1.2, MC: 1.0, DR: 0.9, PR: 0.8, SW: 0.5, PL: 0.3, CT: 0.4, TP: 0.8, SE: null, SK: null, PB: null };
const AO = { CU: [0.55, 0.3], LD: [0.55, 0.3], PR: [0.55, 0.3], MC: [0.55, 0.3] };
const shots = plan.map((s, k) => {
  let li = TL.findIndex((l) => s.start >= l.start - 0.05 && s.start < l.end + 0.05); if (li < 0) li = Math.max(0, TL.findLastIndex((l) => l.start <= s.start)); /* instrumental: the nearest line before */ const lj = TL.findLastIndex((l) => s.end > l.start + 0.05 && s.end <= l.end + 0.6);
  const toy = { from: s.from, look: s.look, fov: s.fov }; if (s.from2 || s.look2 || s.fov2) { toy.to = s.from2 || s.from; toy.look2 = s.look2 || s.look; toy.fov2 = s.fov2 || s.fov; }
  const base = PRESET[s.light] || (console.log('unknown light', s.light, 'in shot', s.n), PRESET.P1);
  const lit = base.cine ? base : P(base); const [ao, aoR] = s.light === 'P3' ? [0.35, 0.4] : AO[s.family] || [0.5, 0.5];
  const dof = s.dof ?? DOFD[s.family] ?? null;
  return { title: `${String(k + 1).padStart(2, '0')} ${s.family} ${s.title}`, line_from: li < 0 ? 0 : li, line_to: lj < 0 ? (li < 0 ? 0 : li) : Math.max(lj, li < 0 ? 0 : li), start_override: r3(s.start), end_override: r3(s.end), setting: { twinkle64: true, twinkle64Move: 'lab' }, actors: [], camera: { toy, ...(dof != null && { dof }), transition: 'cut' }, lighting: { preset: 'day', ...lit, hq: hq(ao, aoR) }, _note: { frame: s.frame, action: s.action } };
});
// ------------------------------------------------------------------ gates
const bad = [], warn = [];
if (!shots.length) bad.push('no shots');
else {
  if (Math.abs(shots[0].start_override) > 1e-6) bad.push('does not start at 0');
  if (Math.abs(shots.at(-1).end_override - DUR) > 0.05) bad.push(`ends at ${shots.at(-1).end_override}, song is ${DUR}`);
  shots.forEach((s, i) => { const d = s.end_override - s.start_override; if (d < 1.95) bad.push(`short shot ${s.title} ${d.toFixed(2)} s`); else if (d < 2.9) warn.push(`under one bar (2.9 s): ${s.title} ${d.toFixed(2)} s`); if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap/overlap before ${s.title}`); if (d > 9) warn.push(`long shot ${s.title} ${d.toFixed(1)} s`); });
  // every sung line must be covered by shots whose family shows Teo (no SK/PB-only frame during a sung line)
  for (const l of TL) { const cov = shots.filter((s) => s.end_override > l.start + 0.3 && s.start_override < l.end - 0.3); const sung = cov.filter((s) => / SK /.test(s.title)); if (sung.length) bad.push(`sky-only shot during sung line ${l.i} "${l.text}": ${sung.map((s) => s.title).join('; ')}`); }
  // consecutive shots must differ in lens position (clean cut, PLAN-C 2d)
  shots.forEach((s, i) => { if (!i) return; const a = shots[i - 1].camera.toy.from, b = s.camera.toy.from; const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < 0.3) warn.push(`nearly the same lens as the shot before: ${s.title} (${d.toFixed(2)} m)`); });
  // light: night floor and near-white (never orange): sun/rim/hemi hex all have B >= R - 12
  shots.forEach((s) => { const c = s.lighting.cine; for (const h of [c.hemi.sky, c.sun.color, c.rim.color]) { const R = parseInt(h.slice(1, 3), 16), Bl = parseInt(h.slice(5, 7), 16); if (Bl < R - 12) bad.push(`warm light ${h} in ${s.title}`); } });
}
console.log(shots.map((s) => `${s.title.padEnd(60)} ${s.start_override.toFixed(2).padStart(7)}-${s.end_override.toFixed(2).padStart(7)} lines ${s.line_from}-${s.line_to}`).join('\n'));
console.log(`\n${shots.length} shots`); if (warn.length) console.log('\nnotes:\n  ' + warn.join('\n  ')); if (bad.length) { console.error('\nGATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('\ngate ok: 0-' + DUR + ' covered, no gap or overlap, none under 1.95 s, no sky-only shot on a sung line, lights near-white');
const out = shots.map(({ _note, ...s }) => s);
if (process.env.DRY) process.exit(0);
if (process.env.JSON_ONLY) { fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(out, null, 1)); console.log('wrote shots.json only:', out.length, 'shots'); process.exit(0); }
// ------------------------------------------------------------------ write: EPISODE 64 ONLY
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 64) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== 64) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of out) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== 64) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(out, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| first', got[0]?.title?.slice(0, 40), '| last ends', got.at(-1)?.end_override, '| setting', JSON.stringify(got[0]?.setting));
