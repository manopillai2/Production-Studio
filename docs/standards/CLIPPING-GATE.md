# Clipping and collision gate (mandatory, every film)

Added 14 December 2026 on the user's instruction (ep 57 v4 feedback, section 3): clipping and collision validation is a quality gate
before the V1 preview of every Bunny Meadow film, whatever its theme, cast, set or animation. It replaces finding clips in manual
preview reviews.

## Use

```
node tools/checks/check-clipping.mjs <ep>                 # STUDIO_URL=http://localhost:<port> to scan another server
```

- Read only. It opens the episode in headless Chrome, poses **every rendered frame (24 fps)** with the engine's own `renderAt(t)`
  through the real shot camera, and tests the meshes for interpenetration in Node workers (capped solids, triangle BVHs).
- Report: `logs/clipping/episode-<ep>/report.md` (read this), `report.json` (the gates read this), `stills/` (one verification
  still per visible fault: the full frame with a ring on the spot and a zoomed inset).
- **Faults and ranges.** A *range* is one pair (e.g. Teo's hand / Granny's head) clipping in one shot without a pause of more than
  0.5 s. A *fault* is the ranges of the same pair that follow each other within 1 s, across shot cuts too; a figure's own parts and
  its clothing count as one pair (a leg through the other leg and a boot through the other boot are one fault). The report lists
  faults first (time range, shots, worst depth and size, one still), then every range with its id. Severity, still and size come
  from the worst visible range. Nothing is dropped: every range is still listed and every visible range still fails the gate.
- Exit 0 = PASS, 1 = FAIL (findings), 3 = the film could not be scanned (the gate fails closed), 2 = usage.
- `--manifest <file>` uses another contact manifest; `--out <dir>` writes a test report somewhere else (no gate reads it);
  `--range a-b` scans part of the film for a quick look (a partial report never passes a gate); `--workers N` caps the workers;
  `--no-cache` re-tests every frame. There is no flag that skips tests.
- **Speed.** Workers: as many as fit (0.6 GB each planned, 4 GB kept free, three cores kept for the browser and the main process,
  at most 14). The film is cut into runs of 36 frames aligned to the film's frame numbers. A run whose inputs are byte-identical to a
  run of an earlier scan (same scanner version and settings, same geometry and rig, same stage state, same posed frames) is not
  re-tested: its stored result (`logs/clipping/cache/episode-<ep>/`, kept 3 days) is the result the test would give, because each
  run is judged on its own inputs only. Every frame is still posed by the engine in every scan; only the worker test of unchanged
  runs is skipped, so after a fix only the windows that changed are re-tested and the report is still complete. The report states
  how many runs were scanned and how many were unchanged (`coverage.runsScanned`, `runsReusedUnchanged`), and the time of each phase.
- `node tools/checks/check-all.mjs <ep>` runs it after the other checks.

**Enforced:** `tools/render/preview.mjs <ep>` (a delivered preview, i.e. without `--draft`) refuses unless a PASSING report exists
for the current app build, the current shots/timing (direction fingerprint), the same contact manifest (unchanged) and the same
scanner version; `tools/checks/release-gate.mjs` fails a final on the same test. Any change after the scan makes the report stale:
scan again. `--draft` previews are not gated (use them freely while fixing).

**When to run:** during construction on the scenes you are building (`--range`), on the whole film before the V1 preview, after
every animation correction (regressions), and again on the build that will be rendered. Then look at the rendered preview as well:
the scanner does not replace the final visual check.

## What counts

A finding is a part of one object inside another, deeper than the threshold, that no contact declares. Thresholds: 1.5 cm (bodies,
props, set, hand/forearm into own body, clothing layers), 2.5 cm (hand into hand or forearm), 2 cm below the floor.

| Category in the report | What is tested |
|---|---|
| Character-to-character | every body region of one figure against every region of another (both ways) |
| Character self-intersections | hands and forearms against own torso, head, legs and the other arm; head against own hands; one leg against the other |
| Hair, hats, braids, clothing and accessories | layering: a vertex that is inside another mesh of the same figure in the bind pose (body under a coat, leg under a skirt, glove in a cuff) and now sticks out through its real wall (not through an opening such as a hem or cuff); self-hits on hair/hat/clothes meshes |
| Character-to-environment | figures against every solid set piece (separate connected pieces of the set meshes, instanced dressing) and below the floor; thin set pieces (canes, posts) through bodies |
| Character-to-prop / Object handling and handover | figures against props both ways; a hand or forearm in a prop is "handling"; deeper than its declared hold is a finding |
| Prop-to-prop and prop-to-environment | props against each other and against the set |
| Animals | animals against figures, props and the set |
| Camera near plane | geometry cut by the camera's near plane, or the camera inside a solid |
| Tags | "walking, dancing, sitting and turning" (the figure was moving), "intermediate frames" (seen only in an in-between sample), "spacing and paths" (bodies, not hands, share space) |

**Visible or hidden:** each finding is checked against a depth render from the shot camera (any of its intersection points
unoccluded and inside the frame = visible). A point is unoccluded when its own pixel shows nothing nearer, or a neighbouring pixel
shows a surface at the point's depth (sub-pixel slack for the clip itself). A neighbouring pixel that only shows something farther
away, beside the edge of an occluder, does not count (before 14 Dec 2026 it did, and clips hidden behind a figure's outline were
reported visible); such findings are flagged `hiddenBehindEdge`. Hidden ones (behind something, outside the frame) are listed separately and do not fail
the gate, because the audience cannot see them; they still matter if a later camera change reveals them.

**Severity:** high = 40 px or more on a 1080-line screen, or 25 px for 0.75 s or longer, or 8 cm deep or more; medium = 15 px, or
8 px for 0.75 s or longer, or 4 cm deep; else low. **Policy change (user, 18 Dec 2026, permanent, every film): only HIGH findings fail the gate** (visible, undeclared, not waived). Medium and low visible faults are reported and accepted; fix them when cheap. A partial scan or scan error still fails. `CLIPPING_STRICT=1` restores the old rule (every visible finding fails). Implemented in `tools/checks/clipping/gate.mjs` (outside the scanner hash, so existing reports stay valid).

**Between frames (swept test):** the 30 fps final lies between the 24 fps samples. Wherever two nearby parts can close a gap by more
than 3 cm between frames (figure-figure, a figure's own parts, figure-prop, figure-solid set), in-between samples are added (up to 8
per frame) until every step is 3 cm or less. The in-between pose is the linear blend of the two posed frames (vertices and prop
matrices); for a part that turns this is off the true arc by R(1 - cos(a/2)), about 2 mm for a hand moving 8 cm per frame. Depth
changes no faster than the parts move, so any penetration deeper than threshold + 3 cm between samples is seen at a sample. The
report states the largest step it had to accept (a warning appears if a move needed more than 8 steps).

## Declaring intentional contact

Holding, hugging, sitting, leaning, joined hands, a cheek-to-cheek cuddle are allowed, but only when declared. Without a declaration
they are findings. Put one manifest in the project folder:

`projects/<episode folder>/clipping-contacts.json`
```json
{
  "episode": 57,
  "contacts": [
    { "a": "santa", "b": "set", "near": [-1.1, 0.4, 3.4], "radius": 1.0, "from": 109.0, "to": 135.0, "maxDepthCm": 4, "reason": "Santa sits on the bench: seat cushion compresses" },
    { "a": "pip", "aPart": "torso|forearm", "b": "bundleRed", "from": 60.0, "to": 86.5, "maxDepthCm": 3, "reason": "Pip hugs the red bundle to her chest" },
    { "a": "ono", "aPart": "hand", "b": "granny", "bPart": "hand", "from": 161.4, "to": 163.3, "maxDepthCm": 3, "reason": "joined hands in the dance" }
  ],
  "waivers": [
    { "finding": "s44:cc:granny~santa@116.25", "reason": "one sentence: why this one may stay", "approvedBy": "the user, 15 Dec 2026" }
  ]
}
```
- `a`/`b`: the owner names the report prints, `*`, `set`, `set:<words of the set label>`, `ground`, `camera`; several with `|`
  (`"bell1|bell2"`). Matched both ways round.
- `near` [x, y, z] + `radius` (m), optional: the contact only counts there (which set piece: a bench, a gate post). Set pieces
  carry their position in the report (`set xmas57 @(x,y,z)`).
- `aPart`/`bPart` (optional, `|` separates alternatives): words of the body region ("left hand", "head", "torso") or of the mesh name ("hair", "coat").
- `from`/`to` in song seconds (optional: the whole film). `maxDepthCm` is required: deeper is still a finding ("deeper than declared").
- `reason` is required. Declared contacts and how deep they really went are listed in every report.
- **Waivers** are the only way to accept a real finding: one entry per finding id, with a reason; the preview tool prints every
  waiver. A waiver that no longer matches a finding fails the scan (clean it up). Do not use waivers instead of fixes.
- The manifest is part of the report's fingerprint: editing it makes the report stale.

### Contacts a stage engine exports itself

The scanner reads the stage (`engine.glow`) when it can:

- `stage.play.G` grab records `{ who, side, prop, socket, a, c, r, e }` (the ep 57 contact system): the hand and forearm of `side`
  may touch `prop` from `a` to `e`, up to 3 cm deep.
- A new stage engine should give a `collision()` method (optional, opt-in, no effect on rendering):

```js
collision() {
  return {
    owners: [ { name: 'pip', kind: 'person', root: this.actors.pip.holder }, { name: 'tray', kind: 'prop', root: this.props.tray.obj },
              { name: 'clover', kind: 'animal', root: this.deer.group } ],
    contacts: [ { a: 'granny', aPart: 'hand', b: 'tray', from: 33.8, to: 42.4, maxDepthCm: 3, reason: 'carried by the handles' } ],
  };
}
```

Without the hook the scanner finds owners by the usual stage fields (`actors`, `pets`, `animals`, `beasts`, `deer`, `props`), the
per-shot actors of the standard engine, and finally any unclaimed skinned model (named after its top node). Everything else is set.
Moving set pieces are followed frame by frame. If no figure can be identified, the scan fails closed and says so.

## Authoring guidance (during scene construction, not after the preview)

- Run `--range` on each scene while you build it; fix at the cause (paths, spacing, hold sockets, poses), never by moving the camera
  to hide a clip and never with timestamp patches.
- Spacing: plan paths with each figure's real width (coats, hats, buns, bellies) plus a margin of at least 5 cm; check the closest
  approach when two figures pass, turn or lean towards each other (heads tilt into neighbours: hats and buns stick out).
- Holds and handovers: the object is the master (sockets on the object, hands solved to them); declare each hold window; for a
  handover both hands must meet at sockets on opposite sides, never at the same point.
- Hugs, sitting, joined hands, leaning on tables: declare them with an honest `maxDepthCm`; if the depth needed is above 3-4 cm the
  pose is wrong, not the threshold.
- Dance and fast moves: hand-to-head and arm-swing poses must clear the head and the neighbours at every frame; the in-between samples
  will find a swing that passes through someone.
- Props resting on props or furniture: rest on the surface (contact, not inside). Trays, dough, cookies, bags: measure the top surface.
- Set dressing near paths (canes, hedges, posts, gates, tree branches): keep it out of every walking corridor, including animals'.
- Seated figures: the seat surface under the thighs, not the hips inside the seat.

## Known blind spots (honest)

- **Morph targets are not applied** (face shapes, mouths, blinks): a finger in a cheek is measured against the neutral face.
- **Thin penetrations can be missed:** the test is "a sample point of A inside the solid of B". Bodies use every vertex (0.6 cm
  voxels) plus triangle samples every 1.2 cm, props and set 1.5 cm. Two thin sheets crossing without a sample inside each other are
  not found.
- **Open meshes are closed by caps** (fans over each hole) so they have an inside; near openings this can overstate depth, and a
  badly open mesh can give odd insides. Flat sheets (cloth planes, leaves) are not solids; they are only tested as sources.
- **Rigs:** body regions come from bone names (Mixamo/Blender/Meshy style). An unusual rig can put vertices in the wrong region:
  self-tests then become too strict or too lax. Neighbouring joints (shoulder, hip, knee, ankle, neck, wrist) are never tested,
  so a shoulder that collapses into the chest is not found.
- **Clothing layers** are judged from the bind pose: a layer that is already wrong in the bind pose is not found by the layering
  test (glasses wider than the head, a hat inside the hair in the model itself).
- **Visibility** uses a 480x270 depth render of up to 7 frames per finding (deepest first; more only while it is still hidden): a clip of one or two pixels can be judged wrongly either way; the still decides.
  Off-screen figures are not scanned in that frame.
- **Dissolves:** only the incoming shot is scanned during the dissolve.
- Particles, sprites, lines, see-through glows and light pools are not solid; instanced effect meshes that move (snow puffs) are not
  tested (named in the report).
- Prop-to-prop pairs, floor contact, the camera near plane and the clothing-layer test get no in-between samples (24 fps only).
- Perspective overlap (one figure in front of another) is correctly NOT a finding; if a review sees "overlap" that is only depth
  order, it is a framing/staging matter, not clipping.

## Checker corrections (14 December 2026, second pass)

- **BVH node array too small (geom.mjs).** It was sized for balanced leaves; uneven splits overflowed it, and typed arrays drop
  writes past their end, so whole subtrees were silently lost: `inside` and `closest` skipped triangles (198 of 200 random test trees
  overflowed; 5 of 4000 nearest-point queries were wrong). Depths and inside/outside could be wrong both ways. Fixed (2n nodes).
- **Depth in non-uniformly scaled pieces.** Depth in a rigid piece was measured in its own space times the mean scale. For a squashed
  piece (the 181 stepping stones of ep 57 are spheres scaled flat, 7 cm tall) that overstated the depth (a foot "6 cm" into a stone
  that is 3.5 cm half-height). Depth is now measured in world space whenever the scale is not uniform.
- **Labels.** The two sides of a symmetric pair (figure/figure, prop/prop) could come from different hits ("Pip's left forearm" when
  it was Teo's); the label and the listed mesh are now both those of the deepest hit, and part lists name the owner.
- **Results depended on scheduling.** The clothing-layer guard and the list of moving effect meshes depended on what a worker had
  done before; each run of frames is now judged on its own inputs (needed for the cache, and the same scan now gives the same report).
- **Visibility beside an occluder's edge** (above).
- Thresholds, contacts and allowances are unchanged.

Runtime, ep 57 full film on the 5197 work-in-progress build (14 Dec 2026): before 1087 s (2 workers, memory-capped). After: 455 s
with 6 workers and no cache (worker CPU per frame -35 %, same results on identical input apart from the corrections above); 227 s
for the next scan after the fixers changed 41 of the 124 runs (83 reused). Visibility (about 1330 depth renders, 75-130 s) is now
the longest phase. Recall against the v3 ground truth was not re-measured: no server serves the v3 build.

## Validation (episode 57, v3 build, 14 December 2026)

See `projects/ep57-we-wish-you-a-merry-christmas/v3/clipping-review/gate-validation/`.

Status: only partly validated. The full-film scan was stopped twice because the PC ran out of memory and the test servers were shut down.
- Verified on 42-50 s: skinning matches the engine to 0.02 mm. 192 frames plus about 55,600 in-between part-pair steps, largest step 3.0 cm, 70 s. Of the known items in that window, A2 and A5 (heads merged) are caught; A1 (Ama's head into Teo's face) and X3/A13 (tray into the dough) are not yet.
- Not yet measured: recall over all 55 items, the false-positive rate after the manifest, and the full-film runtime. To measure them, run the scan with `--manifest .../gate-validation/clipping-contacts.v3.json --out <folder>` on the v3 server, then `node .../gate-validation/recall.mjs <folder>/report.json`.
