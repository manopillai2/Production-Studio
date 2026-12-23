# Build notes, ep 70
Engine: client/src/engine/Auld70*.js (opt-in setting.auld70). Layout = map; Set/Flora/Sky/Lights = world; Props = cups, daisies, water, cards; Lab = bodies and walks; Acts = hands and cup paths; Gaze, Face, Tam; Auld70.js = stage.
Checks: `node smoke.mjs` (errors, hand gaps), `node check.mjs [shots]` (framing, blocked heads, slide, speeds), `node direction.mjs` (all 49 shots; DRY=1 prints only).
Only the sample shots 1, 2, 11, 14, 15, 22, 29, 34, 43 are acted; the others hold default poses until the sample is approved.
New movements: skills/friends70.js with Lab scenes f70-ring-arc-5, f70-paddle-child, f70-offer-cup.
