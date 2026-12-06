# Episode 40 v5: Creative Director plan (Opus, 3 Dec 2026), corrections only. Story, song, times, singer unchanged.
Input: user feedback v3 + v4 (docs/feedback/2026-12-03-ep40-v3-exact.txt, ep40-v4.txt). Full report was returned in the session; this file keeps the decisions.

## Root causes found
- Crown: leaf clusters only on bough tips (7.4-11.5 m); roof apex 6.1 m, so frames below ~8 m show bare trunk. Fix: one oblate canopy centre (0, 9.0, -2.4), radii (5.0, 2.6, 4.6), bottom 6.5 m, top 11.6 m, ~90 puffs in 4 greens, snow caps, 40 fairy lights, star at 11.8 m. Same spec in all 43 shots. Rule: bare wood above the roof apex <= 10% of bark+crown pixels.
- Interior cuts: fit-solved lenses end outside the room; smartCut hides walls, shell gap, no ceiling (0.33 m open ring), door never closes, fov 66 cuts the fir at the edge. Fix: cabin R 2.9 (was 2.3), wall height 2.3, closed plank ceiling, door shut at 31.8, NO smartCut/cutaway/inLens, explicit interior lenses (path6) all inside the room.
- Shiver: ear twitch pulse, camera float, idle bob are suspects as well as the roll. Rule: bursts only (shots 1: 0.6-1.5, 2.4-3.3; 2: 3.6-4.1; 6: 16.6-17.3; 9: 24.3-25.0), roll 0.5 deg peak, 3.0 Hz, eased 0.25 s; earTwitch off and camera float 0 in shots 1-12; none after 25.0 s.
- Moon in the north-west but the friends look at it from a south window: move moon to SSW low (dir (-0.30, 0.31, 0.90)).

## Geometry (R 2.9, centre C (0,-0.9), FL 2.4)
Window facet 0 centre (-0.60, FL+1.15, 1.79) (Dw = (-0.12, 0, +0.56) vs v4). Door (1.10, 1.64). Stage centre S (0,-1.0). Fir (-1.30,-1.70) H 1.15 R 0.48; bow on the camera side at 0.82 m. Cushion nest (-0.62,-1.55) h 0.26. Cord (0.80,-1.35). Hearth trio: Holly (-0.45,-0.95), bunny (0.15,-0.80), Leo (0.70,-1.05). Robin seat on fir (-1.30, FL+1.17, -1.70). Window bench top FL+0.45 at (-0.45,1.11). Window spots inside: Holly (-0.12,1.33), Leo (-0.84,1.17); moon portrait Holly (-0.26,1.40), Leo (-0.74,1.30).
Interior lenses (eye / look / fov, heights FL+): LS (0.05,.95,1.20)/(-0.1,.5,-1.0)/44; LSE (1.45,1.0,0.80)/(-0.35,.45,-1.15)/46; LSW (-1.45,1.0,0.75)/(0.1,.45,-1.1)/44; LE (1.95,1.0,-0.55)/(-0.9,.5,-1.3)/40; LW (-1.95,1.05,-0.40)/(0.6,.5,-1.1)/40. Rules: lens <= 2.25 m from C, >= 0.45 m from walls, 0.4 bark, 0.3 needles, 0.55 heads, fov <= 50.

## Outside
Terrain: flat to r 9, hills west/north 3-6 m at 30-50 m, ridge 8-14 m at 70-90 m, lilac haze. Lane (curved trodden snow strip) from the gate (3.0,4.2) via (5,9),(8,15),(14,20) to (20,26) with 6 lamp posts. Village clustered S/SE within <= 140 deg: near 3 at 12-18 m, 8 at 22-38 m, a chapel; gable-roof houses (cottage, two-storey, shed), 60% lit windows with small glows, smoke on >= 5 chimneys, picket fences. Forest: bough-built firs and birches in clumps, no cones within 45 m, dense W/N/NE backdrop. Props: snowman, sled, feeder on a bracket 0.85 m east of the window (robin's step-back perch), mailbox and candy canes at the gate, log pile, 2 gifts on the deck. Sky >= 300 stars.

## Robin / window (shot 28)
Hops back to the feeder 70.9-71.5, latch 71.58, window opens 71.7-72.9 (78 deg), robin waits, hops in 73.3-74.1, lands on the inner seat 74.1. Robin >= 0.10 m from the sash always.

## Lip sync
Holly the only mouth; only on measured words; no hum6 over sung words; Leo and bunny sing5:false, listen:0; robin beak only at chirps.

## Acceptance checks (E1-E12)
1 frame-edge rays: 0 failures, 0 hidden facets; 2 lens limits; 3 whole objects (fir, moon, stars >= 15 on "sky"); 4 crown identical in 43 shots, bare wood <= 10%; 5 world (houses within 140 deg, spread, smoke >= 5, lit window/smoke/lamp in wide shots); 6 shiver on screen <= 0.35% frame height outside bursts, <= 0.9% inside; 7 lip sync; 8 gaze; 9 robin; 10 existing check scripts; 11 unchanged shots render identical; 12 contact sheet.
