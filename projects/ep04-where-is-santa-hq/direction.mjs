// "Where Is Santa? V5 Studio Quality" (episode 4, "Peekaboo Valley"): 53 shots, cameras and light per PLAN.md section 6, PLAN-C-CAMERA-LIGHT.md.
// Stage: setting.santa7 (new opt-in stage, not yet in SceneEngine). Render tier: look.hq + per-shot lighting.hq.
// usage:  node projects/ep04-where-is-santa-hq/direction.mjs --dry     (prints the validation table, writes shots-dry.json, touches nothing else)
//         node projects/ep04-where-is-santa-hq/direction.mjs           (REAL: clears episode 4's shots and writes the 53 shots; server on 5175)
// Everything is a pure function of the shot time (no randomness). Assumptions and adjusted plan rows: DIRECTION-NOTES.md.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const EP = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')).episode;           // 4
const T = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8'));
const BEATS = JSON.parse(fs.readFileSync(path.join(DIR, 'music/beats.json'), 'utf8')).beats;
const ACC = JSON.parse(fs.readFileSync(path.join(DIR, 'music/accents.json'), 'utf8'));
const DRY = process.argv.includes('--dry');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${m} ${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000; const r3 = (v) => v.map(r2);
const D2R = Math.PI / 180; const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (x) => { const c = clamp(x, 0, 1); return c * c * c * (c * (c * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k; const lerpV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = (a, b, k) => '#' + hex2(a).map((v, i) => Math.round(lerp(v, hex2(b)[i], k)).toString(16).padStart(2, '0')).join('');

// ================= LIGHT: PLAN-C "Light story" table, one record per section =================
// key {c, i, el}; hemi {sky, ground, i}; rim {c, i}; grade {exposure, sat, contrast, temp, shadows, highlights, bloom, threshold, vignette}
// Cells the plan leaves blank ("as S0", "-") are filled from the neighbour; see DIRECTION-NOTES.md.
const SKYG = { sky: '#CFE5FF', ground: '#EEF2F8' };
const G0 = { exposure: 1.10, sat: 1.04, contrast: 1.04, temp: -0.15, shadows: '#2B4A7A', highlights: '#FFF8EE', bloom: 0.18, threshold: 0.92, vignette: 0.18 };
const SEC = {
  S0: { key: ['#FFF3E2', 2.4, 38], hemi: { ...SKYG, i: 0.95 }, rim: ['#FFFFFF', 0.8], grade: { ...G0 } },
  C1: { key: ['#FFF3E2', 2.4, 38], hemi: { ...SKYG, i: 0.95 }, rim: ['#FFFFFF', 0.8], grade: { ...G0, temp: -0.10 } },
  V1: { key: ['#FFF0D8', 2.5, 20], hemi: { sky: '#C4DCF8', ground: '#EEF2F8', i: 0.75 }, rim: ['#FFFFFF', 0.6], grade: { ...G0, contrast: 1.08, temp: -0.10, shadows: '#34588F', bloom: 0.16, threshold: 0.93 } },
  C2: { key: ['#FFF1DC', 2.5, 32], hemi: { ...SKYG, i: 0.90 }, rim: ['#FFFFFF', 0.8], grade: { ...G0, exposure: 1.12, sat: 1.06, temp: 0 } },
  V2: { key: ['#FFF4E6', 2.4, 30], hemi: { sky: '#DDEBFF', ground: '#EEF2F8', i: 0.90 }, rim: ['#FFFFFF', 1.2], grade: { ...G0, exposure: 1.12, sat: 1.08, temp: 0 } },
  C3: { key: ['#FFF6EA', 2.6, 40], hemi: { ...SKYG, i: 1.00 }, rim: ['#FFFFFF', 0.9], grade: { ...G0, exposure: 1.14, sat: 1.07, temp: 0, bloom: 0.20 } },
  V3: { key: ['#FFE9C8', 2.3, 26], hemi: { sky: '#D6E4F7', ground: '#EEF2F8', i: 1.00 }, rim: ['#FFE2B0', 1.4], grade: { ...G0, exposure: 1.13, sat: 1.07, temp: 0.10, highlights: '#FFF0DA', bloom: 0.20 } },
  C4: { key: ['#FFDDAA', 2.4, 22], hemi: { sky: '#D9E2F5', ground: '#F6EBDD', i: 0.90 }, rim: ['#FFD49A', 1.2], grade: { exposure: 1.13, sat: 1.08, contrast: 1.05, temp: 0.20, shadows: '#3A4C86', highlights: '#FFF0DC', bloom: 0.24, threshold: 0.90, vignette: 0.18 } },
  V4: { key: ['#FFD8A8', 2.0, 24], hemi: { sky: '#D9E2F5', ground: '#F6EBDD', i: 1.10 }, rim: ['#FFD49A', 0.9], grade: { exposure: 1.13, sat: 1.08, contrast: 1.05, temp: 0.20, shadows: '#3A4C86', highlights: '#FFF0DC', bloom: 0.24, threshold: 0.90, vignette: 0.18 } },
  C5: { key: ['#FFC98C', 2.2, 14], hemi: { sky: '#C9D6F2', ground: '#F5E3CF', i: 0.95 }, rim: ['#FFB872', 1.4], grade: { exposure: 1.14, sat: 1.10, contrast: 1.05, temp: 0.35, shadows: '#3E3F7E', highlights: '#FFE9CC', bloom: 0.28, threshold: 0.88, vignette: 0.18 } },
  BR: { key: ['#FFB884', 2.0, 10], hemi: { sky: '#B9C8EE', ground: '#F3DCCB', i: 1.00 }, rim: ['#FFA866', 1.5], grade: { exposure: 1.14, sat: 1.10, contrast: 1.05, temp: 0.45, shadows: '#44407F', highlights: '#FFE4C6', bloom: 0.32, threshold: 0.86, vignette: 0.18 } },
  FC: { key: ['#FFC08A', 2.2, 8], hemi: { sky: '#C4CFF0', ground: '#F6E0CC', i: 1.05 }, rim: ['#FFAE6E', 1.5], grade: { exposure: 1.14, sat: 1.10, contrast: 1.05, temp: 0.45, shadows: '#44407F', highlights: '#FFE4C6', bloom: 0.32, threshold: 0.86, vignette: 0.18 } },
};
SEC.OUT = { ...SEC.FC, grade: { ...SEC.FC.grade, exposure: 1.16, bloom: 0.36 } };
// shot-start boundaries -> section (a shot belongs to the section its first frame is in, except the gap shots 7, 13, 21, 22, 30, 38 which follow their neighbour's story)
const BOUND = [[0, 'S0'], [8.20, 'C1'], [19.32, 'V1'], [27.32, 'C2'], [38.06, 'V2'], [46.78, 'C3'], [56.20, 'V3'], [65.20, 'C4'], [74.68, 'V4'], [83.94, 'C5'], [95.40, 'BR'], [111.28, 'FC'], [127.50, 'OUT']];
const secOf = (t) => { let s = BOUND[0][1]; for (const [a, n] of BOUND) if (t + 1e-6 >= a) s = n; return s; };
const secEnd = (s) => { const i = BOUND.findIndex((b) => b[1] === s); return BOUND[i + 1]?.[0] ?? T.duration; };
// world sun (the disc, PLAN section 9 windows) and flakes (PLAN-C particles)
const worldSunEl = (t) => (t < 46 ? 32 : t < 84 ? 14 : t < 112 ? 4 : lerp(1, -2, clamp((t - 112) / 32, 0, 1)));
const SUN_AZ_VEC = [-1, -0.25]; const SUN_AZ = Math.atan2(SUN_AZ_VEC[0], SUN_AZ_VEC[1]); // horizontal unit toward the sun: sin(az)=x, cos(az)=z
const sunDirAt = (el, az) => [Math.cos(el * D2R) * Math.sin(az), Math.sin(el * D2R), Math.cos(el * D2R) * Math.cos(az)];
const FLAKE = { S0: 350, C1: 200, V1: 0, C2: 150, V2: 0, C3: 150, V3: 0, C4: 250, V4: 0, C5: 400, BR: 900, FC: 1200, OUT: 1200 };
const flakesAt = (t) => { const s = secOf(t); if (s === 'BR') return Math.round(lerp(400, 900, sstep((t - 96) / 3))); if (s === 'OUT') return Math.round(lerp(1200, 700, clamp((t - 127.5) / (136 - 127.5), 0, 1))); return FLAKE[s]; };
// continuous (pure) light at song time t for section s, key azimuth az: ramps from PLAN-C (BR, the held note, 'soft')
const lightAt = (s, t, az) => {
  const S = SEC[s]; let key = [...S.key]; let hemi = { ...S.hemi }; let rim = [...S.rim]; const grade = { ...S.grade };
  if (s === 'BR') { const k = clamp((t - 95.40) / (111.28 - 95.40), 0, 1); key[0] = mixC('#FFB884', '#FFA877', k); key[2] = lerp(10, 6, k); grade.exposure = lerp(1.14, 1.16, k); }
  if (s === 'V4') grade.contrast = lerp(1.05, 1.00, sstep((t - 77.9) / 1.0));                       // "soft" 77.9-78.9, stays 1.00 to the cut
  if (s === 'FC' || s === 'OUT') { const k = sstep((t - 119.56) / (122.48 - 119.56)); const settle = sstep((t - 122.48) / (124.0 - 122.48));
    grade.exposure = t < 122.48 ? lerp(1.14, 1.20, k) : lerp(1.20, 1.16, settle); grade.bloom = t < 122.48 ? lerp(0.32, 0.42, k) : lerp(0.42, 0.36, settle); }
  return { cine: { hemi, sun: { color: key[0], i: key[1], pos: r3(sunDirAt(key[2], az)) }, rim: { color: rim[0], i: rim[1] }, env: 0.32 }, grade: Object.fromEntries(Object.entries(grade).map(([k, v]) => [k, typeof v === 'number' ? r2(v) : v])) };
};
const RAMPS = { BR: [95.40, 111.28], V4: [77.9, 78.9], FC: [119.56, 124.0], OUT: [119.56, 124.0] };

// ================= SHOTS: PLAN section 6 (eye -> target, vertical fov). o: to/look2 = end of a move; move/delay seconds; follow =============
// family: W snow-globe wide, T toddler eye, S singer face, K clue-back, I insert, G glide, L low wonder (PLAN-C table)
const V = []; const S = (n, t, title, eye, look, fov, fam, who, clue, o = {}) => V.push({ n, t, title, eye, look, fov, fam, who, clue, o });
S(1, 0.00, 'Extreme wide: bright valley, sledge track', [16, 7, 14], [2, 0.6, -3], 40, 'W', 'G B M tiny', 'sledge, track', { to: [13, 3, 9.5], move: 4.2 });
S(2, 4.20, 'Intro bells: three-shot on the ice', [3.6, 0.85, -1.8], [6.3, 0.75, 0.7], 34, 'T', 'G B M', 'sledge');
S(3, 8.20, 'Where is Santa? Where, oh where? (girl MCU)', [5.0, 0.80, -0.9], [5.4, 0.76, 0.8], 26, 'S', 'G', '-', { mcu: true });
S(4, 10.66, 'Can you spot him over there? (OTS to the boulder)', [6.3, 0.95, 2.2], [8, 0.8, -20], 16, 'K', 'G cheek, B1', 'Far Boulder 25%', {});
S(5, 12.84, 'Ho, ho, ho! The bells are near', [4.4, 0.75, -1.2], [5.9, 0.6, 1.0], 32, 'T', 'G B', '-');
S(6, 14.90, "Look who's coming! Santa's here! (tele, 21 m)", [6.0, 1.0, 1.6], [8, 1.0, -20.4], 13, 'I', 'S 36% height', 'Far Boulder', { noGirl: true });
S(7, 17.70, 'Breath: kids jump and point north', [2.8, 1.1, -2.6], [6.2, 0.7, 0.8], 38, 'T', 'G B M', '-');
S(8, 19.32, 'Footprints in the fluffy snow (low close; the rack to the girl at 21.26 is a focus job, camera locked)', [3.3, 0.45, 1.9], [4.6, 0.05, 0.6], 34, 'K', 'prints, G', '>= 3 prints', { lock: true });
S(9, 22.60, 'Which way do those footsteps go?', [3.4, 0.9, 4.6], [4.4, 0.6, 0.8], 38, 'T', 'G B M', '8 prints');
S(10, 27.32, 'Where is Santa? (tracking, walking)', [0.2, 0.95, 3.6], [2.7, 0.7, 0.9], 36, 'G', 'G B M', 'trail', { to: [-0.35, 0.95, 3.45], look2: [1.7, 0.7, 0.95], move: 2.5 });
S(11, 29.72, 'Can you spot him? (high wide, hat behind the drift)', [7.5, 5.2, 7.0], [-0.5, 0.4, -4.0], 40, 'W', 'all small', 'Big Drift, hat, pond');
S(12, 32.10, 'Ho, ho, ho! (on the ice)', [0.6, 0.8, -2.2], [0.9, 0.65, 1.2], 32, 'T', 'G B', '-');
S(13, 33.82, "Look who's coming! Santa's here! (OTS low to the drift, 9 m)", [1.1, 0.9, 2.3], [-1.5, 1.0, -7.4], 24, 'K', 'G, S', 'Big Drift', {});
S(14, 38.06, 'Red hat, black boots', [-1.6, 0.95, -2.6], [-2.4, 0.9, -6.8], 30, 'I', 'S', 'hat, boots', { noGirl: true, lock: true });
S(15, 40.40, 'What a show: kids copy the belly wiggle', [-1.4, 0.75, -1.6], [0.7, 0.65, 1.2], 28, 'S', 'G B', '-');
S(16, 42.70, 'Santa waves a big', [-0.8, 1.2, -3.4], [-2.4, 1.3, -6.8], 26, 'I', 'S', '-', { noGirl: true });
S(17, 44.60, 'hello! (over Santa\'s shoulder)', [1.8, 1.3, -7.8], [0.6, 0.8, 1.0], 34, 'T', 'S back, G B M', '-');
S(18, 46.78, 'Where is Santa? (copse interior wide)', [-7.8, 1.2, -0.6], [-2.5, 0.8, 0.2], 38, 'W', 'G B M', 'log pile', { bale: 'log' });
S(19, 48.68, 'Can you spot him? (high secret side)', [-6.8, 3.0, -6.9], [-4.6, 0.7, -1.6], 38, 'T', 'S crouched, G B', 'log pile edge', { bale: 'log' });
S(20, 50.86, 'Ho, ho, ho! (copse)', [-5.6, 0.75, 1.9], [-3.2, 0.6, -0.4], 32, 'T', 'G B', '-', { bale: 'log' });
S(21, 52.90, "Look who's coming! Santa's here! (4.6 m)", [-6.9, 1.3, -5.6], [-4.0, 0.9, -0.8], 34, 'T', 'S, G B M', 'log pile', { bale: 'log' });
S(22, 56.20, 'Two long ears (low OTS)', [-3.6, 0.85, -0.2], [-6.6, 0.95, -1.7], 28, 'K', 'G cheek, sleigh', 'sleigh back, ears');
S(23, 58.76, 'peek round the sleigh (tele)', [-4.6, 0.9, -0.4], [-8.4, 1.1, -1.0], 18, 'I', 'R head', 'ears', { noGirl: true, lock: true });
S(24, 60.96, "Santa's reindeer (ahead of walkers)", [-9.6, 0.9, 1.9], [-6.2, 0.75, -0.7], 34, 'T', 'G B M, R edge', 'sleigh');
S(25, 63.36, 'munching hay!', [-10.0, 0.95, 0.9], [-10.0, 0.8, -2.3], 34, 'T', 'R, B G', 'hay bale', { bale: 'bale' });
S(26, 65.20, 'Where is Santa? (girl sings to the reindeer)', [-10.6, 0.85, 0.5], [-8.5, 0.75, -0.4], 28, 'S', 'G, R head', '-', { mcu: true, bale: 'bale' });
S(27, 67.62, 'Can you spot him? (gaze follow, low two-shot)', [-9.9, 0.8, 0.9], [-8.9, 0.75, -0.4], 30, 'T', 'G B, R head', '-', { bale: 'bale' });
S(28, 69.82, 'Ho, ho, ho! The bells are near (collar)', [-9.2, 0.95, 0.3], [-10.0, 0.95, -1.6], 30, 'K', 'R collar, G B', 'bells >= 3%', { bale: 'bale', env: 'bells' });
S(29, 71.74, "Look who's coming! Santa's here! (3.3 m)", [-12.6, 1.0, -1.6], [-9.8, 1.0, -2.2], 40, 'T', 'S, R, G B', 'bale', { bale: 'bale' });
S(30, 74.68, 'See that mitten (OTS)', [-8.3, 0.95, 0.4], [-10.6, 1.4, -3.1], 22, 'K', 'G cheek, mitten', 'mitten', { bale: 'bale' });
S(31, 77.66, 'soft and red? (mitten close)', [-9.9, 1.55, -1.9], [-10.6, 1.45, -3.2], 30, 'I', 'mitten, sleeve', 'mitten 20%', { noGirl: true, mcu: true, bale: 'bale', dof: 1.8, lock: true });
S(32, 79.50, 'Santa pats a', [-7.0, 1.25, -2.0], [-9.9, 1.1, -3.0], 34, 'T', 'S, R, bale', '-', { bale: 'bale' });
S(33, 81.74, "reindeer's head (pat two-shot)", [-10.9, 1.0, -0.6], [-9.7, 1.1, -2.8], 32, 'T', 'S, R head, G B', 'mitten on forehead', { bale: 'bale' });
S(34, 83.94, 'Where is Santa? (gone, palms up)', [-10.4, 0.85, 1.6], [-9.0, 0.7, -0.5], 32, 'T', 'G B, S far', '-', { bale: 'bale' });
S(35, 86.46, 'Can you spot him? (high wide, he tiptoes)', [-3.2, 4.6, 4.2], [-8.2, 0.5, -1.8], 40, 'W', 'all', 'sleigh');
S(36, 89.05, 'Ho, ho, ho! (reindeer shakes its bells)', [-12.0, 0.9, 0.9], [-9.1, 0.75, -0.6], 34, 'K', 'G B, R', 'bells', { env: 'bells' });
S(37, 90.98, "Look who's coming! (raised side)", [-7.6, 2.2, 3.6], [-7.4, 0.8, -0.8], 38, 'T', 'S, G B', '-');
S(38, 92.70, "Santa's here! (reverse past his shoulder, 0.6 m)", [-6.7, 1.45, -1.0], [-8.5, 0.75, -0.3], 32, 'S', 'S shoulder, G B faces', '-', { to: [-6.8, 1.2, -0.9], look2: [-8.5, 0.6, -0.3], delay: 0.1, move: 2.5 });
S(39, 95.40, 'Instrumental: the group laughs', [-9.6, 0.95, 2.4], [-7.8, 0.75, -0.3], 36, 'T', 'S G B M', '-');
S(40, 98.40, 'Instrumental: he beckons, walks to the sleigh step (wide)', [-6.0, 1.5, 6.0], [-7.6, 0.8, -1.2], 38, 'W', 'all, sleigh', 'sleigh, sack');
S(41, 102.95, 'Instrumental: seated, the reindeer walks (tracking ahead)', [-12.8, 0.9, 1.4], [-7.5, 0.75, -1.4], 34, 'T', 'S R G B M', 'sleigh', { to: [-14.0, 0.9, 1.8], look2: [-8.8, 0.75, -1.4], move: 3.7, env: 'sleigh' });
S(42, 106.65, 'Instrumental: the reindeer trots, kids run to the fir (side wide)', [-14.0, 1.2, 6.5], [-12.0, 1.0, 0.3], 40, 'W', 'all', 'fir', { look2: [-13.2, 1.0, 0.6], move: 2.5, shaft: 0.35 });
S(43, 109.05, 'Instrumental build: canter, lift-off into the sun', [-13.2, 0.45, 4.6], [-24, 2.5, 0.8], 42, 'W', 'sleigh, R, fir', 'sleigh', { shaft: 0.5 });
S(44, 111.28, 'Where is Santa? (final chorus, scanning the sky)', [-16.2, 0.7, 3.6], [-13.0, 0.95, 2.8], 36, 'T', 'G B M', 'fir');
S(45, 114.10, 'Can you spot him? (low OTS to the circling sleigh)', [-12.6, 0.55, 1.6], [-20, 7, -8], 40, 'K', 'G, sleigh', 'sleigh >= 3%');
S(46, 116.26, 'Ho, ho, ho! (three-shot, Mommy bounces)', [-15.2, 0.95, 5.6], [-13.0, 0.85, 3.0], 34, 'T', 'G B M', '-');
S(47, 118.24, "Look who's coming! (low wide, the sleigh swoops over)", [-11.0, 0.5, 6.4], [-18, 2.4, -2.0], 44, 'L', 'G B M faces up, sleigh', 'sleigh');
S(48, 120.80, 'Held note: aerial beside the sleigh, Santa waves big', [-14.6, 4.2, 5.8], [-15, 3.6, 2.6], 34, 'W', 'S, R', 'sleigh', { follow: 'sleigh', followOffset: [0.4, 0.6, 3.2], shaft: 0.6 });
S(49, 122.48, "Santa's here! (held; fir lights, sparkles)", [-16.0, 0.9, 3.0], [-13.0, 0.95, 2.9], 36, 'T', 'G B M, fir, sleigh', 'fir lights', { to: [-15.6, 0.9, 3.0], move: 5.02 });
S(50, 127.50, 'Outro jingle: village windows light (high crane)', [-20, 6, 12], [6, 2, -8], 42, 'W', 'valley', 'houses', { to: [-20, 8, 12], move: 3.7, env: 'pond', shaft: 0.5 });
S(51, 131.20, 'Outro: the presents under the fir', [-15.9, 0.55, 4.6], [-14.4, 0.4, 3.4], 34, 'K', 'G B, fir', 'presents');
S(52, 135.55, 'Outro: goodbye waves (three-shot push)', [-16.4, 1.0, 2.6], [-13.2, 0.9, 3.1], 36, 'T', 'G B M', '-', { to: [-16.0, 1.0, 2.7], move: 4.95 });
S(53, 140.50, 'Last notes: wide, the first star (heads in lower 45%)', [-18.6, 1.4, 6.8], [-13.0, 1.6, 2.0], 40, 'W', 'G B M, fir, star', 'star');
// chorus 1-6 line-4 lines etc use the same table; plan 'to' means target for every row except where o.to is given (eye move)
V.sort((a, b) => a.t - b.t);
// follow shots: the engine adds c.from / c.look to the followed point, so they must be OFFSETS (the plan's absolute eye/look for shot 48 were estimates)
for (const v of V) if (v.o.follow) { v.eye = v.o.followOffset; v.look = v.o.followLook || [0, 0.3, 0]; }
// ---- reframe merge: plan values first, solver overrides (reframe.mjs -> reframe.json) on top; --no-reframe skips ----
const NOREF = process.argv.includes('--no-reframe'); const REF = path.join(DIR, 'reframe.json'); let reframed = [];
if (!NOREF && fs.existsSync(REF)) { const ov = JSON.parse(fs.readFileSync(REF, 'utf8')).shots || {};
  for (const [n, o] of Object.entries(ov)) { const v = V.find((x) => x.n === +n); if (!v || !o) continue; v.eye = o.from; v.look = o.look; v.fov = o.fov; if (o.to) v.o.to = o.to; else delete v.o.to; if (o.look2) v.o.look2 = o.look2; else delete v.o.look2; if (o.move != null) { v.o.move = o.move; v.o.delay = o.delay || 0; } reframed.push(+n); } }
if (reframed.length) console.log('reframe.json applied to shots', reframed.join(','));

// ================= per-family render values =================
const AO = { W: [0.45, 0.40], T: [0.45, 0.30], S: [0.28, 0.12], K: [0.40, 0.15], I: [0.40, 0.15], G: [0.45, 0.30], L: [0.50, 0.30] };
const DOF = { W: 0.3, T: 0.6, S: 0.6, K: 0.5, I: 1.2, G: 0.6, L: 0.6 };
const POND = { c: [0, -3], rx: 4.0, rz: 2.6 };
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const sub = (a, b) => a.map((x, i) => x - b[i]); const add = (a, b) => a.map((x, i) => x + b[i]); const dist = (a, b) => Math.hypot(...sub(a, b));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// camera state at shot time u (PLAN: smootherstep over move seconds after delay)
const camAt = (v, u) => { const o = v.o; const k = o.move ? sstep((u - (o.delay || 0)) / o.move) : 0; const eye = o.to ? lerpV(v.eye, o.to, k) : v.eye; const look = o.look2 ? lerpV(v.look, o.look2, k) : v.look; return { eye, look }; };
const pondFrac = (eye, look, fov) => { const f = norm(sub(look, eye)); const right = norm(cross(f, [0, 1, 0])); const up = cross(right, f); const th = Math.tan(fov * D2R / 2); const asp = 16 / 9; const cells = new Set();
  for (let x = POND.c[0] - POND.rx; x <= POND.c[0] + POND.rx; x += 0.1) for (let z = POND.c[1] - POND.rz; z <= POND.c[1] + POND.rz; z += 0.1) { if (((x - POND.c[0]) / POND.rx) ** 2 + ((z - POND.c[1]) / POND.rz) ** 2 > 1) continue; const rel = sub([x, 0.01, z], eye); const zc = dot(rel, f); if (zc < 0.1) continue; const sx = dot(rel, right) / (zc * th * asp); const sy = dot(rel, up) / (zc * th); if (Math.abs(sx) > 1 || Math.abs(sy) > 1) continue; cells.add(Math.floor((sx + 1) * 32) + ',' + Math.floor((sy + 1) * 18)); }
  return cells.size / (64 * 36); };
const terrainH = (x) => (x > 12 ? Math.min(5, ((x - 12) / 14) * 5) : 0);

// ================= build =================
const lineAt = (t) => { let i = 0; for (const l of T.lines) if (l.start <= t + 0.2) i = l.i; return i; };
const SINGERS = { girl: { sing5: true }, boy: { sing5: false, listen: 0, jaw: 0 }, mommy: { sing5: false, listen: 0, jaw: 0 }, santa: { sing5: false, listen: 0, jaw: 0 }, reindeer: { sing5: false, listen: 0, jaw: 0 } };
const keyAz = (v, sec) => { // horizontal azimuth of the key: the true sun, cheated <= 15 deg toward 25-60 deg off the lens axis (not for V3 / C4: sun behind the occluder / golden backlight; not for wides)
  const cam = camAt(v, 0); const toCam = Math.atan2(cam.eye[0] - cam.look[0], cam.eye[2] - cam.look[2]); let d = SUN_AZ - toCam; d = Math.atan2(Math.sin(d), Math.cos(d)); const dd = d / D2R;
  const noCheat = sec === 'V3' || sec === 'C4' || v.fam === 'W'; if (noCheat) return { az: SUN_AZ, off: Math.abs(dd), cheat: 0 };
  const sign = dd >= 0 ? 1 : -1; const want = clamp(Math.abs(dd), 25, 60); const cheat = clamp(want - Math.abs(dd), -15, 15); const az = SUN_AZ + sign * cheat * D2R; return { az, off: Math.abs(dd) + sign * cheat * sign, cheat: Math.abs(cheat) }; };
const shots = []; const rows = [];
V.forEach((v, k) => {
  const start = r2(v.t); const end = r2(V[k + 1]?.t ?? T.duration); const len = r2(end - start); const sec = secOf(v.t); const { az, off, cheat } = keyAz(v, sec);
  const wideEye = camAt(v, 0).eye; const [ao, aoR] = v.o.mcu && v.fam !== 'I' ? [0.30, 0.12] : (v.o.bale === 'log' || v.o.bale === 'bale') && v.fam === 'T' ? [0.50, 0.30] : (v.o.mcu && v.fam === 'I') ? [0.30, 0.12] : AO[v.fam];
  const mid = camAt(v, len / 2); const pf = pondFrac(mid.eye, mid.look, v.fov); const hq = { ao, aoR, envRate: 2, env: false };
  const sunW = sunDirAt(worldSunEl(v.t), SUN_AZ); const sunShaft = sunDirAt(Math.max(worldSunEl(v.t), 3), SUN_AZ);
  if (v.o.env === 'pond' || ([1, 11, 18, 35, 40, 50].includes(v.n) && pf >= 0.03)) { hq.env = true; const tc = norm([mid.eye[0] - POND.c[0], 0, mid.eye[2] - POND.c[1]]); hq.envAt = r3([POND.c[0] + tc[0] * Math.min(3.0, POND.rx * 0.6), 0.3, POND.c[1] + tc[2] * Math.min(2.0, POND.rz * 0.6)]); }
  if (v.o.env === 'bells') { hq.env = true; hq.envRate = 6; const col = [-10.0, 0.95, -1.6]; const tc = norm(sub(v.eye, col)); hq.envAt = r3(add(col, tc.map((x) => x * 0.25))); }
  if (v.o.env === 'sleigh') { hq.env = true; hq.envRate = 4; const tc = norm(sub(v.eye, v.look)); hq.envAt = r3(add(v.look, tc.map((x) => x * 0.4))); }
  if (v.o.shaft) hq.shaft = { pos: r3(add(wideEye, sunShaft.map((x) => x * 75))), k: v.o.shaft, color: '#FFD49A' };
  const L = lightAt(sec, v.t, az);
  const lighting = { preset: 'day', cine: L.cine, grade: L.grade, hq,
    world: { section: sec, sun: { dir: r3(sunW), el: r2(worldSunEl(v.t)), color: L.cine.sun.color }, flakes: flakesAt(v.t), ...(sec === 'BR' || sec === 'OUT' || (sec === 'C5' && end > 95) ? { flakeKeys: [[0, flakesAt(v.t)], [r2(Math.min(len, 3)), flakesAt(v.t + Math.min(len, 3))]] } : {}) } };
  // lighting.keys: only where a ramp crosses the shot (times are SHOT time = song time - start)
  const ramp = RAMPS[sec]; const crosses = ramp && v.t < ramp[1] && end > ramp[0] && !(sec === 'V4' && v.t < 77.0 && end < 77.9);
  if (crosses) { const pts = new Set([0, len]); const a = clamp(ramp[0] - v.t, 0, len), b = clamp(ramp[1] - v.t, 0, len); [a, b].forEach((x) => pts.add(r2(x))); if (sec === 'BR') for (let x = 0; x < len; x += 1.5) pts.add(r2(x)); if (sec === 'FC' || sec === 'OUT') for (let x = a; x < b; x += 0.5) pts.add(r2(x));
    lighting.keys = [...pts].sort((p, q) => p - q).map((u) => { const Lk = lightAt(sec, v.t + u, az); return { t: u, cine: Lk.cine, grade: Lk.grade }; });
    lighting.cine = lighting.keys[0].cine; lighting.grade = lighting.keys[0].grade; }
  const noFloat = ['S', 'K', 'I'].includes(v.fam) || /hat|boots|ears|mitten|prints|bells|pat|presents|star/.test(v.clue);
  const cam = { from: v.eye, look: v.look, fov: v.fov, float: noFloat ? 0 : 0.004, ...(v.o.to ? { to: v.o.to } : {}), ...(v.o.look2 ? { look2: v.o.look2 } : {}), ...(v.o.move ? { move: v.o.move } : {}), ...(v.o.delay ? { delay: v.o.delay } : {}), ...(v.o.follow ? { follow: v.o.follow, followOffset: v.o.followOffset } : {}), family: v.fam };
  const dofv = v.o.dof ?? DOF[v.fam]; const i = lineAt(v.t);
  const sing = { sing: 'girl', singers: SINGERS, exception: [4, 13, 22, 30, 33, 37, 45].includes(v.n) ? 'girl face > 45 deg allowed (OTS or profile)' : v.o.noGirl ? 'girl out of frame (insert <= 2.8 s)' : undefined };
  shots.push({ title: `${String(v.n).padStart(2, '0')} ${v.title}`, line_from: i, line_to: Math.max(i, lineAt(end - 0.25)), start_override: start, end_override: end, setting: { glow: true, santa7: true, ...sing }, actors: [], camera: { glow: cam, dof: dofv, transition: 'cut' }, lighting });
  rows.push({ v, start, end, len, sec, cheat, off, pf, hq, dof: dofv });
});

// ================= validation =================
const flags = []; const out = [];
const eyeAt = (v, u) => camAt(v, u).eye;
const yawOf = (c) => Math.atan2(c.look[0] - c.eye[0], c.look[2] - c.eye[2]) / D2R;
const angSpeed = (v, len) => { const o = v.o; if (!o.move || o.follow) return 0; let mx = 0; let prev = norm(sub(camAt(v, o.delay || 0).look, camAt(v, o.delay || 0).eye)); const t0 = o.delay || 0;
  for (let u = t0 + 0.05; u <= Math.min(len, t0 + o.move) + 1e-9; u += 0.05) { const c = camAt(v, u); const d = norm(sub(c.look, c.eye)); const a = Math.acos(clamp(dot(prev, d), -1, 1)) / D2R / 0.05; mx = Math.max(mx, a); prev = d; } return mx; };
rows.forEach((r, k) => { const v = r.v; const f = []; const e0 = v.eye; const e1 = v.o.to || v.eye;
  if (r.len < 1.6) f.push('SHORT<1.6');
  if (v.o.move && !v.o.follow && v.o.move < 2.5) f.push('MOVE<2.5');
  if (v.o.move && (v.o.delay || 0) + v.o.move > r.len + 0.2) f.push('MOVE>SHOT');
  const sp = angSpeed(v, r.len); const lim = v.fam === 'S' ? 4 : 8; r.sp = sp; if (sp > lim) f.push(`ANG${sp.toFixed(1)}>${lim}`);
  const minY = Math.min(e0[1] - terrainH(e0[0]), e1[1] - terrainH(e1[0])); if (minY < 0.45 - 1e-9) f.push(`LENS<0.45(${minY.toFixed(2)})`);
  const d0 = dist(e0, v.look); if (v.fov > 50 && /G|B|M|S/.test(v.who) && d0 < 3) f.push('FOV>50 FACE');
  if (v.fov > 50) f.push('FOV>50');
  if (k > 0) { const p = rows[k - 1]; const pe = p.v.o.to || p.v.eye; const de = dist(pe, v.eye); const pc = { eye: pe, look: p.v.o.look2 || p.v.look }; const dy = Math.abs(((yawOf({ eye: v.eye, look: v.look }) - yawOf(pc) + 540) % 360) - 180);
    if (de < 0.3 && dy < 10) f.push('EYE<0.3 & YAW<10 vs prev'); else if (de < 0.3) f.push(`(eye ${de.toFixed(2)}m but yaw ${dy.toFixed(0)} deg)`);
    if (Math.abs(p.end - r.start) > 1e-6) f.push(`GAP/OVERLAP ${r2(r.start - p.end)}`);
    const near = [...T.lines.flatMap((l) => [l.start, l.end, ...(l.words || []).map((w) => w.start)]), ...BEATS, ...ACC].some((x) => Math.abs(x - r.start) <= 0.1); if (!near) f.push('CUT not on line/word/beat/accent +-0.1'); }
  if (r.cheat > 15 + 1e-6) f.push(`CHEAT${r.cheat.toFixed(0)}`);
  if (r.off < 25 - 1e-6 || r.off > 60 + 1e-6) { if (v.fam !== 'W' && !['V3', 'C4'].includes(r.sec)) f.push(`KEY ${r.off.toFixed(0)} deg off axis`); }
  if (v.o.follow) f.push('(follow: eye/look are estimates)');
  r.f = f; out.push(`${String(v.n).padStart(2)} ${String(r.start).padStart(7)} ${String(r.end).padStart(7)} ${r.len.toFixed(2).padStart(5)} ${v.fam} ${r.sec.padEnd(3)} d${d0.toFixed(1).padStart(5)} fov${String(v.fov).padStart(3)} pond${(r.pf * 100).toFixed(0).padStart(3)}% ao${r.hq.ao}${r.hq.env ? ' ENV' : ''}${r.hq.shaft ? ' SHAFT' : ''}${v.o.to || v.o.look2 ? ` mv${v.o.move || ''}/${sp.toFixed(1)}dps` : ''} | ${v.who} | ${v.clue}${f.length ? '  !! ' + f.join('; ') : ''}`); });
const tiled = Math.abs(rows[0].start) < 1e-9 && Math.abs(rows.at(-1).end - T.duration) < 1e-6 && rows.every((r, k) => k === 0 || Math.abs(r.start - rows[k - 1].end) < 1e-6);
if (shots.length !== 53) throw new Error(`expected 53 shots, built ${shots.length}`);
if (DRY) {
  console.log('n   start     end   len fam sec  dist  fov  pond  render | who | clue  !! flags'); out.forEach((l) => console.log(l));
  const hard = (x) => !x.startsWith('(') && !x.startsWith('CUT') && !x.startsWith('KEY') && !x.startsWith('CHEAT'); const bad = rows.filter((r) => r.f.some(hard)); const soft = rows.filter((r) => r.f.some((x) => !hard(x) && !x.startsWith('(')));
  console.log(`\n${shots.length} shots, tiles 0-${T.duration} s exactly: ${tiled}; shots with HARD flags (short/move/angular/lens/fov/eye/gap): ${bad.length} [${bad.map((r) => r.v.n)}]; shots with soft flags (cut off-grid, key off-axis, cheat): ${soft.length}; shortest ${Math.min(...rows.map((r) => r.len)).toFixed(2)} s (shot ${rows.find((r) => r.len === Math.min(...rows.map((q) => q.len))).v.n}); env shots: ${rows.filter((r) => r.hq.env).map((r) => r.v.n).join(',')}; shaft shots: ${rows.filter((r) => r.hq.shaft).map((r) => r.v.n).join(',')}; keyed-light shots: ${shots.map((s, i) => s.lighting.keys ? i + 1 : 0).filter(Boolean).join(',')}`);
  fs.writeFileSync(path.join(DIR, 'shots-dry.json'), JSON.stringify({ episode: EP, tiled, shots, validation: rows.map((r) => ({ n: r.v.n, start: r.start, end: r.end, len: r.len, family: r.v.fam, who: r.v.who, clue: r.v.clue, section: r.sec, eyeToTarget: r2(dist(r.v.eye, r.v.look)), fov: r.v.fov, pondFrac: r2(r.pf), angSpeedDps: r2(r.sp), keyOffAxis: r2(r.off), cheat: r2(r.cheat), flags: r.f })) }, null, 1));
  console.log('wrote shots-dry.json'); process.exit(0);
}
// ================= REAL RUN: clear the episode's shots, set the look, write 53 shots =================
let look = {}; try { const ep = await call('GET', `/api/episodes/${EP}`); look = typeof ep.look === 'string' ? JSON.parse(ep.look) : ep.look || {}; } catch (e) { console.log('could not read the look, using setup defaults:', e.message); look = { watermark: true, lettering: 'brand', title_text: 'Where Is Santa?', end_text: 'Merry Christmas!', title_seconds: 4, end_seconds: 3.4 }; }
await call('PUT', `/api/episodes/${EP}/look`, { ...look, hq: true, sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut' });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written to episode', EP);
