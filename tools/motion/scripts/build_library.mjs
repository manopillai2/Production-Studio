// Build the whole motion library from the manifest.
//   node tools/motion/scripts/build_library.mjs [--m1] [clip ids...]
// Bakes every manifest entry (bake_clip.mjs) into tools/motion/library/clips/<id>.json and writes
// tools/motion/library/library.json = { version, generated, rig, legLengthDefinition, license, credit, poses, clips:[{id, file, ...meta}] }.
// Needs tools/motion/build/retarget/*.json (run retarget_bvh.py in Blender first, see FORMAT.md).
import fs from 'node:fs';
import path from 'node:path';
import { MANIFEST, LICENSE } from './manifest.mjs';
import { bakeClip, writeClip } from './bake_clip.mjs';
import { MOTION } from './lib/rig.mjs';

export const POSES = {
  stand: 'standing upright, feet under the hips, arms down',
  walk: 'mid-gait (any phase of a walk cycle)',
  sit_chair: 'seated on a chair/stool/bench, thighs about horizontal, feet on the floor',
  sit_floor: 'seated on the floor',
  kneel: 'kneeling on one or both knees',
  squat: 'deep squat / crouch, heels near the hips',
  bend: 'standing, trunk bent forward from the hips, hands low',
  carry: 'standing or walking with both hands holding an object in front of the body',
  hold: 'standing with arms cradling something against the chest (baby-like hold)',
  lying: 'lying on the ground',
};

const args = process.argv.slice(2); const m1 = args.includes('--m1'); const ids = args.filter((a) => !a.startsWith('--'));
const defs = MANIFEST.filter((d) => (!m1 || d.m1) && (!ids.length || ids.includes(d.id)));
const libFile = path.join(MOTION, 'library', 'library.json');
const old = fs.existsSync(libFile) ? JSON.parse(fs.readFileSync(libFile, 'utf8')) : { clips: [] };
const entries = new Map(old.clips.map((c) => [c.id, c]));
let n = 0;
for (const def of defs) {
  const clip = bakeClip(def); writeClip(clip); n++;
  entries.set(def.id, { id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  console.log(`${def.id.padEnd(26)} ${String(clip.frames).padStart(4)} f  ${clip.meta.category.padEnd(13)} speed ${clip.meta.speed} cad ${clip.meta.cadence} disp ${clip.meta.rootDisplacement.join(',')} plant ${clip.meta.qa.stanceTravelRetargetCm}->${clip.meta.qa.stanceTravelBakedCm} cm`);
}
// drop entries whose clip is no longer in the manifest
const known = new Set(MANIFEST.map((d) => d.id));
for (const id of [...entries.keys()]) if (!known.has(id)) entries.delete(id);
const order = MANIFEST.map((d) => d.id).filter((id) => entries.has(id));
const lib = {
  version: 1, generated: new Date().toISOString(), fps: 30,
  rig: { reference: 'storage/media/episode-58-cast/mary.glb', bones: 26, legLength: 'hip joint height above the ground at bind (Hips bind y; Mary 0.465 m). Clip hips/root values are in these units.' },
  format: 'docs/animation/ARCHITECTURE.md (clip format) and tools/motion/FORMAT.md (conventions)',
  license: LICENSE.short, credit: LICENSE.credit, terms: LICENSE.terms,
  descriptionCredit: 'Motion capture: some motion data from mocap.cs.cmu.edu (CMU Graphics Lab Motion Capture Database, funded by NSF EIA-0196217).',
  poses: POSES,
  clips: order.map((id) => entries.get(id)),
};
fs.writeFileSync(libFile, JSON.stringify(lib, null, 1));
console.log(`baked ${n}, library.json has ${lib.clips.length} clips`);
