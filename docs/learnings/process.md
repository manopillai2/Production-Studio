
## Ep 5 final (7 Dec 2026): "why are these not done?" (user)
- v5 was delivered with the lip-sync, camera-obstruction and full quality checks not run, hands against others unchecked and a visible face shadow only mentioned. The user asked why; there was no good reason (delivery was put ahead of the checks).
- RULE: before ANY preview is handed over, run every check that exists for the engine, write the missing one if none fits, and fix what is seen. A "not checked" list is not a substitute. Put the check time into the ETA from the start.
- When they were run they found real faults the stills had not: head snaps of 1200-1500 deg/s, arms in the indoor tree and railing, a silent singer, two silent words, sliding feet, characters inside each other. Looking at stills is not testing.
- Order that works: check-all (quality, clearance, motion) + camera obstruction + check-hand-body + check-hand-world + lip movement -> fix -> re-run -> full preview -> overlays on test frames -> approval -> 4K.
- Two sessions rendering: take turns; to keep testing meanwhile, build into a private folder (vite build --outDir <scratch>/dist, vite preview --port 5190) and point tools at it with STUDIO_URL (motion.mjs and clearance.mjs now accept it).

## Ep 42 feedback rounds (7 Dec 2026)
- What worked: numbered register of the user's points, one cause per point found by measurement, honest list of what is still weak; the user then asked for only two changes and went to 4K.
- The user may order "directly 4K, no preview" for a round: record their words in approve.mjs, check stills yourself first, keep the earlier final and name the new one -v2.
