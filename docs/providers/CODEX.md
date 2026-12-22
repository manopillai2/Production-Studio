# Running the studio from Codex

Skills and agent roles are written once, under `.claude/`. Codex reads generated pointers in `.agents/skills/` and `.codex/agents/`
(rebuild after editing a skill or agent: `node tools/handoff/sync-providers.mjs`).

| Skill text says | In Codex |
|---|---|
| `bunny-meadow-creative-director` (Fable in Claude Code; Codex has no Fable) and `production-technical-architect` (Opus) | Spawn the custom agent of the same name (gpt-6.3-astra, high) |
| `log-searcher`, `production-assistant` (Haiku) | Search with `node tools/learnings/find.mjs` first; else spawn the same agent (gpt-6-luna, low) |
| `bunny-meadow-artistic-reviewer`, `visual-review`, `qa-runner` | Off. Only when the user asks. Checks are `node tools/checks/check-all.mjs <ep>` |
| Opus implements (main session; Sonnet only for light admin) | The main Codex session (gpt-6.2-sol); the Fable-only rule, `model: "fable"` and the Fable planning cap apply to Claude Code only |
| `Agent` tool, parallel passes | Run `passes.mjs ... --ep <ep>` (ONE handoff = one subagent; `--multi` only for a complex production the user asked for) |
| `ListAgents`, "message the other session" | `node tools/handoff/handoff.mjs resume` (tasks and running processes); ask the user if unsure |
| `ledger.mjs report` (which model ran) | Not recorded for Codex; state the model shown by `/status` |

## What Claude enforces with hooks and Codex does not
Follow these yourself:
- Session start: run `node tools/learnings/session-start.mjs`.
- Never read `storage/secrets.json` or `server/.env`, and never write credentials anywhere.
- Ask before editing anything under `registry/`.
- Paid Meshy calls only inside a budget the user approved (the studio server also refuses them).
- The `.claude/settings.json` model routing and agent guard do not apply.

Still enforced for both providers, by the tools themselves: the learnings gate, 4K approval (`server/src/render-gate.js`), one preview per round.
