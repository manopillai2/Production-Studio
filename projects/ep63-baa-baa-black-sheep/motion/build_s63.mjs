// Ep 63 motion builder: bakes s63_* clips from CMU sources already retargeted in tools/motion/build/retarget, merges ONLY s63_* rows into library.json.
//   node projects/ep63-baa-baa-black-sheep/motion/build_s63.mjs [--merge] [ids...]
// Without --merge it only bakes (writes tools/motion/library/clips/s63_*.json) and prints the meta. With --merge it re-reads library.json
// right before writing (other sessions edit it) and adds / replaces s63_* rows only. Back library.json up first (done by hand, dated).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow';
const S = (f) => pathToFileURL(path.join(ROOT, 'tools/motion/scripts', f)).href;
const { bakeClip, writeClip } = await import(S('bake_clip.mjs'));
const { LICENSE } = await import(S('manifest.mjs'));
const LOCO = { category: 'locomotion', mode: 'travel', entry: 'walk', exit: 'walk' };
export const DEFS = [
  { id: 's63_wave_sleepy', src: '111_37', stretch: 1.7, from: 0.17, to: 4.42, mode: 'inplace', category: 'communication', emotion: 'tender', tags: ['wave', 'goodnight', 'sleepy', 'slow', 'gesture', 'ep63'], desc: 'Slow sleepy wave (CMU 111_37 wave stretched 1.7x in time, a legitimate tempo choice, not an amplitude reduction): goodnight wave, 2 slow cycles.' },
  { id: 's63_yawn_slow', src: '141_13', stretch: 1.4, from: 0.14, to: 4.2, mode: 'inplace', headLevel: false, trunkLevel: false, category: 'idle', emotion: 'tender', tags: ['stretch', 'yawn', 'sleepy', 'slow', 'idle', 'ep63'], desc: 'Slow stretch and yawn (CMU 141_13 stretched 1.4x in time) for the drowsy beats (ep 63 144.8-148.4 stretch, 171.6-173.4 yawn).' },
  { id: 's63_tap_reach', src: '80_27', from: 1.2, to: 3.4, mode: 'inplace', category: 'communication', tags: ['tap', 'touch', 'reach', 'count', 'rail', 'shelf', 'ep63'], notes: 'Closest mocap to a count-tap: arms reach to a shelf at chest height, touch, return to waist. Both hands move in the source; PERFORMANCE keeps the tapping hand on the hat by arm IK and holds the other at the waist pose of frame 0 by layering (an offset, not damping).', desc: 'Reach forward to a chest-height surface, touch and withdraw (CMU 80_27 shelf reach).' },
  { id: 's63_toddle_quick', src: '142_14', from: 3, to: 18, loop: { cycles: 2, foot: 'L' }, ...LOCO, band: 'fast', tags: ['walk', 'loop', 'rushed', 'quick', 'toddle', 'ep63'], desc: 'Rushed quick walk loop (CMU 142_14), 2.6 steps/s, for the toddle-run 112.7-116.4 at play rate 0.9-1.1x; needs the high-guard arm layer.' },
];
const args = process.argv.slice(2); const merge = args.includes('--merge'); const ids = args.filter((a) => !a.startsWith('--'));
const defs = DEFS.filter((d) => !ids.length || ids.includes(d.id));
const baked = [];
for (const def of defs) {
  const clip = bakeClip(def); writeClip(clip);
  const m = clip.meta;
  console.log(def.id.padEnd(22), String(clip.frames).padStart(4), 'f', clip.duration + ' s', 'loop', m.loop, 'speed', m.speed, 'cad', m.cadence, 'stride', m.strideLen, 'disp', JSON.stringify(m.rootDisplacement), 'range', JSON.stringify(m.sourceRange), 'plant', m.qa && (m.qa.stanceTravelRetargetCm + '->' + m.qa.stanceTravelBakedCm));
  baked.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...m });
}
if (merge) {
  for (const f of [path.join(ROOT, 'tools/motion/library/library.json'), path.join(ROOT, 'storage/media/motion-library/library.json')]) {
    const lib = JSON.parse(fs.readFileSync(f, 'utf8')); // fresh read, immediately before writing
    for (const e of baked) { const k = lib.clips.findIndex((c) => c.id === e.id); if (k >= 0) lib.clips[k] = e; else lib.clips.push(e); }
    fs.writeFileSync(f, JSON.stringify(lib, null, 1)); console.log('merged', baked.length, 'into', f, '->', lib.clips.length, 'clips');
  }
}
