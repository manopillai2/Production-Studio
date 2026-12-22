// Motion Lab scenes of the five movements added for ep 66 (skills wings66, peek66, tieloop66, fleece66, smooth66). New, not yet
// reviewed. node tools/motion/scene-check.mjs silent66
import * as THREE from 'three';
import { labActor } from '../cast.js';
import { sitPose } from '../../../Silent66Lab.js';
import { Person } from '../../../Hill45Rig.js';
import { measureBody, measureMore, rigHands, palmAt } from '../../../Manger58Hands.js';
import * as contact from '../../v2/skills/contact.js';
import * as posture from '../../v2/skills/posture.js';
import { wingKeys, wingPose } from '../../v2/skills/wings66.js';
import { peek, holdArm } from '../../v2/skills/peek66.js';
import { tieLoop } from '../../v2/skills/tieloop66.js';
import { fleeceLay } from '../../v2/skills/fleece66.js';
import { smoothStroke } from '../../v2/skills/smooth66.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = Math.PI / 180;
const box = (g, w, h, d, x, y, z, color) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color })); m.position.set(x, y, z); g.add(m); return m; };
const floorOf = () => { const g = new THREE.Group(); box(g, 3, 0.01, 3, 0, -0.005, 0, 0xcfe0b8); return g; };
const palm = (A, goals, k, curl = 0.25) => { for (const [side, g] of Object.entries(goals)) contact.placeHand(A, side, g, k, { curl, rest: curl, elbowOut: 0.25 }); };
const ground = () => 0;
/** standing on the spot: the captured idle above, both feet set flat on the floor */
const stand = (A, S, lib, u) => {
  A.place(V(), 0); posture.capture(A, lib, [['idle_stand_a', u, 1]]); posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  posture.setBone(A, 'Hips', V(0, posture.standHips(S), 0)); for (const [side, m] of [['Left', 1], ['Right', -1]]) posture.leg(A, side, V(m * S.footX, S.ankleY, 0), 0);
};

const wings = {
  id: 'wings-open-fold-66', title: 'Little wings: open, breathe, flutter, fold', group: 'Ep 66', duration: 7, source: 'hand-built',
  async build({ load }) {
    const A = new Person(await load('episode-66-cast/j/glory'), 'glory'); A.k = 1; A.height = 1.25; A.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m) m.metalness = 0; }); measureBody(A); try { measureMore(A); } catch { /* no robe chains */ } rigHands(A);
    const open = (t) => wingKeys(t, [[1.0, 1, 1.3], [5.0, 0, 1.6]]);
    let t0 = 0;
    return {
      actors: [A], props: floorOf(), focus: () => ({ x: 0, z: 0, height: 1.5 }),
      pose(t) { t0 = t; A.place(V(), 0); wingPose(A, open(t), { breath: Math.sin(2 * Math.PI * t / 3.4), flutter: t > 3 && t < 3.6 ? Math.sin((t - 3) / 0.3 * 2 * Math.PI) * Math.sin(Math.PI * (t - 3) / 0.6) : 0 }); },
      checks() { return [{ name: 'open step per frame', value: Math.abs(open(t0 + 1 / 30) - open(t0)), limit: 0.08, unit: '' }]; },
    };
  },
};

const peekScene = {
  id: 'seated-peek-toddler-66', title: 'Seated toddler peeks from behind a grown-up’s arm', group: 'Ep 66', duration: 6, source: 'mixed',
  async build({ load, lib }) {
    const A = await labActor(load, 'toddler'), G = await labActor(load, 'elderly'); const S = posture.sizes(A), SG = posture.sizes(G);
    let t0 = 0;
    return {
      actors: [A, G], props: floorOf(), focus: () => ({ x: 0.15, z: 0, height: 1.15 }),
      pose(t) {
        t0 = t; const P = peek(t, 1.0, { side: 1, deg: 15 });
        sitPose(G, { S: SG, lib, ground }, { at: [0.34, -0.06], h: 0, seat: 0, s: 1, t, clip: 'sit_floor_idle' });
        sitPose(A, { S, lib, ground }, { at: [0, 0], h: 0, seat: 0, s: 1, t, side: P.lean });
        if (P.hold > 1e-3) palm(A, { Left: holdArm(A, G, 'Right') }, P.hold, 0.45);
      },
      checks() { const P = peek(t0, 1.0, { side: 1 }); return P.hold > 0.98 ? [{ name: 'palm to the arm', value: palmAt(A, 'Left').distanceTo(holdArm(A, G, 'Right').p) * 100, limit: 3, unit: 'cm' }] : []; },
    };
  },
};

const tieScene = {
  id: 'tie-loop-hold-adult-66', title: 'Adult lifts a cloth tie-loop and holds it', group: 'Ep 66', duration: 7, source: 'hand-built',
  async build({ load, lib }) {
    const A = await labActor(load, 'adult'); const S = posture.sizes(A); const grip = V(-0.26, A.restPos.LeftArm.y - 0.12, 0.3);
    const props = floorOf(); const loop = box(props, 0.08, 0.02, 0.02, grip.x, grip.y, grip.z, 0xefe6d2); let T = { k: 0 };
    return {
      actors: [A], props, focus: () => ({ x: 0, z: 0.1, height: 1.85 }),
      pose(t) { stand(A, S, lib, 1 + t * 0.2); T = tieLoop(A, grip, t, { take: 1.6, drop: 5.4 }); loop.position.y = grip.y + T.lift; if (T.k > 1e-3) palm(A, { [T.side]: T.goal }, T.k, T.curl); },
      checks() { return T.k > 0.98 ? [{ name: 'palm to the loop', value: palmAt(A, T.side).distanceTo(T.goal.p) * 100, limit: 3, unit: 'cm' }] : []; },
    };
  },
};

const fleeceScene = {
  id: 'fleece-two-palms-child-66', title: 'Child lays a folded fleece with two palms', group: 'Ep 66', duration: 6, source: 'hand-built',
  async build({ load, lib }) {
    const A = await labActor(load, 'child'); const S = posture.sizes(A); const props = floorOf(); const top = S.hipY * 1.15; const to = V(0, top, 0.33);
    box(props, 0.3, top, 0.2, 0, top / 2, 0.4, 0xc4bdaf); const cloth = box(props, 0.34, 0.024, 0.2, 0, top, 0.3, 0xf6f1e6);
    let F = null, t0 = 0;
    return {
      actors: [A], props, focus: () => ({ x: 0, z: 0.15, height: 1.35 }),
      pose(t) {
        t0 = t; stand(A, S, lib, 1 + t * 0.2);
        const lean = 26 * contact.ease(t, 0.8, 2.0) * (1 - contact.ease(t, 4.2, 5.2)); A.turn('Spine', lean * D * 0.45); A.turn('Spine1', lean * D * 0.35); A.turn('Spine2', lean * D * 0.2); A.holder.updateMatrixWorld(true);
        const from = A.pos('Spine1').add(V(0, -0.02, 0.2));
        F = fleeceLay(A, t, { from, to, yaw: 0, half: 0.14, t0: 1.2, t1: 2.6, t2: 3.8, t3: 4.6 }); cloth.position.copy(F.held ? F.pos : to); cloth.position.y += 0.012;
        if (F.k > 1e-3) palm(A, F.hands, F.k, 0.1);
      },
      checks() { return F.k > 0.98 && t0 > 0.3 ? ['Left', 'Right'].map((s) => ({ name: `${s} palm to the cloth`, value: palmAt(A, s).distanceTo(F.hands[s].p) * 100, limit: 3, unit: 'cm' })) : []; },
    };
  },
};

const smoothScene = {
  id: 'smoothing-stroke-seated-adult-66', title: 'Seated adult smooths a cloth once', group: 'Ep 66', duration: 5, source: 'hand-built',
  async build({ load, lib }) {
    const A = await labActor(load, 'adult'); const S = posture.sizes(A); const props = floorOf(); const seat = S.kneeY * 0.95; const top = seat + 0.18;
    box(props, 0.4, seat, 0.3, 0, seat / 2, -0.04, 0xcbc4b6); box(props, 0.4, top, 0.24, -0.16, top / 2, 0.42, 0xc4bdaf);
    const p0 = V(-0.08, top + 0.015, 0.34), p1 = V(-0.22, top + 0.015, 0.36); let k = 0, goal = null, t0 = 0;
    return {
      actors: [A], props, focus: () => ({ x: -0.1, z: 0.2, height: 1.4 }),
      pose(t) {
        t0 = t; sitPose(A, { S, lib, ground }, { at: [0, 0], h: 0, seat, s: 1, u: 1, clip: 'sit_chair_idle' });
        const b = 28 * contact.ease(t, 0.6, 1.4) * (1 - contact.ease(t, 3.0, 4.0)); A.turn('Spine', b * D * 0.45); A.turn('Spine1', b * D * 0.35); A.turn('Spine2', b * D * 0.2); A.holder.updateMatrixWorld(true);
        const Q = smoothStroke(A, p0, p1, t, { t0: 1.4, t1: 3.0 }); k = Q.k; goal = Q.goal; if (Q.k > 1e-3) palm(A, { Right: Q.goal }, Q.k, Q.curl);
      },
      checks() { return k > 0.98 && t0 > 1.75 && t0 < 2.8 ? [{ name: 'palm on the cloth', value: palmAt(A, 'Right').distanceTo(goal.p) * 100, limit: 3, unit: 'cm' }] : []; },
    };
  },
};

export default [wings, peekScene, tieScene, fleeceScene, smoothScene];
