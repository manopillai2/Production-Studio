# Task: UI redesign (started 28 Nov 2026), branch `ui-redesign`

Continue from any terminal: open `claude` in the project folder and type **continue the task: ui redesign**.

User request: "completely change the UI for convenience and efficiency", then "complete 100% redesign, bring any
improvement, enhancement or missing features, correct any problems / unnecessary features / inefficiency".
Old interface: branch `studio-v0.5-faces-and-ideas` (switch back and rebuild `client/dist` to restore it).

## Design
Slim rail (Home, Project, My World, Standards, Settings) · one top bar (project switcher, 6 stage tabs, search, alerts) ·
compact notice line (direction question + missing licensing, required on every stage) · Home as a project list with next actions ·
My World and Settings as tabbed areas · Ctrl+K palette, Alt+1…6 stages · Animate/Export keep preview and controls in view · light and dark.
No change to `client/src/engine/*`. Server data is only added to.

## Fixes and missing features
Duplicate project · cancel a stuck export · warn before leaving during an export · 4K default export · progress count "5/4" ·
Claude token usage · library search · hide unbuilt placeholder tools · wrong key-storage text.

## Steps
- [x] 1. Screenshot and review the current screens
- [x] 2. Shell, palette, Home, project header, notices, help
- [x] 3. Fixes and missing features
- [x] 4. Visual system and stage layouts (CSS)
- [x] 5. Build, check every screen in the browser, check the buttons work, tests
- [x] 6. LEARNINGS, README, change log, restart server, commit (push only when the user says)

## Change log
- 28 Nov: branch created; screenshots of all 12 old screens taken.
- 28 Nov: new shell (rail, top bar with stage tabs, Ctrl+K palette, alerts bell), Home, compact notices, help on demand, project settings with duplicate and delete.
- Visual system `client/src/theme.css` with light and dark; 85 old shell, stepper and home rules removed from styles.css; `pages/Projects.jsx` replaced by `pages/Home.jsx`.
- Fixed/added: duplicate project (`server/src/duplicate.js`); cancel a stuck export; stop and leave-warning during export; 4K default; library search; Standards tab addresses; Claude token counts; unbuilt tools folded away and their disabled buttons removed; wrong key-storage text; stale "Series Planning" text; the "5/4 stages" counter is gone.
- Checked in the browser on a copy: all 15 screens, palette, shortcuts, help, duplicate, bell, dark mode, phone width, export warning/stop/cancel. Tests 77 passed.
- World style moved back to the first My World tab (the rail's My World opens it), with a link on Home: the user could not find it as the last tab.
- Project switcher labelled 'Switch project' and outlined: the user could not tell how to switch.
