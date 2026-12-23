// Motion Lab, ep 71 "Deck the Halls (New Year Edition)": the new gestures of skills/holly71.js, one clip each.
import * as THREE from 'three';
import { labActor } from '../cast.js';
import * as P from '../../v2/skills/posture.js';
import * as C from '../../v2/skills/contact.js';
import * as H from '../../v2/skills/holly71.js';
import { stand2 } from '../../../Fable69Lab.js';

const flat = () => 0; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const beats = Array.from({ length: 30 }, (_, i) => 0.3 + i * 0.55);
const one = (id, title, profile, fn, o = {}) => ({ id, title, group: 'Ep 71 new year', duration: o.d || 4, source: 'procedural',
  async build({ load, lib }) { const A = C.prepare(await labActor(load, profile, profile)); const K = { S: P.sizes(A), lib, ground: flat }; let gap = 0;
    return { actors: [A], focus: () => ({ x: 0, z: 0, height: A.height }),
      pose(t) { A.reset(); stand2(A, K, { at: [0, 0], h: 0, t, sway: 2.5 * Math.sin(t * 5.7) }); const L = fn(A, t); gap = 0; for (const g of L) gap = Math.max(gap, C.placeHand(A, g.side, g, 1, { curl: g.curl ?? 0.2 }) || 0); L.after?.(); },
      checks: () => [{ name: 'hand to goal', value: gap * 100, limit: o.limit || 3, unit: 'cm' }] }; } });
export default [
  one('h71-bell-hands-child', 'Bell hands on the beat: child', 'child', (A, t) => H.bellHands(A, t, { beats })),
  one('h71-bell-hands-elderly', 'Bell hands on the beat, smaller: grandparent', 'elderly', (A, t) => H.bellHands(A, t, { beats, amp: 0.75 })),
  one('h71-open-arms', 'Open arms of welcome: child', 'child', H.openArms),
  one('h71-cup-mouth', 'Calling out with a hand beside the mouth: child', 'child', (A) => H.cupMouth(A, 'Right')),
  one('h71-point', 'Pointing at a thing: child', 'child', (A) => H.pointTo(A, 'Left', V(1.2, 0.9, 1.4))),
  one('h71-belly-laugh', 'Belly laugh, both hands on the tummy: child', 'child', H.belly),
  one('h71-warm-palms', 'Warming the palms at a fire: toddler', 'toddler', H.warmPalms),
  one('h71-rub-palms', 'Rubbing cold hands: child', 'child', H.rubPalms),
  one('h71-beckon', 'Beckoning: come along: child', 'child', (A, t) => H.beckon(A, t, 'Right')),
  one('h71-wave', 'Wave from the elbow: child', 'child', (A, t) => H.waveHand(A, t, 'Right')),
  one('h71-hold-hat', 'Holding a hat on in the wind, hands outside the hair: child', 'child', (A) => [...H.holdHead(A, 'Left', 0.2), ...H.holdHead(A, 'Right', 0.2)]),
  one('h71-wave-wide', 'Wide wave in clear air beside the head: child', 'child', (A, t) => H.waveWide(A, t, 'Left')),
  one('h71-rest-hands', 'Idle hands in view beside the body: child', 'child', H.restHands),
  one('h71-catch-flake', 'Catching a snowflake: child', 'child', (A, t) => H.catchFlake(A, t, 'Left')),
];
