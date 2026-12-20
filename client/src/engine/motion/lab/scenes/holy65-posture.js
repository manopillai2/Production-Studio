// Motion Lab, ep 65: kneel, sit, squat, step, tiptoe, half kneel with a reach. Cast: the ep 65 GLBs.
import * as THREE from 'three';
import { actor65, CAST65 } from '../../v2/skills/holy65cast.js';
import * as H from '../../v2/skills/holy65posture.js';
import * as C from '../../v2/skills/holy65check.js';
import { carry, palmAt } from '../../v2/skills/holy65contact.js';
import { gestureJobs } from '../../v2/skills/holy65gesture.js';
import { fingers } from '../../v2/skills/holy65hands.js';
import * as P from '../../v2/skills/posture.js';

const { cm, V, ramp, hump } = C;
const focusOf = (A) => () => ({ x: 0, z: 0, height: A.height + 0.2 });

/** feet drift from their marks, for the planted-feet skills */
const drift = (A, S, k = 1) => cm(Math.max(...['Left', 'Right'].map((s, i) => A.pos(`${s}Foot`).distanceTo(V((i ? -1 : 1) * S.footX * k, S.ankleY, 0)))));

function kneelScene(who) {
  return {
    id: `h65-kneel2-${who}`, title: `Kneel on both knees, rise: ${CAST65[who].profile} (${who})`, group: 'Ep 65 kneel and sit', duration: 7, source: 'mixed',
    async build({ load, lib }) {
      const A = await actor65(load, who); const S = P.sizes(A); const f = C.floorProbe(A);
      const kAt = (t) => P.keys(t, [[0.6, 0], [2.6, 1], [4.4, 1], [6.4, 0]]);
      const props = new THREE.Group(); C.floorPad(props);
      return {
        actors: [A], props, pose(t) { H.kneelBoth(A, S, lib, kAt(t), { t }); }, focus: focusOf(A),
        checks(t) {
          const out = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'legs/clothes under floor', value: cm(f.body()), limit: 1.5, unit: 'cm' }];
          if (kAt(t) > 0.999) out.push({ name: 'knee off floor', value: cm(Math.max(...['Left', 'Right'].map((s) => Math.abs(A.pos(`${s}Leg`).y - A.legR)))), limit: 3, unit: 'cm' });
          return out;
        },
      };
    },
  };
}

function sitScene(who, plop) {
  const down = plop ? [0.8, 1.6] : [0.6, 2.2];
  return {
    id: `h65-sit-floor-${who}`, title: `Floor sit (plop) and up: ${who}`, group: 'Ep 65 kneel and sit', duration: 7, source: 'mixed',
    async build({ load, lib }) {
      const A = await actor65(load, who); const S = P.sizes(A); const floorY = H.sitHeight(A, S, lib); const f = C.floorProbe(A);
      const kAt = (t) => P.keys(t, [[down[0], 0], [down[1], 1], [4.2, 1], [6.2, 0]]);
      const props = new THREE.Group(); C.floorPad(props);
      return {
        actors: [A], props, pose(t) { H.sitFloor(A, S, lib, kAt(t), floorY, { t }); }, focus: focusOf(A),
        checks() { return [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'legs/clothes under floor', value: cm(f.body()), limit: 1.5, unit: 'cm' }]; },
      };
    },
  };
}

const sitToKneel = {
  id: 'h65-sit-to-kneel-kai', title: 'Toddler: from the floor sit up onto both knees', group: 'Ep 65 kneel and sit', duration: 6, source: 'hand-built',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'); const S = P.sizes(A); const floorY = H.sitHeight(A, S, lib); const f = C.floorProbe(A);
    const props = new THREE.Group(); C.floorPad(props);
    return {
      actors: [A], props, focus: focusOf(A),
      pose(t) {
        const k = ramp(t, 1.5, 3.2);
        H.sitFloor(A, S, lib, 1, floorY, { t }); if (k <= 0) return; const from = H.snapshot(A);
        H.kneelBoth(A, S, lib, 1, { t }); H.blendFrom(A, from, k);
        const hips = A.pos('Hips'); hips.y += Math.sin(Math.PI * k) * S.thighLen * 0.5; P.setBone(A, 'Hips', hips);
      },
      checks() { return [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'legs/clothes under floor', value: cm(f.body()), limit: 2.5, unit: 'cm' }]; },
    };
  },
};

const squatFlower = {
  id: 'h65-squat-pick-kai', title: 'Toddler squats, pinches a flower stem and stands with it', group: 'Ep 65 kneel and sit', duration: 5.5, source: 'mixed',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'); const S = P.sizes(A); const f = C.floorProbe(A); const clip = lib.get('squat_pick_up'); const t0 = 0.8, rate = clip.duration / 3.5;
    const uOf = (t) => P.clamp((t - t0) * rate, 0, clip.duration);
    const body = (t) => H.squat(A, S, lib, { u: uOf(t), w: hump(t, t0 - 0.4, t0, 4.3, 4.8), t, minHip: 0.54, wide: 1.5 });
    let best = { y: 1e9 }; for (let t = t0; t < 4.3; t += 1 / 15) { body(t); for (const s of ['Left', 'Right']) { const p = palmAt(A, s); if (p.y < best.y) best = { y: p.y, p, t, s }; } }
    const props = new THREE.Group(); C.floorPad(props);
    const flower = C.gripProp(props, 0.02, 0.15, 0.02, 0x6e9c58, { pinch: [0, 0.07, 0] });
    body(best.t); const palm = palmAt(A, best.s); const foot = V(palm.x, 0, palm.z + 0.012); flower.position.copy(foot);
    const out = { gap: 0 };
    return {
      actors: [A], props, focus: focusOf(A), flowerAt: foot, grabT: best.t, hand: best.s,
      pose(t) {
        body(t); flower.position.copy(foot); flower.updateMatrixWorld(true);
        const w = hump(t, best.t - 0.5, best.t, 9, 10);
        if (w > 0.001) {
          const grip = flower.localToWorld(V(0, 0.07, 0));
          if (t >= best.t) flower.position.add(palmAt(A, best.s).sub(grip));
          fingers(A, best.s, 'pinch', w); flower.updateMatrixWorld(true);
          out.gap = palmAt(A, best.s).distanceTo(flower.localToWorld(V(0, 0.07, 0)));
        } else out.gap = 0;
      },
      checks(t) {
        const list = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'legs/clothes under floor', value: cm(f.body()), limit: 1.5, unit: 'cm' }, { name: 'foot drift', value: drift(A, S, 1.5), limit: 0.8, unit: 'cm' }];
        if (Math.abs(t - best.t) < 0.05) list.push({ name: 'palm to stem at pick (before attach)', value: cm(Math.abs(best.p.y - 0.07)), limit: 3, unit: 'cm' });
        return list;
      },
    };
  },
};

const crouch = {
  id: 'h65-crouch-mama', title: 'Mama crouches to child height and puts a palm on a shoulder', group: 'Ep 65 kneel and sit', duration: 6, source: 'mixed',
  async build({ motion, load, lib }) {
    const A = await actor65(load, 'mama'), B = await actor65(load, 'tobi'); const S = P.sizes(A); P.sizes(B); const f = C.floorProbe(A); const clip = lib.get('m61_crouch_to_child');
    const k = (t) => hump(t, 0.6, 1.8, 4.2, 5.4); let gap = 0; const props = new THREE.Group(); C.floorPad(props);
    const place = () => { H.stand(B, lib, 0); H.toWorld(B, [0.05, 0, 0.42], 180); };
    return {
      actors: [A, B], props, focus: () => ({ x: 0, z: 0.2, height: 1.8 }),
      pose(t) {
        H.squat(A, S, lib, { clip: 'm61_crouch_to_child', u: clip.duration * 0.5 * k(t), w: k(t), t }); place();
        const w = hump(t, 1.4, 2.2, 3.8, 4.5); gap = 0;
        if (w > 0.001) { const p = B.pos('LeftArm').add(V(0, B.arm * 0.14, 0)); motion.solveHands(A, [{ side: 'Right', p, n: V(0, -1, 0), f: p.clone().sub(A.pos('RightArm')).normalize(), w, curl: 0.1 }]); fingers(A, 'Right', 'palm', w); gap = w > 0.999 ? palmAt(A, 'Right').distanceTo(p) : 0; }
      },
      checks() { return [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'palm off shoulder', value: cm(gap), limit: 1.5, unit: 'cm' }, { name: 'foot drift', value: drift(A, S, 1.2), limit: 0.8, unit: 'cm' }]; },
    };
  },
};

function stepScene(who, dir, h) {
  return {
    id: `h65-step-${dir > 0 ? 'up' : 'down'}-${who}-${Math.round(h * 100)}`, title: `${dir > 0 ? 'Up onto' : 'Down from'} a ${Math.round(h * 100)} cm step: ${who}`, group: 'Ep 65 steps', duration: 5, source: 'hand-built',
    async build({ load, lib }) {
      const A = await actor65(load, who); const S = P.sizes(A); const st = H.makeStep(S, h); const each = who === 'kai' ? 1.4 : 1.1;
      const soles = P.vertexSet(A, /(Foot|ToeBase)$/, 600), shins = P.vertexSet(A, /^(LeftLeg|RightLeg)$/, 500);
      const under = (pts) => pts.reduce((m, p) => Math.max(m, st.height(p.z) - p.y), 0); let last = null;
      const props = new THREE.Group(); C.floorPad(props); C.box(props, st.width, h, st.tread * 2, 0, h / 2, st.tread, 0xe8d5b0);
      return {
        actors: [A], props, focus: focusOf(A), pose(t) { last = H.step(A, S, lib, { h, dir, t, start: 0.8, each }); },
        checks() {
          const miss = Math.max(...['Left', 'Right'].map((s) => A.pos(`${s}Foot`).distanceTo(last.marks[s])));
          return [{ name: 'foot through step', value: cm(under(soles())), limit: 1.5, unit: 'cm' }, { name: 'shin through step', value: cm(under(shins())), limit: 1.5, unit: 'cm' }, { name: 'foot off its mark', value: cm(miss), limit: 1, unit: 'cm' }];
        },
      };
    },
  };
}

const tiptoe = {
  id: 'h65-tiptoe-kai', title: 'Toddler rises on tiptoe to peek', group: 'Ep 65 steps', duration: 5, source: 'hand-built',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'); const S = P.sizes(A); const f = C.floorProbe(A); const props = new THREE.Group(); C.floorPad(props);
    H.stand(A, lib, 0); const balls = ['Left', 'Right'].map((s) => A.pos(`${s}ToeBase`)); let w = 0; const y0 = A.pos('Head').y;
    return {
      actors: [A], props, focus: focusOf(A),
      pose(t) { w = hump(t, 0.8, 1.6, 3.4, 4.2); H.stand(A, lib, 0); H.tiptoe(A, S, w); },
      checks() { const slip = Math.max(...['Left', 'Right'].map((s, i) => A.pos(`${s}ToeBase`).distanceTo(balls[i]))); const out = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'ball of foot slips', value: cm(slip), limit: 1, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'head rises short of 1.5 cm', value: cm(Math.max(0, 0.015 - (A.pos('Head').y - y0))), limit: 0, unit: 'cm' }); return out; },
    };
  },
};

/** a king kneels on one knee holding his gift, lowers it onto a low bench, lets go, rises */
const placeKneel = {
  id: 'h65-place-from-kneel', title: 'King kneels with a gift, lays it on the bench, lets go', group: 'Ep 65 place', duration: 8, source: 'mixed',
  async build({ load, lib }) {
    const A = await actor65(load, 'caspar'); const S = P.sizes(A); const f = C.floorProbe(A);
    const props = new THREE.Group(); C.floorPad(props);
    const gift = C.gripProp(props, 0.22, 0.17, 0.22, 0x3fae9a, { left: [-0.11, 0.065, 0], right: [0.11, 0.065, 0] });
    const kAt = (t) => hump(t, 0.6, 2.2, 6.2, 7.6); const lean = (t) => 26 * hump(t, 2.4, 3.4, 4.6, 5.6);
    const body = (t) => H.kneelOne(A, S, lib, kAt(t), { t, lean: lean(t) });
    // the bench stands where the leaning, kneeling arms reach
    body(4); const sh = A.pos('LeftArm'); const slot = V(0, 0.285, sh.z + A.arm * 0.62); C.box(props, 0.6, 0.285, 0.28, 0, 0.1425, slot.z, 0xe0c58f);
    let r = { w: 0, gap: 0, u: 0 };
    return {
      actors: [A], props, slot, focus: () => ({ x: 0, z: 0.2, height: 1.6 }),
      pose(t) {
        body(t); const chest = A.pos('Spine1'); const from = V(0, chest.y - 0.1, chest.z + A.arm * 0.6);
        const held = t < 2.6 ? from : (body(2.6), V(0, A.pos('Spine1').y - 0.1, A.pos('Spine1').z + A.arm * 0.6)); if (t >= 2.6) body(t);
        r = carry(A, gift, t, { from: { p: held }, to: { p: slot }, reach: [-2, -1], move: [2.6, 4.4], release: [4.8, 5.6], lift: 0.02 });
      },
      checks(t) {
        const out = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'legs/clothes under floor', value: cm(f.body()), limit: 1.5, unit: 'cm' }];
        if (r.w > 0.999) out.push({ name: 'palm off grip', value: cm(r.gap), limit: 1.5, unit: 'cm' });
        if (t >= 4.4) out.push({ name: 'gift off slot', value: cm(gift.position.distanceTo(slot)), limit: 1, unit: 'cm' });
        return out;
      },
    };
  },
};

/** generic "take it there and leave it" on standing feet; `stand` may raise the actor onto a step */
function placeScene(id, title, who, o) {
  return {
    id, title, group: 'Ep 65 place', duration: 6, source: 'hand-built',
    async build({ load, lib }) {
      const A = await actor65(load, who); const S = P.sizes(A); const probe = C.handProbe(A); const props = new THREE.Group(); C.floorPad(props);
      const body = (t, lean) => { H.stand(A, lib, t); if (lean) { A.turn('Spine', lean * P.D * 0.4); A.turn('Spine1', lean * P.D * 0.35); A.turn('Spine2', lean * P.D * 0.25); A.turn('Neck', -lean * P.D * 0.5); A.holder.updateMatrixWorld(true); } H.toWorld(A, [0, o.up || 0, 0], 0); };
      if (o.up) C.box(props, 0.5, o.up, 0.4, 0, o.up / 2, 0, 0xd9b68a);
      body(0, o.lean); const sh = A.pos('LeftArm'); const reach = sh.z + A.arm * o.far;
      const prop = C.gripProp(props, o.size[0], o.size[1], o.size[2], 0xf2d27a);
      const to = V(o.x || 0, o.top, reach); const from = V(o.x || 0, sh.y - A.arm * 0.6, sh.z + A.arm * 0.5);
      C.box(props, 0.4, Math.max(0.01, o.top), 0.2, 0, o.top / 2, reach + 0.04, 0xe0c58f);
      let r = { w: 0, gap: 0 };
      return {
        actors: [A], props, to, reach, focus: focusOf(A),
        pose(t) {
          body(t, o.lean * hump(t, 1.4, 2.6, 3.8, 4.6));
          r = carry(A, prop, t, { grips: o.grips, side: 'Right', from: { p: from }, to: { p: to }, reach: [-2, -1], move: [1.4, 3.2], release: [4.0, 5.2], lift: 0.03 });
        },
        checks(t) {
          const out = [{ name: 'hand in own head', value: cm(probe.head()), limit: 1.5, unit: 'cm' }];
          if (r.w > 0.999) out.push({ name: 'palm off grip', value: cm(r.gap), limit: 1.5, unit: 'cm' });
          if (t >= 3.2) out.push({ name: 'prop off its rest', value: cm(prop.position.distanceTo(to)), limit: 1, unit: 'cm' });
          return out;
        },
      };
    },
  };
}

/** Mama squats, takes the bundle by its sides, stands and sets it on the saddle (0.98) without turning */
const placeHigh = {
  id: 'h65-place-high-mama', title: 'Mama lifts the bundle from the ground onto the saddle', group: 'Ep 65 place', duration: 8, source: 'mixed',
  async build({ load, lib }) {
    const A = await actor65(load, 'mama'); const S = P.sizes(A); const f = C.floorProbe(A); const clip = lib.get('squat_pick_up');
    const k = (t) => hump(t, 0.5, 1.8, 2.2, 3.8);
    const body = (t) => { H.squat(A, S, lib, { u: clip.duration * 0.5 * k(t), w: k(t), t }); const l = 58 * k(t); A.turn('Spine', l * P.D * 0.4); A.turn('Spine1', l * P.D * 0.35); A.turn('Spine2', l * P.D * 0.25); A.turn('Neck', -l * P.D * 0.5); A.holder.updateMatrixWorld(true); };
    const props = new THREE.Group(); C.floorPad(props);
    body(2); const sh = A.pos('LeftArm'); const from = V(0, 0.02, sh.z + A.arm * 0.4); body(0); const to = V(0, 0.98, A.pos('LeftArm').z + A.arm * 0.72); const chestY = A.pos('Spine1').y - 0.04, chestZ = A.pos('LeftArm').z + A.arm * 0.55;
    const bundle = C.gripProp(props, 0.46, 0.27, 0.3, 0x3c4a8c, { left: [-0.23, 0.13, 0], right: [0.23, 0.13, 0] });
    C.box(props, 0.5, 0.06, 0.34, 0, 0.95, to.z + 0.02, 0x9c6b4a);
    let r = { w: 0, gap: 0 };
    return {
      actors: [A], props, from, to, focus: () => ({ x: 0, z: 0.3, height: 1.8 }),
      pose(t) {
        body(t); const chest = V(0, chestY, chestZ); const rising = from.clone().lerp(chest, 1 - k(t)); // the bundle rises with her hips
        r = t < 3.8 ? carry(A, bundle, t, { from: { p: t < 2.2 ? from : rising }, to: { p: t < 2.2 ? from : rising }, reach: [1.1, 1.9], move: [9, 10], lift: 0 })
          : carry(A, bundle, t, { from: { p: chest }, to: { p: to }, reach: [1.1, 1.9], move: [3.9, 5.2], release: [5.6, 6.6], lift: 0.05 });
      },
      checks(t) {
        const out = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'foot drift', value: drift(A, S, 1.2), limit: 0.8, unit: 'cm' }];
        if (r.w > 0.999) out.push({ name: 'palm off grip', value: cm(r.gap), limit: 2.5, unit: 'cm' });
        if (t >= 5.2) out.push({ name: 'bundle off saddle', value: cm(bundle.position.distanceTo(to)), limit: 1, unit: 'cm' });
        return out;
      },
    };
  },
};

export default [
  kneelScene('mira'), kneelScene('kai'), sitScene('kai', true), sitToKneel, squatFlower, crouch,
  stepScene('mira', 1, 0.05), stepScene('mira', -1, 0.05), stepScene('kai', 1, 0.05), stepScene('kai', -1, 0.05), stepScene('tobi', 1, 0.05), stepScene('mira', 1, 0.14), tiptoe,
  placeKneel, placeHigh,
  placeScene('h65-place-low-mira', 'Child on the step lays the straw star on the hay (0.70)', 'mira', { up: 0.14, top: 0.70, far: 0.85, lean: 14, size: [0.12, 0.02, 0.12], grips: ['left', 'right'] }),
  placeScene('h65-place-reach-kai', 'Toddler on the step lays a flower at hay height (0.69), one hand', 'kai', { up: 0.14, top: 0.65, far: 0.76, lean: 14, size: [0.02, 0.07, 0.02], grips: ['pinch'], x: -0.22 }),
];
