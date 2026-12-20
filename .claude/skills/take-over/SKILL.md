---
name: take-over
description: Resume work another session or provider left (Claude or Codex) - use when the user says resume, continue, take over or "where were we", and when ending a session voluntarily.
---
**Taking over**
1. `node tools/handoff/handoff.mjs resume` (records plus the real workspace). Then `node tools/learnings/session-start.mjs`.
2. Choose the task the user means. If more than one is open and it is not clear, ask which one; do not start several.
3. Do not trust the record: check the files and outputs your next step depends on. A step half done (file newer than the save, partial render) is finished or redone, never assumed.
4. A render or server already running is reused or waited for, never started twice or killed.
5. `handoff.mjs claim <id> --provider claude|codex`. If it is refused, the other provider is still active: stop and tell the user.
6. Continue from "Next action" with the skill for that stage (load its learnings brief as usual).

**While working:** `handoff.mjs save <id> --provider <p> --done "..." --next "..." --file <path>` after each milestone and BEFORE any long render or helper run. Short facts only; no transcript, no secrets.

**Ending on purpose:** save, then `handoff.mjs release <id> --provider <p>` (`--complete` only when the work is finished; the user still marks Completed or Published).
