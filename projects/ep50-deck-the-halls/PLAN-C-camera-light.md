# Pass C (Opus creative director): camera, light, render tier (condensed from the hand-back, 10 Dec 2026)
Chosen: C1 "The hall wakes up" (daylight bare hall; each verse adds lights; day to night told by the window sky) + C5 "light chain" hand-offs where A's story allows + toddler eye height for refrains.
NINE refrains (timing lines 1,3,6,8,10,13,15,17,20), not seven: each gets a different camera signature (still front-on, truck, crane, low push, arc, reveal pull-back, window, high look-down, dolly-out).

## Light per act (temperature 0, highlights #ffffff, shadow tint #24202c; warmth only in small practicals; real light count FIXED: sun+hemi+rim + at most 4 point lights switched by intensity; bulbs = glowing materials + bloom)
| Act | Time | Idea | Sky | Events | Grade exp/sat/con/vig/bloom/thr |
|---|---|---|---|---|---|
| L0 | 0-17.3 | morning, bare hall | day blue | name-light on first object at 14.26 | 1.04/1.08/1.0/.08/.25/.90 |
| L1 | 17.4-48.1 | colour arrives | day | first bulb string lights on beat 46.07 (glow 0->1 in 1.2 s) | 1.02/1.12->1.16/1.02/.08/.30/.88 |
| L2 | 48.1-61.2 | afternoon, low white sunbeam | lavender | bulbs 100%, one lantern lit | 1.02/1.16/1.02/.09/.32/.88 |
| L3 | 61.2-92 | blue hour, fire is hero | lavender blue | fire lights on "blazing" 62.86-63.69 (point #ffe4c4, 0->1.2 in 1 s, flicker); harp sparkle 71.68; bulbs pulse on beat in R5 | 1.0/1.16/1.04/.10/.38/.85 |
| L4 | 92-109.8 | night falls, hall lights take over | periwinkle, first stars | 94-98 one small warm light passed between hands; clusters come on at 100.24, 102.45, 104.63, 106.84 | 1.0/1.14/1.04/.11/.40/.84 |
| L5 | 109.8-140.1 | full glowing hall, snow outside | deep blue, stars, snow | HIGH star lights on "new" 119.88; vignette .15 in soft passage 127-135 | 1.0/1.16/1.04/.12/.42/.84 |
| L6 | 140.2-153.8 | celebration, confetti | brighter stars | all lit | 1.02/1.20/1.04/.10/.45/.82 |
| L7 | 154-162 | the hush (a wish): lights dim to 60%, one light stays, FACE KEY NEVER BELOW 0.8 | moonlit | | .98/1.10/1.0/.16/.45/.82 |
| L8 | 162.1-166 | snap back on beat 162.10 (0.4 s ease) + sparkle burst | | | L6, bloom .48 |
| L9 | 166-174.08 | wide farewell; fade to black only 172.6-174.08 | | | |
Key light from camera side 30-45 deg off lens, 25-35 up; no coloured light on faces; no lamp/fire within 1 m of a face; no flashing (pulses <= beat rate, <= 15% change).
Colour script: whites/birch/limed wood (no honey wood), evergreen #2f8a4e, holly red #d8323c, gold #e8c35a -> plum #8e3a8c, teal #2a9d9a -> pastel lantern glows -> silver/star white -> pastel confetti.

## Camera families (A supplies coordinates)
F1 doorway establishing (1.2-1.4 m, fov 40-46) | F2 toddler eye-level medium (0.85-1.0 m, fov 33 at ~3 m) | F3 singer close-up (fov 28-31 at 1.5-1.9 m) | F4 object insert (object fully in frame) | F5 pair 3/4 | F6 crane/overview (0.95-2.6 m, <=0.5 m/s) | F7 side truck/follow (<=0.35 m/s) | F8 arc (60-90 deg, <=12 deg/s) | F9 low hero (0.55-0.7 m) | F10 window (needs a real exterior, else inside fallback).
Rules: >= 0.85 m from every head; inside the closed room; no particles within 2.6 m of lens; interior fov <= 52; eyes on upper third, chins above 70% frame height; cuts only; cut on a beat, 0.1-0.6 s before the first sung word; no shot < 2.2 s; consecutive shots differ in >= 2 of size/side/height/move; one action axis per act.

## Slots (about 47 cameras)
Intro 0 F1 | 4.34 F2 | 8.73 F7 entrance walk | 14.26 F4 name-light. V1: 17.02 F3/F4 holly | R1 21.92 F2 still | 25.77 F5 | R2 30.70 F7 truck | 34.55 F4 tilt-up apparel | 39.47 F3 carol | R3 43.86 F6 crane (bulbs 46.07). Break1: 48.25 F1 reverse | 52.64 F4/F5 | 56.47 F7 to hearth. V2: 60.86 F9 low fire | R4 65.78 F9 push | 69.61 F4 harp + pull-back | R5 74.54 F8 arc | 78.39 F7 follow me | 83.31 F3/F4 treasure (name-light 86.70) | R6 87.68 pull-back. Break2: 92.07 F1 windows | 96.43 F3 hand-off | 100.24 F7/F6 along lights | 106.84 F2 anticipation. V3: 109.58 F4 | R7 113.96 F10 window | 118.35 F9 to HIGH (star 119.88) | R8 122.69 high look-down 2.2 m (children wave at lens) | 126.55 F2 tight group | 131.45 F1/F10 snow | R9 135.81 dolly-out 1.5 m fov 34->44. Outro: 140.18 F8 arc 90 deg confetti | 144.54 F5 | 148.93 F6 | 153.86, 157.69 F3 slow pushes | 162.10 F2 burst | 166.00 F1 crane-out farewell.

## Render tier
look.hq = {ss:2, samples:8, shadow:4096, ao:0.40, aoR:0.32, env:false, envSize:256, aniso:16}; AO wide .50/medium .40/close .28; live reflections only on 7 hero shots; shafts only from windows/star/moon, never fire; particles: snow<=3000 from 92 s, sparkles<=400, confetti<=2500, motes<=300; DOF off. Budget: median 35 ms/frame, draw calls <= 2200, <= 1.5 M tris. Cut order if over: halve confetti, reflections off, 2048 shadows, lower AO.

## Gates to write (none exist for this stage)
face-brightness (singer close-up mean >= 0.55), consecutive-shot repeat (fail if pos < 0.8 m and yaw < 20 deg and fov < 6), camera speed, particles near lens, flashing, black frames; plus red/blue 0.85-1.3 every 2 s.
## Open: 127-135 s voice quieter, pitch ~440-466 Hz (maybe a second higher voice): judge by ear. Engine needs: arc and follow camera, deterministic float, lights(t) fixed count, seeded particles, beat-snap helper.
