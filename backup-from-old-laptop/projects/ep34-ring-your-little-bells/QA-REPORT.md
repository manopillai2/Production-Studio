# QA report: BM-H02 "Ring Your Little Bells" (episode 34), 30 Nov 2026
Status: **Awaiting your review.** Not approved, published or version-locked.
Title: Christmas Bells Song for Kids | Ring Your Little Bells | Bunny Meadow

## Deliverables (`storage/media/exports/episode-34/final/`)
| File | What it is |
|---|---|
| `Ring-Your-Little-Bells-4K.mp4` | Final video, 3840×2160, 30 fps, H.264 + AAC, 139.68 s |
| `Ring-Your-Little-Bells-4K.srt` | Captions |
| `Ring-Your-Little-Bells-Stage4-preview-1080p.mp4` | Stage 4 preview (made before the one ending fix) |
| `thumbnail-1280x720.jpg`, `thumbnail-1920x1080.jpg` | Thumbnail from the project's own characters and bells |
| `projects/ep34-ring-your-little-bells/CUE-SHEET.md` | Timestamped singer and action cue sheet |

## Checked
| Check | Result |
|---|---|
| Format and length | 3840×2160, 30 fps; video 139.667 s (4,190 frames), audio 139.680 s |
| Soundtrack against your file | Same length; waveform match 0.9998 or better, no delay, same level (6 sample points). AAC re-encoding only |
| Black, frozen or sudden frames | Only the 0.1 s opening fade; no freezes; all sharp picture changes are planned cuts |
| Whole film by sampled frames | One frame every 2 s of the 4K file reviewed |
| High / low (39.7–42.8 s) | Full path in one shot: raise, lower, settle, hold |
| Left / right (67.4–71.1 s) | One continuous shot, finished before the stars shot |
| Singing | Mouths open on sampled stacked "ding" lines, closed on sampled lead lines (1080p preview) |
| Grips (preview close-ups) | Fingers wrap the handles; no backwards wrist seen |
| Measurements (before the ending reframe) | Wrists and forearms 0% over limit; bells at least 3 cm from heads; body contact at most 1 cm; feet drift under 1 cm; head turn at most 181°/s |
| Automated checks (final direction) | Quality, clearance, motion: nothing to report |
| Thumbnail | Faces clear of the bell and text; text readable at 320×180 |

## Fixed after the preview
- 137.5–139.7 s: "Merry Christmas!" covered the tops of the faces. The last camera now frames the friends lower.

## Not verified
- **Sound and picture have not been watched or heard by a person.** I analyse the audio by measurement and transcription and look at still frames. Please play the 4K video once with sound, especially bell strikes, singing starts and stops, and the ending.
- Motion between sampled frames was checked by measurement, not by watching.

## Differences from your brief, and uncertainties
| Time | Item |
|---|---|
| whole track | 139.68 s, 0.32 s short of 2:20; about 95.7 bpm measured (brief: about 92) |
| whole track | One lead voice; no distinct child echo found. Friends do not mouth the lead lines |
| "ding" lines, choruses 2–6 | Wide, stacked voices; whether they are children is **uncertain**. All three friends sing them |
| 0:00–0:06, 103–123 s | Which bell answers which tone is estimated from pitch ranges; the instrument's timbre (handbell or other) is not confirmed |
| 70.0–71.1 s | "Right" reads less strongly than "left": the right hand cannot reach as far across the body; a body lean supports it |
| 68–71 s | Mirrored like a teacher: "left" goes to the viewer's left |
| 137.5–139.7 s | The song ends quickly (about 2.2 s outro); there is no long bell decay to hold on |
| start, end | No separate intro or end card, so the song stays whole; title, greeting and watermarks are drawn inside the track |

## Provenance
- Music: your file `assets/songs/Ring Your Little Bells.mp3`, unchanged (file tags: Suno, id 47a3fe33-9a0e-44a4-ab17-b2233bb54d57). Check your Suno plan covers YouTube use before publishing.
- Characters: Glow Girl, Little Leo, Glow Boy, reused from earlier studio productions.
- Set and bells: built in the studio engine (`client/src/engine/BellsSet.js`).
- Brand: existing Bunny Meadow watermark and mark.
- Meshy: **0 approved jobs run, 0 calls, 0 credits** (limit about 150).

## After your approval
Say you approve and I will version-lock lyrics, soundtrack, characters, props, scenery, animation and render settings.
