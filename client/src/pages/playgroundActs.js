// Pretend-play acts for the Playground: a body move (same pose format as MoveMaker) plus a prop that goes with it.
// u runs 0..1 over one repeat; `place` puts the prop using the character's hand positions in the world.
import * as THREE from 'three';

const one = (seconds) => ({ seconds: { value: seconds }, repeats: { value: 1, min: 1, max: 6 } });
const lerp = (a, b, k) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));
const arc = (a, b, k, h) => { const p = lerp(a, b, k); p.y += 4 * h * k * (1 - k); return p; };

// ---------------- props ----------------
const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
export const PROPS = {
  ball: () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), mat('#e5483b')));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.011, 8, 32), mat('#ffd54a')); band.rotation.x = 1.2; g.add(band);
    return g;
  },
  apple: () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), mat('#c8202f')));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.03), mat('#5b3a1e')); stem.position.y = 0.052; g.add(stem);
    return g;
  },
  cup: () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.09, 24), mat('#3f7fd0')));
    const milk = new THREE.Mesh(new THREE.CircleGeometry(0.036, 24), mat('#ffffff')); milk.rotation.x = -Math.PI / 2; milk.position.y = 0.047; g.add(milk);
    return g;
  },
  phone: () => new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.014), mat('#222831'))),
  balloon: () => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 18), mat('#9b5de5', { roughness: 0.25 })); b.scale.y = 1.2; b.position.y = 0.62; g.add(b);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.03, 0.22, 0), new THREE.Vector3(0, 0.45, 0)]), new THREE.LineBasicMaterial({ color: '#444444' })));
    return g;
  },
};

// ---------------- the acts ----------------
// ctx: { u, t, l, r (hand positions), mid (between the hands), fwd (unit vector the character faces), pos (feet), h (body height) }
const ahead = (ctx, p, d, up = 0) => p.clone().addScaledVector(ctx.fwd, d).setY(p.y + up);
const between = (ctx) => ahead(ctx, ctx.mid, 0.1, 0.02);
const near = (x, centre, width) => Math.min(1, Math.max(0, 1.6 - Math.abs(x - centre) / width));

export const ACTS = {
  throwCatch: {
    label: 'Throw a ball high and catch it', icon: '🤾', match: /\bthrow catch\b|\b(throw|toss|catch)\b.*\bball\b|\bball\b.*\b(throw|toss|catch)\b/, prop: 'ball', face: 'happy',
    params: one(3),
    make: ({ seconds }) => {
      const hold = { armUp: -66, arms: [-46, -16], fores: [-56] };
      return { seconds, keys: [
        { t: 0, pose: hold },
        { t: 0.18, pose: { ...hold, up: -0.05, legs: [-22, 40], spine: [12], arms: [-26, -14], head: [8] } },
        { t: 0.32, pose: { armUp: -58, arms: [-88, -10], fores: [-30], spine: [-8], head: [-18], up: 0.02 } },
        { t: 0.55, pose: { ...hold, head: [-34], neck: [-8], spine: [-8] } }, // watching it at the top
        { t: 0.76, pose: { ...hold, head: [-12], arms: [-62, -18], fores: [-36] } },
        { t: 0.84, pose: { ...hold, up: -0.04, legs: [-18, 32], head: [8], spine: [8] } }, // caught: a little give in the knees
        { t: 1, pose: hold },
      ] };
    },
    place: (ctx, prop) => {
      const { u } = ctx; const hands = between(ctx);
      if (u < 0.3 || u >= 0.8) prop.position.copy(hands);
      else { prop.position.copy(hands); prop.position.y += Math.sin(Math.PI * (u - 0.3) / 0.5) * ctx.h * 0.95; prop.rotation.x = u * 20; }
    },
  },
  dribble: {
    label: 'Bounce a ball', icon: '🏀', match: /\bbounce\b.*\bball\b|\bdribbl/, prop: 'ball', face: 'happy',
    params: one(4),
    make: ({ seconds }) => {
      const high = { rArmUp: -62, rArm: [-52], rFore: [-56], lArmUp: -68, spine: [8], head: [18], legs: [-8, 14], up: -0.015 };
      const low = { ...high, rArm: [-34], rFore: [-14], spine: [14] };
      const keys = [{ t: 0, pose: high }];
      for (let i = 0; i < 6; i++) keys.push({ t: (i + 0.5) / 6, pose: low }, { t: (i + 1) / 6, pose: high });
      return { seconds, keys };
    },
    place: (ctx, prop) => {
      const hand = ahead(ctx, ctx.r, 0.08, -0.07);
      const k = (ctx.u * 6) % 1;
      prop.position.copy(hand); prop.position.y = 0.075 + (hand.y - 0.075) * Math.abs(Math.cos(Math.PI * k));
    },
  },
  kick: {
    label: 'Kick a ball', icon: '⚽', match: /\bkick\b.*\bball\b|\bfootball\b|\bsoccer\b/, prop: 'ball', face: 'happy',
    params: one(2.6),
    make: ({ seconds }) => {
      const back = { rThigh: [22], rShin: [70], lThigh: [-10], lShin: [18], up: -0.03, armUp: -60, lArm: [-35], rArm: [30], spine: [8], head: [18] };
      const hit = { rThigh: [-58], rShin: [8], rFoot: [-15], lThigh: [-8], lShin: [14], armUp: -62, lArm: [30], rArm: [-30], spine: [-8], head: [6] };
      return { seconds, keys: [{ t: 0, pose: { head: [18] } }, { t: 0.18, pose: back }, { t: 0.27, pose: hit }, { t: 0.4, pose: hit }, { t: 0.55, pose: { head: [-6] } }, { t: 1, pose: {} }] };
    },
    place: (ctx, prop) => {
      const start = ahead(ctx, ctx.pos, 0.2, 0.075);
      const k = Math.max(0, (ctx.u - 0.26) / 0.74);
      prop.position.copy(start).addScaledVector(ctx.fwd, k * 2.2); prop.position.y = 0.075 + Math.abs(Math.sin(k * Math.PI * 2.5)) * 0.45 * (1 - k); prop.rotation.x = k * 18;
    },
  },
  eat: {
    label: 'Eat an apple', icon: '🍎', match: /\beat(s|ing)?\b|\bapple\b/, prop: 'apple', face: 'chew',
    params: one(4),
    make: ({ seconds }) => {
      const hold = { rArmUp: -66, rArm: [-42, 14], rFore: [-70, 10], lArmUp: -69, head: [10] };
      const bite = { rArmUp: -60, rArm: [-72, 34], rFore: [-108, 24], rHand: [-10], lArmUp: -69, head: [12] };
      return { seconds, keys: [{ t: 0, pose: hold }, { t: 0.2, pose: bite }, { t: 0.32, pose: bite }, { t: 0.46, pose: hold }, { t: 0.66, pose: bite }, { t: 0.78, pose: bite }, { t: 1, pose: hold }] };
    },
    place: (ctx, prop) => prop.position.copy(lerp(ahead(ctx, ctx.r, 0.04, 0.03), ctx.mouth, 0.85 * Math.max(near(ctx.u, 0.26, 0.08), near(ctx.u, 0.72, 0.08)))),
  },
  drink: {
    label: 'Drink some milk', icon: '🥛', match: /\bdrink|\bsip\b|\bmilk\b|\bjuice\b/, prop: 'cup', face: 'neutral',
    params: one(3.5),
    make: ({ seconds }) => {
      const hold = { rArmUp: -66, rArm: [-42, 14], rFore: [-76, 10], lArmUp: -69, head: [10] };
      const tip = { rArmUp: -58, rArm: [-74, 34], rFore: [-108, 24], rHand: [-12], lArmUp: -69, head: [-4], spine: [-3] };
      return { seconds, keys: [{ t: 0, pose: hold }, { t: 0.3, pose: tip }, { t: 0.68, pose: tip }, { t: 1, pose: hold }] };
    },
    place: (ctx, prop) => { const k = near(ctx.u, 0.49, 0.22); prop.position.copy(lerp(ahead(ctx, ctx.r, 0.04, 0.03), ctx.mouth, 0.85 * k)); prop.rotation.x = -0.8 * k; },
  },
  phone: {
    label: 'Talk on the phone', icon: '📞', match: /phone|\bcall (your|mom|mum|dad|amma|appa)\b/, prop: 'phone', face: 'talk',
    params: one(5),
    make: ({ seconds }) => {
      const ear = (m) => ({ rArmUp: -48, rArm: [-48, 8], rFore: [-124], lArmUp: -69, head: [0, 8 * m, -8], spine: [0, 6 * m] });
      return { seconds, keys: [{ t: 0, pose: {} }, { t: 0.12, pose: ear(0) }, { t: 0.4, pose: ear(1) }, { t: 0.7, pose: ear(-1) }, { t: 0.9, pose: ear(0) }, { t: 1, pose: {} }] };
    },
    place: (ctx, prop) => { prop.position.copy(ahead(ctx, ctx.r, 0.03, 0.04)); prop.rotation.y = Math.atan2(ctx.fwd.x, ctx.fwd.z) + Math.PI / 2; },
  },
  balloon: {
    label: 'Hold a balloon', icon: '🎈', match: /balloon/, prop: 'balloon', face: 'happy',
    params: one(6),
    make: ({ seconds }) => {
      const hold = (m) => ({ rArmUp: -62, rArm: [-42], rFore: [-60], lArmUp: -69, head: [-22, -10 * m], spine: [-3, 0, 3 * m] });
      return { seconds, keys: [{ t: 0, pose: hold(0) }, { t: 0.25, pose: hold(1) }, { t: 0.75, pose: hold(-1) }, { t: 1, pose: hold(0) }] };
    },
    place: (ctx, prop) => { prop.position.copy(ahead(ctx, ctx.r, 0.03)); prop.rotation.z = Math.sin(ctx.t * 2) * 0.12; },
  },
  // "Throw the ball for the dog": the boy throws; the page then sends the dog to fetch it and bring it back.
  fetch: {
    label: 'Throw the ball for the dog', icon: '🦴', match: /\bfetch\b|\b(throw|toss)\b.*\b(dog|puppy)\b/, prop: null, face: 'happy', fetch: true,
    params: one(1.6),
    make: ({ seconds }) => ({ seconds, keys: [
      { t: 0, pose: { rArmUp: -66, rArm: [-46], rFore: [-52] } },
      { t: 0.4, pose: { rArmUp: -60, rArm: [42, -10], rFore: [-80], spine: [-6, -22], head: [0, 14] } },
      { t: 0.6, pose: { rArmUp: -55, rArm: [-95, 8], rFore: [-14], spine: [10, 18], head: [-6] } },
      { t: 1, pose: {} },
    ] }),
  },
};
export const FETCH_RELEASE = 0.55;
// fetch first: "throw the ball for the dog" is not "throw and catch"
export const findAct = (text) => ['fetch', ...Object.keys(ACTS).filter((k) => k !== 'fetch')].find((k) => ACTS[k].match.test(text)) || null;
export const flight = arc;
