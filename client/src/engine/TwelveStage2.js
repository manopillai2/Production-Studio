// Episode 51 VERSION 2: the stage the scene engine drives for shots with setting.twelve2 (v1 TwelveStage.js is untouched and renders v1 exactly as delivered).
// It builds [World2, Village2, Animals2, Crowd2, Cast2] from whatever of src/engine/Twelve{World2,Village2,Animals2,Crowd2,Cast2}.js exists (import.meta.glob: a module
// that is not written yet is skipped, never an error), adds the 4-light lantern pool (intensity 0 from frame 0, never recompiles) and three camera forms:
//   camera.toy = { from, look, fov, to?, look2?, fov2?, linear? }            two end poses, eased (v1)
//   camera.toy = { keys: [{ t, from, look, fov }] }                          absolute song times, linear between keys (v1)
//   camera.toy = { track: { t0, t1, from: [[x,y,z]...] | [[t,x,y,z]...], look: same | [x,y,z], fov: n | [f0,f1], step: 0.25 } }   keys every 0.25 s from a smooth path (min-jerk in time, centripetal Catmull-Rom in space)
// Light pool: shot.setting.twelve2 = { pool: [{ p:[x,y,z] | sign:n | lord:i, i: 0.6-1.0, c, dist }] | 'auto' } (up to 4; 'auto' = the 4 lit sign lanterns nearest the look point).
import * as THREE from 'three';
import { environmentWhite } from './Bells6White.js';
import { signLantern, signLit, lordLantern, lordLit, ORD } from './TwelveData2.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
export const minJerk = (u) => { const x = clamp(u); return x * x * x * (10 - 15 * x + 6 * x * x); };

// ---- the module files (in the order of the stage group and of the probe)
const FILES = import.meta.glob(['./TwelveWorld2.js', './TwelveVillage2.js', './TwelveAnimals2.js', './TwelveCrowd2.js', './TwelveCast2.js']);
export const MODULES2 = [['world', './TwelveWorld2.js'], ['village', './TwelveVillage2.js'], ['animals', './TwelveAnimals2.js'], ['crowd', './TwelveCrowd2.js'], ['cast', './TwelveCast2.js']];
/** the builder function of a module: prefers build*2, then any build* export */
export const pickBuilder = (mod) => { const names = Object.keys(mod).filter((k) => /^build[A-Z]/.test(k)); return mod[names.find((k) => k.endsWith('2')) || names[0]]; };
async function loadModules(only = null) {
  const out = [];
  for (const [name, file] of MODULES2) {
    if (only && !only.includes(name)) continue; const loader = FILES[file]; if (!loader) { out.push({ name, missing: true }); continue; }
    try { const mod = await loader(); const build = pickBuilder(mod); if (!build) { out.push({ name, missing: true, why: 'no build* export' }); continue; } out.push({ name, build }); } catch (e) { console.warn('[TwelveStage2] module', name, 'failed to load:', e.message); out.push({ name, missing: true, why: e.message }); }
  }
  return out;
}

// ---- smooth camera paths
function catmull(P, u) { // centripetal Catmull-Rom through P (array of THREE.Vector3), u in 0..1 over the whole chain by index
  const n = P.length; if (n === 1) return P[0].clone(); const f = clamp(u) * (n - 1); const i = Math.min(n - 2, Math.floor(f)); const k = f - i;
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
  const t0 = 0, t1 = t0 + Math.pow(p0.distanceTo(p1) || 1e-3, 0.5), t2 = t1 + Math.pow(p1.distanceTo(p2) || 1e-3, 0.5), t3 = t2 + Math.pow(p2.distanceTo(p3) || 1e-3, 0.5);
  const t = lerp(t1, t2, k); const A = (a, b, ta, tb) => a.clone().multiplyScalar((tb - t) / (tb - ta)).add(b.clone().multiplyScalar((t - ta) / (tb - ta)));
  const A1 = A(p0, p1, t0, t1), A2 = A(p1, p2, t1, t2), A3 = A(p2, p3, t2, t3); const B1 = A(A1, A2, t0, t2), B2 = A(A2, A3, t1, t3); return A(B1, B2, t1, t2);
}
/** { t0, t1, from, look, fov, step } -> [{ t, from, look, fov }] every `step` seconds. A control list of [t,x,y,z] rows follows its own times (min-jerk between rows); a list of [x,y,z] rows is spread over [t0,t1] by min-jerk. */
export function makeTrackKeys(tr) {
  const step = tr.step || 0.25; const { t0, t1 } = tr; const timed = (L) => Array.isArray(L) && Array.isArray(L[0]) && L[0].length === 4;
  const pathAt = (L, t) => {
    if (!Array.isArray(L[0])) return V(...L);
    if (timed(L)) { let i = 0; while (i < L.length - 2 && L[i + 1][0] <= t) i++; const a = L[i], b = L[i + 1]; const k = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0; return catmull(L.map((r) => V(r[1], r[2], r[3])), (i + k) / (L.length - 1)); } // rows with their own times: the path passes each row at its time
    return catmull(L.map((r) => V(...r)), minJerk((t - t0) / (t1 - t0)));
  };
  const keys = []; const n = Math.max(1, Math.round((t1 - t0) / step));
  for (let i = 0; i <= n; i++) {
    const t = Math.min(t1, t0 + i * step); const u = minJerk((t - t0) / (t1 - t0)); const f = pathAt(tr.from, t); const l = pathAt(tr.look, t);
    const fov = Array.isArray(tr.fov) ? lerp(tr.fov[0], tr.fov[1], u) : tr.fov || 36;
    keys.push({ t: Math.round(t * 1000) / 1000, from: [f.x, f.y, f.z], look: [l.x, l.y, l.z], fov });
  }
  return keys;
}

// ---- the stage
export class TwelveStage2 {
  /** only: optional list of module names (harness) */
  static async create(opts = {}) {
    const s = new TwelveStage2(); s.group = new THREE.Group(); s.mods = []; s.names = []; s.missing = [];
    const loaded = await loadModules(opts.only);
    for (const m of loaded) { if (m.missing) { s.missing.push(m.name); continue; } const built = m.build({}); s.group.add(built.group); built.name = m.name; s.mods.push(built); s.names.push(m.name); }
    if (s.missing.length) console.warn('[TwelveStage2] modules not built yet:', s.missing.join(', '));
    s.world = s.mods.find((m) => m.name === 'world') || null;
    // the lantern pool: 4 white point lights at intensity 0 from frame 0 (no shader recompiles), placed and driven per shot
    s.pool = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#FFF1DE', 0, 4, 2); l.castShadow = false; s.group.add(l); return l; });
    s._trackCache = new WeakMap(); s._look = V(); s._shot = null; s._t = 0;
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  _toy(shot) {
    const c = shot.camera?.toy || {};
    if (c.track) { let k = this._trackCache.get(c); if (!k) { k = makeTrackKeys(c.track); this._trackCache.set(c, k); } return { ...c, keys: k }; }
    return c;
  }
  camera(cam, shot, u, D) {
    const c = this._toy(shot); const t = (shot.start_override || 0) + u; this._shot = shot; this._t = t;
    let from; let look; let fov;
    if (c.keys?.length) {
      const K = c.keys; let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++;
      const a = K[i]; const b = K[Math.min(i + 1, K.length - 1)]; const k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t)) : 0;
      from = V(...a.from).lerp(V(...b.from), k); look = V(...a.look).lerp(V(...b.look), k); fov = lerp(a.fov || 36, b.fov || a.fov || 36, k);
    } else {
      const x = clamp(u / D); const k = c.linear ? x : smooth(x) * 0.7 + x * 0.3;
      from = V(...c.from).lerp(V(...(c.to || c.from)), k); look = V(...c.look).lerp(V(...(c.look2 || c.look)), k); fov = lerp(c.fov || 36, c.fov2 || c.fov || 36, k);
    }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = fov; cam.near = 0.06; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    this._look.copy(look); this._cam = cam;
    return { look, d: from.distanceTo(look) };
  }

  /** place and drive the 4 pool lights for this shot at song time t */
  _lights(t) {
    const cfg = this._shot?.setting?.twelve2?.pool; const L = this.pool;
    if (!cfg) { for (const l of L) l.intensity = 0; return; }
    let list = [];
    if (cfg === 'auto') { // the lit sign lanterns nearest the look point, 0.6-1.0 by closeness
      const look = this._look; const all = []; for (let n = 1; n <= 12; n++) { if (t < ORD[n - 1] - 0.05) continue; const p = signLantern(n); all.push({ p, lit: signLit(n, t), d: V(...p).distanceTo(look) }); }
      all.sort((a, b) => a.d - b.d); list = all.slice(0, 4).map((e) => ({ p: e.p, i: 0.6 + 0.4 * clamp(1 - e.d / 8), lit: e.lit }));
    } else {
      list = cfg.slice(0, 4).map((e) => { let p = e.p; let lit = 1; if (e.sign) { p = signLantern(e.sign); lit = signLit(e.sign, t); } else if (e.lord !== undefined) { p = lordLantern(e.lord); lit = lordLit(e.lord, t); } return { ...e, p, lit }; });
    }
    for (let k = 0; k < L.length; k++) {
      const e = list[k]; const l = L[k]; if (!e) { l.intensity = 0; continue; }
      l.position.set(...e.p); if (e.c) l.color.set(e.c); else l.color.set('#FFF1DE'); l.distance = e.dist || 4; l.decay = 2; l.intensity = (e.i ?? 0.8) * (e.lit ?? 1);
      // none within 1 m of the camera (a face is in front of it): fade out instead of lighting a nose
      const dc = this._cam ? this._cam.position.distanceTo(l.position) : 9; if (dc < 1.0) l.intensity *= smooth(dc / 1.0);
    }
  }
  pose(t, camera) { this._lights(t); for (const m of this.mods) m.update(t, camera); }

  /** every module's probe at song time t (gates) */
  probe(t) { return Object.fromEntries(this.mods.filter((m) => m.probe).map((m) => [m.name, m.probe(t)])); }
}
