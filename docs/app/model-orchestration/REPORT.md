# Model orchestration upgrade: report (1 Dec 2026)

Designed and built in a main session running on Opus 5.5 (as the user asked), and checked from the session record. The rules are in `docs/standards/MODEL-ORCHESTRATION.md`.

## 1. What existed (audit)
| Area | Found |
|---|---|
| Claude Code 2.1.330 | User settings allow Sonnet, Haiku and Opus (`enforceAvailableModels`). No project default model, one SessionStart hook, no permission rules, no model environment overrides |
| Agents | `bunny-meadow-creative-director` (Opus), `qa-runner` and `log-searcher` (Haiku) |
| Skills | new-rhyme, direct-shots, engine-change, export-4k, deliver, visual-review, fix-from-screenshots |
| Studio app | Its own Claude calls (lyrics, cast, design, shot director, music, look check, world) all ran on Opus by default (`CLAUDE_MODEL` or `claude-opus-5-5`), on the API key; monthly token totals on Connections |
| Meshy | Paid calls needed a button header and `confirm`, but any script could send them; there was no budget limit in the server |
| Checks | anatomy, clearance, motion, quality, release gate, finish (dark frames, loudness), standards tests |
| Knowledge loading | Learnings existed but were only *linked*; helpers and new sessions often did not read them |
| Blender, Suno | Blender not installed; Suno songs come from the user (no integration). Nothing to route |

## 2. What was built
| Deliverable | Where |
|---|---|
| Routing settings (single source of truth) | `config/model-routing.json` |
| Settings screen | Connections > *AI Intelligence and Model Orchestration*: model, effort and on/off per role; limits; studio task models; Meshy budgets; "What really ran" (`client/src/pages/Orchestration.jsx`) |
| Settings API that changes behaviour | `server/src/orchestration.js`: saving rewrites `.claude/agents/*.md` (`tools/orchestration/sync-agents.mjs`); studio Claude calls use `modelForTask` per task (`providers.js`) |
| Project default model | `.claude/settings.json` `"model": "sonnet"` |
| Agents | New: `bunny-meadow-artistic-reviewer` (Opus), `production-technical-architect` (Opus), `production-assistant` (Haiku). Improved: `bunny-meadow-creative-director` (handoff protocol, full output list, effort high) |
| Engineering roles | As skills in the main session, not extra agents (table in MODEL-ORCHESTRATION.md). New skill `orchestrate` |
| Automatic routing | `tools/orchestration/route.mjs` (UserPromptSubmit hook): a routing note on every request |
| Helper guard | `tools/orchestration/agent-guard.mjs` (PreToolUse hook on Agent): refuses roles that are switched off, refuses duplicate requests, asks the user past the Opus daily limit |
| Usage ledger and model check | `tools/orchestration/ledger.mjs` (SubagentStop hook and `report`): requested vs actual model, tokens, time; flags fallbacks; shows the main session's models |
| Handoffs and knowledge loading | `tools/orchestration/context.mjs`: task package with the Always-true rules copied in full, files per role, cost limit, acceptance criteria and reply format. The SessionStart hook now also prints the Always-true rules |
| Meshy enforcement | Server: `assertBudget` in `meshy.js` (every paid call) refuses anything outside a budget the user approved (calls counted from the Meshy call log). Claude Code: `paid-guard.mjs` (PreToolUse on Bash and PowerShell) asks the user before any command or script that could spend Meshy credits or set a budget |
| Security | Project permissions deny reading or writing `storage/secrets.json` and reading `server/.env`. Planning, review and assistant agents are read-only (Read, Grep, Glob) |
| Instructions | Project `CLAUDE.md` rule 8; user `~/.claude/CLAUDE.md` model line aligned |

## 3. Tests (actual evidence)
| # | Test | Result |
|---|---|---|
| 1 | Minor revision ("change the colour of the red ball") | Routed to Sonnet main session, no helper |
| 2 | New production ("new nursery rhyme production…") | Creative Director (Opus) |
| 3 | Major creative rework ("redesign… repetitive", "rework… next version") | Creative Director (Opus); the live user request was routed this way |
| 4 | Recurring technical defect ("reversed wrist still wrong… root cause") | Technical Architect (Opus) |
| 5 | Metadata ("categorize the props") | Production Assistant (Haiku) |
| 6 | Meshy restriction (test server on a copy of storage, no network) | Paid preview with no budget: refused by the server. Setting a budget without the button: refused. Budget of 2 calls: calls 1 and 2 allowed, call 3 refused. Status polls are free. Another project without a budget: refused. Claude Code guard: a script containing a paid action was held for the user |
| 7 | Unavailable or switched-off model | Role switched off: refused before starting, with the reason. Real fallback: the ledger flags the 1 Dec "Plan" helper that asked for Opus and ran on Sonnet ("NOT THE REQUESTED MODEL") |
| 8 | Version protection | Engine changes stay opt-in per shot (`setting.santa2`). Delivered episodes 33 and 36 untouched; no delivered file was changed. The render-regression comparison runs after the app build (see section 5) |
| 9 | Learnings loading | A handoff contains all 18 Always-true rules (including the newest ones); the SessionStart hook prints them |
| 10 | Real models | Ledger from Claude Code transcripts: `production-assistant` requested Haiku and ran Haiku (9 s); `bunny-meadow-artistic-reviewer` requested Opus and ran Opus (7 s). This main session: Sonnet 125 replies, then Opus |

## 4. Limits (honest)
- **Advisory, not enforced:** delegation depth, number of helpers at once and the retry count. The guard cannot see how many helpers are running.
- **Routing:** the routing note is keyword-based advice. The main session still judges complexity (keywords can miss; the router is tuned as gaps are found).
- **Opus unavailable:** Claude Code does not report "unavailable" before a helper runs. A fallback is detected afterwards from the transcript and reported, never hidden.
- **Main session model:** the project default is Sonnet, but `/model` or the session can change it. The ledger shows which model really answered.
- **Cost:** the Claude Code subscription shows tokens, not prices. The studio's own Claude calls use the API key; tokens are shown per month.
- **Meshy budget unit:** the budget is counted in calls. Credits are recorded with the approval, and the call cap is set so the approved credits cannot be exceeded.
- **Blender:** not installed, so no Blender routing.

## 5. How to configure or override
- **Day to day:** Studio > Connections > *AI Intelligence and Model Orchestration*. Change models, effort, switches and limits, and approve Meshy budgets. Saving updates the helpers.
- **Rollback:** `git checkout <commit> -- config/model-routing.json .claude/agents`.
- **One request:** say "use Opus for this" or "no helper"; the routing note is advice.
- **Evidence:** `node tools/orchestration/ledger.mjs report`.
