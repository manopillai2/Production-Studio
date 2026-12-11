// "The Twelve Days of Christmas" (episode 51): code-built toy creatures and toy people, ONE style and ONE level of detail.
// Everything is round, soft and big-eyed. A builder returns { group, parts } and the stage poses `parts` as functions of song time.
// Units are metres, y up, the character faces +z, feet on y = 0. Opt-in (only the Twelve stage imports this file).
import * as THREE from 'three';

const { PI, sin, cos } = Math;
const cache = new Map();
export const mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o })); return cache.get(k); };
const glow = (color, i = 1.2) => new THREE.MeshStandardMaterial({ color: '#222', emissive: color, emissiveIntensity: i, roughness: 0.5 });
export const G = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent?.add(g); return g; };
export const mesh = (parent, geo, m, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.scale.set(...scale); o.rotation.set(...rot); o.castShadow = true; o.receiveShadow = true; parent?.add(o); return o;
};
const SPH = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
export const ball = (parent, color, r, pos, scale = [1, 1, 1], o = {}) => mesh(parent, SPH(r), mat(color, o), pos, scale);
export const cyl = (parent, color, r1, r2, h, pos, rot = [0, 0, 0], seg = 14, o = {}) => mesh(parent, new THREE.CylinderGeometry(r1, r2, h, seg), mat(color, o), pos, [1, 1, 1], rot);
export const cone = (parent, color, r, h, pos, rot = [0, 0, 0], seg = 16) => mesh(parent, new THREE.ConeGeometry(r, h, seg), mat(color), pos, [1, 1, 1], rot);
export const cap = (parent, color, r, len, pos, rot = [0, 0, 0]) => mesh(parent, new THREE.CapsuleGeometry(r, len, 6, 12), mat(color), pos, [1, 1, 1], rot);

/** two big shiny eyes (white, dark pupil, highlight) in a group that blinks by scaling y */
export function eyes(parent, x, y, z, r, o = {}) {
  const g = G(parent, [0, y, z]); const out = { g, lids: [] };
  for (const s of [-1, 1]) {
    const e = G(g, [s * x, 0, 0]);
    ball(e, '#ffffff', r, [0, 0, 0], [1, 1.12, 0.62]);
    ball(e, o.iris || '#2a1a12', r * 0.66, [s * -r * 0.04, -r * 0.02, r * 0.42], [1, 1.12, 0.5]);
    ball(e, '#0b0b0e', r * 0.38, [s * -r * 0.04, -r * 0.02, r * 0.56], [1, 1.12, 0.4]);
    ball(e, '#ffffff', r * 0.17, [r * 0.18, r * 0.22, r * 0.68], [1, 1, 0.5], { emissive: '#ffffff', emissiveIntensity: 0.6 });
    out.lids.push(e);
  }
  return out;
}
export const smile = (parent, w, pos, color = '#7a2a28', tube = 0.012) => {
  const m = mesh(parent, new THREE.TorusGeometry(w, tube, 8, 20, PI * 0.8), mat(color), pos, [1, 1, 1], [0, 0, PI * 1.1]); m.castShadow = false; return m;
};
export const blush = (parent, x, y, z, r) => { for (const s of [-1, 1]) { const b = ball(parent, '#ff8f9c', r, [s * x, y, z], [1, 0.7, 0.25], { roughness: 1 }); b.castShadow = false; } };

// -------------------------------------------------------------- birds
/** generic round toy bird. kind: partridge, dove, hen, colly, goose, swan, duckling */
export function bird(kind, o = {}) {
  const P = {
    partridge: { body: '#a9724a', belly: '#e7c9a0', beak: '#f0a030', s: 0.34, neck: 0, tail: 'fan', crest: '#5a3320', cheek: '#f4e6cf' },
    dove: { body: '#f4f1ea', belly: '#ffffff', beak: '#f2a548', s: 0.3, neck: 0, tail: 'fan', crest: null, ring: '#2c2c33' },
    hen: { body: '#fff3df', belly: '#fffaf0', beak: '#f4a53a', s: 0.4, neck: 0, tail: 'up', crest: '#e0353a', wattle: '#e0353a', beret: o.beret || '#2447b8' },
    colly: { body: '#25252d', belly: '#34343e', beak: '#ffb22c', s: 0.3, neck: 0, tail: 'fan', crest: null, eyeRing: '#ffb22c' },
    goose: { body: '#fbfbf8', belly: '#ffffff', beak: '#ff9a2e', s: 0.46, neck: 0.16, tail: 'point', crest: null },
    swan: { body: '#ffffff', belly: '#f6fbff', beak: '#ff8c2a', s: 0.52, neck: 0.42, tail: 'point', crest: null, black: '#1c1c22' },
  }[kind];
  const s = (o.scale || 1) * P.s; const g = G(null); const parts = { root: g };
  const body = G(g, [0, s * 0.66, 0]); parts.body = body;
  const bodyScale = kind === 'swan' || kind === 'goose' ? [1, 0.82, 1.35] : [1, 0.94, 1.05];
  ball(body, P.body, s * 0.62, [0, 0, 0], bodyScale);
  ball(body, P.belly, s * 0.5, [0, -s * 0.16, s * 0.18], [1, 0.86, 0.9]);
  // wings (pivot at the shoulder)
  parts.wing = [];
  for (const side of [-1, 1]) {
    const w = G(body, [side * s * 0.52, s * 0.08, -s * 0.04]); parts.wing.push(w);
    ball(w, P.body, s * 0.34, [side * s * 0.1, -s * 0.02, -s * 0.06], [0.34, 0.8, 1.15]);
    if (kind === 'dove' || kind === 'swan') ball(w, '#ffffff', s * 0.22, [side * s * 0.16, 0, -s * 0.2], [0.3, 0.6, 1.1]);
  }
  // tail
  const tail = G(body, [0, s * 0.1, -s * 0.62]); parts.tail = tail;
  if (P.tail === 'fan') for (let i = -2; i <= 2; i++) ball(tail, i % 2 ? P.body : P.belly, s * 0.2, [i * s * 0.13, s * 0.05, -s * 0.12], [0.5, 0.25, 1.1]).rotation.z = i * 0.2;
  else if (P.tail === 'up') for (let i = -2; i <= 2; i++) ball(tail, i % 2 ? '#e8dcc6' : '#fff3df', s * 0.22, [i * s * 0.08, s * 0.22, -s * 0.05], [0.28, 1, 0.5]).rotation.z = -i * 0.25;
  else ball(tail, P.body, s * 0.22, [0, 0, -s * 0.05], [0.7, 0.5, 1.2]);
  // neck + head
  const neck = G(body, [0, s * 0.18, s * 0.42]); parts.neck = neck;
  let headY = s * 0.5; let headZ = s * 0.12;
  if (P.neck) {
    const n = P.neck; const seg = 5; headY = n * 1.2; headZ = kind === 'swan' ? s * 0.1 : s * 0.3;
    for (let i = 0; i < seg; i++) { const u = (i + 1) / seg; const sw = kind === 'swan' ? sin(u * PI * 0.9) * s * 0.14 : 0; ball(neck, P.body, s * (kind === 'swan' ? 0.15 : 0.2) * (1 - u * 0.3), [0, n * 1.25 * u, sw + (kind === 'swan' ? 0 : s * 0.3 * u)], [1, 1.1, 1]); }
    headY = n * 1.25 + s * 0.05; headZ = kind === 'swan' ? s * 0.02 : s * 0.3 + s * 0.04;
  }
  const head = G(neck, [0, headY, headZ]); parts.head = head;
  const hr = kind === 'swan' ? s * 0.27 : kind === 'goose' ? s * 0.3 : s * 0.4;
  ball(head, kind === 'dove' ? '#ffffff' : P.body, hr, [0, 0, 0], [1, 0.97, 1]);
  if (P.cheek) ball(head, P.cheek, hr * 0.62, [0, -hr * 0.2, hr * 0.5], [1.15, 0.7, 0.55]);
  eyes(head, hr * 0.42, hr * 0.14, hr * 0.8, hr * 0.28);
  blush(head, hr * 0.66, -hr * 0.2, hr * 0.7, hr * 0.17);
  // beak
  const beak = G(head, [0, -hr * 0.12, hr * 0.92]); parts.beak = beak;
  const bl = kind === 'goose' || kind === 'swan' ? hr * 0.9 : hr * 0.62;
  mesh(beak, new THREE.ConeGeometry(hr * 0.3, bl, 14), mat(P.beak), [0, 0, bl * 0.35], [1, 0.7, 1], [PI / 2, 0, 0]);
  if (kind === 'swan') ball(head, P.black, hr * 0.2, [0, -hr * 0.05, hr * 0.78], [1.6, 0.8, 0.5]);
  if (P.crest && kind === 'hen') { for (let i = -1; i <= 1; i++) ball(head, P.crest, hr * 0.26, [0, hr * (0.98 + 0.06 * (1 - Math.abs(i))), i * hr * 0.28], [0.5, 1, 0.8]); ball(beak, P.wattle, hr * 0.16, [0, -hr * 0.3, 0], [0.7, 1.2, 0.7]); }
  if (kind === 'partridge') { ball(head, P.crest, hr * 0.4, [0, hr * 0.78, -hr * 0.05], [1, 0.45, 1]); }
  if (kind === 'dove') cyl(neck, P.ring, s * 0.2, s * 0.2, s * 0.05, [0, s * 0.07, s * 0.02], [0.3, 0, 0], 14);
  if (kind === 'hen') { // a little beret on every French hen (the song says French)
    ball(head, P.beret, hr * 0.74, [0, hr * 0.78, -hr * 0.05], [1.18, 0.38, 1.1]); ball(head, P.beret, hr * 0.1, [0, hr * 1.02, -hr * 0.05]);
  }
  if (kind === 'colly') { ball(head, '#ffb22c', hr * 0.14, [hr * 0.5, hr * 0.12, hr * 0.74], [1, 1, 0.3]); } // glints
  // legs
  parts.leg = [];
  const legCol = kind === 'swan' || kind === 'colly' ? '#ff9a2e' : '#f5a22e';
  for (const side of [-1, 1]) {
    const l = G(g, [side * s * 0.2, s * 0.22, s * 0.04]); parts.leg.push(l);
    cyl(l, legCol, s * 0.04, s * 0.04, s * 0.26, [0, -s * 0.1, 0]);
    ball(l, legCol, s * 0.12, [0, -s * 0.22, s * 0.07], [1, 0.3, 1.5]);
  }
  parts.size = s; parts.kind = kind; g.userData.parts = parts;
  return { group: g, parts };
}

// -------------------------------------------------------------- cow (for the milking maids)
export function cow(o = {}) {
  const s = o.scale || 1; const g = G(null); const parts = { root: g };
  const body = G(g, [0, 0.62 * s, 0]); parts.body = body;
  const white = '#fbf8f2'; const patch = o.patch || '#6a4a38';
  ball(body, white, 0.42 * s, [0, 0, 0], [0.9, 0.82, 1.55]);
  ball(body, patch, 0.2 * s, [0.2 * s, 0.22 * s, 0.1 * s], [1, 0.5, 1.1]); ball(body, patch, 0.18 * s, [-0.22 * s, 0.1 * s, -0.3 * s], [0.9, 0.7, 1]);
  ball(body, '#ffb7c0', 0.14 * s, [0, -0.3 * s, -0.25 * s], [1, 0.6, 1]); // udder, cartoon-soft
  const head = G(body, [0, 0.14 * s, 0.62 * s]); parts.head = head;
  ball(head, white, 0.26 * s, [0, 0, 0], [1, 0.95, 1.05]); ball(head, '#ffc2c8', 0.16 * s, [0, -0.1 * s, 0.2 * s], [1.3, 0.8, 0.7]);
  for (const x of [-1, 1]) ball(head, '#e8a8b0', 0.025 * s, [x * 0.05 * s, -0.08 * s, 0.34 * s]);
  eyes(head, 0.1 * s, 0.07 * s, 0.2 * s, 0.07 * s); blush(head, 0.17 * s, -0.02 * s, 0.21 * s, 0.045 * s);
  for (const x of [-1, 1]) { ball(head, patch, 0.07 * s, [x * 0.28 * s, 0.1 * s, -0.02 * s], [1.3, 0.55, 0.9]); cone(head, '#fff2cf', 0.04 * s, 0.14 * s, [x * 0.15 * s, 0.26 * s, -0.02 * s], [0, 0, -x * 0.5]); }
  const tail = G(body, [0, 0.12 * s, -0.66 * s]); parts.tail = tail; cyl(tail, white, 0.015 * s, 0.015 * s, 0.34 * s, [0, -0.15 * s, 0]); ball(tail, patch, 0.05 * s, [0, -0.33 * s, 0]);
  parts.leg = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = G(g, [x * 0.2 * s, 0.34 * s, z * 0.38 * s]); parts.leg.push(l); cyl(l, white, 0.07 * s, 0.065 * s, 0.34 * s, [0, -0.17 * s, 0]); ball(l, '#4a3a34', 0.075 * s, [0, -0.34 * s, 0.01 * s], [1, 0.6, 1.2]); }
  g.userData.parts = parts; parts.size = s; parts.kind = 'cow';
  return { group: g, parts };
}

// -------------------------------------------------------------- gold ring (a big toy ring on a little stand)
export function ring(o = {}) {
  const g = G(null); const R = o.r || 0.3; const parts = { root: g };
  const gold = mat('#ffc928', { metalness: 0.5, roughness: 0.28, emissive: '#7a5200', emissiveIntensity: 0.25 });
  const r = G(g, [0, R + 0.18, 0]); parts.ring = r;
  mesh(r, new THREE.TorusGeometry(R, R * 0.2, 16, 36), gold, [0, 0, 0]);
  mesh(r, new THREE.OctahedronGeometry(R * 0.22), mat('#7fd9ff', { roughness: 0.15, emissive: '#2a8fd0', emissiveIntensity: 0.5 }), [0, R + R * 0.12, 0], [1, 1.2, 1]);
  cyl(g, '#a9552b', R * 0.34, R * 0.46, 0.14, [0, 0.07, 0], [0, 0, 0], 18);
  parts.sparkle = [];
  for (let i = 0; i < 3; i++) { const sp = mesh(r, new THREE.OctahedronGeometry(0.035), glow('#fff6c4', 2), [0, 0, 0]); sp.castShadow = false; parts.sparkle.push(sp); }
  g.userData.parts = parts; return { group: g, parts };
}

// -------------------------------------------------------------- toy people
const SKIN = ['#ffd9bd', '#f6c29f', '#e2a679', '#c68863', '#9a6747', '#7a4f36'];
export const skin = (i) => SKIN[((i % SKIN.length) + SKIN.length) % SKIN.length];
/** o: { h (height of the figure), skin, hair, hairStyle, outfit, trim, kind } */
export function person(kind, o = {}) {
  const h = o.h || 1.0; const g = G(null); const parts = { root: g, kind };
  const k = h; const sk = o.skin || skin(0); const hairC = o.hair || '#4a2f1d'; const A = o.outfit || '#c8353b'; const B = o.trim || '#ffffff';
  const hip = G(g, [0, 0.43 * k, 0]); parts.hip = hip;
  const torso = G(hip, [0, 0, 0]); parts.torso = torso;
  // dress (ladies/maids), coat (lords/drummers), tunic (pipers)
  if (kind === 'lady') {
    cone(torso, A, 0.34 * k, 0.5 * k, [0, 0.04 * k, 0], [0, 0, 0], 28); cone(torso, B, 0.34 * k, 0.07 * k, [0, -0.2 * k, 0], [0, 0, 0], 28).scale.set(1.01, 1, 1.01);
    ball(torso, A, 0.19 * k, [0, 0.33 * k, 0], [1, 1.05, 0.9]); cyl(torso, B, 0.12 * k, 0.15 * k, 0.05 * k, [0, 0.2 * k, 0]);
  } else if (kind === 'maid') {
    cone(torso, A, 0.28 * k, 0.46 * k, [0, 0.03 * k, 0], [0, 0, 0], 24); ball(torso, A, 0.18 * k, [0, 0.31 * k, 0], [1, 1.05, 0.9]);
    cone(torso, '#ffffff', 0.2 * k, 0.34 * k, [0, 0.0, 0.1 * k], [-0.12, 0, 0], 4).scale.set(1, 1, 0.12); // apron
    ball(torso, '#ffffff', 0.12 * k, [0, 0.27 * k, 0.12 * k], [1, 0.9, 0.3]);
  } else {
    const long = kind === 'lord';
    cyl(torso, A, 0.19 * k, long ? 0.27 * k : 0.23 * k, 0.5 * k, [0, 0.06 * k, 0], [0, 0, 0], 22);
    ball(torso, A, 0.2 * k, [0, 0.31 * k, 0], [1, 0.85, 0.9]);
    cyl(torso, B, 0.2 * k, 0.2 * k, 0.04 * k, [0, 0.0, 0], [0, 0, 0], 22).scale.set(1.1, 1, 1.1); // belt
    for (let i = 0; i < 3; i++) ball(torso, '#ffd34d', 0.025 * k, [0, (0.14 + i * 0.1) * k, 0.2 * k]); // buttons
    if (kind === 'lord') { const cape = cone(torso, o.cape || '#2f8f57', 0.3 * k, 0.55 * k, [0, 0.06 * k, -0.1 * k], [-0.12, 0, 0], 4); cape.scale.set(1.0, 1, 0.22); }
  }
  // head
  const head = G(torso, [0, 0.62 * k, 0]); parts.head = head;
  ball(head, sk, 0.21 * k, [0, 0, 0], [1, 0.97, 0.98]);
  eyes(head, 0.075 * k, 0.025 * k, 0.17 * k, 0.05 * k, { iris: o.iris || '#3a2a1c' });
  smile(head, 0.06 * k, [0, -0.055 * k, 0.188 * k]); blush(head, 0.125 * k, -0.04 * k, 0.15 * k, 0.04 * k);
  ball(head, sk, 0.032 * k, [0, -0.015 * k, 0.205 * k]);
  // hair and hats
  const hs = o.hairStyle || 'short';
  if (hs !== 'none') ball(head, hairC, 0.215 * k, [0, 0.03 * k, -0.025 * k], [1.0, 0.95, 1.0]);
  ball(head, sk, 0.19 * k, [0, -0.01 * k, 0.045 * k], [1, 0.98, 0.9]); // forehead and face stay clear of the hair
  if (hs === 'bun') ball(head, hairC, 0.085 * k, [0, 0.23 * k, -0.06 * k]);
  if (hs === 'braids') for (const s of [-1, 1]) { cap(head, hairC, 0.04 * k, 0.2 * k, [s * 0.2 * k, -0.1 * k, -0.02 * k]); ball(head, o.ribbon || '#e0353a', 0.04 * k, [s * 0.2 * k, 0.0, -0.02 * k]); }
  if (hs === 'curls') for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; ball(head, hairC, 0.06 * k, [cos(a) * 0.19 * k, -0.02 * k + sin(a) * 0.01, sin(a) * 0.1 * k - 0.06 * k]); }
  if (kind === 'maid') { ball(head, '#ffffff', 0.2 * k, [0, 0.07 * k, -0.04 * k], [1.0, 0.65, 1.0]); ball(head, '#ffffff', 0.05 * k, [0, 0.17 * k, -0.03 * k]); }
  if (kind === 'lord') { // tall top hat with a feather
    cyl(head, '#2b2a3a', 0.2 * k, 0.2 * k, 0.025 * k, [0, 0.16 * k, 0], [0, 0, 0], 22); cyl(head, '#2b2a3a', 0.125 * k, 0.14 * k, 0.24 * k, [0, 0.29 * k, 0], [0, 0, 0], 22); cyl(head, '#c8353b', 0.14 * k, 0.14 * k, 0.05 * k, [0, 0.2 * k, 0], [0, 0, 0], 22);
    const f = cap(head, o.feather || '#ffd34d', 0.018 * k, 0.2 * k, [0.1 * k, 0.37 * k, 0], [0, 0, -0.9]); f.scale.set(1, 1, 3);
  }
  if (kind === 'piper') { cone(head, o.hat || '#2f8f57', 0.17 * k, 0.3 * k, [0, 0.28 * k, -0.01 * k], [-0.12, 0, 0.1], 18); ball(head, '#ffffff', 0.05 * k, [0.05 * k, 0.43 * k, -0.04 * k]); cyl(head, '#ffffff', 0.19 * k, 0.19 * k, 0.04 * k, [0, 0.14 * k, 0], [0, 0, 0], 22); }
  if (kind === 'drummer') { cyl(head, '#26324d', 0.14 * k, 0.12 * k, 0.28 * k, [0, 0.27 * k, 0], [0, 0, 0], 20); cyl(head, '#ffd34d', 0.145 * k, 0.145 * k, 0.04 * k, [0, 0.17 * k, 0], [0, 0, 0], 20); ball(head, '#e0353a', 0.05 * k, [0, 0.43 * k, 0]); cyl(head, '#ffd34d', 0.2 * k, 0.2 * k, 0.03 * k, [0, 0.14 * k, 0.0], [0, 0, 0], 22).visible = false; }
  // arms: pivot at the shoulder; rotation.x swings forward, rotation.z opens out
  parts.arm = [];
  for (const s of [-1, 1]) {
    const a = G(torso, [s * 0.215 * k, 0.4 * k, 0]); parts.arm.push(a);
    cap(a, A, 0.055 * k, 0.2 * k, [0, -0.14 * k, 0]);
    const el = G(a, [0, -0.27 * k, 0]); a.userData.el = el; // forearm bend
    cap(el, sk, 0.05 * k, 0.12 * k, [0, -0.1 * k, 0]); ball(el, sk, 0.062 * k, [0, -0.21 * k, 0]);
    a.userData.hand = G(el, [0, -0.21 * k, 0]);
  }
  // legs: pivot at the hip
  parts.leg = [];
  const boots = kind === 'lord' || kind === 'drummer' ? '#3a2a22' : '#7a3a2a';
  for (const s of [-1, 1]) {
    const l = G(hip, [s * 0.09 * k, -0.02 * k, 0]); parts.leg.push(l);
    cap(l, kind === 'lord' ? '#f0e8d8' : kind === 'maid' || kind === 'lady' ? '#ffffff' : '#35405e', 0.05 * k, 0.17 * k, [0, -0.15 * k, 0]);
    ball(l, boots, 0.075 * k, [0, -0.36 * k, 0.03 * k], [1, 0.7, 1.45]);
  }
  parts.k = k; g.userData.parts = parts;
  return { group: g, parts };
}

// -------------------------------------------------------------- hand-held props
export function pipe(k = 1) { const g = G(null); cyl(g, '#f1d9a0', 0.022 * k, 0.025 * k, 0.34 * k, [0, 0, 0], [0, 0, PI / 2]); for (let i = 0; i < 4; i++) ball(g, '#6a4a2a', 0.01 * k, [(-0.09 + i * 0.06) * k, 0.02 * k, 0.0]); return g; }
export function drumProp(k = 1, col = '#e0353a') { const g = G(null); cyl(g, col, 0.16 * k, 0.16 * k, 0.2 * k, [0, 0, 0], [0, 0, 0], 24); cyl(g, '#fff4d6', 0.165 * k, 0.165 * k, 0.012 * k, [0, 0.1 * k, 0], [0, 0, 0], 24); cyl(g, '#fff4d6', 0.165 * k, 0.165 * k, 0.012 * k, [0, -0.1 * k, 0], [0, 0, 0], 24); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; cyl(g, '#ffd34d', 0.008 * k, 0.008 * k, 0.2 * k, [cos(a) * 0.165 * k, 0, sin(a) * 0.165 * k], [0, 0, 0.0], 6); } return g; }
export function stick(k = 1) { const g = G(null); cyl(g, '#e8c88a', 0.012 * k, 0.012 * k, 0.26 * k, [0, -0.1 * k, 0]); ball(g, '#e8c88a', 0.022 * k, [0, -0.23 * k, 0]); return g; }
export function bucket(k = 1) { const g = G(null); cyl(g, '#b9b9c4', 0.1 * k, 0.075 * k, 0.15 * k, [0, -0.07 * k, 0], [0, 0, 0], 16, { metalness: 0.3 }); cyl(g, '#fbfbf8', 0.092 * k, 0.092 * k, 0.012 * k, [0, 0.0, 0], [0, 0, 0], 16); mesh(g, new THREE.TorusGeometry(0.09 * k, 0.008 * k, 6, 14, PI), mat('#8a8a98'), [0, 0.0, 0]); return g; }
export function stool(k = 1) { const g = G(null); cyl(g, '#b97a3d', 0.1 * k, 0.1 * k, 0.025 * k, [0, 0.2 * k, 0]); for (const a of [0, 2.1, 4.2]) cyl(g, '#8a5a2a', 0.012 * k, 0.012 * k, 0.2 * k, [cos(a) * 0.07 * k, 0.1 * k, sin(a) * 0.07 * k]); return g; }
export { glow, SPH };
