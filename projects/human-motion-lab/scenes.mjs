// Motion Lab: THE LIST of movement tests. `node scenes.mjs` writes performance-lab.json (read by client/src/engine/HumanLab.js).
// One scene = one review file storage/media/motion-lab/<file>.mp4. Both people in every test. Positions in metres, heading in degrees
// (0 faces +z = toward the default camera side, 90 faces +x). Track segments: { clip, dur (scene s), at (clip s), rate, mirror,
// blend (s, crossfade in), pingpong, upper: { clip, mask: upper|arms, w } }. Cameras: list of { until?, kind: track|static,
// view: front|side|back|34|34back|left, dist, h, fov, lookY } computed from the baked bodies by direction.mjs.
import fs from 'node:fs';
const idle = (dur, clip = 'idle_stand_a', blend = 0.5) => ({ clip, dur, pingpong: true, blend });
const SIDE = { mary: -0.6, joseph: 0.6 };
const pair = (fn) => ({ mary: fn('mary', SIDE.mary), joseph: fn('joseph', SIDE.joseph) });
const cast = { mary: { armOut: 5, rateK: 1 }, joseph: { armOut: 4, rateK: 0.92 } };
// hands-clear-of-the-robe ellipse per 5 cm band around the Hips (y cm, half-width x, front, back; from bodyw.mjs on the v3 meshes)
const CLEAR = {
  mary: { margin: 0.08, rows: [[-25, 22.3, 17.9, 18.2], [-20, 21.1, 17.8, 16.9], [-15, 19.6, 17.2, 16.0], [-10, 18.5, 16.4, 15.1], [-5, 17.5, 15.9, 14.5], [0, 16.4, 15.3, 13.9], [5, 15.6, 14.8, 13.2], [10, 14.6, 14.9, 13.0], [15, 14.2, 14.9, 12.7], [20, 14.3, 14.8, 12.4], [25, 14.7, 14.7, 12.1], [30, 15.2, 14.7, 11.9], [35, 15.9, 14.9, 11.6], [40, 16.2, 15.0, 11.1]] },
  joseph: { margin: 0.10, rows: [[-25, 33.9, 23.8, 29.1], [-20, 32.7, 23.8, 27.3], [-15, 31.0, 23.6, 26.2], [-10, 29.9, 23.3, 25.4], [-5, 28.8, 23.1, 24.8], [0, 27.3, 22.8, 24.0], [5, 26.2, 22.9, 23.0], [10, 25.3, 23.3, 23.0], [15, 25.1, 23.3, 22.9], [20, 24.4, 22.8, 22.4], [25, 24.4, 22.2, 21.1], [30, 25.0, 22.4, 20.4], [35, 25.5, 22.6, 20.1], [40, 26.1, 23.0, 19.7]] },
};
const P = (n, o) => ({ ...cast[n], ...o });

export const SCENES = [
  // ---------------------------------------------------------------- walking
  { id: 'walk-front', file: '01 Walk - front', title: 'Walk, front view', dur: 10, caption: 'Walk - front view (both, side by side)',
    people: pair((n, x) => P(n, { armClear: CLEAR[n], start: [x, -3.2], heading: 0, track: [{ clip: 'walk_brisk', dur: 8.2 }, { clip: 'stop_walk', dur: 1.8, at: 0.4, blend: 0.5 }], face: { smile: 0.45 } })),
    cams: [{ kind: 'track', view: 'front', dist: 3.6, h: 0.95, fov: 36 }] },
  { id: 'walk-side', file: '02 Walk - side', title: 'Walk, side view', dur: 10, caption: 'Walk - side view (Mary in front, Joseph behind)',
    people: { mary: P('mary', { armClear: CLEAR.mary, start: [-1.2, 0], heading: 90, track: [{ clip: 'walk_brisk', dur: 10.5 }] }), joseph: P('joseph', { armClear: CLEAR.joseph, start: [-2.6, 0], heading: 90, track: [{ clip: 'walk_brisk', dur: 10.5 }] }) },
    cams: [{ kind: 'track', view: 'side', dist: 4.2, h: 0.9, fov: 38 }] },
  { id: 'walk-34', file: '03 Walk - three-quarter', title: 'Walk, three-quarter view', dur: 10, caption: 'Walk - three-quarter view',
    people: pair((n, x) => P(n, { start: [x, -3.0], heading: 0, track: [{ clip: 'walk_brisk', dur: 10.5 }] })),
    cams: [{ kind: 'track', view: '34', dist: 3.8, h: 1.0, fov: 38 }] },
  { id: 'walk-away', file: '04 Walk - away', title: 'Walk away from the camera', dur: 9, caption: 'Walk - away from the camera (back view)',
    people: pair((n, x) => P(n, { start: [-x, 2.0], heading: 180, track: [{ clip: 'walk_brisk', dur: 9.5 }] })),
    cams: [{ kind: 'track', view: 'back', dist: 3.4, h: 1.05, fov: 38 }] },
  { id: 'walk-slow-fast', file: '05 Walk - slow then fast', title: 'Slow walk, then fast walk', dur: 11, caption: 'Slow walk (first half), then fast walk',
    people: { mary: P('mary', { start: [-2.0, 0], heading: 90, track: [{ clip: 'walk_slow', dur: 5.5 }, { clip: 'walk_fast', dur: 6, blend: 0.8 }] }), joseph: P('joseph', { start: [-3.3, 0], heading: 90, track: [{ clip: 'walk_slow', dur: 5.5 }, { clip: 'walk_fast', dur: 6, blend: 0.8 }] }) },
    cams: [{ until: 5.5, kind: 'track', view: 'side', dist: 4.2, h: 0.9, fov: 38 }, { kind: 'track', view: 'side', dist: 4.6, h: 0.9, fov: 40 }] },
  // ---------------------------------------------------------------- running
  { id: 'run-side', file: '06 Run - side', title: 'Run, side view', dur: 10, caption: 'Run - start, jog, stop (side view)',
    people: { mary: P('mary', { start: [-3.0, 0], heading: 90, track: [idle(0.8), { clip: 'run_start', dur: 1.3, at: 0.3, blend: 0.3 }, { clip: 'run_jog', dur: 5.0, blend: 0.25 }, { clip: 'run_stop', dur: 1.7, at: 0.25, blend: 0.25 }, idle(1.5)], face: { smile: 0.5 } }),
              joseph: P('joseph', { start: [-4.4, 0], heading: 90, track: [idle(0.8), { clip: 'run_start', dur: 1.3, at: 0.3, blend: 0.3 }, { clip: 'run_jog_b', dur: 5.0, blend: 0.25 }, { clip: 'run_stop', dur: 1.7, at: 0.25, blend: 0.25 }, idle(1.5)] }) },
    cams: [{ until: 2.0, kind: 'track', view: 'side', dist: 4.0, h: 0.9, fov: 40 }, { until: 7.4, kind: 'track', view: 'side', dist: 4.4, h: 0.9, fov: 40 }, { kind: 'track', view: 'side', dist: 4.0, h: 0.9, fov: 40 }] },
  { id: 'run-front', file: '07 Run - front three-quarter', title: 'Run toward the camera', dur: 8, caption: 'Run - toward the camera (three-quarter)',
    people: pair((n, x) => P(n, { start: [x, -6.5], heading: 0, track: [{ clip: n === 'mary' ? 'run_jog' : 'run_jog_b', dur: 6.2 }, { clip: 'run_stop', dur: 1.7, at: 0.25, blend: 0.25 }, idle(1.0)] })),
    cams: [{ kind: 'track', view: '34', dist: 4.4, h: 1.0, fov: 40 }] },
  // ---------------------------------------------------------------- sitting
  { id: 'sit-stand', file: '08 Sit down and stand up - chair and bench', title: 'Sit down, sit, stand up', dur: 10, caption: 'Sit down, sit still, stand up (Mary: chair, Joseph: bench)',
    people: { mary: P('mary', { start: [-0.7, 0], heading: 0, track: [idle(1.0), { clip: 'sit_chair_down', dur: 1.6, blend: 0.4 }, { clip: 'sit_chair_idle', dur: 3.8, pingpong: true, blend: 0.3 }, { clip: 'stand_up_chair', dur: 1.6, blend: 0.3 }, idle(2.4)], look: [[2.8, 'partner', 0.6, 0.8], [6.0, null, 0, 0.8]] }),
              joseph: P('joseph', { start: [0.75, 0], heading: 0, track: [idle(1.2), { clip: 'sit_stool_down', dur: 2.4, blend: 0.4 }, { clip: 'sit_stool_idle', dur: 3.4, blend: 0.3 }, { clip: 'stand_up_stool', dur: 1.7, blend: 0.3 }, idle(1.8)], look: [[3.4, 'partner', 0.6, 0.8], [6.4, null, 0, 0.8]] }) },
    props: [{ id: 'chair', kind: 'chair', who: 'mary', window: [2.2, 6.4] }, { id: 'bench', kind: 'bench', who: 'joseph', window: [3.4, 6.8] }],
    cams: [{ kind: 'static', view: '34', dist: 3.9, h: 1.0, fov: 36, at: 'start' }] },
  // ---------------------------------------------------------------- starting, stopping, turning
  { id: 'start-stop', file: '09 Start and stop', title: 'Start walking, stop', dur: 11, caption: 'Start walking from standing, then stop',
    people: { mary: P('mary', { start: [-2.2, 0], heading: 90, track: [idle(1.2), { clip: 'start_walk', dur: 3.0, blend: 0.4 }, { clip: 'walk_brisk', dur: 2.6, blend: 0.4 }, { clip: 'stop_walk', dur: 2.2, at: 0.2, blend: 0.4 }, idle(2.4)] }),
              joseph: P('joseph', { start: [-3.6, 0], heading: 90, track: [idle(1.6), { clip: 'start_walk_b', dur: 2.3, blend: 0.4 }, { clip: 'walk_brisk', dur: 3.0, blend: 0.4 }, { clip: 'stop_walk_b', dur: 2.6, at: 0.2, blend: 0.4 }, idle(2.0)] }) },
    cams: [{ kind: 'track', view: 'side', dist: 4.6, h: 0.95, fov: 40 }] },
  { id: 'turn-place', file: '10 Turn on the spot - 90 and 180', title: 'Turn on the spot', dur: 11, caption: 'Turn on the spot: 90 degrees, then 180 degrees',
    people: pair((n, x) => P(n, { start: [x * 1.2, 0], heading: 0, track: [idle(1.0), { clip: n === 'mary' ? 'turn_in_place_90_R' : 'turn_in_place_90_L', dur: 2.0, blend: 0.4 }, idle(1.6), { clip: n === 'mary' ? 'turn_180_L' : 'turn_180_R', dur: 3.4, blend: 0.4 }, idle(3.0)] })),
    cams: [{ kind: 'static', view: '34', dist: 4.2, h: 1.1, fov: 38, heading: 0 }] },
  { id: 'turn-walk', file: '11 Turn while walking', title: 'Turn while walking', dur: 10, caption: 'Turn 90 degrees while walking',
    people: { mary: P('mary', { start: [-1.4, 1.6], heading: 180, track: [{ clip: 'walk_brisk', dur: 2.2 }, { clip: 'walk_turn_smooth_90_L', dur: 3.0, blend: 0.4 }, { clip: 'walk_brisk', dur: 3.0, blend: 0.4 }, { clip: 'stop_walk', dur: 2.0, at: 0.2, blend: 0.4 }] }),
              joseph: P('joseph', { start: [-0.4, 2.6], heading: 180, track: [{ clip: 'walk_brisk', dur: 2.6 }, { clip: 'walk_turn_90_L', dur: 3.4, blend: 0.4 }, { clip: 'walk_brisk', dur: 2.2, blend: 0.4 }, { clip: 'stop_walk', dur: 2.0, at: 0.2, blend: 0.4 }] }) },
    cams: [{ kind: 'track', view: '34', dist: 4.6, h: 1.2, fov: 40 }] },
  // ---------------------------------------------------------------- objects
  { id: 'pick-place', file: '12 Pick up and put down', title: 'Pick up and put down', dur: 12, caption: 'Bend and pick up, hold, put down (Mary: from the waist, Joseph: with the knees)',
    people: { mary: P('mary', { start: [-0.75, 0], heading: 0, track: [idle(0.8), { clip: 'bend_pick_up', dur: 3.6, blend: 0.4 }, { clip: 'carry_box_idle', dur: 2.6, pingpong: true, blend: 0.6 }, { clip: 'place_down', dur: 2.6, blend: 0.6 }, idle(2.4)], look: [[0.6, 'box', 0.8, 0.5], [3.6, null, 0, 0.8], [5.6, 'box', 0.6, 0.5]] }),
              joseph: P('joseph', { start: [0.75, 0], heading: 0, track: [idle(1.2), { clip: 'squat_pick_up', dur: 2.6, blend: 0.4 }, { clip: 'carry_box_idle', dur: 3.2, pingpong: true, blend: 0.6 }, { clip: 'squat_place_down', dur: 2.4, blend: 0.6 }, idle(2.6)] }) },
    props: [{ id: 'basket', kind: 'basket', who: 'mary', hold: 'sides', from: { low: [1.2, 4.4] }, to: { low: [7.4, 10.0] } }, { id: 'box', kind: 'box', who: 'joseph', hold: 'sides', from: { low: [1.6, 3.8] }, to: { low: [7.2, 9.6] } }],
    cams: [{ kind: 'static', view: '34', dist: 3.8, h: 1.0, fov: 36 }] },
  { id: 'carry', file: '13 Carry a basket and a box', title: 'Carry a basket and a box', dur: 10, caption: 'Walk carrying a basket (Mary) and a box (Joseph)',
    people: { mary: P('mary', { start: [-1.4, 0], heading: 90, track: [{ clip: 'carry_box_walk', dur: 10.5 }] }), joseph: P('joseph', { start: [-2.8, 0], heading: 90, track: [{ clip: 'carry_box_walk', dur: 10.5 }] }) },
    props: [{ id: 'basket', kind: 'basket', who: 'mary', from: 0, to: 11 }, { id: 'box', kind: 'box', who: 'joseph', from: 0, to: 11 }],
    cams: [{ kind: 'track', view: '34', dist: 4.2, h: 1.0, fov: 38 }] },
  { id: 'baby', file: '14 Carry the baby', title: 'Carry the baby', dur: 10, caption: 'Mary carries the baby in her arms while they walk, then stops',
    people: { mary: P('mary', { start: [-0.6, -2.2], heading: 0, track: [{ clip: 'walk_slow', dur: 6.6, upper: { clip: 'hold_baby_idle', mask: 'upper', w: 1, pingpong: true } }, { clip: 'hold_baby_idle', dur: 4.0, pingpong: true, at: 1.0, blend: 0.8 }], look: [[0, 'baby', 0.5, 0.6], [3.0, 'partner', 0.4, 0.8], [5.4, 'baby', 0.7, 0.8]], face: { smile: 0.6 } }),
              joseph: P('joseph', { start: [0.8, -2.4], heading: 0, track: [{ clip: 'walk_slow', dur: 6.8 }, idle(4.0)], look: [[2.0, 'baby', 0.5, 0.8], [7.0, 'baby', 0.8, 0.8]], face: { smile: 0.5 } }) },
    props: [{ id: 'baby', kind: 'baby', who: 'mary', toChest: 0.15, dy: -0.03 }],
    cams: [{ kind: 'track', view: '34', dist: 3.4, h: 1.05, fov: 36 }] },
  // ---------------------------------------------------------------- gestures
  { id: 'wave-point', file: '15 Wave hello and point', title: 'Wave and point', dur: 10, caption: 'Wave hello (Mary), point the way (Joseph)',
    people: { mary: P('mary', { start: [-0.7, 0], heading: 15, track: [idle(0.8), { clip: 'wave_hello', dur: 2.4, blend: 0.4 }, idle(1.6), { clip: 'wave_short', dur: 2.5, blend: 0.4 }, idle(3.0)], face: { smile: [[0, 0.4], [0.8, 0.75]] } }),
              joseph: P('joseph', { start: [0.7, 0], heading: -15, track: [idle(1.0), { clip: 'point_direction', dur: 5.2, blend: 0.4 }, idle(4.0)], talk: [[1.8, 3.6]] }) },
    cams: [{ kind: 'static', view: 'front', dist: 3.6, h: 1.0, fov: 36, heading: 0 }] },
  { id: 'talk-shrug', file: '16 Talk with the hands and shrug', title: 'Talk and shrug', dur: 11, caption: 'Joseph explains with his hands; Mary listens, then shrugs',
    people: { mary: P('mary', { start: [-0.55, 0], heading: 50, track: [{ clip: 'talk_listen_idle', dur: 5.6, pingpong: true }, { clip: 'shrug', dur: 2.3, blend: 0.4 }, idle(3.2)], look: [[0, 'partner', 0.9, 0.5]], talk: [[6.0, 7.6]], face: { brow: [[5.6, 0.4], [8.2, 0]] } }),
              joseph: P('joseph', { start: [0.55, 0], heading: -50, track: [{ clip: 'talk_explain', dur: 5.2 }, { clip: 'talk_explain', dur: 3.5, at: 1.0, mirror: true, blend: 0.5 }, idle(2.4)], look: [[0, 'partner', 0.9, 0.5]], talk: [[0.3, 5.0], [5.6, 8.4]] }) },
    cams: [{ kind: 'static', view: 'front', dist: 3.4, h: 1.05, fov: 34, heading: 0 }] },
  { id: 'bow-curtsey', file: '17 Bow and curtsey', title: 'Bow and curtsey', dur: 9, caption: 'Joseph bows, Mary curtseys',
    people: { mary: P('mary', { start: [-0.65, 0], heading: 0, track: [idle(2.0), { clip: 'curtsey', dur: 3.2, blend: 0.4 }, idle(3.8)], face: { smile: 0.6 } }),
              joseph: P('joseph', { start: [0.65, 0], heading: 0, track: [idle(0.8), { clip: 'bow', dur: 3.4, blend: 0.4 }, idle(4.8)], face: { smile: 0.5 } }) },
    cams: [{ kind: 'static', view: '34', dist: 3.6, h: 1.0, fov: 36, heading: 0 }] },
  { id: 'hold-hands', file: '18 Hold hands and walk', title: 'Hold hands and walk', dur: 10, caption: 'Walk holding hands (no hug clip exists: hands on shoulders at the end)',
    people: { mary: P('mary', { start: [-0.36, -2.8], heading: 0, track: [{ clip: 'walk_slow', dur: 6.4 }, { clip: 'stop_walk_slow', dur: 1.4, at: 1.2, blend: 0.5 }, idle(0.6), { clip: 'comfort_hands_on_shoulders', dur: 2.2, at: 0.6, blend: 0.5, mirror: false }], look: [[1.5, 'partner', 0.6, 0.8], [3.5, null, 0, 0.8], [7.4, 'partner', 0.9, 0.6]], heading: 0, face: { smile: 0.6 } }),
              joseph: P('joseph', { start: [0.36, -2.8], heading: 0, track: [{ clip: 'walk_slow', dur: 6.4 }, { clip: 'stop_walk_slow', dur: 1.4, at: 1.2, blend: 0.5 }, idle(2.8)], look: [[2.2, 'partner', 0.6, 0.8], [4.4, null, 0, 0.8], [7.4, 'partner', 0.9, 0.6]], face: { smile: 0.55 } }) },
    holdHands: { from: 0.3, to: 7.4, mary: 'Left', joseph: 'Right', at: 0.45 }, // the inner hands (Mary walks on Joseph's right)
    cams: [{ kind: 'track', view: '34', dist: 3.4, h: 1.0, fov: 36 }] },
  // ---------------------------------------------------------------- standing life, emotions, low poses, face
  { id: 'idle', file: '19 Standing idle - breathing, weight shift, looking around', title: 'Lively idle', dur: 12, caption: 'Standing: breathing, weight shifts, looking around, blinking',
    people: { mary: P('mary', { start: [-0.55, 0], heading: 10, track: [{ clip: 'idle_stand_b', dur: 12.5, pingpong: true }], look: [[1.5, [-3, 1.2, 2], 0.6, 0.6], [4.0, 'partner', 0.8, 0.5], [6.8, [2, 0.3, 3], 0.5, 0.6], [9.5, null, 0, 0.8]] }),
              joseph: P('joseph', { start: [0.55, 0], heading: -10, track: [{ clip: 'idle_stand_a', dur: 7.0, pingpong: true }, { clip: 'idle_hands_on_hips', dur: 5.5, pingpong: true, blend: 1.0 }], look: [[2.5, [3, 2.0, 1], 0.6, 0.6], [5.0, 'partner', 0.8, 0.5], [8.0, null, 0, 0.8]] }) },
    cams: [{ kind: 'static', view: 'front', dist: 3.0, h: 1.05, fov: 34, heading: 0, lookY: 0.78 }] },
  { id: 'emotions', file: '20 Happy, sad, scared body language', title: 'Happy, sad, scared', dur: 12, caption: 'Body language: happy (0-4 s), sad (4-8 s), scared (8-12 s)',
    people: { mary: P('mary', { start: [-0.65, 0], heading: 0, track: [{ clip: 'happy_bounce', dur: 4.0, at: 0.5 }, { clip: 'sad_slump', dur: 4.0, at: 1.5, blend: 0.7 }, { clip: 'scared', dur: 4.5, at: 0.5, blend: 0.5 }], face: { smile: [[0, 0.8], [3.7, 0.05]], sad: [[3.7, 0.8], [7.6, 0]], fear: [[7.6, 0.8]] } }),
              joseph: P('joseph', { start: [0.65, 0], heading: 0, track: [{ clip: 'laugh', dur: 4.0, at: 0.5 }, { clip: 'sad_slump', dur: 4.0, at: 3.0, blend: 0.7 }, { clip: 'scared', dur: 4.5, at: 2.0, blend: 0.5 }], face: { smile: [[0, 0.8], [3.7, 0.05]], sad: [[3.7, 0.8], [7.6, 0]], fear: [[7.6, 0.8]], jaw: [[0, 0.3], [3.7, 0]] } }) },
    cams: [{ kind: 'static', view: '34', dist: 3.6, h: 1.0, fov: 36, heading: 0 }] },
  { id: 'kneel-crouch', file: '21 Kneel and crouch', title: 'Kneel and crouch', dur: 11, caption: 'Kneel down and look at the ground (Mary), crouch (Joseph)',
    people: { mary: P('mary', { start: [-0.7, 0], heading: 0, track: [idle(1.0), { clip: 'kneel_down', dur: 1.2, blend: 0.4 }, { clip: 'kneel_inspect_ground', dur: 5.4, pingpong: true, blend: 0.4 }, { clip: 'kneel_down', dur: 1.4, at: 1.06, rate: -0.8, blend: 0.4 }, idle(2.0)] }),
              joseph: P('joseph', { start: [0.7, 0], heading: 0, track: [idle(1.4), { clip: 'crouch_inspect_ground_b', dur: 6.4, pingpong: true, blend: 0.6 }, idle(3.2)] }) },
    cams: [{ kind: 'static', view: '34', dist: 3.6, h: 0.9, fov: 36, heading: 0, lookY: 0.55 }] },
  { id: 'face', file: '22 Face - blink, look, smile, talk', title: 'Face close-up', dur: 9, caption: 'Faces: blinking, eyes looking around, smile, talking',
    people: { mary: P('mary', { start: [-0.58, 0], heading: 15, track: [{ clip: 'talk_listen_idle', dur: 9.5, pingpong: true }], look: [[0, 'partner', 0.7, 0.4], [4.5, 'camera', 0.5, 0.5]], talk: [[5.2, 8.0]], face: { smile: [[0, 0.3], [2.5, 0.85], [5.0, 0.35]] } }),
              joseph: P('joseph', { start: [0.58, 0], heading: -12, track: [{ clip: 'talk_explain', dur: 4.8 }, { clip: 'talk_listen_idle', dur: 4.7, pingpong: true, blend: 0.6 }], look: [[0, 'partner', 0.8, 0.4]], talk: [[0.4, 4.4]], face: {} }) },
    cams: [{ kind: 'static', view: 'front', dist: 1.9, h: 1.3, fov: 30, heading: 0, lookY: 1.18 }] },
];

// arm life (draft 6, user: 'why is the elbow not bending while walking'): in every walking and running test the elbow bends with
// the forward swing (HumanLab.elbowLayer), the weak right arm of the asymmetric loop captures takes the left arm's swing mirrored
// half a cycle later (samplePose balance), and the hands stay clear of the robe and cloak (armClear)
const WALKS = ['walk-front', 'walk-side', 'walk-34', 'walk-away', 'walk-slow-fast', 'start-stop', 'turn-walk', 'hold-hands'], RUNS = ['run-side', 'run-front'];
const BALANCE = new Set(['walk_brisk', 'walk_fast', 'run_jog']);
for (const sc of SCENES) { const run = RUNS.includes(sc.id); if (!run && !WALKS.includes(sc.id)) continue;
  for (const [n, p] of Object.entries(sc.people)) { p.armClear = CLEAR[n]; p.elbow = run ? { base: 88, k: 0.35, min: 70, max: 105, w: 0.8 } : { base: 38, k: 0.9, min: 18, max: 60, w: 1 };
    for (const x of p.track) if (BALANCE.has(x.clip)) x.balance = { from: 'Left', w: 1 }; } }

const out = { about: 'Motion Lab performance (generated by scenes.mjs; edit that file). Stage: client/src/engine/HumanLab.js (opt-in setting.humanLab).', secondary: { gain: 2.2, freq: 1.35, zeta: 0.24 }, scenes: SCENES.map(({ cams, file, caption, ...s }) => ({ ...s, file, caption })) };
if (process.argv[1] && process.argv[1].endsWith('scenes.mjs')) { fs.writeFileSync(new URL('performance-lab.json', import.meta.url), JSON.stringify(out, null, 1)); console.log('scenes', SCENES.length, 'total', SCENES.reduce((a, s) => a + s.dur, 0), 's'); }
