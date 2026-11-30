# Little by Little, Watch It Glow! — QA report (29 Nov 2026)
Status: **awaiting user review**. Not approved, not published. Video: `storage/media/exports/episode-25/final/`.

## Production
- 3840×2160, 30 fps, 203.27 s, H.264 + AAC, -17.1 LUFS (same as the extended song). Captions: `captions.srt`, 43 lines.
- Music: the user's song (147.6 s) with 22 bars of its own backing added at 9 points (`music/extend.py`); vocals unchanged.
- 55 shots, clean cuts. One continuous performance (`GlowStory.js`).
- Meshy: 15 calls, about 190 credits (5 previews, 5 models, 5 rigs; cap 18 / about 230). No retries.

## Measured checks (in the running preview)
| Check | Result |
|---|---|
| Hands on ornaments at the hanging moment | within 3 cm (most under 1 cm) |
| Baby's palms on the star while holding and placing | on the star's sides throughout (7–12 cm from its centre; the star's radius is 12 cm) |
| Daddy supporting the baby while carried and at the top | seat hand 1 mm; side hand up to 6 cm at the placing moment |
| Baby places the star | star leaves the baby's hands only after it reaches the top (about 131 s) |
| Tree starts bare; ornaments stay | yes: each ornament is a fixed object after its hanging time |
| Remaining overlaps (hips closer than body width) | boy/Daddy 14 cm at 57 s; girl 10 cm into the little table at 46 s; girl/Mommy 9 cm at 55 s; Daddy/Mommy 5 cm at 118 s; boy/table 5 cm at 152 s |
| Studio tools `quality.mjs`, `clearance.mjs`, `motion.mjs` | **not applicable** to this stage engine; replaced by `check-*.js` |

## Five views (manual; no scores)
| View | Strengths | Gaps |
|---|---|---|
| Character artist | Five new, matching, distinct characters; clean skin, readable clothes and colours | Faces are painted: no brows or cheek movement; mouth and lids are overlays; baby has no finger bones |
| Animation director | Planted steps, real reaching, lift and carry, individual bounce and sway | Weight and follow-through are simple; some quick hand moves between cues; brief foot slips when walks start or stop |
| Cinematographer | Close-ups for each learning object; the star moment held in several clear steps; calm moves | The star covers part of the baby's face during parts of the lift; some close-ups leave other family members out of the room |
| VFX and rendering | Warm light evolving to the lit tree; gentle sparkles; no flashing | Tree needles look sharp-edged up close; no cloth or hair motion; no true bounce light |
| Child-centred | One named object per line, large numbers for counting, same chorus actions, slow ending | Understanding and engagement need a parent's judgement |

## Artificial-appearance issues
| Time | Problem | Cause | Severity | Fix | Verified |
|---|---|---|---|---|---|
| 29.9 s | Ghosted cross-fade | wrong look key | high | clean cuts on all shots | yes, in the final video |
| ~120 s | Mommy hid the baby | her path | high | steps back-left first | yes, in the final video |
| arm gestures | Daddy's cardigan stretched (user) | upper arms far from rest | high | gestures close and low, elbows down | frames; user to confirm |
| throughout | Strange hand movements (user) | wrist twist uncontrolled, finger wiggle | high | palm direction per gesture, calmer fingers | frames; user to confirm in motion |
| tree shots | Bodies hidden behind the tree (user) | stand positions | high | front-side positions, slimmer tree | yes, frames |
| tree | Too many items on the tree (user) | extras | medium | 10 sung ornaments, 32 lights | yes |
| 116–131 s | Star partly covers the baby's face | star held in front of the baby | medium | lowered and shrunk 10% | partly |
| close-ups | Blinks look drawn | painted faces | medium | not fixable without modelled faces | open |
| tree close-ups | Spiky, uniform needles | instanced needle sprigs | low | softer needle mesh next time | open |

## Only the user can judge
- Singing: which voice is heard on the Daddy lines. Current choice: Daddy sings lines 1, 12, 16, 31, 36; Mommy sings 21, 29, 30 while Daddy acts.
- Whether the nine places where music was added sound natural (about 0:12, 1:01, 1:15, 1:33, 1:46, 2:03, 2:22, 2:56, 3:05).
- Lip-sync feel, rhythm, warmth and a child's response.
- Licence evidence for the song is still missing.

## Not changed
Earlier delivered videos use none of the new code paths (opt-in `setting.glow` and face hints). They were not re-rendered to compare.
