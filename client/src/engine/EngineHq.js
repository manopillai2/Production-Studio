// High-quality render tier (opt-in: episode look.hq). Written for the GPU server (RTX 5060 Ti, 16 GB); episodes without
// look.hq render exactly as before. Mixed into SceneEngine.prototype (see SceneEngine.js).
//   look.hq = true | { ss: 2, samples: 8, shadow: 4096, ao: 0.55, aoR: 0.35, env: true, envSize: 256, aniso: 16 }
//   per shot: lighting.hq = { ao, aoR, env, envAt: [x,y,z] (probe position, shot coordinates), envRate: 2 (refreshes per second of song time),
//                              shaft: { pos: [x,y,z], k: 0.5, color: '#ffd9a0' } }
//   per shot, any episode: lighting.keys = [{ t, cine?, grade?, hq? }, ...]  keyed light over the shot's own time (smootherstep between keys;
//     t in seconds from the shot start). When present it replaces lighting.cine / grade / hq for that shot; shots without it are unchanged.
// All of it is a pure function of the shot time, so preview and export agree.
import * as THREE from 'three';

export const HQ_DEFAULT = { ss: 2, samples: 8, shadow: 4096, ao: 0.55, aoR: 0.35, env: true, envSize: 256, aniso: 16, maxPx: 16e6 };
const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
/** Blend two light descriptions: numbers and arrays mix, colour strings mix in sRGB, anything else switches at the half way point. */
function mixLight(a, b, w) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * w;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => mixLight(x, b[i], w));
  if (typeof a === 'string' && typeof b === 'string' && /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b)) return '#' + new THREE.Color(a).lerp(new THREE.Color(b), w).getHexString();
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mixLight(a[k], b[k], w) : (k in a ? a[k] : b[k]); return o; }
  return w < 0.5 ? a : b;
}

export const hqMethods = {
  /** Read look.hq, resize the render targets (supersampling, MSAA) and the sun's shadow map. */
  _applyHq() {
    const h = this.look?.hq;
    this.hq = h ? { ...HQ_DEFAULT, ...(h === true ? {} : h) } : null;
    // supersampling is limited by a pixel budget (maxPx internal pixels): 2x at preview and 1080p sizes, less at 4K, where 7680x4320 with 8x MSAA
    // and half-float colour did not fit and came out black
    const pr = this.renderer.getPixelRatio(); const base = Math.max(1, (this.w || 1280) * (this.h || 720) * pr * pr);
    const ss = this.hq ? Math.max(1, Math.min(this.hq.ss, Math.sqrt((this.hq.maxPx || 16e6) / base))) : 1;
    const ms = this.hq ? Math.min(this.hq.samples, this.renderer.capabilities.maxSamples || 4) : 4;
    if (ss !== (this.ss || 1) || ms !== (this.hqSamples || 4)) { this.ss = ss; this.hqSamples = ms; this.setSize(this.w, this.h); }
    const sm = this.hq ? this.hq.shadow : 2048;
    if (this.sun.shadow.mapSize.x !== sm) { this.sun.shadow.mapSize.set(sm, sm); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    if (this.hq) this.sun.shadow.radius = 4;
  },
  /** The shot's light at its time: lighting.keys blended around this._u, else the static lighting object. */
  _lt(g) {
    const L = g.shot.lighting; const keys = L?.keys;
    if (!keys?.length) return L;
    const u = this._u ?? 0; let i = keys.findIndex((k) => k.t > u);
    if (i < 0) return { ...L, ...keys[keys.length - 1] };
    if (i === 0) return { ...L, ...keys[0] };
    const A = keys[i - 1]; const B = keys[i]; const w = smooth((u - A.t) / Math.max(1e-4, B.t - A.t));
    const o = { ...L };
    for (const f of ['cine', 'grade', 'hq']) if (A[f] || B[f]) o[f] = mixLight(A[f] || B[f], B[f] || A[f], w);
    return o;
  },
  /** Once per shot: sharper textures at grazing angles. */
  _hqShot(g) {
    if (g.hqDone) return; g.hqDone = true;
    const A = Math.min(this.hq.aniso || 16, this.renderer.capabilities.getMaxAnisotropy());
    g.group.traverse((m) => {
      for (const mat of [].concat(m.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'metalnessMap', 'aoMap']) if (mat?.[k]) mat[k].anisotropy = A;
    });
  },
  /** The reflection map this shot has without the live probe (its own set map, else the sky/ground map). */
  _baseEnv(g) { return g.glow?.envMap || (g.land ? this._envFor(g.land, g.preset) : null); },
  /** Env off for this shot: never keep the previous shot's live probe (it may also have been disposed). */
  _restoreEnv(g) { if (this._liveTex && this.scene.environment === this._liveTex) this.scene.environment = this._baseEnv(g); },
  /** The room as the shiny things see it: a small cube picture of the lit set, refreshed envRate times per second of song time
   *  (default 2; raise it for light ramps) from lighting.hq.envAt (default: the look point, 0.9 m up at least). */
  _liveEnv(g, t, hq) {
    const rate = Math.max(1, Math.min(30, hq.envRate || 2));
    const key = this.groups.indexOf(g) + '|' + Math.floor(t * rate);
    if (this._liveKey === key && this._liveTex) { this.scene.environment = this._liveTex; return; }
    this._cube ||= new THREE.WebGLCubeRenderTarget(hq.envSize || 256, { type: THREE.HalfFloatType });
    this._cubeCam ||= new THREE.CubeCamera(0.1, 200, this._cube);
    if (hq.envAt) this._cubeCam.position.set(...hq.envAt).applyMatrix4(g.group.matrixWorld);
    else { const at = this._lookAt || new THREE.Vector3(); this._cubeCam.position.set(at.x, Math.max(0.9, at.y), at.z); }
    const keep = this.scene.environment; this.scene.environment = null;
    const r = this.renderer; const rt = r.getRenderTarget();
    this._cubeCam.update(r, this.scene); r.setRenderTarget(rt);
    this.scene.environment = keep;
    const old = this._liveTex;
    this._liveTex = this.pmrem.fromCubemap(this._cube.texture).texture; this._liveKey = key; this.scene.environment = this._liveTex;
    old?.dispose?.();
  },
  /** Focus band of a glow shot (these shots have no actors[]): from the nearest to the farthest head or hip of the glow cast. */
  _glowBand(g, fd, fn, ff) {
    const cam = this.camera.position; const p = new THREE.Vector3(); let lo = Infinity; let hi = 0;
    for (const a of Object.values(g.glow.actors || {})) {
      if (!a?.holder?.visible) continue;
      for (const pt of [a.headPoint?.(), a.holder.getWorldPosition(p.clone()).add(new THREE.Vector3(0, (a.H || 1) * 0.5, 0))]) { if (!pt) continue; const d = cam.distanceTo(pt); if (d > fd * 2.5) continue; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    }
    return hi > 0 ? { fn: Math.max(0.05, lo - 0.3), ff: hi + 0.3 } : { fn, ff };
  },
  /** The grade of this shot plus the tier's output factors (supersampling; light shafts from lighting.hq.shaft). */
  _gradeFor(grade, hq, g) {
    if (!hq) return grade;
    const pr = this.renderer.getPixelRatio();
    const o = { ...(grade || {}), ss: this.ss || 1, outW: this.w * pr, outH: this.h * pr };
    const sh = hq.shaft;
    if (sh?.pos) {
      const v = new THREE.Vector3(...sh.pos).applyMatrix4(g.group.matrixWorld).project(this.camera);
      if (v.z < 1) { o.shaftUv = [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5]; o.shaft = sh.k ?? 0.5; if (sh.color) o.shaftColor = sh.color; }
    }
    return o;
  },
};
