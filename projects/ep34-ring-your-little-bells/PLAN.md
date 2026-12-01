# BM-H02 "Ring Your Little Bells" (app episode 34): plan and asset decisions

Title: Christmas Bells Song for Kids | Ring Your Little Bells | Bunny Meadow. Ages 1–5. Direction: Cinematic, kids-first.

## Song (measured from `assets/songs/Ring Your Little Bells.mp3`, used untouched)
- 139.68 s (brief: 2:20, 0.32 s shorter). About 95.7 bpm measured (brief: about 92). Made with Suno (file tags).
- All four verses and six chorus passes are present, in the order of the brief.
- Voice: one warm lead (about 200–440 Hz). No separate child echo was found: both halves of each "ding-a-ling" have the same voice quality.
  In choruses 2–6 the "ding-a-ling / ding-a-dong" lines are wide, stacked voices; "Hear…" and "Come…" are a single centred voice. Whether the stacked voices are children cannot be established (**uncertain**).
- Outro: about 2.2 s of instruments after the last line, ending quickly at 139.4–139.5 s. There is no long final decay.
- Voice notes in `assets/Voice notes/` are hummed references (la-la / sha-sha), not the finished song.

## Singers on screen
| Heard | On screen |
|---|---|
| Single lead (chorus 1, all verses, "Hear…", "Come…") | Off screen. Friends listen, ring, look; mouths closed |
| Stacked "ding" lines, choruses 2–6 (uncertain voices) | All three friends sing together, with a small breath before |

## Friends, bells (approved characters reused)
| Screen | Character | Bell |
|---|---|---|
| Left | Glow Girl | high, red |
| Centre | Little Leo | middle, teal |
| Right | Glow Boy | low, purple |

## Assets and Meshy
**0 Meshy calls, 0 credits** (user limit about 150). Built locally: market ground, sky, bell stall, background stalls, houses, trees, Christmas tree with stars, string lights, three handbells (`client/src/engine/BellsSet.js`).

## Staging
One continuous performance (`client/src/engine/Bells.js`, timing `bells-data.json`), 30 camera shots (`direction.mjs`).
Left/right in verse 3 is mirrored like a teacher: the bell goes to the **viewer's** left on "left".
No intro or end-card clip (the song must keep its opening tones and ending): brand watermarks, title lettering and "Merry Christmas!" are drawn inside the 139.68 s.

## Rebuild
`music/bellsdata.py` → `node prepare.mjs` (once) → `node direction.mjs` → `npx vite build` → preview → export.
