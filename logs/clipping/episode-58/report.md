# Clipping gate: episode 58: PASS

Server http://localhost:5198, build ffc1be4dcc946e9b1d11, direction 0e0a1af0c10621dad7b0, made 2026-12-17T04:35:13.427Z. Runtime 77 s.
Frames: 6935 at 24 fps (every rendered frame of 288.92 s) + 580430 in-between samples (swept test: no step moves two nearby parts closer by more than 3 cm).
Thresholds (cm): self 1.5, handHand 2.5, body 1.5, prop 1.5, set 1.5, ground 2, layer 1.5. Manifest: projects/ep58-away-in-a-manger/clipping-contacts.json (271e9f628e317aa8b7b1).

## Visible faults (0): one row per fault (the ranges of one pair that follow each other within 1 s)

| # | Time | Shots | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Ranges | Still |
|---|---|---|---|---|---|---|---|---|---|

The ranges of every fault are listed below (finding ids, for waivers).

## Visible ranges, not waived (0)

None.

## Hidden from the camera (3): not on screen or covered by something nearer

| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | Note |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:17.63-0:18.04 | 4 | mary (left foot) / set (manger58 @(-1.1,0.0,-0.5)) | 2.4 | 10.5 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s4:cs:mary~set:manger58@17.75` |
| 2 | 0:26.36-0:26.47 | 7 | joseph (right forearm) / joseph (head) | 3.8 | 10.7 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s7:self:joseph~joseph@26.25` |
| 3 | 1:08.38-1:08.42 | 14 | mary (right hand) / set (manger58 @(0.0,0.6,-6.0)) | 1.6 | 12 | hidden | Character-to-environment intersections | no |  `s14:cs:mary~set:manger58@68.50` |

## Declared contacts used (11)

| Source | Who / what | Window (s) | Allowed (cm) | Deepest seen (cm) | Frames | Reason |
|---|---|---|---|---|---|---|
| stage | joseph (hand|forearm) / set:lanternJoseph | -5-28.45 | 4 | 3.3 | 791 | Joseph carries and hangs his lantern (natural stage) |
| stage | joseph (hand|forearm) / set:manger58 | 24.7-26.55 | 3 | 2.5 | 2 | Joseph's hand holds the iron hook while he hangs the lantern on it and lets go (natural stage) |
| stage | mary (hand|forearm) / set:hayManger | 27.7-31.95 | 4 | 4 | 924 | Mary baby: lays, lifts, strokes or steadies the baby over the hay (natural stage) |
| stage | mary (hand|forearm) / set:hay | 27.7-31.95 | 10 | 7.9 | 290 | soft straw gives way under the sliding hands (natural stage) |
| manifest | mary (hand) / set:hay | 29.4-31.6 | 10 | 7.9 | 192 | soft straw gives way: first lay-down: Mary slides her hands out from under the baby through the loose straw |
| stage | mary (hand|forearm) / set:manger58 | 44.2-47.9 | 4 | 2.7 | 6 | Mary stroke: lays, lifts, strokes or steadies the baby over the hay (natural stage) |
| stage | mary (hand|forearm) / set:manger58 | 142.6-147.6 | 4 | 2.6 | 49 | Mary rimRock: lays, lifts, strokes or steadies the baby over the hay (natural stage) |
| manifest | mary (hand) / set:hay | 150.2-152.2 | 10 | 2.3 | 9 | soft straw gives way: the lift: Mary slides her hands under the baby through the loose straw |
| stage | mary (hand|forearm) / set:manger58Baby | 151.20000000000002-214.85 | 4 | 1.7 | 1 | Mary carries the baby in both arms (natural stage) |
| manifest | mary (hand) / set:hay | 212.8-214.4 | 10 | 7.8 | 114 | soft straw gives way: second lay-down: Mary slides her hands out from under the baby through the loose straw |
| stage | mary (hand|forearm) / set:manger58 | 229.79999999999998-233 | 4 | 2.6 | 52 | Mary tuck: lays, lifts, strokes or steadies the baby over the hay (natural stage) |

## What was scanned

Stage: rC0. Owners: mary (person), joseph (person), manger58-lamb (person), manger58-cow (person).
Meshes: 495 solid meshes; not solid and not tested: 9 ghost, 3 sky, 29 sprites, 1 points, 0 lines.

## Blind spots of this run

- Morph targets (face shapes, mouth, blinks) are not applied: a finger in a cheek is measured against the neutral face.
- Particles, sprites, lines and see-through effect meshes are not solid (9 ghost, 3 sky, 29 sprites, 1 points, 0 lines).
- A penetration thinner than the sample spacing (vertices 0.6 cm apart, triangle samples 1.2 cm on bodies, 1.5 cm on props and set) that has no sample inside can be missed.
- During a dissolve only the incoming shot is scanned; the outgoing shot is checked in its own frames before the dissolve.
- Visibility uses a depth buffer from the shot camera at 480x270: a clip smaller than about two pixels there can be marked visible or hidden wrongly; stills decide. Hidden findings whose points lie within one pixel of an occluding edge are flagged "hiddenBehindEdge".
- Owners outside the camera frustum are not scanned in that frame (they cannot be seen).
- Prop-to-prop pairs and floor contact do not get in-between samples; their depth is checked at every frame only.
- Some fast moments needed more than 8 in-between samples: there the largest step is 4.7 cm, so a penetration up to about 6.2 cm deep could fall between samples.
