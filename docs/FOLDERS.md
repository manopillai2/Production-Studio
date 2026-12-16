# Folder map

| Folder | What goes there |
|---|---|
| `client/` | The web app (screens and animation engine) |
| `server/` | The server, database code and standards |
| `projects/epNN-name/` | One production: plan, direction scripts, music work, QA reports |
| `logs/epNN-name/` | That production's execution log |
| `assets/songs/`, `assets/screenshots/` | Files you provide |
| `assets/brand/` | Brand logo files, one folder per version |
| `channel-branding/` | YouTube banner and profile picture: `CURRENT/` (live set) + one dated folder per festival in `seasons/`; switch with `set-current.mjs` |
| `storage/` | Database, media and videos. Managed by the app: **never rename or move by hand** |
| `tools/checks/` | Quality, overlap and motion checks (`check-all.mjs` runs three) |
| `tools/preview/` | Frame sheets, close-ups and page screenshots |
| `tools/render/` | Video export |
| `tools/monitor/` | Session monitor window and phone page (see its README) |
| `tools/assets/` | Model clean-up, episode index |
| `tools/local-ai/` | Optional local 3D server |
| `docs/` | `WORK-IN-PROGRESS.md`, `EPISODES.md`, `learnings/`, `standards/`, `guides/`, `app/` (app development notes), `world-style/`, `history/` |
| `.claude/skills/`, `.claude/agents/` | Claude Code workflows and helpers |

## Naming a new production
`projects/ep28-short-name/` and `logs/ep28-short-name/EXECUTION-LOG.md`. Several versions of one rhyme share a folder: `ep28-30-short-name`.
Scripts inside a project reach the repo root with `../../`.
