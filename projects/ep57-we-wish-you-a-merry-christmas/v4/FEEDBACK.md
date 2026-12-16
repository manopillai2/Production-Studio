# Ep 57: user feedback on preview v3 (14 Dec 2026), verbatim

Please proceed with fixing all 43 clipping issues you independently identified, along with the following additional findings from the independent review.
1. Additional clipping findings

* 0:14–0:15.5: Ama's face and hair intersecting Teo's head.
* 0:34–0:35.5: Granny's torso potentially penetrating the baking table.
* 0:43–0:53: Blue cookie tray potentially intersecting the flattened dough underneath.
* 0:51.5–0:52.5: Ama's fingers potentially penetrating her own cheek.
* 1:25.5–1:26.5: Mr Ono's hands, Pip's hands and the cookie gift intersecting during the handover.
* 1:42.5–1:43: Pip's hand potentially penetrating Teo's hair.
* 2:08–2:08.5: Teo's hat and Pip's face intersecting while exchanging positions.
* 2:17.5–2:18: Biscuit potentially intersecting Teo's lower legs.

Also extend your existing clipping inspection to cover the dance sequences at 2:23–2:25, 2:35–2:39 and 3:00–3:01. Verify reindeer clearance against the Christmas tree throughout all applicable shots.
Validate these additional findings against the actual 3D geometry to distinguish genuine clipping from normal camera-perspective overlap. Also address the camera framing and character visibility issues you identified.
2. Permanent learnings — Clipping and Collision Findings
I don't want these corrections to be limited to this particular video. Please consolidate your 43 findings and the additional findings above, identify their root causes, and document them under a dedicated section called "Clipping and Collision Findings — Permanent Learnings" in our central production knowledge base.
The following categories must be covered:

* Character-to-character intersections.
* Character self-intersections.
* Hair, hats, braids, clothing and accessory intersections.
* Character-to-environment intersections.
* Character-to-prop intersections.
* Prop-to-prop and prop-to-environment intersections.
* Animal-to-character and animal-to-environment intersections.
* Object handling, gripping and handover intersections.
* Walking, dancing, sitting and turning animation collisions.
* Collisions occurring during intermediate animation frames.
* Incorrect character spacing and movement paths.

For each category, document the observed issue, root cause, corrective action, preventive mechanism and validation method.
3. Mandatory clipping validation for all future videos
Going forward, clipping and collision validation must become a mandatory quality gate before generating the V1 preview of every Bunny Meadow video, regardless of its theme, characters, environment or animation complexity.

* Perform collision validation during scene construction and animation.
* Inspect complete animation trajectories, not just keyframes or selected screenshots.
* Where technically feasible, implement automated mesh-intersection and collision detection across all frames.
* Distinguish intentional physical contact from unintended mesh penetration.
* Automatically flag potential clipping issues with timestamps, shot numbers, affected objects and severity.
* Correct all confirmed unintended clipping before generating the V1 preview.
* Perform another visual validation on the rendered preview.
* Repeat collision validation after any subsequent animation corrections to prevent regression.
* Do not consider a video ready for final rendering while confirmed clipping issues remain unresolved.

The objective is to prevent these issues from reaching V1 itself, rather than repeatedly discovering and correcting them during manual preview reviews.
4. Current video correction requirements

* Fix all your original findings and all confirmed additional findings.
* Independently investigate whether any other clipping issues remain throughout the entire video.
* Correct the underlying causes rather than applying timestamp-specific workarounds.
* Do not change camera angles simply to hide clipping.
* Do not introduce unnatural movements, floating objects, sudden transitions or character position jumps while resolving collisions.
* Preserve existing character designs, scenery, music, lyrics and visual quality.

After completing the corrections, provide:

1. A consolidated clipping findings and resolution report.
2. Confirmation that the permanent learnings and production workflow have been updated.
3. Details of any automated clipping validation mechanisms implemented.
4. Any remaining issues or technical limitations.

Generate only the next low-resolution preview (V4) for my review. Do not initiate the final 4K rendering until I explicitly approve it.
These learnings must apply globally to all future projects, not just the current video. Clipping prevention and validation should become a standard part of our animation engine and production pipeline, rather than a manual post-production correction activity.

## Waiver for preview 4 only (user, 14 Dec 2026, about 17:20)
Asked: accept the remaining clipping faults for preview 4 of episode 57 only and send it with each one listed. Answer (verbatim): "Send preview 4 anyway". Not valid for 4K or any later version.
