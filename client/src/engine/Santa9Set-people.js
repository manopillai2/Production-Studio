// Santa9 village life: eight villagers (Toon characters skinned on the studio skeletons) and three cats, all background only.
// Every position, pose and visibility is a pure function of song time (seeded ids, no random at runtime).
//  - adults are Toon bodies skinned on the Glow Mommy skeleton (probe: works, same bone names as the kids' rigs),
//    children on the Glow Boy / Glow Girl skeletons; the face driver is Toon's own (blinks, small eye moves)
//  - cats reuse the project-10 Christmas Kitten (Kitten class of Glow7Pet) tinted ginger / grey / cream
//  - hidden (visible = false) 119-138 s, when closer than CLOSE m to the camera, and when within CAST_GAP m of a cast member
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF, measureBox } from './three-common.js';
import { TOONS, dressToon } from './Toon.js';
import { Kitten } from './Glow7Pet.js';
import { Batch, V, rnd, clamp01, ease, ramp } from './Santa9Set-batch.js';

const { PI, sin, cos, abs, min, max, atan2, hypot } = Math;
export const HIDE = [[119, 138]]; // no villager or pet in the picture
export const CLOSE = 3.0; // metres from the camera: closer than this = a close-up, nobody is shown
export const CAST_GAP = { villager: 2.0, pet: 0.9 }; // metres from any cast member; the route design keeps this, the check below enforces it

// ---------- Toon ids (added at runtime; Toon.js is not edited) ----------
const adult = (base, o) => ({ ...TOONS[base], headW: base === 'leo' ? 0.21 : 0.19, fine: true, child: false, outfit: 'winter', hat: 'none', jaw: true, ...(base === 'leo' ? { eyeShape: [1.03, 1.13], skew: -1 } : { eyeShape: [1.0, 1.05], skew: 1 }), ...o });
const kid = (base, o) => ({ ...TOONS[base], fine: true, child: true, outfit: 'winter', hat: 'none', jaw: true, ...(base === 'leo' ? { eyeShape: [1.03, 1.13], skew: -1, wideMouth: 1.2 } : { eyeShape: [1.0, 1.05], skew: 1 }), ...o });
Object.assign(TOONS, {
  s9_grandpa: adult('leo', { key: 's9_grandpa', hair: '#BDB9B2', skin: '#D9A27C', top: '#7A5232', trim: '#EDE3CF', legs: '#3E3A36', shoes: '#2B2420', scarf: '#2F8F57', curls: false, brow: '#8E8A84' }),
  s9_parent: adult('mira', { key: 's9_parent', top: '#1F8E86', trim: '#FFF1DC', legs: '#3B3F66', shoes: '#5A2E1E', hat: 'bobble', hatColor: '#F2B22E', scarf: '#F2B22E' }),
  s9_seller: adult('leo', { key: 's9_seller', hair: '#2E1A10', top: '#C65A3A', trim: '#FFF1DC', legs: '#4A3C2E', shoes: '#3A241A', hat: 'bobble', hatColor: '#FFF1DC', scarf: '#2F8F57' }),
  s9_man: adult('leo', { key: 's9_man', hair: '#5A3A22', top: '#5B7BD1', trim: '#F6EBD8', legs: '#2B3A6B', shoes: '#4A2A1E', scarf: '#F2B22E' }),
  s9_woman: adult('mira', { key: 's9_woman', top: '#B04A6E', trim: '#F6EBD8', legs: '#3E2A4F', shoes: '#7A3A2A', hat: 'bobble', hatColor: '#FFF1DC', scarf: '#FFF1DC', hair: '#7A3C1E' }),
  s9_sledkid: kid('mira', { key: 's9_sledkid', top: '#7A4FB4', trim: '#F6EBD8', legs: '#2E8C8A', shoes: '#E6B04A', hat: 'bobble', hatColor: '#58C29B', scarf: '#58C29B' }),
  s9_kidA: kid('leo', { key: 's9_kidA', top: '#D8553E', trim: '#F6EBD8', legs: '#2C3E66', shoes: '#6A3A22', hat: 'bobble', hatColor: '#F2B22E', scarf: '#F2B22E', hair: '#2A1A10' }),
  s9_kidB: kid('mira', { key: 's9_kidB', top: '#3B7DD8', trim: '#F6EBD8', legs: '#6A3E7A', shoes: '#C9773A', hat: 'bobble', hatColor: '#FF8FB1', scarf: '#FF8FB1' }),
});

// ---------- timelines ----------
/** piecewise-linear path through [t, x, z] keys; speed-aware heading from the last real movement */
function pathAt(keys, t) {
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], moving: 0, hx: 0, hz: 1 };
  for (let i = 1; i < keys.length; i++) {
    const [t0, x0, z0] = keys[i - 1], [t1, x1, z1] = keys[i];
    if (t <= t1) { const k = (t - t0) / max(1e-4, t1 - t0); const d = hypot(x1 - x0, z1 - z0); return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, moving: d > 0.01 ? 1 : 0, hx: d > 0.01 ? (x1 - x0) / d : 0, hz: d > 0.01 ? (z1 - z0) / d : 1, speed: d / max(1e-4, t1 - t0) }; }
  }
  const n = keys.at(-1); return { x: n[1], z: n[2], moving: 0, hx: 0, hz: 1, speed: 0 };
}
const yawOf = (p, fallback) => (p.moving ? atan2(p.hx, p.hz) : fallback);

/** The villagers. route = keys [t, x, z]; face = yaw when standing; pose(t) = what the body does when not walking. win = [from, to] seconds shown. */
const SLED = { x: 0, z: 0 };
const VILLAGERS = [
  { id: 'v1', toon: 's9_grandpa', rig: 'Glow Mommy', H: 1.68, win: [29.5, 56], face: 0.4, route: [[0, -9.5, -6.3], [30, -9.5, -6.3], [47, -2.1, -6.3], [55, -2.1, -6.3]], idle: (t) => ({ pose: t > 47 ? 'look' : 'stand' }), cap: true, moustache: true },
  { id: 'v2', toon: 's9_parent', rig: 'Glow Mommy', H: 1.6, win: [49.5, 65], face: PI / 2, route: [[0, 6.2, -5.0], [50, 6.2, -5.0], [64, -0.5, -5.4]], idle: () => ({ pose: 'pull' }), sled: true },
  { id: 'v3', toon: 's9_sledkid', rig: 'Glow Girl', H: 0.9, win: [49.5, 65], face: PI / 2, follow: { of: 'v2', back: 1.35 }, idle: () => ({ pose: 'sit' }) },
  { id: 'v4', toon: 's9_kidA', rig: 'Glow Boy', H: 0.95, win: [85, 115], face: -0.5, route: [[0, 13.7, 3.35], [86, 13.7, 3.35], [110, 13.7, 3.35], [114, 18.5, 2.0]], idle: (t) => ({ pose: t < 110 ? 'pat' : 'stand' }) },
  { id: 'v5', toon: 's9_kidB', rig: 'Glow Girl', H: 0.92, win: [85, 115], face: 0.5 + PI, route: [[0, 15.1, 2.45], [86, 15.1, 2.45], [110.5, 15.1, 2.45], [114.5, 18.9, 1.8]], idle: (t) => ({ pose: t < 110.5 ? 'pat' : 'stand' }), look: [14.4, 0.6, 2.9] },
  { id: 'v6', toon: 's9_seller', rig: 'Glow Mommy', H: 1.7, win: [27, 119], face: -0.9, route: [[0, 14.3, -0.2]], idle: (t) => ({ pose: (t % 12) < 2.2 ? 'wavesmall' : (t % 12) < 8 ? 'wipe' : 'stand' }) },
  { id: 'v7a', toon: 's9_man', rig: 'Glow Mommy', H: 1.72, win: [99, 118.6], face: PI * 0.75, route: [[0, 4.7, -2.5]], idle: () => ({ pose: 'stand' }), look: [9.7, 3.6, -3.6] },
  { id: 'v7b', toon: 's9_woman', rig: 'Glow Mommy', H: 1.6, win: [99, 118.6], face: PI * 0.7, route: [[0, 4.0, -2.4]], idle: (t) => ({ pose: t > 104 ? 'open' : 'stand' }), look: [9.7, 3.6, -3.6] },
];
const PETS = [
  { id: 'p1', tint: '#F0A24A', win: [0, 119], start: [-7.5, -0.4], ry: 0.4, y: 0, S: (u) => ({ moves: [], modes: [{ t: 0, d: 0, m: 'sit' }, { t: 31.3, d: 1.4, m: 'lie' }], looks: [{ t: 0, d: 0, at: [-6.5, 0.2, 2] }, { t: 27.6, d: 0.8, at: { head: 'girl' } }, { t: 29.8, d: 0.8, at: { head: 'boy' } }, { t: 30.6, d: 0.8, at: { head: 'mommy' } }, { t: 32, d: 1.2, at: [-6, 0.2, 2] }] }) },
  { id: 'p2', tint: '#8D95A8', win: [0, 119], start: [-1.3, -3.4], ry: PI * 0.9, y: 1.43, S: () => ({ moves: [], modes: [{ t: 0, d: 0, m: 'sit' }], looks: [{ t: 0, d: 0, at: [-3.5, 0.8, 0.5] }, { t: 44.8, d: 0.6, at: { head: 'santa' } }, { t: 47.4, d: 1.0, at: [-3.5, 0.8, 0.5] }] }) },
  { id: 'p3', tint: '#F2E4CC', win: [29.5, 52], start: [-9.5, -6.9], ry: PI / 2, y: 0, S: () => ({ moves: [{ t0: 30, t1: 49.5, to: [-2.1, -6.9], ry: PI / 2 }], modes: [{ t: 0, d: 0, m: 'stand' }, { t: 50, d: 0.8, m: 'sit' }], looks: [{ t: 0, d: 0, at: [0, 0.2, -6.9] }] }) },
];
export const PEOPLE_TIMELINE = { villagers: VILLAGERS.map(({ id, toon, win, route }) => ({ id, toon, win, route })), pets: PETS.map(({ id, win, start }) => ({ id, win, start })) };

// ---------- the mini rig: character-frame bone turns, like Performer.turn ----------
class Body {
  constructor(obj, holder, bones) { this.obj = obj; this.holder = holder; this.b = bones; this.rest = []; obj.traverse((o) => { if (o.isBone) this.rest.push([o, o.quaternion.clone(), o.position.clone()]); }); }
  reset() { for (const [b, q, p] of this.rest) { b.quaternion.copy(q); b.position.copy(p); } }
  /** rotate `bone` by (x pitch, y turn, z roll) given in the character frame */
  turn(bone, x, y = 0, z = 0) {
    if (!bone || (!x && !y && !z)) return; const q = this.q; const d = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); const wd = q.clone().multiply(d).multiply(q.clone().invert());
    const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.premultiply(pq.clone().invert().multiply(wd).multiply(pq)); bone.updateMatrixWorld(true);
  }
  begin() { this.reset(); this.holder.updateMatrixWorld(true); this.q = this.holder.getWorldQuaternion(new THREE.Quaternion()); }
}
const bone = (obj, n) => { let r = null; obj.traverse((o) => { if (o.isBone && !r && o.name.replace(/^mixamorig:?/i, '').toLowerCase() === n) r = o; }); return r; };

function poseBody(B, o) {
  // o: { walk (phase radians or null), amp 0..1, pose, t }
  const L = B.b; const t = o.t; const A = 0.55; // arm lowering from the A-pose, radians
  B.begin();
  const breathe = sin(t * 2.1 + o.seed) * 0.012; B.turn(L.spine, breathe); B.turn(L.spine1, breathe);
  let armL = [0, 0, -A], armR = [0, 0, A]; let foreL = 0, foreR = 0;
  if (o.walk != null && o.amp > 0.01) {
    const s = sin(o.walk), c = cos(o.walk); const a = o.amp;
    B.turn(L.lUp, -0.5 * s * a); B.turn(L.rUp, 0.5 * s * a); B.turn(L.lLeg, 0.55 * max(0, -c) * a); B.turn(L.rLeg, 0.55 * max(0, c) * a);
    armL = [0.4 * s * a, 0, -A]; armR = [-0.4 * s * a, 0, A]; foreL = 0.25 * a; foreR = 0.25 * a; B.turn(L.hips, 0, 0.06 * s * a);
  }
  const p = o.pose;
  if (p === 'sit') { B.turn(L.lUp, -1.45); B.turn(L.rUp, -1.45); B.turn(L.lLeg, 0.15); B.turn(L.rLeg, 0.15); armL = [-0.5, 0, -A * 0.7]; armR = [-0.5, 0, A * 0.7]; }
  if (p === 'pat') { const k = sin(t * 5.2 + o.seed); B.turn(L.spine, 0.35); B.turn(L.spine1, 0.25); armR = [-1.0 + 0.25 * k, 0, 0.25]; armL = [-0.9 - 0.25 * k, 0, -0.25]; foreR = 0.9; foreL = 0.9; }
  if (p === 'wipe') { const k = sin(t * 4.4); armR = [-1.0, 0, 0.35 - 0.2 * k]; foreR = 1.2 + 0.2 * k; armL = [-0.2, 0, -A]; }
  if (p === 'wavesmall') { const k = sin(t * 7.0); armR = [-0.2, 0, 2.2]; foreR = 0.4 + 0.45 * k; }
  if (p === 'open') { armR = [-0.9, 0, 0.5]; foreR = 0.5; }
  if (p === 'pull') { armR = [-0.55, 0, 0.35]; armL = [-0.35, 0, -0.5]; B.turn(L.spine, 0.12); foreR = 0.3; }
  if (p === 'look') { B.turn(L.neck, 0, sin(t * 0.6) * 0.5); }
  B.turn(L.lArm, ...armL); B.turn(L.rArm, ...armR); B.turn(L.lFore, foreL * -1); B.turn(L.rFore, foreR * -1);
  if (o.look) B.turn(L.neck, 0, o.look * 0.5);
}

// ---------- building ----------
async function findAsset(name, assets) {
  if (assets?.[name]) return assets[name];
  const ids = [...new Set([Number((location.hash.match(/project\/(\d+)/) || [])[1]) || 42, 2, 3, 1, 4, 5, 10, 11, 14, 15, 16])];
  for (const id of ids) { try { const sc = await (await fetch(`/api/episodes/${id}/scene`)).json(); const a = sc.assets?.find((x) => x.name === name); if (a) return a; } catch { /* next */ } }
  return null;
}
const rigUrl = (a) => (a.clips?.find((x) => x.category === 'rig') || { url: a.model_url }).url;

async function makeVillager(def, assets, cache) {
  const asset = await findAsset(def.rig, assets); if (!asset) throw new Error(`no asset ${def.rig}`);
  const gltf = await (cache[def.rig] ||= loadGLTF(rigUrl(asset)));
  const obj = skeletonClone(gltf.scene); obj.updateMatrixWorld(true);
  const box = measureBox(obj); const size = box.getSize(V()); let face = null; let mode = 'toon';
  try { face = dressToon(obj, def.toon, def.seed); if (!face) throw new Error('dressToon returned null'); } catch (e) { mode = 'plain:' + (e?.message || e); console.warn('Santa9Set-people: dress failed for', def.id, e); }
  const holder = new THREE.Group(); const fit = new THREE.Group(); fit.add(obj); const k = def.H / size.y; fit.scale.setScalar(k); obj.position.y -= box.min.y; holder.add(fit);
  obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = true; if (m.isSkinnedMesh) { m.frustumCulled = false; } } });
  const nb = (n) => bone(obj, n);
  const bones = { hips: nb('hips'), spine: nb('spine'), spine1: nb('spine01') || nb('spine1'), neck: nb('neck'), head: nb('head'), lUp: nb('leftupleg'), rUp: nb('rightupleg'), lLeg: nb('leftleg'), rLeg: nb('rightleg'), lArm: nb('leftarm'), rArm: nb('rightarm'), lFore: nb('leftforearm'), rFore: nb('rightforearm') };
  const body = new Body(obj, holder, bones);
  // accessories on the head (grandpa): flat cap and grey moustache, added in the rest pose in world space then attached to the head bone
  if (def.cap && bones.head) {
    obj.updateMatrixWorld(true); fit.updateMatrixWorld(true); const hb = new THREE.Box3(); let pivot = null; bones.head.children.forEach((c) => { if (c.isGroup) pivot = c; }); if (pivot) hb.setFromObject(pivot);
    if (!hb.isEmpty()) {
      const c = hb.getCenter(V()), s = hb.getSize(V()); const R = s.x * 0.5; const mat = new THREE.MeshStandardMaterial({ color: '#5A4A3A', roughness: 0.9 });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.0, 24, 12, 0, PI * 2, 0, PI * 0.5), mat); cap.scale.set(1.04, 0.62, 1.08); cap.position.set(c.x, hb.max.y - R * 0.55, c.z - R * 0.02);
      const vis = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, R * 0.62, R * 0.07, 20, 1, false, -PI / 2.2, PI * 0.9), mat); vis.rotation.y = PI * 0.5 * 0; vis.scale.set(1, 1, 0.9); vis.position.set(c.x, hb.max.y - R * 0.62, c.z + R * 0.78); vis.rotation.set(0.12, 0.0, 0);
      const mm = new THREE.MeshStandardMaterial({ color: '#B9B5AE', roughness: 0.95 }); const mo = new THREE.Group(); for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(R * 0.2, 12, 8), mm); m.scale.set(1.5, 0.55, 0.7); m.position.set(c.x + sx * R * 0.2, c.y - s.y * 0.2, hb.max.z - R * 0.12); mo.add(m); }
      for (const o of [cap, vis, mo]) { o.traverse((q) => { if (q.isMesh) q.castShadow = true; }); obj.add(o); o.updateMatrixWorld(true); bones.head.attach(o); }
    }
  }
  return { def, holder, face, body, mode, fit, H: def.H };
}

async function makeCat(def, assets, cache) {
  const asset = await findAsset('Christmas Kitten', assets); if (!asset) throw new Error('no Christmas Kitten asset');
  const gltf = await (cache.kitten ||= loadGLTF(rigUrl(asset)));
  const g2 = { scene: skeletonClone(gltf.scene) }; const tint = new THREE.Color(def.tint);
  g2.scene.traverse((m) => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.color = m.material.color.clone().lerp(tint, 0.0).multiply(tint.clone().lerp(new THREE.Color('#ffffff'), 0.1)); } });
  const cat = new Kitten(g2, 0.36); const S = def.S(); S.start = def.start; S.startRy = def.ry; S.hops = []; S.rub = null; S.sleep = 1e9; S.greet = { who: 'girl', t0: -20, t1: -19, ry: 0 };
  S.moves = S.moves || []; cat.def = def; cat.S = S; return cat;
}

/** Install villagers and cats under `world`. Returns { update(t, camera), info }. */
export async function installPeople(stage, world, ctx = {}) {
  const info = { villagers: [], pets: [], errors: [] }; const cache = {}; const vs = []; const cats = [];
  let seed = 3;
  for (const def of VILLAGERS) { try { def.seed = (seed += 7); const v = await makeVillager(def, ctx.assets, cache); v.seed = def.seed; v.holder.visible = false; world.add(v.holder); vs.push(v); info.villagers.push({ id: def.id, mode: v.mode }); } catch (e) { info.errors.push(`${def.id}: ${e?.message || e}`); console.warn('Santa9Set-people villager', def.id, e); } }
  for (const def of PETS) { try { const c = await makeCat(def, ctx.assets, cache); c.holder.visible = false; c.blob.visible = false; world.add(c.holder, c.blob); cats.push(c); info.pets.push({ id: def.id }); } catch (e) { info.errors.push(`${def.id}: ${e?.message || e}`); console.warn('Santa9Set-people cat', def.id, e); } }
  // a red sled for v2 / v3 and the half-built snowman for v4 / v5
  const sledGroup = new THREE.Group(); { const B = new Batch('sled'); B.box('matte', '#B8262E', 0.5, 0.06, 0.9, 0, 0.14, 0); for (const s of [-1, 1]) { B.box('matte', '#8A5A3C', 0.04, 0.05, 1.1, s * 0.22, 0.06, 0); B.box('matte', '#B8262E', 0.04, 0.12, 0.8, s * 0.25, 0.12, 0); B.box('gold', '#E8B53A', 0.03, 0.03, 0.05, s * 0.2, 0.08, -0.56); } B.box('matte', '#6B4226', 0.02, 0.02, 0.6, 0, 0.1, -0.85); sledGroup.add(B.build()); sledGroup.visible = false; world.add(sledGroup); }
  const snowman = new THREE.Group(); { const B = new Batch('kidSnowman'); B.sph('snow', '#F4F8FF', 0.34, 0, 0.3, 0); const mid = new Batch('kidSnowmanMid'); mid.sph('snow', '#F4F8FF', 0.25, 0, 0.82, 0); const head = new Batch('kidSnowmanHead'); head.sph('snow', '#F4F8FF', 0.18, 0, 1.22, 0); head.sph('matte', '#1A1A1E', 0.022, -0.06, 1.26, 0.15, 1, 1, 1, 6); head.sph('matte', '#1A1A1E', 0.022, 0.06, 1.26, 0.15, 1, 1, 1, 6); head.add(new THREE.ConeGeometry(0.025, 0.2, 8), 'glossy', '#F08A24', 0, 1.2, 0.2, PI / 2, 0, 0);
    snowman.userData = { mid: mid.build(), head: head.build() }; snowman.add(B.build(), snowman.userData.mid, snowman.userData.head); snowman.position.set(14.4, 0, 2.9); world.add(snowman); }
  const byId = Object.fromEntries(vs.map((v) => [v.def.id, v])); const frustum = new THREE.Frustum(); const pv = new THREE.Matrix4(); const castP = () => ['girl', 'boy', 'mommy', 'santa'].map((n) => stage.actors?.[n]?.holder?.position).filter(Boolean);
  const stats = { hidden: 0, nearCast: 0, shown: 0 };

  function villagerState(v, t) {
    const d = v.def; let p;
    if (d.follow) { const lead = byId[d.follow.of]; const lp = pathAt(lead.def.route, t); const pp = pathAt(lead.def.route, t - 0.8); const hx = lp.hx || 1, hz = lp.hz; p = { x: lp.x - hx * d.follow.back, z: lp.z - hz * d.follow.back, moving: lp.moving, hx: lp.hx, hz: lp.hz }; }
    else p = pathAt(d.route, t);
    const ry = d.follow ? atan2(p.hx || 1, p.hz) : yawOf(p, d.face);
    return { p, ry };
  }
  function update(t, camera) {
    stats.hidden = stats.nearCast = stats.shown = 0; const cast = castP(); const cp = camera?.position;
    if (camera) { camera.updateMatrixWorld?.(); pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pv); }
    const gate = (x, z, y, r, gap, win) => {
      if (t < win[0] || t > win[1] || HIDE.some(([a, b]) => t >= a && t <= b)) { stats.hidden++; return false; }
      if (cast.some((q) => hypot(q.x - x, q.z - z) < gap)) { stats.nearCast++; return false; }
      if (cp && hypot(cp.x - x, cp.y - y, cp.z - z) < CLOSE) { stats.hidden++; return false; }
      if (camera && !frustum.intersectsSphere(new THREE.Sphere(V(x, y, z), r))) return false; // off screen: not drawn, not posed
      return true;
    };
    for (const v of vs) {
      const { p, ry } = villagerState(v, t); const d = v.def; const sitY = d.idle(t).pose === 'sit' ? 0.14 : 0;
      v.holder.position.set(p.x, sitY, p.z); v.holder.rotation.set(0, ry, 0); v.holder.updateMatrixWorld(true);
      const show = gate(p.x, p.z, d.H * 0.5, d.H * 0.8 + 0.3, CAST_GAP.villager, d.win); v.holder.visible = show; if (!show) continue; stats.shown++;
      const walking = p.moving && (p.speed ?? 0.4) > 0.02; const phase = walking ? ((d.follow ? byId[d.follow.of].def.route : d.route) && (t * (p.speed ?? 0.45) * 5.2)) : null;
      const idle = d.idle(t); const lk = d.look ? (() => { const dx = d.look[0] - p.x, dz = d.look[2] - p.z; let a = atan2(dx, dz) - ry; a = atan2(sin(a), cos(a)); return max(-1.2, min(1.2, a)); })() : 0;
      poseBody(v.body, { t, seed: v.seed, walk: walking && d.idle(t).pose !== 'sit' ? phase : null, amp: walking ? 1 : 0, pose: walking && idle.pose !== 'sit' && idle.pose !== 'pull' ? 'stand' : idle.pose, look: lk });
      if (walking && idle.pose === 'pull') poseBody(v.body, { t, seed: v.seed, walk: phase, amp: 1, pose: 'pull', look: lk });
      v.face?.pose(t, 0, null, null, null, t, { mood: [{ t: -1, m: d.toon === 's9_grandpa' ? 'calm' : 'happy', dur: 1e9 }] }, d.look ? V(...d.look) : null);
    }
    const sl = byId.v2; { const ok = sl && sl.holder.visible; sledGroup.visible = !!ok; if (ok) { const { p } = villagerState(sl, t); const back = 1.35; sledGroup.position.set(p.x - (p.hx || 1) * back, 0.0, p.z - p.hz * back); sledGroup.rotation.y = atan2(p.hx || 1, p.hz); } }
    snowman.userData.mid.visible = t > 93; snowman.userData.head.visible = t > 104; snowman.visible = t >= 84 && t <= 138 && !HIDE.some(([a, b]) => t >= a && t <= b) && (t < 115 || true);
    // after the kids leave (114) the snowman stays, but nobody sees it in 119-138 close-ups: hidden with them
    for (const c of cats) {
      const d = c.def; const M = c.where(c.S, t); const x = M.p[0], z = M.p[1];
      const show = gate(x, z, d.y + 0.2, 0.6, CAST_GAP.pet, d.win); c.holder.visible = c.blob.visible = show; if (!show) continue; stats.shown++;
      c.pose(c.S, t, { actors: stage.actors }); c.holder.position.y += d.y; if (d.y > 0) c.blob.visible = false;
    }
  }
  info.stats = stats; info.timeline = PEOPLE_TIMELINE;
  return { update, info, villagers: vs, cats, stats };
}
