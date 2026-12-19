// Ep 64 MOTION: library additions for PLAN-A/B, ids prefixed m64_. Same entry format as tools/motion/scripts/manifest.mjs
// (that file is shared and NOT edited; these entries are baked by bake64.mjs). Times = seconds of the 30 fps retargeted stream.
// No new raw sources: both clips cut CMU 69_18 "turn in place (opposite direction)", already retargeted. Chosen with
// turnsurvey64.mjs (heading unwrapped): the source holds a quick 90 deg pivot at 2.65-3.75 s (-84 -> -174 deg, mean 82 deg/s) and a
// second at 4.15-5.2 s (86 deg); the library's turn_in_place_90_* start at 0.9 s and take 1.87 s (51 deg/s), too slow for PLAN
// turns of 82/87/170 deg in 0.9/1.0/1.9 s. Plan gate: heading <= 95 deg/s (mean over the turn), no speed scaling.
export const MANIFEST64 = [
  { id: 'm64_turn_90_quick_R', src: '69_18', from: 2.5, to: 3.95, mode: 'turn', category: 'locomotion', loco: true, entry: 'stand', exit: 'stand', band: 'normal', tags: ['turn', 'in-place', '90', 'right', 'quick', 'ep64'],
    notes: 'CMU 69_18 first quick pivot, about 90 deg in 1.1 s (82 deg/s) plus 0.3 s settle. For 82 deg at 159.0 and 87 deg at 104.4 (PLAN story map).', desc: 'Quick 90 degree turn on the spot to the right (about 1.4 s, 82 deg/s mean), then settle.' },
  { id: 'm64_turn_90_quick_L', src: '69_18', mirror: true, from: 2.5, to: 3.95, mode: 'turn', category: 'locomotion', loco: true, entry: 'stand', exit: 'stand', band: 'normal', tags: ['turn', 'in-place', '90', 'left', 'quick', 'mirrored', 'ep64'],
    desc: 'Mirror of m64_turn_90_quick_R.' },
  { id: 'm64_turn_170_R', src: '69_18', from: 2.5, to: 5.1, mode: 'turn', category: 'locomotion', loco: true, entry: 'stand', exit: 'stand', band: 'normal', tags: ['turn', 'in-place', '170', 'right', 'quick', 'ep64'],
    notes: 'CMU 69_18 two quick pivots in a row (-84 to -253 deg, about 170 deg in 2.5 s, 68 deg/s mean, 0.35 s pause between). Start 0.5 s before the PLAN turn at 9.6 (allowed: B may move a body action <= 0.5 s).', desc: 'Stepped turn of about 170 degrees on the spot to the right (2.6 s, 68 deg/s mean).' },
  { id: 'm64_turn_170_L', src: '69_18', mirror: true, from: 2.5, to: 5.1, mode: 'turn', category: 'locomotion', loco: true, entry: 'stand', exit: 'stand', band: 'normal', tags: ['turn', 'in-place', '170', 'left', 'quick', 'mirrored', 'ep64'],
    desc: 'Mirror of m64_turn_170_R.' },
];
