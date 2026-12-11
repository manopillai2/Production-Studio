# Twelve Days of Christmas (ep 51): build lessons (9 Dec 2026)
- **A camera solver that cannot see the set makes bad shots.** The first 102 solver cameras showed sign backs, a grey band-shell wall, giant foreground signs and tiny counted groups. Fix: a "shot doctor" pass per 17 shots that renders start/mid/end stills and re-aims by looking; fixes live in `shotfix/*.json` merged by direction.mjs (101 of 102 shots changed). Rule: look at real stills for every shot BEFORE the first draft render; do it in parallel by shot range.
- **Check entry time + arrival time against distance / speed cap when writing the plan.** Rings (5 slots in 1.6 s) and swans (3-8 m in 2 s) could not meet a 0.6 m/s cap; decide up front (brisk roll-in, closer marks, or a longer window).
- **Groups must be hidden until the start of their "arrive" shot**, or the header shot (same verse) shows them early. Header cameras see the mark area.
- **Sign faces and kids' faces cannot both show when the kids face the sign**: use over-the-shoulder or side views; plan Bo/Poppy facing the lens.
- **The barn blocks every south or south-west camera on the lords' field**: cameras there must come from the south-east.
- **Recording quirks found by speech recognition**: verse 6 header not recognised (estimated); "eleventh day / eleven pipers" sung twice; "twelve drummers" never sung. Tell the user.
- Cast-specific lessons: `twelve-days-cast.md`.
