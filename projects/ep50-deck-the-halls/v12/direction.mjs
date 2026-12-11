// Shot list of "Deck the Halls" (episode 50) version 4: cameras and light only; the performance and the set are client/src/engine/Hall50.js / Hall50Set.js.
// usage: STUDIO_URL=http://localhost:5191 node projects/ep50-deck-the-halls/v1/direction.mjs     (DRY=1 prints the checks and does not POST)
//
// Conventions (PLAN.md): metres, y up, +x east = screen right when the lens looks north, +z south = main lens side, origin = hearth centre.
// Barn front wall is the plane z = -5 (door opening x -2..2, open sliding leaf x 2..6.1 in that plane); the garland posts are INSIDE at z -5.9.
// Camera key: camera.hall = { from, to?, look, look2?, fov, fov2?, crane?, arc?:{c:[x,z], r, a0, a1, h}, follow? }.
// ARC ASSUMPTION (lead: verify in Hall50.js): position = (c.x + r*cos(a), h, c.z + r*sin(a)), a in degrees, so a = 90 is due south (+z) of the centre.
// `follow` is not used in this list (I do not know its exact semantics); trucks are plain from/to moves with look/look2.
//
// ---- SHOT TABLE (start | family | what it shows | cut reason) ----
//  1   0.000 F1  front establishing, closed red barn, frosty meadow, slow push                      | start
//  2   3.172 F4  low insert Biscuit waking on the mat                                              | beat, wakes ~3 s
//  3   5.401 F7  family walks in from the SW, Bo ahead (truck)                                     | beat
//  4   8.187 F5  holly picking at the bush, profile from the east                                  | beat, picking starts 8
//  5  10.416 F7  west side truck: each child one sprig, Auntie walks to the door                   | beat
//  6  12.646 F10 window from the yard: Noor + Mitten, tiny wave 14.2, Bo sees her                   | beat, 12.3 Bo sees window
//  7  14.875 F1  door push: the leaf slides east, bare hall (reveal 2)                              | beat
//  8  17.104 F1  L0 "Deck the hall": from INSIDE the barn looking out through the doorway, walk in | beat 0.26 before "deck"
//  9  19.333 F4  L0 bough on the garland (named 17-21, hooked on "holly" 21.18), Auntie faces us    | beat
// 10  21.562 F2  R1 still front-on, toddler eye, under the garland, holly clap                      | beat 0.56 before "fa"
// 11  25.463 F5  L2 Teddy hangs his sprig on "'tis" (interior, looking south-west)                 | beat 0.48 before "'tis"
// 12  27.692 F5  L2 Pia on "season", Bo lays his on the hay bale on "jolly", applause (mirror)     | beat 0.09 before "season"
// 13  30.479 F7  R2 slow truck, 3/4 from the east, along the garland, tummy bounce                  | beat 0.34 before "fa"
// 14  34.937 F4  L4 chest named: lid opens "now" 36.62 (interior, from the west)                   | beat 0.12 before "don"
// 15  37.166 F5  L4 hats land on "apparel" 38.46 (interior, from the south-east)                   | beat
// 16  39.395 F3  L5 Auntie sings the carol out of the door with a cupped hand                      | beat 0.2 before "troll"
// 17  41.624 F10 notes drift from the door to Noor's window, she smiles (pan east)                 | beat
// 18  43.853 F6  R3 crane up and back from the SW, the march chest -> doorway -> yard               | beat 0.27 before "fa"
// 19  48.311 F1  march ends at the yule log, Auntie takes the lantern                               | beat (break)
// 20  50.541 F5  Teddy and Pia push the log, Bo and Biscuit beside                                 | beat
// 21  53.327 F9  log bumps over the hearth lip (low, side)                                          | beat
// 22  55.556 F7  Auntie to the hearth, kneels                                                       | beat
// 23  58.342 F4  Auntie lights the kindling from the lantern                                        | beat
// 24  61.129 F6  L7 "See the blazing yule": fire named 62.86, wide from the south, kids' faces      | beat 0.09 before "see" (grid has none in 0.1-0.6)
// 25  65.587 F9  R4 low push from the south-east, kids round the fire, warm hands                    | beat 0.61 before "fa" (grid has none in 0.1-0.6)
// 26  69.488 F4  L9 harp named 70.7, slow pull-back, Auntie on the bench                            | beat 0.59 before "strike"
// 27  72.274 F5  L9 "join the chorus" 72.62: wide, children gather in an arc                       | beat
// 28  74.504 F8  R5 arc 45 deg round Auntie and her harp (air-harp pluck)                           | beat 0.18 before "fa"
// 29  78.404 F7  L11 "Follow me": truck beside the follow-the-leader loop                           | beat 0.44 before "follow"
// 30  82.863 F3  L12 Auntie sits, opens the blue box                                                | beat 0.58 before "while"
// 31  85.092 F4  L12 the gold star lifted out on "treasure" 86.70 (named), seen over the kids       | beat
// 32  87.321 F6  R6 pull-back from the star held high to the whole circle                           | beat 0.52 before "fa"
// 33  92.336 F6  break 2: high west-side truck, Auntie carries the star to the pole                 | beat
// 34  97.909 F4  Auntie hooks the star on the pulley at 1.05 m                                      | beat
// 35 100.138 F7  low truck: Biscuit trots to the gate, Mitten arrives, noses touch                  | beat (bulb cluster 100.24)
// 36 104.597 F2  Noor shy outside the gate (through the gate from the yard)                         | beat (cluster 104.63)
// 37 106.826 F5  Bo inside the gate, Noor outside, profile two-shot                                 | beat (cluster 106.84)
// 38 109.612 F6  L14 sky time-lapse, everyone looks up, bulbs light (reveal 7), tilted wide         | beat 0.19 before "fast"
// 39 111.841 F4  Bo holds out his hand 112.0, Noor takes it over the gate 113.2 (north profile)     | beat
// 40 114.070 F10 R7 pat-a-cake at the gate through Noor's window (inside fallback, from her room)   | beat 0.09 before "fa" (grid has none in 0.1-0.6)
// 41 117.971 F9  L16 Auntie kneels, Bo and Noor come through the gate, low from the south-east      | beat 0.49 before "hail"
// 42 120.200 F5  L16 arms close round them on "lasses" 121.9                                        | beat
// 43 122.430 F6  R8 HIGH look-down 2.2 m: Pia crowns Noor, three hops, kids wave at the lens        | beat 0.47 before "fa"
// 44 126.888 F2  L18 the hand-in-hand row of five, toddler eye, Noor sings first time               | beat 0.19 before "sing"
// 45 131.346 F1  L19 first snow wide (reveal 8), slow push                                          | beat 0.21 before "heedless"
// 46 135.247 F6  R9 dolly-out 1.7 m (fov 34 -> 44) from the east, snowflake catch                   | beat 0.61 before "fa" (grid has none in 0.1-0.6)
// 47 140.262 F8  ribbon dance: arc 66 deg round the pole, ribbons from the cap                       | beat (outro)
// 48 145.835 F9  low look-up at the ribbons                                                         | beat
// 49 149.179 F6  crane overview: pets trot to the barn mat                                          | beat
// 50 152.523 F5  ribbons released, kids take the pull marks                                         | beat
// 51 154.752 F3  hush: Bo and Noor pull the rope hand over hand, slow push                          | beat (L7 light)
// 52 157.538 F4  hush: Teddy/Pia "shh", the star rises up the pole (whole path in frame)            | beat
// 53 161.996 F9  star lands 162.10: burst, bulb chase, arms up, low looking up                      | beat 0.10 before the landing
// 54 164.225 F5  Auntie hugs Noor and Bo                                                            | beat
// 55 166.455 F1  farewell waves then the long pull-back over the hall, star, fire, roofs             | beat; last frame holds to 174.08
// (the 172.6-174.08 fade to black is NOT a shot property here: the lead must add it in the stage or grade)
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 50;
const T = JSON.parse(fs.readFileSync(new URL('../music/timing.json', import.meta.url)));
const BEATS = JSON.parse(fs.readFileSync(new URL('../music/beats.json', import.meta.url))).beats;
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.02, sat: 1.14, contrast: 1.02, temp: 0, shadows: '#24202c', highlights: '#ffffff', vignette: 0.08, bloom: 0.3, threshold: 0.88, ...o });
const HQ = (ao) => ({ ss: 2, samples: 8, shadow: 4096, ao, aoR: 0.32, env: false, envSize: 256, aniso: 16 });
const AO = { w: 0.5, m: 0.4, c: 0.28 };
const DAYSUN = { color: '#fffaf5', i: 1.4, pos: [0.45, 0.65, 0.62] };
const NIGHTSUN = { color: '#f0f4ff', i: 0.85, pos: [0.4, 0.7, 0.6] };
// light per act (PLAN-C): near-white hemisphere and sun, temperature 0, warmth only in small objects (fire/lantern, set by the stage)
const ACTS = {
  L0: { bg: '#9fc4f0', hemi: { sky: '#f2f5ff', ground: '#eeeae6', i: 0.9 }, sun: DAYSUN, rim: 0.5, g: { exposure: 1.04, sat: 1.08, contrast: 1.0, vignette: 0.08, bloom: 0.25, threshold: 0.9 } },
  L1: { bg: '#9fc4f0', hemi: { sky: '#f2f5ff', ground: '#eeeae6', i: 0.9 }, sun: DAYSUN, rim: 0.5, g: { exposure: 1.02, sat: 1.14, contrast: 1.02, vignette: 0.08, bloom: 0.3, threshold: 0.88 } },
  L2: { bg: '#aeb8ea', hemi: { sky: '#f0f2ff', ground: '#eeeae6', i: 0.86 }, sun: { color: '#fffaf5', i: 1.3, pos: [0.75, 0.35, 0.5] }, rim: 0.55, g: { exposure: 1.02, sat: 1.16, contrast: 1.02, vignette: 0.09, bloom: 0.32, threshold: 0.88 } },
  L3: { bg: '#9aa3e2', hemi: { sky: '#eef0ff', ground: '#ecebf0', i: 0.85 }, sun: { color: '#f8f6ff', i: 1.0, pos: [0.6, 0.45, 0.6] }, rim: 0.55, g: { exposure: 1.0, sat: 1.16, contrast: 1.04, vignette: 0.1, bloom: 0.38, threshold: 0.85 } },
  L4: { bg: '#8f93d8', hemi: { sky: '#eceeff', ground: '#eae9f0', i: 0.85 }, sun: { color: '#f4f4ff', i: 0.9, pos: [0.5, 0.55, 0.62] }, rim: 0.55, g: { exposure: 1.0, sat: 1.14, contrast: 1.04, vignette: 0.11, bloom: 0.4, threshold: 0.84 } },
  L5: { bg: '#34408f', hemi: { sky: '#eef1ff', ground: '#eaeaf2', i: 0.85 }, sun: NIGHTSUN, rim: 0.6, g: { exposure: 1.0, sat: 1.16, contrast: 1.04, vignette: 0.12, bloom: 0.42, threshold: 0.84 } },
  L6: { bg: '#3a4a9c', hemi: { sky: '#eef1ff', ground: '#eaeaf2', i: 0.88 }, sun: NIGHTSUN, rim: 0.6, g: { exposure: 1.02, sat: 1.2, contrast: 1.04, vignette: 0.1, bloom: 0.45, threshold: 0.82 } },
  L7: { bg: '#283478', hemi: { sky: '#e8ecff', ground: '#e6e7f0', i: 0.8 }, sun: { color: '#eef2ff', i: 0.8, pos: [0.4, 0.7, 0.6] }, rim: 0.5, g: { exposure: 0.98, sat: 1.1, contrast: 1.0, vignette: 0.16, bloom: 0.45, threshold: 0.82 } },
  L8: { bg: '#3a4a9c', hemi: { sky: '#eef1ff', ground: '#eaeaf2', i: 0.88 }, sun: NIGHTSUN, rim: 0.6, g: { exposure: 1.02, sat: 1.2, contrast: 1.04, vignette: 0.1, bloom: 0.48, threshold: 0.82 } },
  L9: { bg: '#34408f', hemi: { sky: '#eef1ff', ground: '#eaeaf2', i: 0.88 }, sun: NIGHTSUN, rim: 0.6, g: { exposure: 1.0, sat: 1.18, contrast: 1.04, vignette: 0.1, bloom: 0.45, threshold: 0.82 } },
};
// the act is chosen by the shot START (acts change a hair before/after the cut: 61.2 -> 61.13, 109.8 -> 109.61, 140.2 -> 140.26, 162.1 -> 162.0)
const actOf = (t) => (t < 17.2 ? 'L0' : t < 48.0 ? 'L1' : t < 61.1 ? 'L2' : t < 92 ? 'L3' : t < 109.5 ? 'L4' : t < 140.2 ? 'L5' : t < 153.8 ? 'L6' : t < 161.9 ? 'L7' : t < 166 ? 'L8' : 'L9');
// v9 (user: 'slightly white light, only about 30% more'): every light colour is mixed 30% toward white, a little more hemisphere light and exposure; the sky and the grade stay as they were
const toW = (hex, k = 0.3) => { const n = parseInt(hex.slice(1), 16); const m = (c) => Math.round(c + (255 - c) * k); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => m(c).toString(16).padStart(2, '0')).join(''); };
const lightFor = (t, size, extra = {}) => { const a0 = ACTS[actOf(t)]; const a = { ...a0, hemi: { ...a0.hemi, sky: toW(a0.hemi.sky), ground: toW(a0.hemi.ground), i: a0.hemi.i * 1.08 }, sun: { ...a0.sun, color: toW(a0.sun.color), i: a0.sun.i * 1.05 }, g: { ...a0.g, exposure: (a0.g.exposure || 1) + 0.03 } };
  return { preset: 'day', cine: { hemi: a.hemi, sun: a.sun, rim: { color: '#eaf0ff', i: a.rim }, env: 0.3, bg: a.bg }, grade: grade({ ...a.g, ...extra }), hq: HQ(AO[size]) }; };
const S = [];
// size: w wide (ao .50), m medium (.40), c close (.28); grade extra e.g. vignette .15 in the soft passage 127-135
const sh = (t, title, cam, size = 'm', extra = {}) => S.push({ t, title, cam, light: lightFor(t, size, extra), transition: 'cut' });

// 1 Closed barn at dawn. Wide front, slow push (1.5 m in 3.2 s). Nothing sung. Cut: first frame.
sh(0.0, '1 Our red barn on the frosty meadow', { from: [3.4, 1.4, 7.2], to: [2.4, 1.35, 6.0], look: [0, 1.9, -5], fov: 40 }, 'w');
// 2 "Biscuit wakes ~3 s" on the mat (.9,0,-4.55). Low insert, camera 2.9 m away, clear of the door wall. Cut on beat 3.172.
sh(3.172, '2 Biscuit wakes on the mat', { from: [2.7, 0.55, -2.3], look: [0.9, 0.3, -4.55], fov: 36 }, 'c');
// 3 Family walks in from the SW (Auntie starts at -6.6,1.2), Bo ahead, towards the holly. Truck 0.8 m, eye 1.0.
sh(5.401, '3 The family walks in', { from: [0.8, 1.0, 2.6], to: [1.6, 1.0, 2.3], look: [-3.8, 0.8, -1.2], look2: [-3.0, 0.8, -1.9], fov: 44 }, 'w');
// 4 Picking holly at HB1 (-3,-3.7), Auntie's big bough 8-9.5. Profile from the east (they face the bush), 2.9 m.
sh(8.187, '4 Picking the holly', { from: [-0.2, 1.0, -3.6], look: [-3.1, 0.85, -3.7], fov: 40 });
// 5 Each child one sprig on a beat 10-12.3, Auntie walks to the door. Other side (west), small truck.
sh(10.416, '5 A sprig each, Auntie to the door', { from: [-6.4, 1.0, -1.0], to: [-5.5, 1.0, -1.1], look: [-1.8, 0.9, -3.6], look2: [-1.0, 0.9, -3.9], fov: 42 }, 'w');
// 6 12.3 Bo sees the cottage window, 14.2 Noor tiny wave + Mitten (reveal 1). From the yard looking EAST into her room (window on the west wall, sill .56). Fence rails stay below the sill line.
sh(12.646, '6 A girl at the cottage window', { from: [5.2, 0.95, 1.4], look: [9.7, 0.9, -1.5], fov: 30 });
// 7 14.6-17.3 Auntie pushes the sliding door east, bare hall (reveal 2). Wide from the south-east.
sh(14.875, '7 The big door slides open', { from: [2.2, 1.25, -3.4], to: [1.4, 1.25, -3.3], look: [-0.8, 1.1, -4.9], fov: 40 }, 'w'); // v8: from the side so Teddy's hands on the handle are seen
// 8 L0 "Deck the hall" 17.36: from INSIDE the barn looking out through the open doorway, so Auntie and the kids walk in towards the lens (faces). Lantern y 2.9 well above.
sh(17.104, '8 Deck the hall: walking in', { from: [-1.2, 1.2, -8.6], to: [-1.0, 1.2, -8.3], look: [-0.5, 1.2, -5.0], fov: 46 }, 'w');
// 9 L0 the bough (named 17-21), hooked on the garland centre on "holly" 21.18. Interior close, Auntie faces north-> us on the north side.
sh(19.333, '9 The big bough on the garland', { from: [0.2, 1.1, -7.6], look: [0.0, 1.45, -5.7], fov: 40 }, 'c');
// 10 R1 22.12 front-on still at toddler eye, from the yard looking north at the doorway under the garland.
sh(21.562, '10 Fa la la: holly clap', { from: [0.3, 0.95, -1.6], look: [-0.8, 1.0, -5.4], fov: 38 }, 'm');
// 11 L2 "'tis" 25.94 Teddy hangs on the west post P1 south face (x -2.52): interior from the north-east, sight line passes east of the post. (Plan change: both hooks are on P1.)
sh(25.463, "11 'Tis the season: Teddy's sprig", { from: [1.0, 1.0, -8.8], look: [-2.3, 1.0, -5.6], fov: 42 });
// 12 L2 "season" 27.78 Pia on P1 (x -2.28), "jolly" 29.96 Bo lays his on the hay bale (0,.225,-6.25), applause. From the south-east inside the barn (1.4 m from P2); chest (-1.6,-7.4) is off the sight line.
sh(27.692, '12 Pia, then Bo on the hay bale', { from: [3.0, 1.2, -7.2], look: [-1.4, 0.9, -5.9], fov: 44 });
// 13 R2 30.82 slow truck (1.0 m in 4.5 s) from the east through the doorway, 3/4, tummy bounce. Ray to the doorway centre crosses the wall plane at x 0.7 (opening is -2..2).
sh(30.479, '13 Fa la la: jolly tummy bounce', { from: [1.6, 0.95, -0.2], to: [0.9, 0.95, -0.5], look: [-0.8, 1.0, -5.6], look2: [-1.1, 1.0, -5.6], fov: 36 });
// 14 L4 "Don we now" 35.06; chest (-1.6,0,-7.4, front faces SE) named, lid opens on "now" 36.62 (reveal 3). Interior from the east-north-east (3.8 m), children at (-.86,-6.66),(-.57,-7.22),(-1.42,-6.37) in profile; lid opens away to the NW.
sh(34.937, '14 The chest opens', { from: [2.0, 1.05, -9.0], look: [-1.4, 0.6, -7.2], fov: 40 });
// 15 headwear lands on "apparel" 38.46, Auntie puts antlers on Bo. Interior from the south-east side (1.6 m inside the door wall, kids 2.5 m away), looking west.
sh(37.166, '15 Our gay apparel', { from: [1.8, 1.05, -6.6], look: [-1.2, 0.8, -7.2], fov: 44 });
// 16 L5 "Troll the ancient Christmas carol" 39.6: Auntie turns to the open door and sings out with a cupped hand, FACING the lens. Close, fov 30.
sh(39.395, '16 Troll the carol: Auntie sings out', { from: [0.9, 1.3, -2.9], look: [0.5, 1.35, -5.0], fov: 30 }, 'c');
// 17 39.6-44.1 note sprites drift from the door (0.6,1.6,-5) to Noor's window (9.4,1.0,-1.55); she smiles and sways 42.5-44. Pan east from the yard.
sh(41.624, "17 The carol drifts to Noor's window", { from: [5.0, 1.3, 2.8], look: [4.5, 1.5, -3.8], look2: [9.5, 1.0, -1.55], fov: 40, crane: 0.2 }, 'w');
// 18 R3 44.12 march chest -> doorway -> yard (dress-up march). Crane up and back from the SW (1.8 m in 4.5 s), 3/4 so it differs from R1 (front still).
sh(43.853, '18 Fa la la: the dress-up march', { from: [-3.6, 1.0, 1.4], to: [-2.6, 2.3, 2.8], look: [-0.5, 0.9, -3.8], look2: [-0.8, 0.9, -3.0], fov: 42 }, 'w');
// 19 Break 1: march ends at the yule log (-1.7,.22,-1.9); Auntie takes the lantern from the west jamb (-2.12,1.3,-4.95) 49.5.
sh(48.311, '19 To the yule log, the lantern', { from: [-4.0, 1.0, 0.4], look: [-1.4, 0.9, -3.4], fov: 46 }, 'w');
// 20 51-55.4 Teddy and Pia push the log towards the hearth, Bo + Biscuit beside, arms-only cheer. From the SE: pushers face us.
sh(50.541, '20 Pushing the log', { from: [1.7, 0.85, -0.2], look: [-1.5, 0.75, -2.0], fov: 42 });
// 21 54.7-55.4 the log bumps over the 8 cm hearth lip. Low, side-on from the south-west, 2.8 m.
sh(53.327, '21 Over the hearth lip', { from: [-2.6, 0.55, 0.7], look: [-0.9, 0.7, -1.0], fov: 44 }, 'c');
// 22 56.7-58 Auntie kneels SE of the hearth. Slow truck from the north-east (camera stays 1.7 m from the pole).
sh(55.556, '22 Auntie kneels at the hearth', { from: [2.2, 1.1, -3.0], to: [2.9, 1.1, -3.0], look: [0.5, 0.6, 0.4], fov: 40 });
// 23 58.4-61.2 she lights the kindling from the lantern; kids step back to the safe ring. From the west, 4 m, over the log.
sh(58.342, '23 Lighting the fire', { from: [-3.6, 1.0, 0.5], look: [0.5, 0.5, 0.5], fov: 38 });
// 24 L7 "See the blazing yule before us" 61.22: fire full blaze on "blazing" 62.86 (named, fully in frame), Auntie presents with open palms. Wide from the south, kids at the ring face us.
sh(61.129, '24 See the blazing yule', { from: [-1.2, 1.05, 3.6], look: [0.2, 0.75, -0.9], fov: 44 }, 'w');
// 25 R4 66.2 around the fire, warm-hands sway; Auntie sits on the bench 68.6-69.8. Low push (1.0 m), from the SE, ring kids face us.
sh(65.587, '25 Fa la la: warm hands', { from: [2.2, 0.6, 2.0], to: [1.4, 0.65, 1.4], look: [-0.5, 0.9, -0.9], fov: 44 });
// 26 L9 "Strike the harp" 70.08: harp (-2.92,.22,-1.11) named 70.7. Slightly raised so Auntie is seen over Pia and Bo (arc marks are between her and us). Pull-back 1.1 m.
sh(69.488, '26 Strike the harp', { from: [-0.2, 1.25, 2.0], to: [0.5, 1.3, 2.8], look: [-2.6, 0.8, -1.3], fov: 36, fov2: 40 });
// 27 "join the chorus" 72.62 Auntie beckons, children gather in an arc. Wide from the east-south-east.
sh(72.274, '27 Join the chorus', { from: [3.4, 1.1, 2.4], look: [-1.8, 0.8, -1.2], fov: 46 }, 'w');
// 28 R5 74.68 air-harp pluck: arc 45 deg (11.5 deg/s) round Auntie's bench (-2.4,-1.5), r 3.4, h 1.0, from SSE to SSW. (arc convention: see header)
sh(74.504, '28 Fa la la: round the harp', { arc: { c: [-2.4, -1.5], r: 3.4, a0: 55, a1: 100, h: 1.0 }, look: [-2.6, 0.8, -1.0], fov: 36 });
// 29 L11 "Follow me in merry measure" 78.84: Auntie stands, follow-the-leader loop SW of the bench. Truck from the SE (0.9 m in 4.5 s).
sh(78.404, '29 Follow me in merry measure', { from: [-0.8, 1.0, 2.6], to: [-1.6, 1.0, 2.9], look: [-3.5, 0.8, -0.2], look2: [-3.9, 0.8, -0.2], fov: 44 }, 'w');
// 30 L12 "While I tell of Christmas treasure" 83.44: she sits, opens the blue box on the bench NE end. From the south-south-west, 3.5 m.
sh(82.863, '30 While I tell of treasure', { from: [-3.0, 1.0, 1.7], look: [-2.2, 0.75, -1.7], fov: 34 }, 'c');
// 31 "treasure" 86.70 gold star lifted out and held high (named, fully in frame), reveal 5. Raised to 1.45 m so Pia/Bo do not block the star.
sh(85.092, '31 The gold star', { from: [-1.3, 1.45, 0.8], look: [-2.2, 1.1, -1.7], fov: 34 }, 'c');
// 32 R6 87.84 "twinkle hands", star held high. Reveal pull-back (2.5 m in 5 s) from the south, fov 36 -> 44.
sh(87.321, '32 Fa la la: twinkle hands', { from: [-1.0, 1.0, 1.9], to: [0.2, 1.35, 4.0], look: [-2.3, 1.0, -1.2], fov: 36, fov2: 44 });
// 33 Break 2 92.4-98 Auntie carries the star past the north side of the fire to the Star Pole. High (2.0-2.3 m) from the west, pans east 2.4 m.
sh(92.336, '33 The star goes to the pole', { from: [-5.2, 2.0, 2.6], to: [-4.2, 2.3, 3.4], look: [0.0, 0.9, -1.4], look2: [2.4, 0.9, -1.2], fov: 44 }, 'w');
// 34 98-100 she hooks the star on the pulley at 1.05 m (child eye height), west face (3.32,1.05,-1.40), standing at (2.8,-1.05). From the south-west.
sh(97.909, '34 Hooking the star at child height', { from: [6.4, 1.1, -4.6], to: [6.0, 1.1, -4.2], look: [3.2, 1.05, -1.3], fov: 30 }, 'c');
// 35 96-105.5 Mitten comes through the ajar gate, Biscuit (1.9,-.3) trots to the meet (5.6,.3), noses touch. Low truck 1.2 m, pans east. Bulb cluster 100.24, 102.45 inside.
sh(100.138, '35 Biscuit meets Mitten', { from: [2.6, 0.6, 2.4], to: [3.7, 0.6, 2.0], look: [3.5, 0.3, 0.2], look2: [5.6, 0.35, 0.3], fov: 40 }, 'c');
// 36 102.6-106.5 Noor comes out after her kitten, stops shyly outside the gate (7.30,0,.45). Through the gate from the yard (pets in the foreground).
sh(104.597, '36 Noor, shy outside the gate', { from: [4.3, 1.0, 0.3], to: [4.6, 0.95, 0.35], look: [7.3, 0.8, 0.45], fov: 34 });
// 37 104-108.4 Bo toddles to the inside of the gate (6.25,.45). Profile two-shot from the north-west, 2.5 m.
sh(106.826, '37 Bo at the gate, Noor outside', { from: [5.2, 0.95, -1.6], look: [6.6, 0.7, 0.45], fov: 38 });
// 38 L14 109.8 time-lapse lavender -> deep blue, stars, bulbs light west to east (reveal 7), everyone looks up. Tilted wide from the south (12 deg up), eye 1.0.
sh(109.612, '38 Fast away: the night comes', { from: [2.2, 1.0, 5.0], look: [2.8, 2.4, -1.5], fov: 48 }, 'w');
// 39 112.0 Bo holds out his hand, 113.2 Noor takes it over the threshold. Profile from the north-east, outside the fence, 2.3 m.
sh(111.841, '39 Bo holds out his hand', { from: [5.4, 0.75, 2.6], to: [5.6, 0.75, 2.3], look: [6.7, 0.6, 0.45], fov: 38 }, 'c');
// 40 R7 114.16 pat-a-cake at the gate at night (others clap from the pole). F10 inside fallback: camera in Noor's room (x 9.4..11) looking WEST out of her window (opening z -1.97..-1.13, y .56..1.31): the ray crosses the wall at (9.4,.91,-1.3). Lamp (10.6,1.6,-2.6) is 1.3 m away.
sh(114.07, '40 Fa la la: pat-a-cake, through the window', { from: [10.0, 0.95, -1.7], look: [6.9, 0.6, 0.45], fov: 34 });
// 41 L16 "Hail the new" 118.46: Auntie kneels at (5.6,0,.1) facing us, arms open; Bo and Noor come through the gate (118.46) towards her. Low (0.8 m) from the south-east, 3.5 m (cottage wall 1.2 m behind the camera).
sh(117.971, '41 Hail the new: welcome', { from: [8.2, 0.8, 3.2], look: [6.2, 0.6, 0.3], fov: 38 });
// 42 "lasses" 121.9 her arms close round the two. Closer, 2.4 m from the south.
sh(120.2, '42 Ye lads and lasses', { from: [4.1, 1.0, 4.0], to: [4.2, 1.0, 3.8], look: [5.2, 0.7, 1.4], fov: 40 }, 'c');
// 43 R8 122.9 Pia crowns Noor 122.9-124.1, three two-foot hops, arms up, wave at the lens. HIGH look-down from 2.2 m, row z 1.15 x 3.05..5.9 all inside the frame.
sh(122.43, '43 Fa la la: crown hop (high)', { from: [4.5, 2.2, 4.6], look: [4.5, 0.7, 1.15], fov: 40 });
// 44 L18 "Sing we joyous all together" 127.08: all five in the row facing us, Noor sings first. Toddler eye 0.95, d 3 m, fov 42 (row 2.85 m wide inside 3.9 m). Soft passage: vignette .15.
sh(126.888, '44 Sing we joyous all together', { from: [4.5, 0.95, 4.2], to: [4.5, 0.95, 3.9], look: [4.45, 0.85, 1.15], fov: 42 }, 'm', { vignette: 0.15 });
// 45 L19 131.56 gust + FIRST SNOW (reveal 8), hands let go, palms up. Wide from the south, slow push 0.9 m (snow is kept 2.6 m off the lens by the set).
sh(131.346, '45 Heedless of the wind: first snow', { from: [2.4, 1.2, 7.2], to: [3.0, 1.2, 6.4], look: [4.5, 1.0, 1.1], fov: 46 }, 'w', { vignette: 0.15 });
// 46 R9 135.86 snowflake catch, slow turn. Dolly-out 1.7 m (.34 m/s) with fov 34 -> 44 from the east so the row (2.85 m) always fits; Auntie nearest.
sh(135.247, '46 Fa la la: catching snowflakes', { from: [7.6, 0.95, 3.6], to: [8.5, 1.2, 5.0], look: [4.4, 0.9, 1.15], fov: 34, fov2: 44 });
// 47 Outro (no voice) 140.1-152 ribbon dance round the pole (3.40,-1.40), radius 1.35. Arc 66 deg (11.85 deg/s), r 4.6, h 1.4, fov 50 holds the cap (3.85) and the kids.
sh(140.262, '47 The ribbon dance', { arc: { c: [3.4, -1.4], r: 4.6, a0: 50, a1: 116, h: 1.4 }, look: [3.4, 1.9, -1.4], fov: 50 }, 'w');
// 48 low look-up at the ribbons against the night sky, 3.4 m from the pole (nearest kid 1.9 m).
sh(145.835, '48 Ribbons against the night', { from: [0.9, 0.6, 1.3], look: [3.2, 2.3, -1.4], fov: 46 });
// 49 pets trot together, curl on the barn mat (.9,-4.55): crane overview, pole, hearth and mat all inside.
sh(149.179, '49 Everyone and the pets', { from: [-1.5, 1.6, 6.5], to: [-1.0, 2.6, 7.4], look: [1.5, 0.8, -1.5], fov: 46 }, 'w');
// 50 152-154.4 ribbons released, kids take the pull marks (Bo 4.05,-.7; Noor 4.0,-1.2; Auntie kneels 4.75,-.95). From the north-west, 2.3 m off the pole.
sh(152.523, '50 To their places at the pole', { from: [1.8, 0.95, -3.0], look: [3.8, 0.9, -0.95], fov: 40 });
// 51 154.4-162.1 the hush (L7: lights 60%, face key kept): Bo and Noor pull hand over hand, one pull per beat. Slow push 0.45 m, 1.4 m from Teddy.
sh(154.752, '51 The hush: pulling the rope', { from: [1.4, 1.0, -1.4], to: [1.8, 1.0, -1.5], look: [4.0, 0.95, -0.95], fov: 40 });
// 52 Teddy and Pia "shh"; the star rises up the west face to y 3.55 at 162.10. Static, fov 52: whole path (1.05..3.55), cap 3.85 and the kids' heads in frame.
sh(157.538, '52 The star rises', { from: [6.3, 1.3, 1.9], to: [6.0, 1.4, 1.6], look: [3.7, 2.1, -1.0], look2: [3.6, 2.3, -1.0], fov: 50 }, 'w'); // v8: from the SE: the pullers' hand-over-hand and the star climbing above them
// 53 162.10 star lands on the beat: gold pulse, sparkle burst (reveal 9), bulbs chase, arms up. Cut 0.1 s early so the burst is whole. Low (.55) looking up, from the south.
sh(161.996, '53 The star lands!', { from: [3.4, 0.9, 3.4], look: [3.4, 2.9, -1.4], fov: 52 }, 'w'); // v6: looking up the pole at the star burst, kids at its base
// 54 Auntie hugs Noor and Bo. 2.5 m from the south, arms-up heights fit (fov 44).
sh(164.225, '54 A hug for Noor and Bo', { from: [4.6, 0.95, 1.6], look: [4.4, 0.7, -0.9], fov: 44 }, 'c');
// 55 166-171 silent waves goodbye from the row, then the slow pull-back (3.6 m in 7.6 s = .47 m/s), fov 40 -> 50: hall, star, fire, snowy roofs, lit cottage; hold the last frame.
sh(166.455, '55 Goodbye: the glowing hall', { from: [4.1, 1.25, 6.4], look: [4.0, 1.8, -0.4], fov: 48 }, 'w'); // v8: static, five in a row facing the lens, all waving, star above (thumbnail frame)

if (process.env.DEBUGCAMS) { S.length = 0; for (const d of JSON.parse(fs.readFileSync(process.env.DEBUGCAMS))) sh(d.t, d.title || 'dbg', d.cam, 'w'); }
// ---- cameras turned to the side where the people face (v3/cam-solve.json from tools/checks/hall50-cam-solve.mjs): rigid rotation about the look point
for (const v of S) v.orig = JSON.parse(JSON.stringify(v.cam));
if (!process.env.NOSOLVE && fs.existsSync(new URL('./cam-solve.json', import.meta.url))) {
  const SOLVE = JSON.parse(fs.readFileSync(new URL('./cam-solve.json', import.meta.url)));
  for (const v of S) { const d = SOLVE[v.title]; if (!d || !d.rot) continue; const c = v.cam; const a = d.rot * Math.PI / 180; const p = c.look;
    const rot = (q) => { const x = q[0] - p[0]; const z = q[2] - p[2]; return [p[0] + x * Math.cos(a) - z * Math.sin(a), q[1], p[2] + x * Math.sin(a) + z * Math.cos(a)]; };
    if (c.from) c.from = rot(c.from); if (c.to) c.to = rot(c.to); if (c.look2) c.look2 = rot(c.look2); }
}
// hand-set framing where the solver's choice was worse than a designed shot (checked on stills)
const BY = (n) => S.find((v) => v.title.startsWith(n + ' '));
{ const v = BY(3); if (v) v.cam = { from: [0.2, 1.0, -0.6], look: [-4.6, 0.9, 0.4], look2: [-3.2, 0.9, -1.6], fov: 46 }; }
{ const v = BY(17); if (v) v.cam = JSON.parse(JSON.stringify(v.orig)); }
{ const v = BY(39); if (v) v.cam = { from: [6.0, 1.3, -1.9], look: [6.8, 0.8, 0.45], fov: 38 }; }
// v11 camera fixes (user, v10 review): everybody fully visible, nobody behind a pillar, bush, stones or gate post
{ const v = BY(3); if (v) v.cam = { from: [4.2, 1.15, 0.9], look: [-6.2, 0.9, -0.9], look2: [-5.0, 0.9, -1.8], fov: 40 }; } // v11: seen from far, so each walker is small and distant at first
{ const v = BY(11); if (v) v.cam = { from: [0.9, 1.1, -3.2], look: [-1.6, 1.0, -5.6], fov: 42 }; }
{ const v = BY(30); if (v) v.cam = { from: [0.7, 1.15, -0.9], look: [-2.0, 0.95, -1.4], fov: 40 }; } // v11: Auntie now faces the box, so the solver's old rotation would show her back
{ const v = BY(17); if (v) v.cam = { from: [5.6, 1.3, -2.4], look: [9.5, 0.95, -1.4], fov: 28 }; }
{ const v = BY(23); if (v) v.cam = { from: [3.9, 0.9, 0.4], look: [1.2, 0.7, 1.2], fov: 36 }; }
{ const v = BY(25); if (v) v.cam = { from: [-5.2, 1.1, -1.2], look: [-1.0, 0.9, 0.3], fov: 46 }; }
{ const v = BY(13); if (v) v.cam = { from: [1.3, 1.0, -0.6], to: [0.9, 1.0, -0.8], look: [-1.5, 1.0, -5.6], look2: [-1.6, 1.0, -5.6], fov: 38 }; }
{ const v = BY(19); if (v) v.cam = { from: [-0.9, 1.0, -0.2], look: [-1.7, 1.0, -4.2], fov: 44 }; }
{ const v = BY(22); if (v) v.cam = { from: [4.3, 0.95, 0.6], to: [4.1, 0.95, 1.0], look: [1.2, 0.7, 0.0], fov: 40 }; } // v12: east side, so Auntie's legs are on grass in front of the stones, not behind the ring
{ const v = BY(29); if (v) v.cam = { from: [-0.4, 1.25, 3.3], to: [-1.2, 1.25, 3.5], look: [-2.9, 0.8, 0.1], fov: 46 }; }
{ const v = BY(31); if (v) v.cam = { from: [-0.6, 1.2, 1.3], look: [-1.6, 1.0, -2.1], fov: 40 }; }
{ const v = BY(32); if (v) v.cam = { from: [-0.4, 1.2, 1.5], to: [0.3, 1.25, 2.2], look: [-1.7, 1.0, -2.0], fov: 42, fov2: 44 }; }
{ const v = BY(35); if (v) v.cam = { from: [6.6, 0.9, 2.9], to: [6.2, 0.9, 2.6], look: [3.7, 0.55, -0.2], fov: 44 }; }
{ const v = BY(36); if (v) v.cam = { from: [5.4, 0.95, 1.6], look: [7.1, 0.8, 0.5], fov: 32 }; }
{ const v = BY(37); if (v) v.cam = { from: [5.6, 0.95, -1.2], look: [6.9, 0.75, 0.45], fov: 36 }; }
{ const v = BY(38); if (v) v.cam = { from: [0.6, 1.1, 3.8], look: [3.0, 1.6, -1.0], fov: 46 }; }
{ const v = BY(51); if (v) v.cam = { from: [2.2, 1.1, -3.6], to: [2.6, 1.1, -3.3], look: [4.0, 0.95, -0.8], fov: 42 }; }
if (process.env.DUMPCAMS) { fs.writeFileSync(process.env.DUMPCAMS, JSON.stringify(S.map((v) => ({ title: v.title, t: v.t, cam: v.cam })))); }
// ---- checks (printed, never silent) ----
const r2 = (x) => Math.round(x * 1000) / 1000;
const near = (t) => BEATS.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), 0);
const warn = [];
S.forEach((v, k) => {
  const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 2.2) throw new Error(`short shot ${v.title}`);
  if (k && Math.abs(near(v.t) - v.t) > 0.01) warn.push(`${v.title}: ${v.t} is ${r2(Math.abs(near(v.t) - v.t))} s off the beat grid`);
  const f = v.cam.fov; if (f < 28 || f > 52 || (v.cam.fov2 && (v.cam.fov2 < 28 || v.cam.fov2 > 52))) warn.push(`${v.title}: fov out of 28-52`);
});
for (const l of T.lines) { const w = l.words[0].start; const c = S.map((v) => v.t).filter((t) => t > w - 0.7 && t < w + 0.2); const ok = c.some((t) => w - t >= 0.085 && w - t <= 0.62);
  if (c.length && !ok) warn.push(`line ${l.i} "${l.text}": cut(s) ${c} not 0.1-0.6 s before first word ${w}`); }
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const shots = S.map((v, k) => { const end = S[k + 1]?.t ?? T.duration; const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { hall: 12 }, actors: [], camera: { hall: v.cam, dof: 'off', transition: v.transition }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); warn.forEach((w) => console.log('WARN', w)); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
warn.forEach((w) => console.log('WARN', w));
console.log('shots', shots.length, 'episode', EP);
