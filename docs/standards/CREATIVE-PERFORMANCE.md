# Creative performance and efficient delivery (permanent; user, 21 Dec 2026)

One source. The Creative Director agent, `new-rhyme`, `direct-shots`, `preview-video`, `deliver` and learnings rule CREATE-01 point here. Applies to every NEW production from 21 Dec 2026; delivered and currently active episodes are untouched (rule 4 of AGENTS.md). Where it conflicts with an older review instruction, section G wins; toddler safety, natural movement, story and music quality win over every target.

## A. Basis and targets (creative guidance, not guarantees)
Measured 21 Dec 2026 (YouTube Studio, since published; both 94.6% suggested traffic):
| Video | Length | Impressions | CTR | Avg view | Avg % viewed | Still watching at 0:30 |
|---|---|---|---|---|---|---|
| Baa Baa Black Sheep | 3:10 | 35.9K | 3.6% | 0:30 | 15% | 26.6% |
| Twinkle Twinkle (New Version) | 4:22 | 32.9K | 2.9% | 0:42 | 16% | 41.5% |
The cause is NOT confirmed. Everything below is a creative hypothesis to test, never a proven fix.
Targets: CTR 5-7%+, first-30-s retention 55-70%+, average % viewed 30-45%+, average view 60-90 s or more where the song length suits. Never trade toddler safety, natural movement, story or music quality for them. Do not simulate, score or "optimise" predicted retention before delivery (section G).

## B. First 30 seconds (designed in the plan; adapt to the song; bedtime stays calm)
0-2 s the primary character/animal/subject, an appealing image, the song's identity (no empty establishing shot) · 2-5 s singing or the main hook starts, real expression and movement, what the title and thumbnail promised · 5-10 s a charming interaction tied to a lyric · 10-15 s a visible reward or discovery · 15-20 s a gentle surprise or playful reaction · 20-30 s invite participation (imitate, count, anticipate, repeat) and a reason to continue.
Avoid: long logo intro, long instrumental opening, needless walking, empty landscapes, slow approach from afar, characters waiting still for the song, a delayed main subject. Stays inside CAST-on-screen-within-3 s (CREATE-01).

## C. Whole film
Every shot has a purpose; every lyric has visual support; a small visible development about every 5-10 s (inside the same shot where possible; fewer cuts); repeated verses get new interactions (never the same choreography); no long passive standing; anticipation then payoff; small connected story events; emotional continuity; chances for toddlers to imitate, recognise, count, identify, join in. Engagement is NOT speed, flashing, chaos or constant cuts: keep the gentle pacing.

## D. Performance, camera, music, duration
- Performance: age-appropriate, weight transfer, grounded feet (no ankle twist), natural knees/hips, relaxed elbows/wrists/hands, expressive faces, blinking, eye contact and gaze at the relevant object or character, accurate lip-sync, no mouth lines, believable sit/stand/bend/reach, real prop and animal contact, no float/slide/clip. Characters do not all move alike; listeners react without stealing focus. Movement comes from the shared motion package (rule 14): reuse first, new actions only through the Motion Lab.
- Camera: expressive close and medium shots; main character readable on a phone; wide shots only for story value; organised backgrounds, few props, clear foreground/background; smooth intentional moves, no needless zoom/spin/travel; important action unobstructed; one focal point per shot; consistent premium colourful 3D.
- Music (Suno prompt within its input limits): main hook early, little or no instrumental intro, easy-to-repeat hook, simple toddler lyrics, repetition with variation, sing-along gaps, accents on matching actions, no padding to add length, clear vocals, age-appropriate arrangement.
- Duration: for the next five standard evergreen rhymes (counter below) aim 2:00-2:45 unless the song benefits from another length. Exceptions: bedtime songs, lullabies, counting/educational songs, story songs, compilations, user-approved durations. Never cut or stretch a song at the cost of quality. Counter: 1 of 5 used (update the line below when a plan uses the experiment).
  Experiment log: ep 71 Deck the Halls (New Year Edition), 2:21, planned 22 Dec 2026

## E. Thumbnails (planned in pre-production)
Three distinct concepts per project, strongest chosen and recorded in `PLAN.md` before animation. Each: instantly recognisable song, big expressive faces, prominent main animal/object, strong contrast, bright coordinated colours, minimal clutter, minimal highly readable text, clear at mobile size, about 60-70% subject coverage where it fits, Bunny Meadow branding, true to the video. No generic distant screenshots: make a dedicated composition when needed. The opening scene must fulfil what the thumbnail promised. Production style stays as in STUDIO-STANDARDS "Thumbnails" (B5c sticker); the files themselves are made only at final (rule 0), concepts are text in the plan.

## F. Creative retention plan (inside PLAN.md, written once before animation)
Twelve short items: 1 audience and emotional goal · 2 opening hook · 3 first-30-s plan · 4 main musical hook · 5 performance direction · 6 purpose of each shot · 7 visual developments through the song · 8 learning/interaction chances · 9 possible drop-off moments · 10 the fix for each · 11 three thumbnail concepts + choice · 12 duration and why. Mark weak or repetitive stretches here, before animation and rendering.

## G. Efficiency limits (user override, 21 Dec 2026; wins over any conflicting review wording)
1. Prevention first: apply B-F while planning and building; do not rely on later correction.
2. Per project at most: ONE creative planning round (ONE Fable call; Opus implements, nobody re-plans or reviews it), ONE lightweight automated quality review (`check-all.mjs` + checklist H), ONE targeted correction pass. No recursive reviews, self-review loops or repeated agent handoffs. Enforced in code for budgeted (new) productions by `tools/budget/budget.mjs`; the user's own feedback starts a new round.
3. Render the full low-resolution preview once; zero full-length drafts before it; diagnostic clips (`--draft --shots`) 15 s combined (code-enforced; `--user-draft` only for a draft the user asked for). Use targeted frames or short clips for any correction. Deliver v1 even with minor issues left, listed in the report. From episode 70 (AGENTS.md rule 16) two more renders exist and are counted apart: the ~30 s sample clip the user approves, and one full candidate for the one look.
4. Reuse project context, assets, diagnostics and validated systems; do not re-read large files or whole histories; no needless subagents; no Fable or Opus helper for routine technical validation (local scripts); scripts or the lightest model for small jobs; short internal reports; no polling.
5. Issues: Critical (broken render, missing characters or audio, unusable output): one bounded repair. Major (visible clipping, severe motion defect, sync): fix in the single correction pass where practical. Minor: document, do not delay.
6. No analytics simulation (A).
7. Hard stop at preview v1: short report, STOP. No v2, extra cycles or 4K unless the user's own message asks (rules 0, 0a). If the review or correction budget is spent, deliver the best usable preview and list what is left.

## H. Lightweight quality checklist before delivering v1 (once; answers come from the plan, timing data and local checks, rule 0c)
Opening: song and main subject established at once? first 30 s as planned? unnecessary delays? Characters: expressive, age-appropriate movement, believable dancing, ankle twist/foot slide, clipping, lip-sync (use `tools/checks/*` where a measurement exists)? Film: repetitive or inactive stretches (from the shot list timing), every shot useful, thumbnail concept matches the opening, comfortable for toddlers? Anything only judged by looking is written `n/a: visual review off` and left to the user; this keeps rule 0c. A short targeted frame or clip look happens only if the user's own message asks for it, once. Teaching films: are the objects the lesson needs visible, each teaching line shown in full, the payoff complete in the finale (learnings TEACH-01; story.md "Ep 69 permanent learnings")?

## I. Analytics learning record
`docs/learnings/analytics.md` holds every measured data set (baseline above) and what was assumed. Per video: impressions, CTR, average view and % viewed, first-30-s retention, retention drops/spikes, traffic sources, watch time, subscriber conversion; compared by song category, opening style and thumbnail style, over equal days since publication. Add rows only from numbers the user gives or authorised Studio access; label every finding Measured or Assumption; never invent data or promise results. Update after each analytics message, in the same round.
