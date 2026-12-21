# Model orchestration (permanent, set by the user 1 Dec 2026)

The right intelligence for each task. Most work never leaves the main session.
- **Sonnet:** orchestrates and builds.
- **Opus:** thinks deeply, but only when it pays off.
- **Haiku:** small organising jobs.
- **Local tools:** anything a script can measure.

All settings live in one file, `config/model-routing.json`, edited in the studio under *Connections → AI Intelligence and Model Orchestration*. Saving there rewrites the helper definitions in `.claude/agents/`, so the settings control what really runs. Git keeps every version for rollback.

## Who does what
| Task | Done by | How it is invoked |
|---|---|---|
| Orchestration, classification, implementation (code, assets, Meshy integration, rigging, animation, lip-sync, Blender, routine debugging and QA, coordination, delivery) | Sonnet (main session) | Default model of this project (`.claude/settings.json` `model`) |
| Creative development, story, lyric-to-visual, cinematic direction, shot planning, performance, environment concepts | Opus | Agent `bunny-meadow-creative-director`, once per new production or major creative rework |
| Independent artistic review | Off; Opus only when the user asks | Agent `bunny-meadow-artistic-reviewer` (switched on for that one request, then off again) |
| Complex root cause, architecture, recurring defects, feasibility of ambitious plans | Opus, as an escalation | Agent `production-technical-architect`, after a normal attempt failed or the problem is architectural; Sonnet implements |
| Classification, tagging, inventory, summaries, checklists | Haiku, or a script first | Agent `production-assistant`; its output is checked by the main session |
| Running checks | Local scripts, no model | `node tools/checks/check-all.mjs <ep>` (`qa-runner` is off) |
| Finding past solutions | Haiku | Agent `log-searcher` |
| Collision, geometry, joints, foot slide, media specs, black frames, loudness, intro and end card, render output | Local tools, no model | `tools/checks/*`, `tools/render/finish.mjs`, `tools/checks/release-gate.mjs`, ffprobe |
| Rendering, encoding, versioning, locking | Existing studio mechanisms | `tools/render/*`, Release & Archive |
| Claude calls made by the studio app itself (lyrics, cast, design, shot director, music, look check, world) | Per-task model in `app_tasks` | `server/src/providers.js` reads the setting on every call |

The four engineering roles from the brief are skills, not extra agents: they run in the main session, so no context is lost and nothing is paid twice.
| Role | Skill |
|---|---|
| Animation engineer | `engine-change`, `direct-shots` |
| Facial animation and lip-sync engineer | `engine-change` (faces) + the singer map in `direct-shots` |
| Environment and asset engineer | `engine-change` (sets) + the Meshy rules below |
| Technical QA engineer | `check-all.mjs`, `release-gate` (local) |

## Automatic routing
1. Every prompt runs `tools/orchestration/route.mjs` (UserPromptSubmit hook). It adds a one-line routing note: the category, who should do it and why. It is advice; the main session judges the real complexity.
   | Request | Route |
   |---|---|
   | Minor revision | Sonnet |
   | New production or major creative rework | One Creative Director call, then Sonnet builds |
   | Repeated technical failure | Sonnet first, then Technical Architect |
   | Metadata | Script or Haiku |
   | Final artistic judgement | The user (local checks only; reviewer on request) |
2. Before any helper starts, `tools/orchestration/agent-guard.mjs` (PreToolUse hook on the Agent tool):
   - refuses roles that are switched off and identical repeats within 30 minutes;
   - asks the user once Opus helper calls exceed the daily limit.
3. When a helper stops, `tools/orchestration/ledger.mjs` (SubagentStop hook) records the requested model, the model that really ran (from Claude Code's transcript), tokens and duration in `logs/orchestration/agent-usage.jsonl`. `node tools/orchestration/ledger.mjs report` shows it, including which model the main session itself used.

## Handoffs
Make the context package with `node tools/orchestration/context.mjs <role> <projectDir> "<objective>" [--version v2] [--accept "..."] [--inputs a,b]`, then pass the file path to the helper.
- **What the package contains:**
  - project, version and task id;
  - the learnings rules of the role's stages, with their ids (`docs/learnings/INDEX.md` is tagged by stage; the helper cites the ids it applied);
  - the standards headings;
  - the files that role needs;
  - the project files;
  - the cost boundary and the Meshy budget;
  - acceptance criteria;
  - the required reply format.
- **Required reply format:**
  1. completed work;
  2. results;
  3. evidence;
  4. assumptions;
  5. unresolved issues;
  6. dependencies;
  7. next actions;
  8. validation status (what was inspected and what was not).
- The main session checks the reply against the acceptance criteria before acting on it.
- Store results as version-specific files (for example `DIRECTION-PLAN.md`), so nobody has to work them out again.

## Fallback
If a helper ran on a different model than requested, the ledger flags it ("NOT THE REQUESTED MODEL"). Example: Opus not allowed by `~/.claude/settings.json` `availableModels`.
- Report it. Never present the result as the intended model's work.
- If the task needs the stronger model, say so and stop rather than lowering quality.
- Retry at most once (`limits.retry_limit`).
- Never enable paid usage automatically.

## Reviews and versions (user rule, 2 Dec 2026)
The Independent Artistic Reviewer is OFF by default (`config/model-routing.json`; the agent guard refuses it). Builds follow the Creative Director plan; v1 is delivered once and nothing drives a v2 except the user. Switch the reviewer on in the studio settings only when the user asks. See `docs/learnings/INDEX.md` "Always true".

## Direction mode for reworks (user rule, 2 Dec 2026)
- Opus already directed the production (it has a non-superseded `DIRECTION-PLAN*.md` naming Opus): the rework needs only the corrections. One short Creative Director call at most, with the feedback; keep its concept.
- Opus never directed it: the rework is a COMPLETE NEW WORK for the Creative Director. The handoff says so (`context.mjs` adds a *Direction mode* row), tells it to look at the old frames only to move away from them, to evaluate at least five really different concepts, and to make the film visibly different. A conservative polish plan is not accepted.
- The plan of a new direction is saved as `DIRECTION-PLAN.md` with the Opus header, so later reworks count as directed. A superseded plan is renamed `DIRECTION-PLAN-...-SUPERSEDED.md`.

## Cost controls
- Opus helpers: at most `opus_calls_per_day` (12) without asking.
- No duplicate requests within 30 minutes.
- PLANNING (user, 21 Dec 2026, supersedes the next paragraph for STANDARD projects): ONE focused Opus planning call per project; alternatives, evaluation and final direction in one reply; no re-calls for implementation, validation or preview review. `passes.mjs` without `--multi` writes that one handoff (`--ep <ep>` for the budget). The paragraph below applies only to an explicitly requested complex production (`--multi`), which still counts as ONE planning round.
- MULTITASK BY MEMORY (user, 6 Dec 2026; complex productions only since 21 Dec 2026): a creative job of that kind is not sent as one big helper call. Split it into specialist passes with DIFFERENT deliverables (config `parallel.passes`: A concept+set+shot list, B performance, C camera+light+render tier) using `node tools/orchestration/passes.mjs <projectDir> "<job>"`, which writes one handoff per pass and says how many to start in parallel (one message, several Agent calls). The number of slots comes from FREE MEMORY (`node tools/orchestration/capacity.mjs`: min(`limits.max_concurrent_agents`, (free GB - `parallel.reserve_gb`) / `parallel.per_agent_gb`) minus running helpers); passes that do not fit are queued, not dropped. `agent-guard.mjs` refuses a helper when free memory is under the reserve (kept for renders) or all slots are busy. Pass A owns the concept and wins conflicts. Each pass still counts against `opus_calls_per_day` (limit 12 per day since 6 Dec 2026, set by the user). Switch off with `parallel.mode: "off"`.
- No re-planning of settled decisions; reuse validated plans for minor changes.
- Scripts before models.
- The app's own Claude calls use the per-task model (direction on Opus, everything else Sonnet), with token totals per month on the Connections page.

## Meshy (paid): enforced at two layers
1. **Studio server:**
   - `server/src/meshy.js` refuses any paid Meshy request (preview, generate, rig, animate, retexture) unless the user approved a budget for that project in the studio: calls and credits, under *Connections → Meshy budget*.
   - Calls are counted from the Meshy call log; once the budget is used up, further calls are refused.
2. **Claude Code:** `tools/orchestration/paid-guard.mjs` (PreToolUse hook on Bash and PowerShell) asks the user only when a command would go beyond the approved budget: setting or raising a budget, changing the usage count, or calling Meshy directly (outside the server). Starting the server, reading, searching and paid calls through the studio inside the budget run without a prompt.

**Rule:** inside an approved budget, proceed without asking. Only if there is no budget or the plan needs more: list the assets, the exact call count, the credits and why local assets are not enough, then wait.

## Versioning and protection
- Delivered and approved videos never change.
- Engine changes are opt-in per shot (`setting.<name>`). A rework is a new episode.
- Settings changes are versioned by git (`config/model-routing.json`, `.claude/agents/*.md`).
- Approved snapshots stay hash-verified in Release & Archive.

## Overriding
- **In the studio:** change a role's model, effort or on/off switch, the limits, the app task models, or a project override. Save, and the agent files are rewritten.
- **For one task:** say so in the request (for example "use Opus for this"); the router note is advice only.
- **Main session model:** `/model` in Claude Code. The ledger report shows which model really answered.

**Efficiency limits (user, 21 Dec 2026):** one creative planning call, one lightweight checklist and one targeted correction pass per project; no Opus for routine technical validation; no needless helpers or repeated handoffs. Details: `docs/standards/CREATIVE-PERFORMANCE.md` section G.

**Budget and render controls in code (21 Dec 2026):** `tools/budget/budget.mjs` (per-project counters in `logs/budget/`: planning, review, correction, diagnostic seconds, full previews; metrics), enforced by `context.mjs` (planning), `check-all.mjs` (review), `preview.mjs` (drafts, diagnostics, full preview, plan check) and `with-lock.mjs` (one heavy render at a time; `paid-guard.mjs` blocks a server restart during a render). Opt-in per NEW production: `node tools/budget/budget.mjs init <ep>`.
