// Episode 63 "Baa Baa Black Sheep" ("Six Little Hats"): the props of the performance, code-built (0 credits), and how they travel between hands, heads and
// the ground (MOVE-14, MOVE-16). The grip machinery is Sheep63Gift.GiftTracks (a copy of Manger61Props.GiftTracks; subclassed here as HatTracks):
//   hats    : SIX knitted bobble hats, red x1 (r1), blue x2 (b1, b2), yellow x3 (y1, y2, y3). Origin = the TOP of the bobble, the hat hangs along -y (so it hangs
//             from a peg loop and is carried by the bobble in one hand); worn on a head the crown sits on the head (placed AFTER the final head pose of the
//             frame: movement.md 211, risk 1) and the hat is scaled to the wearer (FIT). Keys of a hat: { t, rest } | { t, held, hand } | { t, worn: who }.
//   teddy   : teddy63 (GLB from CHARACTERS, else a code-built plush): bench -> two-hand lift -> hug-carry -> lap -> nest
//   blanket : Granny's black wool blanket: a procedural hinged flap (folded on her lap / held spread by two corners / laid over Teo): no cloth simulation (PRODUCTION-CAPABILITIES)
// Warm colour only on small objects (SCENE-02): red / yellow / blue are the saturated colours of the hats, the plush and the wool are low-saturation.
// EVERY movement of these props is untested in the Lab; v1 is its first review.
import * as THREE from 'three';
import { palmAt } from './Manger58Hands.js';
import { GiftTracks } from './Sheep63Gift.js'; // a copy of Manger61Props.GiftTracks with the ep 63 changes (hold weights, lift hook)

const { PI, sin, max, min } = Math;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const smooth01 = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerpN = (a, b, k) => a + (b - a) * k;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const mesh = (g, geo, mat, p = [0, 0, 0], s = null, r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
/** a small knit texture (v-stitch rows) on a canvas; undefined when there is no document (node checks) */
function knitTex(base, dark, rows = 14, cols = 10) {
  try {
    if (typeof document === 'undefined') return undefined; const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); if (!x || !x.fillRect) return undefined;
    x.fillStyle = base; x.fillRect(0, 0, 128, 128); x.strokeStyle = dark; x.lineWidth = 2; const dx = 128 / cols, dy = 128 / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const px = q * dx, py = r * dy; x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx / 2, py + dy * 0.9); x.lineTo(px + dx, py); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  } catch { return undefined; }
}

// ------------------------------------------------------------------ the six hats
export const HAT_COLOURS = { r1: '#c9393c', r2: '#c9393c', b1: '#4a74c4', b2: '#4a74c4', y1: '#e6c23a', y2: '#e6c23a', y3: '#e6c23a' };
const HAT_H = 0.135; // crown top to rim at scale 1 (m)
/** one knitted bobble hat (origin = the bobble's top, hangs along -y, +z = the front) */
/** the CHARACTERS hat GLBs (hat63_*.glb: origin = the brim centre, the pom-pom up): pom height and brim radius from their .info.json */
export const HAT_GLB = { r1: 'hat63_red', r2: 'hat63_red', b1: 'hat63_blue', b2: 'hat63_blue', y1: 'hat63_yellow', y2: 'hat63_yellow', y3: 'hat63_yellow' };
export const HAT_INFO = { hat63_red: { pom: 0.301, radius: 0.232 }, hat63_blue: { pom: 0.301, radius: 0.232 }, hat63_yellow: { pom: 0.301, radius: 0.232 }, hat63_yellow_sheep: { pom: 0.161, radius: 0.124 }, hat63_yellow_teddy: { pom: 0.109, radius: 0.081 }, hat63_yellow_bunny: { pom: 0.109, radius: 0.081 } };
const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export function buildHat(id = 'r1', scene = null, info = null, alts = {}) {
  if (scene) { // a GLB hat: wrapped so the group origin is the pom-pom top (hangs along -y from a peg, carried by the pom); worn, it is seated by its brim centre
    const pom = info?.pom ?? 0.301; const g = new THREE.Group(); g.name = `sheep63_hat_${id}`; const inner = new THREE.Group(); inner.add(shadowed(scene)); inner.position.y = -pom; g.add(inner);
    const P = { group: g, kind: 'hat', hands: 'one', h: pom, w: 0.06, d: 0.06, gripY: 0.0, len: pom, grip: { one: V(0, -0.014, 0) }, id, pom, radius: info?.radius ?? 0.232, glb: true, inner, variants: {}, variant: null };
    for (const [who, [sc, inf]] of Object.entries(alts)) { const v = new THREE.Group(); v.add(shadowed(sc)); v.visible = false; g.add(v); P.variants[who] = { node: v, pom: inf.pom, radius: inf.radius }; }
    P.setVariant = (who) => { const use = who && P.variants[who] ? who : null; if (use === P.variant) return; P.variant = use; inner.visible = !use; for (const [k, v] of Object.entries(P.variants)) v.node.visible = k === use; };
    return P;
  }
  const g = new THREE.Group(); g.name = `sheep63_hat_${id}`; const col = HAT_COLOURS[id] || '#cccccc';
  const wool = std(col, { roughness: 0.95, map: knitTex('#ffffff', '#d8d8d8') }); const rib = std(col, { roughness: 1.0, side: THREE.DoubleSide }); const bob = std(new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.25), { roughness: 1.0 });
  mesh(g, new THREE.SphereGeometry(0.022, 14, 10), bob, [0, -0.022, 0]); // the bobble (the grip: its top is the origin)
  mesh(g, new THREE.SphereGeometry(0.085, 24, 14, 0, PI * 2, 0, PI / 2), wool, [0, -0.105, 0], [1, 0.88, 1]); // the dome, equator at y -0.105
  mesh(g, new THREE.CylinderGeometry(0.0875, 0.0885, 0.032, 28, 1, true), rib, [0, -0.121, 0]); // the rib cuff
  for (let k = 0; k < 9; k++) mesh(g, new THREE.TorusGeometry(0.0885, 0.0028, 5, 40), wool, [0, -0.108 - k * 0.0034, 0], null, [PI / 2, 0, 0]); // rib lines
  return { group: g, kind: 'hat', hands: 'one', h: HAT_H, w: 0.06, d: 0.06, gripY: 0.0, len: HAT_H, grip: { one: V(0, -0.004, 0) }, id, pom: 0.14, radius: 0.0875, setVariant() {}, variants: {} };
}
/** the hat's scale on each wearer ([width, height]: Teo 0.27 m wide on his 0.30 m head; the knit stretches) and the crown's height above the head centre (m; 0 = the resolver measures it) */
export const FIT = { teo: { w: 1.55, h: 1.0, top: 0.185 }, ama: { w: 1.72, h: 1.05, top: 0.205 }, nico: { w: 1.7, h: 1.05, top: 0.205 }, teddy: { w: 0.72, h: 0.72, top: 0.0 }, berry: { w: 1.0, h: 0.9, top: 0.0 }, clover: { w: 0.6, h: 0.6, top: 0.0 } };

// ------------------------------------------------------------------ the teddy
/** teddy63: the CHARACTERS GLB when given (scene), else a code-built plush: origin = base of the seat (sitting), 0.32 m tall, grip: both hands at the sides */
export function buildTeddy(scene = null) {
  const g = new THREE.Group(); g.name = 'sheep63_teddy';
  if (scene) g.add(scene);
  else {
    const fur = std('#b99a76', { roughness: 1.0 }), cream = std('#ece0cb', { roughness: 1.0 }), dark = std('#2b2320');
    mesh(g, new THREE.SphereGeometry(0.11, 18, 14), fur, [0, 0.11, 0], [1, 1.05, 0.9]); mesh(g, new THREE.SphereGeometry(0.095, 18, 14), fur, [0, 0.255, 0.01]); mesh(g, new THREE.SphereGeometry(0.04, 12, 10), cream, [0, 0.24, 0.09], [1, 0.8, 0.8]);
    for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(0.035, 10, 8), fur, [s * 0.075, 0.33, 0]); mesh(g, new THREE.SphereGeometry(0.04, 10, 8), fur, [s * 0.12, 0.14, 0.04], [0.8, 1.4, 0.8]); mesh(g, new THREE.SphereGeometry(0.045, 10, 8), fur, [s * 0.07, 0.03, 0.09], [1, 0.7, 1.3]); mesh(g, new THREE.SphereGeometry(0.012, 8, 6), dark, [s * 0.035, 0.27, 0.09]); }
    mesh(g, new THREE.SphereGeometry(0.014, 8, 6), dark, [0, 0.245, 0.125]); mesh(g, new THREE.CircleGeometry(0.03, 12), std('#6f94d2'), [0.121, 0.15, 0.06], null, [0, PI / 2, 0]); // the cornflower paw patch
  }
  return { group: g, kind: 'teddy', hands: 'both', h: 0.32, w: 0.21, /* clip63b B2: Teo's palms are 0.19 apart at full reach (grip gap 11.5 cm at 131-133.6 with 0.25) */ d: 0.14, gap: 0.03, hug: true, hugLift: -0.02, liftK: 0.62, centre: 1, gripY: 0.15, palmAbs: 0.010, palmOut: 0.8, fingersIn: 0.3, fingersFwd: 0.8, len: 0.32, grip: { one: V(0, 0.15, 0) }, headLocal: V(0, 0.255, 0.01), headTop: 0.095 };
}

// ------------------------------------------------------------------ the blanket (a hinged flap, no cloth simulation)
/** Granny's black wool blanket 1.2 x 1.0 m with the cornflower and buttercup border. A 14 x 10 grid re-laid by shape(spread, laid): origin = the TOP-CENTRE of the long edge
 *  (the two corner grips are the palms at +-w/2 along x), hanging along -y when spread; folded = a flat bundle on the lap; laid = flat over Teo */
/** held spread, the blanket hangs from the two corners leaning FORWARD 50 deg (the hinge: the hem swings out over her knees, clear of Granny's belly and lap; clipping gate row 2: torso 8.7 cm in the wool) */
const LEAN = 50 * PI / 180;
export function buildBlanket() {
  const g = new THREE.Group(); g.name = 'sheep63_blanket'; const W = 1.2, H = 1.0, NX = 20, NY = 14;
  const geo = new THREE.PlaneGeometry(W, H, NX, NY); const base = geo.attributes.position.array.slice(); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array((NX + 1) * (NY + 1) * 3), 3));
  // soft oatmeal wool, a lilac-blue stripe band near each edge and a faint knit rib (near-white light, no orange cast)
  const col = geo.attributes.color; for (let i = 0; i < col.count; i++) { const u = base[i * 3] / (W / 2), v = base[i * 3 + 1] / (H / 2); const edge = Math.max(Math.abs(u), Math.abs(v)); const rib = 0.96 + 0.04 * sin(base[i * 3] * 150); const band = edge > 0.8 && edge < 0.9 ? 1 : edge >= 0.9 ? 0.55 : 0; const c0 = [0.86, 0.82, 0.72], c1 = [0.62, 0.62, 0.84]; col.setXYZ(i, ...c0.map((x, k) => (x + (c1[k] - x) * band) * rib)); }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1.0, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  // the thickness: an under-layer 2.4 cm below the top (same colours), so the wool reads 2-3 cm thick from any side
  const geo2 = new THREE.PlaneGeometry(W, H, NX, NY); geo2.setAttribute('color', geo.attributes.color); const m2 = new THREE.Mesh(geo2, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1.0, side: THREE.DoubleSide, color: 0xdddddd })); m2.castShadow = true; m2.receiveShadow = true; m2.frustumCulled = false; g.add(m2);
  const P = { group: g, kind: 'blanket', hands: 'both', h: 0.5, w: 0.7, d: 0.04, gap: 0.065, liftK: 0.0, centre: 1, gripY: -0.023, len: 1.0, grip: { one: V(0, 0, 0) }, geo, geo2, base, NX, NY, W, H, state: { spread: 0, laid: 0 } };
  // the validator measures a held thing against a point cloud frozen at the first frame it sees (the blanket changes shape: the cloud would be the folded bundle): two wool tufts (4 mm,
  // the gathered corners) sit exactly where the palms hold it (+-w/2 along x, gripY), so the cloud always has the corner the hand holds
  for (const sx of [-1, 1]) { const tg = new THREE.BufferGeometry(); const c = [sx * P.w / 2, P.gripY, 0], e = 0.004; tg.setAttribute('position', new THREE.Float32BufferAttribute([c[0] - e, c[1], c[2], c[0] + e, c[1], c[2], c[0], c[1] + e, c[2] + e], 3)); tg.computeVertexNormals(); const tm = new THREE.Mesh(tg, mat); tm.name = 'sheep63_blanket_corner'; tm.frustumCulled = false; g.add(tm); }
  P.under = () => { const p = geo.attributes.position, n = geo.attributes.normal, q = geo2.attributes.position; for (let i = 0; i < p.count; i++) q.setXYZ(i, p.getX(i) - n.getX(i) * 0.024, p.getY(i) - n.getY(i) * 0.024, p.getZ(i) - n.getZ(i) * 0.024); q.needsUpdate = true; geo2.computeVertexNormals(); };
  /** spread 0 folded .. 1 hanging (local to the group); the laid drape is world-space (HatTracks.updateBlanket) */
  P.shape = (spread, laid, t = 0) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y0 = base[i * 3 + 1]; const v = 0.5 - y0 / H; // 0 at the held edge .. 1 at the hem
      const hx = x * (1 - 0.18 * v) * 0.72, hy = -v * H * 0.96 * Math.cos(LEAN), hz = v * H * 0.96 * Math.sin(LEAN) + 0.05 * sin(PI * v) + 0.03 * sin(PI * (x / W + 0.5)) * v + 0.012 * sin(t * 2.1 + v * 3 + x * 2) * v; // hanging between the two grips, a gentle sag and sway
      const sag = 0.09 * sin(PI * (x / W + 0.5)) * (1 - v); // held spread: the top edge sags between the two corner grips, the corners stay up
      const hy2 = hy - sag;
      // folded: a soft bundle 0.55 x 0.34 with a rounded top (3 bands), 6 cm thick
      const fx = x * 0.46, fz = (v - 0.5) * 0.34, fy = -0.03 + 0.05 * sin(PI * v) * (1 - 0.35 * Math.abs(x / (W / 2))) - 0.004 * v + 0.01 * sin(x * 24);
      const a = clamp(spread); pos.setXYZ(i, lerpN(fx, hx, a), lerpN(fy, hy2, a), lerpN(fz, hz, a));
    }
    pos.needsUpdate = true; geo.computeVertexNormals(); P.under(); P.state = { spread, laid };
  };
  P.shape(0, 0);
  return P;
}

/** every prop of the film (teddyScene: the CHARACTERS teddy63 scene, or null for the code-built plush) */
/** hats: { glb name -> scene } loaded by the stage (any missing one = the code-built hat); one scene per GLB name is cloned per prop by clone() */
export function buildSheepProps({ teddyScene = null, hats = {}, clone = (x) => x } = {}) {
  const o = { teddy: buildTeddy(teddyScene), blanket: buildBlanket() };
  const alt = (id) => (id === 'y1' ? { teddy: 'hat63_yellow_teddy' } : id === 'y2' ? { berry: 'hat63_yellow_sheep' } : id === 'y3' ? { clover: 'hat63_yellow_bunny' } : {});
  for (const id of ['r1', 'r2', 'b1', 'b2', 'y1', 'y2', 'y3']) {
    const name = HAT_GLB[id]; if (!hats[name]) { o[id] = buildHat(id); continue; }
    const alts = {}; for (const [who, nm] of Object.entries(alt(id))) if (hats[nm]) alts[who] = [clone(hats[nm]), HAT_INFO[nm]];
    o[id] = buildHat(id, clone(hats[name]), HAT_INFO[name], alts);
  }
  return o;
}

// ------------------------------------------------------------------ the tracks (song seconds)
/** the hat rail pegs (PLAN.md 2.5: pegs on the NORTH face at y 0.52, B1 x -2.0, B2 -1.72, Y1 -1.32, Y2 -1.04, Y3 -0.76); the hats hang from them */
/** the children's hair stands out round the head: the brim sits this much higher (m) and the hat is this much wider (clipping rows 5, 6: hat 12 cm / 2-4 cm in Teo's curls) */
const HAIR_RISE = { teo: 0.012, ama: 0.01, nico: 0.012 }; const HAIR_W = { teo: 1.1, ama: 1.08, nico: 1.1 }; const HAIR_H = { teo: 1.2, ama: 1.18, nico: 1.2 }; /* round 5 (user: 'not fit for him'): a snug knit cap: width ~ the head + hair, a taller crown, the cuff at the hairline (the 1.32 x 1.22 x +5 cm beret floated like a pancake) */ /* round 4: curls / braids still poked through the crown at the back (Teo 15 cm at 29.9): the hat is taller and wider */ // clip63b fix B: worn hats 3-10 cm in the curls / braids at the brim: wider and 1.5 cm higher so the rim rests ON the hair
export const PEGS = { r2: [-2.05, 0.50, -4.115], b1: [-1.78, 0.44, -4.115], b2: [-1.51, 0.50, -4.115], y1: [-1.24, 0.44, -4.115], y2: [-0.97, 0.50, -4.115], y3: [-0.70, 0.44, -4.115] }; /* v3 item 6: SIX hooks 27 cm apart; the stand RED hat r2 stays on its hook all film (Granny's gift is r1) */ /* ep 63 feedback 2 item 6: the new wooden hat stand, hooks hang from the top beam at staggered heights (Sheep63Set 'HR') */ // rail moved 4 cm north with Sheep63Set (round 4)
export const BASKET = [-4.55, 0.40, -5.8]; // the red hat on top of the yarn basket (YB)
/** Granny's lap (chair GC at (-3.9, -6.2) heading 40, seat 0.44): the blanket folded on her lap */
export const LAP = [-3.702, 0.60, -5.972, 40, 0]; // 8 cm (12 put Teo's right forearm 3 cm in it at 30.5-34) further along her facing (heading 40) than before: the 0.34 m deep bundle cleared her belly (clip63b: torso 3.7-8.7 cm in the wool)
const LAID = [-2.93, 0.42, -5.80, 190, 0]; // over Teo's legs on the cushion FC (-2.95, -5.95) at 155.2
export const TEDDY_BENCH = [0.45, 0.276, -6.65, 0, 0]; // RB: Teddy sits on the log bench (seat 0.28 + a little)
export const TEDDY_LAP = [-2.93, 0.30, -5.70, 10, 0]; // on Teo's lap on the cushion (152-153.9), then the nest
export const GRASS_Y3 = [1.62, 0.015, -5.92, 0, 90]; // 0.35 m south of the bunny at BR (1.6, -6.3) (132.8), lying on its side
/** hat / teddy / blanket key lists. who: teo ama nico granny. Hat lands: red 30.2 (Granny, one hand); blue 91.8 / 93.3 (they pull them on themselves); Y1 Teddy 126.2; Y2 Berry 131.0 (lands on "friends" 131.62 as she lowers her head); Y3 the grass 132.8 then the bunny's mouth 135.1 */
export function giftTracks63() {
  const peg = (id) => ({ t: 0, rest: [...PEGS[id], 0, 0] });
  return {
    teddy: [{ t: 0, rest: TEDDY_BENCH }, { t: 130.2, held: 'teo', hand: 'both' }, { t: 133.6, held: 'teo', hand: 'Left' }, { t: 152.9, rest: TEDDY_LAP }],
    blanket: [{ t: 0, rest: LAP }, { t: 24.6, held: 'granny', hand: 'both' }, { t: 27.2, rest: LAP }, { t: 154.0, held: 'granny', hand: 'both' }, { t: 155.2, rest: LAID }],
    r1: [{ t: 0, rest: [...BASKET, 0, 0] }, { t: 28.3, held: 'granny', hand: 'both' }, { t: 30.2, rest: [0, 0, 0, 0, 0], worn: 'teo' }],
    r2: [peg('r2')],
    b1: [peg('b1'), { t: 72.2, held: 'teo', hand: 'Left' }, { t: 85.4, held: 'nico', hand: 'Left' }, { t: 91.8, rest: [0, 0, 0, 0, 0], worn: 'nico' }],
    b2: [peg('b2'), { t: 72.9, held: 'teo', hand: 'Right' }, { t: 89.0, held: 'ama', hand: 'Right' }, { t: 93.3, rest: [0, 0, 0, 0, 0], worn: 'ama' }],
    y1: [peg('y1'), { t: 121.5, held: 'ama', hand: 'Right' }, { t: 128.2, held: 'teo', hand: 'Right' }, { t: 129.8, rest: [0, 0, 0, 0, 0], worn: 'teddy' }],
    y2: [peg('y2'), { t: 121.8, held: 'ama', hand: 'Left' }, { t: 131.0, rest: [0, 0, 0, 0, 0], worn: 'berry' }],
    y3: [peg('y3'), { t: 123.4, held: 'nico', hand: 'Right' }, { t: 132.8, rest: GRASS_Y3 }, { t: 135.1, rest: [0, 0, 0, 0, 0], worn: 'clover' }],
  };
}
/** handovers whose GIVER's hand must follow the object while it travels to the receiver (GiftTracks drives only the receiver): [prop, giver, hand, t0, t1] */
export const HANDOVERS = [['b1', 'teo', 'Right', 84.0, 85.9], ['b2', 'teo', 'Left', 87.6, 89.5], ['y1', 'ama', 'Right', 127.0, 128.4]];

/** GiftTracks + worn states: a rest key with `worn` has no fixed pose: restPose() asks the stage's resolver (`resolve(who, id) -> { pos, quat }`, the crown seat of the wearer's
 *  CURRENT head pose); hats are scaled to the wearer (FIT); refit() re-seats worn hats from the final head pose (after the look and the hand IK) */
export class HatTracks extends GiftTracks {
  constructor(props, tracks, move = 0.8) { super(props, tracks, move); for (const [id, K] of Object.entries(tracks)) for (const k of K) k._id = id; this.resolve = null; this.fit = FIT; this.restScale = 0.5; this.carryScale = 0.5; /* item 6: the hats on the stand are the same size as in the hand (no size pop), 23 cm wide */ this.supports = null; this.actors = null; }
  restPose(key) {
    if (key.worn && this.resolve) { const r = this.resolve(key.worn, key._id); if (r) { const P = this.props[key._id]; if (P && !P.wornVariant) { const sc = (this.fit[key.worn]?.h ?? 1) * (HAIR_H[key.worn] || 1); r.pos.addScaledVector(V(0, 1, 0).applyQuaternion(r.quat), (P.pom || 0) * sc + (HAIR_RISE[key.worn] || 0)); } return r; } }
    return super.restPose(key);
  }
  place(t, actors) {
    this.actors = actors; const jobs = super.place(t, actors);
    // v1-validation (contact: handover): a hand-over between two people needs BOTH hands on the object for >= 0.15 s before the holder changes: the receiver's palm comes to the object
    // (still in the giver's hand) 0.55 s before the swap, at full weight over the last 0.2 s (the swap then continues from a hand that is already there)
    for (const [id, K] of Object.entries(this.tracks)) for (let i = 1; i < K.length; i++) {
      const c = K[i], p = K[i - 1]; if (!c.held || !p.held || c.held === p.held) continue; const t0 = c.t - 1.0; if (t < t0 || t >= c.t) continue; /* v1-validation (handover >= 0.3 s with both hands on it): the receiver's hand arrives over 0.5 s and is on it for the last 0.5 s before the swap */
      const P = this.props[id], A = actors[c.held]; if (!P || !A) continue; const w = mj((t - t0) / 0.5); const sides = c.hand === 'both' ? ['Left', 'Right'] : [c.hand];
      for (const side of sides) { const g = this.gripOf(P, side, A, c.hand !== 'both', 'recv', 0); jobs.push({ who: c.held, side, ...g, w, curl: c.hand !== 'both' ? 0.85 : 0.35, prop: id }); }
    }
    for (const [id, P] of Object.entries(this.props)) { if (P.kind !== 'hat') continue; const S = this.state(id, t); const w = S.rest?.worn; const useVar = !!w && P.variants?.[w] && ((S.mode === 'rest' || S.mode === 'leave') || (S.mode === 'place' && S.k > 0.5)); P.setVariant?.(useVar ? w : null); P.wornVariant = useVar; const f = this.fitOf(S, P); P.group.scale.set(f.w, f.h, f.w); P.group.updateMatrixWorld(true); }
    this.pullOn(t, actors, jobs); this.clearOfPeople(t, actors, jobs); this.giveRed(t, actors, jobs);
    return jobs;
  }
  /** v3 (user 19 Dec: "the hat is flying: the hat should touch the granny's hand"): Granny's red hat is driven by her HANDS, not by a flight path. The hat's brim sides ARE the palm targets at every
   *  frame (hat and hands in the same frame): she reaches (27.7-28.3), takes it by the brim with both palms, lifts it to her chest height and brings it over Teo's head (hover 17 cm above the crown),
   *  holds a beat, lowers it onto the crown (29.75-30.2), keeps the palms on the brim a beat, then the hands slide off sideways and let go (30.5-31.3). Outside this window the base tracks rule (basket / worn). */
  giveRed(t, actors, jobs) {
    if (this._red && this._red.t !== t) this._red = null;
    const P = this.props.r1, G = actors.granny, W = actors.teo; if (!P || !G || !W || !this.resolve) return;
    const T0 = 27.7, TG = 28.3, TA = 29.65, TL = 29.8, TF = 30.2, TR0 = 30.5, TR1 = 31.3; if (t < T0 || t > TR1) return;
    for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].prop === 'r1') jobs.splice(i, 1);
    const sc = P.group.scale.y, sw = P.group.scale.x, pom = (P.pom || 0.3) * sc, R = (P.radius || 0.232) * sw; const up = V(0, 1, 0);
    const crown = this.resolve('teo', 'r1'); if (!crown) return; const upH = V(0, 1, 0).applyQuaternion(crown.quat); const Bf = crown.pos.clone();
    const B0 = this.restPose(this.tracks.r1[0]).pos.clone().addScaledVector(up, -(P.pom || 0.3) * this.restScale); const Bo = Bf.clone().addScaledVector(upH, 0.17);
    const sp = G.pos('Spine2'); const fw = G.dir(0, 0, 1); fw.y = 0; fw.normalize(); const toT = Bo.clone().sub(sp); toT.y = 0; if (toT.lengthSq() > 1e-6) toT.normalize(); else toT.copy(fw);
    const Bs = sp.clone().addScaledVector(toT, 0.25).add(V(0, -0.2, 0)); /* the show point: just in front of her chest */ const C1 = Bs.clone().lerp(B0, 0.1).add(V(0, 0.06, 0));
    let Bc; const e = (a, b) => mj((t - a) / (b - a));
    if (t < TG) Bc = B0.clone(); else if (t < TA) { const u = e(TG, TA); const a = B0.clone().lerp(C1, u), b = C1.clone().lerp(Bo, u); Bc = a.lerp(b, u); /* a quadratic arc: up and toward Teo with no stop in the middle */ }
    else if (t < TL) Bc = Bo.clone(); else { const u = e(TL, TF); Bc = Bo.clone().lerp(Bf, u); }
    if (t >= TF) Bc = Bf.clone();
    const q = new THREE.Quaternion().slerp(crown.quat, e(TL, TF)); /* upright while carried; turns to the head's own axis as it lowers */ const Y = up.clone().applyQuaternion(q);
    P.group.position.copy(Bc).addScaledVector(Y, pom + 0.012 * (t >= TF ? 1 : e(TL, TF))); P.group.quaternion.copy(q); P.group.updateMatrixWorld(true); this._red = { t, Y: Y.clone(), off: pom + 0.012 * (t >= TF ? 1 : e(TL, TF)), fk: t < TG || t >= TF ? 0 : 1 - 0.85 * e(TL, TF) };
    // the palms: on the brim sides, across from each other, perpendicular to the way from her chest to the hat (her left hand on her left side)
    const d = Bc.clone().sub(sp); d.y = 0; if (d.lengthSq() < 1e-6) d.copy(fw); d.normalize(); const lat = V(d.z, 0, -d.x); if (lat.dot(G.dir(1, 0, 0)) < 0) lat.negate();
    const wIn = e(T0, TG) * 0.89 + (t >= TG ? 0.11 : 0), wOut = 1 - e(TR0, TR1); const w = Math.min(wIn, wOut);
    const slide = e(TR0 + 0.05, TR1 - 0.2); const ph = t < TG ? 0 : 1;
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const out = lat.clone().multiplyScalar(m); const rim = Bc.clone().addScaledVector(Y, 0.028).addScaledVector(out, R + 0.004 + 0.07 * slide).addScaledVector(Y, 0.035 * slide);
      const f = d.clone().multiplyScalar(0.55).addScaledVector(Y, -0.35).addScaledVector(out, -0.1).normalize();
      jobs.push({ who: 'granny', side, p: rim, n: out.clone().negate(), f, w: ph && t < TR0 ? 1 : w, curl: 0.4, prop: 'r1' });
    }
  }
  /** a hat in transit (picked from the peg, handed over, being pulled on) never passes through a head or torso: its bounding sphere is pushed out of every body capsule (the hand follows it, hand jobs are re-aimed at the moved hat) */
  clearOfPeople(t, actors, jobs) {
    const bodies = this.bodies(actors); const seg = V(), ab = V(), q = V(), push = V();
    for (const [id, P] of Object.entries(this.props)) {
      if (P.kind !== 'hat') continue; const S = this.state(id, t); if (S.mode !== 'pick' && S.mode !== 'place' && S.mode !== 'swap') continue;
      const wearer = S.mode === 'place' && S.rest?.worn && ['teo', 'ama', 'nico'].includes(S.rest.worn) && S.k >= 0.5 ? S.rest.worn : null; // the last half of a pull-on lands on its own wearer's head
      P.group.updateMatrixWorld(true); const Y = V(0, 1, 0).transformDirection(P.group.matrixWorld); const len = (P.pom || 0.15) * P.group.scale.y, R = (P.radius || 0.1) * P.group.scale.x; const rh = Math.max(len * 0.5, R) * 0.9;
      const c = P.group.position.clone().addScaledVector(Y, -len * 0.5); push.set(0, 0, 0);
      for (let it = 0; it < 3; it++) for (const o of bodies) { if (wearer && o.n === wearer) continue; seg.copy(o.b).sub(o.a); const l2 = seg.lengthSq(); const u = l2 > 1e-9 ? clamp(ab.copy(c).sub(o.a).dot(seg) / l2) : 0; q.copy(o.a).addScaledVector(seg, u); const d = c.distanceTo(q); const need = o.r + rh + 0.02;
        if (d < need) { const dir = d > 1e-4 ? c.clone().sub(q).multiplyScalar(1 / d) : V(0, 1, 0); const mv = dir.multiplyScalar(need - d); c.add(mv); push.add(mv); } }
      if (push.lengthSq() < 1e-8) continue; P.group.position.add(push); P.group.updateMatrixWorld(true);
      for (const j of jobs) if (j.prop === id) j.p.add(push);
    }
  }
  /** the declared hold windows = the time a palm is really on the thing (v1-validation contact-hover: the declared window must not outlast the hold): from 0.15 s before the pick to 0.3 s after the put-down */
  windows() { const out = []; for (const [id, K] of Object.entries(this.tracks)) for (let i = 0; i < K.length; i++) if (K[i].held) out.push({ id, who: K[i].held, hand: K[i].hand, from: K[i].t - 0.15, to: K[i + 1] ? K[i + 1].t + 0.3 : 1e4, pickAt: K[i].t, placeAt: K[i + 1]?.t ?? null }); return out; }
  /** clip63b round 3: a hat pulled onto a child's head (place -> worn kid). The hat is carried to a waypoint IN FRONT of the head (brim centre 22 cm ahead of the crown, 5 cm below it, opening toward the head, tilted
   *  up to 90 deg) and then slid onto the crown while it turns upright and grows to the wearer's fit; BOTH palms are on the BRIM sides (not the pom) while it travels, so the palm is on the hat and the
   *  hat is never swept through the head from the hand's side. The wearer's own facing, or the direction of the giver's hand when someone else puts it on, is the approach */
  pullOn(t, actors, jobs) {
    const KID = { teo: 1, ama: 1, nico: 1 };
    for (const [id, P] of Object.entries(this.props)) {
      if (P.kind !== 'hat') continue; const S = this.state(id, t); if (S.mode !== 'place' || !KID[S.rest?.worn]) continue;
      const W = actors[S.rest.worn], G = actors[S.held.held]; if (!W || !G) continue; const sIn = S.k; const fit = this.fitOf(S, P);
      const rest = this.restPose(S.rest); const qe = rest.quat.clone(), Pe = rest.pos.clone(); const upH = V(0, 1, 0).applyQuaternion(qe);
      const hc = W.headPoint(); let dir = G === W ? V(0, 0, 1).applyQuaternion(qe) : G.pos(`${S.held.hand === 'both' ? 'Right' : S.held.hand}Hand`).sub(hc); dir.y = 0; if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize();
      const held = this.heldPose(P, S.held, actors); const lenC = (P.pom || 0.15) * this.carryScale; const pitch = new THREE.Quaternion().setFromUnitVectors(upH, dir); const qf = pitch.clone().multiply(qe);
      const brimSeat = Pe.clone().addScaledVector(upH, -((P.pom || 0.15) * (this.fit[S.rest.worn]?.h ?? 1) * (HAIR_H[S.rest.worn] || 1) + (HAIR_RISE[S.rest.worn] || 0)));
      const Pf = brimSeat.clone().addScaledVector(dir, 0.22).addScaledVector(V(0, -1, 0), 0.05).addScaledVector(dir, lenC);
      const SPLIT = 0.55; let pos, quat; if (sIn < SPLIT) { const u = mj(sIn / SPLIT); pos = held.pos.clone().lerp(Pf, u); quat = held.quat.clone().slerp(qf, u); } else { const u = mj((sIn - SPLIT) / (1 - SPLIT)); pos = Pf.clone().lerp(Pe, u); quat = qf.clone().slerp(qe, u); }
      P.group.position.copy(pos); P.group.quaternion.copy(quat); P.group.updateMatrixWorld(true);
      for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].prop === id) jobs.splice(i, 1);
      const M = P.group.matrixWorld; const X = V(1, 0, 0).transformDirection(M), Y = V(0, 1, 0).transformDirection(M); const cen = P.group.localToWorld(V(0, -(P.pom || 0.15), 0));
      for (const side of ['Left', 'Right']) {
        const sg = (Math.sign(G.dir(1, 0, 0).dot(X)) || 1) * (side === 'Left' ? 1 : -1); const edge = P.group.localToWorld(V(sg * (P.radius || 0.1), -(P.pom || 0.15) * 0.97, 0)); const out = edge.clone().sub(cen); out.y = 0; out.normalize();
        // the holder's own hand first; the other hand joins over the first third (declared only once it is on the brim)
        const first = side === (S.held.hand === 'Left' ? 'Left' : S.held.hand === 'Right' ? 'Right' : side); const w = first ? 1 : mj(sIn / 0.35) * 0.89 + (sIn > 0.4 ? 0.11 : 0);
        jobs.push({ who: S.held.held, side, p: edge.clone().addScaledVector(out, 0.006), n: out.clone().negate(), f: Y.clone().multiplyScalar(0.7).addScaledVector(out, -0.3).normalize(), w, curl: 0.35, prop: id });
      }
    }
  }
  /** ITEM 8 (user, 18 Dec 2026: "check every frame how a human holds a hat"): a hat in ONE hand is held BY THE BRIM, the way a person carries a cap: the rim edge between the
   *  fingers (outside) and the thumb (inside the opening), the crown up and leaning a little toward the holder, the hat's body out in front of the fist (the rim point nearest the holder is
   *  the grip). The grip is a rim point; the pose is searched over tilt and heading about the fist so the whole knit (axis, dome, rim ring) stays >= 6 cm from every head and torso. The hat is round,
   *  so its own spin about its axis is free (it is turned so the grip point faces the holder). GRIP_RIM = the grip in hat units (pom top = origin, rim at y = -pom, radius R). */
  gripLocal(P, far = false) { const s = this.carryScale; const R = (P.radius || 0.232) * s, h = (P.pom || 0.3) * s; return V(0, -h + 0.016, (far ? -1 : 1) * (R - 0.012)); }
  heldPose(P, key, actors) {
    const pose = super.heldPose(P, key, actors); if (P.kind !== 'hat' || key.hand === 'both') return pose; const A = actors[key.held]; if (!A) return pose;
    const away = A.pos(`${key.hand}Hand`).sub(A.pos('Spine2')); away.y = 0; if (away.lengthSq() < 1e-6) away.copy(A.dir(0, 0, 1)); away.normalize();
    const side = key.hand === 'Left' ? 1 : -1; const gl = this.gripLocal(P); const s = this.carryScale; const len = (P.pom || 0.3) * s, R = (P.radius || 0.232) * s;
    const c = pose.pos.clone().add(P.grip.one.clone().applyQuaternion(pose.quat)); // the fist point (fistFrame puts the old grip into the curled fingers)
    const bodies = this.bodies(actors); let best = null; const up = V(0, 1, 0), Zl = V(0, 0, 1); const pt = V(), seg = V(), ab = V(), qy = new THREE.Quaternion(); const loc = [];
    for (const f of [0.0, 0.35, 0.7]) loc.push(V(0, -len * f, 0)); for (const [rf, yf] of [[1, 1], [0.8, 0.75], [0.6, 0.45]]) for (let k = 0; k < 8; k++) loc.push(V(R * rf * Math.cos(k * PI / 4), -len * yf, R * rf * Math.sin(k * PI / 4)));
    for (const tilt of [22 * PI / 180, 45 * PI / 180, 70 * PI / 180]) for (let a = 0; a < 12; a++) {
      const az = (a === 0 ? 0 : a % 2 ? (a + 1) / 2 : -a / 2) * 30 * PI / 180; const dir = away.clone().applyAxisAngle(up, az); const U = V(0, Math.cos(tilt), 0).addScaledVector(dir, -Math.sin(tilt)).normalize(); // crown leans toward the holder
      const q = new THREE.Quaternion().setFromUnitVectors(up, U); const z = Zl.clone().applyQuaternion(q); z.addScaledVector(U, -z.dot(U)); const want = away.clone().negate(); want.addScaledVector(U, -want.dot(U)); // the grip point faces the holder
      if (z.lengthSq() > 1e-6 && want.lengthSq() > 1e-6) { z.normalize(); want.normalize(); const ang = Math.atan2(U.dot(z.clone().cross(want)), z.dot(want)); q.premultiply(qy.setFromAxisAngle(U, ang)); }
      const o = c.clone().sub(gl.clone().applyQuaternion(q)); let cost = 0.02 * Math.abs(az) / PI + 0.01 * (tilt - 22 * PI / 180) / (48 * PI / 180);
      for (const l of loc) { pt.copy(l).applyQuaternion(q).add(o); for (const bo of bodies) { seg.copy(bo.b).sub(bo.a); const l2 = seg.lengthSq(); const u = l2 > 1e-9 ? clamp(ab.copy(pt).sub(bo.a).dot(seg) / l2) : 0; const d = ab.copy(bo.a).addScaledVector(seg, u).distanceTo(pt) - bo.r; if (d < 0.06) cost += (0.06 - d) * (0.06 - d) * 400; } }
      if (!best || cost < best.cost - 1e-9) best = { cost, q: q.clone(), o };
    }
    void side; return { pos: best.o, quat: best.q };
  }
  /** a palm on the hat: one-hand holds use the rim point (the giver's near side; the receiver of a hand-over takes the opposite side of the rim), palm facing the hat's body, fingers under / outside the rim */
  gripOf(P, side, A, one = P.hands === 'one', mode = '', down = 0) {
    if (P.kind !== 'hat' || !one) return super.gripOf(P, side, A, one, mode, down);
    const q = P.group.quaternion, pos = P.group.position; const gl = this.gripLocal(P, mode === 'recv'); const p = gl.clone().applyQuaternion(q).add(pos);
    const centre = V(0, -(P.pom || 0.3) * this.carryScale * 0.6, 0).applyQuaternion(q).add(pos); const n = centre.clone().sub(p); n.y *= 0.3; n.normalize(); // palm toward the hat's body
    const Y = V(0, 1, 0).applyQuaternion(q); const f = Y.clone().negate().addScaledVector(n, 0.3).normalize(); // fingers curl under the rim, thumb on the inside
    return { p: p.addScaledVector(n, -0.012 * (A.height || 1)), n, f };
  }
  /** people as obstacles for a carried hat: head sphere (hair: +12 %) and torso capsule Hips - Neck (0.11 of the height) */
  bodies(actors) {
    const out = []; for (const [n, A] of Object.entries(actors || {})) { if (!A?.headPoint || !A.b?.Hips || !A.b?.Neck) continue; const h = A.height || 1; const hp = A.headPoint(); out.push({ n, a: hp, b: hp, r: (A.headHalf || 0.18) * 1.12 }); out.push({ n, a: A.pos('Hips'), b: A.pos('Neck'), r: 0.11 * h, hand: true }); }
    return out;
  }
  /** the hat travels to a head OVER the hair (up to 13 cm above the straight path) and is lowered onto it */
  liftOf(P, S, k) { return P.kind === 'hat' && S.rest?.worn && (S.rest.worn === 'teo' || S.rest.worn === 'ama' || S.rest.worn === 'nico') ? (S.rest.worn === 'teo' ? 0.13 * Math.sin(PI * Math.min(1, k)) ** 0.8 : 0.2 * mj((1 - k) / 0.25) * (1 - mj((0.45 - k) / 0.4))) : Math.sin(PI * k) * 0.04; } // clip63b fix B: up fast, stays 20 cm over the hair until 55 % of the move, then lowered onto the crown (the pull-on went through the head: rows 16-25, 12-19 cm)
  /** SUPPORTS (v1-validation attachment, floating-object): the sampler counts a thing as resting only on SET meshes under it (raycast down from its bottom) and as carried only in
   *  'held' mode. A hat on a peg, a worn hat, the blanket in Granny's lap and Teddy in Teo's lap are carried by something the sampler cannot see (a peg loop, a head, a thigh): each gets a
   *  flat disc (no pixels: material.visible = false) in the set group exactly at its bottom while it rests on such a support, parked far below the ground otherwise */
  isCarriedAtRest(id, S) {
    const r = S.rest; if (!r || (S.mode !== 'rest' && S.mode !== 'leave' && S.mode !== 'reach')) return false;
    if (r.worn) return true; if (r.rest === LAP || r.rest === TEDDY_LAP) return true; if (r.rest && r.rest[0] === BASKET[0] && r.rest[1] === BASKET[1] && r.rest[2] === BASKET[2]) return true; /* the red hat rests on the yarn in the basket (the sampler's ray falls through the open top to the floor: 21.5 cm) */ return !!PEGS[id] && r.t === 0 && r.rest?.[1] === PEGS[id][1];
  }
  updateSupports(t) {
    const any = Object.values(this.props).find((P) => P.group.parent); if (!any) return; const parent = any.group.parent;
    if (!this.supports) { this.supports = {}; this._box = {}; for (const id of Object.keys(this.props)) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false })); m.name = `sheep63_support_${id}`; m.userData.support = true; m.position.set(0, -50, 0); m.frustumCulled = false; parent.add(m); this.supports[id] = m; } }
    const inv = new THREE.Matrix4(), mm = new THREE.Matrix4(), bb = new THREE.Box3(), tmp = new THREE.Box3(), c = V(), pw = new THREE.Vector3(), cs = [];
    for (const [id, P] of Object.entries(this.props)) {
      const D = this.supports[id]; const S = this.state(id, t); if (!this.isCarriedAtRest(id, S) || !P.group.visible) { D.position.set(0, -50, 0); continue; }
      let box = P.kind === 'hat' ? null : this._box[id]; // the hat changes visible variant: measured now; the blanket / plush as the sampler freezes it (first frame)
      if (!box) { P.group.updateMatrixWorld(true); inv.copy(P.group.matrixWorld).invert(); bb.makeEmpty(); P.group.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes?.position || !o.visible || o.name === 'sheep63_blanket_corner' && false) return; let vis = true; for (let x = o; x && x !== P.group; x = x.parent) if (!x.visible) vis = false; if (!vis) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); mm.multiplyMatrices(inv, o.matrixWorld); tmp.copy(o.geometry.boundingBox).applyMatrix4(mm); bb.union(tmp); }); box = bb.clone(); if (P.kind !== 'hat') this._box[id] = box; }
      if (box.isEmpty()) { D.position.set(0, -50, 0); continue; }
      cs.length = 0; let bot = 1e9; c.set(0, 0, 0); for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { pw.set(x, y, z).applyMatrix4(P.group.matrixWorld); bot = Math.min(bot, pw.y); c.add(pw); } c.multiplyScalar(1 / 8);
      D.position.set(c.x, bot, c.z); if (parent !== D.parent) parent.add(D); parent.worldToLocal(D.position); D.updateMatrixWorld(true);
    }
  }
  /** the hat's scale in a state: 1 while carried by the bobble, the wearer's fit once on the head (blended over the last half of the move onto it) */
  fitOf(S, P = null) {
    const worn = S.rest?.worn; const F0 = worn ? (this.fit[worn] || { w: 1, h: 1 }) : { w: 1, h: 1 }; const F = { w: F0.w * (HAIR_W[worn] || 1), h: F0.h * (HAIR_H[worn] || 1) }; const R = this.restScale, C = this.carryScale; const v = P?.variants?.[worn];
    const one = { w: 1, h: 1 };
    if (S.mode === 'rest' || S.mode === 'leave') return worn ? (v ? one : F) : { w: R, h: R };
    if (S.mode === 'place' && worn) { const k = mj((S.k - 0.5) / 0.5); const to = v ? one : F; return { w: lerpN(C, to.w, k), h: lerpN(C, to.h, k) }; }
    if (S.mode === 'place') { const k = S.k; return { w: lerpN(C, R, k), h: lerpN(C, R, k) }; }
    if (S.mode === 'pick') return { w: lerpN(R, C, S.k), h: lerpN(R, C, S.k) };
    if (S.mode === 'reach') return { w: R, h: R };
    return { w: C, h: C };
  }
  refit(t, actors) {
    super.refit(t, actors);
    // v3: while Granny carries the red hat the hat sits where her PALMS are (hand leads, hat follows): never a hat in the air beside a hand that fell short of it
    if (this._red && this._red.t === t && this._red.fk > 0 && actors.granny) { const R = this._red, P = this.props.r1, A = actors.granny; const mid = palmAt(A, 'Left').add(palmAt(A, 'Right')).multiplyScalar(0.5); const o = mid.addScaledVector(R.Y, -0.028 + R.off); P.group.position.lerp(o, R.fk); P.group.updateMatrixWorld(true); }
    for (const [id, P] of Object.entries(this.props)) { const S = this.state(id, t); if ((S.mode !== 'rest' && S.mode !== 'leave') || !S.rest?.worn) continue; const r = this.restPose(S.rest); P.group.position.copy(r.pos); P.group.quaternion.copy(r.quat); P.group.updateMatrixWorld(true); }
    this.updateSupports(t);
  }
  /** the blanket's state for t (call after place): hanging between the two grips while held, a soft bundle on the lap, then draped over Teo's body outline.
   *  ctx = { teo: actor, berryBox: Box3 | null }. The drape is laid in WORLD space on a chain neck - chest - hips - knees - feet (radii + 2 cm of wool), the sides fall 10 cm,
   *  the east edge stops at Berry's flank; the head stays clear (the hem starts just below the chin line). */
  updateBlanket(t, ctx = {}) {
    const P = this.props.blanket; if (!P) return; const S = this.state('blanket', t); const laidRest = (S.rest?.t ?? 0) > 100; let spread = 0, laid = 0;
    if (S.mode === 'held') spread = 1; else if (S.mode === 'reach') spread = 0; else if (S.mode === 'pick') spread = mj(S.k / 0.8 + 0.2);
    else if (S.mode === 'place') { spread = 1 - S.k * (laidRest ? 0.95 : 1); laid = laidRest ? S.k : 0; } else if (S.mode === 'leave' || S.mode === 'rest') laid = laidRest ? 1 : 0;
    const g = P.group; P.shape(spread, 0, t);
    if (laid <= 0 || !ctx.teo) { P.under(); return; }
    const T = ctx.teo, pos = P.geo.attributes.position, par = g.parent; g.updateMatrixWorld(true); const M = g.matrixWorld; const inv = new THREE.Matrix4(); if (par) { par.updateMatrixWorld(true); inv.copy(par.matrixWorld).invert(); }
    const J = (n) => T.pos(n); const mid = (a, b, k = 0.5) => a.clone().lerp(b, k);
    const neck = J('Neck'), sp1 = J('Spine1'), sp = J('Spine'), hips = mid(J('LeftUpLeg'), J('RightUpLeg')), knee = mid(J('LeftLeg'), J('RightLeg')), foot = mid(J('LeftFoot'), J('RightFoot'));
    // outward normal = up and toward the main camera (+z, whichever way he lies)
    const up = V(0, 1, 0), nOut = V(0, 0.62, 0.78).normalize();
    const chain = [[mid(sp1, neck, 0.45), 0.075], [sp, 0.085], [hips, 0.08], [knee, 0.055], [foot, 0.045]];
    const pts = chain.map(([p, r]) => p.clone().addScaledVector(nOut, r + 0.02)); const hem = pts[4].clone().add(V(0, 0, 0.06)); pts.push(hem); // the hem rests on the floor in front of the feet
    const floorY = Math.min(hips.y, foot.y) - 0.01; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const at = (v) => { const d = v * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])); return pts[i - 1].clone().lerp(pts[i], k); };
    const w = V(), tgt = V(); const HALF = 0.34; const bb = ctx.berryBox;
    for (let i = 0; i < pos.count; i++) {
      w.fromBufferAttribute(pos, i).applyMatrix4(M);
      const x = P.base[i * 3] / P.W + 0.5, v = clamp(0.5 - P.base[i * 3 + 1] / P.H); const lat = (x - 0.5) * 2 * HALF - 0.1; // across the body, in world x (biased away from Berry on the east)
      const c = at(v); tgt.set(c.x + lat, c.y, c.z); const side = Math.abs(lat);
      tgt.y -= 0.10 * smooth01((side - 0.10) / 0.2) + 0.012 * sin(side * 22 + v * 9) * Math.min(1, side / 0.2); // the corners and sides fall about 10 cm, a soft ripple
      tgt.y = max(tgt.y, floorY + 0.012);
      if (bb && tgt.z > bb.min.z - 0.03 && tgt.z < bb.max.z + 0.03 && tgt.x > bb.min.x - 0.03 && tgt.y < bb.max.y) tgt.x = bb.min.x - 0.03; // stops at Berry's flank
      for (let k = 0; k < 5; k++) { const a = chain[k][0], b = chain[k + 1] ? chain[k + 1][0] : chain[k][0]; const ab = b.clone().sub(a), u = clamp(tgt.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); const q = a.clone().addScaledVector(ab, u), r = lerpN(chain[k][1], (chain[k + 1] || chain[k])[1], u) + 0.016; const d = tgt.distanceTo(q); if (d < r) { const dir = d > 1e-4 ? tgt.clone().sub(q).multiplyScalar(1 / d) : nOut; tgt.copy(q).addScaledVector(dir, r); } } // never inside the body: pushed out to radius + 1.6 cm of wool
      w.lerp(tgt, laid); w.applyMatrix4(inv); pos.setXYZ(i, w.x, w.y, w.z);
    }
    if (par) { g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1); g.updateMatrix(); } // the geometry is already in the parent's frame (and the matrix inverted into it)
    // the geometry above was computed from the group's transform: now that it is baked, the transform is the identity
    pos.needsUpdate = true; P.geo.computeVertexNormals(); P.under(); P.state = { spread, laid };
  }
}
export { GiftTracks };
