// Pose data for the contact sheets: world bone rotations/positions of chosen clip frames on mary.glb (glTF space).
//   node tools/motion/scripts/stills.mjs [sheet ...]     -> tools/motion/build/stills/<sheet>.json
// then: blender -b --factory-startup --python tools/motion/scripts/render_stills.py -- [sheet ...]
// Tile frame selectors: number = frame, 'mid' = middle, 'end' = last, 'lhs' = first left heel strike,
// 'Lmid' / 'Rmid' = middle of the first left / right flat stance, 'Lswing' = middle of the first left swing, 't<sec>' = time.
import fs from 'node:fs';
import path from 'node:path';
import { MOTION, BONES, loadRig, fk, frameDeltas } from './lib/rig.mjs';
import { qYaw } from './lib/quat.mjs';
import { ranges } from './contacts.mjs';

export const SHEETS = {
  '1_walk_normal': [['walk_normal', 0, 'L heel strike'], ['walk_normal', 'Lmid', 'L mid-stance'], ['walk_normal', 'Lswing', 'L mid-swing'], ['walk_normal', 'Rmid', 'R mid-stance']],
  '2_walk_variants': [['walk_slow', 'Lswing', 'slow mid-swing'], ['walk_fast', 'Lswing', 'fast mid-swing'], ['walk_careful', 'Lswing', 'careful mid-swing'], ['start_walk', 't1.2', 'start: first step']],
  '3_idle_turn': [['idle_stand_a', 'mid', 'idle a'], ['idle_stand_b', 'mid', 'idle b'], ['turn_in_place_90_L', 'mid', 'turn 90 L mid'], ['stop_walk', 'end', 'stop: end']],
  '4_sit': [['sit_chair_down', 'mid', 'sitting down'], ['sit_chair_idle', 'mid', 'seated idle'], ['stand_up_chair', 'mid', 'standing up'], ['sit_stool_idle', 'mid', 'high stool']],
  '5_bend': [['bend_pick_up', 'low', 'bend, pick up'], ['squat_pick_up', 'low', 'squat pick up'], ['place_down', 'low', 'place down'], ['bend_waist_pick_up_box', 'low', 'waist bend box']],
  '6_carry': [['carry_box_walk', 'Lmid', 'carry box walk'], ['carry_box_walk', 'Lswing', 'carry swing'], ['carry_basket_walk', 'Lmid', 'carry basket'], ['carry_suitcase_walk', 'Lmid', 'carry case']],
  '7_floor': [['kneel_down', 'end', 'kneeling'], ['kneel_inspect_ground', 'low', 'crouch inspect'], ['sit_floor_idle', 'mid', 'sit on floor'], ['squat_place_down', 'low', 'squat']],
  '8_gesture': [['wave_hello', 'mid', 'wave'], ['point_direction', 'mid', 'point'], ['shrug', 'mid', 'shrug'], ['hold_baby_idle', 'mid', 'hold baby']],
};

// ep 60 review sheets: any clip id listed in tools/motion/build/ep60_sheets.json ({ "<sheet>": { "clip": id, "n": 8, "from": 0, "to": null } }) gets evenly spaced tiles.
{
  const f = path.join(MOTION, 'build', 'ep60_sheets.json');
  if (fs.existsSync(f)) for (const [name, d] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')))) {
    const cf = path.join(MOTION, 'library', 'clips', d.clip + '.json'); if (!fs.existsSync(cf)) continue;
    const dur = JSON.parse(fs.readFileSync(cf, 'utf8')).duration; const a = d.from || 0, b = d.to || dur, n = d.n || 8;
    SHEETS[name] = Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / n; return [d.clip, 't' + t.toFixed(3), t.toFixed(2) + ' s']; });
  }
}

function pick(clip, sel) {
  const N = clip.frames;
  if (typeof sel === 'number') return Math.min(N - 1, sel);
  if (sel === 'mid') return Math.floor(N / 2);
  if (sel === 'end') return N - 1;
  if (sel === 'low') { let b = 0; for (let f = 1; f < N; f++) if (clip.hips[f][1] < clip.hips[b][1]) b = f; return b; }
  if (sel.startsWith('t')) return Math.min(N - 1, Math.round(Number(sel.slice(1)) * clip.fps));
  const k = sel[0] === 'L' ? 0 : 1; const c = clip.contacts.map((x) => x[k]);
  if (sel.endsWith('mid')) { const r = ranges(c, (v) => v === 1)[0] || ranges(c)[0]; return r ? Math.floor((r[0] + r[1]) / 2) : Math.floor(N / 2); }
  if (sel.endsWith('swing')) { const r = ranges(c, (v) => v === 0)[0]; return r ? Math.floor((r[0] + r[1]) / 2) : Math.floor(N / 2); }
  return 0;
}

const rig = loadRig(); const L = rig.legLen;
const want = process.argv.slice(2); const out = path.join(MOTION, 'build', 'stills'); fs.mkdirSync(out, { recursive: true });
for (const [name, tiles] of Object.entries(SHEETS)) {
  if (want.length && !want.includes(name)) continue;
  const res = [];
  for (const [id, sel, label] of tiles) {
    const file = path.join(MOTION, 'library', 'clips', id + '.json');
    if (!fs.existsSync(file)) { console.log('skip (no clip)', id); continue; }
    const clip = JSON.parse(fs.readFileSync(file, 'utf8')); const f = pick(clip, sel);
    const [, , yaw] = clip.root[f]; const [dx, dy, dz] = clip.hips[f];
    // character kept at the origin (root translation dropped), root heading kept
    const p = fk(rig, frameDeltas(clip.q, f), [dx * L, L + dy * L, dz * L], qYaw(yaw), [0, 0, 0]);
    res.push({ label: `${id} f${f}\n${label}`, clip: id, frame: f, bones: Object.fromEntries(BONES.map((b, i) => [b, { q: p.W[i], p: p.P[i] }])) });
  }
  if (res.length) { fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ sheet: name, rest: Object.fromEntries(BONES.map((b, i) => [b, rig.restW[i]])), tiles: res })); console.log('sheet', name, res.length, 'tiles'); }
}
