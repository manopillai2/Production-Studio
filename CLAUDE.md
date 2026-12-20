@AGENTS.md

## Claude Code only
- The rules are in AGENTS.md (shared with Codex); edit them there, not here.
- Skills are in `.claude/skills/`, agents in `.claude/agents/`, routing in `config/model-routing.json`: Sonnet builds; Opus for creative plans and hard root causes; Haiku for small jobs.
- After editing a skill or agent, run `node tools/handoff/sync-providers.mjs` so Codex matches.
