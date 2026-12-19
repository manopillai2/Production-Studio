// Ep 62 MOTION builder: bakes the f62_* clips from ALREADY retargeted CMU sources (tools/motion/build/retarget/*.json; no Blender needed)
// and merges ONLY f62_ entries into library.json (tools/motion/library and the storage mirror). Same pattern as tools/motion/scripts/build_r60.mjs.
//   node projects/ep62-old-macdonald-farm/motion/build_f62.mjs [--bake-only] [ids...]
// Never damps capture: no smoothing, no clamps beyond the shared bake pipeline (enforceLimits for hands/feet/neck anatomy, foot plant, head/trunk level).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const S = (f) => pathToFileURL(path.join(ROOT, 'tools', 'motion', 'scripts', f)).href;
const { bakeClip, writeClip } = await import(S('bake_clip.mjs'));
const { MOTION } = await import(S('lib/rig.mjs'));

const T = 'ep62';
export const DEFS = [
  { id: 'f62_elbow_flap', src: '18_15', stretch: 1.5, from: 11.4, to: 13.5, loop: { cycles: 1, exact: true }, mode: 'inplace', category: 'play', emotion: 'happy', headLevel: false, trunkLevel: false,
    tags: ['elbow-flap', 'wings', 'chicken', 'duck', 'flap', 'loop', 'happy', T], desc: 'Elbow flap (chicken-dance wings): elbows out at shoulder height pumping up and down, hands at the chin. CMU 18_15 7.6-9.0 s slowed 1.5x to about 2.2 flaps/s (4 flaps in 2.1 s), loopable.' },
  { id: 'f62_cheer_arms_up', src: '79_69', from: 2.9, to: 4.6, mode: 'inplace', category: 'emotion', emotion: 'happy', headLevel: false, trunkLevel: false,
    tags: ['cheer', 'arms-up', 'hooray', 'joy', 'v-arms', T], desc: 'Cheer: both arms swing up into a V above the head (wrists about 0.4 leg-lengths above the head), hold about 0.7 s, lower. CMU 79_69 "very happy".' },
  { id: 'f62_cheer_arms_out_up', src: '79_69', from: 0.8, to: 2.1, mode: 'inplace', category: 'emotion', emotion: 'happy', headLevel: false, trunkLevel: false,
    tags: ['cheer', 'arms-out', 'arms-up', 'open-arms', 'joy', T], desc: 'Arms fling out wide at shoulder height, then rise above the head and drop. CMU 79_69 first burst. Use for "Old MacDonald" big-O arms.' },
  { id: 'f62_open_arms_welcome', src: '143_36', from: 0.2, to: 1.0, mode: 'inplace', category: 'communication', emotion: 'happy', headLevel: false, trunkLevel: false,
    tags: ['welcome', 'open-arms', 'arms-out', 'greeting', T], desc: 'Arms open wide to the sides at shoulder height (wrists about 1.0-1.3 leg-lengths out) from rest. CMU 143_36 airplane start; the source then runs, so only the opening is used.' },
  { id: 'f62_hat_tip', src: '80_27', from: 5.2, to: 7.6, mode: 'inplace', category: 'communication', headLevel: false, trunkLevel: false,
    tags: ['hat-tip', 'salute', 'hand-to-head', 'greeting', T], desc: 'Right hand rises to the forehead/hat-brim (wrist at head height, forward of the face), holds about 1 s, lowers. CMU 80_27 5.4-7.2 s. Hand-to-brim contact is a PERFORMANCE layer (wrist IK to the hat brim).' },
  { id: 'f62_hand_on_hat', src: '40_10', from: 19.2, to: 22.0, mode: 'inplace', category: 'communication', headLevel: false, trunkLevel: false,
    tags: ['hat', 'hand-to-head', 'hand-on-hat', 'elbow-out', T], desc: 'Right hand goes to the top of the head (wrist 0.2 leg-lengths above the head, elbow out and up) and stays about 1.5 s, then drops. CMU 40_10 wait-for-bus head touch. Use for "hand clamped on his hat" in the gust.' },
  { id: 'f62_belly_laugh', src: '79_70', from: 1.2, to: 4.6, mode: 'inplace', category: 'emotion', emotion: 'happy', headLevel: false, trunkLevel: false,
    tags: ['laugh', 'belly-laugh', 'bend', 'hands-on-belly', T], desc: 'Laughing bent forward with both hands low at the belly, then up with the head back and the arm swing. CMU 79_70 1.2-4.6 s (the shorter, bigger half of library clip laugh).' },
];

const args = process.argv.slice(2); const bakeOnly = args.includes('--bake-only'); const ids = args.filter((a) => !a.startsWith('--'));
const defs = DEFS.filter((d) => !ids.length || ids.includes(d.id));
const baked = [];
for (const def of defs) {
  const clip = bakeClip(def); writeClip(clip);
  const mirror = path.join(ROOT, 'storage', 'media', 'motion-library', 'clips'); fs.mkdirSync(mirror, { recursive: true });
  fs.copyFileSync(path.join(MOTION, 'library', 'clips', def.id + '.json'), path.join(mirror, def.id + '.json'));
  baked.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  const q = clip.meta.qa;
  console.log(def.id.padEnd(24), String(clip.frames).padStart(4), 'f', clip.duration + ' s', 'disp', clip.meta.rootDisplacement.join(','), 'plant', q.stanceTravelRetargetCm + '->' + q.stanceTravelBakedCm, 'limit', JSON.stringify(q.limitFix), 'hipsDrop', q.hipsDropMaxCm);
}
if (!bakeOnly) {
  const stamp = new Date().toISOString().slice(0, 10);
  for (const f of [path.join(MOTION, 'library', 'library.json'), path.join(ROOT, 'storage', 'media', 'motion-library', 'library.json')]) {
    const bk = f.replace(/library\.json$/, `library.backup-${stamp}-before-f62.json`); if (!fs.existsSync(bk)) fs.copyFileSync(f, bk);
    const lib = JSON.parse(fs.readFileSync(f, 'utf8')); // fresh read immediately before writing
    for (const e of baked) { const k = lib.clips.findIndex((c) => c.id === e.id); if (k >= 0) lib.clips[k] = e; else lib.clips.push(e); }
    fs.writeFileSync(f, JSON.stringify(lib, null, 1)); console.log('merged', baked.length, 'into', f, '->', lib.clips.length, 'clips');
  }
}
