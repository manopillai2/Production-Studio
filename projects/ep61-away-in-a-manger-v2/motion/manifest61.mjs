// Ep 61 MOTION: library additions for PLAN-B, ids prefixed m61_. Same entry format as tools/motion/scripts/manifest.mjs
// (that file is shared and NOT edited; these entries are baked by bake61.mjs). Times = seconds of the 30 fps retargeted stream.
// New raw sources (CMU, MotionBuilder-friendly BVH, GitHub mirror una-dinosauria/cmu-mocap, no login), copied into
// tools/motion/raw/cmu/ and retargeted with retarget_bvh.py on 17 Dec 2026: 136_27 / 136_28 "Walk on Toes", 136_31 "Quail, quick
// little steps", 22_13 / 23_13 "A passes soda to B" (subjects A and B), 80_27 "setting glass of water", 80_07 "hanging picture".
const LOCO = { category: 'locomotion', mode: 'travel', entry: 'walk', exit: 'walk' };
export const MANIFEST61 = [
  { id: 'm61_tiptoe_walk', src: '136_27', from: 2.4, to: 8.2, loop: { cycles: 2, foot: 'L' }, ...LOCO, band: 'careful', headLevel: 6, tags: ['walk', 'loop', 'tiptoe', 'on-toes', 'quiet', 'ep61'],
    notes: 'Adult performer walking on the balls of the feet (heels never down). Contacts are 0.5 (ball pivot) by design.', desc: 'Tiptoe walk: on the balls of the feet, quiet short steps (T6 / pass 1 doorway, pass 4 exit).' },
  { id: 'm61_toddler_walk', src: '133_21', from: 2.2, to: 4.8, loop: { cycles: 1, foot: 'L' }, ...LOCO, band: 'normal', age: 'toddler-styled', headLevel: false, tags: ['walk', 'loop', 'toddler', 'baby-styled', 'ep61'],
    notes: 'CMU subject 133 "Baby Styled Walk": adult acting a toddler (wide base, arms out). No real child mocap exists (MOTION-SOURCES.md).', desc: 'Toddler-styled walk loop for Teo (adult acting a baby walk).' },
  { id: 'm61_toddler_walk_start_stop', src: '133_21', from: 1.6, to: 5.6, category: 'locomotion', loco: true, mode: 'travel', entry: 'stand', exit: 'stand', band: 'normal', age: 'toddler-styled', headLevel: false, tags: ['walk', 'start', 'stop', 'toddler', 'ep61'],
    desc: 'Toddler-styled: start from standing, about three steps, stop (Teo steps forward to give, T11b).' },
  { id: 'm61_give_object_L', src: '22_13', from: 1.6, to: 3.9, mode: 'inplace', category: 'communication', hands: { l: [[0.5, 1.3]] }, targets: ['partner_hand', 'object'], tags: ['give', 'hand-over', 'pass', 'interaction', 'ep61'],
    notes: 'Source: A passes a soda can to B with the LEFT hand (one hand). Second hand and grip points are layered by IK (MOVE-14).', desc: 'Hand an object over to a partner with the left hand, then withdraw.' },
  { id: 'm61_give_object_R', src: '22_13', mirror: true, from: 1.6, to: 3.9, mode: 'inplace', category: 'communication', hands: { r: [[0.5, 1.3]] }, targets: ['partner_hand', 'object'], tags: ['give', 'hand-over', 'pass', 'interaction', 'mirrored', 'ep61'],
    desc: 'Mirror of m61_give_object_L (right hand gives).' },
  { id: 'm61_receive_object', src: '23_13', from: 1.7, to: 4.4, mode: 'inplace', category: 'communication', hands: { r: [[0.6, 2.7]], l: [[1.1, 2.7]] }, targets: ['partner_hand', 'object'], tags: ['receive', 'take', 'hand-over', 'interaction', 'ep61'],
    notes: 'Source: B takes the can with the right hand, the left hand joins; cut before B drinks.', desc: 'Receive an object from a partner (right hand reaches, left joins), hold it at the chest.' },
  { id: 'm61_receive_object_L', src: '23_13', mirror: true, from: 1.7, to: 4.4, mode: 'inplace', category: 'communication', hands: { l: [[0.6, 2.7]], r: [[1.1, 2.7]] }, targets: ['partner_hand', 'object'], tags: ['receive', 'take', 'hand-over', 'interaction', 'mirrored', 'ep61'],
    desc: 'Mirror of m61_receive_object (left hand reaches first).' },
  { id: 'm61_place_on_shelf', src: '80_27', from: 0.9, to: 3.6, mode: 'inplace', category: 'bend', entry: 'stand', exit: 'stand', headLevel: false, trunkLevel: false, hands: { r: [[0.9, 1.6]] }, targets: ['shelf', 'ledge', 'table', 'object'], tags: ['place', 'set-down', 'shelf', 'reach', 'standing', 'ep61'],
    notes: 'Source "setting glass of water" on a raised surface, standing, right hand leading.', desc: 'Standing reach forward and set an object on a raised surface (shelf, ledge, table), then withdraw.' },
  { id: 'm61_crouch_to_child', src: '139_25', from: 1.0, to: 4.05, category: 'communication', mode: 'travel', loco: true, trunkLevel: false, headLevel: false, targets: ['child'], tags: ['crouch', 'shallow', 'bend', 'to-child', 'welcome', 'ep61'],
    notes: 'The first part of point_direction (CMU 139_25) without the point: one step in, bend the knees to hips 0.79 L (about 0.2 L down), hold, rise.', desc: 'Step to a smaller person, shallow crouch (knees, hips about 0.8 leg lengths), hold, rise.' },
  { id: 'm61_lean_pick_low', src: '69_73', from: 2.1, to: 4.2, mode: 'inplace', category: 'bend', entry: 'stand', exit: 'stand', headLevel: false, trunkLevel: false, hands: 'auto', targets: ['flower', 'object', 'ground'], tags: ['pick-up', 'lean', 'one-hand', 'no-kneel', 'ep61'],
    notes: 'Waist lean with the free leg lifted behind, knees nearly straight (no kneel, no deep crouch); right hand to the ground.', desc: 'Lean over from the waist and pick a small thing off the ground with the right hand (flower), stand up.' },
];
