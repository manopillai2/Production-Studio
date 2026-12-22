# Ep 66 "Silent Night": preview v1 (20 Dec 2026, Claude)

Video: `storage/media/previews/episode-66/preview-v1.mp4` (960x540, 24 fps, 149.96 s, 39 shots, -15.7 LUFS, full decode clean).

Continued from Claude's 19 Dec handover. Codex's work on this episode was set aside in `logs/codex-ep66-backup-2026-12-20/`.

## Fixed since the draft in the handover
| Fault | Before | Now |
|---|---|---|
| Planted-foot slide, worst | 1.44 m/s | 0.53 m/s (limit 0.12) |
| Walking speed, worst (95th percentile) | 0.91 m/s | 0.60 m/s |
| Hand in hand gap | 6.6 cm | 0.0 cm (hold now starts at 87.6 s, once they walk) |
| Mary's smoothing stroke gap | 4.8 cm | 0.0 cm |
| Head step, worst (idle loop wrap) | 1.84 m/s | 1.27 m/s |

Also: Grandpa no longer flips round into his kneel; Glory no longer sits 14 cm from Teo; Ama no longer spins or snaps at 129-141 s;
nine lenses widened for clipped heads and one overlap (shot 103); Motion Lab camera fixed.

## Motion
Shared package v2 (candidate, not yet approved by you). New Lab actions: wings open/fold, seated peek, tie-loop hold,
two-palm fleece, smoothing stroke (5/5 scene checks pass): `projects/ep66-silent-night/motion-lab/Ep66-motion-lab.mp4`.

## Still open
- Foot slide above the 0.12 m/s limit: Glory 47.5 s and 85 s, Grandpa 108.7 s (during turns and tiptoe).
- Walks above this film's own caps (all within the 0.6 m/s studio limit).
- Short turns peak above 95 deg/s, up to about 300 (for example Joseph 1.2 s, Glory 27 s, Teo 111 s).
- Colour: mean red/blue 0.89; peak 1.53 (limit 1.5); bluest frames 0.45.
- Head-facing to the lens and singer gaze angle not measured. Separate lip-sync, hand-contact and camera-obstruction scripts not run;
  the episode's own `check.mjs` and `check-cameras.mjs` were used.
- No AI picture review: look, faces and movement are yours to judge. Singer voice unidentified. 0 Meshy credits.
