// Ep 61 v2 LOCOMOTION: one new library clip (CMU source already on disk, retargeted: tools/motion/build/retarget/22_14.json).
// Same entry format as motion/manifest61.mjs; baked by v2/motion/bake61v2.mjs with the library's own bake_clip.mjs.
export const MANIFEST61V2 = [
  { id: 'm61_crouch_greet', src: '22_14', from: 0.8, to: 2.9, mode: 'inplace', category: 'bend', entry: 'stand', exit: 'stand', headLevel: false, trunkLevel: false,
    targets: ['child', 'knees'], tags: ['crouch', 'squat', 'knees', 'welcome', 'to-child', 'ep61', 'v2'],
    notes: 'CMU 22_14 "alternating squats" (subject A), the first squat: knee unlock 0.8-1.0 s (anticipation), knees and hips bend together with an upright back (trunk 24-27 deg), hips 0.65 L at 1.40 s (knees 115 deg), bottom 0.37 L at 1.75 s, rise to standing by 2.6 s, settle. For a welcome crouch the Lab plays the descent to 1.40 s, holds near the bottom at a slow rate (the settle) and plays the rise from the same height (2.12 s); hands to the thighs by IK.',
    desc: 'Real knee crouch (squat) with an upright back, down, (hold), up: Joseph\'s welcome crouch to the children (T8).' },
];
