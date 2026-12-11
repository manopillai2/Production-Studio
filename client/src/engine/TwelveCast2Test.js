// Test-only: the four v2 heroes standing in a row (no choreography) for close-ups of dress, faces, hats, hands and props. Not used by the film.
import * as THREE from 'three';
import { makeJuno, makePoppy, makeBo, makeNana } from './TwelveCast2Figures.js';
import { makePose } from './TwelveCast2Rig.js';
export function buildFigs() {
  const group = new THREE.Group(); const figs = [makeJuno(), makePoppy(), makeBo(), makeNana()]; const out = [];
  figs.forEach((f, i) => { group.add(f.group); const p = makePose(); p.x = (i - 1.5) * 0.9; p.z = 0; p.foot[0].x = p.x + f.P.hx; p.foot[1].x = p.x - f.P.hx; for (const ft of p.foot) { ft.z = 0; ft.y = 0; ft.yaw = 0; }
    p.smile = 0.7; p.hand[0] = { x: p.x + f.P.sx + 0.03, y: f.P.shY - f.P.AL * 0.95, z: 0.02 }; p.hand[1] = { x: p.x - f.P.sx - 0.03, y: f.P.shY - f.P.AL * 0.95, z: 0.02 }; out.push({ f, p }); });
  const update = (t) => { for (const { f, p } of out) { f.body(p); f.limbs(p); } };
  const probe = () => ({ members: out.map(({ f }) => ({ name: f.spec.name, fit: f.S.fit })) });
  return { group, update, probe };
}
