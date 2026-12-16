# Session monitor

A small always-on-top window showing every Claude Code session on this PC. Python standard library only.

Start: the **Session Monitor** shortcut on the desktop, or `Start Monitor.cmd` here. Only one copy runs at a time.
Needs Windows 64-bit, Python 3.11 with Tk (no extra packages) and `claude` on the PATH (for titles and "Reopen").
It runs on its own, independent of any Claude session. It does not start with Windows.

| Do this | Result |
|---|---|
| Drag an active card up or down | Changes priority (saved) |
| Click a card | Full text of what it is doing and what you asked |
| Right-click a card | Hold now, never hold, automatic, reopen |
| Small | Shorter window: names, status, jobs |

## Phone page
Tick "Phone page": the link is copied to the clipboard. Open it on a phone on the same Wi-Fi. It shows the cards with
up/down buttons for priority. The link holds a secret (kept in `state.json`); anyone with it on your network can read
the cards, and the connection is not encrypted, so use it at home only.

Windows blocks the phone until a firewall rule exists. Run once in **Terminal (Admin)**, on your home Wi-Fi only:

```powershell
Get-NetFirewallApplicationFilter | Where-Object Program -like '*python311\pythonw.exe' | Get-NetFirewallRule | Remove-NetFirewallRule
Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private
New-NetFirewallRule -DisplayName "Session monitor phone page" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8765 -RemoteAddress LocalSubnet -Profile Private
```

Undo: `Remove-NetFirewallRule -DisplayName "Session monitor phone page"`. The link changes if the PC's address changes;
untick and tick "Phone page" to copy the current one.

## Status and titles
Each card has a badge on the right: **In progress**, **Paused**, **Needs your command**, **Done · your turn** or
**Completed**. Active cards come first in your order; "your turn" cards go below them and completed cards last. A session
that starts working again returns to its saved place.

"Smart titles" asks Claude Haiku to name the newest request and to judge how a finished turn ended. It runs only when a
session gets a new request or finishes a turn, sends the last few requests and the end of the last reply, and uses a
little of your plan's usage. Untick it to use the newest request's first words instead.

## Holding jobs
Memory = the higher of RAM use and committed memory. Only jobs a session started from its shell are held
(renders, speech, encoding, headless browsers), traced through the process tree or, when detached, by the session id
they carry. Sessions, servers, MCP tools and normal browser windows are never held.

- Memory is read twice a second, and the worst reading since the last 3 s tick is the one used, so a short spike counts.
- The level the rules use is the higher of RAM %, committed % and a free-gigabyte floor: 9 GB free or less counts as 85%,
  6 GB or less as 90%, and anything under 12 GB free blocks releases (`high_free_gb`, `critical_free_gb`, `resume_free_gb`).
  Percentages alone missed shortages: Claude Code killed jobs while the reading was 63%.
- 85% or more: the lowest-priority job is paused (one step every 12 s).
- 90% or more: only the top-priority job runs, and this is done at once, not on the 12 s step.
- 78% or less: paused jobs resume, highest priority first.
- The top job is never held automatically. If the running job makes no progress for 90 s, one held job is let go.
- Closing the window releases everything.

Limits: a paused job keeps the memory it already has (nothing is lost, but none is freed), and a command with a
time limit can time out if it stays paused for long. The window cannot type into a session or answer its
permission prompts. A session closed while working gets a "Reopen" action; it reopens by itself only if memory
was critical when it vanished.

## Resuming stopped sessions
Claude Code has its own protection: when the machine is critically short of memory it kills a session's background
jobs and tells the session not to restart them. The monitor reads that notice in the transcript and shows the session as
"Stopped: job killed for low memory" (a session that stopped on a memory error shows "Stopped: memory error").

When memory is back at the resume level and the "Auto hold / resume" box is ticked, the monitor types a short "memory is
free, restart only that work" message into the session's own console and presses Enter. Rules:
- Highest priority first, one session at a time, at least 45 s apart.
- Only a session that is idle, has written nothing for 20 s, has no jobs running and was stopped in the last 6 hours.
- Each stop is tried at most 2 times (`resume_tries`), and a session is left alone for 10 minutes after a try.
- A session you set to "Paused by you" is never resumed. The message says it is not approval for 4K, publishing or a new version.
- Right-click a stopped card, "Resume now", to send the message yourself at any time.
- If the console cannot be reached the log says "Could not type into"; use "Open a new window to continue it" instead.
- Untick the box, or set `auto_resume` to false in `state.json`, to turn resuming off. Setting `CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP=1`
  before starting a session switches Claude Code's own killing off for that session, leaving the monitor as the only governor.

## Logs
- `monitor.log`: what the monitor did and why (holds, releases, kills of jobs it saw with the readings at that time, resumes).
- `memory.csv`: one row every ~5 s (RAM %, committed %, free GB, GPU memory %, level, held sessions, jobs). After a kill, read the rows
  just before it to see which reading Claude Code reacted to. Both files roll over at 2 MB and keep one older copy.

Change the limits in `state.json` (`high`, `critical`, `resume`, and the free-GB and resume values above).
Check: `python test_monitor.py`; `python monitor.pyw --snapshot` prints what it sees and changes nothing.

## Files
| File | What it holds |
|---|---|
| `core.py` | Reading sessions, processes and resources; holding rules; status and order |
| `monitor.pyw` | The window |
| `titles.py` | Haiku titles and "done or completed" reading |
| `web.py` | Phone page |
| `test_monitor.py` | 22 tests; suspends only dummy processes it starts |
| `state.json`, `titles.json` | Saved order, choices, held processes, phone secret, title cache (not in git) |

## How it finds things (check these first after a Claude Code update; none is a published interface)
- `~/.claude/sessions/<pid>.json`: live sessions, name, `status` (busy, idle, shell, waiting), `formerNames`.
- `~/.claude/projects/*/<sessionId>.jsonl`: requests, last step, last reply; `subagents/` for helpers.
- A job's environment variable `CLAUDE_CODE_SESSION_ID`: needed because Git Bash background scripts lose their parent.
- A new conversation in the same window gets a new session id; the card keeps its place (`carry_over`).

## Not yet tried for real
Holding a real production job under memory pressure (tested on dummy processes), "Reopen", and opening the phone
page from a phone (waiting for the firewall rule).

## Known weak spots
Titles and the done/completed reading are a small model's judgement: an idle session has shown "In progress" when its
reply read like work was continuing.

## Workspace manager session
Optional: one Claude session checks on a schedule and messages a session that stopped on a memory error. Its messages
are never approval or feedback. The check ends when that session closes.
