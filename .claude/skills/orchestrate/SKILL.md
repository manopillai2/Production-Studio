---
name: orchestrate
description: Decide who does a task (main session = Opus, Fable planning handoff, Haiku helper or a script), build the handoff, delegate once, check the reply and record the real model. Use whenever the routing note suggests a helper, or before any Fable call. Architecture: Fable = Creative Director (ONE planning handoff per production round, Agent model "fable"); Opus = lead implementation engineer in the MAIN session (no Opus subagents); Sonnet = optional light support only (admin docs, metadata, file organisation, routine reports); Haiku/scripts for tiny jobs. No Fable review of Opus work, no Opus critique of the Fable plan, no re-planning. Details: docs/standards/MODEL-ORCHESTRATION.md.
---
1. Read the routing note added to the prompt. Judge the real complexity: a router keyword match is not proof. Rules: `docs/standards/MODEL-ORCHESTRATION.md`.
2. Scripts first: if a local tool can measure or do it, run the tool (`tools/checks/*`, `tools/assets/*`, ffprobe).
3. If a helper is justified, build the package: `node tools/orchestration/context.mjs <role> <projectDir> "<objective>" --version <v> --accept "<criteria>" --inputs <files>`. Then call the role's agent once with: "Read <handoff path> first, then do the task. Reply in its format."
4. Check the reply against the acceptance criteria and evidence. Never forward a helper's claims unchecked. Haiku output must be checked against the sources.
5. Run `node tools/orchestration/ledger.mjs report` and tell the user which model really ran, including the main session.
6. Store the result as a versioned file in the project (for example `DIRECTION-PLAN.md`), so it is reused, not regenerated.
6b. Rework direction mode: if the Opus director already directed the production, send only the corrections; if it never did, the rework is a complete new work for the director (see MODEL-ORCHESTRATION.md "Direction mode for reworks"; context.mjs sets it in the handoff).
7. Paid Meshy: inside the project's approved budget (`GET /api/meshy/approvals`), proceed without asking. Only if there is none or the plan needs more: propose (assets, exact calls, credits, why local is not enough) and wait. The server refuses calls outside an approved budget.
