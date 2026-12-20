// Motion Lab, ep 65: hand-holds, side hug, kneeling side embrace, lean-contact, high five.
import * as THREE from 'three';
import { actor65 } from '../../v2/skills/holy65cast.js';
import * as H from '../../v2/skills/holy65posture.js';
import * as C from '../../v2/skills/holy65check.js';
import { holdHands, sideHug, sideEmbrace, highFive } from '../../v2/skills/holy65contact.js';
import { leanContact } from '../../v2/skills/holy65gesture.js';
import * as P from '../../v2/skills/posture.js';

const { cm, V, hump } = C;
const overlapOf = (capA, capB, skip = /(fore|upper) arm|Left (fore|upper)|Right (fore|upper)/) => P.overlap(capA().filter((k) => !skip.test(k.name)), capB().filter((k) => !skip.test(k.name))).depth;
const pad = () => { const g = new THREE.Group(); C.floorPad(g, 2.4); return g; };

const holdStand = {
  id: 'h65-hold-children', title: 'Two children stand hand in hand', group: 'Ep 65 together', duration: 6, source: 'mixed',
  async build({ load, lib }) {
    const A = await actor65(load, 'mira'), B = await actor65(load, 'tobi'); P.sizes(A); P.sizes(B); const capA = P.capsules(A), capB = P.capsules(B);
    const headR = (c) => c().find((k) => k.name === 'head').r; const sep = headR(capA) + headR(capB) + 0.1; let w = 0, gap = 0;
    return {
      actors: [A, B], props: pad(), sep, focus: () => ({ x: 0, z: 0, height: 1.3 }),
      pose(t) { H.stand(A, lib, t); H.toWorld(A, [sep / 2, 0, 0], 0); H.stand(B, lib, t + 1.7); H.toWorld(B, [-sep / 2, 0, 0], 0); w = hump(t, 0.6, 1.6, 4.6, 5.6); gap = holdHands(A, B, w, { sideA: 'Right' }); },
      checks() { const out = [{ name: 'body through body', value: cm(overlapOf(capA, capB)), limit: 1.5, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'hand gap', value: cm(gap), limit: 1.5, unit: 'cm' }); return out; },
    };
  },
};

/** walking hand in hand: both on the same route through MotionCast, hands solved after */
function holdWalk(id, title, big, small, dist) {
  return {
    id, title, group: 'Ep 65 together', duration: 7.5, source: 'mixed',
    async build({ motion, load, lib }) {
      const A = await actor65(load, big), B = await actor65(load, small); P.sizes(A); P.sizes(B); const capA = P.capsules(A), capB = P.capsules(B); const headR = (c) => c().find((k) => k.name === 'head').r;
      const sep = Math.max(A.arm * 0.45 + Math.abs(A.restPos.LeftArm.x) + Math.abs(B.restPos.LeftArm.x) + 0.04, headR(capA) + headR(capB) + 0.06); const vk = [1, 1]; let cast;
      for (let i = 0; i < 3; i++) {
        cast = new motion.MotionCast({ lib, end: 8.5, people: [[A, big, 0], [B, small, -sep]].map(([actor, n, x], j) => ({ name: n, profile: actor.profile, actor, start: [x, 0, 0], events: [{ walk: 1, to: [[x, dist]], vk: vk[j] }] })) }).bake();
        const d = [big, small].map((n) => { const w = cast.lab.report[n].walks[0]; return w.to - w.from; }); const goal = P.clamp(dist / 0.32, Math.min(...d), 5.5); vk[0] *= d[0] / goal; vk[1] *= d[1] / goal;
      }
      const fa = C.floorProbe(A), fb = C.floorProbe(B); let gap = 0;
      return {
        actors: [A, B], props: pad(), sep, focus: () => ({ x: -sep / 2, z: dist / 2, height: A.height + 0.2 }),
        pose(t) { cast.pose(t); A.holder.updateMatrixWorld(true); B.holder.updateMatrixWorld(true); gap = holdHands(A, B, 1, { sideA: 'Right' }); },
        checks() {
          return [{ name: 'hand gap', value: cm(gap), limit: 1.5, unit: 'cm' }, { name: 'body through body', value: cm(overlapOf(capA, capB)), limit: 1.5, unit: 'cm' }, { name: `toe under floor (${big})`, value: cm(fa.soles()), limit: 1.5, unit: 'cm' }, { name: `toe under floor (${small})`, value: cm(fb.soles()), limit: 1.5, unit: 'cm' },
            { name: 'walkers apart along path', value: cm(Math.abs(A.holder.position.z - B.holder.position.z)), limit: 20, unit: 'cm' }];
        },
      };
    },
  };
}

const hug = {
  id: 'h65-hug-children', title: 'Side hug: two children, a palm on each other\'s arm', group: 'Ep 65 together', duration: 6, source: 'hand-built',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'), B = await actor65(load, 'tobi'); P.sizes(A); P.sizes(B); const capA = P.capsules(A), capB = P.capsules(B);
    H.stand(A, lib, 0); H.stand(B, lib, 1.7);
    const headR = (c) => c().find((k) => k.name === 'head').r; const sep = headR(capA) + headR(capB); let w = 0, miss = { a: 0, b: 0 };
    return {
      actors: [A, B], props: pad(), sep, focus: () => ({ x: 0, z: 0, height: 1.3 }),
      pose(t) {
        const near = hump(t, 0.5, 1.4, 4.6, 5.5); const x = P.lerp(sep / 2 + 0.12, sep / 2, near);
        H.stand(A, lib, t); A.turn('Neck', 0, 0, -10 * P.D * near); H.toWorld(A, [x, 0, 0.02 * near], 0);
        H.stand(B, lib, t + 1.7); B.turn('Neck', 0, 0, 10 * P.D * near); H.toWorld(B, [-x, 0, -0.02 * near], 0);
        w = hump(t, 1.2, 2.2, 4, 4.8); miss = sideHug(A, B, w);
      },
      checks() { const out = [{ name: 'trunk through trunk', value: cm(overlapOf(capA, capB)), limit: 3, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'palm to partner arm', value: cm(Math.max(miss.a, miss.b)), limit: 3, unit: 'cm' }); return out; },
    };
  },
};

function embrace(id, title, onShoulders) {
  return {
    id, title, group: 'Ep 65 together', duration: 6.5, source: 'mixed',
    async build({ load, lib }) {
      const A = await actor65(load, 'mama'), K = await actor65(load, 'kai'), M = await actor65(load, 'mira'); const S = P.sizes(A); P.sizes(K); P.sizes(M);
      const capA = P.capsules(A), capK = P.capsules(K), capM = P.capsules(M); const f = C.floorProbe(A); let gaps = [], w = 0;
      const sx = A.restPos.LeftArm.x + 0.28; // big heads: the kids stand at her sides, not in front of her chest
      return {
        actors: [A, K, M], props: pad(), focus: () => ({ x: 0, z: 0.2, height: 1.5 }),
        pose(t) {
          const k = hump(t, 0.3, 1.8, 5, 6.4); H.kneelOne(A, S, lib, k, { t }); H.toWorld(A, [0, 0, -0.06], 0);
          H.stand(K, lib, t + 0.6); H.toWorld(K, [sx, 0, 0.04], -8); H.stand(M, lib, t + 2.1); H.toWorld(M, [-sx, 0, 0.04], 8);
          w = hump(t, 1.8, 2.8, 4.2, 5); gaps = sideEmbrace(A, [K, M], w, { onShoulders });
        },
        checks() {
          const out = [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'trunk through trunk', value: cm(Math.max(overlapOf(capA, capK), overlapOf(capA, capM))), limit: 3, unit: 'cm' }];
          if (w > 0.999) out.push({ name: onShoulders ? 'palm off shoulder' : 'palm off back', value: cm(Math.max(...gaps)), limit: 3, unit: 'cm' });
          return out;
        },
      };
    },
  };
}

const lean = {
  id: 'h65-lean-contact', title: 'Toddler leans against a seated parent\'s knee side', group: 'Ep 65 together', duration: 6, source: 'hand-built',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'); P.sizes(A); const probe = C.floorProbe(A); let w = 0;
    H.stand(A, lib, 0); const headX = A.pos('Head').x;
    return {
      actors: [A], props: pad(), focus: () => ({ x: 0, z: 0, height: 1.1 }),
      pose(t) { w = hump(t, 0.6, 1.8, 4.4, 5.6); H.stand(A, lib, 0); leanContact(A, w, { side: 'Left', deg: 14, head: 12 }); },
      checks() { const out = [{ name: 'sole under floor', value: cm(probe.soles()), limit: 1.5, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'head moved less than 4 cm', value: cm(Math.max(0, 0.04 - (A.pos('Head').x - headX))), limit: 0, unit: 'cm' }); return out; },
    };
  },
};

const highFiveScene = {
  id: 'h65-high-five', title: 'High five: toddler and child (hug fallback)', group: 'Ep 65 together', duration: 5, source: 'hand-built',
  async build({ load, lib }) {
    const A = await actor65(load, 'kai'), B = await actor65(load, 'tobi'); P.sizes(A); P.sizes(B); const capA = P.capsules(A), capB = P.capsules(B); let w = 0, gap = 0;
    const headR = (c) => c().find((k) => k.name === 'head').r; const d = headR(capA) + headR(capB) + 0.15;
    return {
      actors: [A, B], props: pad(), focus: () => ({ x: 0, z: 0, height: 1.3 }),
      pose(t) { H.stand(A, lib, t); H.toWorld(A, [0.13, 0, -d / 2], 0); H.stand(B, lib, t + 1.7); H.toWorld(B, [-0.13, 0, d / 2], 180); w = hump(t, 0.8, 1.8, 2.3, 3.3); gap = highFive(A, B, w); },
      checks() { const out = [{ name: 'body through body', value: cm(overlapOf(capA, capB)), limit: 1.5, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'palms apart', value: cm(gap), limit: 1.5, unit: 'cm' }); return out; },
    };
  },
};

export default [holdStand, holdWalk('h65-hold-walk-mira-tobi', 'Two children walk hand in hand', 'mira', 'tobi', 1.4), holdWalk('h65-hold-walk-mama-kai', 'Mama and toddler walk hand in hand', 'mama', 'kai', 1.6),
  hug, embrace('h65-embrace-kneel', 'Mama kneels and holds both children from behind (palms on backs)', false), embrace('h65-embrace-shoulders', 'Fallback: palms on the children\'s shoulders', true), lean, highFiveScene];
