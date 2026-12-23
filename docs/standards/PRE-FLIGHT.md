# Pre-flight (25 lines; copy to `projects/epNN-name/PREFLIGHT.md` and tick each with evidence)

PLAN = on PLAN.md before plan-check locks it. SAMPLE = on the built sample shots before the clip is sent. LOOK = on the v1 candidate, once (skill section 5). To add a line, merge or replace one: never more than 25.

| # | When | Check | How |
|---|---|---|---|
| 1 | PLAN | Every register wish (R-numbers) and every lyric line has a shot | List wish or line against shot number; none unassigned |
| 2 | PLAN | Title subject on screen within 3 s, singing by 5 s, the heard singer in the picture; something visible changes every 5-10 s through the first 45 s | Read the action column of the shots from 0 to 45 s |
| 3 | PLAN | Time and season match the lyric; two or more places if the song is over 75 s; the second half has a new place or discovery; every move is shown (walk, door, vehicle) | Location column of the shot list |
| 4 | PLAN | Every character has a different action in each section and looks at what is sung; nobody holds one spot over 12 s; pets act; adults only walk, sit, nod; no two people do the same act at the same time except in a dance or toast (ep 70) | One row per character, per section; read each row across for equal cells |
| 5 | PLAN | Every lyric noun has a shot where it is large on its word with the singer's gaze; the learning extra is chosen, placed in a clear corner, and each teaching line is shown in full | Noun and time list against the shot list |
| 6 | PLAN | Each chorus repeat has its own purpose; no activity over 40 s unchanged; at most three shots running with one framing, and no view (place, side, people, action) comes back later without a new angle or event (ep 70); every 3rd-4th shot shows another thread | Shot list, framing column, sorted by place |
| 7 | PLAN | Every hand-and-object action is a chain with giver, taker and support; every entrance and exit has a route; furniture from the measured cast; performers about 1.05 m apart | Interaction table; sizes asked from the builder |
| 8 | PLAN | Cameras fixed before decor: on the face side, 0.75-1.2 m, payoff shots raised, no aerial or moving camera during a learning action | Camera plan per shot |
| 9 | PLAN | Movement table complete: a catalogue id for every action, or NEW with difficulty and a fallback shot; each child has its own walk pace | Movement table against MOTION-CATALOGUE |
| 10 | PLAN | Sample shots marked: every place, every character at medium or closer, hero, one walk, the hardest hand action, the learning extra, the opening; 24-36 s | PLAN.md heading "Sample shots" with the shot numbers (plan-check); add up the seconds |
| 11 | SAMPLE | Every sample shot is drawn: ground, sky, all characters; no blank frame | `tools/start/look-sheet.mjs` (blank and missing-stage scan), lens probe, the one sample sheet |
| 12 | SAMPLE | Children differ in height, build, hair, skin and clothes and do not repeat the last two films; faces soft, round open eyes, no teeth or lid lines | Cast measurements side by side; design sheet against CAST-08 |
| 13 | SAMPLE | World is the ep 63 kind: no spheres, flat planes or tiles; flowers from soil; houses far; foreground, middle and background in the wide shot; interior cosy and decorated; light near-white | Asset list per object class against the ep 63 sources; decor count against the 80% budget |
| 14 | SAMPLE | Hero is recognisable at group distance and close; its walk is a natural diagonal gait with planted feet; EVERY animal has all legs and paws drawn (all bones finite on the film's own ground, paws on the floor walking and sitting; ep 71) | `tools/checks/motion.mjs`; hero size in frame |
| 15 | SAMPLE | Walks: feet planted, step length from the leg, no sped-up clip, relaxed hands, a different pace per child; standing people differ in stance, weight and resting hands, both hands in view (ep 70, 71) | `tools/checks/motion.mjs`, measured foot slide |
| 16 | SAMPLE | The hardest interaction holds: hand touches before the object moves, object owned from grab to release, rests on a support | Measured hand-to-object gap at grab, carry and release |
| 17 | SAMPLE | Every face whole, to the lens, nothing overlapping it; heads not cropped; only the heard singer's mouth moves | Projected overlap of every prop with every face box (0); the one sample sheet |
| 18 | SAMPLE | Learning extra readable at 640 px wide and clear of faces; the message lists the ASSUMED lines and what the clip does not show | Label box size and position; read the message against START.md |
| 19 | LOOK | No blank, black, frozen or half-drawn shot; ground and sky in every shot; sound present | `tools/start/look-sheet.mjs` scan, `ffprobe`, then the sheets |
| 20 | LOOK | Every shot: faces to the lens, no back view, no cropped head, nobody hidden behind another, nothing in front of the lens, a face, hand or learning object | Over ALL shots before the render: lens rays, overlaps, clearance, hands (ep 70 `block`, `check`, `clear`, `hands` .mjs); then first, middle and last tile |
| 21 | LOOK | Across every cut: same people, clothes, props and time of day; nobody and nothing appears, vanishes or jumps | Last tile of shot N beside first tile of shot N+1 |
| 22 | LOOK | The named thing and the learning extra are in frame on their words | Tile at the sung time |
| 23 | LOOK | Hands and things: touching, held, supported, never flying or passing through | Interaction strips |
| 24 | LOOK | Movement: no broken limb, bent spine, sliding or body through body or furniture; no stretch over 12 s where the tiles look alike, above all in the first 45 s; every character has a role in group tiles | Movement strips; opening sheet |
| 25 | LOOK | Every register wish and sample correction is seen and ticked with its shot; approved sample shots unchanged; the opening fulfils the chosen thumbnail | REGISTER.md against the tiles |
