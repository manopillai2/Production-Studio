# Twelve Days cast (ep 51): learnings

Measured on the CAST module (`client/src/engine/TwelveCast*.js`), 30 Hz probes over the whole film.

1. **Polyline corners need heading smoothing.**
   - Measured: a walk path with a vertex made the body yaw jump 0.76 rad in one frame (Poppy 51.8 s, 1301 deg/s).
   - Rule: take the heading from the path +-0.45 m around the point, not from the current segment. Make the next stay's first yaw key equal the walk's end yaw, and blend yaw over at least 1.5*|delta|/1.7 s.

2. **`rideAt` heading is a polyline with steps.**
   - Measured: heading jumped 0.78 rad at 296.25 s, throwing the whole sled and riders sideways.
   - Rule: follow a causal smoothed copy (7 samples over the previous 0.7 s, so it equals the start exactly at the push-off) and take the heading from its own travel direction, blended to the segment heading at low speed.

3. **Gaze must be blended in angle space with long fades.**
   - Measured: blending the target point or fading in 0.7-0.9 s gave head turns of 190-1700 deg/s. A "head returns forward while the body turns" factor built from a max over a window jumped as spikes entered it.
   - Rule: blend relative yaw and pitch angles (not target points). Soft-saturate the relative yaw at about 0.9 rad (tanh). Use fades of at least 1.5 s. Derive the turn-calm factor from a wide triangular average of |yaw rate| (+-1.6 s), never a max. Result: head peaks about 138 deg/s, body at most 100 deg/s.

4. **World sign y is not `groundY(sign)` in the data.**
   - Measured: `SIGNS[i].p[1]` differs from `groundY` by up to 0.35 m on slopes (days 6-8). Button targets set from `p[1]` were 0.35 m low and hands came up short.
   - Rule: aim at `groundY(x,z) + 0.62` and stand 0.235 m from the post with a forward lean of about 1.25 rad of torso pitch for a 0.96 m child (reach is only about 0.30 m).

5. **Boarding is a hip path, not a mode switch.**
   - Measured: switching from a walk beside the sled to a seated mode teleported the hip 0.62 m and the yaw 90 degrees in one frame (5 m/s speed spike).
   - Rule: animate step-over explicitly. Foot arcs onto the deck (0.2 m lift, one foot at a time), hip v -0.62 to -0.34 to -0.10 to 0, yaw turned over 1.6 s, then the hip lowers with feet planted and capped by the leg-reach fit. Seat feet straddle the rider in front (v +-0.2), and the skirt radius must stay inside the sled half width (0.275 m) plus 3 cm.
