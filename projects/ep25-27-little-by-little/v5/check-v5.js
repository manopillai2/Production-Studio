// Version 5 measured gates (run in the preview of episode 38).
// usage: GPU=1 JS=projects/ep25-27-little-by-little/v5/check-v5.js node tools/render/with-lock.mjs -- node tools/preview/evalpreview.mjs 38 <outdir>
(() => {
  const E = window.__sceneEngine, S = E.glow; const A = S.actors; const R = {}; const r3 = (x) => Math.round(x * 1000) / 1000; const deg = (x) => (x * 180) / Math.PI;
  const lines = []; { const seen = new Set(); for (let t = 0; t < 147.6; t += 0.25) { const l = S.line(t); if (l && !seen.has(l.i)) { seen.add(l.i); lines[l.i] = l; } } }
  const W = (n, w, k = 0) => { const l = lines[n - 1]; const x = l.words.filter((q) => q.w === w)[k]; return x ? x.start : l.start; }; // 1-based lines like the story
  const Qc = A.girl.holder.quaternion.constructor; const Vc = A.girl.holder.position.constructor;
  const at = (t) => E.renderAt(t);
  const palm = (n, s) => A[n].palmOf(s);
  const normal = (n, s) => { const P = A[n]; return P.m[s].frame.n.clone().applyQuaternion(P.b[`${s}Hand`].getWorldQuaternion(new Qc())).normalize(); };
  const tip = (n, s) => { let best = null, bd = -1; const hand = A[n].b[`${s}Hand`]; hand.traverse((b) => { if (/index/i.test(b.name)) { const d = b.getWorldPosition(new Vc()).distanceTo(hand.getWorldPosition(new Vc())); if (d > bd) { bd = d; best = b; } } }); return best ? best.getWorldPosition(new Vc()) : palm(n, s); };
  const ang = (a, b) => deg(Math.acos(Math.max(-1, Math.min(1, a.dot(b)))));

  // 1 tree: leans 6 degrees at 9.8 s, upright by "straight" + 0.3 s
  { const z = (t) => { at(t); return S.room.parts.tree.rotation.z; }; const sT = W(1, 'straight'); R.tree = { lean_at_9_9_deg: r3(deg(z(9.9))), upright_at_straight_plus_0_3_deg: r3(deg(z(sT + 0.3))), straight_at: sT, pass: Math.abs(deg(z(9.9)) - 6) < 1 && Math.abs(deg(z(sT + 0.3))) < 0.3 }; }
  // 2 tiptoe on "tall": heel lift >= 3 cm
  { const tall = W(1, 'tall'); const y = (t) => { at(t); return Math.max(A.girl.b.lFoot.getWorldPosition(new Vc()).y, A.girl.b.rFoot.getWorldPosition(new Vc()).y) - Math.min(A.girl.b.lFoot.getWorldPosition(new Vc()).y, A.girl.b.rFoot.getWorldPosition(new Vc()).y); };
    let lift = 0; const base = (() => { at(tall - 1.5); return (A.girl.b.lFoot.getWorldPosition(new Vc()).y + A.girl.b.rFoot.getWorldPosition(new Vc()).y) / 2; })();
    for (let t = tall - 0.4; t < tall + 0.9; t += 0.05) { at(t); const m = Math.min(A.girl.b.lFoot.getWorldPosition(new Vc()).y, A.girl.b.rFoot.getWorldPosition(new Vc()).y); lift = Math.max(lift, m - base); } R.tiptoe = { heel_lift_cm: r3(lift * 100), pass: lift >= 0.03 }; }
  // 3 claps: palm gap and facing, per character, over every clap word of the three clap lines (7, 19, 41) and the baby's own (shot 27)
  { const times = []; for (const n of [7, 19, 41]) for (const w of ['one', 'two', 'three']) times.push(W(n, w)); const res = {};
    for (const who of ['daddy', 'mommy', 'girl', 'boy', 'baby']) { let gap = 0, face = 0; for (const t0 of (who === 'daddy' ? times.slice(0, 6) : times)) { let best = 9, bf = 0; for (let t = t0 - 0.08; t <= t0 + 0.08; t += 0.02) { at(t); const g = palm(who, 'l').distanceTo(palm(who, 'r')); if (g < best) { best = g; bf = ang(normal(who, 'l'), normal(who, 'r').negate()); } } gap = Math.max(gap, best); face = Math.max(face, bf); }
      res[who] = { worst_gap_cm: r3(gap * 100), worst_facing_deg: r3(face) }; }
    const lim = { daddy: 20, mommy: 20, girl: 25, boy: 25, baby: 25 }; R.claps = { ...res, pass: Object.keys(res).every((k) => res[k].worst_gap_cm <= 4 && res[k].worst_facing_deg <= lim[k]) };
    const bt = []; const l25 = lines[24]; for (const x of [0.15, 0.62, 1.09, 1.56]) bt.push(l25.start + x); let g2 = 0, f2 = 0; for (const t0 of bt) { let best = 9, bf = 0; for (let t = t0 - 0.1; t <= t0 + 0.1; t += 0.02) { at(t); const g = palm('baby', 'l').distanceTo(palm('baby', 'r')); if (g < best) { best = g; bf = ang(normal('baby', 'l'), normal('baby', 'r').negate()); } } g2 = Math.max(g2, best); f2 = Math.max(f2, bf); } R.claps.baby_first_clap = { worst_gap_cm: r3(g2 * 100), worst_facing_deg: r3(f2), pass: g2 <= 0.04 && f2 <= 25 }; }
  { at(W(7, 'one')); R.debug_girl_clap_normals = [normal('girl', 'l').toArray().map(r3), normal('girl', 'r').toArray().map(r3)]; }
  // 4 remote: hand-over (both palms on it) and the girl's index on the button at "on"
  { const r = S.story.remote; let handGap = 9; for (let t = r.handT - 0.2; t <= r.handT + 0.3; t += 0.02) { at(t); const rp = S.remote.position; handGap = Math.min(handGap, Math.max(palm('daddy', 'r').distanceTo(rp), palm('girl', 'r').distanceTo(rp))); }
    let ix = 9, pr = 9; for (let t = r.press - 0.15; t <= r.press + 0.1; t += 0.02) { at(t); const b = S.remote.userData.button.getWorldPosition(new Vc()); ix = Math.min(ix, tip('girl', 'l').distanceTo(b)); pr = Math.min(pr, palm('girl', 'r').distanceTo(S.remote.position)); }
    at(r.handT + 0.1); R.remote_debug = { daddy_palm_to_remote_cm: r3(palm('daddy', 'r').distanceTo(S.remote.position) * 100), girl_r_palm_cm: r3(palm('girl', 'r').distanceTo(S.remote.position) * 100), girl_l_palm_cm: r3(palm('girl', 'l').distanceTo(S.remote.position) * 100) };
    R.remote = { handover_worst_palm_cm: r3(handGap * 100), press_index_to_button_cm: r3(ix * 100), press_holding_palm_cm: r3(pr * 100), pass: handGap <= 0.015 && ix <= 0.01 }; }
  // 5 ornaments: the girl's ornaments (pinch), high and low bells
  { const res = {}; for (const o of S.ornaments) { at(o.hang - 0.05); const p = o.m.position.clone(); res[o.id] = { hang_y: r3(p.y), palm_cm: r3(palm(o.who, o.hand).distanceTo(p) * 100) }; }
    const hy = res.gold2?.hang_y, ly = res.silver2?.hang_y; R.ornaments = { ...res, high_bell_ge_1_30: hy >= 1.3, low_bell_le_0_60: ly <= 0.6 };
    const taps = {}; for (const id of ['gold1', 'silver1']) { const o = S.ornaments.find((x) => x.id === id); let worst = 0, swing = 0; const hnd = o.hand === 'r' ? 'l' : 'r'; for (const t0 of o.rings) { let best = 9; for (let t = t0 - 0.1; t <= t0 + 0.1; t += 0.02) { at(t); best = Math.min(best, tip(o.who, hnd).distanceTo(o.m.position)); } worst = Math.max(worst, best); let mx = 0; for (let t = t0; t < t0 + 0.4; t += 0.04) { at(t); mx = Math.max(mx, Math.abs(deg(o.m.rotation.z))); } swing = Math.max(swing, mx); } taps[id] = { worst_tip_cm: r3(worst * 100), swing_deg: r3(swing) }; } R.taps = taps; }
  // 6 counting bulbs: exactly 3 brighten within 0.2 s of the numbers
  { const cw = S.story.countWords; const out = []; const lv = (t) => { at(t); return S.lights.row.map((x) => (x.b.material.opacity ?? 1) * 1 + (x.b.scale.x || 0)); };
    for (const t0 of cw) { const before = lv(t0 - 0.35); const after = lv(t0 + 0.2); out.push(after.map((x, i) => r3(x - before[i]))); } R.counting = { diffs: out, note: 'per number: change of each of the 3 bulbs (0.35 s before to 0.2 s after)' }; }
  // 7 lift and star: baby's palms on the star; star on its mount; Daddy's palms on the baby
  { const m = S.story.marks; let worst = 0; for (let t = m.give + 1.6; t < m.give + 2.4; t += 0.05) { at(t); const sp = S.star.position; worst = Math.max(worst, Math.min(palm('baby', 'l').distanceTo(sp), palm('baby', 'r').distanceTo(sp))); }
    at(m.placedAt + 0.4); const fin = S.star.position.clone(); const mount = new Vc(S.story.star.at(-1).w[0], S.story.star.at(-1).w[1], S.story.star.at(-1).w[2]);
    R.star = { baby_holds_star_nearest_palm_cm: r3(worst * 100), star_vs_mount_cm: r3(fin.distanceTo(mount) * 100) }; }
  // 8 kitten out of frame 85-112; nobody stands on one spot for more than 12 s
  { const cam = E.camera; const bad = []; for (let t = 85; t < 112; t += 0.5) { at(t); const k = S.pet?.holder; if (!k || !k.visible) continue; const p = k.position.clone().project(cam); if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1) bad.push(t); } R.kitten_in_frame_85_112 = bad.length ? { count: bad.length, first: bad[0] } : 'none'; }
  { const still = {}; for (const n of ['daddy', 'mommy', 'girl', 'boy']) { let last = null, since = 0, worst = 0; for (let t = 10; t < 112; t += 0.5) { at(t); const p = A[n].holder.position.clone(); if (last && p.distanceTo(last) > 0.05) { since = t; last = p; } else if (!last) { last = p; since = t; } worst = Math.max(worst, t - since); } still[n] = r3(worst); } R.longest_on_one_spot_s = still; }
  return R;
})()
