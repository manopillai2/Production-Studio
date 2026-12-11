// Episode 51 v2 VILLAGE: the snowman kids and the snowman, the four pavement walkers (W1 pram, W2 old man + dachshund, W3 tree kids, W4 shopper), the two drivers, the two robins and the bakery cat.
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { Trace, walkAt, gaitFeet, gaitBody, freeHands, faceFn, posFn, autoFace, mixH, blinkAt, idleLook, lifeClock, lifeScale, bw, stillFeet, lerpAng, wrapPi, clamp, smooth, lerp, frac, PI, TAU, sin, cos, abs, hypot, atan2, min, max, hash, groundY, V3 } from './TwelveVillage2Kit.js';
import { makeVillager } from './TwelveVillage2People.js';
import * as PR from './TwelveVillage2Props.js';
import { BUS_LOCAL, CAR_LOCAL, busToWorld } from './TwelveVillage2Vehicles.js';
import { rodMesh, setRod, shade } from './TwelveVillage2Kit.js';

const sm = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.4) => sm(a, a + e, t) * (1 - sm(b - e, b, t));
const hand = (l, y, f) => ({ l, y, f });
const PZ = 22.7;
function commit(A, t, st, o) { const P = A.person; const feet = o.feet || stillFeet(P.P, P.H, st.x, st.z, st.yaw, P.feet); const lk = o.look || st.look || { hYaw: 0, hPitch: 0, gx: 0, gy: 0 }; P.pose({ x: st.x, z: st.z, yaw: st.yaw, feet, hands: o.hands, lean: o.lean, hipDy: (st.hipDy || 0) + (o.hipDy || 0), tPitch: o.tPitch, tYaw: o.tYaw, pYaw: o.pYaw, hYaw: o.hYaw ?? lk.hYaw, hPitch: o.hPitch ?? lk.hPitch, gx: lk.gx, gy: lk.gy, smile: o.smile ?? 0.6, open: o.open || 0, blink: blinkAt(t, A.id), pole: o.pole, palm: o.palm, legPole: o.legPole, y: o.y }); }
/** a walker along waypoints W (rows [t,x,z]): returns {w, yaw, info, feet, hands, gb} */
const STAIR = (z) => (z < 20.3 ? 0.48 : z < 20.62 ? 0.32 : z < 20.9 ? 0.16 : 0); // bus lay-by door steps: 0.32 (z 20.47) and 0.16 (z 20.77), floor 0.48
function walker(A, t, tr, face, o = {}) { const P = A.person.P, H = A.person.H; const w = walkAt(tr, t); const yaw = face ? lerpAng(face(t), w.h, w.wk) : w.h; const feet = A.person.feet; const info = gaitFeet(H, P.hx, tr, w.s, w.wk, { x: w.x, z: w.z, yaw }, feet, o.stepK || 1); const gb = gaitBody(H, w.s, w.wk, (o.stepK || 1) * 0.27 * H); let y; if (o.stairs && w.x > 7.5 && w.x < 8.9 && w.z < 20.95) { for (const f of feet) f.y += STAIR(f.z); y = Math.min(STAIR(feet[0].z), STAIR(feet[1].z)) * 0.5 + 0.5 * Math.max(STAIR(feet[0].z), STAIR(feet[1].z)); } return { w, yaw, info, feet, gb, y }; }
const colors = { snow: '#fbfdff' };

// ================================================================================== THE SNOWMAN + KIDS
const BASE = [-2.8, 18.9], BR = 0.45, MR = 0.33, HR = 0.24, BY = BR, MY = 2 * BR + MR - 0.06, HY = 2 * BR + 2 * MR + HR - 0.12;
const ROLL_PATH = D.SNOW_BALL_PATH;
const MID_PATH = D.makePath([[-4.4, 18.4], [-4.2, 19.3], [-3.0, 19.7], [-1.7, 19.5]], 2);
const KID_G = [-3.3, 19.8], KID_B = [-2.3, 19.8]; // working spots south of the snowman, facing north
export function makeSnow(ctx) {
  const S = { id: 'snowman' }; const gp = makeVillager('girl', 'Snow girl'), bp = makeVillager('boy', 'Snow boy'); const G = { id: 'girl', name: 'Snow girl', person: gp }, B = { id: 'boy', name: 'Snow boy', person: bp };
  const base = PR.makeBall(), mid = PR.makeBall(), head = PR.makeBall(); ctx.group.add(base, mid, head); const det = PR.snowmanDetails(); head.add(det.head); const carrot = det.carrot, hat = det.hat, scarf = det.scarf, arms = det.arms, buttons = det.buttons; ctx.group.add(carrot, hat, scarf, arms, buttons); const stick = PR.stick(); ctx.group.add(stick); const ladder = PR.ladder(); ctx.group.add(ladder);
  det.head.scale.setScalar(1 / HR); head.userData.ball.visible = true; // details live in the head's local frame (unit ball scaled by HR): scale compensates below
  const rollQ = new THREE.Quaternion(), qa = new THREE.Quaternion(), ax = new THREE.Vector3();
  const spin = (obj, dist, r, dirX, dirZ) => { ax.set(dirZ, 0, -dirX).normalize(); qa.setFromAxisAngle(ax, dist / r); obj.quaternion.copy(qa); };
  const ballAt = (t) => { // pure functions of t
    const rr = lerp(0.15, BR, smooth(ramp2(t, 2, 54))); const u = D.trap(t, 2, 54, 6) * ROLL_PATH.total; const q = ROLL_PATH.at(u);
    const bpos = t < 54 ? [q.x, rr, q.z] : [BASE[0], BR, BASE[1]]; const baseS = { p: bpos, r: t < 54 ? rr : BR, dist: u, dir: [q.tx, q.tz] };
    const k = smooth(ramp2(t, 62.4, 80)); const mr = lerp(0.12, MR, k); const mu = D.trap(t, 62.4, 80, 4) * MID_PATH.total; const mq = MID_PATH.at(mu); let mp = [mq.x, mr, mq.z]; const lk = smooth(ramp2(t, 86, 95));
    if (t >= 80) { const e = MID_PATH.at(MID_PATH.total); const hi = 1.35; const a = lk; const ph = a < 0.5 ? 0 : 1; const up = smooth(clamp(a * 2)), over = smooth(clamp(a * 2 - 0.7)); const fy = lerp(MR, hi, up); mp = [lerp(e.x, BASE[0], over), a < 0.5 ? fy : lerp(hi, MY, smooth(clamp(a * 2 - 1))), lerp(e.z, BASE[1], over)]; if (a >= 1) mp = [BASE[0], MY, BASE[1]]; }
    const midS = { p: mp, r: mr, dist: mu, dir: [mq.tx, mq.tz], lifted: lk };
    const hl = smooth(ramp2(t, 100, 108)); const headP = [lerp(-3.85, BASE[0], hl), hl < 0.5 ? lerp(HR, 1.55, hl * 2) : lerp(1.55, HY, (hl - 0.5) * 2), lerp(19.4, BASE[1], hl)];
    return { base: baseS, mid: midS, head: { p: headP, r: HR, vis: t >= 98, on: hl } };
  };
  const ramp2 = (t, a, b) => clamp((t - a) / (b - a));
  S.state = ballAt;
  const kidTrace = (spots) => new Trace(posFn(spots), 0, 320);
  const mkPath = (who) => { const roll = (t) => { const k = ROLL_PATH; const u = D.trap(t, 2, 54, 6) * k.total; const q = k.at(u); const back = 0.55 + lerp(0.15, BR, smooth(ramp2(t, 2, 54))); const side = who === 'girl' ? 0.28 : -0.28; return [q.x - q.tx * back + (-q.tz) * side, q.z - q.tz * back + q.tx * side]; };
    const midp = (t) => { const k = MID_PATH; const u = D.trap(t, 62.4, 80, 4) * k.total; const q = k.at(u); const back = 0.55 + MR; const side = who === 'girl' ? 0.28 : -0.28; return [q.x - q.tx * back + (-q.tz) * side, q.z - q.tz * back + q.tx * side]; };
    const spot = who === 'girl' ? KID_G : KID_B; const play = who === 'girl' ? [-3.8, 19.0] : [-2.3, 19.2]; const sit = who === 'girl' ? [-3.45, 20.2] : [-2.15, 20.2];
    return (t) => { if (t < 54.4) return roll(t); if (t < 62.4) { const a = roll(54.4), b = midp(62.4); const k = smooth((t - 54.4) / 8.0); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } if (t < 80.5) return midp(t); if (t < 84) { const a = midp(80.5), k = smooth((t - 80.5) / 3.5); return [lerp(a[0], spot[0], k), lerp(a[1], spot[1], k)]; } if (t < 148) return spot; if (t < 152) { const k = smooth((t - 148) / 4); return [lerp(spot[0], play[0], k), lerp(spot[1], play[1], k)]; } if (t < 208) return play; if (t < 213) { const k = smooth((t - 208) / 5); return [lerp(play[0], sit[0], k), lerp(play[1], sit[1], k)]; } if (t < 287) return sit; const k = smooth((t - 287) / 4); return [lerp(sit[0], spot[0], k), lerp(sit[1], spot[1], k)]; }; };
  const gPos = mkPath('girl'), bPos = mkPath('boy'); const gTr = new Trace((t) => gPos(t), 0, 320), bTr = new Trace((t) => bPos(t), 0, 320);
  const upd = (K, who, t, tr, sideSign) => {
    const A = K, P = A.person.P, H = A.person.H; const lf = lifeScale(t), tau = lifeClock(t); const wr = walker(A, t, tr, null, { stepK: 0.9 }); const w = wr.w; const bs = ballAt(t); const o = { hands: [null, null], feet: wr.feet, hipDy: wr.gb.hipDy, pYaw: wr.gb.pYaw, tYaw: wr.gb.tYaw };
    let yaw = w.h; const sp = (who === 'girl' ? KID_G : KID_B); const idle = w.wk < 0.2; let x = w.x, z = w.z; const look = idleLook(tau, who, 0.8 * lf);
    const handsOn = (c, r, lift = 0.0) => { // both hands on a ball c (x,y,z) radius r from the side facing the kid
      const dx = c[0] - x, dz = c[2] - z; const d = hypot(dx, dz) || 1; const ux = dx / d, uz = dz / d; const px = -uz, pz = ux; const hy = c[1] - r * 0.1; const hl = [c[0] - ux * r * 0.92 + px * r * 0.6 * (who === 'girl' ? 1 : 1), hy, c[2] - uz * r * 0.92 + pz * r * 0.6]; const hr = [c[0] - ux * r * 0.92 - px * r * 0.6, hy, c[2] - uz * r * 0.92 - pz * r * 0.6]; return [{ w: hl }, { w: hr }]; };
    if (t < 54.4) { // pushing the base ball: face the ball, hands on its back-side
      yaw = atan2(bs.base.p[0] - x, bs.base.p[2] - z); const hh = handsOn(bs.base.p, bs.base.r); o.hands = hh; o.tPitch = 0.28; o.hipDy = (o.hipDy || 0) - 0.02 * H; }
    else if (t < 62.4) { yaw = lerpAng(atan2(bs.base.p[0] - x, bs.base.p[2] - z), atan2(bs.mid.p[0] - x, bs.mid.p[2] - z), sm(54.4, 62.4, t)); }
    else if (t < 80.5) { yaw = atan2(bs.mid.p[0] - x, bs.mid.p[2] - z); o.hands = handsOn(bs.mid.p, bs.mid.r); o.tPitch = 0.3; }
    else if (t < 96) { yaw = atan2(BASE[0] - x, BASE[1] - z); const lift = bs.mid.lifted; if (t >= 85.5 && t < 95.5) { o.hands = handsOn(bs.mid.p, bs.mid.r); o.tPitch = lerp(0.3, -0.15, smooth(ramp2(t, 86, 92))); } else o.hands = [hand(0.12, 0.7, 0.2), hand(-0.12, 0.7, 0.2)]; }
    else if (t < 120.8) { yaw = atan2(BASE[0] - x, BASE[1] - z); const hl = smooth(ramp2(t, 100, 108)); if (who === 'boy' && t >= 98 && t < 110) { o.hands = handsOn(bs.head.p, HR); o.tPitch = -0.1; } else if (who === 'girl' && t >= 98 && t < 110) { o.hands = handsOn(bs.head.p, HR); o.tPitch = -0.05; } else o.hands = [hand(0.12, 0.7, 0.2), hand(-0.12, 0.7, 0.2)]; if (t > 110.5 && t < 113.5 && who === 'girl') o.hands[1] = mixH(hand(-0.12, 0.7, 0.2), hand(-0.08, P.shY + 0.1, 0.34), pulse(t, 111, 113.5, 0.5)); }
    else if (t < 148) { yaw = atan2(BASE[0] - x, BASE[1] - z); const hatK = who === 'boy' ? pulse(t, 124.0, 127.5, 0.6) : 0, scK = who === 'girl' ? pulse(t, 131.5, 135.5, 0.6) : 0; o.hands = [hand(0.12, 0.7, 0.2), hand(-0.12, 0.7, 0.2)]; if (hatK > 0.01) { o.hands[0] = mixH(o.hands[0], hand(0.06, P.shY + 0.12 * P.AL, 0.32), hatK); o.hands[1] = mixH(o.hands[1], hand(-0.06, P.shY + 0.12 * P.AL, 0.32), hatK); o.hPitch = 0.4 * hatK; } if (scK > 0.01) { o.hands[0] = mixH(o.hands[0], hand(0.1, P.shY - 0.05 * P.AL, 0.34), scK); o.hands[1] = mixH(o.hands[1], hand(-0.1, P.shY - 0.05 * P.AL, 0.34), scK); } if (t > 140 && t < 146 && who === 'girl') { const wv = pulse(t, 140.5, 145, 0.5); o.hands[1] = mixH(o.hands[1], hand(-(P.sx + 0.18 * P.AL + 0.1 * P.AL * sin(t * TAU * 1.6)), P.shY + 0.5 * P.AL, 0.2), wv); } }
    else if (t < 208) { // fetch with Biscuit: the boy throws the stick (toss every 14 s), the girl cheers; yaw to the lane
      const c = (t - 150) % 14; const ty = atan2(-5.8 - x, 19.8 - z); yaw = lerpAng(yaw, ty, sm(150, 152, t) * 0.7); if (who === 'boy') { const k = pulse(c, 0.5, 2.4, 0.4); const wind = sm(0.8, 1.3, c) * (1 - sm(1.3, 1.9, c)); o.hands = [hand(0.1, 0.7, 0.2), mixH(hand(-0.12, 0.7, 0.2), hand(-0.1, P.shY + 0.55 * P.AL * (1 - sm(1.3, 1.7, c) * 0.9), 0.1 + 0.3 * sm(1.3, 1.7, c)), k)]; } else { o.hands = [hand(0.12, 0.7, 0.2), hand(-0.12, 0.7, 0.2)]; const ch = pulse((t - 150) % 14, 2.0, 5.0, 0.5); o.hands[0] = mixH(o.hands[0], hand(0.3, P.shY + 0.5 * P.AL + 0.1 * sin(t * TAU * 1.4) * P.AL, 0.15), ch); } }
    else if (t < 287) { yaw = atan2(BASE[0] - x, BASE[1] - z) + (who === 'girl' ? 0.3 : -0.3); o.hands = [hand(0.12, 0.45, 0.2), hand(-0.12, 0.45, 0.2)]; const sitK = sm(210, 213, t) * (1 - sm(284, 287, t)); o.hipDy = (o.hipDy || 0) - 0.32 * H * sitK; o.tPitch = 0.1 * sitK; }
    else { yaw = atan2(0 - x, 70 - z) * 0 + PI * 0.9 * (who === 'girl' ? 1 : -1) * 0 + atan2(0 - x, -40 - z) * 0; const wv = pulse(t, 290, 304, 0.8); o.hands = [hand(0.12, 0.7, 0.2), hand(-0.12, 0.7, 0.2)]; if (who === 'girl') o.hands[1] = mixH(o.hands[1], hand(-(P.sx + 0.2 * P.AL + 0.1 * P.AL * sin(t * TAU * 1.6)), P.shY + 0.5 * P.AL, 0.2), wv); else o.hands[0] = mixH(o.hands[0], hand(P.sx + 0.2 * P.AL + 0.1 * P.AL * sin(t * TAU * 1.5 + 1), P.shY + 0.5 * P.AL, 0.2), wv); }
    if (w.wk > 0.3 && t >= 54.4 && !o.hands[0]) o.hands = [freeHands(P, H, wr.info, w.wk, 1), freeHands(P, H, wr.info, w.wk, -1)];
    o.look = look; commit(A, t, { x, z, yaw, hipDy: 0 }, o); A.vis = true;
  };
  S.G = G; S.B = B; S.stick = stick; S.stickHeld = false; G.upd = (t) => upd(G, 'girl', t, gTr, 1); B.upd = (t) => upd(B, 'boy', t, bTr, -1);
  S.upd = (t) => {
    const bs = ballAt(t); const place = (g, st, r, color) => { g.position.set(st.p[0], st.p[1], st.p[2]); g.scale.setScalar(r); };
    place(base, bs.base, bs.base.r); place(mid, bs.mid, bs.mid.r); place(head, bs.head, HR); head.visible = bs.head.vis; mid.visible = t >= 61.5; spin(base.userData.ball, bs.base.dist, bs.base.r, bs.base.dir[0], bs.base.dir[1]); spin(mid.userData.ball, bs.mid.dist, bs.mid.r, bs.mid.dir[0], bs.mid.dir[1]);
    const fin = bs.head.on >= 1; det.head.visible = fin; // the face details belong to the finished head only
    // carrot (113), hat (126), scarf (134), buttons + arms (142): each is carried to the snowman, then fixed on it
    const ht = [BASE[0], HY, BASE[1]]; const yawHead = PI; // the face looks south (toward the lane / cameras)
    carrot.visible = t >= 112.0; { const k = sm(112.0, 113.4, t); const hp = [ht[0], ht[1] - 0.02, ht[2] + HR * 0.95]; carrot.position.set(lerp(KID_G[0], hp[0], k), lerp(1.0, hp[1], k), lerp(KID_G[1] - 0.4, hp[2], k)); carrot.rotation.set(0, 0, 0); }
    hat.visible = t >= 125.0; { const k = sm(125.0, 126.6, t); hat.position.set(lerp(KID_B[0], ht[0], k), lerp(1.2, ht[1] + HR * 0.85, k), lerp(KID_B[1] - 0.4, ht[2], k)); }
    scarf.visible = t >= 132.5; { const k = sm(132.5, 134.2, t); scarf.position.set(lerp(KID_G[0], ht[0], k), lerp(1.1, ht[1] - HR * 0.95, k), lerp(KID_G[1] - 0.4, ht[2], k)); }
    buttons.visible = t >= 138.0; buttons.position.set(BASE[0], MY + 0.0, BASE[1] + MR * 0.0); buttons.scale.setScalar(MR / 0.3 * 0.95); arms.visible = t >= 139.0; arms.position.set(BASE[0], MY + 0.08, BASE[1]); arms.scale.setScalar(MR / 0.3); buttons.visible = false;
    // the stick: held by the boy and thrown (14 s cycle) toward Biscuit; shown only 150-208
    stick.visible = t >= 150 && t < 208; S.stickHeld = false; if (stick.visible) { const c = (t - 150) % 14; S.stickHeld = c < 1.6; const hh = B.person.hands[1]; if (c < 1.6) { stick.position.set(hh.x, hh.y, hh.z); stick.rotation.set(0, B.person.p.yaw + PI / 2, 0); } else if (c < 2.6) { const u = (c - 1.6) / 1.0; stick.position.set(lerp(hh.x, -5.6, u), hh.y - 0.0 + 0.8 * sin(PI * u) - 0.9 * u, lerp(hh.z, 19.9, u)); stick.rotation.z = u * 12; if (u > 0.95) stick.position.y = 0.03; } else { stick.position.set(-5.6, 0.03, 19.9); stick.rotation.set(0, 0.5, 0); } }
    ladder.visible = t >= 96.5 && t < 112; ladder.position.set(-3.55, 0, 19.6); ladder.rotation.set(0, 0.4, 0);
  };
  S.vis = true; return S;
}

// ================================================================================== W1 MUM + PRAM
export function makeMum(ctx) {
  const A = { id: 'mum', name: 'W1 mum with the pram', person: makeVillager('mum', 'W1 mum') }; const P = A.person.P, H = A.person.H; const W = D.PEDS.W1.W; const tr = new Trace(posFn(W), W[0][0], W[W.length - 1][0]); const pram = PR.pram(), baby = PR.baby(); ctx.group.add(pram, baby); A.pram = pram;
  const face = autoFace(W, PI, [[225.0, PI - 0.0], [226.8, -PI / 2 + 0.0]]);
  A.upd = (t) => {
    const vis = t >= W[0][0] && t <= W[W.length - 1][0] + 0.001; A.person.setVisible(vis); pram.visible = baby.visible = vis; A.vis = vis; if (!vis) return; const lf = lifeScale(t), tau = lifeClock(t);
    const wr = walker(A, t, tr, null, { stepK: 0.95 }); const w = wr.w; const stopped = w.wk < 0.2; // stopped 222-227 at the bakery window: looks in, turns the pram
    const bakeryLook = pulse(t, 222.3, 226.7, 0.8); let yaw = wr.yaw; if (stopped && t > 221 && t < 228) yaw = lerpAng(yaw, 0, 0.0);
    const fx = sin(yaw), fz = cos(yaw); // pram 0.62 ahead of her chest, handle at her hands
    const px = w.x + fx * 0.55, pz = w.z + fz * 0.55; const prYaw = yaw; pram.position.set(px, groundY(px, pz), pz); pram.rotation.set(0, prYaw, 0); const rock = stopped ? 0.015 * sin(tau * 1.7) : 0; pram.rotation.z = rock; pram.userData.wheels.forEach((wh) => { wh.rotation.x = w.s / 0.12; });
    const hb = [px - fx * 0.34 + cos(yaw) * 0.0, 0.72, pz - fz * 0.34]; baby.position.set(px + fx * 0.1, 0.52, pz + fz * 0.1); baby.rotation.set(0.1, prYaw, 0);
    const o = { hands: [{ w: [hb[0] + cos(yaw) * 0.14, 0.72, hb[2] - sin(yaw) * 0.14] }, { w: [hb[0] - cos(yaw) * 0.14, 0.72, hb[2] + sin(yaw) * 0.14] }], feet: wr.feet, hipDy: wr.gb.hipDy, pYaw: wr.gb.pYaw, tYaw: wr.gb.tYaw, tPitch: 0.12, look: idleLook(tau, 'mum', 0.6 * lf), hYaw: -0.7 * bakeryLook * 0 + 0.0 }; // arms forward on the handle
    if (bakeryLook > 0.01) o.hPitch = 0.05; commit(A, t, { x: w.x, z: w.z, yaw, hipDy: 0 }, o);
  };
  return A;
}

// ================================================================================== W2 OLD MAN + DACHSHUND (lead with a sag)
export function makeOldMan(ctx) {
  const A = { id: 'oldman', name: 'W2 old man', person: makeVillager('oldman', 'W2 old man') }; const P = A.person.P, H = A.person.H; const W = [[21.9, 8.2, 19.95], [23.2, 8.2, 20.47], [24.0, 8.2, 20.77], [25.4, 7.7, 20.75], ...D.PEDS.W2.W.slice(1)]; const tr = new Trace(posFn(W), W[0][0], W[W.length - 1][0]); const dog = new PR.Dachshund(); ctx.group.add(dog.g); const lead = rodMesh('#e24b57', 0.006); const lead2 = rodMesh('#e24b57', 0.006); ctx.group.add(lead, lead2); const segs = []; for (let i = 0; i < 6; i++) { const m = rodMesh('#e24b57', 0.005); ctx.group.add(m); segs.push(m); }
  A.dog = dog; const face = autoFace(W, PI);
  const LEAD = 1.0, DIST = 0.78; // the dog walks 0.78 m ahead on the path; the lead (1.0 m) sags
  A.upd = (t) => {
    const vis = t >= W[0][0] && t <= W[W.length - 1][0] + 0.001; A.person.setVisible(vis); dog.g.visible = vis; lead.visible = lead2.visible = false; segs.forEach((m) => { m.visible = vis; }); A.vis = vis; if (!vis) return; const lf = lifeScale(t), tau = lifeClock(t);
    const wr = walker(A, t, tr, null, { stepK: 0.85, stairs: true }); const w = wr.w; const yaw = wr.yaw; dog.g.visible = vis && w.z > 20.6;
    // dog: ahead on the path (stops when he stops: sits when still)
    const sd = w.s + DIST; const dq = tr.at(sd); const dy = dq.h; const mv = w.wk; const gait = (i, sx, z) => 0;
    dog.g.position.set(dq.x, 0, dq.z); dog.g.rotation.set(0, dy, 0); const stride = 0.34, beta = 0.6, steplen = beta * stride; const legPh = [0.0, 0.5, 0.25, 0.75]; // FL FR RL RR (x: left +)
    dog.legs.forEach((lg, i) => { const ph = frac(w.s / stride + legPh[i]); let off, lift; if (ph < beta) { off = steplen * (0.5 - ph / beta); lift = 0; } else { const q = (ph - beta) / (1 - beta); off = steplen * (-0.5 + q); lift = 0.05 * sin(PI * q); } off *= mv; lift *= mv; const hipL = [lg.sx * 0.04, 0.12, lg.z], fl = [lg.sx * 0.05, 0.012 + lift, lg.z + off]; const knee = [lg.sx * 0.055, 0.065 + lift * 0.4, (hipL[2] + fl[2]) / 2 - (lg.z > 0 ? -0.02 : 0.025)]; setRod(lg.up, hipL, knee); setRod(lg.lo, knee, [fl[0], fl[1] + 0.012, fl[2]]); lg.foot.position.set(fl[0], fl[1], fl[2]); lg.foot.scale.set(1, 0.6, 1.4); });
    dog.tail.rotation.set(0.7, 0, 0.4 * sin(tau * 5)); dog.head.rotation.set(0.15 * sin(tau * 1.3) - 0.1, 0.25 * sin(tau * 0.8), 0); dog.g.position.y = 0.012 * abs(sin(w.s / stride * PI * 2)) * mv;
    // man: free hand swings; the lead hand (his left) holds the loop at hip height, the lead goes to the collar
    const lh = { l: P.sx + 0.04 * H, y: P.shY - P.AL * 0.8, f: 0.12 * H }; const o = { hands: [lh, freeHands(P, H, wr.info, w.wk, -1)], feet: wr.feet, hipDy: wr.gb.hipDy, pYaw: wr.gb.pYaw, tYaw: wr.gb.tYaw, tPitch: 0.14, y: wr.y !== undefined ? groundY(w.x, w.z) + wr.y : undefined, look: idleLook(tau, 'oldman', 0.6 * lf) }; commit(A, t, { x: w.x, z: w.z, yaw, hipDy: 0 }, o);
    // lead: from his left hand to the collar (the dog's neck), a catenary-like sag: s = sqrt(3 d (L - d) / 8)
    const a = A.person.hands[0]; const cl = dog.g.localToWorld(new THREE.Vector3(0, 0.2, 0.2)); const dd = hypot(cl.x - a.x, cl.y - a.y, cl.z - a.z); const sag = Math.sqrt(max(0, 3 * dd * max(0, LEAD - dd) / 8)); const N = segs.length; let prev = [a.x, a.y, a.z]; for (let i = 1; i <= N; i++) { const u = i / N; const p = [lerp(a.x, cl.x, u), lerp(a.y, cl.y, u) - sag * 4 * u * (1 - u), lerp(a.z, cl.z, u)]; setRod(segs[i - 1], prev, p); prev = p; }
  };
  return A;
}

// ================================================================================== W3 TWO KIDS CARRYING A TREE (plank carried between them; in through the toy-shop door)
export function makeTreeKids(ctx) {
  const FW = D.PEDS.W3.W; const rear = FW; const lag = 2.0; const WA = FW.map((r) => [r[0], r[1], r[2]]); const WB = FW.map((r, i) => [r[0] + lag, r[1], r[2]]); // kid B (rear) is on the same path lag seconds behind
  const mkK = (id, nm, W) => ({ id, name: nm, person: makeVillager(id, nm), tr: new Trace(posFn(W), W[0][0], W[W.length - 1][0]), W });
  const F = mkK('kidA', 'W3 front kid', WA), R = mkK('kidB', 'W3 rear kid', WB); const plank = new THREE.Group(); { const pp = new PR.Cloth(0.1, 0.1, '#fff'); const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.025, 0.2), new THREE.MeshStandardMaterial({ color: '#e0c9a2', roughness: 0.8, metalness: 0 })); plank.add(m); } const tree = PR.tree(); plank.add(tree); tree.position.set(0.0, 0.012, 0); ctx.group.add(plank);
  const faceKeys = (W) => autoFace(W, 0, []); const upd = (K, who, t) => {
    const P = K.person.P, H = K.person.H; const vis = t >= K.W[0][0] && t <= K.W[K.W.length - 1][0] + 0.001; K.person.setVisible(vis); K.vis = vis; if (!vis) return false; const tau = lifeClock(t); const lf = lifeScale(t); const wr = walker(K, t, K.tr, null, { stepK: 0.9 }); const w = wr.w; const yaw = wr.yaw; K.w = w; K.yaw = yaw; K.wr = wr; return { P, H, tau, lf, wr, w, yaw }; };
  F.upd = (t) => { const s = upd(F, 'F', t); if (!s) return; }; R.upd = (t) => { /* poses are set in both() so the plank can use both hands */ };
  const both = (t) => { const a = upd(F, 'F', t), b = upd(R, 'R', t); if (!a && !b) { plank.visible = false; return; } if (!a) { plank.visible = false; return; } plank.visible = !!b && F.vis; const yaw = a.yaw; if (!b) { commit(F, t, { x: F.w.x, z: F.w.z, yaw: F.yaw, hipDy: 0 }, { hands: [freeHands(F.person.P, F.person.H, F.wr.info, F.w.wk, 1), freeHands(F.person.P, F.person.H, F.wr.info, F.w.wk, -1)], feet: F.wr.feet, hipDy: F.wr.gb.hipDy, pYaw: F.wr.gb.pYaw, tYaw: F.wr.gb.tYaw, look: idleLook(a.tau, 'kidA', 0.6 * a.lf) }); return; } const fx = sin(yaw), fz = cos(yaw), lx = cos(yaw), lz = -sin(yaw); // plank centre: ahead of the rear kid, lateral +0.12 (left)
    const rb = R.w; const px = rb.x + fx * 0.62 + lx * 0.13, pz = rb.z + fz * 0.62 + lz * 0.13, py = 0.55; plank.position.set(px, py, pz); plank.rotation.set(0, yaw + PI / 2, 0); const fin = (t > 132.0); if (b) { const hs = [{ w: [px - fx * 0.3 + lx * 0.1, py + 0.02, pz - fz * 0.3 + lz * 0.1] }, { w: [px - fx * 0.3 - lx * 0.1 - lx * 0.0, py + 0.02, pz - fz * 0.3 - lz * 0.0 - lz * 0.1] }]; commit(R, t, { x: rb.x, z: rb.z, yaw: R.yaw, hipDy: 0 }, { hands: hs, feet: R.wr.feet, hipDy: R.wr.gb.hipDy, pYaw: R.wr.gb.pYaw, tYaw: R.wr.gb.tYaw, tPitch: 0.15, look: idleLook(a.tau, 'kidB', 0.5 * a.lf) }); }
    const fh = [{ w: [px + fx * 0.25 + lx * 0.13 - lx * 0.05, py + 0.02, pz + fz * 0.25 + lz * 0.13 - lz * 0.05] }, freeHands(F.person.P, F.person.H, F.wr.info, F.w.wk, -1)]; // front kid: left hand grips the plank at his side (never behind his shoulder plane)
    commit(F, t, { x: F.w.x, z: F.w.z, yaw: F.yaw, hipDy: 0 }, { hands: fh, feet: F.wr.feet, hipDy: F.wr.gb.hipDy, pYaw: F.wr.gb.pYaw, tYaw: F.wr.gb.tYaw, look: idleLook(a.tau, 'kidA', 0.6 * a.lf) }); };
  const Fa = { id: 'kidA', name: 'W3 front kid', person: F.person, upd: (t) => both(t) }, Ra = { id: 'kidB', name: 'W3 rear kid', person: R.person, upd: () => {} }; Object.defineProperty(Fa, 'vis', { get: () => F.vis }); Object.defineProperty(Ra, 'vis', { get: () => R.vis }); return { F: Fa, R: Ra, plank };
}

// ================================================================================== W4 SHOPPER (bags; takes the pear at 140; into the grocer at 149-151)
export function makeShopper(ctx) {
  const A = { id: 'shopper', name: 'W4 shopper', person: makeVillager('shopper', 'W4 shopper') }; const P = A.person.P, H = A.person.H; const W = [[20.6, 8.2, 19.95], [21.4, 8.2, 20.47], [22.0, 8.2, 20.77], ...D.PEDS.W4.W.slice(0)]; W[3] = [23.2, W[3][1], W[3][2]]; const tr = new Trace(posFn(W), W[0][0], W[W.length - 1][0]); const bag1 = PR.bag('#f6c9d6', '#e8c35a'), bag2 = PR.bag('#ffffff', '#cfe58a'); ctx.group.add(bag1, bag2); const pear = PR.pearProp(0.04, '#cfe58a'); ctx.group.add(pear); A.bag1 = bag1; A.bag2 = bag2; A.pear = pear;
  const face = autoFace(W, PI, [[137.5, -PI / 2 + 0.0, 1.2], [141.8, PI, 1.2]]);
  A.upd = (t) => {
    const vis = t >= W[0][0] && t <= W[W.length - 1][0] + 0.001; A.person.setVisible(vis); A.vis = vis; bag1.visible = bag2.visible = vis; pear.visible = false; if (!vis) return; const lf = lifeScale(t), tau = lifeClock(t);
    const wr = walker(A, t, tr, face, { stepK: 0.9, stairs: true }); const w = wr.w; const yaw = wr.yaw; const o = { y: wr.y !== undefined ? groundY(w.x, w.z) + wr.y : undefined, feet: wr.feet, hipDy: wr.gb.hipDy, pYaw: wr.gb.pYaw, tYaw: wr.gb.tYaw, look: idleLook(tau, 'shopper', 0.6 * lf) };
    const hL = { l: P.sx + 0.05 * H, y: P.shY - P.AL * 0.88, f: 0.05 * H }, hR = { l: -(P.sx + 0.05 * H), y: P.shY - P.AL * 0.88, f: 0.05 * H }; o.hands = [hL, hR]; const g = pulse(t, 138.5, 141.2, 0.5); if (g > 0.01) { o.hands[1] = mixH(hR, hand(-0.12, P.shY - 0.18 * P.AL, 0.34), g); o.hYaw = 0.0; o.tPitch = 0.06 * g; } if (t >= 140.0 && t < 141.4) { const hh = A.person.hands[1]; pear.visible = true; pear.position.set(hh.x, hh.y - 0.01, hh.z); } else if (t >= 141.4 && t < 148) { pear.visible = true; pear.position.set(...handPos(A, 1, 0, 0, 0)); }
    commit(A, t, { x: w.x, z: w.z, yaw, hipDy: 0 }, o); const a = A.person.hands[0], b = A.person.hands[1]; bag1.position.set(a.x, a.y, a.z); bag1.rotation.set(0, yaw, 0.03 * sin(w.s * 6) * w.wk); bag2.position.set(b.x, b.y, b.z); bag2.rotation.set(0, yaw, 0.03 * sin(w.s * 6 + 1) * w.wk); if (pear.visible && t >= 141.4) { pear.position.set(b.x + 0.0, b.y - 0.03, b.z + 0.03); }
  };
  return A;
}
const handPos = (A, i) => [A.person.hands[i].x, A.person.hands[i].y, A.person.hands[i].z];

// ================================================================================== DRIVERS (seated, hands on the wheel)
export function makeDriver(ctx, id, name, kind) {
  const A = { id, name, person: makeVillager(id, name), kind: 'driver', seat: null }; const P = A.person.P, H = A.person.H;
  A.upd = (t, veh) => { // veh: { vis, p, h, pitch, ...} from busAt / carAt
    A.person.setVisible(!!veh.vis); A.vis = !!veh.vis; if (!veh.vis) return; const L = kind === 'bus' ? [0.3, 0.62, 1.05] : [-0.22, 0.24, -0.1]; const wl = kind === 'bus' ? [0.3, 1.0, 1.28] : [-0.22, 0.78, 0.22]; const c = cos(veh.h), s = sin(veh.h); const toW = (lx, ly, lz) => [veh.p[0] + lx * c + lz * s, veh.p[1] + ly, veh.p[2] - lx * s + lz * c];
    const seat = toW(...L); A.seat = { contact: [seat[0], seat[1], seat[2]], vehicle: kind, wheel: toW(...wl) }; const feet = A.person.feet; const sx = P.hx * 1.05; for (let i = 0; i < 2; i++) { const sd = i === 0 ? 1 : -1; const f = toW(L[0] + sd * sx, kind === 'bus' ? 0.48 : 0.12, L[2] + 0.34 * H); feet[i].x = f[0]; feet[i].y = f[1]; feet[i].z = f[2]; feet[i].yaw = veh.h; feet[i].pitch = 0; }
    const swp = toW(...wl); const hl = { w: [swp[0] + c * 0.12, swp[1], swp[2] - s * 0.12] }, hr = { w: [swp[0] - c * 0.12, swp[1], swp[2] + s * 0.12] }; const il = idleLook(lifeClock(t), id, 0.35 * lifeScale(t)); const rb = kind === 'bus' ? 0 : 0;
    commit(A, t, { x: seat[0], z: seat[2], yaw: veh.h, hipDy: 0 }, { y: seat[1] - P.hipY + 0.02, feet, hands: [hl, hr], tPitch: 0.06, look: { hYaw: il.hYaw * 0.4, hPitch: 0, gx: il.gx, gy: il.gy }, smile: 0.5 });
  };
  return A;
}

// ================================================================================== ROBINS (shelter roof) + BAKERY CAT
export function makeRobins(ctx) {
  const rs = D.ROBINS.map((p, i) => { const g = PR.robin(); g.position.set(...p); g.rotation.y = i ? PI * 0.8 : PI * 1.15; ctx.group.add(g); return { g, p, i }; });
  const upd = (t) => { const tau = lifeClock(t); rs.forEach((r) => { const hop = frac((tau + r.i * 3.1) / 9); const flick = hop < 0.06 ? sin(hop / 0.06 * PI) : 0; const turn = sin(tau * 0.3 + r.i * 2) * 0.5 + (hop < 0.2 ? 0 : 0); r.g.position.y = r.p[1] + 0.025 * flick; r.g.userData.head.rotation.set(0.1 * sin(tau * 1.1 + r.i), 0.9 * sin(tau * 0.45 + r.i * 1.7) * (hop > 0.5 ? 1 : 0.4), 0); r.g.userData.wings.forEach((w, k) => { w.rotation.z = (k ? -1 : 1) * 0.35 * flick; }); }); };
  return { robins: rs, upd };
}
export function makeCat(ctx) {
  const c = PR.catModel(); c.position.set(-2.5, 0.85, 24.6); c.rotation.y = PI; ctx.group.add(c); return { g: c, upd: (t) => { const tau = lifeClock(t); const bl = blinkAt(t, 'cat'); c.userData.head.rotation.set(0.0, 0.5 * sin(tau * 0.25) * (frac(tau / 40) < 0.5 ? 1 : 0.4), 0); c.userData.tail.rotation.set(0, 0, 0.35 * sin(tau * 0.9)); c.userData.head.scale.y = 1 - 0.08 * bl; } };
}
