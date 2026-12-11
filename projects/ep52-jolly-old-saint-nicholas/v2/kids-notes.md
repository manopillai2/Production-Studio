# Nick7Kids.js notes (ep 52 v2 children and pets)

File: client/src/engine/Nick7Kids.js. Self-test: `node projects/ep52-jolly-old-saint-nicholas/v2/kids-selftest.mjs`.

## Wiring (Nick7.js, main session)
import { poseChildren as kidsPoseChildren, posePets as kidsPosePets, kidAnchors, doorAngle } from './Nick7Kids.js';
poseChildren(t, cam) { return kidsPoseChildren.call(this, t, cam); }
posePets(t, cam) { return kidsPosePets.call(this, t, cam); }   // pose() must pass cam
After children and pets are posed: `const K = kidAnchors(this, t);` for props. Front-door leaf angle = doorAngle(t) about hinge (-1.375, 3.155), opening north.

## Anchors
kidAnchors(stage,t) -> posyHands/susyHands/nellyHands/johnnyHands {left,right,mid}, johnnyBootHand, nellyBookHand, nellyCookieHand, johnnyCarrotHand, johnnyLanternHand, susyDollHands, posyTeddyHands, posyMittenHand, doorKnob, doorAngle, doorHinge, carrotSpot, bucketSlot, pageLand, snowdropPos, pepperPos, flags {johnnyHoldingCarrot 14.85-31.7, johnnyHoldingLantern 16-33.5, nellyHoldingCarrot 7.3-12.6, nellyHoldingBook 26-29.2, susyDollOnShoulder 36.7-39.4, posyHoldingTeddy >=153.2, susyHoldingDolly >=159.5, doorOpen, posyOnStool, posyLying, susyInBed, johnnyOnBench, ...}.

## Timeline (key beats)
0-8 Posy walks R1 to the stool (1.8-7.5), Nelly sets cookies, Johnny on bench, Susy on bed edge, Pepper in basket, Snowdrop on kitchen chair.
8-51 Posy on the stool beside Santa; door opens 16.3-17.7 (Johnny pulls, outside the leaf sweep), shuts 36-37.6; Nelly reads 26-29.2 (Snowdrop listens), Pepper out 21.6-33 and shakes snow ~35.4; row formed 46-52 at x 2.0/2.5/3.0/3.5, z -1.8.
56-84 Nelly sits at the hearth block (3.0,-2.15); Johnny skate loop (planted push-steps); Posy takes the mitten and hugs Santa's knee 77.5-89.
84-94 dispersal; Posy in the nest from ~91, Susy in bed, Nelly with Snowdrop in the kitchen, Johnny on the bench guard; both pets asleep 80.7-85 and calm to 154.
154-172 morning: runs (1.3-1.8 m/s), teddy / dolly, row, single-file queue and out the door (R11); Pepper rolls in snow ~175.4-176.9.

## Clearance self-test (final run)
Obstacle >= .40 (tree .30, seats/contacts declared), walkers >= .60, still .45, pets .38/.28.
Residual (16 intervals, all small or porch crowd): susy/nelly .48 at 50.3-50.9 (row formation); nelly .29 at hearth block (needs .30); pets resting by Susy/Posy .29-.32 (need .38 while still); posy/susy .19 at 88.75-89.7 (dispersal, REAL, needs re-timing); nelly/johnny .59 at 163.8; porch crowd 171.2-174.4 (posy/susy .10, johnny/pepper .20, posy/pepper .23) REAL: the exit queue lands too close on the porch, widen PORCH marks or delay Pepper's roll.
Max speeds: posy 1.82, susy 1.36, nelly 1.63, johnny 2.17 (R11, too fast, ~170 s), pepper 2.05.

## Flaws / compromises
- Plan R8 (86-90) and R11 (165.8-171.3) are physically too fast; I stretched R8 to 94 and R11 to ~172-175.
- Nelly reads 26-29.2 not 20 (door pull holds the arch corner); Snowdrop is carried by Nelly 74-94.
- Pepper's "bounds out" is a play-bow near the basket 154.8-159.8.
- No headless pose harness was run: palm flips, hand-behind, reversed elbows and foot slip are NOT yet measured. Run v2/check-clearance.mjs once wired in.
- Dead code remains (palmTable, some void expressions in posePets).

## Learnings applied
movement.md (footfall Journeys, hand on the target side, planted paws, palm continuity via Nick7Hands.palmLevel, gaze blended), faces.md (voice lip-sync, closed-mouth laughs with delays), scenes.md (marks >= .5 m, obstacles). New learning: build the route self-test first and declare seats as contacts; many plan timings fail the speed limit.
