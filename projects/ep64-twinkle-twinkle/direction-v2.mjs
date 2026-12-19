// Ep 64 v2 "Granny Rose's Lamplight Walk" shot compiler. Copy of direction.mjs, v1 stays frozen (shots-v1.json).
// Reads shots-plan-v2/A1..A5.json (n,start,end,family,title,cast,from,look,fov,from2,look2,fov2,dof,light,action), PLAN-V2 sections 8-9.
//   DRY=1 node direction-v2.mjs        print table + gates, store nothing (writes nothing)
//   JSON_ONLY=1 node direction-v2.mjs  write shots-v2.json only (no API call)
//   STUDIO_URL=http://localhost:5200 node direction-v2.mjs   replace EPISODE 64's shots through the studio API, write shots.json + shots-v2.json, read the count back
//   NOSNAP=1 disables the 0.737 s beat snap.
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5200'; const EP = 64;
const DUR = 251.76, BEAT = 0.737; const r3 = (x) => Math.round(x * 1000) / 1000;
const TL = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url))).lines;
const WORDS = JSON.parse(fs.readFileSync(new URL('music/words.json', import.meta.url))).words || [];
// ------------------------------------------------------------------ PLAN-V2 section 9 light presets (near-white; colour from sky + surfaces; night = darker hemisphere)
const MOONDIR = [-0.575, 0.358, -0.735]; // moon N38W el21 as a direction toward the light (x east, y up, z south)
const P = (o) => ({ cine: { hemi: { sky: o.hs, ground: o.hg, i: o.hi }, sun: { color: o.sc, i: o.si, pos: o.pos }, rim: { color: o.rc, i: o.ri }, env: o.env, bg: o.bg }, grade: { exposure: o.ex, sat: o.sat, contrast: o.con, temp: 0, shadows: '#121838', highlights: '#ffffff', vignette: o.vig, bloom: o.blo, threshold: o.th },
  night: { dome: { top: '#141A4F', mid: '#24307F', horizon: '#4A4CA4', glow: '#8C7CCB', glowI: 0.45 }, stars: o.stars, milky: o.milky, heroStar: o.hero, moon: o.moon, skyGlowRim: { color: '#D8E2FF', i: 0.35 } } });
const N0 = { hs: '#9AA6EE', hg: '#353C78', hi: 0.42, sc: '#E9EEFF', si: 0.32, pos: [0.3, 0.5, 0.8], rc: '#C8D4FF', ri: 1.0, env: 0.30, bg: '#24307F', ex: 1.0, sat: 1.16, con: 1.06, vig: 0.16, blo: 0.40, th: 0.72, stars: 1500, milky: 0.35, hero: 0.35, moon: 0 };
const N1 = { ...N0, blo: 0.44, milky: 0.45, stars: 2600 };
const N2 = { ...N1, stars: 2600, hi: 0.45, sc: '#E4EBFF', si: 0.75, pos: MOONDIR, moon: 1.0 };
const N3 = { ...N2, si: 0.6, blo: 0.46 };
const N4 = { ...N3, hs: '#A6ACF2', hi: 0.48, blo: 0.46 };
const N5 = { ...N4, hs: '#9AA6EE', milky: 0.65, stars: 3000, hero: 1.2, hi: 0.48 };
const N6 = { ...N5, ex: 0.98, blo: 0.40, hi: 0.45 };
const mixc = (a, b) => '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
const mixo = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? r3((a[k] + b[k]) / 2) : Array.isArray(a[k]) ? a[k].map((x, i) => r3((x + b[k][i]) / 2)) : typeof a[k] === 'string' && a[k][0] === '#' ? mixc(a[k], b[k]) : a[k]]));
const PRESET = { N0, N1, N2, N3, N4, N5, N6,
  N0N1: mixo(N0, N1), N1N2: mixo(N1, N2), N2N3: mixo(N2, N3), N3N4: mixo(N3, N4), N4N5: mixo(N4, N5),
  N3peak: { ...N3, blo: 0.52 }, N4swell: { ...N4, hi: 0.51, blo: 0.50, hs: '#B0B5F6' }, N4beam: { ...N4, blo: 0.48 }, N5peak: { ...N5, hi: 0.53, blo: 0.50 } };
// ------------------------------------------------------------------ read the passes
const plan = []; for (const f of ['A1', 'A2', 'A3', 'A4', 'A5']) { const p = new URL(`shots-plan-v2/${f}.json`, import.meta.url); if (fs.existsSync(p)) plan.push(...JSON.parse(fs.readFileSync(p, 'utf8'))); else console.log('missing', f); }
plan.sort((a, b) => a.start - b.start);
// ------------------------------------------------------------------ beat snap: cut points to the 0.737 s grid, only where no sung/word boundary is within 0.04 s and the move is <= 0.14 s
const anchors = []; for (const w of WORDS) { anchors.push(w.start, w.end); } for (const l of TL) anchors.push(l.start, l.end);
const snapped = [];
if (!process.env.NOSNAP) for (let i = 1; i < plan.length; i++) {
  const b = plan[i].start; const g = Math.round(b / BEAT) * BEAT; const d = Math.abs(g - b);
  if (d > 0.14 || d < 0.005) continue; if (anchors.some((a) => Math.abs(a - b) < 0.04)) continue;
  // keep event times inside the shots: do not move a cut across a word start
  const lo = Math.min(b, g), hi = Math.max(b, g); if (WORDS.some((w) => w.start > lo - 0.02 && w.start < hi + 0.02)) continue;
  if (plan[i].end - g < 2.0 || g - plan[i - 1].start < 2.0) continue;
  snapped.push(`shot ${plan[i - 1].n}|${plan[i].n}: ${b} -> ${r3(g)}`); plan[i].start = r3(g); plan[i - 1].end = r3(g);
}
const shots = plan.map((s, k) => {
  let li = TL.findIndex((l) => s.start >= l.start - 0.05 && s.start < l.end + 0.05); if (li < 0) li = Math.max(0, TL.findLastIndex((l) => l.start <= s.start)); const lj = TL.findLastIndex((l) => s.end > l.start + 0.05 && s.end <= l.end + 0.6);
  const toy = { from: s.from, look: s.look, fov: s.fov };
  if (s.from2 || s.look2 || s.fov2) { toy.to = s.from2 || s.from; toy.look2 = s.look2 || s.look; toy.fov2 = s.fov2 || s.fov; }
  else { // every shot gets a small move (PLAN-V2 camera plan): ~4% push toward the look point, at most 0.15 m
    const v = [0, 1, 2].map((i) => s.look[i] - s.from[i]); const L = Math.hypot(...v); const m = Math.min(0.15, 0.04 * L);
    toy.to = s.from.map((x, i) => r3(x + (v[i] / L) * m)); toy.look2 = s.look; toy.fov2 = s.fov;
  }
  const base = PRESET[s.light] || (console.log('unknown light', s.light, 'in shot', s.n), PRESET.N1); const lit = P(base);
  return { title: `${String(s.n).padStart(2, '0')} ${s.family} ${s.title}`, line_from: li < 0 ? 0 : li, line_to: lj < 0 ? Math.max(li, 0) : Math.max(lj, li, 0), start_override: r3(s.start), end_override: r3(s.end), setting: { twinkle64v2: true, twinkle64Move: 'lab' }, actors: [], camera: { toy, dof: s.dof ?? 0.25, transition: s.n === 30 ? 'bloom' : 'cut' }, lighting: { preset: 'night', ...lit, preset_id: s.light, hq: { ao: 0.5, aoR: 0.5, env: false } }, cast: s.cast, _note: { action: s.action } };
});
// ------------------------------------------------------------------ gates
const bad = [], warn = [];
if (shots.length !== 47) warn.push(`${shots.length} shots, PLAN-V2 lists 47`);
if (!shots.length) bad.push('no shots');
else {
  if (Math.abs(shots[0].start_override) > 1e-6) bad.push('does not start at 0');
  if (Math.abs(shots.at(-1).end_override - DUR) > 0.05) bad.push(`ends at ${shots.at(-1).end_override}, song is ${DUR}`);
  shots.forEach((s, i) => { const d = s.end_override - s.start_override; if (d < 1.95) bad.push(`short shot ${s.title} ${d.toFixed(2)} s`); else if (d < 2.9) warn.push(`under one bar (2.9 s): ${s.title} ${d.toFixed(2)} s`); if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap/overlap before ${s.title}`); if (d > 9) warn.push(`long shot ${s.title} ${d.toFixed(1)} s`); });
  // every sung stretch needs Teo in the frame (cast T) and no sky-only shot
  for (const l of TL) { const cov = shots.filter((s) => s.end_override > l.start + 0.3 && s.start_override < l.end - 0.3); for (const s of cov) { if (!s.cast.includes('T')) bad.push(`Teo not in frame during sung line ${l.i} "${l.text}": ${s.title}`); if (/ SK/.test(s.title)) bad.push(`sky-only shot during sung line ${l.i}: ${s.title}`); } }
  shots.forEach((s, i) => { if (!i) return; const a = shots[i - 1].camera.toy.to || shots[i - 1].camera.toy.from, b = s.camera.toy.from; const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < 0.3) warn.push(`nearly the same lens as the shot before: ${s.title} (${d.toFixed(2)} m)`); });
  shots.forEach((s) => { const t = s.camera.toy; if (t.from[1] < 0.25) warn.push(`lens very low: ${s.title}`); const c = s.lighting.cine; for (const h of [c.hemi.sky, c.sun.color, c.rim.color]) { const R = parseInt(h.slice(1, 3), 16), Bl = parseInt(h.slice(5, 7), 16); if (Bl < R - 12) bad.push(`warm light ${h} in ${s.title}`); } });
  // lens never closer than 1.5 m to the Teo mark of the act is a stills job; here only flag lenses inside a hero object box (houses are z>2.4 for x -13..11.2)
  shots.forEach((s) => { for (const p of [s.camera.toy.from, s.camera.toy.to]) if (p[2] > 2.4 && p[1] < 2.4 && p[0] > -13 && p[0] < 11.2) warn.push(`lens inside the house row (z>2.4): ${s.title} ${p}`); });
}
console.log(shots.map((s) => `${s.title.padEnd(62)} ${s.start_override.toFixed(2).padStart(7)}-${s.end_override.toFixed(2).padStart(7)} lines ${s.line_from}-${s.line_to} ${s.cast.join('')} ${s.lighting.preset_id}`).join('\n'));
console.log(`\n${shots.length} shots; beat-snapped ${snapped.length} cuts`); if (snapped.length) console.log('  ' + snapped.join('\n  ')); if (warn.length) console.log('\nnotes:\n  ' + warn.join('\n  ')); if (bad.length) { console.error('\nGATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('\ngate ok: 0-' + DUR + ' covered, no gap or overlap, none under 1.95 s, Teo in frame on every sung line, no sky-only shot on a sung line, lights near-white');
const out = shots.map(({ _note, cast, ...s }) => ({ ...s, _cast: cast.join('') }));
if (process.env.DRY) process.exit(0);
if (process.env.JSON_ONLY) { fs.writeFileSync(new URL('shots-v2.json', import.meta.url), JSON.stringify(out, null, 1)); console.log('wrote shots-v2.json only:', out.length, 'shots'); process.exit(0); }
// ------------------------------------------------------------------ write: EPISODE 64 ONLY
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 64) throw new Error(`refusing: got episode ${ep.id}`);
if (!fs.existsSync(new URL('shots-v1.json', import.meta.url))) throw new Error('refusing: shots-v1.json (the v1 backup) is missing');
for (const o of ep.scene_shots || []) { if (o.episode_id !== 64) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of out) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== 64) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots-v2.json', import.meta.url), JSON.stringify(out, null, 1)); fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(out, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| first', got[0]?.title?.slice(0, 40), '| last ends', got.at(-1)?.end_override, '| setting', JSON.stringify(got[0]?.setting));
