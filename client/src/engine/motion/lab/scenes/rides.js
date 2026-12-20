// Lab scenes: rides (cycling, swing, slide, seesaw). Body movement hand-built (v2/skills/rides.js) over a captured sit.
import { labActor } from '../cast.js';
import * as K from '../../v2/skills/rides.js';

const { V, D, rx, lerp, clamp, smooth } = K;
const SIDES = [['Left', 1], ['Right', -1]];

function kit(THREE) {
  const mats = {}; const mat = (c) => (mats[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  const add = (parent, geo, c) => { const m = new THREE.Mesh(geo, mat(c)); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  return {
    group: (parent) => { const g = new THREE.Group(); parent?.add(g); return g; },
    box: (parent, w, h, d, c, p = V()) => { const m = add(parent, new THREE.BoxGeometry(w, h, d), c); m.position.copy(p); return m; },
    rod: (parent, a, b, r, c) => { const d = b.clone().sub(a); const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), 8), c); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; },
    wheel: (parent, r, w, p) => { const g = new THREE.Group(); g.position.copy(p); parent.add(g); const tyre = add(g, new THREE.TorusGeometry(r - w, w, 8, 24), '#5b6b7a'); tyre.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { const s = add(g, new THREE.BoxGeometry(w * 0.6, (r - w) * 2, w * 0.6), '#eef2f5'); s.rotation.x = i * Math.PI / 3; } return g; },
  };
}
const world = (o, p = V()) => o.localToWorld(p.clone());
const frameOf = (o, p = V()) => ({ p: world(o, p), q: o.getWorldQuaternion(o.quaternion.clone()) });
const cast1 = (motion, lib, A, profile, end) => new motion.MotionCast({ lib, end, people: [{ name: A.name, profile, actor: A, start: [0, 0, 0], idle: ['sit_chair_idle'], events: [] }] }).bake();

// ------------------------------------------------------------------------------------------------ cycling
function cycleScene({ id, title, profile, trike }) {
  return {
    id, title, group: 'Rides', duration: 7, source: 'hand-built',
    async build({ motion, load, lib, THREE }) {
      const A = await labActor(load, profile); const R = K.riderBody(A); const cast = cast1(motion, lib, A, profile, this.duration + 1);
      const k = kit(THREE); const props = new THREE.Group();
      const pedalTop = 0.007; const crank = K.fitCrank(R, (trike ? 48 : 27) * D, pedalTop, 0.21 * R.leg, (trike ? 35 : 22) * D);
      const Rf = trike ? Math.max(crank.r + 0.04, 0.42 * R.leg) : 0.45 * R.leg; const gear = trike ? 1 : 1.5;
      const axis = V(0, trike ? Rf : crank.r + 0.035, 0); // crank axle, bike frame
      const hip = axis.clone().add(crank.hip);
      const footX = R.footX + 0.014; const Rr = trike ? 0.34 * R.leg : Rf;
      const fz = trike ? axis.z : axis.z + crank.r + 0.075 + Rf; const bz = trike ? hip.z - 0.08 : hip.z - 0.05; const wb = fz - bz;
      const path = K.weavePath(trike ? 0.3 : 0.45, 3.2, wb); const speed = (trike ? 0.75 : 1.1) * 2 * Math.PI * Rf * gear;

      const bike = k.group(props); const steer = k.group(bike); steer.position.set(0, 0, fz);
      const front = k.wheel(steer, Rf, trike ? 0.016 : 0.012, V(0, Rf, 0));
      const rear = []; for (const x of trike ? [-0.11, 0.11] : [0]) rear.push(k.wheel(bike, Rr, trike ? 0.016 : 0.012, V(x, Rr, bz)));
      const stab = []; if (!trike) for (const x of [-0.1, 0.1]) { stab.push(k.wheel(bike, Rr * 0.45, 0.008, V(x, Rr * 0.45 + 0.009, bz))); k.rod(bike, V(x, Rr * 0.45 + 0.009, bz), V(0, Rr, bz), 0.006, '#8fa3b5'); }
      const saddleZ = hip.z - 0.72 * R.thighR - 0.028;
      const saddle = k.box(bike, 0.085, 0.022, 0.056, '#f08a7a', V(0, 0, saddleZ));
      const nose = k.box(bike, 0.022, 0.018, 0.04, '#f08a7a', V(0, 0, saddleZ + 0.045));
      const post = k.rod(bike, V(0, 0, 0), V(0, 1, 0), 0.009, '#7ec8e3'); // placed after the fit
      // cranks: on the front axle (tricycle) or on the frame (bicycle)
      const crankHost = k.group(trike ? steer : bike); crankHost.position.set(0, axis.y, trike ? 0 : axis.z);
      const inner = trike ? 0.022 : 0.026; const pedals = [];
      for (const [, m] of SIDES) {
        const arm = k.group(crankHost); k.rod(arm, V(m * inner, 0, 0), V(m * inner, crank.r, 0), 0.006, '#8fa3b5'); k.rod(arm, V(m * inner, crank.r, 0), V(m * footX, crank.r, 0), 0.005, '#8fa3b5');
        const pedal = k.group(crankHost); k.box(pedal, 0.04, pedalTop * 2, 0.045, '#ffd166'); pedals.push({ arm, pedal });
      }
      const gripR = 0.011; const grips = [V(), V()]; // in the steering group
      const seatY = () => hip.y - R.drop;
      const lean = (trike ? 6 : 16) * D;
      const pose = (t) => {
        cast.pose(t);
        const s = K.rideDistance(t, speed); const P = path(s); const th = P.sf / Rf / gear;
        const tilt = trike ? 0 : clamp(Math.atan(speed * speed * P.k / 9.81) * smooth(t / 1.6), -5 * D, 5 * D);
        bike.position.set(P.x, 0, P.z); bike.quaternion.setFromAxisAngle(V(0, 1, 0), P.psi).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -tilt));
        steer.rotation.y = Math.atan(wb * P.k);
        front.rotation.x = P.sf / Rf; for (const w of rear) w.rotation.x = s / Rr; for (const w of stab) w.rotation.x = s / (Rr * 0.45);
        for (let i = 0; i < 2; i++) { const a = th + i * Math.PI; pedals[i].arm.rotation.x = a; pedals[i].pedal.position.set(SIDES[i][1] * footX, crank.r * Math.cos(a), crank.r * Math.sin(a)); pedals[i].pedal.quaternion.copy(rx(K.ankling(a))); }
        saddle.position.y = seatY() - 0.011; nose.position.y = seatY() - 0.012;
        bike.updateMatrixWorld(true);
        const seat = frameOf(bike, V(0, seatY(), hip.z));
        const rock = 2.2 * D * Math.sin(th) * smooth(t / 1.6);
        K.mountSeat(A, R, seat, { pitch: lean * 0.45, roll: rock, lean: lean * 0.55, neck: -lean * 0.7, side: 0.004 * Math.sin(th) });
        for (let i = 0; i < 2; i++) {
          const ped = pedals[i].pedal; const q = ped.getWorldQuaternion(new THREE.Quaternion());
          K.setLeg(A, R, SIDES[i][0], K.ankleOver(R, world(ped, V(0, pedalTop, 0)), q), q, { out: 0.06 });
        }
        K.hold(A, SIDES.map(([side], i) => [side, world(steer, grips[i]).add(V(0, gripR, 0).applyQuaternion(seat.q)), V(0, -1, 0).applyQuaternion(seat.q), V(0, -0.1, 1).applyQuaternion(seat.q)]));
        A.holder.updateMatrixWorld(true);
        return { seat, th };
      };
      const hw = 0.043, z1 = -0.72 * R.thighR, z0 = z1 - 0.055; // the saddle's flat part, relative to the hips
      // fit: grips where the leaning trunk's arms reach them
      const gripsFromShoulders = () => { pose(0); for (let i = 0; i < 2; i++) { const sh = A.pos(`${SIDES[i][0]}Arm`); const d = V(SIDES[i][1] * 0.12, -0.55, 0.83).normalize(); grips[i].copy(steer.worldToLocal(sh.addScaledVector(d, 0.8 * R.arm))); } };
      gripsFromShoulders(); gripsFromShoulders();
      // the frame parts follow the fit
      const top = V(0, seatY() - 0.022, saddleZ); post.removeFromParent(); k.rod(bike, V(0, axis.y, axis.z - (trike ? 0.06 : 0)), top, 0.009, '#7ec8e3');
      const barY = (grips[0].y + grips[1].y) / 2, barZ = (grips[0].z + grips[1].z) / 2; const gx = Math.abs(grips[0].x);
      const head = V(0, 2 * Rf + 0.02, trike ? 0.01 : -0.03); const bar = V(0, barY, barZ);
      k.rod(steer, head, bar, 0.009, '#7ec8e3'); k.rod(steer, V(-gx - 0.02, barY, barZ), V(gx + 0.02, barY, barZ), 0.008, '#8fa3b5');
      for (const x of [-0.022, 0.022]) k.rod(steer, V(x, Rf, 0), V(x, head.y, head.z), 0.006, '#7ec8e3');
      for (const g of grips) k.rod(steer, g.clone().add(V(-0.02, 0, 0)), g.clone().add(V(0.02, 0, 0)), gripR, '#f08a7a');
      const down = V(0, axis.y, axis.z - (trike ? 0.06 : 0));
      k.rod(bike, down, V(0, Math.min(head.y, 2 * Rf + 0.01), fz + head.z - 0.02), 0.009, '#7ec8e3');
      for (const x of trike ? [-0.11, 0.11] : [0]) k.rod(bike, down, V(x, Rr, bz), 0.008, '#7ec8e3');
      if (trike) k.rod(bike, V(-0.11, Rr, bz), V(0.11, Rr, bz), 0.006, '#8fa3b5');

      return {
        actors: [A], props, pose,
        checks(t) {
          const { seat } = pose(t);
          const feet = [0, 1].map((i) => K.lowest(i ? R.sets.footR : R.sets.footL, frameOf(pedals[i].pedal), 0.035, -0.03, 0.03)).map((y) => (y === null ? null : y - pedalTop));
          const W = (o, p) => world(o, p);
          const solids = [K.ground, K.disc(frameOf(front), Rf, 0.014), ...rear.map((w) => K.disc(frameOf(w), Rr, 0.014)),
            K.capsule(W(steer, head), W(steer, bar), 0.009), K.capsule(W(steer, V(-gx + 0.03, barY, barZ)), W(steer, V(gx - 0.03, barY, barZ)), 0.008),
            K.capsule(W(bike, down), W(bike, top), 0.009, /Hips|UpLeg/), K.capsule(W(bike, down), W(bike, V(0, 2 * Rf + 0.01, fz + head.z - 0.02)), 0.009)];
          const out = K.rideChecks(A, { seat: K.seatContact(A, R, frameOf(bike, V(0, seatY(), hip.z)), hw, z0, z1), feet, grips: SIDES.map(([side], i) => [side, W(steer, grips[i]).add(V(0, gripR, 0).applyQuaternion(seat.q))]), solids });
          out.push({ name: 'body in prop', value: Math.max(0, K.bodyDepth(R, solids)) * 100, limit: 1, unit: 'cm' });
          const slip = Math.abs(front.rotation.x - gear * pedals[0].arm.rotation.x) * Rf * 100; out.push({ name: 'crank vs wheel', value: slip, limit: 0.1, unit: 'cm' });
          return out;
        },
        focus(t) { const P = path(K.rideDistance(t, speed)); return { x: P.x, z: P.z, height: R.leg * 5 }; },
      };
    },
  };
}

// ------------------------------------------------------------------------------------------------ swing
const swing = {
  id: 'swing-child', title: 'Swing: child pumping', group: 'Rides', duration: 8, source: 'hand-built',
  async build({ motion, load, lib, THREE }) {
    const A = await labActor(load, 'child'); const R = K.riderBody(A); const cast = cast1(motion, lib, A, 'child', this.duration + 1);
    const k = kit(THREE); const props = new THREE.Group();
    const L = 0.85; const seatLow = R.leg + 0.06; const pivot = V(0, seatLow + L, 0); const rope = R.hipX + R.thighR + 0.032;
    const arm = k.group(props); arm.position.copy(pivot);
    const board = k.box(arm, rope * 2 + 0.03, 0.025, 0.075, '#f4a261', V(0, -L - 0.0125, -0.022));
    for (const m of [-1, 1]) k.rod(arm, V(m * rope, -L, 0), V(m * rope, 0, 0), 0.008, '#8d99ae');
    k.rod(props, V(-0.45, pivot.y, 0), V(0.45, pivot.y, 0), 0.025, '#90be6d');
    for (const m of [-0.45, 0.45]) for (const z of [-0.35, 0.35]) k.rod(props, V(m, 0, z), V(m, pivot.y, 0), 0.022, '#90be6d');
    const gripY = () => R.drop + R.trunk * 1.15;
    const pose = (t) => {
      cast.pose(t);
      const S = K.swingState(t, L, 10 * D, 32 * D); arm.rotation.x = -S.angle; arm.updateMatrixWorld(true);
      const seat = frameOf(arm, V(0, -L, 0)); const lean = lerp(9, -20, S.k) * D;
      K.mountSeat(A, R, seat, { pitch: lean * 0.35, lean: lean * 0.65, neck: -lean * 0.6 });
      const flex = lerp(92, 24, S.k) * D; const el = lerp(-84, -12, S.k) * D; // hip -> ankle: elevation and length
      for (const [side, m] of SIDES) {
        const hipP = A.pos(`${side}UpLeg`); const ankle = hipP.add(V(m * 0.006, Math.sin(el), Math.cos(el)).multiplyScalar(R.reach(flex)).applyQuaternion(seat.q));
        // foot square to the shin, a little toe-down when tucked and toe-up when the legs are thrown out
        K.setLeg(A, R, side, ankle, (shin) => { const l = shin.applyQuaternion(seat.q.clone().invert()); return seat.q.clone().multiply(rx(-Math.atan2(l.z, -l.y) + lerp(10, -4, S.k) * D)); }, { out: 0.05, up: 0.8 });
      }
      const grips = SIDES.map(([side, m]) => { // palm on the inner side of the rope, fingers round it
        const local = V(m * (rope - 0.008), gripY(), 0);
        return [side, world(arm, V(local.x, -L + local.y, 0)), V(m, 0, 0).applyQuaternion(seat.q), V(0, 0, 1).applyQuaternion(seat.q)];
      });
      K.hold(A, grips); A.holder.updateMatrixWorld(true);
      return { seat, grips };
    };
    return {
      actors: [A], props, pose,
      checks(t) {
        const { seat, grips } = pose(t);
        const solids = [K.ground, K.box(seat, V(0, -0.0125, -0.022), V(rope + 0.015, 0.0125, 0.037), /Hips|UpLeg/), ...[-1, 1].map((m) => K.capsule(world(arm, V(m * rope, -L, 0)), world(arm, V(m * rope, 0, 0)), 0.008))];
        const out = K.rideChecks(A, { seat: K.seatContact(A, R, seat, rope, -0.06, -0.005), grips: grips.map(([s, p]) => [s, p]) });
        out.push({ name: 'body in prop', value: Math.max(0, K.bodyDepth(R, solids)) * 100, limit: 1, unit: 'cm' });
        return out;
      },
      focus() { return { x: 0, z: 0, height: pivot.y + 0.1 }; },
    };
  },
};

// ------------------------------------------------------------------------------------------------ slide
const slide = {
  id: 'slide-child', title: 'Slide: sit, slide down, stop', group: 'Rides', duration: 7, source: 'hand-built',
  async build({ motion, load, lib, THREE }) {
    const A = await labActor(load, 'child'); const R = K.riderBody(A); const cast = cast1(motion, lib, A, 'child', this.duration + 1);
    const k = kit(THREE); const props = new THREE.Group();
    const slope = 34 * D; const prof = K.slideProfile({ top: 0.66, flat: 0.32, crest: 0.35, incline: 0.7, foot: 0.5, out: 0.55, slope });
    const half = R.hipX + R.thighR + 0.045; const rail = R.drop + 0.09;
    for (let s = 0; s < prof.len; s += 0.04) {
      const a = prof.at(s), b = prof.at(Math.min(prof.len, s + 0.04)); const c = a.p.clone().add(b.p).multiplyScalar(0.5); const mid = prof.at(s + 0.02);
      const g = k.group(props); g.position.copy(c); g.rotation.x = mid.beta;
      k.box(g, half * 2 + 0.03, 0.02, 0.044, '#ffd166', V(0, -0.01, 0));
      for (const m of [-1, 1]) { k.box(g, 0.02, rail - 0.01, 0.044, '#f4845f', V(m * (half + 0.005), (rail - 0.01) / 2 - 0.01, 0)); k.rod(props, a.p.clone().addScaledVector(a.n, rail - 0.012).setX(m * half), b.p.clone().addScaledVector(b.n, rail - 0.012).setX(m * half), 0.012, '#e76f51'); }
    }
    for (const s of [0.05, 0.3, prof.len * 0.55]) { const a = prof.at(s); for (const m of [-1, 1]) k.rod(props, V(m * half, 0, a.p.z), V(m * half, a.p.y - 0.02, a.p.z), 0.016, '#90be6d'); }
    for (let i = 1; i <= 4; i++) k.box(props, half * 2, 0.025, 0.07, '#90be6d', V(0, 0.66 * i / 5, -0.02 - (5 - i) * 0.07));
    const s0 = 0.16, s1 = prof.len - 0.3; const toeUp = 32 * D; const footY = K.soleDepth(R, A, -toeUp);
    const where = (t) => { const u = clamp((t - 1.3) / 3.4); return lerp(s0, s1, u < 0.62 ? (u * u) / (0.62 * 1) : 1 - (1 - u) ** 2 / (1 - 0.62)); };
    const pose = (t) => {
      cast.pose(t);
      const s = where(t); const a = prof.at(s); const seat = { p: a.p, q: rx(a.beta) };
      const moving = smooth((t - 1.0) / 0.5) * (1 - smooth((t - 4.4) / 0.6));
      const lean = -a.beta * 0.55 + lerp(8, -4, moving) * D;
      K.mountSeat(A, R, seat, { pitch: 0, lean, neck: -lean * 0.5 });
      for (const [side, m] of SIDES) {
        const hipP = A.pos(`${side}UpLeg`); const want = R.reach(lerp(48, 30, moving) * D);
        const ankleAt = (d) => { const f = prof.at(s + d); return { p: f.p.clone().addScaledVector(f.n, footY).setX(m * (R.footX + 0.012)), f }; };
        let lo = 0.04, hi = R.leg + 0.1; for (let n = 0; n < 24; n++) { const d = (lo + hi) / 2; if (ankleAt(d).p.distanceTo(hipP) > want) hi = d; else lo = d; }
        const { p, f } = ankleAt(lo); K.setLeg(A, R, side, p, rx(f.beta - toeUp), { out: 0.05, up: 0.8 });
      }
      const grips = SIDES.map(([side, m]) => { const h = prof.at(s + 0.02); const p = h.p.clone().addScaledVector(h.n, rail).setX(m * half); return [side, p, h.n.clone().negate(), V(0, 0, 1).applyQuaternion(rx(h.beta))]; });
      K.hold(A, grips); A.holder.updateMatrixWorld(true);
      return { s, seat, grips };
    };
    return {
      actors: [A], props, pose,
      checks(t) {
        const { s, seat: frame, grips } = pose(t); const p = V();
        const low = (set, a, b) => { let y = Infinity; for (const v of set) { K.vertexPoint(v, p); y = Math.min(y, K.aboveProfile(prof, p, s + a, s + b)); } return y; };
        const contact = K.seatContact(A, R, frame, half, -0.045, 0.045);
        const seat = [contact[0], Math.max(0, -low(R.sets.seat.filter((_, i) => i % 3 === 0), -0.15, 0.2))];
        const solids = [(q) => (Math.abs(q.x) < half ? -K.aboveProfile(prof, q, s - 0.2, s + 0.35, 0.02) : 0), K.ground];
        const out = K.rideChecks(A, { seat, grips: grips.map(([sd, q]) => [sd, q]) });
        for (const set of [R.sets.footL, R.sets.footR]) out.push({ name: 'foot off the slide', value: Math.abs(low(set, 0, 0.4)) * 100, limit: 1.5, unit: 'cm' });
        out.push({ name: 'body in prop', value: Math.max(0, K.bodyDepth(R, solids)) * 100, limit: 1.5, unit: 'cm' });
        return out;
      },
      focus(t) { const a = prof.at(where(t)); return { x: 0, z: a.p.z, height: 1.3 }; },
    };
  },
};

// ------------------------------------------------------------------------------------------------ seesaw
const seesaw = {
  id: 'seesaw-children', title: 'Seesaw: two children', group: 'Rides', duration: 8, source: 'hand-built',
  async build({ motion, load, lib, THREE }) {
    const people = [await labActor(load, 'child', 'first'), await labActor(load, 'child', 'second')];
    const riders = people.map((A) => ({ A, R: K.riderBody(A), cast: cast1(motion, lib, A, 'child', this.duration + 1) }));
    const R0 = riders[0].R; const k = kit(THREE); const props = new THREE.Group();
    const Lb = 0.7, thick = 0.035, width = 0.044, amp = 13 * D, seatAt = Lb - 0.07;
    const low = R0.ankleH + R0.reach(92 * D) - 0.01; // pelvis-to-ground at the bottom: knees deeply bent
    const pivot = V(0, low - R0.thighR + seatAt * Math.sin(amp), 0);
    const beam = k.group(props); beam.position.copy(pivot);
    k.box(beam, width, thick, Lb * 2, '#f4a261', V(0, -thick / 2, 0));
    for (const end of [-1, 1]) k.box(beam, 0.12, 0.012, 0.075, '#e76f51', V(0, -0.006, end * (seatAt + 0.025)));
    const stand = k.group(props); for (const x of [-0.07, 0.07]) for (const z of [-0.12, 0.12]) k.rod(stand, V(x, 0, z), V(x, pivot.y - thick / 2, 0), 0.018, '#90be6d');
    k.rod(stand, V(-0.08, pivot.y - thick / 2 - 0.015, 0), V(0.08, pivot.y - thick / 2 - 0.015, 0), 0.015, '#8d99ae');
    const handle = V(0, 0, 0.19); const hy = () => R0.drop + R0.trunk * 0.45; const gx = 0.06;
    const bars = [1, -1].map((end) => { const g = k.group(beam); g.position.set(0, 0, -end * seatAt); g.rotation.y = end > 0 ? 0 : Math.PI; return g; });
    const angle = (t) => amp * Math.tanh(1.8 * Math.sin(2 * Math.PI * t / 2.8)) / Math.tanh(1.8);
    const ride = (i, t) => {
      const { A, R } = riders[i]; const end = i ? -1 : 1; // rider 0 sits on the -z end facing +z: up when the angle is positive
      const seat = frameOf(bars[i]); const phi = angle(t) * end; // + = this rider's end is up
      const bottom = smooth((1 - phi / amp) / 2); // 1 at the low end
      const lean = lerp(4, 14, bottom) * D;
      K.mountSeat(A, R, seat, { pitch: lean * 0.3, lean: lean * 0.7, neck: -lean * 0.6 });
      const fwd = V(0, 0, end); const zSeat = -end * seatAt * Math.cos(amp);
      for (const [side] of SIDES) {
        const hipP = A.pos(`${side}UpLeg`); const x = hipP.x + Math.sign(hipP.x) * (width / 2 + 0.06 - R.hipX);
        const hang = R.reach(34 * D) * 0.93; const lift = Math.max(0, hipP.y - hang - R.ankleH);
        const pitch = 20 * D * smooth(lift / 0.06); const yaw = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), end > 0 ? 0 : Math.PI);
        const footQ = yaw.multiply(rx(pitch));
        const ball = V(x, lift, zSeat + fwd.z * (0.09 + R.ball)); const ankle = K.ankleOver(R, ball, footQ);
        const d = ankle.clone().sub(hipP); const max = R.reach(20 * D); if (d.length() > max) ankle.copy(hipP).addScaledVector(d, max / d.length());
        K.setLeg(A, R, side, ankle, footQ, { out: 0.75, up: 0.7 });
      }
      const grips = SIDES.map(([side, mm]) => [side, world(bars[i], V(mm * gx, hy() + 0.009, handle.z)), V(0, -1, 0).applyQuaternion(seat.q), V(0, -0.2, 1).applyQuaternion(seat.q)]);
      K.hold(A, grips); A.holder.updateMatrixWorld(true);
      return { seat, grips, phi };
    };
    const pose = (t) => { for (const r of riders) r.cast.pose(t); beam.rotation.x = angle(t); beam.updateMatrixWorld(true); return [ride(0, t), ride(1, t)]; };
    // the handles
    for (const g of bars) { k.rod(g, V(0, 0, handle.z), V(0, hy(), handle.z), 0.009, '#8d99ae'); k.rod(g, V(-gx - 0.025, hy(), handle.z), V(gx + 0.025, hy(), handle.z), 0.009, '#e76f51'); }
    return {
      actors: people, props, pose,
      checks(t) {
        const states = pose(t); const out = [];
        states.forEach((S, i) => {
          const { A, R } = riders[i];
          out.push(...K.rideChecks(A, { seat: K.seatContact(A, R, S.seat, 0.06, -0.06, -0.008), grips: S.grips.map(([sd, p]) => [sd, p]) }));
          const atBottom = S.phi < -0.95 * amp;
          for (const set of [R.sets.footL, R.sets.footR]) { const y = K.lowest(set, { p: V(), q: new THREE.Quaternion() }, 9, -9, 9); out.push({ name: 'foot off ground at the low end', value: atBottom ? Math.abs(y) * 100 : 0, limit: 1, unit: 'cm' }); }
          const solids = [K.ground, K.box(frameOf(beam), V(0, -thick / 2, 0), V(width / 2, thick / 2, Lb), /Hips|UpLeg/), K.capsule(world(bars[i], V(0, 0, handle.z)), world(bars[i], V(0, hy(), handle.z)), 0.009)];
          out.push({ name: 'body in prop', value: Math.max(0, K.bodyDepth(R, solids)) * 100, limit: 1.5, unit: 'cm' });
        });
        return out;
      },
      focus() { return { x: 0, z: 0, height: 1.2 }; },
    };
  },
};

export default [
  cycleScene({ id: 'bike-child', title: 'Cycling: child on a bicycle with stabilisers', profile: 'child', trike: false }),
  cycleScene({ id: 'trike-child', title: 'Cycling: child on a tricycle', profile: 'child', trike: true }),
  cycleScene({ id: 'trike-toddler', title: 'Cycling: toddler on a tricycle', profile: 'toddler', trike: true }),
  swing, slide, seesaw,
];
