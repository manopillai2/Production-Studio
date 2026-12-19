// Episode 64 "Twinkle Twinkle: Goodnight, Meadow": the little lights of PLAN.md sections 5-8 and PLAN-C sections 3-4 (light steps 0-24, instanced particles). Opt-in (setting.twinkle64).
// Fireflies FF (40, pale yellow-green, <= 0.15 m/s, 0.3 in the breeze) with the firefly star FS (14 motes, 132.7-138.24) and the five that follow Teo home to the posts (150.6-161, fade 244-247);
// little confetti lights (80 more, mint / rose / lemon / aqua, total <= 120 live); the three count lights F1-F3 (rose, lemon, aqua at 141.85 / 143.50 / 143.70); dream motes (<= 60, 162-198, off the face band);
// star sparkles (<= 18 at 15.62, 12-16 circling 21.16-23.3); wishes (<= 40, 208.8-214, from the garden north to the star, never near a face); dandelion seeds (60-80, from 207.0, >= 0.3 m from every eye);
// the glass lantern LN (cream, electric, Granny turns it to 15 % at 243.5-247); the closing-flower glow; the moonbeam shaft. Every light is emissive/additive only (no coloured light on skin, SCENE-02);
// the lantern is the only real point light (<= 4 non-shadow point lights, PLAN-C 4c). Everything that changes is a pure function of song time (update(t)). Metres, y up, +x east, +z south.
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, group, vmesh, vbx, vrod, mesh, glowSprite, VCM } from './Twinkle64Tex.js';
import { STAR, MOON, CUES, starK, skyDir } from './Twinkle64Sky.js';

const { PI, sin, cos, sqrt, min, max, hypot, floor } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));

// ------------------------------------------------------------------ the numbers (functions of song time; PLAN-C 3 "light steps", for the direction file and the stage)
/** everything else dims 15 % from 138.24 (step 12) until the count lights are all on at 144.42 (step 14) */
export const dimK = (t) => 1 - 0.15 * up(t, CUES.dim, 0.5) * (1 - up(t, CUES.countAll, 0.6));
/** little lights live (fireflies + confetti) must never exceed 120 */
export const MAX_LIVE = 120;
/** the nightlight (lantern) strength: faint .25, on at 75.52 to .40 (step 7), dimmed with the hollow at 138.24, Granny turns it to 15 % at 243.5-247 (it stays on) */
export const lanternK = (t) => (0.25 + 0.15 * up(t, CUES.nightlight, 1.2)) * (1 - 0.85 * up(t, CUES.lanternDim[0], CUES.lanternDim[1] - CUES.lanternDim[0])) * (0.92 + 0.08 * dimK(t));
/** the three count lights (step 13): rose 141.85 (0.35 s ramp), lemon 143.50 (0.35 s), aqua 143.70 (0.5 s ramp, peaks ~0.3 s after lemon); settle glow from 139.8, rise 146.7-149, out by 152 */
export const COUNT = [{ t: CUES.count[0], ramp: 0.35, colour: '#FFC9DA', pos: [1.85, 0.55, -1.45] }, { t: CUES.count[1], ramp: 0.35, colour: '#FFF1B0', pos: [2.15, 0.60, -1.40] }, { t: CUES.count[2], ramp: 0.5, colour: '#C9F4FF', pos: [2.45, 0.55, -1.45] }];
export const countK = (i, t) => { const c = COUNT[i]; const set = 0.1 * up(t, 139.8, 0.8); return (set + (1 - set) * up(t, c.t, c.ramp)) * (1 - up(t, 150.0, 2.0)); };
/** which layers exist and how strong they are (named, for the direction file; steps 0-24) */
export function lit(layer, t) {
  switch (layer) {
    case 'star': return starK(t);
    case 'starBlaze': return up(t, CUES.starBlaze, 0.8) * (1 - up(t, CUES.starBlaze + 3, 3));
    case 'angels': return bump(t, CUES.angels[0], CUES.angels[1], 0.3);
    case 'goldTrail': return 0.35 * up(t, CUES.goldSweep[0], 1.0) * (1 - 0.3 * up(t, 30, 3));
    case 'nightlight': case 'lantern': return lanternK(t);
    case 'flowerGlow': return bump(t, 89.0, 91.6, 0.5);
    case 'littleLights': return up(t, 113, 0.8) * (1 - up(t, 241, 4)) * dimK(t);
    case 'popLights': return bump(t, CUES.pops[0], CUES.pops[1], 0.35);
    case 'count1': return countK(0, t); case 'count2': return countK(1, t); case 'count3': return countK(2, t);
    case 'settle': return 1 - 0.5 * up(t, CUES.settle[0], CUES.settle[1] - CUES.settle[0]) * (1 - up(t, CUES.bloomCut1[1], 1.0));
    case 'moonbeam': return 0.30 * bump(t, CUES.moonbeam[0], CUES.moonbeam[1], 0.6);
    case 'wishes': return bump(t, CUES.wishes[0], 214, 0.4);
    case 'seeds': return bump(t, CUES.seeds, 236, 0.5);
    case 'starFill': return 0.35 * up(t, CUES.starFill[0], 1.0) * (1 - up(t, CUES.outro, 4.0));
    case 'dreamMotes': return bump(t, 162.4, 198.0, 1.6);
    default: return 0;
  }
}
/** shaft table for `lighting` in the direction file (PLAN-C 4: one per shot, source in front of the lens, none in V3, colour #F6F8FF) */
export const SHAFTS = [
  { id: 'star1', from: 15.62, to: 23.28, k: 0.25, source: 'star', colour: '#F6F8FF' }, { id: 'moon', from: 67.30, to: 69.58, k: 0.30, source: 'moon', colour: '#F6F8FF' },
  { id: 'moonbeam', from: 187.82, to: 191.96, k: 0.30, source: 'moon', colour: '#F6F8FF' }, { id: 'star2', from: 201.18, to: 206.32, k: 0.35, source: 'star', colour: '#F6F8FF' }, { id: 'starOutro', from: 243.5, to: 251.76, k: 0.20, source: 'star', colour: '#F6F8FF' },
];

// ------------------------------------------------------------------ helpers
function points(G, n, size, name, { map = null, additive = true } = {}) {
  const pos = new Float32Array(n * 3), cc = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: map || TEX.glowTex(), size, vertexColors: true, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false, sizeAttenuation: true, fog: false }));
  pts.frustumCulled = false; pts.visible = false; pts.name = name; G.add(pts); return { pts, geo, pos, cc, n };
}
const flush = (P, any) => { P.pts.visible = any; if (any) { P.geo.attributes.position.needsUpdate = true; P.geo.attributes.color.needsUpdate = true; } };
const set3 = (a, i, x, y, z) => { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; };
const setC = (a, i, c, k) => { a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; };
/** piecewise-linear route through [t, x, z] waypoints */
function route(W, t) { if (t <= W[0][0]) return [W[0][1], W[0][2]]; for (let i = 1; i < W.length; i++) if (t <= W[i][0]) { const u = (t - W[i - 1][0]) / (W[i][0] - W[i - 1][0]); return [lerp(W[i - 1][1], W[i][1], u), lerp(W[i - 1][2], W[i][2], u)]; } const L = W[W.length - 1]; return [L[1], L[2]]; }

/** keep-out discs (x, z, r) where little lights stay above head height: the nest, the bunny bed, the star gate, both crouch marks and the hollow's south edge */
const KEEP = [[0, 0, 1.6], [0.10, -3.55, 1.0], [-1.85, -3.70, 0.9], [0.42, -3.88, 0.9], [2.10, -2.40, 0.9], [2.30, -1.95, 0.9]];
const faceSafe = (x, y, z) => { let o = y; for (const [kx, kz, r] of KEEP) { const d = hypot(x - kx, z - kz); if (d < r && y < 1.55) o = max(o, y + (1.55 - y) * (1 - d / r)); } return o; }; // continuous: lifts a light over the heads inside a keep-out disc

export function buildLights(G, ctx) {
  const { ground } = ctx; const GLOW = TEX.glowTex(); const R = rnd(6464); const out = { G };

  // ---------------------------------------------------------------- fireflies FF: 40 over Firefly Hollow, drift <= 0.15 m/s, the firefly star, the five that follow him home, the five that stay on the posts
  const NF = 40; const FF = [];
  for (let i = 0; i < NF; i++) { const A = [0.22 + R() * 0.25, 0.2 + R() * 0.2, 0.12 + R() * 0.18]; const sp = [0.05 + R() * 0.02, 0.05 + R() * 0.02, 0.035 + R() * 0.012]; // speed caps A*w, root-sum-square <= 0.12 m/s
    let on; if (i === 0) on = 115.4; else if (i === 1) on = 116.7; else if (i < 4) on = 118.0; else if (i < 8) on = 119.3; else if (i < 20) on = 119.3 + (i - 7) / 12 * (120.96 - 119.3); else if (i < 28) on = CUES.pops[0] + (i - 20) * 0.737; else on = 144.42 + (i - 28) * 0.18;
    FF.push({ A, w: [sp[0] / A[0], sp[1] / A[1], sp[2] / A[2]], ph: [R() * 6.28, R() * 6.28, R() * 6.28], x: 2.95 + (R() - 0.5) * 1.5, z: -3.3 + (R() - 0.5) * 1.1, y: 0.45 + A[2] + R() * 0.9, tw: 0.5 + R() * 1.2, tp: R() * 6.28, on, followers: i >= 30 && i < 35 }); }
  const drift = (f, t) => [f.x + f.A[0] * sin(f.w[0] * t + f.ph[0]), f.y + f.A[2] * sin(f.w[2] * t + f.ph[2]), f.z + f.A[1] * sin(f.w[1] * t + f.ph[1])];
  // FS: the five-point firefly star, centre (2.95, 1.25, -3.40), r 0.5, vertical plane facing south: 14 motes spaced along the outline
  const FS = { c: [2.95, 1.25, -3.40], r: 0.5 }; const starPts = []; { const poly = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5; const rr = k % 2 ? FS.r * 0.4 : FS.r; poly.push([FS.c[0] + cos(a) * rr, FS.c[1] + sin(a) * rr]); } poly.push(poly[0]);
    const per = []; let tot = 0; for (let k = 0; k < 10; k++) { const l = hypot(poly[k + 1][0] - poly[k][0], poly[k + 1][1] - poly[k][1]); per.push(l); tot += l; }
    for (let m = 0; m < 14; m++) { let s = m / 14 * tot, k = 0; while (s > per[k]) { s -= per[k]; k++; } const u = s / per[k]; starPts.push([lerp(poly[k][0], poly[k + 1][0], u), lerp(poly[k][1], poly[k + 1][1], u), FS.c[2]]); } }
  for (let i = 0; i < 14; i++) { FF[i].x = starPts[i][0] + (R() - 0.5) * 0.4; FF[i].y = max(0.55, starPts[i][1] + (R() - 0.5) * 0.3); FF[i].z = starPts[i][2] + (R() - 0.5) * 0.4; } // the 14 star motes live round their place in the star, so they gather and let go at <= 0.3 m/s
  const FSK = (t) => up(t, CUES.fireflyStar[0], 3.0) * (1 - up(t, CUES.fireflyStar[1], 3.0)); // gathers 132.7 -> 135.7, holds, lets go 138.24 -> 141.2
  // the five followers: they leave the hollow with Teo (150.6-159), then hang at the lamp posts (160-244)
  const WAY = [[150.6, 2.10, -2.40], [154.3, 1.05, -0.50], [157.5, 0.35, -0.18], [159.0, -0.45, -0.28]]; const POSTS = [[-1.55, 1.46, -0.95], [-1.55, 1.52, -0.95], [-1.55, 1.40, -0.95], [1.05, 1.46, 0.75], [1.05, 1.52, 0.75]];
  const ffP = points(G, NF, 0.15, 'twinkle64_fireflies'); const mintY = col('#EEFFC8'); const tmp = V();
  // dandelion seeds (below) share the face list
  const faces = [V(-0.45, 0.62, -0.22), V(-1.14, 1.28, -0.15), V(-0.10, 0.17, -0.12)]; // Teo, Granny, the bunny (the stage may replace these with live head positions)
  out.faces = faces;
  const fireflyPos = (i, t) => { const f = FF[i]; let [x, y, z] = drift(f, t);
    if (i < 14) { const k = FSK(t); const s = starPts[i]; x = lerp(x, s[0] + 0.012 * sin(t * 2 + i), k); y = lerp(y, s[1], k); z = lerp(z, s[2], k); }
    if (f.followers) { const j = i - 30; const k = up(t, 146.0 + j * 0.3, 4.6); const [wx, wz] = route(WAY, t - 0.9 - j * 0.35); const side = (j % 2 ? 1 : -1) * (0.45 + 0.1 * j); const fx = wx + side * 0.7, fz = wz + 0.5 + 0.1 * j, fy = 1.45 + 0.07 * j + 0.05 * sin(t * 1.3 + j);
      const post = POSTS[j]; const h = up(t, 157.5 + j * 0.4, 7.0); const px = post[0] + 0.1 * cos(t * 0.6 + j), py = post[1] + 0.04 * sin(t * 1.1 + j), pz = post[2] + 0.1 * sin(t * 0.6 + j);
      x = lerp(lerp(x, fx, k), px, h); y = lerp(lerp(y, fy, k), py, h); z = lerp(lerp(z, fz, k), pz, h); }
    return [x, y, z]; };
  const fireflyK = (i, t) => { const f = FF[i]; let k = up(t, f.on, 0.35) * (0.55 + 0.45 * sin(t * f.tw + f.tp)) * dimK(t);
    if (f.followers) k *= 1 - up(t, 244, 3); else k *= 1 - up(t, 156 + (i % 10) * 0.4, 1.5); // the others go out as the pearl dream begins (settle 50 %, gone by the bloom-cut)
    k *= lerp(1, 0.55, up(t, CUES.settle[0], 8) * (1 - up(t, 160.9, 1.0))); return k; };
  out.fireflies = { update: (t) => { let any = false; for (let i = 0; i < NF; i++) { const p = fireflyPos(i, t); set3(ffP.pos, i, p[0], p[1], p[2]); const k = fireflyK(i, t); setC(ffP.cc, i, mintY, k); if (k > 0.001) any = true; } flush(ffP, any); }, count: NF, pos: fireflyPos, key: fireflyK, firefly: FF, FS, starPts, followers: [30, 31, 32, 33, 34] };

  // ---------------------------------------------------------------- little confetti lights: 80 more (mint / rose / lemon / aqua), 113 and 118-251, <= 0.25 m/s, >= 0.5 m from heads, >= 1.5 m from the lens (never nearer than the south edge z 3)
  const NL = MAX_LIVE - NF; const LL = []; const cols4 = ['#CFF3E6', '#FFD3E0', '#FFF1B0', '#C9F4FF'].map(col);
  for (let i = 0; i < NL; i++) { const A = [0.3 + R() * 0.5, 0.3 + R() * 0.5, 0.15 + R() * 0.3]; const sp = [0.07 + R() * 0.05, 0.07 + R() * 0.05, 0.05 + R() * 0.03]; // A*w <= 0.12 each axis
    LL.push({ A, w: [sp[0] / A[0], sp[1] / A[1], sp[2] / A[2]], ph: [R() * 6.28, R() * 6.28, R() * 6.28], x: -4.8 + R() * 9.6, z: -5.6 + R() * 8.4, y: 0.5 + R() * 1.9, tw: 0.4 + R() * 1.1, tp: R() * 6.28, on: i === 0 ? 113.0 : 118.02 + (i / NL) * 30, c: cols4[i % 4] }); }
  const llP = points(G, NL, 0.11, 'twinkle64_littleLights'); const llPos = (i, t) => { const f = LL[i]; const x = f.x + f.A[0] * sin(f.w[0] * t + f.ph[0]), z = f.z + f.A[1] * sin(f.w[1] * t + f.ph[1]); let y = f.y + f.A[2] * sin(f.w[2] * t + f.ph[2]); y = faceSafe(x, y, z); return [x, y, z]; };
  const llK = (i, t) => { const f = LL[i]; return up(t, f.on, 0.5) * (0.5 + 0.5 * sin(t * f.tw + f.tp)) * (1 - up(t, 241 + (i % 8) * 0.5, 1.5)) * dimK(t) * lerp(1, 0.6, up(t, CUES.settle[0], 8)) * 0.8; };
  out.littleLights = { update: (t) => { let any = false; for (let i = 0; i < NL; i++) { const p = llPos(i, t); set3(llP.pos, i, p[0], p[1], p[2]); const k = llK(i, t); setC(llP.cc, i, LL[i].c, k); if (k > 0.001) any = true; } flush(llP, any); }, count: NL, pos: llPos, key: llK };

  // ---------------------------------------------------------------- count lights F1-F3: a small emissive bead + glow sprite each (no point light: nothing coloured on skin)
  const cl = COUNT.map((c, i) => { const g = group(G, c.pos[0], c.pos[1], c.pos[2]); g.name = `twinkle64_count${i + 1}`; const bead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: c.colour, toneMapped: false })); bead.castShadow = false; g.add(bead);
    const gl = glowSprite(g, 0, 0, 0, 0.5, c.colour, 0, GLOW); return { g, bead, gl, c }; });
  out.countLights = { update: (t) => { cl.forEach((o, i) => { const k = countK(i, t); const rise = 0.8 * up(t, 146.7, 2.5); o.g.position.set(o.c.pos[0], o.c.pos[1] + rise + 0.012 * sin(t * 1.4 + i * 2), o.c.pos[2]); o.g.visible = k > 0.003; o.bead.material.color.set(o.c.colour).multiplyScalar(0.25 + 0.75 * k); o.gl.material.opacity = 0.75 * k; o.gl.scale.setScalar(0.18 + 0.4 * k); }); }, lights: cl, COUNT };

  // ---------------------------------------------------------------- star sparkles (<= 18 burst at 15.62; 14 circling the star 21.16-23.3) and the star's own twinkle bursts at 205.3 / 250.0
  const NSP = 18 + 14 + 10; const spP = points(G, NSP, 2.0, 'twinkle64_starSparkles'); const sdir = STAR.clone().normalize(); const e1 = V(0, 1, 0).cross(sdir).normalize(), e2 = sdir.clone().cross(e1).normalize();
  const burst = Array.from({ length: 18 }, () => ({ a: R() * PI * 2, sp: 0.6 + R() * 0.8, ph: R() * 6 }));
  out.sparkles = { update: (t) => { spP.cc.fill(0); let any = false; const warm = col('#FFF6D8');
    const bt = t - CUES.starBlaze; if (bt > 0 && bt < 1.8) { any = true; const f = sin(PI * clamp(bt / 1.8)) ** 0.7; burst.forEach((b, i) => { const r = 6.5 * (1 - Math.exp(-bt * 2.0)) * b.sp + 1.2; const p = STAR.clone().addScaledVector(e1, cos(b.a) * r).addScaledVector(e2, sin(b.a) * r); set3(spP.pos, i, p.x, p.y, p.z); setC(spP.cc, i, warm, f * (0.6 + 0.4 * sin(t * 9 + i)) * 0.7); }); }
    const ck = bump(t, CUES.angels[0], CUES.angels[1], 0.35); if (ck > 0.001) { any = true; for (let i = 0; i < 14; i++) { const a = (t - CUES.angels[0]) * 1.3 + i / 14 * PI * 2; const r = 4.2 + 0.5 * sin(i * 2 + t); const p = STAR.clone().addScaledVector(e1, cos(a) * r).addScaledVector(e2, sin(a) * r * 0.8); set3(spP.pos, 18 + i, p.x, p.y, p.z); setC(spP.cc, 18 + i, warm, ck * (0.55 + 0.45 * sin(t * 6 + i)) * 0.6); } }
    for (const [k, t0] of [[0, CUES.starAnswer], [1, CUES.starTwinkleEnd]]) { const u = t - t0; if (u > 0 && u < 1.6) { any = true; const f = sin(PI * clamp(u / 1.6)); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, r = 2.0 + 3.0 * (1 - Math.exp(-u * 2.2)); const p = STAR.clone().addScaledVector(e1, cos(a) * r).addScaledVector(e2, sin(a) * r); set3(spP.pos, 32 + k * 5 + i, p.x, p.y, p.z); setC(spP.cc, 32 + k * 5 + i, warm, f * 0.6); } } }
    flush(spP, any); }, count: NSP };

  // ---------------------------------------------------------------- dream motes (<= 60, 162.4-198): lavender / mint / powder, slow rise, outside the face band (radius >= 1.9 m of the nest or above 1.7 m)
  const ND = 60; const dm = []; const dcol = ['#C9C2F0', '#CFF3E6', '#BFD8F6'].map(col);
  for (let i = 0; i < ND; i++) { const a = R() * PI * 2; const inner = R() < 0.35; const rr = inner ? 0.4 + R() * 1.4 : 1.9 + R() * 3.4; dm.push({ x: cos(a) * rr, z: sin(a) * rr - 0.5, y0: inner ? 1.75 + R() * 0.7 : 0.35 + R() * 2.2, ph: R() * 20, sp: 0.02 + R() * 0.03, c: dcol[i % 3], inner }); }
  const dmP = points(G, ND, 0.12, 'twinkle64_dreamMotes');
  out.dreamMotes = { update: (t) => { const k0 = bump(t, 162.4, 198.0, 1.6); const any = k0 > 0.001; if (any) for (let i = 0; i < ND; i++) { const m = dm[i]; const rise = ((t - 162.4) * m.sp + m.ph) % 1.4; const y = m.inner ? m.y0 + 0.2 * sin(t * 0.3 + m.ph) : m.y0 + rise * 0.8 - 0.3; set3(dmP.pos, i, m.x + 0.12 * sin(t * 0.35 + m.ph), y, m.z + 0.12 * cos(t * 0.31 + m.ph)); setC(dmP.cc, i, m.c, k0 * (0.4 + 0.4 * sin(t * 0.9 + m.ph))); } flush(dmP, any); }, count: ND };

  // ---------------------------------------------------------------- dandelion seeds (80, from 207.0) and the wishes (40, 208.8-214)
  const NSD = 80; let seedOrigin = (t) => V(-0.55, 0.62, 0.04); out.setSeedOrigin = (fn) => { seedOrigin = fn; }; // the stage may give the live head of the clock (a pure function of song time)
  const sd = Array.from({ length: NSD }, (_, i) => { const near = i < 6; return { t0: CUES.seeds + (i < 6 ? 2.6 + i * 0.22 : i < 20 ? 2.0 + (i - 6) * 0.1 : (i / NSD) * 4.8), lat: (R() - 0.5) * 0.14, lz: -0.2 - R() * 0.12, vy: 0.02 + R() * 0.05, ph: R() * 20, near, life: 22 + R() * 6, east: near ? (i % 2 ? 1 : -1) : 0 }; });
  const sdP = points(G, NSD, 0.07, 'twinkle64_seeds', { additive: false }); const seedCol = col('#FFFFFF'); const seedSafe = V();
  const seedPos = (i, t, o = V()) => { const s = sd[i]; const tau = t - s.t0; const O = seedOrigin(s.t0); const wind = 0.5 * smooth(tau / 3) ; // gust lifts the seeds, then a steady breeze north
    const drift = tau * (0.26 + 0.1 * wind); o.set(O.x + s.lat * tau * 0.5 + 0.12 * sin(tau * 0.5 + s.ph) + (s.near ? s.east * 0.28 * smooth(tau / 2.5) : 0), O.y + s.vy * tau + 0.18 * smooth(tau / 4) + 0.06 * sin(tau * 0.9 + s.ph), O.z + s.lz * min(tau, 4) - drift * (s.near ? 0.5 : 1));
    for (const f of faces) { seedSafe.copy(o).sub(f); const d = seedSafe.length(); if (d < 0.34 && d > 1e-4) o.copy(f).addScaledVector(seedSafe, 0.34 / d); } return o; };
  out.seeds = { update: (t) => { let any = false; for (let i = 0; i < NSD; i++) { const s = sd[i]; const tau = t - s.t0; if (tau < 0 || tau > s.life) { setC(sdP.cc, i, seedCol, 0); continue; } const p = seedPos(i, t, tmp); set3(sdP.pos, i, p.x, p.y, p.z); const k = up(t, s.t0, 0.4) * (1 - up(t, s.t0 + s.life - 4, 4)) * 0.95 * (1 - up(t, 232, 6)); setC(sdP.cc, i, seedCol, k); if (k > 0.001) any = true; } flush(sdP, any); }, count: NSD, pos: seedPos, items: sd };
  const NW = 40; const wi = Array.from({ length: NW }, (_, i) => ({ t0: CUES.wishes[0] + (i / NW) * 3.4 + R() * 0.3, dur: 4.2 + R() * 2.0, x: -2.2 + R() * 4.6, y: 1.6 + R() * 2.0, z: -6.2 - R() * 2.0, sway: R() * 6, c: i % 3 ? col('#F4F7FF') : col('#FFF2C8') }));
  const wP = points(G, NW, 0.28, 'twinkle64_wishes'); const wTo = STAR.clone();
  out.wishes = { update: (t) => { let any = false; for (let i = 0; i < NW; i++) { const w = wi[i]; const u = (t - w.t0) / w.dur; if (u < 0 || u > 1) { setC(wP.cc, i, w.c, 0); continue; } any = true; const e = smooth(u); tmp.set(w.x + 0.25 * sin(u * 6 + w.sway), w.y, w.z).lerp(wTo, e * e); tmp.x += 0.2 * sin(u * 9 + w.sway) * (1 - u); set3(wP.pos, i, tmp.x, tmp.y, tmp.z); setC(wP.cc, i, w.c, sin(PI * u) ** 0.8 * (0.5 + 0.5 * sin(t * 7 + i))); } flush(wP, any); }, count: NW, items: wi };

  // ---------------------------------------------------------------- closing-flower glow: a soft pale light on each cup while its petals fold (step 8, peaks in the 1.2 s pause 89.42-90.62)
  const ctxFB = ctx.closing; const glowP = ctxFB ? points(G, ctxFB.count, 0.24, 'twinkle64_flowerGlow') : null; const gtint = col('#F6F2FF');
  out.flowerGlow = { update: (t) => { if (!glowP) return; let any = false; for (let i = 0; i < ctxFB.count; i++) { const k = ctxFB.closeK(i, t); const e = sin(PI * clamp(k)) * 0.8 + 0.25 * lit('flowerGlow', t) * (k > 0 ? 1 : 0.4); const p = ctxFB.tops[i]; set3(glowP.pos, i, p.x, p.y + 0.02, p.z); setC(glowP.cc, i, gtint, e * 0.8); if (e > 0.001) any = true; } flush(glowP, any); } };

  // ---------------------------------------------------------------- LN: the glass lantern, electric (no flame), 0.14 x 0.14 x 0.28 at (-1.12, seat, 0.22), knob on the east face; cream light, one real point light (reach <= 1.8 m)
  const seat = ctx.seat; const LN = group(G, -1.12, seat, 0.22); LN.name = 'twinkle64_lantern'; const frame = '#4A5A6E';
  vbx(0.16, 0.014, 0.16, frame, 0, 0.007, 0, LN); vbx(0.17, 0.016, 0.17, frame, 0, 0.292, 0, LN); vbx(0.1, 0.03, 0.1, frame, 0, 0.315, 0, LN); { const g = new THREE.TorusGeometry(0.035, 0.005, 6, 12, PI); g.rotateZ(0); vmesh(g, frame, 0, 0.33, 0, LN); }
  for (const [x, z] of [[-0.068, -0.068], [0.068, -0.068], [-0.068, 0.068], [0.068, 0.068]]) vbx(0.008, 0.28, 0.008, frame, x, 0.15, z, LN);
  const glassM = new THREE.MeshStandardMaterial({ color: '#FFF4E0', roughness: 0.2, emissive: '#FFE8CC', emissiveIntensity: 0.5, transparent: true, opacity: 0.88 }); const glass = mesh(new THREE.BoxGeometry(0.128, 0.26, 0.128), glassM, 0, 0.15, 0, LN); glass.castShadow = false; glass.receiveShadow = false;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFF2D8', toneMapped: false })); bulb.position.set(0, 0.14, 0); LN.add(bulb);
  const knob = group(LN, 0.076, 0.14, 0); vbx(0.02, 0.012, 0.012, '#9AA6B6', 0.01, 0, 0, knob); vmesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), '#C8D0DC', 0.024, 0, 0, knob).rotation.z = PI / 2; // KNOB: Granny's right hand turns it (grip at world knob.position)
  const lglow = glowSprite(LN, 0, 0.15, 0, 0.6, '#FFE8CC', 0, GLOW); const lpool = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ map: GLOW, color: '#FFE8CC', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); lpool.rotation.x = -PI / 2; lpool.position.set(0.1, -seat + 0.04, 0); lpool.userData.noCollide = true; LN.add(lpool);
  const plight = new THREE.PointLight('#FFE8CC', 0, 1.8, 2.0); plight.position.set(0.04, 0.2, 0); LN.add(plight);
  out.lantern = { group: LN, knob, glass, light: plight, glow: lglow, update: (t) => { const k = lanternK(t); glassM.emissiveIntensity = 0.15 + 2.4 * k; bulb.material.color.set('#FFF2D8').multiplyScalar(0.4 + 1.2 * k); lglow.material.opacity = 0.7 * k; lglow.scale.setScalar(0.3 + 0.5 * k); plight.intensity = 0.9 * k; lpool.material.opacity = 0.2 * k; } };

  // ---------------------------------------------------------------- moonbeam shaft (187.82-191.96, k .30): a faint silver cone from the moon's direction onto the sleeping bunny (BS) on the nest
  const BEDP = V(-0.10, 0.05, -0.22); const dirM = MOON.clone().sub(BEDP).normalize(); const LEN = 7.0; const beamU = { op: { value: 0 } };
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.55, LEN, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: beamU,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float op; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.4) * op * smoothstep(0.0, 0.5, vY) * (0.35 + 0.65 * vY); gl_FragColor = vec4(0.965, 0.973, 1.0, a * 0.2); }' }));
  beam.position.copy(BEDP).addScaledVector(dirM, LEN / 2); beam.quaternion.setFromUnitVectors(V(0, 1, 0), dirM); beam.visible = false; beam.frustumCulled = false; beam.name = 'twinkle64_moonbeam'; G.add(beam);
  out.moonbeam = { mesh: beam, update: (t) => { const k = lit('moonbeam', t) / 0.30; beam.visible = k > 0.002; beamU.op.value = k; } };

  out.update = (t) => { out.fireflies.update(t); out.littleLights.update(t); out.countLights.update(t); out.sparkles.update(t); out.dreamMotes.update(t); out.seeds.update(t); out.wishes.update(t); out.flowerGlow.update(t); out.lantern.update(t); out.moonbeam.update(t); };
  out.update(0);
  return out;
}
