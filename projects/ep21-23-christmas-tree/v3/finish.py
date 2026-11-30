def sub(p, a, b):
    s = open(p, encoding='utf-8', newline='').read(); assert a in s, (p, a); open(p, 'w', encoding='utf-8', newline='').write(s.replace(a, b, 1))
q = 'projects/ep21-23-christmas-tree/v3/QA-REPORT.md'
sub(q, "(filled in after the render)", """- `storage/media/exports/episode-23/final/Whats-Beneath-the-Christmas-Tree-v3-4K.mp4` + captions.srt (copied from episode 21: same song and lines).
- 3840×2160, 30 fps, 117.57 s, 3,527 frames, 275 MB, −16.0 LUFS (peak −2.7 dBFS), full decode without errors; render 2,112 s; no page errors reported.
- Checked in the final file: 34-frame contact sheet; 0:20 head whole; 1:09 no shoe under the train.
- Comparison: `compare/v2-vs-v3.mp4` (version 3 sound) and `compare/v2-vs-v3-stills.jpg`.""")
sub(q, "- Shot list and camera work are largely version 2's.", """- Shot list and camera work are largely version 2's.
- Several two-person shots are wider than in version 2 (both heads are kept in frame), so faces are smaller, for example the bell reveal near 0:20.
- Leo's eye looks odd from a steep side angle (about 1:26, stroking the kitten).
- Older projects were not re-rendered to confirm they are unchanged; every new feature is switched on per shot.""")
sub(q, "| about 1:09 | Shoe under the train (version 2) | Closed side boards on the car | see final check |", "| about 1:09 | Shoe under the train (version 2) | Closed side boards on the car | final video |")
sub('projects/ep21-23-christmas-tree/v3/RESUME.md', '## Plan (design decision)', '## DELIVERED 29 Nov ~01:00, Awaiting User Review. Nothing left to run.\n## Plan (design decision)')
p = 'docs/WORK-IN-PROGRESS.md'; s = open(p, encoding='utf-8', newline='').read()
i = s.index('## Christmas rhyme VERSION 3'); j = s.index('## Christmas rhyme: version 2', i)
nl = '\r\n' if '\r\n' in s else '\n'
s = s[:i] + nl.join(['## Christmas rhyme VERSION 3 (episode 23): 4K delivered 29 Nov, AWAITING USER REVIEW', 'Video: `storage/media/exports/episode-23/final/`. Report: `projects/ep21-23-christmas-tree/v3/QA-REPORT.md`; comparison in `v3/compare/`. No Meshy calls. Code not committed. The server needs a restart to pick up the new director rules.', '', '']) + s[j:]
open(p, 'w', encoding='utf-8', newline='').write(s)
p = 'docs/learnings/INDEX.md'; s = open(p, encoding='utf-8', newline='').read().rstrip(); nl = '\r\n' if '\r\n' in s else '\n'
add = '''

### Version 3: studio-built characters in the engine (29 November 2026)
| What happened | Cause | Lesson / fix |
|---|---|---|
| New characters worked with every existing move at once | They are skinned onto the existing model's skeleton (`Toon.js`, `actor.toon`) | Replace the surface, keep the bones: no retargeting |
| Fingers stretched into sticks | Stray finger bones on one rig | Use finger bones only when the hand has four or more chains |
| Upper bodies vanished in some shots | A name ('leo') in a gaze list added after names were converted to numbers gave NaN bone turns | Override scripts use actor numbers; the engine now ignores invalid targets; look at every shot after any direction change |
| Soft faces looked cross | Eyebrow rotation sign inverted | Check one close-up of each soft expression |
| Preview loading took far longer with new characters | Ray casting the head and re-modelling hair per shot | Solve the surface mathematically and cache geometry; preview load is still about 2 minutes (shader compiling) |
| Hair poked through hats; steam covered a face; feet under the train | Geometry not checked from the camera side | `shots.mjs` now reports heads cut by the frame; check head-on and side views of rides |
| 4K render took 2,112 s | Measured | About 35 minutes for this length with the new characters |
| A file edit script run inside a shell heredoc failed to parse | Long mixed quoting | Write edit scripts as files |
'''
open(p, 'w', encoding='utf-8', newline='').write(s + add.replace('\n', nl))
open('C:/Users/atcha/.claude/projects/C--Users-atcha-OneDrive-Desktop-Projects-Production-Studio/memory/christmas-tree-status.md', 'a', encoding='utf-8').write('Version 3 (episode 23) 4K delivered 2026-11-29, awaiting user review: storage/media/exports/episode-23/final/; report projects/ep21-23-christmas-tree/v3/QA-REPORT.md. No Meshy calls (user: none approved for v3). Not committed.\n')
print('ok')
