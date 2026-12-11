// Episode 51 v2 VILLAGE: the street workers' jobs: Baker Bea, Mr Ottoline, Mrs Melody, Mr Plum, Postie Kit (on the bike), Rosa (washing line), Grandpa Ted (logs).
// Every job is a pure function of song time t (loops run on lifeClock, so they slow to 40 % during a counted line). Hands are placed in the body frame; props follow the ACTUAL hands.
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { Trace, walkAt, gaitFeet, gaitBody, freeHands, faceFn, posFn, autoFace, hs, mixH, blinkAt, idleLook, lifeClock, lifeScale, win, bw, stillFeet, lerpAng, wrapPi, clamp, smooth, lerp, frac, PI, TAU, sin, cos, abs, hypot, atan2, min, max, hash, groundY, V3 } from './TwelveVillage2Kit.js';
import { makeVillager } from './TwelveVillage2People.js';
import * as PR from './TwelveVillage2Props.js';
import { BIKE, pedalLocal } from './TwelveVillage2Vehicles.js';

const D2R = PI / 180;
const sm = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.4) => sm(a, a + e, t) * (1 - sm(b - e, b, t));
const hand = (l, y, f) => ({ l, y, f });
/** wave: hand above the shoulder, 3 swings at 1.6 Hz, elbow out (PLAN-V2-B 2.5): returns a hand spec for side (+1 left, -1 right) */
const wave = (P, side, t, k) => { const sw = sin(t * TAU * 1.6); return { l: side * (P.sx + 0.18 * P.AL + 0.1 * P.AL * sw * k), y: P.shY + 0.52 * P.AL * k + (1 - k) * -0.4 * P.AL, f: 0.12 * P.H + 0.1 * P.AL }; };

/** the common per-frame body of a worker standing at a fixed spot (feet planted at neutral, small breathing and idle look) */
function standState(A, t, yaw, lf, x, z) { const tau = lifeClock(t); const il = idleLook(tau, A.id, 0.7 * lf); return { x, z, yaw, tau, lf, hipDy: -0.004 * A.person.H * sin(tau * 1.7), look: il }; }
function commit(A, t, st, o) { const P = A.person; const feet = o.feet || stillFeet(P.P, P.H, st.x, st.z, st.yaw, P.feet); const lk = o.look || st.look; P.pose({ x: st.x, z: st.z, yaw: st.yaw, feet, hands: o.hands, lean: o.lean, hipDy: (st.hipDy || 0) + (o.hipDy || 0), tPitch: o.tPitch, tYaw: o.tYaw, pYaw: o.pYaw, hYaw: (o.hYaw ?? lk.hYaw), hPitch: o.hPitch ?? lk.hPitch, gx: o.gx ?? lk.gx, gy: o.gy ?? lk.gy, smile: o.smile ?? 0.6, open: o.open || 0, blink: blinkAt(t, A.id), pole: o.pole, palm: o.palm, legPole: o.legPole, y: o.y }); }
const place = (g, p) => g.position.set(p.x, p.y, p.z);

// ================================================================================== BAKER BEA
export function makeBea(ctx) {
  const A = { id: 'bea', name: 'Baker Bea', person: makeVillager('bea', 'Baker Bea') }; const P = A.person.P, H = A.person.H;
  const W = [[0, -1.25, 22.55], [52, -1.25, 22.55], [53.8, -1.25, 23.15], [58, -1.25, 23.15], [60.6, -1.25, 23.3], [62.2, -1.3, 23.75], [64, -1.3, 23.75], [67, -1.2, 24.0], [88, -1.2, 24.0], [92, -2.55, 23.95], [102, -2.55, 23.95], [106, -1.2, 24.0], [112, -1.2, 24.0], [115, -1.25, 23.4], [118.5, -1.25, 22.55], [122.5, -1.25, 22.55], [124.2, -1.25, 23.15], [130.0, -1.25, 23.15], [131.8, -1.25, 22.55], [171.5, -1.25, 22.55], [173.3, -1.25, 23.15], [179.0, -1.25, 23.15], [180.8, -1.25, 22.55], [320, -1.25, 22.55]];
  const tr = new Trace(posFn(W), 0, 320); const face = autoFace(W, PI, [[54.6, PI], [57.2, 0], [91.0, PI], [105.5, 0], [117.5, PI], [125.2, PI], [174.5, PI]]); A.tr = tr;
  const broomM = PR.broom(0.95); const cloth = new PR.Cloth(0.26, 0.22, '#ffffff', 8); ctx.group.add(broomM, cloth.mesh); const buns = [];
  for (let i = 0; i < 7; i++) { const m = PR.pearProp(0.05, ['#e9c58a', '#d9a86a', '#f2d9a8'][i % 3]); m.children[0].scale.set(1.2, 0.7, 1.2); const mesh = new THREE.Mesh(); buns.push(m); }
  A.buns = buns; A.broomM = broomM; A.cloth = cloth; // the window tray buns are drawn by the set; here only a "carried tray" of 3 buns (static) is not needed
  const tray = new THREE.Group(); { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.16), new THREE.MeshStandardMaterial({ color: '#f6e0b0', roughness: 0.8, metalness: 0 })); tray.add(p); for (let i = 0; i < 3; i++) { const b = PR.pearProp(0.04, '#e9c58a'); b.children[0].scale.set(1.3, 0.6, 1.3); b.position.set((i - 1) * 0.06, 0.006, 0); tray.add(b); } } ctx.group.add(tray); tray.visible = false; A.tray = tray;
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const w = walkAt(tr, t); const yaw = lerpAng(face(t), w.h, w.wk); const feet = A.person.feet; const info = gaitFeet(H, P.hx, tr, w.s, w.wk, { x: w.x, z: w.z, yaw }, feet);
    const gb = gaitBody(H, w.s, w.wk); const inside = w.z > 23.1; const il = idleLook(tau, 'bea', 0.7 * lf);
    const o = { feet, hipDy: gb.hipDy, pYaw: gb.pYaw, tYaw: gb.tYaw, look: il }; const hands = [freeHands(P, H, info, w.wk, 1), freeHands(P, H, info, w.wk, -1)];
    let broomOn = 'none'; let clothOn = false; let trayOn = false;
    if (t < 52.8) { // sweeping the doorstep: broom held like a staff, tilted to her left, strokes along the pavement
      const u = sin(tau * 2.4), k = sm(0, 1.0, t) * (1 - sm(51.2, 52.6, t)); const BT = { l: 0.2 + 0.1 * u, y: 0.0, f: 0.62 + 0.12 * u }, TP = { l: 0.1 + 0.03 * u, y: 1.02, f: 0.3 }; const at = (q) => ({ l: lerp(BT.l, TP.l, q), y: lerp(BT.y, TP.y, q), f: lerp(BT.f, TP.f, q) }); hands[0] = mixH(hands[0], at(0.52), k); hands[1] = mixH(hands[1], at(0.76), k); o.tPitch = 0.14 * k; o.tYaw = 0.1 * u * k; broomOn = 'line'; A.bl = { BT, TP };
    } else if (t < 64.0) { // carries the broom (vertical at her side) in, leans it in the corner at 63.5
      const k = 1 - sm(62.8, 63.9, t); hands[0] = mixH(hands[0], hand(P.sx + 0.04, 0.5, 0.12), 1); if (t > 62.8) hands[0] = mixH(hands[0], hand(0.3, 0.62, 0.22), sm(62.8, 63.6, t)); broomOn = t < 63.7 ? 'side' : 'corner';
    } else if (t < 118.5) { broomOn = 'corner';
      if (t > 69.5 && t < 88.5) { const u = sin(tau * 3.2), k = sm(69.5, 70.8, t) * (1 - sm(87.0, 88.4, t)); hands[0] = mixH(hands[0], hand(0.1, 0.62, 0.3 + 0.04 * u), k); hands[1] = mixH(hands[1], hand(-0.1, 0.62, 0.3 - 0.04 * u), k); o.tPitch = 0.3 * k; } // kneading on the counter
      else if (t > 92.5 && t < 101.5) { const k = sm(92.5, 93.6, t) * (1 - sm(100.4, 101.4, t)); const put = [96.5, 98.5, 100.0]; hands[0] = mixH(hands[0], hand(0.12, 0.78, 0.33), k); hands[1] = mixH(hands[1], hand(-0.1, 0.78, 0.33), k); o.tPitch = 0.22 * k; trayOn = true; }
      else if (t > 105.5 && t < 113) { const u = sin(tau * 3.2), k = sm(105.5, 106.8, t) * (1 - sm(111.5, 112.9, t)); hands[0] = mixH(hands[0], hand(0.1, 0.62, 0.3 + 0.04 * u), k); hands[1] = mixH(hands[1], hand(-0.1, 0.62, 0.3 - 0.04 * u), k); o.tPitch = 0.3 * k; }
    } else { // outside again: the crumb cloth every 18 s, a wave at the bus-stop side in between
      const c = (t - 119.0) % 18, shake = pulse(c, 1.0, 5.0, 0.7), idle = 1 - shake; const ph = t * TAU * 2.2;
      if (shake > 0.01) { hands[1] = mixH(hands[1], hand(-0.1 + 0.03 * sin(ph), P.shY + 0.2 * P.AL + 0.07 * sin(ph * 1.0), 0.28 + 0.06 * sin(ph + 1.2)), shake); hands[0] = mixH(hands[0], hand(0.15, 0.58, 0.18), shake); o.tPitch = 0.1 * shake; clothOn = true; }
      else if (c > 8 && c < 11) { hands[0] = mixH(hands[0], hand(P.sx + 0.04 * H, 0.58, 0.12), pulse(c, 8, 11, 0.5)); } // hand on hip
      if (t > 119.0 && clothOn === false && ((t - 119.0) % 18) < 6.4) clothOn = shake > 0.01;
      o.cloth = shake;
    }
    // broom prop
    A.broomHeld = broomOn === 'line' || broomOn === 'hands' || broomOn === 'side'; broomM.visible = broomOn !== 'none'; if (broomOn === 'line') { const a = bw(w.x, w.z, yaw, A.bl.BT.l, A.bl.BT.y, A.bl.BT.f), b = bw(w.x, w.z, yaw, A.bl.TP.l, A.bl.TP.y, A.bl.TP.f); PR.aim(broomM, b[0] - a[0], b[1] - a[1], b[2] - a[2]); broomM.position.set(a[0], a[1], a[2]); } else if (broomOn === 'hands') { const a = A.person.hands[1], b = A.person.hands[0]; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const up = V3(-dx, -dy, -dz).normalize(); if (up.y < 0.2) up.y = 0.2; up.normalize(); const tip = V3(b.x, b.y, b.z).addScaledVector(up, -0.34); /* hands are about 0.34 from the bristle tip along the handle */ PR.aim(broomM, up.x, up.y, up.z); broomM.position.set(b.x - up.x * 0.34, max(0.0, b.y - up.y * 0.34), b.z - up.z * 0.34); }
    else if (broomOn === 'side') { const b = A.person.hands[0]; broomM.position.set(b.x, max(0, b.y - 0.34), b.z); broomM.quaternion.identity(); broomM.rotation.set(0.05, 0, 0.04); }
    else if (broomOn === 'corner') { broomM.position.set(-1.78, 0, 23.38); broomM.rotation.set(-0.12, 0, 0.0); broomM.quaternion.setFromEuler(new THREE.Euler(-0.1, 0, 0.02)); }
    // cloth: held by the right hand corner
    cloth.mesh.visible = clothOn || (t > 118.8 && o.cloth > 0.005); if (cloth.mesh.visible) { const b = A.person.hands[1]; cloth.mesh.position.set(b.x, b.y, b.z); cloth.mesh.rotation.y = yaw + 0.0 - PI / 2; cloth.update(0.5 + 1.1 * (o.cloth || 0), t * 1.3, 1); } else cloth.mesh.visible = false;
    // tray in both hands (carried to the window)
    tray.visible = trayOn; if (trayOn) { const a = A.person.hands[0], b = A.person.hands[1]; tray.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.015, (a.z + b.z) / 2); tray.rotation.y = yaw; }
    o.hands = hands; o.hands = hands; commit(A, t, { x: w.x, z: w.z, yaw, hipDy: 0, look: il }, o); A.wk = w.wk; A.vis = true; A.person.setVisible(true);
  };
  A.items = ['broom', 'crumb cloth', 'tray of buns']; return A;
}

// ================================================================================== MR OTTOLINE
export function makeOttoline(ctx) {
  const A = { id: 'ottoline', name: 'Mr Ottoline', person: makeVillager('ottoline', 'Mr Ottoline') }; const P = A.person.P, H = A.person.H; const X = 1.1, Z = 22.7; const OTR = new Trace(posFn([[0, 1.1, 22.7], [44.5, 1.1, 22.7], [46.6, 0.85, 23.6], [54.0, 0.85, 23.6], [56.2, 1.1, 22.7], [125.0, 1.1, 22.7], [127.2, 0.78, 23.6], [139.0, 0.78, 23.6], [141.2, 1.1, 22.7], [166.0, 1.1, 22.7], [168.2, 0.78, 23.6], [177.0, 0.78, 23.6], [179.2, 1.1, 22.7]]), 0, 320);
  const sol = PR.soldier(); ctx.group.add(sol); A.sol = sol; A.solHeld = false; const key = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), new THREE.MeshStandardMaterial({ color: '#e8c35a', roughness: 0.4, metalness: 0 })); key.visible = false;
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const wr0 = walkAt(OTR, t); const yaw = lerpAng(PI, wr0.h, wr0.wk); const infoO = gaitFeet(H, P.hx, OTR, wr0.s, wr0.wk, { x: wr0.x, z: wr0.z, yaw }, A.person.feet); const st = standState(A, t, yaw, lf, wr0.x, wr0.z); const c = tau % 16; const gbO = gaitBody(H, wr0.s, wr0.wk); const o = {}; const hands = [null, null];
    const wv = pulse(t, 12.8, 16.4, 0.6); // waves at the bus as it passes (the bus is on the road at about 13-15 s)
    let solPos = null; let marching = 0; let crouch = 0;
    const hold = hand(0.1, P.shY - 0.2 * P.AL, 0.27); // soldier held at the chest in the left hand
    if (c < 0.8) { hands[0] = mixH(null, hold, sm(0, 0.8, c)); solPos = 'hand'; }
    else if (c < 4.8) { const ph = (c - 0.8) / 4.0; hands[0] = hold; const a = ph * TAU * 4; hands[1] = hand(-0.03 + 0.03 * cos(a), P.shY - 0.2 * P.AL + 0.03 * sin(a), 0.2); solPos = 'hand'; }
    else if (c < 6.0) { const k = sm(4.8, 5.6, c); crouch = sin(PI * clamp((c - 4.8) / 1.2)) * 0 + sm(4.8, 5.6, c) * (1 - sm(5.6, 6.0, c) * 0); const k2 = (c < 5.6) ? sm(4.8, 5.6, c) : 1 - sm(5.6, 6.2, c); crouch = k2; hands[0] = mixH(hold, hand(0.06, 0.1, 0.5), k2); hands[1] = mixH(null, hand(-0.1, 0.45, 0.35), k2 * 0.5); solPos = c < 5.6 ? 'hand' : 'ground'; }
    else if (c < 10.8) { solPos = 'ground'; marching = 1; const k = sm(6.0, 6.6, c) * (1 - sm(10.2, 10.8, c)); hands[0] = hand(0.14, P.shY - 0.28 * P.AL, 0.2); hands[1] = hand(-0.14, P.shY - 0.28 * P.AL, 0.2); const look = k; o.hPitch = 0.3 * k; }
    else if (c < 12.0) { solPos = 'ground'; }
    else if (c < 13.2) { const k2 = c < 12.6 ? sm(12.0, 12.6, c) : 1 - sm(12.6, 13.2, c); crouch = k2; hands[0] = mixH(null, hand(0.06, 0.1, 0.5), k2); solPos = c < 12.6 ? 'ground' : 'hand'; if (c >= 12.6) hands[0] = mixH(hand(0.06, 0.1, 0.5), hold, sm(12.6, 13.2, c)); }
    else if (c < 14.0) { hands[0] = hold; solPos = 'hand'; }
    else { hands[0] = hold; solPos = 'hand'; }
    if (wv > 0.01) { hands[1] = mixH(hands[1], wave(P, -1, t, 1), wv); if (!hands[0]) hands[0] = hold; solPos = solPos === 'ground' ? 'ground' : 'hand'; o.hYaw = -0.3 * wv; }
    o.hands = hands; o.feet = A.person.feet; o.pYaw = gbO.pYaw * wr0.wk; o.hipDy = -0.34 * crouch + gbO.hipDy; o.tPitch = (o.tPitch || 0) + 0.7 * crouch; o.lean = 0;
    // soldier: on the pavement 0.5 m ahead, marching 3 steps (0.12 m) while `marching`
    sol.visible = true; if (solPos === 'hand') { const h = hands[0] ? A.person.hands[0] : null; const hh = A.person.hands[0]; sol.position.set(hh.x, hh.y - 0.0, hh.z + 0.0); sol.position.y = hh.y - 0.12; sol.rotation.set(0, yaw + PI, 0); } else { const fwd = 0.5 + 0.12 * clamp((c - 6.6) / 4.2); const m = c >= 6.6 && c < 10.8 ? 1 : 0; sol.position.set(st.x + sin(PI) * (fwd), 0.0, st.z + cos(PI) * fwd); sol.rotation.set(0, yaw, 0); const ph = ((c - 6.6) / 4.2) * 3 * TAU; sol.userData.legs.forEach((lg, i) => { lg.rotation.x = m * 0.5 * sin(ph + i * PI); }); }
    A.solHeld = solPos === 'hand'; if (solPos === 'hand') sol.userData.legs.forEach((lg) => { lg.rotation.x = 0; });
    commit(A, t, st, o); A.vis = true;
  };
  A.items = ['toy soldier (winds a key)']; return A;
}

// ================================================================================== MRS MELODY (accordion 8 s on / 8 s off)
export function makeMelody(ctx) {
  const A = { id: 'melody', name: 'Mrs Melody', person: makeVillager('melody', 'Mrs Melody') }; const P = A.person.P, H = A.person.H; const X = 7.7, Z = 22.65; const MTR = new Trace(posFn([[0, 7.7, 22.65], [153.0, 7.7, 22.65], [154.6, 7.0, 22.65], [156.4, 7.0, 23.55], [164.0, 7.0, 23.55], [165.4, 7.0, 22.65], [167.0, 7.7, 22.65]]), 0, 320); const acc = new PR.Accordion(); ctx.group.add(acc.g); A.acc = acc;
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const wrM = walkAt(MTR, t); const yawM = lerpAng(PI, wrM.h, wrM.wk); const infoM = gaitFeet(H, P.hx, MTR, wrM.s, wrM.wk, { x: wrM.x, z: wrM.z, yaw: yawM }, A.person.feet); const st = standState(A, t, yawM, lf, wrM.x, wrM.z); const on = sm(0, 0.8, tau % 16) * (1 - sm(7.2, 8.0, tau % 16)); const wv = pulse(t, 177.2, 181.0, 0.6); const w = (0.14 + 0.13 * (0.5 + 0.5 * sin(tau * TAU * 0.5)));
    const cy = lerp(0.52, 0.66, on), cf = lerp(0.2, 0.3, on), half = lerp(0.075, w / 2, on); const o = { hands: [null, null] };
    const lEnd = { l: half, y: cy, f: cf }, rEnd = { l: -half, y: cy, f: cf };
    o.hands[0] = { l: half + 0.058, y: cy, f: cf }; o.hands[1] = { l: -half - 0.058, y: cy, f: cf }; if (wv > 0.01) o.hands[1] = mixH(o.hands[1], wave(P, -1, t, 1), wv);
    o.hPitch = 0.12 * on; o.hYaw = (idleLook(tau, 'melody', 0.5).hYaw) * (1 - on * 0.7); o.tPitch = 0.04 * on + 0.03 * on * sin(tau * TAU * 0.5); o.smile = 0.7;
    o.feet = A.person.feet; commit(A, t, st, o);
    // accordion: ends at the end-box centres (hands rest on the outer sides), straps from the shoulders
    const yaw = yawM; const a = bw(st.x, st.z, yaw, lEnd.l, lEnd.y, lEnd.f), b = bw(st.x, st.z, yaw, rEnd.l, rEnd.y, rEnd.f); const f = A.person.fig; const shL = V3().setFromMatrixPosition(f.b.shL.matrixWorld), shR = V3().setFromMatrixPosition(f.b.shR.matrixWorld);
    acc.set(a, b, [shL.x, shL.y, shL.z], [shR.x, shR.y, shR.z]); A.on = on; A.vis = true;
  };
  A.items = ['accordion (both hands on the bellows)']; return A;
}

// ================================================================================== MR PLUM (pear pyramid on the crates; hands a pear to W4 at 140)
const PYR = (() => { const s = []; const base = [10.72, 10.84], zs = [22.68, 22.77, 22.86]; for (const x of base) for (const z of zs) s.push([x, 0.7 + 0.045, z]); for (const [x, z] of [[10.78, 22.725], [10.78, 22.815]]) s.push([x, 0.7 + 0.045 + 0.075, z]); s.push([10.78, 0.7 + 0.045 + 0.145, 22.77]); return s; })();
export function makePlum(ctx) {
  const A = { id: 'plum', name: 'Mr Plum', person: makeVillager('plum', 'Mr Plum') }; const P = A.person.P, H = A.person.H; const X = 11.18, Z = 22.6; const yaw = -PI / 2;
  const pears = PYR.map(() => { const m = PR.pearProp(0.04, '#cfe58a'); ctx.group.add(m); return m; }); const held = PR.pearProp(0.04, '#cfe58a'); ctx.group.add(held); A.held = held; A.nShown = 0;
  // cycle (lifeClock 9 s): pocket (0-1.2) -> place (1.2-2.6) -> pat (2.6-3.4) -> idle; count rises 4 -> 9 over cycles 0..4, then falls back (the pears are sold / taken)
  const cycleN = (k) => { const m = k % 10; return 4 + (m < 5 ? m : 10 - m); }; // 4,5,6,7,8,9,8,7,6,5
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const st = standState(A, t, yaw, lf, X, Z); const cyc = Math.floor(tau / 9), c = tau % 9; const nBefore = cycleN(cyc), nAfter = cycleN(cyc + 1); const up = nAfter > nBefore; const slot = up ? nBefore : nBefore - 1; // the slot being filled or emptied
    const o = { hands: [null, null] }; const pocket = hand(-0.22, 0.42, 0.22); const target = (() => { const s = PYR[slot]; const dx = s[0] - X, dz = s[2] - Z; return hand(-(dx * cos(yaw) * 0 + 0) + (-(dz * 1.0) * 0), 0, 0); })();
    // body-frame position of a world point: l = dx*cos(yaw) - dz*sin(yaw) (left +), f = dx*sin(yaw) + dz*cos(yaw)
    const toBody = (wx, wy, wz) => { const dx = wx - X, dz = wz - Z; return { l: dx * cos(yaw) - dz * sin(yaw), y: wy, f: dx * sin(yaw) + dz * cos(yaw) }; }; const sl = PYR[slot]; const tgt = toBody(sl[0], sl[1] + 0.06, sl[2]); const tgtHi = { ...tgt, y: tgt.y + 0.08 };
    let heldVis = false; const rest = hand(-P.sx - 0.03 * H, P.shY - P.AL * 0.9, 0.06 * H); o.hands[1] = null;
    if (c < 1.2) { o.hands[0] = mixH(null, pocket, sm(0, 1.0, c)); o.tPitch = 0.12 * sm(0, 1, c); if (up) { heldVis = c > 0.9; } else { heldVis = false; } }
    else if (c < 2.6) { const k = sm(1.2, 2.0, c); o.hands[0] = mixH(pocket, tgtHi, k); heldVis = up ? true : (c > 2.0); if (!up) { o.hands[0] = mixH(pocket, tgtHi, k); } o.tPitch = 0.12 + 0.18 * k; }
    else if (c < 3.4) { const k = sm(2.6, 3.0, c); o.hands[0] = mixH(tgtHi, tgt, 1 - 0); o.hands[0] = mixH(tgtHi, rest, sm(3.0, 3.4, c)); o.tPitch = 0.3 * (1 - sm(2.8, 3.4, c)); }
    else { o.hands[0] = null; }
    // W4 handover at about 138.2-141.6: Plum takes a pear from the pocket and holds it out to the shopper (north-west of him), she takes it at 140.2
    const ho = pulse(t, 137.6, 142.0, 0.7); if (ho > 0.01) { const out = hand(-0.14, P.shY - 0.2 * P.AL, 0.34); o.hands[0] = mixH(o.hands[0], out, ho); heldVis = t < 140.3; o.hYaw = -0.9 * ho; o.tPitch = 0.1 * ho; }
    o.hYaw = (o.hYaw ?? 0) + st.look.hYaw * 0.6;
    commit(A, t, st, o);
    const hh = A.person.hands[0]; held.visible = heldVis; held.position.set(hh.x, hh.y - 0.01, hh.z);
    // pyramid: every slot < count is visible; the slot being filled/emptied appears/leaves with the hand
    const count = (c >= 2.2 || !up) ? (up ? nAfter : (c < 2.0 ? nBefore : nAfter)) : nBefore; const shown = up ? (c >= 2.0 ? nAfter : nBefore) : (c >= 1.6 ? nAfter : nBefore);
    pears.forEach((m, i) => { m.visible = i < shown; m.position.set(PYR[i][0], PYR[i][1] - 0.04, PYR[i][2]); }); A.nShown = shown; A.vis = true;
  };
  A.items = ['pear pyramid (4-9 pears)', 'pear handed to W4']; return A;
}

// ================================================================================== POSTIE KIT (bike; foot down at the letterbox)
const BIKE_PARK = { p: [13.4, 0, 22.5], hEast: D.BIKE_BACK.at(D.BIKE_BACK.total).h, hWest: D.BIKE_OUT.at(0).h };
const tripOf = (t) => { for (const t0 of D.TRAFFIC.bike) { const T = D.BIKE_TRIP; const tEnd = t0 + T.mount + T.ride + T.post + T.turn + T.back; if (t >= t0 - 8 && t <= tEnd + 4) return { t0, tEnd, a0: t0 + T.mount, a1: t0 + T.mount + T.ride, b1: t0 + T.mount + T.ride + T.post, c1: t0 + T.mount + T.ride + T.post + T.turn }; } return null; };
export { BIKE_PARK, tripOf };
export function makeKit(ctx, bikeV) {
  const A = { id: 'kit', name: 'Postie Kit', person: makeVillager('kit', 'Postie Kit') }; const P = A.person.P, H = A.person.H; const sat = PR.satchel(); const let1 = PR.letter(); ctx.group.add(sat, let1); A.let1 = let1; const bikeObj = bikeV.root; A.bikeState = null;
  const door = D.SHOP_DOOR('S5'); const doorIn = [13.6, 23.5];
  // the bike state: the data trip, or the parked bike (turning in place while Kit wheels it, 3.2-1.2 s before a trip)
  A.bike = (t) => { const tp = tripOf(t); const k = D.bikeAt(t); const park = (h) => ({ vis: true, p: [13.4, groundY(13.4, 22.5), 22.5], h, pitch: 0, wheel: 0, crank: 0, steer: 0, parked: true });
    if (k.vis && tp && t >= tp.t0 - 3 && t <= tp.tEnd + 0.5) { if (t < tp.t0) { const kk = sm(tp.t0 - 3.0, tp.t0 - 1.0, t); const h0 = (tp.t0 === D.TRAFFIC.bike[0]) ? BIKE_PARK.hEast : BIKE_PARK.hEast; const dh = wrapPi(BIKE_PARK.hWest - h0); return park(h0 + dh * kk); } const steer = 0; return { ...k, steer, parked: false, p: k.p }; }
    if (tp && t > tp.tEnd + 0.5) return park(BIKE_PARK.hEast); if (!tp) return park(BIKE_PARK.hEast); return park(BIKE_PARK.hEast); };
  const bikeLocalToWorld = (b, lx, ly, lz) => { const c = cos(b.h), s = sin(b.h); const cp = cos(-(b.pitch || 0)), sp = sin(-(b.pitch || 0)); const y1 = ly * cp - lz * sp, z1 = ly * sp + lz * cp; return [b.p[0] + lx * c + z1 * s, b.p[1] + y1, b.p[2] - lx * s + z1 * c]; };
  A.upd = (t) => {
    const tp = tripOf(t); const b = A.bike(t); A.bikeState = b; const tau = lifeClock(t);
    // Kit is visible from the post-office door (t0 - 6.5) until he has gone back in (tEnd + 3.5)
    if (!tp || t < tp.t0 - 6.6 || t > tp.tEnd + 3.8) { A.person.setVisible(false); sat.visible = false; let1.visible = false; A.vis = false; return; }
    A.vis = true; A.person.setVisible(true); const o = { hands: [null, null] };
    const bw_ = (lx, ly, lz) => bikeLocalToWorld(b, lx, ly, lz); const hB = b.h; const feet = A.person.feet; let x, z, yaw, y; let letterOn = false; let riding = 0; let il = idleLook(tau, 'kit', 0.6);
    const wait = BIKE_PARK; const side = (u) => bikeLocalToWorld({ ...b, pitch: 0 }, 0.34, 0, u); // standing spot on the bike's south(left) side
    const mountK = sm(tp.t0 - 0.2, tp.t0 + 0.5, t);
    if (t < tp.t0 - 3.0) { // out of the post office door and over to the bike
      const u = sm(tp.t0 - 6.5, tp.t0 - 3.2, t); const s0 = [13.6, 23.35], s1 = side(0.05); const W = [[tp.t0 - 6.5, s0[0], s0[1]], [tp.t0 - 5.2, 13.6, 22.95], [tp.t0 - 3.2, s1[0], s1[2]]]; const tr = new Trace(posFn(W), tp.t0 - 6.5, tp.t0 - 3.2); const w = walkAt(tr, t); x = w.x; z = w.z; yaw = lerpAng(PI, w.h, 1); const info = gaitFeet(H, P.hx, tr, w.s, w.wk, { x, z, yaw }, feet); o.hands = [freeHands(P, H, info, w.wk, 1), freeHands(P, H, info, w.wk, -1)]; const gb = gaitBody(H, w.s, w.wk); o.hipDy = gb.hipDy; o.pYaw = gb.pYaw; o.tYaw = gb.tYaw; A.mode = 'out';
    } else if (t < tp.t0) { // wheels the bike round (it turns in place) and steps around with it, left hand on the bars
      const s = side(0.05); const u = sm(tp.t0 - 3.0, tp.t0 - 1.0, t); const q = bikeLocalToWorld({ ...b, pitch: 0 }, 0.4, 0, 0.1); x = q[0]; z = q[2]; yaw = hB + PI / 2 * 0 + (-PI / 2) * -0 + (PI / 2) * 0 + PI / 2 * 0 + (-PI / 2); yaw = hB - PI / 2 * -1 * 0 + 0; yaw = hB + 0; yaw = hB - 0; const stand = stillFeet(P, H, x, z, hB - PI / 2 * 0, feet); A.mode = 'wheel';
      const bar = bikeLocalToWorld({ ...b, pitch: 0 }, -BIKE.bars.half, BIKE.bars.y, BIKE.bars.z); o.hands = [{ w: bikeLocalToWorld({ ...b, pitch: 0 }, BIKE.bars.half, BIKE.bars.y, BIKE.bars.z) }, null]; yaw = hB; const tx = x - 0.0; // facing along the bike
      feet[0].x = x + cos(yaw) * P.hx * 1.05; feet[0].z = z - sin(yaw) * P.hx * 1.05; feet[1].x = x - cos(yaw) * P.hx * 1.05; feet[1].z = z + sin(yaw) * P.hx * 1.05; for (const f of feet) { f.y = 0; f.yaw = yaw; f.pitch = 0; }
    } else { // on the bike (mount in 0.5 s from the left side), riding, posting, back
      riding = 1; const ph = b.parked ? 0 : 1; const sad = BIKE.saddle; const hipH = P.hipY; // pelvis at the saddle
      const q = bw_(0, 0, sad.z + 0.02); x = q[0]; z = q[2]; yaw = hB; y = b.p[1] + sad.y + 0.045 - hipH + 0.0; A.mode = 'ride';
      const mountMove = 1 - sm(tp.t0, tp.t0 + 0.5, t); if (mountMove > 0.001) { const s = bikeLocalToWorld({ ...b, pitch: 0 }, 0.4, 0, sad.z + 0.05); x = lerp(x, s[0], mountMove); z = lerp(z, s[2], mountMove); y = lerp(y, b.p[1] + (sad.y + 0.045 - hipH) * 0.4, mountMove * 0.0); }
      // posting: from a1 foot down + dismount to stand at the front-right of the bike; 4 s window
      const leg = tp && t >= tp.a1 && t <= tp.b1 + 0.5 ? 'post' : 'ride'; let postK = 0; if (t >= tp.a1 - 0.2 && t <= tp.b1) postK = sm(tp.a1, tp.a1 + 0.9, t) * (1 - sm(tp.b1 - 1.0, tp.b1 - 0.1, t));
      if (postK > 0.001) { const s = bikeLocalToWorld(b, -0.07, 0, sad.z + 0.1); x = lerp(x, s[0], postK); z = lerp(z, s[2], postK); y = y - 0.1 * postK; }
      // legs: pedalling (feet on the pedals) or planted
      const crank = b.crank || 0; const pl = [pedalLocal(crank, 1), pedalLocal(crank + PI, -1)]; for (let i = 0; i < 2; i++) { const pw = bw_(pl[i][0], pl[i][1] + 0.02, pl[i][2] + 0.03); const f = feet[i]; let tx = pw[0], ty = pw[1], tz = pw[2]; if (i === 1 && postK > 0.001) { const g = bikeLocalToWorld(b, -0.27, 0, 0.12); tx = lerp(tx, g[0], sm(0, 0.7, postK)); tz = lerp(tz, g[2], sm(0, 0.7, postK)); ty = lerp(ty, b.p[1], sm(0, 0.7, postK)); }
        f.x = tx; f.y = ty; f.z = tz; f.yaw = hB + 0.0; f.pitch = i === 1 && postK > 0.5 ? 0 : 0.08; }
      // arms: both on the grips; while posting the right hand goes to the satchel then to the letterbox, the left stays on the bars
      const gl = { w: bw_(BIKE.bars.half, BIKE.bars.y + 0.01, BIKE.bars.z) }, gr = { w: bw_(-BIKE.bars.half, BIKE.bars.y + 0.01, BIKE.bars.z) }; o.hands = [gl, gr]; o.tPitch = 0.42 * (1 - postK * 0.9); o.hipDy = 0;
      if (postK > 0.001) { const lbX = -6.0, lbY = 1.2, lbZ = 20.2 + 0.1; const aa = tp.a1 + 0.9; const toSat = sm(aa, aa + 0.7, t) * (1 - sm(aa + 0.9, aa + 1.5, t)); const toBox = sm(aa + 1.4, aa + 2.1, t) * (1 - sm(aa + 2.6, aa + 3.1, t)); const satW = bw_(-0.34, 0.5, -0.12); o.hands[1] = { w: [lerp(gr.w[0], lerp(satW[0], lbX + 0.12, toBox), Math.max(toSat, toBox)), lerp(gr.w[1], lerp(satW[1], lbY, toBox), Math.max(toSat, toBox)), lerp(gr.w[2], lerp(satW[2], lbZ + 0.1, toBox), Math.max(toSat, toBox))] }; o.hands[0] = { w: [lerp(gl.w[0], gl.w[0], 1), gl.w[1], gl.w[2]] }; letterOn = t > aa + 0.5 && t < aa + 2.7; o.hYaw = 0.5 * postK * sin(PI * toBox); o.tPitch = 0.2 * postK; }
      A.dismount = postK; il = { hYaw: 0, hPitch: 0, gx: 0, gy: 0 };
      // after the trip: hops off, walks back into the post office (tEnd .. tEnd + 3.5)
      if (t > tp.tEnd - 0.4) { const kk = sm(tp.tEnd - 0.4, tp.tEnd + 0.8, t); const s = bikeLocalToWorld({ ...b, pitch: 0 }, 0.4, 0, 0.1); const W = [[tp.tEnd + 0.8, s[0], s[2]], [tp.tEnd + 2.5, 13.6, 22.95], [tp.tEnd + 3.7, 13.6, 23.5]]; const tr = new Trace(posFn(W), tp.tEnd + 0.8, tp.tEnd + 3.7); const w = walkAt(tr, t); const wx = w.x, wz = w.z; const wy0 = groundY(wx, wz); const info = gaitFeet(H, P.hx, tr, w.s, w.wk, { x: wx, z: wz, yaw: w.h }, feet); const gb = gaitBody(H, w.s, w.wk);
        // blend from the saddle to the walking figure over the dismount second
        x = lerp(x, wx, kk); z = lerp(z, wz, kk); y = lerp(y, wy0, kk); yaw = lerpAng(hB, t < tp.tEnd + 0.8 ? hB : w.h, kk); for (let i = 0; i < 2; i++) { const f = feet[i]; f.x = lerp(f.x, feet[i].x, 0); } o.hands = [mixOf(o.hands[0], freeHands(P, H, info, w.wk, 1), kk, P), mixOf(o.hands[1], freeHands(P, H, info, w.wk, -1), kk, P)]; o.tPitch = (o.tPitch || 0) * (1 - kk); o.hipDy = gb.hipDy * kk; o.pYaw = gb.pYaw; o.tYaw = gb.tYaw; if (kk > 0.4) { for (let i = 0; i < 2; i++) { const f = feet[i]; if (kk > 0.95) { /* the gait fills feet below */ } } } A.walkBack = { tr, kk, info, w }; if (kk >= 0.999) {} }
    }
    // the dismounted walk uses gaitFeet feet (already written into `feet` by gaitFeet when called with the same array)
    o.feet = feet; o.look = il; o.y = y; const st = { x, z, yaw, hipDy: 0, look: il };
    if (A.walkBack && t > tp.tEnd + 0.8 && riding) { const wb = A.walkBack; gaitFeet(H, P.hx, wb.tr, wb.w.s, wb.w.wk, { x: wb.w.x, z: wb.w.z, yaw: wb.w.h }, feet); }
    commit(A, t, st, { ...o, hipDy: o.hipDy || 0 });
    // satchel on the right hip (north side while heading west), letter in the right hand
    const sp = A.person.fig.toWorld(-P.torso.rx * 1.05, P.hipY + 0.02 * H, 0.02, V3()); sat.visible = true; sat.position.set(sp.x, sp.y, sp.z); sat.rotation.set(0, yaw, -0.15); if (letterOn) { const hh = A.person.hands[1]; let1.visible = true; let1.position.set(hh.x, hh.y, hh.z); let1.rotation.set(0, yaw, 0); } else let1.visible = false; A.dismount = A.dismount || 0;
  };
  A.items = ['satchel', 'letter']; return A;
}
const mixOf = (a, b, k, P) => { if (!a) return b; if (a.w) return k < 0.6 ? a : b; return mixH(a, b, k); };

// ================================================================================== ROSA (washing line 2 -> 8 items; waves at 174)
const SLOT = (k) => -6.95 + k * 0.114; const LINE_Y = 1.28, LINE_Z = 17.2; const ORDER = [2, 5, 1, 6, 0, 7]; const EVENTS = [24, 62, 102, 142, 184, 226];
export function makeRosa(ctx) {
  const A = { id: 'rosa', name: 'Rosa', person: makeVillager('rosa', 'Rosa') }; const P = A.person.P, H = A.person.H; const items = PR.LAUNDRY.map((s) => { const g = PR.laundryItem(s); ctx.group.add(g); return g; }); const P0 = [-6.62, 17.5]; A.nHung = 2;
  const slotOfItem = [3, 4, ...ORDER]; // items 0,1 hang from the start at slots 3 and 4; items 2..7 follow ORDER[0..5]
  const itemIdx = (n) => n; // item n uses slotOfItem[n]
  const stand = (k) => [clamp(SLOT(k) + 0.14, -6.85, -6.25), 17.5];
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const yaw = PI; let ev = -1, e0 = 0; for (let i = 0; i < EVENTS.length; i++) if (t >= EVENTS[i] - 0.5 && t < EVENTS[i] + 6.2) { ev = i; e0 = EVENTS[i]; }
    // root position: stays at P0; during an event it goes to the basket spot, then to the slot's spot and back
    let pos = P0.slice(); let pegPhase = 0, pickPhase = 0, holdItem = -1;
    if (ev >= 0) { const k = ORDER[ev]; const s = stand(k); const u = t - e0; // 0-1.4 to the basket spot (-6.62,17.45) bend and take, 1.6-3.0 walk to slot spot, 3.0-5.4 hold up and peg, 5.4-6.2 back
      const bs = [-6.62, 17.46]; if (u < 1.6) pos = bs; else if (u < 3.2) { const q = sm(1.6, 3.2, u); pos = [lerp(bs[0], s[0], q), lerp(bs[1], s[1], q)]; } else if (u < 5.6) pos = s; else { const q = sm(5.6, 6.2, u); pos = [lerp(s[0], P0[0], q), lerp(s[1], P0[1], q)]; }
      pickPhase = pulse(u, 0.0, 1.8, 0.5); pegPhase = pulse(u, 2.4, 5.6, 0.6); holdItem = (u > 1.1 && u < 5.0 + 0.0) ? 2 + ev : -1; }
    const walking = ev >= 0 && ((t - e0) > 1.2 && (t - e0) < 3.3 || (t - e0) > 5.4); const w = { x: pos[0], z: pos[1] };
    const il = idleLook(tau, 'rosa', 0.6 * lf); const o = { hands: [null, null] }; const wv = pulse(t, 173.2, 176.8, 0.6);
    const feet = A.person.feet; const trFake = new Trace((tt) => { const r = A.rpos ? A.rpos(tt) : pos; return r; }, 0, 0.1);
    // idle: tidies, looks around; at the basket she bends and takes an item; at the line she reaches up (tiptoe)
    if (pickPhase > 0.01) { o.hipDy = -0.2 * pickPhase; o.tPitch = 0.5 * pickPhase; o.hands[0] = mixH(null, hand(0.5, 0.32, -0.05), pickPhase); o.hands[1] = mixH(null, hand(0.38, 0.4, 0.06), pickPhase * 0.4); }
    if (pegPhase > 0.01 && ev >= 0) { const k = ORDER[ev]; const dx = SLOT(k) - pos[0]; const lat = -dx; /* facing north: left (+l) is west */ o.hands[1] = mixH(o.hands[1], hand(clamp(-dx * -1 * -1, -0.4, 0.4) * 0 + (-dx) * 1.0, LINE_Y - 0.0, LINE_Z < pos[1] ? pos[1] - LINE_Z : 0.3), pegPhase); const gv = pos[1] - LINE_Z; o.hands[1] = mixH(o.hands[1], hand(-dx, LINE_Y - 0.0, gv), pegPhase); o.hands[0] = mixH(o.hands[0], hand(-dx + 0.12, LINE_Y - 0.12 + 0.03 * sin(tau * 8), gv), pegPhase); o.tPitch = (o.tPitch || 0) * (1 - pegPhase) - 0.05 * pegPhase; o.hPitch = 0.2 * pegPhase; o.y = groundY(pos[0], pos[1]) + 0.03 * pegPhase; }
    if (wv > 0.01) { o.hands[1] = mixH(o.hands[1], wave(P, -1, t, 1), wv); o.hYaw = 0.3 * wv; }
    if (ev < 0 && wv < 0.01) { const idlePh = (tau % 9); const dip = pulse(idlePh, 5.0, 7.4, 0.6); if (dip > 0.01) { o.hands[1] = mixH(null, hand(-0.15, 0.7, 0.28), dip); o.hands[0] = mixH(null, hand(0.15, 0.68, 0.26), dip); o.tPitch = 0.18 * dip; } }
    // feet: still, except while walking between spots (then a short Trace gait)
    let ax = pos[0], az = pos[1]; const st = { x: ax, z: az, yaw, hipDy: -0.004 * H * sin(tau * 1.7), look: il };
    if (ev >= 0) { const u = t - e0; const k = ORDER[ev]; const s = stand(k); const bs = [-6.62, 17.46]; const W = [[e0 - 0.5, bs[0], bs[1]], [e0 + 1.6, bs[0], bs[1]], [e0 + 3.2, s[0], s[1]], [e0 + 5.6, s[0], s[1]], [e0 + 6.2, P0[0], P0[1]]]; if (!A.trc || A.trcKey !== ev) { A.trc = new Trace(posFn(W), e0 - 0.5, e0 + 6.2); A.trcKey = ev; } const ww = walkAt(A.trc, t); st.x = ww.x; st.z = ww.z; o.hipDy = (o.hipDy || 0); const yawW = lerpAng(PI, ww.h, ww.wk * 0.0 + (ww.wk > 0.5 ? 0.0 : 0)); const info = gaitFeet(H, P.hx, A.trc, ww.s, ww.wk, { x: ww.x, z: ww.z, yaw: PI }, feet); o.feet = feet; if (ww.wk > 0.05 && !(o.hands[0])) o.hands[0] = freeHands(P, H, info, ww.wk, 1); }
    else if (A.hasMoved) { /* nothing */ } commit(A, t, st, o); A.vis = true;
    // laundry on the line: items 0,1 from the start; item n >= 2 appears in her hand at u 1.1 and hangs from u 4.6 on; they sway
    items.forEach((g, n) => {
      const slot = slotOfItem[n]; let hung = n < 2 ? 1 : (t >= EVENTS[n - 2] + 4.6 ? 1 : 0); const inHand = (n >= 2 && t >= EVENTS[n - 2] + 1.2 && t < EVENTS[n - 2] + 4.6); g.visible = hung > 0 || inHand;
      if (inHand) { const hh = A.person.hands[1]; g.position.set(hh.x, hh.y + 0.0, hh.z - 0.02); g.rotation.set(0, 0, 0); } else { const sw = 0.05 * sin(t * 0.9 + n * 1.7) + 0.02 * sin(t * 2.3 + n); g.position.set(SLOT(slot), LINE_Y - 0.01, LINE_Z); g.rotation.set(sw * 0.5, 0, sw); }
    });
    A.inHand = (() => { for (let i = 0; i < EVENTS.length; i++) if (t >= EVENTS[i] + 1.2 && t < EVENTS[i] + 4.6) return i; return -1; })(); A.nHung = 2 + EVENTS.filter((e) => t >= e + 4.6).length;
  };
  A.items = ['washing line (2 -> 8 items)', 'laundry basket']; return A;
}

// ================================================================================== GRANDPA TED (chops logs; pauses 173-176)
export function makeTed(ctx) {
  const A = { id: 'ted', name: 'Grandpa Ted', person: makeVillager('ted', 'Grandpa Ted') }; const P = A.person.P, H = A.person.H; const X = -12.0, Z = 17.55, yaw = PI; const ax = PR.axe(); const log = PR.logPiece(); A.ax = ax; A.log = log; A.logHeld = false; const halves = [PR.logHalf(), PR.logHalf()]; const basketLogs = []; ctx.group.add(ax, log, ...halves);
  for (let i = 0; i < 9; i++) { const m = PR.logHalf(0.06, 0.24); m.rotation.set(0, 0, 0); ctx.group.add(m); basketLogs.push(m); }
  const STUMP = [-12.0, 16.95], BASKET = [-10.9, 17.2], STACK = [-12.62, 17.35]; const CY = 6.0; A.nBasket = 0; A.cyc = 0;
  const toBody = (wx, wy, wz) => { const dx = wx - X, dz = wz - Z; return { l: dx * cos(yaw) - dz * sin(yaw), y: wy, f: dx * sin(yaw) + dz * cos(yaw) }; };
  A.upd = (t) => {
    const lf = lifeScale(t), tau = lifeClock(t); const st = standState(A, t, yaw, lf, X, Z); const pause = pulse(t, 172.8, 176.6, 0.9); const w = 1 - pause; const cyc = Math.floor(tau / CY), c = tau % CY; A.cyc = cyc; const o = { hands: [null, null] };
    const stump = toBody(STUMP[0], 0.5, STUMP[1]); const stack = toBody(STACK[0], 0.3, STACK[1]);
    // phases: 0-1.2 fetch a log (left hand to the stack, lift) ; 1.2-2.0 set it on the stump ; 2.0-3.6 swing (raise 2.0-2.6 hold, strike 2.8) ; 3.6-4.2 halves ; 4.2-5.6 toss both ; 5.6-6 reset
    const raise = (u) => ({ // axe grip hands for the swing parameter u in 0..1 (0 = raised back, 1 = struck)
      a: lerp(-0.45, 1.75, u * u * (3 - 2 * u)) });
    let axeMode = 'rest', logMode = 'none', halfMode = 'none'; let crouch = 0; let swing = 0;
    const restHand0 = hand(0.14, 0.78, 0.22), restHand1 = hand(-0.12, 0.62, 0.2);
    if (c < 1.2) { const k = sm(0, 0.7, c) * (1 - sm(1.0, 1.2, c) * 0); crouch = sin(PI * clamp(c / 1.2)) * 0.4; o.hands[0] = mixH(restHand0, hand(stack.l, 0.38, stack.f), pulse(c, 0.1, 1.1, 0.4)); o.hands[1] = hand(-0.14, 0.55, 0.2); logMode = c > 0.7 ? 'handL' : 'stack'; axeMode = 'restHold'; }
    else if (c < 2.0) { const k = sm(1.2, 2.0, c); o.hands[0] = mixH(hand(stack.l, 0.38, stack.f), hand(stump.l + 0.06, 0.66, stump.f - 0.02), k); o.hands[1] = hand(-0.14, 0.55, 0.22); logMode = c < 1.9 ? 'handL' : 'stump'; axeMode = 'restHold'; crouch = 0.2 * (1 - k); }
    else if (c < 3.6) { // swing: raise (2.0-2.7) pause (2.7-2.85) strike (2.85-3.05) rest (3.05-3.6)
      swing = c < 2.7 ? -1 + (1 - sm(2.0, 2.7, c)) * 0 + sm(2.0, 2.7, c) * 0 : 0; const up = sm(2.0, 2.7, c) * (1 - sm(2.85, 3.05, c)); const ang = lerp(0.35, -0.55, up) ; axeMode = 'swing'; swing = up; o.tPitch = lerp(0.35, -0.12, up); logMode = c < 3.0 ? 'stump' : 'split'; const handsM = lerp(0.2, 0.0, up);
      // hands: M = mid grip. raised: above and slightly behind the head; struck: forward and low
      const M = { y: lerp(0.8, 1.12, up), f: lerp(0.36, 0.1, up) }; o.hands[1] = hand(-0.02, M.y, M.f); o.hands[0] = hand(0.04, M.y - lerp(0.1, 0.08, up) - 0.1 * (1 - up), M.f + lerp(0.12, 0.0, up) * 1 + 0.06 * (1 - up)); }
    else if (c < 4.4) { axeMode = 'restHold'; halfMode = 'ground'; logMode = 'split'; const k = sm(3.6, 4.2, c); crouch = 0.3 * k; o.hands[0] = mixH(restHand0, hand(stump.l - 0.2, 0.3, stump.f - 0.05), k); o.hands[1] = mixH(restHand1, hand(0.0, 0.5, 0.3), k * 0.3); }
    else if (c < 5.6) { axeMode = 'restHold'; halfMode = 'toss'; const k = pulse(c, 4.3, 5.4, 0.35); o.hands[0] = mixH(restHand0, hand(0.3, 0.5, 0.3), k); o.hands[1] = restHand1; crouch = 0.15 * (1 - k); }
    else { axeMode = 'restHold'; }
    // the axe is held in the right hand at rest and on the shoulder during the pause
    if (pause > 0.01) { o.hands[0] = mixH(o.hands[0], hand(0.1, 0.62, 0.22), pause); o.hands[1] = mixH(o.hands[1], hand(-0.14, 0.78, 0.18), pause); o.hYaw = 0.9 * pause; o.hPitch = -0.05; crouch *= w; axeMode = pause > 0.5 ? 'rest' : axeMode; logMode = pause > 0.5 ? 'none' : logMode; }
    o.hipDy = -0.28 * crouch; o.tPitch = (o.tPitch || 0) + 0.5 * crouch; commit(A, t, st, o);
    // axe prop: from the actual hands. Grip = the right hand (butt end) with the head ahead; during the swing the axis is derived from the swing angle
    const R = A.person.hands[1], L = A.person.hands[0]; ax.visible = true; { let dx, dy, dz; if (axeMode === 'swing') { const up = swing; const a = lerp(2.0, -0.45, up); /* angle from +y toward forward: 0 = up */ const f = V3(sin(yaw), 0, cos(yaw)); const hh = lerp(1.9, -0.3, up); dx = f.x * sin(hh) * 1.0; dy = cos(hh); dz = f.z * sin(hh) * 1.0; } else if (axeMode === 'rest' ) { dx = 0.0; dy = 0.6; dz = sin(0) + 0.0; const f = V3(sin(yaw), 0, cos(yaw)); dx = -f.x * 0.2; dz = -f.z * 0.2; dy = 1; } else { const f = V3(sin(yaw), 0, cos(yaw)); dx = f.x * 0.55; dy = -0.55; dz = f.z * 0.55; }
      PR.aim(ax, dx, dy, dz, sin(yaw + PI / 2) * 0, 0, 0); ax.position.set(R.x - dx / Math.hypot(dx, dy, dz) * 0.2, R.y - dy / Math.hypot(dx, dy, dz) * 0.2, R.z - dz / Math.hypot(dx, dy, dz) * 0.2); }
    // log
    A.logHeld = logMode === 'handL'; log.visible = logMode !== 'none' && logMode !== 'split'; if (logMode === 'handL' || logMode === 'stack') { if (logMode === 'handL') log.position.set(L.x, L.y + 0.0, L.z); else log.position.set(STACK[0], 0.4, STACK[1]); log.rotation.set(0, 0, 0); } else if (logMode === 'stump') { log.position.set(STUMP[0], 0.45 + 0.13, STUMP[1]); log.rotation.set(0, 0, 0); }
    // halves: after the strike they fall to the ground beside the stump, then are tossed into the basket one after the other
    halves.forEach((h, i) => { const sd = i ? 1 : -1; h.visible = halfMode !== 'none' || (logMode === 'split' && c < 3.6); let p = [STUMP[0] + sd * 0.12, 0.45 + 0.13, STUMP[1]]; if (logMode === 'split' && c < 3.6) { const fall = sm(3.05, 3.45, c); p = [STUMP[0] + sd * (0.1 + 0.12 * fall), lerp(0.58, 0.075, fall), STUMP[1] + 0.02]; h.rotation.set(0, 0, sd * (0.3 + 1.2 * fall) * 0 + PI / 2 * fall * 0); } else if (halfMode === 'ground') { p = [STUMP[0] + sd * 0.22, 0.075, STUMP[1] + 0.02]; } else if (halfMode === 'toss') { const t0 = 4.35 + i * 0.5, u = clamp((c - t0) / 0.7); const from = [STUMP[0] + sd * 0.22, 0.075, STUMP[1]]; const to = [BASKET[0], 0.38 + 0.0, BASKET[1] + (i ? 0.05 : -0.05)]; if (c < t0) p = from; else p = [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 0.55 * sin(PI * u), lerp(from[2], to[2], u)]; if (u >= 1) h.visible = false; if (c < t0 && i === 1) h.visible = true; }
      h.position.set(...p); });
    // basket logs: one more per tossed half (cap 9, later ones land inside the basket)
    const landed = Math.floor(cyc) * 2 + (c > 4.35 + 0.7 ? 1 : 0) + (c > 4.85 + 0.7 ? 1 : 0); A.nBasket = Math.min(landed, 9); basketLogs.forEach((m, i) => { m.visible = i < A.nBasket && t > 5; m.position.set(BASKET[0] + ((i % 3) - 1) * 0.07, 0.42 + Math.floor(i / 3) * 0.06, BASKET[1] + (((i * 7) % 3) - 1) * 0.05); m.rotation.set(0.0, i * 0.8, ((i % 3) - 1) * 0.25); }); A.vis = true;
  };
  A.items = ['axe', 'logs (stack, stump, basket)']; return A;
}
