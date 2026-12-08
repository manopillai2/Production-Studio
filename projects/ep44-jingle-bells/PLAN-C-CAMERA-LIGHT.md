# Plan C: camera, light, render tier (Opus creative director, pass C, 7 Dec 2026; saved condensed by the build session)
Pass A wins conflicts: if A changes time of day or goes indoors, keep the camera families and remap the colour script.

## Chosen look: "Lookbook Ride"
Verses ride with the subject (journey). Choruses are centred high-key frames and runway approaches to the lens. Light tells the day-to-night
arc through the SKY only; key and fill stay white.

## Camera families (vertical FOV)
F1 tableau: symmetric, lens 1.0-1.3 m, fov 30-36, cast 60-75% width, truck <=0.12 m/s or push <=6%.
F2 runway: frontal, lens 0.8-0.95, fov 28-32, cast approaches in a chevron (stagger >=0.6 m), camera backs at 60-80% of their speed, stop 2 beats before cut.
F3 portrait: singer MCU/CU, fov 24-30, lens >=0.9 m from head, eyes at 0.62-0.66 of height, push 4-8%, dof on eyes, cool rim; <=2 per verse.
F4 front-quarter rail: locked to vehicle frame, 35-50 deg off travel on the front side, 3.5-7 m, height 1.1-1.6, background slide <=25%/s.
F5 hood mount: ahead of riders looking back 2.5-4 m, horse head below lower third.
F6 overhead 60-85 deg, rot <=4 deg/s, only instrumentals or faces up.
F7 insert + rack focus (singer stays in picture). F8 crane <=0.5 m/s, <=1 per chorus.

## Limits
One change at a time. Dolly <=0.25 m/s close, <=0.6 wide; pan <=12 deg/s; no roll, no shake; fov change <=1.5 deg/s; 4-6 mm float.
Shots >=2.4 s, chorus about one per line, still camera <=8 s. Clean cuts (one 1.0 s dissolve at 106.9).
Cut grid (beat 0.05-0.45 s before the line): 12.446 14.884 18.947 21.78 25.844 28.282 31.509 35.178 38.801 42.446 45.302 48.135 51.78 55.403
58.259 61.092 64.342 67.175 70.821 73.259 76.092 80.155 83.406 86.239 90.279 93.925 97.57 100.426 103.259 106.905 109.738 113.383 115.426
119.49 121.905 125.156 129.614 132.052 136.487 138.53

## Must-haves
Character in frame at 0 s (walks in, no pop). Title upper third. Whole horse+sleigh in frame 16.3-18.5. Bell insert 25.84.
Verse 2 "Fanny ... by my side": group framing only. Upsot: steady wide, soft tip, then laughing close-up. Chorus 3: low hero, bells, crane.
106.9-119.5 hush, long shots. 129.614 "crack": cut on the word + sparkle (no whip). Ending: pull-back >=9 s, waving, heads below middle, last 1.5 s steady.
"Jingle all the way" signature per chorus: C1 runway push, C2 side truck, C3 crane up into sunbreak, Final pull-back to overhead.
"Oh what fun" always a group with singer + children, different size each time. Singer 3/4 or better on every sung line; children too in choruses.

## Light (one global function of song time)
Sun #FFFAF5, hemi #F0F4FF over #E9EDF3, rim #EAF0FF, temp 0, sat 1.10-1.14, exposure ~1.0, key within 45 deg of lens.
| Time | sky top / horizon | key int, elev | hemi | notes |
| 0-12.6 | #9CC8F0/#F4F8FC | 2.4, 20 | 0.9 | bloom .25 |
| v1 | #8EC2F2/#F2F7FC | 2.6, 32 | 1.0 | |
| chorus 1-2 | #A8D2F6/#FFFFFF | 2.7 + 0.6 fill | 1.1 | high key |
| 64-93.9 v2 | #D9DCEC/#EEF0F6 (3 s ramp) | 1.9 | 1.25 | pearl overcast |
| 93.9-96.5 | back to #8EC2F2 | 1.9->2.7 | 1.1 | sunbreak |
| 106.9-119.5 | #5E6FC8/#B9B4E6 + stars | 1.8 white frontal | 0.6 | lanterns #FFD9A8 on one by one |
| 119.5-132 | #26336F/#5B63A8 | 1.7, rim 1.2 | 0.45 | string lights all on by 125.16 |
| 132-end | as night + glow behind destination | 1.7 | 0.45 | bloom .5 |
Gates: red/blue 0.85-1.3 (night 0.88+), face luma >=0.55 in singing close-ups, clipped <=2%, snow highlights <=0.92, sky <=30% of wides.
Wardrobe accents: singer cherry red #E8344E; children one block each of cobalt #3E6FE0, mint #9FE3C9, butter #FFE07A, lilac #C7B3F2.
Materials: cloth matte felt/knit (rough 0.8-0.9, own-colour sheen), skin 0.55, eyes glossy, metalness explicitly 0 except bells/runners (1, 0.25).

## HQ tier
look.hq {ss:2,samples:8,shadow:4096,ao:0.45,aoR:0.35,env:false,envSize:256,aniso:16}. AO 0.25-0.3 wides and close faces. env only bell
close shots and finale (<=30% of shots). Shafts exactly 3 (intro, 93.9-105.9, 132-147.6), white colours, never on a close face.
Particles deterministic, <6000: snow (day 1500, v2 3000), runner spray, upsot puff, sparkles >=0.2 m on "jingle"/"crack".

## Gates on the draft
check-all, camera obstruction along follow paths at 5 fps, actors in frame, head overlap incl. horse, new red/blue + face luma check,
camera speed, lip-sync, hand-head, hand-body, singer face close-ups, muted 2 fps sheet (choruses visibly different).
