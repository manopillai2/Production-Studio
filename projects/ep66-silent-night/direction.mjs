// Ep 66 "Silent Night" shot compiler (lead). Shots 1-22 from SHOTS-S1.md, 101-105 from SHOTS-S2.md,
// 106-117 recomputed from the EAST after the lead ruling on the Act 4 marks (BUILD-CONTRACT.md).
//   DRY=1 node direction.mjs    print the table and run the gates, store nothing
//   node direction.mjs          replace EPISODE 66's shots through the studio API, write shots.json
//   DRY=1 OUT=<file> RAW=<file> node direction.mjs   (v3, offline) also write the shot list (OUT) and the lens table before framing (RAW)
// v3 (PLAN-V3 4 and 8): the angels' introduction (1a Cloud Garden, 1b arrival from the meadow portal), shot 2 = MCU of Mary rocking the
// baby, 19 split on "heaven" (the ridge portal behind Glory), shot 21's new higher lens; every shot drifts or pushes 0.05-0.1 m/s;
// 0.5 s dissolves only at the act changes (48.44, 86.04, 142.5), all other transitions are cuts.
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5200'; const EP = 66; const DUR = 149.92;
const r3 = (x) => Math.round(x * 1000) / 1000;
const LINES = [12.32, 18.02, 24.02, 29.94, 36.08, 42.2, 51.54, 57.58, 63.3, 69.18, 75.18, 81.2, 106.74, 112.42, 118.28, 124.18, 131.14, 135.44];
const g = (x, y) => +(x + y).toFixed(3); // ground + offset on the path
// [n, start, end, title, from, look, fov, move {to, look2, fov2}, dof]
// shot table of PLAN-STAGING-V2.md (rework on the user's feedback)
const S = [
  ['1a', 0, 2.8, 'The Cloud Garden', [0,301.3,4.2], [0,301.0,0], 46, { to: [0,301.28,3.95] }, 0.6],
  ['1b', 2.8, 5.4, 'Out of the star-flower door', [.2,.62,.4], [5.6,2.6,2.4], 50, { to: [.35,.64,.5], look2: [3.4,1.2,1.7] }, 0.6],
  [2, 5.4, 8.2, 'Mary rocks the baby', [-.7,1.05,.75], [-2.18,.86,-.07], 32, { to: [-.88,1.04,.66] }, 0.6],
  [3, 8.2, 12.32, 'Glory walks to the awning', [-1.6,1.05,-.6], [3,1,.2], 50, null, 0.6],
  [4, 12.32, 18.02, 'Silent night, sung to us', [-1.85,.95,1.35], [1,.85,.9], 44, { to: [-1.6,.95,1.3] }, 0.6],
  [5, 18.02, 24.02, 'Walks in from the bright mouth', [-1.2,1.15,-2.2], [.6,.95,1.2], 50, null, 0.6],
  [6, 24.02, 27.2, 'Mary looks up', [.07,1,-1.57], [-2.45,.8,.45], 44, null, 0.6],
  [7, 27.2, 29.94, 'Mother and child', [.85,.95,1.33], [-2.5,.8,.35], 44, null, 0.6],
  [8, 29.94, 33.34, 'Glory sits, eyes open', [.8,.7,.05], [-2.45,.65,.35], 44, null, 0.6],
  [9, 33.34, 36.08, 'Tender lean-in', [.1,1.45,-1.5], [-2.45,.65,.5], 44, null, 0.6],
  [10, 36.08, 39.18, 'Pillow hands, yawn', [.32,.8,2.54], [-2.45,.7,.3], 46, null, 0.6],
  [11, 39.18, 42.2, 'Calm shelter', [2.4,1.45,.3], [-2.4,.75,-.2], 50, null, 0.6],
  [12, 42.2, 45.46, 'Pillow and rise', [.8,1.7,-.5], [-2.5,.6,.4], 46, null, 0.6],
  [13, 45.46, 48.44, 'Tiptoe toward us', [2.6,.95,1.2], [-1.5,.8,1.2], 44, null, 0.6],
  [14, 48.44, 51.54, 'Wave and leave', [1.9,1,.1], [-1.2,.85,1], 46, null, 0.6],
  [15, 51.54, 55.6, 'Into the sleeping camp', [17.9,4.1,-19.6], [12.4,3.8,-20.1], 40, null, 0.6],
  [16, 55.6, 57.58, 'Turns to the sleepers', [10.8,4.6,-18.6], [13.4,3.6,-21.2], 48, null, 0.6],
  [17, 57.58, 61, 'Shepherds quake', [10.3,3.95,-19.3], [13.3,3.75,-21.2], 44, null, 0.6],
  [18, 61, 63.3, 'The sight', [13.3,3.85,-22.7], [14.1,3.95,-19.3], 46, null, 0.6],
  ['19a', 63.3, 66.0, 'Glories stream from heaven', [10.9,3.4,-20.2], [14.4,4.7,-20.9], 50, { to: [11.05,3.42,-20.25] }, 0.6],
  ['19b', 66.0, 69.18, 'The door opens on heaven', [11.05,3.42,-20.25], [15.2,5.2,-20.95], 50, { to: [11.25,3.45,-20.3], look2: [16.0,5.6,-21.0] }, 0.6],
  [20, 69.18, 72.28, 'The hosts glide down', [10,3.9,-18.6], [17,5,-20], 44, { to: [10.2,3.92,-18.65] }, 0.6],
  [21, 72.28, 75.18, 'Hallelujah', [10.9,4.7,-17.9], [17.2,4.6,-20.6], 52, { to: [11.1,4.68,-18.0] }, 0.6],
  [22, 75.18, 78.34, 'Christ the Saviour, she points', [11,4.3,-17.4], [13.6,3.7,-21.4], 50, null, 0.6],
  [23, 78.34, 81.2, 'Is born', [12.3,3.45,-17.3], [13.6,3.8,-21], 44, null, 0.6],
  [24, 81.2, 86.04, 'Come and see', [10.6,3.6,-17.2], [13,3.7,-20.6], 46, { to: [10.3,3.7,-16.8] }, 0.6],
  [25, 86.04, 89, 'The star over the shelter', [10.4,4.6,-19.6], [0,3,0], 50, null, 0.6],
  [26, 89, 94.1, 'Down the path', [5,1.6,-7], [7,2.4,-12.6], 46, null, 0.6],
  [27, 94.1, 99, 'Teo yawns on the path', [2,1.3,-7.4], [6.5,1.4,-6.6], 46, null, 0.6],
  [28, 99, 102, 'Joseph beckons', [4.2,1.35,-3.6], [.2,1.1,-.8], 46, null, 0.6],
  [29, 102, 106.74, 'Glory comes in first', [-1.2,1.15,-2.2], [.2,1,1.4], 50, null, 0.6],
  [30, 106.74, 110.22, 'Visitors tiptoe in', [-1.2,1.15,-2.2], [-1.4,.9,1.6], 50, null, 0.6],
  [31, 110.22, 112.42, 'The tableau forms', [.8,1.7,-.5], [-2.5,.6,.6], 48, null, 0.6],
  [32, 112.42, 115.38, 'The baby opens his eyes', [.95,1,.55], [-2.3,.7,.5], 44, null, 0.6],
  [33, 115.38, 118.28, 'Pure light', [.55,1.3,-.95], [-2.4,.65,.55], 46, null, 0.6],
  [34, 118.28, 121.02, 'Radiant beams', [.55,.7,2.05], [-2.3,.75,.5], 44, null, 0.6],
  [35, 121.02, 124.18, 'First smile', [.95,1,.3], [-2.1,.6,.45], 44, { to: [.75,.98,.35] }, 0.6],
  [36, 124.18, 126.32, 'Teo points to the dawn', [.41,1,2.27], [-2.5,.85,.75], 48, null, 0.6],
  [37, 126.32, 129.98, 'The dawn through the mouth', [-1.2,1.15,-2.2], [-.2,1.1,1.9], 52, null, 0.6],
  [38, 129.98, 133.06, 'Ama lays the fleece', [.85,.75,1.33], [-2.3,.65,.6], 44, null, 0.6],
  [39, 133.06, 135.44, 'Mary thanks Ama', [.95,1,.55], [-2.4,.7,.4], 44, null, 0.6],
  [40, 135.44, 138.74, 'Wings open, Teo waves', [1.35,1.05,1.78], [-2.5,.85,.9], 50, null, 0.6],
  [41, 138.74, 142.5, 'Glory sits, Teo leans', [.41,.9,2.27], [-2.6,.6,1.2], 44, null, 0.6],
  [42, 142.5, 146, 'The baby asleep', [.95,.85,.55], [-2.05,.55,.4], 44, { to: [.7,.83,.55] }, 0.6],
  [43, 146, DUR, 'Everyone asleep at dawn', [.55,.75,2.05], [-2.6,.6,1.3], 44, { to: [2.4,1.4,1.4], look2: [-2.3,.8,.6], fov2: 50 }, 0.6],
];
// base light per act (PLAN-C); the stage lays lightingAt(t) from Silent66Lights over it
const P = (hi, si, bg, vig, bloom, th) => ({ preset: 'day', cine: { hemi: { sky: '#E6EBFF', ground: '#D2CEE0', i: hi }, sun: { color: '#F4F6FF', i: si, pos: [0.3, 0.45, 0.8] }, rim: { color: '#E4EAFF', i: 1.0 }, env: 0.3, bg }, grade: { exposure: 1.02, sat: 1.12, contrast: 1.04, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: vig, bloom, threshold: th } });
const NIGHT = P(0.52, 1.35, '#4252B4', 0.2, 0.18, 0.9);
const DAWN = P(0.68, 1.35, '#6A7AD4', 0.16, 0.14, 0.92);
// framing.json (frame.mjs): lens aim and zoom measured from the subjects' heads; moves keep a slight push-in
const FR = fs.existsSync(new URL('framing.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('framing.json', import.meta.url), 'utf8')) : {};
if (process.env.RAW) fs.writeFileSync(process.env.RAW, JSON.stringify(S.map(([n, a, b, title, from, look, fov]) => ({ title: `${n} ${title}`, start_override: a, end_override: b, camera: { toy: { from, look, fov } } })), null, 1));
for (const r of S) { const f = FR[r[0]]; if (!f) continue; [r[4], r[5], r[6]] = [f.from, f.look, f.fov]; r[7] = r[2] - r[1] > 3 ? { fov2: +(f.fov * 0.93).toFixed(1) } : null; }
// lullaby pacing: a shot without its own lens move pushes in gently, 0.06 m/s, never closer than 1.1 m to the look point
for (const r of S) { if (r[7]?.to) continue; const [from, look] = [r[4], r[5]]; const d = Math.hypot(...look.map((v, i) => v - from[i])); const go = Math.min(0.06 * (r[2] - r[1]), Math.max(0, d - 1.1)); r[7] = { ...(r[7] || {}), to: from.map((v, i) => +(v + (look[i] - v) * go / d).toFixed(3)) }; }
const DISSOLVE = [48.44, 86.04, 142.5];
const shots = S.map(([n, a, b, title, from, look, fov, mv, dof]) => {
  let li = LINES.findLastIndex((s) => s <= a + 0.05); if (li < 0) li = 0;
  let lj = LINES.findLastIndex((s) => s < b - 0.05); if (lj < li) lj = li;
  const toy = { from, look, fov, ...(mv && { to: mv.to || from, look2: mv.look2 || look, fov2: mv.fov2 || fov }) };
  const close = Math.hypot(look[0] - from[0], look[2] - from[2]) < 4 || a >= 106.74;
  return { title: `${n} ${title}`, line_from: li, line_to: lj, start_override: r3(a), end_override: r3(b),
    setting: { silent66: true, motionVersion: 'v2', motionKey: 'ep66-silent-night' }, actors: [],
    camera: { toy, ...(dof && { dof }), transition: DISSOLVE.some((x) => Math.abs(x - a) < 0.01) ? 'dissolve' : 'cut', ...(DISSOLVE.some((x) => Math.abs(x - a) < 0.01) && { transitionSeconds: 0.5 }) },
    lighting: { ...(a >= 124.18 ? DAWN : NIGHT), hq: close ? { ao: 0.35, aoR: 0.2, env: false } : { ao: 0.5, aoR: 0.45, env: false } } };
});
const bad = [];
shots.forEach((s, i) => {
  const d = s.end_override - s.start_override; if (d < 1.69) bad.push(`short ${s.title} ${d.toFixed(2)}`);
  if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`);
});
if (shots[0].start_override !== 0 || Math.abs(shots.at(-1).end_override - DUR) > 0.01) bad.push('song not covered');
console.log(shots.map((s) => `${s.title.padEnd(40)} ${s.start_override.toFixed(2).padStart(7)}-${s.end_override.toFixed(2).padStart(7)} lines ${s.line_from}-${s.line_to}`).join('\n'));
console.log(`${shots.length} shots`); if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(shots, null, 1));
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| last ends', got.at(-1)?.end_override);
