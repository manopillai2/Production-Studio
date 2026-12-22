# Ep 66 preview v1: root-cause analysis (20 Dec 2026)

User's words: "something is wrong with the entire plan ... the landscape, the way how the character moves, the way how the character talks ... there is a fault in the planning itself ... freeze the screen at 59 seconds and compare ... with our other episode ... do a RCA and fix it and deliver me a proper preview one."

Frames compared (user asked): ep 66 preview-v1, ep 65 preview-v1, ep 64 preview-v6, all at 59 s, plus one frame every 5 s of each.

## What is wrong on screen
- World: three nearly empty places. Flat ground with sparse blades; untextured paths that read as blue water; the ridge is a straight green wedge; the shelter is one flat grey wall filling the frame. No village, houses, lamps, walls or framing trees. Ep 64 and 65 have foreground, middle and far layers in almost every frame.
- 59 s: the line is "Shepherds quake at the sight". Nobody quakes, the sight is not in frame, the singer is not in frame, no mouth moves.
- Talking: only Glory sings, and she is off screen for 20.3 of 106.4 sung seconds, often small or turned away in the rest.
- Movement: people hold seated or standing poses; lyric actions are not performed.

## Causes
0. **The ground was never drawn (found 20 Dec while rebuilding).** `Silent66Set.js` wound its terrain face-down (0 of 36,660 normals up; a ray from above hit nothing), so the camera saw sky through it. That is the 'blue water'. No check asked whether there is ground, and nobody compared a frame.
1. Plan: the world was specified as coordinates and plant types, not as composed pictures. No per-shot foreground / middle / background. The village was dropped for cost (concept D, "needs a village") and nothing replaced that depth.
2. Plan: one singer who is a travelling character, so the singer is away from the action. The lead ruling "singer-share shortfalls are accepted" (BUILD-CONTRACT.md) let STORY-03 and CAM-03 be broken on paper.
3. Plan: "adults stay simple" plus no acting beat per line gave still figures.
4. Build: parallel builders wrote set, characters and shots separately; the set was never seen beside a liked episode before 39 shots were staged on it.
5. Process (mine): every check was numeric and the picture was never judged, so the gate passed 42/42 on a film that does not look finished. I delivered it without comparing it with anything.

## Fix
- Re-plan world, staging and performance per shot (Creative Director) before any code.
- Look step before animation: one still per place beside the ep 64 / ep 65 frame, this round only, because the user asked for the comparison.
- Measured: singer's face in frame on every sung line; an acting beat on every line.
