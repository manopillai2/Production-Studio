---
name: story-voice
description: Tamil stories workspace (stories-ta/) only - direct HOW the narrator speaks each line (emotion, pace, pitch, volume, pauses) so the voice carries the feeling. Runs once per story, after the plan exists and before the voice is made. Best done by an Opus helper; the engine and Sonnet do everything else.
---
Scope: `stories-ta/` only. Not for rhymes.

**UPDATE 10 Dec 2026 (final narrator): typed-text stories are narrated by Indic-Speak "Arun" in native mode (`voiceMode: "native"`), directed by `engine/flow.mjs` (passages, silences, a few real moments). The per-line `plan.voice` directions below are only for older stories that still use the edge voice. Rule: `stories-ta/RULES.md` rules 9 and 14.**

**UPDATE 10 Dec 2026: stories with `"voiceMode": "performance"` use the Voice Director (Text-to-Performance), not the 3-word categories below.** `engine/direct.mjs` holds the director's full instructions and output schema (`DIRECTOR_SYSTEM`) and writes the exact request to `work/direction-request.md`. Give that file to ONE Opus helper, save its JSON reply as `work/performance.json` (it is validated into the engine's ranges), then run `--stage voice`. Same for the API (`ANTHROPIC_API_KEY`) and the rule-based fallback. See stories-ta/README.md "Voice Director". The older rules below still apply to stories without voiceMode.

**Who runs it:** Opus (one read-only helper call per story; creative judgement about the emotional arc is the one place a stronger model clearly pays off). Sonnet builds and runs the engine. With an `ANTHROPIC_API_KEY` in `stories-ta/.env` the engine's director makes the same output itself (`plan.voice`).

**Inputs (read them, do not re-derive):** `stories-ta/stories/<slug>/work/segments.json` (the numbered lines, Tamil text and seconds), `work/plan.json` (beats with `emotion`, `expression`, `light`), the author's `story.json` notes, and `stories-ta/LEARNINGS.md`.

**Output:** the JSON array `plan.voice`, one object per line id, nothing else:
`{"id": 0, "emotion": "calm", "pace": "slow|normal|fast", "pitch": "low|normal|high", "volume": "soft|normal|strong", "pause_after": 0.4, "style": "one English sentence describing how a warm Tamil storyteller says this line"}`

**How to direct (the rules):**
1. Read the whole story first and mark the emotional arc (set-up, pressure, low point, turn, release). One narrator, one character voice all the way through: change *delivery*, never the voice.
2. Stay inside a narrow range. Real narrators are subtle: pace changes of about one step, pitch changes of about one step, volume changes only for whisper-soft or firm moments. No acting, no shouting, no crying voice.
3. Quiet moments (shame, hunger, loneliness) = slower, lower, softer, longer pause_after (0.6 to 1.0 s). Hope and relief = normal to slightly brighter, steady. Money facts and numbers = clear and unhurried, slight emphasis. Turning points = a short pause BEFORE (put it in the previous line's pause_after).
4. Pauses: 0.25 to 0.4 s between ordinary lines, 0.6 to 1.0 s after emotional lines, 1.2 s at most before the ending line. Total added pauses must not stretch the film by more than 15 percent.
5. `style` is plain English for a text-to-speech model, in the form: "A warm male Tamil storyteller, speaking slowly and softly, tired and sad, very clear close recording." Always include: gender/age of the narrator (from story.json), pace, emotion, "very clear recording".
6. Never change, shorten or add words. Direction only.

**Measured targets from the author's reference recording** (see `stories-ta/LEARNINGS.md` item 10): a man; speed about 2.6 words per second while speaking; pauses 0.27 to 0.93 s, about 18 percent of the time; pitch range wide (111 to 184 Hz) and loudness swing about 20 dB, so low and soft moments are really lower and softer. Style of the words: second person, hook first, present-tense flashback, short concrete phrases.

**Check before returning:** every line id present once; values only from the allowed words; pause_after between 0.2 and 1.2; the first line is calm and welcoming and the last line is warm and settled.

**After it runs:** save the array as `"voice": [...]` inside `work/plan.json`, then `node stories-ta/engine/cli.mjs run <slug> --stage voice`. Record in the execution notes which model really did the direction.
