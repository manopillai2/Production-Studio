@AGENTS.md

## Claude Code only
- The rules are in AGENTS.md (shared with Codex); edit them there, not here.
- Skills are in `.claude/skills/`, agents in `.claude/agents/`, routing in `config/model-routing.json`: Fable plans (one handoff per production); Opus implements in the main session (`.claude/settings.json` model); Sonnet only for light support; Haiku for tiny jobs; Opus helper only for architectural root causes.
- After editing a skill or agent, run `node tools/handoff/sync-providers.mjs` so Codex matches.
