# BM-H04 "Where Is Santa?" QA report (episode 33)

Status: **awaiting your review.** Nothing is approved as final or published.

Video title: **Santa Claus Song for Kids | Where Is Santa? | Bunny Meadow**

## Deliverables
In `storage/media/exports/episode-33/final/`:

| File | What it is |
|---|---|
| `Where-Is-Santa-4K.mp4` | Final: 3840x2160, 16:9, 30 fps, 4,325 frames, 2:24.17, H.264 with AAC audio, 145 MB |
| `Where-Is-Santa-4K.srt` | Captions |
| `Where-Is-Santa-Stage4-preview-720p.mp4` | Preview with the master song (downscaled from the final render) |
| `thumbnail-1280x720.jpg` | Thumbnail from the project's own characters and set (also in this folder) |
| `CUE-SHEET.md` (this folder) | Singer-and-action cue sheet |

## Checks on the exported MP4
| Check | Result |
|---|---|
| Format | 3840x2160, 30 fps; video 144.17 s, audio 144.16 s (song 144.16 s) |
| Full decode | Clean |
| Loudness | -16.2 LUFS, same as your file |
| Dark or lost-texture frames (one a second) | None |
| Frames viewed | 25 moments across the film, both sides of all 10 render joins, Santa's face close-up at full resolution: no defects found in these |

## Checks on the preview (before rendering)
| Check | Result |
|---|---|
| Four verses, six chorus passes | All found in the recording and shown (`CUE-SHEET.md`) |
| Whole film, 10 samples a second (`check-santa.js`) | 0 fast head turns (over 140 degrees a second), 0 hands in faces, 0 child/caregiver overlaps, 0 reindeer head inside sleigh walls, 0 sliding feet |
| Wrists and forearms (`tools/checks/anatomy.js`) | Wrist twist and bend 0 degrees on all four characters; forearm turn within limit. The mittens and pat sleeve are separate studio parts, not covered by this check |
| Mitten on the reindeer | One approach, contact at about 82.0 s, short stroke, lift |
| Frame sheets of all 36 shots | No heads cut by the frame |
| Lip-sync | None by design: one lead voice, treated as an off-screen narrator |

## Clue timing (time on screen before the lyric answers)
| Clue | Shown from | Answer |
|---|---|---|
| Red hat tip | 0 s (small), close-up at 14.9 s | Full Santa at 122 s |
| Boot prints | 18.0 s | Pointing at 24.7 s |
| Boots | 38.6 s | "black boots" 39.1 s: **only about 0.5 s of looking time**, because the song sings hat and boots together; the boots then stay visible until 56 s |
| Two ears | 55.9 s | Reindeer steps out at 60.9 s (about 5 s to guess) |
| Mitten | 74.5 s | Pat at 82 s |
| Santa | Hat visible through the instrumental | Rises from 119 s, fully visible on 121.96 s |

## Where this differs from your direction
1. **Singers:** no separate child echo or Santa laugh was measured, so no child mouths the words and Santa does not laugh. If your ear hears a child or the caregiver as the singer, lip-sync can be added.
2. **"Sliver of red beyond the shop window":** the red hat shows above the sleigh rail across the plaza; it is not framed through the shop window.
3. **Verse 1:** the girl points (not the boy).
4. **Verse 4:** the caregiver and children are not in the two mitten close-ups, so the "point" moment is not seen there. The pat uses a studio-built sleeve and mitten reaching over the rail.
5. **Continuity:** while hidden, the reindeer stands behind the sleigh; for the mitten shots it stands in front of it, and returns beside it afterwards. These moves happen across cuts.
6. **Intro and end cards:** omitted, as they would not fit inside the song (2:24). The title appears over the opening view, with the usual Bunny Meadow watermarks. No end screens.
7. **Lyric:** at 0:59.08 the recording sings "around the sleigh"; captions keep your "round".

## Known visual limits
- Santa's generated model came with bare hands; studio mittens cover them.
- The reindeer, sleigh, shop and village are simple studio-built shapes, less detailed than the characters. The reindeer slides to its marks rather than walking.
- Children's pointing and waving are small and seen side-on in several shots.
- No cheek or jaw expression shapes; no cloth motion.

## Provenance
| Item | Source |
|---|---|
| Song | Your file `assets/songs/Where Is Santa_.mp3`, 2:24.16, -16.2 LUFS, not edited. File tags say "made with suno". Check that your Suno plan allows this use |
| Girl, boy, caregiver | Approved My World characters Glow Girl, Glow Boy, Glow Mommy (reused; scarves added in the engine) |
| Santa | New Meshy model "Meadow Santa" (card 150; working approval for animation and saved to My World) |
| Reindeer, sleigh, boot prints, hay, toy shop, village, snow, mittens, boots | Built in code for this project (`SantaSet.js`, `Santa.js`) |
| Watermarks and lettering | Bunny Meadow channel assets; thumbnail uses the approved word mark |

## Meshy
Approved: up to 150 credits.

| Call | Operation | Credits |
|---|---|---|
| 1 | Preview image of Santa | 3 |
| 2 | Image to 3D | 30 |
| 3 | Two-legged rig (with finger bones) | not reported by the job; about 5 at the studio's usual rate |

Total: 3 calls, 33 credits recorded, about 38 including the rig. No retries.

## Not verified
The sound was not heard by ear, and playback was checked from frames and measurements, not watched as continuous motion. Please watch it once with sound before approving.

On your final approval I will version-lock the lyrics, audio, characters, scenery, props, animation and render settings.
