// What the motion keeps of the mocap: joint curves of (1) the raw clip played as plain FK on the rig, (2) the ep 59 natural system
// (HumanBody: planner legs, procedural pelvis, IK arms) and (3) the lab (clip on all bones + foot lock + small layers).
// Prints peak-to-peak amplitudes per bone group and the energy ratio played/source, and draws curve plots (PNG, ffmpeg drawtext).
//   node energy.mjs [--scene walk-front] [--from 3 --to 7] [--old] [--png out-dir]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { loadLab, ROOT } from './harness.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const sceneId = opt('--scene', 'walk-front'); const t0 = Number(opt('--from', 3)), t1 = Number(opt('--to', 7)); const who = opt('--who', 'mary');
const outDir = opt('--png', path.join(ROOT, 'projects/human-motion-lab/plots')); fs.mkdirSync(outDir, { recursive: true });
const { S, THREE } = await loadLab({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI;

/** joint curves of an actor in its own (holder) frame: twist, swing, elbow, clavicle, head bob, pelvis bounce/sway */
function measure(A) {
  const inv = A.holder.matrixWorld.clone().invert(); const P = (n) => A.pos(n).applyMatrix4(inv);
  const yawOf = (n) => { const q = A.b[n].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[n].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q).applyQuaternion(A.hq.clone().invert()); return Math.atan2(f.x, f.z) * D; };
  const sag = (a, b) => { const d = P(b).sub(P(a)); return Math.atan2(d.z, -d.y) * D; }; // + = forward
  const ang = (a, b, c) => { const u = P(a).sub(P(b)), v = P(c).sub(P(b)); return 180 - u.angleTo(v) * D; }; // elbow flexion
  const clav = (s) => { const d = P(`${s}Arm`).sub(P(`${s}Shoulder`)); return Math.atan2(d.y, Math.hypot(d.x, d.z)) * D; };
  const pel = yawOf('Hips'), tho = yawOf('Spine2');
  return { pelvisYaw: pel, thoraxYaw: tho, twist: tho - pel, swingL: sag('LeftArm', 'LeftForeArm'), swingR: sag('RightArm', 'RightForeArm'), elbowL: ang('LeftArm', 'LeftForeArm', 'LeftHand'), elbowR: ang('RightArm', 'RightForeArm', 'RightHand'),
    clavL: clav('Left'), clavR: clav('Right'), headY: P('Head').y * 100, hipsY: P('Hips').y * 100, hipsX: P('Hips').x * 100, headYaw: yawOf('Head') - tho, thighL: sag('LeftUpLeg', 'LeftLeg') };
}
const series = {};
// (1) lab: the scene as posed for the film
const sc = S.scenes.find((x) => x.id === sceneId); const cam = { position: V(0, 1, 8) };
const lab = []; for (let t = t0; t <= t1; t += 1 / 30) { S.pose(sc.from + t, cam); lab.push(measure(S.actors[who])); } series.lab = lab;
// (2) source: the same clip as plain FK (no corrections) at the same clip time
const seg = S.B[sc.num][who].segs.find((g) => t0 >= g.start && t0 < g.start + g.dur) || S.B[sc.num][who].segs[0];
const src = []; { const A = S.actors[who]; const T = S.B[sc.num][who]; for (let t = t0; t <= t1; t += 1 / 30) { const f = Math.round(t * 30); S.applyFrame(A, T, f, 0, { armOut: 0 }, false); src.push(measure(A)); } } series.source = src;
// (3) the ep 59 natural system (scene 1 front walk), optional (slow: arm bake)
if (args.includes('--old')) {
  const { loadTest } = await import('../ep59-human-motion-test/harness59.mjs'); const perf59 = JSON.parse(fs.readFileSync(path.join(ROOT, 'projects/ep59-human-motion-test/performance-test.json'), 'utf8'));
  const one = { ...perf59, scenes: perf59.scenes.slice(0, 1) }; const { S: O } = await loadTest({ data: one });
  const old = []; for (let t = t0; t <= t1; t += 1 / 30) { O.pose(t, cam); old.push(measure(O.actors[who])); } series.ep59 = old;
  // its own source: walk_slow FK at the gait phase
  const oc = O.lib.get('walk_slow'); const A = O.actors[who]; const H = O.H[who]; const os = [];
  for (let t = t0; t <= t1; t += 1 / 30) { const st = H.steps.at(t); const pose = oc.samplePhase(st.phase, undefined, 1); A.place(V(), 0); const { applyPose, BONES } = await import(pathToEngine('human/Clip.js')); applyPose(A, pose, Object.fromEntries(BONES.map((b) => [b, 1]))); os.push(measure(A)); }
  series.ep59source = os;
}
function pathToEngine(f) { return 'file:///' + path.join(ROOT, 'client/src/engine', f).replace(/\\/g, '/'); }

const keys = { twist: 'torso twist (thorax - pelvis yaw, deg)', pelvisYaw: 'pelvis yaw (deg)', swingL: 'left upper-arm swing (deg, + forward)', elbowL: 'left elbow flexion (deg)', clavL: 'left clavicle elevation (deg)', headY: 'head height (cm)', hipsY: 'pelvis height (cm)', hipsX: 'pelvis sideways sway (cm)', headYaw: 'head yaw vs chest (deg)', thighL: 'left thigh swing (deg)' };
const p2p = (a) => Math.max(...a) - Math.min(...a);
const table = {}; for (const k of Object.keys(keys)) { table[k] = {}; for (const [name, s] of Object.entries(series)) table[k][name] = +p2p(s.map((x) => x[k])).toFixed(1); }
console.log(`scene ${sceneId} ${who} ${t0}-${t1}s: peak-to-peak`); console.log(['metric'.padEnd(14), ...Object.keys(series).map((s) => s.padStart(12)), '  lab/src', ...(series.ep59 ? ['  ep59/src59'] : [])].join(' '));
for (const k of Object.keys(keys)) console.log([k.padEnd(14), ...Object.keys(series).map((s) => String(table[k][s]).padStart(12)), (table[k].lab / Math.max(0.01, table[k].source)).toFixed(2).padStart(9), ...(series.ep59 ? [(table[k].ep59 / Math.max(0.01, table[k].ep59source)).toFixed(2).padStart(12)] : [])].join(' '));
fs.writeFileSync(path.join(outDir, `${sceneId}-${who}.json`), JSON.stringify({ scene: sceneId, who, t0, t1, table }, null, 1));

// ---- plots: one panel per metric, one colour per series (raster in node, labels by ffmpeg drawtext)
const W = 900, PH = 120, keysP = ['twist', 'swingL', 'elbowL', 'clavL', 'headY', 'hipsY', 'hipsX', 'thighL']; const H = PH * keysP.length + 30;
const img = Buffer.alloc(W * H * 3, 255); const COL = { source: [40, 40, 40], lab: [0, 110, 220], ep59: [220, 70, 40], ep59source: [150, 150, 150] };
const px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / Math.max(1, n)), y = Math.round(y0 + (y1 - y0) * i / Math.max(1, n)); px(x, y, c); px(x, y + 1, c); } };
keysP.forEach((k, r) => {
  const top = 30 + r * PH; for (let x = 60; x < W - 10; x++) px(x, top + PH - 8, [200, 200, 200]);
  const all = Object.values(series).flatMap((s) => s.map((x) => x[k])); let lo = Math.min(...all), hi = Math.max(...all); if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  for (const [name, s] of Object.entries(series)) { const c = COL[name]; for (let i = 1; i < s.length; i++) line(60 + (i - 1) / (s.length - 1) * (W - 70), top + 8 + (1 - (s[i - 1][k] - lo) / (hi - lo)) * (PH - 20), 60 + i / (s.length - 1) * (W - 70), top + 8 + (1 - (s[i][k] - lo) / (hi - lo)) * (PH - 20), c); }
});
const raw = path.join(outDir, 'tmp.rgb'); fs.writeFileSync(raw, img);
const esc = (s) => s.replace(/:/g, '\\:').replace(/'/g, '').replace(/,/g, '\\,');
const font = "fontfile='C\\:/Windows/Fonts/arial.ttf'";
const texts = [`drawtext=${font}:text='${esc(`${sceneId} / ${who} / ${t0}-${t1} s   black = raw clip FK   blue = lab${series.ep59 ? '   red = ep 59 system   grey = ep 59 source' : ''}`)}':x=8:y=8:fontsize=14:fontcolor=black`,
  ...keysP.map((k, r) => `drawtext=${font}:text='${esc(`${keys[k]}  p2p ${Object.entries(table[k]).map(([n, v]) => `${n} ${v}`).join('  ')}`)}':x=62:y=${30 + r * PH + 2}:fontsize=12:fontcolor=0x333333`)];
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', raw, '-vf', texts.join(','), '-frames:v', '1', path.join(outDir, `${sceneId}-${who}.png`)]); fs.rmSync(raw);
console.log('plot', path.join(outDir, `${sceneId}-${who}.png`));
process.exit(0);
