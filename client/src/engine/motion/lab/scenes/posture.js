// Motion Lab: posture scenes (sit and stand, bend and kneel, stairs, hug, hand-in-hand).
import * as THREE from 'three';
import { labActor } from '../cast.js';
import * as P from '../../v2/skills/posture.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
const box = (g, w, h, d, x, y, z, color) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); g.add(m); return m; };
const cm = (x) => x * 100;
const over = (pts, f) => pts.reduce((m, p) => Math.max(m, f(p)), 0);

// ------------------------------------------------------------------------------------------------ sit and stand
const SIT = {
  // down: [from, to], up: [from, to] in seconds; push = palms on the thighs while lowering and rising
  'sit-chair-child': { who: 'child', title: 'Chair: child sits and stands', kind: 'chair', down: [0.8, 2.3], up: [4.5, 5.7], dur: 7, push: 0 },
  'sit-bench-elderly': { who: 'elderly', title: 'Bench: elderly, slow with hands on thighs', kind: 'bench', down: [0.6, 3.0], up: [4.4, 7.0], dur: 8, push: 1 },
  'sit-stool-adult': { who: 'adult', title: 'Stool: adult sits and stands', kind: 'stool', down: [0.8, 2.6], up: [4.4, 6.0], dur: 7, push: 0 },
};
function sitScene(id, c) {
  return {
    id, title: c.title, group: 'Sit and stand', duration: c.dur, source: 'mixed',
    async build({ motion, load, lib }) {
      const A = await labActor(load, c.who); const S = P.sizes(A);
      const stool = c.kind === 'stool';
      const clipDown = stool ? 'sit_stool_down' : 'sit_chair_down', clipIdle = stool ? 'sit_stool_idle' : 'sit_chair_idle', clipUp = stool ? 'stand_up_stool' : 'stand_up_chair';
      const pelvis = P.vertexSet(A, /^(Hips|LeftUpLeg|RightUpLeg)$/, 1500), shins = P.vertexSet(A, /^(LeftLeg|RightLeg)$/, 500), soles = P.vertexSet(A, /(Foot|ToeBase)$/, 500);
      const feet = { x: S.footX * 1.15, z: 0 };
      // hips when seated: thighs near level, shins near upright
      const sitZ = -S.thighLen * 0.93;
      const clips = (t) => {
        const [d0, d1] = c.down, [u0, u1] = c.up; const lib_ = (i) => lib.get(i).duration;
        if (t < d0) return [['idle_stand_a', t, 1 - P.span(t, d0 - 0.4, d0), true], [clipDown, 0, P.span(t, d0 - 0.4, d0)]];
        if (t < d1) return [[clipDown, lib_(clipDown) * (t - d0) / (d1 - d0), 1]];
        if (t < u0) { const k = P.span(t, d1, d1 + 0.5), j = P.span(t, u0 - 0.4, u0); return [[clipDown, lib_(clipDown), (1 - k) * (1 - j)], [clipIdle, t - d1, k * (1 - j), true], [clipUp, 0, j]]; }
        const j = P.span(t, u1 - 0.1, u1 + 0.6); return [[clipUp, lib_(clipUp) * P.clamp((t - u0) / (u1 - u0)), 1 - j], ['idle_stand_a', t, j, true]];
      };
      // 0 standing, 1 seated: the pelvis goes back first, then down; rising, the reverse
      const state = (t) => {
        const [d0, d1] = c.down, [u0, u1] = c.up;
        const back = t < u0 ? P.span(t, d0, d0 + (d1 - d0) * 0.75) : 1 - P.span(t, u0 + (u1 - u0) * 0.3, u1);
        const down = t < u0 ? P.span(t, d0 + (d1 - d0) * 0.15, d1) : 1 - P.span(t, u0 + (u1 - u0) * 0.2, u1);
        const lean = t < u0 ? Math.sin(Math.PI * P.clamp((t - d0) / (d1 - d0))) : Math.sin(Math.PI * P.clamp((t - u0 + 0.2) / (u1 - u0 + 0.2)));
        return { back, down, lean };
      };
      const make = (t, seatY) => {
        const s = state(t);
        P.seated(A, { lib, S, feet, clips: clips(t), lean: (c.push ? 34 : 10) * s.lean, hips: { y: P.lerp(P.standHips(S), seatY, s.down), z: P.lerp(0, sitZ, s.back) } });
        if (c.push) { const [d0, d1] = c.down, [u0, u1] = c.up; const w = P.keys(t, [[d0 + 0.35, 0], [d0 + 1.05, 1], [d1, 1], [d1 + 0.5, 0.85], [u0, 1], [u1 - 1.2, 1], [u1 - 0.6, 0]]); if (w > 0.001) motion.solveHands(A, P.onThighs(A, S, w, 0.55)); }
        return s;
      };
      // seat height from the actor: hips at knee height, seat top = the lowest point of the seated pelvis and thighs there
      const mid = (c.down[1] + c.up[0]) / 2; const zBack = sitZ - S.thighLen * 0.75, zFront = sitZ + S.thighLen * 0.55, halfW = stool ? S.hipX + S.thighR * 1.4 : S.hipX + S.thighR * 2.6;
      const inSeat = (p) => p.z >= zBack && p.z <= zFront && Math.abs(p.x) <= halfW;
      make(mid, S.kneeY); const butt = S.kneeY - Math.min(...pelvis().filter(inSeat).map((p) => p.y));
      const seatTop = S.kneeY - butt; const hipSeat = S.kneeY; const thick = Math.min(0.04, seatTop * 0.3);
      const props = new THREE.Group(); const wood = 0xd9b68a;
      box(props, halfW * 2, thick, zFront - zBack, 0, seatTop - thick / 2, (zBack + zFront) / 2, wood);
      for (const sx of [-1, 1]) for (const z of [zBack + 0.02, zFront - 0.02]) box(props, 0.025, seatTop - thick, 0.025, sx * (halfW - 0.02), (seatTop - thick) / 2, z, wood);
      if (c.kind !== 'stool') box(props, halfW * 2, S.hipY * 0.8, 0.02, 0, seatTop + S.hipY * 0.4, zBack - 0.01, wood);
      return {
        actors: [A], props, seatTop,
        pose(t) { make(t, hipSeat); },
        checks() {
          const t = this.t; const pv = pelvis(); const low = Math.min(...pv.filter(inSeat).map((p) => p.y));
          const seated = t >= c.down[1] && t <= c.up[0];
          const out = [
            { name: 'seat penetration', value: cm(over([...pv, ...shins()], (p) => (inSeat(p) ? seatTop - p.y : 0))), limit: 1.5, unit: 'cm' },
            { name: 'foot drift', value: cm(Math.max(...['Left', 'Right'].map((s, i) => A.pos(`${s}Foot`).distanceTo(V(i ? -feet.x : feet.x, S.ankleY, feet.z))))), limit: 0.6, unit: 'cm' },
            { name: 'sole under floor', value: cm(over(soles(), (p) => -p.y)), limit: 1, unit: 'cm' },
          ];
          if (c.push && ((t >= c.down[0] + 1.05 && t <= c.down[1]) || (t >= c.up[0] && t <= c.up[1] - 1.2))) out.push({ name: 'push hand off thigh', value: cm(Math.max(...P.onThighs(A, S, 1, 0.55).map((j) => motionPalm(A, j.side).distanceTo(j.p)))), limit: 2.5, unit: 'cm' });
          if (seated) out.push({ name: 'hips on seat', value: cm(Math.abs(low - seatTop)), limit: 1.5, unit: 'cm' });
          return out;
        },
        focus: () => ({ x: 0, z: sitZ / 2, height: S.shoulderY + 0.2 }),
      };
    },
  };
}

// ------------------------------------------------------------------------------------------------ floor
function floorScene(who) {
  const slow = who === 'elderly'; const down = slow ? [0.5, 3.0] : [0.6, 2.1], up = slow ? [4.2, 7.4] : [4.0, 5.8];
  return {
    id: `sit-floor-${who}`, title: `Floor: ${who} sits down and gets up${slow ? ' pushing off with the hands' : ''}`, group: 'Sit and stand', duration: slow ? 8 : 6.5, source: 'mixed',
    async build({ motion, load, lib }) {
      const A = await labActor(load, who); const S = P.sizes(A);
      const pelvis = P.vertexSet(A, /^(Hips|LeftUpLeg|RightUpLeg)$/, 1500), soles = P.vertexSet(A, /(Foot|ToeBase)$/, 500), trunk = P.vertexSet(A, /^(Spine|Spine1|Spine2|LeftLeg|RightLeg)$/, 700);
      const feet = { x: S.footX * 1.3, z: 0 }; const legLen = S.thighLen + S.shinLen; const sitZ = -legLen * 0.6;
      const [d0, d1] = down, [u0, u1] = up; const up_ = lib.get('r60_get_up_floor').duration, dn = lib.get('sit_chair_down').duration;
      const clips = (t) => {
        if (t < d0) return [['idle_stand_a', t, 1, true]];
        if (t < d1) { const k = P.span(t, d0, d0 + 0.4), j = P.span(t, d1 - 0.5, d1); return [['idle_stand_a', t, 1 - k, true], ['sit_chair_down', dn * P.clamp((t - d0) / (d1 - d0)), k * (1 - j)], ['sit_floor_idle', 0, k * j, true]]; }
        const lean = P.span(t, u0 - 0.2, u0 + (u1 - u0) * 0.3), rise = P.span(t, u0 + (u1 - u0) * 0.3, u0 + (u1 - u0) * 0.5), end = P.span(t, u1 - 0.2, u1 + 0.5);
        const cu = up_ * P.clamp((t - u0 - (u1 - u0) * 0.4) / ((u1 - u0) * 0.6));
        return [['sit_floor_idle', t - d1, (1 - lean), true], ['r60_get_up_floor', cu, lean * (1 - end) * Math.max(0.001, rise || 1)], ['idle_stand_a', t, lean * end, true]];
      };
      // pelvis path, hips joint [height (0 floor sit .. 1 standing), back (0 over feet .. 1 full)]
      const hipsAt = (t, floorY) => {
        const top = P.standHips(S); const squatY = P.lerp(floorY, top, 0.33);
        if (t < d1) { const a = P.clamp((t - d0) / (d1 - d0)); return { y: P.keys(a, [[0, top], [0.55, squatY], [1, floorY]]), z: P.keys(a, [[0, 0], [0.55, sitZ * 0.55], [1, sitZ]]) }; }
        const a = P.clamp((t - u0) / (u1 - u0)); return { y: P.keys(a, [[0, floorY], [0.22, floorY], [0.55, squatY], [1, top]]), z: P.keys(a, [[0, sitZ], [0.3, sitZ * 0.75], [0.6, sitZ * 0.3], [1, 0]]) };
      };
      const leanAt = (t) => (t < d1 ? P.keys((t - d0) / (d1 - d0), [[0, 0], [0.5, 22], [1, 4]]) : P.keys((t - u0) / (u1 - u0), [[0, 4], [0.25, slow ? 68 : 30], [0.48, slow ? 68 : 25], [0.72, 22], [1, 0]]));
      // palms on the floor in front while the weight comes over the feet (elderly)
      const handW = (t) => (slow ? P.keys((t - u0) / (u1 - u0), [[0.05, 0], [0.25, 1], [0.4, 1], [0.57, 0]]) : 0);
      let handZ = 0;
      const make = (t, floorY) => {
        const h = hipsAt(t, floorY); P.seated(A, { lib, S, feet, clips: clips(t), lean: leanAt(t), hips: h, out: 0.3, levelHips: true });
        const w = handW(t);
        if (w > 0.001) motion.solveHands(A, [['Left', 1], ['Right', -1]].map(([side, m]) => ({ side, p: V(m * (S.shoulderX + 0.11), 0.012, handZ), n: V(0, -1, 0), f: V(m * 0.15, 0, 1).normalize(), w, curl: 0.1, elbowOut: 0.4 })));
      };
      // the hands go to the floor under the leaning shoulders
      { const t = u0 + (u1 - u0) * 0.36; make(t, S.thighR * 0.8); handZ = A.pos('LeftArm').z + 0.015; }
      let floorY = S.thighR; for (let i = 0; i < 2; i++) { make((d1 + u0) / 2, floorY); floorY -= Math.min(...pelvis().map((p) => p.y)); }
      const props = new THREE.Group(); box(props, 1.6, 0.01, 1.6, 0, -0.005, 0, 0xcfe0b8);
      return {
        actors: [A], props,
        pose(t) { make(t, floorY); },
        checks() {
          const t = this.t; const pv = pelvis(); const low = Math.min(...pv.map((p) => p.y));
          const out = [
            { name: 'body under floor', value: cm(over([...pv, ...trunk()], (p) => -p.y)), limit: 1.5, unit: 'cm' },
            { name: 'foot drift', value: cm(Math.max(...['Left', 'Right'].map((s, i) => A.pos(`${s}Foot`).distanceTo(V(i ? -feet.x : feet.x, S.ankleY, feet.z))))), limit: 0.6, unit: 'cm' },
            { name: 'sole under floor', value: cm(over(soles(), (p) => -p.y)), limit: 1, unit: 'cm' },
          ];
          if (t >= d1 && t <= u0) out.push({ name: 'bottom on floor', value: cm(Math.abs(low)), limit: 1.5, unit: 'cm' });
          if (handW(t) >= 0.99) out.push({ name: 'push hand gap', value: cm(Math.max(...['Left', 'Right'].map((s, i) => motionPalm(A, s).distanceTo(V((i ? -1 : 1) * (S.shoulderX + 0.11), 0.012, handZ))))), limit: 2.5, unit: 'cm' });
          return out;
        },
        focus: () => ({ x: 0, z: sitZ / 2, height: S.shoulderY + 0.2 }),
      };
    },
  };
}

// ------------------------------------------------------------------------------------------------ bend, squat, kneel
function pickScene(id, who, title, clip, dur) {
  return {
    id, title, group: 'Bend and kneel', duration: dur, source: 'mixed',
    async build({ load, lib }) {
      const A = await labActor(load, who); const S = P.sizes(A); const c = lib.get(clip); const t0 = 1; const rate = c.duration / (dur - 2);
      const soles = P.vertexSet(A, /(Foot|ToeBase)$/, 500), legs = P.vertexSet(A, /^(LeftLeg|RightLeg|LeftUpLeg|RightUpLeg|Hips)$/, 900);
      const feet = { x: S.footX * 1.5, z: 0 }; const L = S.hipY; 
      const uOf = (t) => P.clamp((t - t0) * rate, 0, c.duration);
      const hipsTrack = (u) => { const f = c.frameAt(u), i = Math.floor(f), j = Math.min(c.frames - 1, i + 1), k = f - i; return [0, 1, 2].map((x) => P.lerp(c.hips[i][x], c.hips[j][x], k)); };
      const make = (t) => {
        const u = uOf(t); A.place(V(), 0); const k = P.span(t, t0 - 0.4, t0), e = P.span(t, dur - 1, dur - 0.5);
        P.capture(A, lib, [['idle_stand_a', t, (1 - k) + e, true], [clip, u, k * (1 - e)]]);
        const d = hipsTrack(u); const w = k * (1 - e);
        // a flat-footed reach needs the hips behind the heels, the more the lower they go
        const y = Math.max(S.hipY * 0.5, Math.min(P.standHips(S), A.restPos.Hips.y + d[1] * L * w)); const depth = P.standHips(S) - y;
        P.setBone(A, 'Hips', V(d[0] * L * 0.3 * w, y, d[2] * L * w - depth * 0.55));
        const at = [['Left', V(feet.x, S.ankleY, 0)], ['Right', V(-feet.x, S.ankleY, 0)]]; P.reachHips(A, at); for (const [s, p] of at) P.leg(A, s, p, 0, 0, 0.35);
      };
      // the object is put where the captured reaching hand actually goes (move the prop, not the arm)
      let best = { y: 1e9 }; for (let t = t0; t <= dur - 1; t += 1 / 15) { make(t); for (const s of ['Left', 'Right']) { const p = A.pos(`${s}HandIndex1`); if (p.y < best.y) best = { y: p.y, p, t, s }; } }
      make(best.t); const grab = motionPalm(A, best.s); const size = Math.max(0.02, Math.min(0.2, grab.y * 2));
      const props = new THREE.Group(); const obj = box(props, size * 0.8, size * 0.8, size * 0.8, grab.x, size * 0.4, grab.z, 0xf2a0a0);
      const home = obj.position.clone();
      return {
        actors: [A], props,
        pose(t) { make(t); if (t >= best.t) obj.position.copy(motionPalm(A, best.s)); else obj.position.copy(home); obj.updateMatrixWorld(true); },
        checks() {
          const t = this.t; const out = [
            { name: 'foot drift', value: cm(Math.max(...['Left', 'Right'].map((s, i) => A.pos(`${s}Foot`).distanceTo(V(i ? -feet.x : feet.x, S.ankleY, 0))))), limit: 0.6, unit: 'cm' },
            { name: 'under floor', value: cm(over([...soles(), ...legs()], (p) => -p.y)), limit: 1, unit: 'cm' },
          ];
          if (Math.abs(t - best.t) < 0.05) out.push({ name: 'hand to object', value: cm(Math.max(0, motionPalm(A, best.s).distanceTo(home) - size * 0.5)), limit: 3, unit: 'cm' });
          return out;
        },
        focus: () => ({ x: 0, z: 0.1, height: S.shoulderY + 0.2 }),
      };
    },
  };
}
const motionPalm = (A, side) => A.b[`${side}Hand`].localToWorld(A.palm[side].at.clone());

function kneelScene(who) {
  return {
    id: `kneel-${who}`, title: `Kneeling on one knee: ${who}`, group: 'Bend and kneel', duration: 6.5, source: 'mixed',
    async build({ load, lib }) {
      const A = await labActor(load, who); const S = P.sizes(A); const c = lib.get('kneel_down'); const kneeR = S.thighR * 0.8;
      const all = P.vertexSet(A, /(Foot|ToeBase|Leg|Hips)$/, 1400);
      const kAt = (t) => P.keys(t, [[0.8, 0], [2.4, 1], [4.0, 1], [5.6, 0]]);
      const make = (t) => {
        const k = kAt(t); A.place(V(), 0); P.capture(A, lib, [['idle_stand_a', t, 1 - k, true], ['kneel_down', c.duration * k * 0.8, k]]);
        P.halfKneel(A, S, k, { kneeR });
      };
      const props = new THREE.Group(); box(props, 1.4, 0.01, 1.4, 0, -0.005, 0, 0xcfe0b8);
      return {
        actors: [A], props,
        pose: make,
        checks() {
          const t = this.t; const front = V(S.footX, S.ankleY, S.thighLen * 0.85); const out = [{ name: 'under floor', value: cm(over(all(), (p) => -p.y)), limit: 1.5, unit: 'cm' }];
          if (kAt(t) > 0.999) out.push({ name: 'knee height off floor', value: cm(Math.abs(A.pos('RightLeg').y - kneeR)), limit: 1, unit: 'cm' }, { name: 'front foot drift', value: cm(A.pos('LeftFoot').distanceTo(front)), limit: 0.6, unit: 'cm' });
          return out;
        },
        focus: () => ({ x: 0, z: 0, height: S.shoulderY + 0.2 }),
      };
    },
  };
}

// ------------------------------------------------------------------------------------------------ stairs
function stairScene(id, who, title, { dir, alternate, rail, steps, each }) {
  const start = 0.6; const moves = P.stepPlan(steps, dir, alternate); const duration = Math.min(8, start + moves.length * each + 0.6);
  return {
    id, title, group: 'Stairs', duration, source: 'hand-built',
    async build({ motion, load, lib }) {
      const A = await labActor(load, who); const S = P.sizes(A); const st = P.makeStairs(S, { steps });
      const soles = { Left: P.vertexSet(A, /^Left(Foot|ToeBase)$/, 350), Right: P.vertexSet(A, /^Right(Foot|ToeBase)$/, 350) }, shins = P.vertexSet(A, /^(LeftLeg|RightLeg)$/, 500);
      const heading = dir > 0 ? 0 : Math.PI;
      const side = (s) => (s === 'Left' ? 1 : -1) * (dir > 0 ? 1 : -1) * S.footX * 1.1; // facing down, the body's left is world -x
      const railSide = 'Left', railX = (dir > 0 ? 1 : -1) * (S.shoulderX + S.arm * 0.22), railH = P.lerp(S.hipY, S.shoulderY, 0.3);
      const railY = (z) => P.clamp((z - (st.z0 - st.tread)) / st.tread, 0, steps) * st.rise + railH;
      const toddler = who === 'toddler';
      const stateAt = (t) => P.stairState(S, st, moves, dir, t, start, each, st.rise * 0.35 + 0.01);
      // the rail hand stays put while a foot is in the air and regrips between steps
      const handAt = (t) => { const k = Math.floor((t - start) / each), u = (t - start) / each - k; const anchor = (i) => stateAt(start + Math.min(Math.max(i, 0), moves.length) * each).pelvis.z + dir * S.arm * 0.4; if (t < start) return anchor(0); return P.lerp(anchor(k), anchor(k + 1), P.span(u, 0.82, 1.08)); };
      const mark = (s, f) => V(side(f), s.feet[f].y + S.ankleY, s.feet[f].z);
      let used = {};
      const make = (t) => {
        const s = stateAt(t); A.place(V(0, 0, 0), heading);
        P.capture(A, lib, [['idle_stand_a', t, 1, true]]);
        const crouch = S.hipY * (toddler ? 0.03 : 0.015) + st.rise * 0.3;
        P.setBone(A, 'Hips', V(s.pelvis.x * (dir > 0 ? 1 : -1), s.pelvis.y + P.standHips(S) - crouch, s.pelvis.z));
        const lean = dir > 0 ? 9 : 4; A.turn('Spine', lean * P.D * 0.6); A.turn('Spine1', lean * P.D * 0.4); A.turn('Neck', (dir > 0 ? -lean * 0.4 : 8) * P.D);
        if (toddler) A.turn('Spine', 0, 0, -s.pelvis.x / S.footX * 4 * P.D);
        // the pelvis gives way to the feet that carry weight; the leaving foot peels off
        P.reachHips(A, ['Left', 'Right'].filter((f) => !s.feet[f].air).map((f) => [f, mark(s, f)]));
        used = {};
        for (const f of ['Left', 'Right']) {
          if (!s.feet[f].air) { used[f] = P.rollingLeg(A, f, mark(s, f), heading); continue; }
          used[f] = P.withinReach(A, f, mark(s, f)); P.leg(A, f, used[f], heading, 0, 0.12, 0.6 * Math.sin(Math.PI * s.feet[f].s), 0.5, true);
        }
        if (!rail) { const sw = Math.sin(Math.PI * s.u) * (s.move ? (s.move.side === 'Left' ? 1 : -1) : 0); A.turn('LeftArm', sw * 12 * P.D); A.turn('RightArm', -sw * 12 * P.D); }
        else { const z = handAt(t); motion.solveHands(A, [{ side: railSide, p: V(railX, railY(z) + 0.012, z), n: V(0, -1, 0), f: V(0, dir * st.rise / st.tread, dir).normalize(), w: 1, curl: 0.55, elbowOut: 0.2 }]); }
        return s;
      };
      const props = new THREE.Group(); const zEnd = st.edge(steps) + st.tread * 3;
      box(props, st.width, 0.01, st.tread * 4, 0, -0.005, st.z0 - st.tread * 2, 0xcfe0b8);
      for (let i = 1; i <= steps; i++) { const z0 = st.edge(i), z1 = i === steps ? zEnd : st.edge(i + 1); box(props, st.width, i * st.rise, z1 - z0, 0, i * st.rise / 2, (z0 + z1) / 2, i % 2 ? 0xe8d5b0 : 0xdcc59a); }
      if (rail) {
        const pts = [st.z0 - st.tread * 3, st.z0 - st.tread, st.z0 + (steps - 1) * st.tread, zEnd - st.tread];
        for (let i = 0; i + 1 < pts.length; i++) { const a = V(railX, railY(pts[i]) - 0.01, pts[i]), b = V(railX, railY(pts[i + 1]) - 0.01, pts[i + 1]); const m = box(props, 0.02, 0.02, a.distanceTo(b), 0, 0, 0, 0xb98a5a); m.position.copy(a).lerp(b, 0.5); m.lookAt(b); }
        for (const z of pts) box(props, 0.016, railH - 0.02, 0.016, railX, railY(z) - railH / 2 - 0.01, z, 0xb98a5a);
      }
      const under = (p) => st.height(p.z) - p.y;
      return {
        actors: [A], props, stairs: st,
        pose: make,
        checks() {
          const t = this.t; const s = stateAt(t); const out = [];
          let foot = 0, miss = 0, onTread = 0;
          for (const f of ['Left', 'Right']) {
            const v = soles[f](); foot = Math.max(foot, over(v, under)); miss = Math.max(miss, A.pos(`${f}Foot`).distanceTo(used[f]));
            if (!s.feet[f].air) onTread = Math.max(onTread, Math.abs(Math.min(...v.map((p) => p.y)) - s.feet[f].y));
          }
          out.push({ name: 'foot through step', value: cm(foot), limit: 1, unit: 'cm' }, { name: 'shin through step', value: cm(over(shins(), under)), limit: 1, unit: 'cm' },
            { name: 'foot off its mark', value: cm(miss), limit: 0.8, unit: 'cm' }, { name: 'planted foot off tread', value: cm(onTread), limit: 1, unit: 'cm' });
          if (s.move && s.u > 0.3 && s.u < 0.68) { const other = s.move.side === 'Left' ? 'Right' : 'Left'; out.push({ name: 'weight off stance foot', value: cm(Math.hypot(A.pos('Hips').x - A.pos(`${other}Foot`).x, A.pos('Hips').z - A.pos(`${other}Foot`).z)), limit: cm(S.footX * 0.7 + S.heel), unit: 'cm' }); }
          if (rail) { const z = handAt(t); out.push({ name: 'hand off rail', value: cm(motionPalm(A, railSide).distanceTo(V(railX, railY(z) + 0.012, z))), limit: 2, unit: 'cm' }); }
          return out;
        },
        focus: (t) => ({ x: 0, z: stateAt(t ?? 0).pelvis.z, height: S.shoulderY + steps * st.rise + 0.2 }),
      };
    },
  };
}

// ------------------------------------------------------------------------------------------------ hug
// layout of the hug (found by searching the overlap measure, not by eye)
export const HUG = { x: 0.396, gap: 0.147, tiltA: 6.4, tiltC: 6.7, handUp: -0.044, elbowA: -0.376, elbowC: 0.5, lean: -3.2,
  // per arm (child L, child R, adult L, adult R): palm offset x, y, z; elbow direction offset x, y, z; how wide the arm swings out on its way
  arm: [[0.081, 0.006, 0.042, 0.308, 0.06, -1.063, 0], [0.1, -0.036, 0.025, 0.722, -0.334, -0.737, 0.056], [-0.097, -0.1, 0.093, -0.763, -0.872, 0, 0], [-0.1, -0.044, 0.035, 0.94, 0.962, -0.527, 0.037]] };
/** bring a palm to p with the elbow going toward `pole`; weight w from the arm's own pose */
function wrapArm(A, side, p, n, f, pole, w, out) {
  const hand = A.b[`${side}Hand`]; const def = A.palm[side]; const el = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize();
  const basis = (a, b) => new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b));
  const fw = f.clone().normalize(), nw = n.clone().addScaledVector(fw, -n.dot(fw)).normalize();
  const want = new THREE.Quaternion().setFromRotationMatrix(basis(fw, nw).multiply(basis(def.f, def.n).transpose()));
  const from = motionPalm(A, side); const target = from.clone().lerp(p, w).addScaledVector(A.dir(side === 'Left' ? 1 : -1, 0, 0), out * Math.sin(Math.PI * w)); const pl = el.lerp(pole.clone().normalize(), w);
  let wrist = target.clone().sub(from.clone().sub(A.pos(`${side}Hand`)));
  for (let i = 0; i < 4; i++) {
    A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, pl);
    P.setWorldQ(hand, hand.getWorldQuaternion(new THREE.Quaternion()).slerp(want, i ? w : 0));
    wrist.add(target.clone().sub(motionPalm(A, side)));
  }
}
const hug = {
  id: 'hug-adult-child', title: 'Hug: adult kneels, child puts arms around', group: 'Together', duration: 7.5, source: 'mixed',
  async build({ motion, load, lib }) {
    const A = await labActor(load, 'adult'), C = await labActor(load, 'child'); const S = P.sizes(A); P.sizes(C);
    const capA = P.capsules(A), capC = P.capsules(C); const c = lib.get('kneel_down');
    const rA = Object.fromEntries((A.place(V(), 0), capA()).map((k) => [k.name, k.r])), rC = Object.fromEntries((C.place(V(), 0), capC()).map((k) => [k.name, k.r]));
    const kAt = (t) => P.keys(t, [[0.5, 0], [2.0, 1], [5.9, 1], [7.3, 0]]);
    const armW = (t) => P.keys(t, [[2.7, 0], [3.7, 1], [4.7, 1], [5.4, 0]]);
    const approach = (t) => P.keys(t, [[1.6, 0], [3.1, 1], [5.0, 1], [6.1, 0]]);
    let meetZ = 0.45;
    const make = (t) => {
      const k = kAt(t), w = armW(t), a = approach(t);
      A.place(V(), 0); P.capture(A, lib, [['idle_stand_a', t, 1 - k, true], ['kneel_down', c.duration * k * 0.6, k]]);
      P.halfKneel(A, S, k, { hipsZ: 0, kneeR: S.thighR * 0.8 });
      // the trunk comes up from the kneel capture; the two heads pass side by side
      A.turn('Spine', HUG.lean * P.D * k); A.turn('Neck', -6 * P.D * k, -14 * P.D * a, HUG.tiltA * P.D * a); A.turn('Head', 0, -10 * P.D * a, HUG.tiltA * 0.7 * P.D * a);
      A.holder.updateMatrixWorld(true);
      const x = HUG.x; const cz = P.lerp(meetZ + 0.35, meetZ, a); C.place(V(x, 0, cz), Math.PI);
      P.capture(C, lib, [['idle_stand_a', t + 1.3, 1, true]]);
      const home = C.restPos; P.setBone(C, 'Hips', V(x, home.Hips.y * 0.985, cz));
      const feet = [['Left', 1], ['Right', -1]].map(([s, m]) => [s, V(x - m * Math.abs(home[`${s}Foot`].x), home[`${s}Foot`].y, cz)]);
      // the child walks in and out: the feet take turns
      const walking = (t > 1.6 && t < 3.1) || (t > 5.0 && t < 6.1); const ph = t < 4 ? (t - 1.6) / 0.5 : (t - 5.0) / 0.37;
      for (let i = 0; i < 2; i++) { const [s, p] = feet[i]; if (walking) p.y += Math.max(0, Math.sin(Math.PI * (ph + i))) * 0.025; }
      P.reachHips(C, feet); for (const [s, p] of feet) P.leg(C, s, p, Math.PI);
      C.turn('Spine', 6 * P.D * w); C.turn('Neck', 0, -18 * P.D * a, HUG.tiltC * P.D * a); C.turn('Head', 0, -8 * P.D * a, HUG.tiltC * 0.6 * P.D * a);
      C.holder.updateMatrixWorld(true);
      if (w > 0.001) {
        const T = targets();
        T.forEach(([who, side, q], i) => wrapArm(who, side, q.p, q.n, q.f, q.pole, w, HUG.arm[i][6]));
        A.holder.updateMatrixWorld(true); C.holder.updateMatrixWorld(true);
      }
    };
    // child: arms round the adult's neck and shoulder. adult: arms round the child's back.
    const targets = () => {
      const an = A.pos('Neck'), sh = A.pos('LeftArm'), cs = C.pos('Spine1');
      const list = [
        [C, 'Left', { p: V(sh.x + 0.03, sh.y + rA['Left upper arm'] + 0.005 + HUG.handUp, sh.z - 0.02), n: V(0, -1, 0), f: V(-0.3, 0, -1), pole: V(1, HUG.elbowC, 0.2) }],
        [C, 'Right', { p: V(an.x + rA.neck * 0.4, an.y + HUG.handUp, an.z - rA.neck - 0.02), n: V(0, 0, 1), f: V(-1, 0, -0.2), pole: V(-0.6, HUG.elbowC, -0.6) }],
        [A, 'Left', { p: V(cs.x + rC.chest * 0.3, cs.y + 0.03, cs.z + rC.chest + 0.006), n: V(0, 0, -1), f: V(-1, 0.05, 0), pole: V(1, HUG.elbowA, 0) }],
        [A, 'Right', { p: V(cs.x - rC.chest * 0.4, cs.y - 0.07, cs.z + rC.chest * 0.9), n: V(0.3, 0, -1), f: V(1, 0.1, 0.3), pole: V(-0.3, -0.6 + HUG.elbowA, 0.6) }],
      ];
      list.forEach(([, , q], i) => { const o = HUG.arm[i]; q.p.add(V(o[0], o[1], o[2])); q.pole.add(V(o[3], o[4], o[5])); });
      return list;
    };
    // the child stops where the chests just meet
    const settle = () => { make(3.2); meetZ = A.pos('Spine2').z + HUG.gap; };
    settle();
    return {
      actors: [A, C], settle, capA, capC,
      pose: make,
      checks() {
        const t = this.t; const o = P.overlap(capA(), capC()); const out = [{ name: 'body through body', value: cm(o.depth), limit: 2.5, unit: 'cm' }];
        if (armW(t) > 0.999) {
          const miss = (who) => cm(Math.max(...targets().filter((q) => q[0] === who).map(([, s, q]) => motionPalm(who, s).distanceTo(q.p))));
          out.push({ name: 'child hands off mark', value: miss(C), limit: 4, unit: 'cm' }, { name: 'adult hands off mark', value: miss(A), limit: 4, unit: 'cm' });
        }
        return out;
      },
      focus: () => ({ x: 0.1, z: 0.3, height: 1.4 }),
    };
  },
};

// ------------------------------------------------------------------------------------------------ hand in hand
function holdScene(small, dist) {
  return {
    id: `hand-walk-${small}`, title: `Hand in hand: adult and ${small}`, group: 'Together', duration: 7.5, source: 'mixed',
    async build({ motion, load, lib }) {
      const A = await labActor(load, 'adult'), C = await labActor(load, small); const SA = P.sizes(A), SC = P.sizes(C);
      const sep = SA.shoulderX + SC.shoulderX + SC.arm * 0.4 + 0.027;
      // one route and one arrival time for both: each walker's speed factor is found from a first bake
      const people = (vk) => [
        { name: 'adult', profile: 'adult', actor: A, start: [0, 0, 0], events: [{ walk: 1, to: [[0, dist]], vk: vk.adult }] },
        { name: small, profile: small, actor: C, start: [-sep, 0, 0], events: [{ walk: 1, to: [[-sep, dist]], vk: vk.small }] },
      ];
      const vk = { adult: 1, small: 1 }; let cast;
      for (let i = 0; i < 3; i++) {
        cast = new motion.MotionCast({ lib, end: this.duration + 1, people: people(vk) }).bake();
        const d = ['adult', small].map((n) => { const w = cast.lab.report[n].walks[0]; return w.to - w.from; });
        const goal = P.clamp(dist / 0.42, Math.min(...d), 5.5); vk.adult *= d[0] / goal; vk.small *= d[1] / goal;
      }
      // the hands meet where both arms reach: below the small one's shoulder, between the two bodies
      const meet = () => {
        const a = A.pos('RightArm'), c = C.pos('LeftArm'); const y = Math.max(a.y - SA.arm * 0.93, c.y - SC.arm * 0.45);
        const p = V(P.lerp(c.x, a.x, 0.45), y, (a.z + c.z) / 2 + 0.02);
        for (let i = 0; i < 12; i++) for (const [sh, r] of [[a, SA.arm * 0.9], [c, SC.arm * 0.68]]) if (p.distanceTo(sh) > r) p.sub(sh).setLength(r).add(sh);
        return p;
      };
      const make = (t) => {
        cast.pose(t); A.holder.updateMatrixWorld(true); C.holder.updateMatrixWorld(true);
        const p = meet(); const n = V(1, -0.45, 0).normalize(); // small hand lies under, palm up and in; adult palm down and out
        motion.solveHands(A, [{ side: 'Right', p: p.clone().addScaledVector(n, -0.003), n: n.clone(), f: V(0, -1, 0.25).normalize(), w: 1, curl: 0.55, kind: 'hold' }]);
        motion.solveHands(C, [{ side: 'Left', p: motionPalm(A, 'Right'), n: n.clone().negate(), f: V(-0.3, -0.5, 0.8).normalize(), w: 1, curl: 0.55, kind: 'hold' }]);
        // the taller hand comes the last bit to where the small one could get to
        motion.solveHands(A, [{ side: 'Right', p: motionPalm(C, 'Left'), n: n.clone(), f: V(0, -1, 0.25).normalize(), w: 1, curl: 0.55, kind: 'hold' }]);
      };
      const stances = [];
      for (const [name, B] of [['adult', A], [small, C]]) { const T = cast.lab.B[name]; for (const s of ['Left', 'Right']) T.stances[s].forEach(([a, b], i) => { if (!T.stancePiv?.[s]?.[i] && b - a >= 6) stances.push({ B, s, a: (a + 2) / motion.FPS, b: (b - 2) / motion.FPS }); }); }
      for (const q of stances) { make(q.a); q.p = q.B.pos(`${q.s}Foot`); }
      const capA = P.capsules(A), capC = P.capsules(C);
      return {
        actors: [A, C], cast,
        pose: make,
        checks() {
          const t = this.t; let drift = 0; for (const q of stances) if (t >= q.a && t <= q.b) { const p = q.B.pos(`${q.s}Foot`); drift = Math.max(drift, Math.hypot(p.x - q.p.x, p.z - q.p.z)); }
          return [
            { name: 'hand gap', value: cm(motionPalm(A, 'Right').distanceTo(motionPalm(C, 'Left'))), limit: 1.5, unit: 'cm' },
            { name: 'walkers apart along path', value: cm(Math.abs(A.holder.position.z - C.holder.position.z)), limit: cm(SC.arm * 0.6), unit: 'cm' },
            { name: 'body through body', value: cm(P.overlap(capA().filter((k) => !/Right (fore|upper)/.test(k.name)), capC().filter((k) => !/Left (fore|upper)/.test(k.name))).depth), limit: 1.5, unit: 'cm' },
            { name: 'planted foot drift', value: cm(drift), limit: 1.5, unit: 'cm' },
          ];
        },
        focus: () => ({ x: -sep / 2, z: A.holder.position.z, height: 1.5 }),
      };
    },
  };
}

// the runner calls checks(t) after pose(t): keep the time for checks
const timed = (scene) => { const build = scene.build; return { ...scene, async build(env) { const sc = await build.call(this, env); const pose = sc.pose, checks = sc.checks; sc.pose = (t) => { sc.t = t; pose(t); for (const A of sc.actors) A.holder.updateMatrixWorld(true); }; sc.checks = (t) => checks.call({ t: t ?? sc.t }); return sc; } }; };

export default [
  ...Object.entries(SIT).map(([id, c]) => sitScene(id, c)),
  floorScene('child'), floorScene('elderly'),
  pickScene('bend-pick-adult', 'adult', 'Bending to pick up: adult', 'bend_pick_up', 6),
  pickScene('squat-pick-child', 'child', 'Squatting to pick up: child', 'squat_pick_up', 5.5),
  kneelScene('adult'),
  stairScene('stairs-up-child', 'child', 'Stairs up: child, alternate feet', { dir: 1, alternate: true, rail: false, steps: 4, each: 1.1 }),
  stairScene('stairs-up-toddler', 'toddler', 'Stairs up: toddler holds the rail, same foot leads', { dir: 1, alternate: false, rail: true, steps: 3, each: 1.05 }),
  stairScene('stairs-down-adult', 'adult', 'Stairs down: adult, alternate feet', { dir: -1, alternate: true, rail: false, steps: 4, each: 1.0 }),
  stairScene('stairs-down-elderly', 'elderly', 'Stairs down: elderly with the rail, same foot leads', { dir: -1, alternate: false, rail: true, steps: 3, each: 1.1 }),
  hug,
  holdScene('child', 2.0), holdScene('toddler', 1.4),
].map(timed);
