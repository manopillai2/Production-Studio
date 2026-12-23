// Episode 70: Tam the puppy (own model tam70, 22 Dec 2026: short puppy legs, all four drawn; the approved ep 62 gait, Animal62): paths and postures as pure functions of song time.
import * as THREE from 'three';
import { Animal62, FARM_SPECIES } from './Farm62Animal.js';
import { poseDog, Path62 } from './Farm62Animals.js';
import { FILM_TAM, filmTam, tamFilm } from './Auld70Film.js';
const { sin, PI, max, min } = Math; const V = (x, y, z) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.3, o = 0.3) => mj((t - a) / i) * (1 - mj((t - b + o) / o));
/** [from, to, path(start [x, z, deg], legs, faces)] : each performance block has its own path (cuts hide the moves between) */
const BLOCKS = [
  [0, 3.0, [-0.86, -1.93, -28], [], []],
  [3.0, 13.4, [0.15, -2.55, 100], [[3.35, 5.35, [[0.62, -3.05], [1.06, -3.55]]]], [[5.3, 160]]],
  [13.4, 51.1, [0.75, -2.3, -60], [], []], [51.1, 79.4, [0.86, -2.62, -75], [], []], [79.4, 105.3, [8.72, -5.3, -40], [], []],
  [105.3, 120.3, [11.6, -2.6, -20], [[106.85, 108.15, [[11.35, -1.6], [11.05, -0.15]], { ease: 'trap' }]], [[108.1, -45]]],
  [120.3, 136.5, [6.5, -4.0, -90], [[123.6, 127.7, [[3.9, -3.95]], { ease: 'trap' }]], []],
  [136.5, 190, [3.15, -2.35, -25], [[159.9, 162.6, [[2.3, -1.75], [0.65, -2.0]]]], []],
];
FARM_SPECIES.tam70 = { file: 'episode-70-cast/tam70', nat: 0.46, H: 0.46, stride: 3.0, lift: 0.24, trotLift: 0.2, v0: 0.5, dv: 0.5, r: 0.093, dipN: 0.5, dipH: 0.3, bpm: 24, dog: true };
export class Tam70 {
  static async create(load) { const s = new Tam70(); s.A = await Animal62.create('dog', load, { name: 'tam70', species: 'tam70' }); s.group = s.A.holder; s.paths = [...FILM_TAM, ...BLOCKS].map(([a, b, st, legs, faces]) => { const L = legs.map(([x, y, p, o]) => [x - a + 0.001, y - a, p, o]); return [a, b, new Path62(st, L, faces.map(([t, d]) => [t - a, d]), { end: b - a + 1, turnRate: 4 })]; }); return s; }
  at(t) { const [a, , p] = this.paths.find((q) => t >= q[0] && t < q[1]) || this.paths.at(-1); return p.at(t - a); }
  headPoint() { return this.A.headPoint.clone(); }
  pose(t, ground, look) {
    const q = this.at(t); const jump = win(t, 107.2, 107.85, 0.3, 0.3);
    // Animal62.pose62 asks for the ground under each lifted foot with a missing z (NaN): on a real terrain that put NaN into all leg bones and the legs were not drawn. Answer those calls (one per leg, in order) with the ground under that leg.
    let i = 0; const k = this.A.k, c = Math.cos(q.heading), s = sin(q.heading); const G = ground; const legs = this.A.q.legs;
    ground = (x, z) => { if (Number.isFinite(x) && Number.isFinite(z)) return G(x, z); const h = legs[i++ % 4].home; return G(q.x + (h.x * c + h.z * s) * k, q.z + (-h.x * s + h.z * c) * k); };
    if (tamFilm(t)) { const { roll, ...f } = filmTam(t); poseDog(this.A, { ...q, look, lookW: look ? 0.8 : 0, ...f }, t, ground, 0.46, 4); if (roll > 0.01) { const o = this.A.holder; o.rotateZ(roll * (2.4 + 0.35 * sin(t * 7))); o.position.y += 0.16 * roll; o.updateMatrixWorld(true); } return; }
    poseDog(this.A, { ...q, look, lookW: look ? 0.8 : 0, sit: 0.85 * max(win(t, -1, 2.9), win(t, 13.4, 52), win(t, 136.5, 159.6, 0.3, 0.35)), bow: win(t, 5.45, 7.4, 0.35), bound: win(t, 106.95, 108.1), wag: t < 1.6 ? 0.35 : 1, hop: 0.10 * jump + 0.02 * (t > 108.3 && t < 110 ? Math.abs(sin((t - 108.3) * PI * 2.2)) : 0) }, t, ground, 0.46, 4);
  }
}
void V;
