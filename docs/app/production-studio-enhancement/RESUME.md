# Task: production studio enhancement

## To continue from ANY terminal (if VS Code stops or hangs)
```powershell
cd "C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio"
claude
```
Then type:  **continue the task: production studio enhancement**

(`claude --resume` also reopens the old conversation. The prompt above works even without it.)

## Instructions for the session that picks this up
1. Read this file, then `PLAN.md` (what exists / what is missing) and the end of `CHANGELOG.md`.
2. The full request is `MASTER-INSTRUCTIONS.md` (40 sections). Read only the section you are working on.
3. Do the first unchecked step below. Log every change in `CHANGELOG.md` as you make it, and tick the step.
4. Carry on until every step is ticked, then give the user the summary (`SUMMARY.md`).

## Fixed rules (from the user)
- Sonnet only (Haiku for routine helpers), never Opus. No paid calls (Claude API, Meshy, others).
- Enhance, don't rebuild. Don't redo what `docs/learnings/INDEX.md` already covers. Don't change approved assets or projects.
- Don't edit `client/src/engine/*` unless truly needed (older videos must render unchanged).
- Never approve, publish, submit claims, or turn on irreversible storage locking.
- Test on a COPY of storage (`STORAGE_DIR`, another port), not on the real data.
- Check `ListAgents` before restarting the server (port 5175) or rebuilding `client/dist`.
- Closing idle background apps (Edge, Teams, WhatsApp, Widgets) is allowed; never other Claude sessions.
- Commit with the logs and push (the user asked on 28 Nov). If a push is blocked, the user runs `! git push`.

## Steps
- [x] 1. Review architecture and notes; save instructions, resume file, change log
- [x] 2. PLAN.md: gap analysis and plan
- [x] 3. Server: governance store, settings, libraries (direction, camera, signature)
- [x] 4. Server: asset registry, licensing evidence, Character Bible
- [x] 5. Server: screening, QC checklist, release records, incidents, monitoring
- [x] 6. Server: final approval, snapshot, verify, restore, backups; routes
- [x] 7. Prompts: standards in lyrics, music, art and director prompts
- [x] 8. UI: Studio Standards page and project Release panel
- [x] 9. Tests on a storage copy; fix failures
- [x] 10. Docs: STUDIO-STANDARDS.md, CLAUDE.md, README, LEARNINGS, SUMMARY.md; build, restart, commit
- [x] 11. Commit and push (user asked for both)
