// "The House in the Old Oak" (episode 40): performance layer, opt-in (toons holly6 / sunny6, actor.bunny6, items oak6ribbon / oak6robin).
//  wordMouth6   the mouth follows each measured word and closes between words (data: oak6-data.json = the song's measured words);
//               actor.hum6 [[from,to]] = closed-mouth hum
//  post6        after the people are posed: ears (droop, lag), shiver, the ribbon's ends on hands, the robin perched on a body part
import * as THREE from 'three';
import { mouthShape, shapeAt7 } from './FaceRig.js';
import DATA from './oak6-data.json';
import { keyed } from './Oak6Base.js';

const SHUT = () => ({ open: 0, wide: 0.9, round: 0, teeth: 0 });
export const TOON6 = ['holly6', 'sunny6'];
export function wordMouth6(env, t, line, scale = 1, hum = false) {
  if (hum) return { open: 0.03, wide: 0.95, round: 0.35, teeth: 0 };
  const words = DATA.lines[line?.i]?.words; if (!words?.length) return mouthShape(env, t, line);
  const w = words.find((x, i) => t >= x.start - 0.05 && t < Math.min(x.end + 0.06, words[i + 1] ? words[i + 1].start - 0.05 : x.end + 0.06));
  if (!w) return SHUT();
  const s = mouthShape(env, t, { start: w.start - 0.05, end: w.end + 0.06, text: w.w }); s.open = Math.min(1, s.open * scale); return s;
}
/** ep 5 v3 (user: lips awkward, not opening/closing properly): every sample of a ~0.12 s window looks up the measured word at that moment
 *  (a gap between words = lips shut), so the lips glide open and shut instead of snapping; the vocal loudness gates the opening so a held
 *  silence closes the mouth; a larger vowel opening. Opt-in: toons holly7 / sunny7. */
const W7 = [[0.04, 0.12], [0.015, 0.22], [0, 0.26], [-0.02, 0.22], [-0.045, 0.12], [-0.075, 0.06]];
// fill (opt-in, actor.fill9): a word the aligner gave no time ('cosy', 'robin' in ep 5) takes the gap between its neighbours
const filled = (w) => w.map((x, j) => (x.start != null && x.end != null ? x : { ...x, start: w[j - 1]?.end ?? x.start ?? 0, end: w[j + 1]?.start ?? x.end ?? (w[j - 1]?.end ?? 0) + 0.5 }));
export function wordMouth7(env, t, line, scale = 1, hum = false, fill = false) {
  if (hum) return { open: 0.04, wide: 0.95, round: 0.3, teeth: 0 };
  let words = DATA.lines[line?.i]?.words; if (fill && words) words = filled(words); if (!words?.length) return mouthShape(env, t, line);
  const o = { open: 0, wide: 0, round: 0, teeth: 0 };
  for (const [dt, w] of W7) { const tt = t + dt; const i = words.findIndex((x, j) => tt >= x.start - 0.03 && tt < Math.min(x.end + 0.05, words[j + 1] ? words[j + 1].start - 0.01 : x.end + 0.05));
    const s = i < 0 ? { open: 0, wide: 0.9, round: 0, teeth: 0 } : shapeAt7(env, tt, { start: words[i].start - 0.03, end: words[i].end + 0.05, text: words[i].w });
    for (const k in o) o[k] += s[k] * w; }
  if (env) { const at = (x) => (env.env[Math.floor(x * env.rate)] ?? 0); const v = at(t) * 0.5 + at(t + 0.03) * 0.5; o.open *= Math.min(1, 0.35 + 1.4 * Math.max(0, v - 0.04) / 0.5 + 0.35); }
  o.open = Math.min(1, o.open * scale * 1.15); return o;
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const boneOf = (a, key) => { const B = a?.body; return B?.rig.map[key] ? B.obj.getObjectByName(B.rig.map[key].name) : null; };
const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
// ear droop of the song-time t: 1 = flat, 0 = up (keys from the plan)
export const EARS = [[0, 1.0], [31.0, 1.0], [31.34, 0.5], [36.6, 0.25], [42.3, 0.0], [200, 0.0]];
function ears(a, T) {
  const tw = Math.pow(Math.max(0, Math.sin(T * 1.9 + (a.actor.card_id || 0))), 14); const d = Math.min(1, Math.max(0, keyed(EARS, T - 0.25, 0) + 0.16 * tw * (a.actor.earTwitch6 === false ? 0 : 1))); const th = d * 55 * Math.PI / 180;
  a.holder.traverse((m) => { if (!m.isSkinnedMesh || m.geometry.attributes.position.count !== 27351) return;
    if (!m.userData.earBase) { m.geometry = m.geometry.clone(); m.userData.earBase = m.geometry.attributes.position.array.slice(); }
    const P = m.geometry.attributes.position, B = m.userData.earBase; const c = Math.cos(th), s = Math.sin(th);
    for (let i = 0; i < P.count; i++) { let x = B[i * 3], y = B[i * 3 + 1]; const k = smooth((y - 0.56) / 0.05);
      if (k > 0 && d > 0.001) { const sg = x >= 0 ? 1 : -1; const rx = sg * 0.075, ry = 0.57; const dx = x - rx, dy = y - ry; const nx = dx * c + sg * dy * s, ny = -sg * dx * s + dy * c; x = rx + dx + (nx - dx) * k; y = ry + dy + (ny - dy) * k; }
      P.setXYZ(i, x, y, B[i * 3 + 2]); }
    P.needsUpdate = true; });
}
const resolve = (g, spec, T, u) => { const k = (spec || []).filter((q) => u >= q.from).at(-1) || (spec || [])[0]; if (!k) return null;
  if (k.p) return V(...k.p); const a = g.actors[k.actor]; const b = boneOf(a, k.hand === 'l' ? 'lHand' : k.hand === 'r' ? 'rHand' : k.bone); if (!b) return null; return b.getWorldPosition(V()).add(V(...(k.off || [0, 0, 0]))); };
export function post6(g, u) {
  const T = (g.shot.start_override ?? 0) + u;
  for (const a of g.actors) { if (a.actor.bunny6 && a.body) { ears(a, T); const s7 = a.actor.shiver7; if (s7) for (const [b0, b1] of s7) if (T >= b0 && T < b1) { const f = Math.min(1, (T - b0) / 0.25, (b1 - T) / 0.25); a.holder.rotation.z += 0.0087 * Math.sin(T * Math.PI * 2 * 3.0) * f; a.holder.position.x += 0.0015 * Math.sin(T * Math.PI * 2 * 3.0 + 1) * f; } /* v5: bursts only, 0.5 deg peak, 3 Hz, eased 0.25 s */ const sh = a.actor.shiver6; if (sh && T >= sh[0] && T < sh[1]) { const f = Math.min(1, (T - sh[0]) / 0.3, (sh[1] - T) / 0.3); const am = a.actor.shiverAmp ?? 1, hz = a.actor.shiverHz ?? 5.5; a.holder.rotation.z += 0.026 * am * Math.sin(T * Math.PI * 2 * hz) * f; a.holder.position.x += 0.003 * am * Math.sin(T * Math.PI * 2 * hz + 1) * f; /* shiverAmp/shiverHz: opt-in, 3 Dec rework (too much shivering) */ } } }
  for (const eq of g.equip || []) {
    const sp = eq.spec; if (!sp || typeof sp.type !== 'string' || !sp.type.startsWith('oak6')) continue;
    g.group.updateMatrixWorld(true);
    if (sp.type === 'oak6ribbon') { const A = resolve(g, sp.A, T, u), B = resolve(g, sp.B, T, u); if (A && B) eq.setEnds(A, B); eq.pose(u); }
    if (sp.type === 'oak6robin' && sp.perch) { const q = sp.perch.find((w) => u >= w.from && u < w.to); if (q) { const a = g.actors[q.actor]; const b = boneOf(a, q.bone || 'head'); if (b) { const p = b.getWorldPosition(V()).add(V(...(q.off || [0, 0, 0]))); eq.group.position.copy(p); eq.group.rotation.y = a.holder.rotation.y; } } }
  }
}
