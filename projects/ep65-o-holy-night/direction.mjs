// Ep 65 "O Holy Night" shot compiler (lead). Shot list = PLAN.md 2.4 beats + PLAN-C families; every lens is SOLVED from the real stage (head positions at
// song time, set ray tests, head-behind-head, singer facing the lens), so no lens is hand placed. Numbers only, no picture review.
//   JSON_ONLY=1 node direction.mjs   solve, print the gates, write shots.json
//   node direction.mjs               also replace EPISODE 65's shots and HQ look through the studio API (:5200)
import fs from 'node:fs';
import { load65, engine } from './check.mjs';

const B = process.env.STUDIO_URL || 'http://localhost:5200', EP = 65, DUR = 310;
const TL = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url))).lines;
const WHO = { M: 'mama', Mi: 'mira', K: 'kai', T: 'tobi', Ma: 'mary', J: 'joseph', Me: 'melchior', Ca: 'caspar', Ba: 'balthazar' };
const CRIB = [3.25, 0.68, -4.9], BENCH = [4.25, 0.35, -4.75];

// [start, family, title, subjects, preferred azimuth (0 = lens south), lens height, fov, options]
const S = [
  [0, 'F5', 'Camp under the star', 'M Mi K', 5, 0.95, 54, { star: 1, push: 0.06, d: 4.6 }],
  [4.0, 'F4', 'Mama strokes Kai', 'M K', -30, 0.8, 46],
  [8.0, 'F5', 'Mira and her straw star', 'Mi K M', 30, 0.85, 50],
  [12.0, 'F1', 'O holy night', 'M', 15, 0.8, 54, { star: 1 }],
  [15.6, 'F1', 'The stars are shining', 'M Mi K', -20, 0.75, 56, { star: 1 }],
  [20.3, 'F3', 'It is the night', 'M', 35, 0.9, 46, { push: 0.07 }],
  [24.0, 'F5', 'The dear birth, look east', 'M Mi K', -35, 0.9, 50],
  [28.2, 'F8', 'Children wait', 'Mi K', 20, 0.7, 46],
  [31.34, 'F5', 'Long lay the world', 'M Mi K', 40, 0.8, 50],
  [36.0, 'F3', 'Pining', 'M K', -15, 0.8, 46],
  [39.98, 'F1', 'He appeared', 'M Mi K', 0, 0.75, 56, { star: 1 }],
  [43.5, 'F4', 'The soul felt its worth', 'M Mi', 30, 0.85, 46, { push: 0.06 }],
  [47.06, 'F5', 'A thrill of hope', 'M Mi K', -25, 0.8, 52],
  [53.1, 'F5', 'The weary world rejoices', 'M Mi K', 25, 1.0, 54],
  [57.66, 'F1', 'Yonder breaks', 'M Mi', -40, 0.85, 54],
  [62.0, 'F3', 'Glorious morn', 'M K', 20, 0.9, 46],
  [64.88, 'F6', 'Fall on your knees', 'M Mi K', 0, 0.8, 50, { feet: 1, d: 3.8 }],
  [72.48, 'F1', 'Angel voices', 'M Mi K', 25, 0.65, 56, { star: 1 }],
  [79.7, 'F4', 'Night divine embrace', 'M Mi K', -25, 0.75, 46],
  [87.2, 'F3', 'When Christ was born', 'M K', 30, 0.8, 48, { push: 0.06 }],
  [92.9, 'F8', 'The flowers open', 'K', 15, 0.6, 50, { feet: 1, d: 3.0 }],
  [96.68, 'F5', 'Star held high', 'M Mi K', -15, 0.6, 56, { star: 1 }],
  [102.1, 'F5', 'Hand in hand', 'M Mi K', 30, 0.95, 52],
  [107.6, 'F7', 'The glowing path', 'M Mi K', -10, 0.85, 54, { track: 1 }],
  [114.6, 'F7', 'Led by the light', 'M Mi K', 25, 0.8, 50, { track: 1 }],
  [120.86, 'F5', 'By His cradle we stand', 'M Mi K', 75, 0.9, 54, { pts: [CRIB] }],
  [124.36, 'F5', 'First look', 'Ma J', -30, 0.95, 50, { pts: [CRIB] }],
  [129.7, 'F4', 'Kai sees lanterns', 'M K', 60, 0.85, 50],
  [134.0, 'F1', 'Light of a star', 'M Mi K', 25, 0.7, 58, { star: 1 }],
  [138.54, 'F7', 'The wise men come', 'T Me Ca Ba', 0, 1.0, 54, { track: 1 }],
  [145.6, 'F5', 'Into the grotto', 'M Me Ca Ba', 10, 1.05, 56],
  [152.0, 'F6', 'The lowly manger', 'Ba Ca Me', -40, 0.9, 52, { pts: [CRIB] }],
  [155.36, 'F4', 'Myrrh', 'Ba Ma', -15, 0.95, 50, { pts: [BENCH] }],
  [157.8, 'F4', 'Frankincense and gold', 'Ca Me Ma', 10, 1.0, 52, { pts: [BENCH] }],
  [161.7, 'F4', 'Born to be our friend', 'Mi', -50, 0.95, 48, { pts: [CRIB] }],
  [164.7, 'F8', 'He knows our need', 'K Mi', -20, 0.75, 46, { push: 0.06 }],
  [168.0, 'F3', 'Mama sings our need', 'M', -45, 1.0, 46],
  [171.46, 'F4', 'To our weakness', 'Mi K', -35, 0.8, 50],
  [177.7, 'F4', 'Kai climbs', 'M K', -55, 0.85, 50, { feet: 1 }],
  [180.66, 'F4', 'Behold your King', 'K', -40, 0.95, 48, { pts: [CRIB] }],
  [184.0, 'F5', 'King under the star', 'M Mi Ma J', -10, 1.0, 56],
  [187.58, 'F6', 'Lowly bend', 'M Mi K Me Ca', 5, 0.85, 56],
  [192.84, 'F4', 'The baby coos', 'Ma Mi', 20, 0.95, 48, { pts: [CRIB] }],
  [196.46, 'F5', 'Behold', 'K M Ma J', -30, 0.9, 52, { pts: [CRIB] }],
  [201.48, 'F4', 'Flower for the baby', 'K', 25, 0.95, 46, { pts: [CRIB] }],
  [205.6, 'F4', 'Into her arms', 'M K', -50, 0.8, 46],
  [209.0, 'F8', 'Mira sees Tobi', 'Mi', 30, 0.85, 46],
  [211.12, 'F7', 'Truly He taught us', 'M Mi', 30, 0.9, 52, { track: 1 }],
  [215.7, 'F3', 'To love one another', 'M K', -10, 0.95, 48],
  [219.8, 'F4', 'His law is love', 'Mi T', 5, 0.75, 50],
  [224.9, 'F4', 'His gospel is peace', 'T K Mi', 30, 0.7, 48],
  [228.22, 'F4', 'Chains shall He break', 'M T', 0, 0.95, 52],
  [232.3, 'F5', 'The slave is our brother', 'M Mi T K', 20, 0.8, 54],
  [237.08, 'F7', 'In His name', 'M Mi T K', -30, 0.95, 54, { track: 1 }],
  [245.56, 'F4', 'Sweet hymns of joy', 'K T', -20, 0.85, 50, { pts: [CRIB] }],
  [248.7, 'F8', 'Tobi sees the baby', 'T', -45, 0.9, 48, { pts: [CRIB] }],
  [252.5, 'F5', 'Grateful chorus raise we', 'M Mi K', -20, 0.9, 52, { rise: 0.3 }],
  [256.0, 'F5', 'Praise His holy name', 'Ma J Ba Ca Me', 0, 1.0, 56],
  [262.96, 'F5', 'Christ is the Lord', 'M Mi K T Ma', 5, 0.75, 58, { rise: 0.25, d: 5.0 }],
  [269.7, 'F8', 'Children laugh', 'Mi T K', 25, 0.75, 50],
  [272.58, 'F5', 'O praise His name', 'Mi T K M', -15, 0.7, 54],
  [277.12, 'F5', 'Power and glory', 'M Mi T K Ma J', 10, 0.8, 56, { pull: 0.08, d: 5.0 }],
  [284.0, 'F5', 'Evermore proclaim', 'Me Ca Ba Ma M', 0, 1.1, 56, { rise: 0.3 }],
  [291.0, 'F5', 'Glory tableau', 'M K Mi T Ma J', -5, 0.9, 56, { push: 0.04, d: 5.0 }],
  [297.0, 'F5', 'Under the star', 'M K Mi T Ma J Ba Ca Me', 8, 1.0, 58, { d: 6.0, hold: 1 }],
];

const rad = Math.PI / 180, r3 = (x) => Math.round(x * 1000) / 1000, r3v = (v) => [r3(v.x), r3(v.y), r3(v.z)];
const diff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const { S: stage, THREE, M } = await load65({ realSet: !process.env.MERGE });
const L = await import(engine('Holy65Lights.js'));
const STAR = new THREE.Vector3(...M.STAR);
const solids = []; stage.set?.group.updateMatrixWorld(true);
const living = new Set([...Object.values(stage.actors || {}).map((a) => a.holder), stage.baby?.group, stage.animals?.group].filter(Boolean));
const alive = (o) => { for (let q = o; q; q = q.parent) if (living.has(q)) return true; return false; };
stage.set?.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !alive(o) && !o.isInstancedMesh && o.visible && !o.material?.transparent && !/sky|star|halo|glow|cloud/i.test(o.name + (o.parent?.name || ''))) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 25) solids.push(o); } });
const ray = new THREE.Raycaster();
const blockedBy = (from, to, slack) => { const d = to.clone().sub(from); const len = d.length(); ray.set(from, d.normalize()); ray.near = 0.05; ray.far = Math.max(0.1, len - slack); return ray.intersectObjects(solids, false).length > 0; };

function sample(t, names) {
  stage.pose(t, { position: new THREE.Vector3(2.5, 0.9, 3) });
  return names.filter((n) => stage.actors[n].holder.visible).map((n) => { const A = stage.actors[n]; return { n, p: A.headPoint().clone(), r: A.headHalf, h: stage.heading(n) }; });
}
const centre = (heads, pts) => { const all = [...heads.map((h) => h.p), ...pts]; const c = new THREE.Vector3(); for (const axis of ['x', 'y', 'z']) c[axis] = (Math.min(...all.map((p) => p[axis])) + Math.max(...all.map((p) => p[axis]))) / 2; return c; };

const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.08, 1200);
function frame(az, d, h, fov, c, o) {
  const from = new THREE.Vector3(c.x + Math.sin(az) * d, h, c.z + Math.cos(az) * d);
  const look = c.clone().add(new THREE.Vector3(0, -0.12, 0));
  if (o.star) { // tilt so the star sits near the top and the heads stay above the caption zone
    const e = Math.atan2(STAR.y - from.y, Math.hypot(STAR.x - from.x, STAR.z - from.z)), hp = Math.atan2(c.y - from.y, d);
    const pitch = Math.max(e - (fov / 2 - 3) * rad, Math.min((e + hp) / 2, hp + (fov / 2 - 8) * rad));
    look.y = from.y + Math.tan(pitch) * Math.hypot(look.x - from.x, look.z - from.z);
  }
  return { from, look, fov };
}
function measure(f, heads, pts, o, rays) {
  cam.position.copy(f.from); cam.lookAt(f.look); cam.fov = f.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const m = { out: 0, blocked: [], overlap: [], turn: 0, away: 0, near: 0, star: 1 };
  const proj = heads.map((q) => ({ ...q, s: q.p.clone().project(cam), d: q.p.distanceTo(f.from) }));
  for (const q of proj) {
    if (Math.abs(q.s.x) > 0.82 || q.s.y > 0.84 || q.s.y < -0.62 || q.s.z > 1) m.out++;
    if (q.d < 2.75) m.near++;
    if (rays && blockedBy(f.from, q.p, q.r + 0.04)) m.blocked.push(q.n);
    const toLens = Math.atan2(f.from.x - q.p.x, f.from.z - q.p.z); const turned = diff(q.h, toLens) / rad;
    if (q.n === 'mama') m.turn = turned; else if (turned > 100) m.away++;
  }
  for (let i = 0; i < proj.length; i++) for (let j = i + 1; j < proj.length; j++) { const a = proj[i], b = proj[j]; const va = a.p.clone().sub(f.from).normalize(), vb = b.p.clone().sub(f.from).normalize(); if (va.angleTo(vb) < 0.75 * (a.r / a.d + b.r / b.d)) m.overlap.push(`${a.n}/${b.n}`); }
  for (const p of pts) { const s = p.clone().project(cam); if (Math.abs(s.x) > 0.9 || Math.abs(s.y) > 0.9) m.out++; }
  if (o.star) { const s = STAR.clone().project(cam); m.star = s.z < 1 && Math.abs(s.x) < 0.92 && s.y < 0.95 && s.y > 0 && !(rays && blockedBy(f.from, STAR, 0.5)) ? 1 : 0; }
  return m;
}
const score = (m) => m.blocked.length * 120 + m.out * 60 + m.near * 50 + m.overlap.length * 45 + m.away * 15 + Math.max(0, m.turn - 50) * 1.2 + (m.star ? 0 : 100);

const shots = [], report = []; let prevAz = null, prevH = null;
const PART = process.env.PART ? process.env.PART.split('/').map(Number) : null; // PART=i/n solves a quarter; MERGE=1 joins them
for (let k = 0; k < S.length && !process.env.MERGE; k++) {
  if (PART && Math.floor(k * PART[1] / S.length) !== PART[0]) continue;
  if (PART) console.error('shot', k + 1);
  const [start, fam, title, who, pref, h, fov, o = {}] = S[k]; const end = k + 1 < S.length ? S[k + 1][0] : DUR;
  const names = who.split(' ').map((x) => WHO[x]);
  const times = [start + 0.15, (start + end) / 2, end - 0.15];
  const samples = times.map((t) => sample(t, names));
  const extra = (o.pts || []).map((p) => new THREE.Vector3(...p));
  const withFeet = (hs) => (o.feet ? [...extra, ...hs.map((q) => new THREE.Vector3(q.p.x, 0.02, q.p.z))] : extra);
  const cents = samples.map((hs) => centre(hs, extra));
  const moving = o.track || cents[0].distanceTo(cents[2]) > 0.45;
  const fixed = centre(samples.flat(), extra);
  const at = (i) => (moving ? cents[i] : fixed);
  const baseD = o.d || 3.1; const cands = [];
  const offs = [0, 12, -12, 24, -24, 36, -36, 50, -50, 65, -65, 80, -80];
  const singer = samples.flat().filter((q) => q.n === 'mama');
  if (singer.length) { const face = Math.atan2(singer.reduce((a, q) => a + Math.sin(q.h), 0), singer.reduce((a, q) => a + Math.cos(q.h), 0)) / rad; for (const x of [0, 25, -25, 45, -45]) offs.push(Math.round(((face + x - pref + 540) % 360) - 180)); }
  for (const off of offs) {
    const az = (pref + off) * rad; if (o.star && Math.abs(pref + off) > 45) continue;
    for (const dh of [0, 0.35, -0.2, 0.7]) for (const d of [baseD * 0.88, baseD, baseD * 1.15, baseD * 1.32, baseD * 1.55, baseD * 1.8]) {
      const fr = times.map((_, i) => frame(az, d, h + dh, fov, at(i), o));
      const c = { fr, az: pref + off, d, extra: Math.min(Math.abs(off), 90) * 0.25 + Math.abs(d - baseD) * 6 + Math.abs(dh) * 12 + (prevAz != null && Math.abs(pref + off - prevAz) < 25 && Math.abs(h - prevH) < 0.5 ? 12 : 0) };
      c.cheap = fr.reduce((sum, f, i) => sum + score(measure(f, samples[i], withFeet(samples[i]), o, false)), 0) / 3 + c.extra; cands.push(c);
    }
  }
  cands.sort((x, y) => x.cheap - y.cheap);
  let best = null;
  for (const c of cands.slice(0, 60)) { // ray tests only on the best candidates
    if (best && c.cheap >= best.sc) break;
    c.ms = times.map((t, i) => measure(c.fr[i], samples[i], withFeet(samples[i]), o, true)); c.sc = c.ms.reduce((sum, m) => sum + score(m), 0) / 3 + c.extra;
    if (!best || c.sc < best.sc) best = c;
  }
  prevAz = best.az; prevH = h;
  const [a, mid, b] = best.fr;
  const toy = { from: r3v(moving ? a.from : mid.from), look: r3v(moving ? a.look : mid.look), fov };
  if (moving) Object.assign(toy, { to: r3v(b.from), look2: r3v(b.look), linear: true });
  if (o.push || o.pull) { const f = new THREE.Vector3(...toy.from), l = new THREE.Vector3(...toy.look); toy.to = r3v(o.push ? f.clone().lerp(l, o.push) : f.clone().lerp(l, -o.pull)); toy.look2 = toy.look; }
  if (o.rise) { toy.to = [toy.from[0], r3(toy.from[1] + o.rise), toy.from[2]]; toy.look2 = toy.look; }

  // light: PLAN-C state at the shot's middle, key from the lens side, star or sky as rim only
  const tm = (start + end) / 2; const s = L.lightAt(tm);
  const az = best.az * rad + 25 * rad;
  const cine = { hemi: { sky: s.hemiSky, ground: s.hemiGround, i: r3(s.hemiK) }, sun: { color: s.key, i: r3(s.keyK), pos: [r3(Math.sin(az)), 0.45, r3(Math.cos(az))] }, rim: { color: s.rim, i: r3(s.rimK) }, env: r3(s.env), bg: '#232A5C' };
  const grade = Object.fromEntries(['exposure', 'sat', 'contrast', 'temp', 'shadows', 'highlights', 'vignette', 'bloom', 'threshold'].map((key) => [key, typeof s[key] === 'number' ? r3(s[key]) : s[key]]));
  const close = fam === 'F3' || fam === 'F4' || fam === 'F8';
  const hq = { env: false, ...(close && { ao: 0.3 }) };
  const shaft = L.SHAFT_WINDOWS.find(([f, t]) => tm >= f && tm < t); if (shaft && o.star) hq.shaft = { pos: M.STAR, k: shaft[2], color: L.SHAFT_COLOR };
  let li = TL.findIndex((l) => start >= l.start - 0.05 && start < l.end); if (li < 0) li = Math.max(0, TL.findLastIndex((l) => l.start <= start));
  const lj = Math.max(li, TL.findLastIndex((l) => l.start < end - 0.05));
  shots.push({ title: `${String(k + 1).padStart(2, '0')} ${fam} ${title}`, line_from: li, line_to: lj, start_override: r3(start), end_override: r3(end), setting: { holy65: true, motionKey: 'ep65-o-holy-night' }, actors: [], camera: { toy, dof: o.star ? 0.3 : close ? 1.0 : 0.5, transition: 'cut' }, lighting: { preset: 'day', cine, grade, hq } });
  const worst = (f) => Math.max(...best.ms.map(f));
  report.push({ n: k + 1, title, start, end, az: best.az, d: r3(best.d), blocked: [...new Set(best.ms.flatMap((m) => m.blocked))], outOfFrame: worst((m) => m.out), overlap: [...new Set(best.ms.flatMap((m) => m.overlap))], singerTurn: names.includes('mama') ? Math.round(worst((m) => m.turn)) : null, facingAway: worst((m) => m.away), starMissing: o.star ? best.ms.filter((m) => !m.star).length : 0 });
}
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
if (PART) { fs.writeFileSync(new URL(`.part${PART[0]}.json`, import.meta.url), JSON.stringify({ shots, report })); process.exit(0); }
if (process.env.MERGE) for (let i = 0; i < 4; i++) { const p = read(`.part${i}.json`); shots.push(...p.shots); report.push(...p.report); }
const bad = report.filter((r) => r.blocked.length || r.outOfFrame || r.overlap.length || r.starMissing || r.facingAway || r.singerTurn > 90);
console.log(`${shots.length} shots, ${shots.at(-1).end_override} s; ${bad.length} with a finding`);
for (const r of bad) console.log(`  ${String(r.n).padStart(2)} ${r.title.padEnd(28)} ${[r.blocked.length && `blocked ${r.blocked}`, r.outOfFrame && `out ${r.outOfFrame}`, r.overlap.length && `overlap ${r.overlap}`, r.starMissing && `star missing ${r.starMissing}/3`, r.facingAway && `away ${r.facingAway}`, r.singerTurn > 90 && `singer turned ${r.singerTurn}`].filter(Boolean).join('; ')}`);
const turns = report.filter((r) => r.singerTurn != null).map((r) => r.singerTurn);
console.log(`singer turned <=45 deg in ${turns.filter((x) => x <= 45).length}/${turns.length} of her shots`);
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
fs.writeFileSync(new URL('camera-report.json', import.meta.url), JSON.stringify(report, null, 1));
if (process.env.JSON_ONLY) process.exit(0);

const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error('refusing to delete another episode\'s shot'); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
await call('PUT', `/api/episodes/${EP}/look`, { hq: L.HQ });
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| last ends', got.at(-1)?.end_override);
process.exit(0);
