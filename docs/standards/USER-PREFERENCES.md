# User preferences (both providers)

Standing instructions from the user that are not rules in AGENTS.md. Add new ones here, not in a provider's private memory.

## Working method
- A new rhyme runs without asking for plan or cast approval; from ep 70 it stops once, for the user's yes to the ~30 s sample clip, then runs through to preview v1. Still ask for 4K, publishing, register marks and paid generation. Report caveats at the end.
- Run agents in parallel when a job is large, with separate files per agent, with no loss of quality. Use the named studio agents, never a general stand-in for them.
- Dashboard and register stay current after every production change. Only the user marks Completed, Uploaded or Published. Never upload or publish.
- When one film is built by reference to another, record the lessons for both; never change the source film.
- Say what was not tested or watched. Never call motion natural or improved until the user agrees.

## Look
- Near-white light and neutral grade in every scene, including dusk and indoors.
- Clearly drawn, friendly faces for every human character; do not move towards realism.
- Natural trees, houses, grass and flowers (the ep 63 world), never flat or blocky; the world about 40-50% naturalistic with the bright Bunny Meadow colours, the children stay cartoon and cute; flowers grow from soil (ep 69).
- Adults move simply (walk, sit, nod). Held hands touch. Characters enter and leave by a planned route.
- The camera shows what the lyric names (sky, star, moon) and the singer looks at it.

## Motion and clipping
- Start from the Motion Lab clips; do not damp the capture. New movement is tried in the Lab with the user first.
- The user reviews Lab videos one by one and reports only what is wrong.
- Every person moves in their own way (stance, hands, look, bending, timing); equal moves only in a dance. No repeated shots or actions through a film (ep 70).
- One voice in the song means one singing mouth, in the choruses too (ep 70).
- Clipping: first change the camera angle, then move the object or path, and only then change the pose.

## Delivery
- 4K approval includes, without asking again: intro and end card (`tools/render/finish.mjs`), three thumbnails and PUBLISHING.txt. It is not done until these exist.
- Thumbnails: B5c sticker style via `tools/render/thumbnail-style.mjs --soft 0`, bright white-lit frame.
- Review folders hold only the latest version of each item; older ones go to `review/versions/`.

## Tamil stories (`stories-ta/`; read `RULES.md` and `LEARNINGS.md`)
- One narrator (Indic-Speak "Arun", native) speaks every line, same pitch and pace; everyday spoken Tamil.
- The same characters keep the same roles across stories (`characters/cast.json`).
- Look at every picture and re-record flagged audio before delivering.
- No paid voice service or billed API without approval. Never delete a project on an unclear instruction.
