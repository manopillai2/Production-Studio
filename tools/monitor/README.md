# Session monitor

A small always-on-top window showing every Claude Code session on this PC. Python standard library only.

Start: double-click `Start Monitor.cmd`.

| Do this | Result |
|---|---|
| Drag a card up or down | Changes priority (saved) |
| Click a card | Full text of what it is doing and what you asked |
| Right-click a card | Hold now, never hold, automatic, reopen |
| Small | Shorter window: names, status, jobs |

## Holding jobs
Memory = the higher of RAM use and committed memory. Only jobs a session started from its shell are held
(renders, speech, encoding, headless browsers). Sessions, servers and MCP tools are never held.

- 85% or more: the lowest-priority job is paused (one step every 12 s).
- 90% or more: only the top-priority job runs.
- 78% or less: paused jobs resume, highest priority first.
- The top job is never held automatically. If the running job makes no progress for 90 s, one held job is let go.
- Closing the window releases everything.

Limits: a paused job keeps the memory it already has (nothing is lost, but none is freed), and a command with a
time limit can time out if it stays paused for long. The window cannot type into a session or answer its
permission prompts. A session closed while working gets a "Reopen" action; it reopens by itself only if memory
was critical when it vanished.

Change the limits in `state.json` (`high`, `critical`, `resume`).
`notes.json` holds optional plain-English titles written by a manager session.
Check: `python test_monitor.py`; `python monitor.pyw --snapshot` prints what it sees and changes nothing.
