// Motion Lab, ep 70 "Auld Lang Syne": the offer of a cup, the paddle in shallow water, the open arc of joined hands (skills/friends70.js).
import * as THREE from 'three';
import { labActor } from '../cast.js';
import * as P from '../../v2/skills/posture.js';
import * as C from '../../v2/skills/contact.js';
import { cupGoal, joinGoals, paddle } from '../../v2/skills/friends70.js';
import { stand2 } from '../../../Fable69Lab.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = Math.PI / 180; const flat = () => 0;
const man = async (load, lib, profile, name) => { const A = C.prepare(await labActor(load, profile, name)); return { A, K: { S: P.sizes(A), lib, ground: flat } }; };
const put = (A, g, k = 1) => C.placeHand(A, g.side, g, k, { curl: 0.5 });

const arc = { id: 'f70-ring-arc-5', title: 'Open arc of five, hands joined, slow swings', group: 'Ep 70 friends', duration: 7, source: 'mixed',
  async build({ load, lib }) {
    const who = [['elderly', -1.35], ['elderly', -0.57], ['child', 0.2], ['toddler', 0.86], ['child', 1.52]]; const L = []; for (const [p, x] of who) L.push({ ...(await man(load, lib, p, `${p}${x}`)), x }); let gap = 0;
    return { actors: L.map((q) => q.A), focus: () => ({ x: 0, z: 0, height: 1.5 }),
      pose(t) { const s = 0.42 * Math.sin(t * 6.2); L.forEach(({ A, K, x }, i) => { A.reset(); stand2(A, K, { at: [x, 0.09 * x * x], h: -x * 9, t: t + i, sway: 3 * Math.sin(t * 6.2 - i * 0.2) }); }); gap = 0; for (let i = 0; i < 4; i++) { const [g, h] = joinGoals(L[i].A, 'Left', L[i + 1].A, 'Right', s); gap = Math.max(gap, put(L[i].A, g), put(L[i + 1].A, h)); } },
      checks: () => [{ name: 'hand gap', value: gap * 100, limit: 2, unit: 'cm' }] };
  } };
const wade = { id: 'f70-paddle-child', title: 'Paddling: lifted knees in shallow water: child', group: 'Ep 70 friends', duration: 6, source: 'mixed',
  async build({ load, lib }) { const { A, K } = await man(load, lib, 'child', 'child'); let slide = 0, last = null;
    return { actors: [A], focus: () => ({ x: 0, z: 0, height: 1.2 }),
      pose(t) { A.reset(); paddle(A, K, { at: [0, 0], h: 0, t, t0: 0.3, t1: 5.8, per: 0.5, high: 0.1, adv: [0, 0.03] }); slide = 0; const now = ['Left', 'Right'].map((s) => A.pos(`${s}Foot`)); if (last && t > last.t) now.forEach((p, i) => { if (p.y < K.S.ankleY + 0.004 && last.p[i].y < K.S.ankleY + 0.004) slide = Math.max(slide, Math.hypot(p.x - last.p[i].x, p.z - last.p[i].z)); }); last = { t, p: now }; },
      checks: () => [{ name: 'planted foot slide per frame', value: slide * 100, limit: 0.8, unit: 'cm' }] }; } };
const offer = { id: 'f70-offer-cup', title: 'Offering a cup in two hands; the friend takes it: children', group: 'Ep 70 friends', duration: 5, source: 'mixed',
  async build({ load, lib }) { const a = await man(load, lib, 'child', 'giver'), b = await man(load, lib, 'toddler', 'taker'); const r = 0.05, h = 0.1; const cup = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 24), new THREE.MeshStandardMaterial({ color: '#FFF6E4' })); m.position.y = h / 2; cup.add(m); let gap = 0; const e = C.ease;
    return { actors: [a.A, b.A], props: cup, focus: () => ({ x: 0, z: 0, height: 1.2 }),
      pose(t) { a.A.reset(); b.A.reset(); stand2(a.A, a.K, { at: [-0.32, 0], h: 65, t, lean: 11 }); stand2(b.A, b.K, { at: [0.28, 0], h: -65, t: t + 1, lean: 8 }); const y = a.A.pos('Neck').y * 0.68; cup.position.lerpVectors(V(-0.16, y, 0.1), V(0, y - 0.03, 0.1), e(t, 0.6, 1.4)).lerp(V(0.14, y - 0.06, 0.1), e(t, 3.0, 3.7)); cup.updateMatrixWorld(true); gap = 0;
        const ka = 1 - e(t, 2.5, 3.0), kb = e(t, 1.6, 2.2); for (const s of ['Left', 'Right']) { const g = put(a.A, cupGoal(a.A, s, cup, { ang: 60, yf: 0.42, r, h, out: 0.05 * (1 - ka) }), ka); if (ka > 0.99) gap = Math.max(gap, g); const q = put(b.A, cupGoal(b.A, s, cup, { ang: 66, yf: 0.62, r, h, out: 0.05 * (1 - kb) }), kb); if (kb > 0.99) gap = Math.max(gap, q); } },
      checks: () => [{ name: 'hand to cup', value: gap * 100, limit: 2.5, unit: 'cm' }] }; } };
void D;
export default [arc, wade, offer];
