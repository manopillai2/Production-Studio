// PLAN-B gates on the live stage: palm-to-prop distance, palm facing, reach ratio, broom grip, hand speed, planted feet, walking,
// turning, overlap, hands in clothes, dance variety.   usage: node .../v2/checks/gates.mjs [step=0.1]
import { openStage } from './page.mjs';
const step = Number(process.argv[2] || 0.1);
const P = await openStage();
const out = await P.ev(`(() => {
  const E = window.__sceneEngine; const S = E.glow; const V = S.actors.pip.holder.position.constructor; const cam = { position: new V(-1, 1.5, 9) };
  const names = Object.keys(S.actors); const step = ${step};
  const worst = {}; const note = (kind, who, t, v, limit) => { const k = kind + ' | ' + who; const w = (worst[k] ||= { v: -1e9, t: 0, n: 0, all: 0, limit }); w.all++; if (v > limit) w.n++; if (v > w.v) { w.v = v; w.t = t; } };
  const palm = (n, side) => { const A = S.actors[n]; return A.b[side + 'Hand'].localToWorld(A.palm[side].at.clone()); };
  let prev = null; let k = 0;
  const parts = {};
  for (const n of names) { parts[n] = []; S.actors[n].obj.traverse((o) => { if (!o.isSkinnedMesh) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const idx = [];
    for (let i = 0; i < si.count; i += 9) { let m = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, m)) m = j; if (/Hand/.test(o.skeleton.bones[si.getComponent(i, m)].name)) idx.push(i); }
    if (idx.length) parts[n].push([o, idx]); }); }
  for (let t = 0; t <= 184.8; t += step) {
    S.pose(t, cam); S.group.updateMatrixWorld(true);
    // contacts: every grab while it holds
    for (const g of S.play.G) {
      const from = Math.max(g.c + 0.02, 0), to = Math.min(g.r, 184.8); if (t < from || t > to) continue;
      const A = S.actors[g.who]; const s = S.socket(g, A, g.side); if (!s) continue;
      // bells on a wrist loop are not in the hand
      const u = S.used[g.who]?.[g.side]; if (u && u.name !== g.prop) continue;
      const p = palm(g.who, g.side); const key = g.who + ' ' + g.side[0] + ' ' + g.prop + '.' + g.socket + ' @' + g.c.toFixed(1);
      note(g.prop === 'broom' ? 'broom grip gap m' : 'contact gap m', key, t, p.distanceTo(s.p), 0.02);
      note('reach to socket /arm', key, t, s.p.distanceTo(A.pos(g.side + 'Arm')) / A.arm, 0.98);
      const q = A.b[g.side + 'Hand'].getWorldQuaternion(new (A.restQ.Head.constructor)()); note('palm facing off deg', key, t, A.palm[g.side].n.clone().applyQuaternion(q).angleTo(s.n) * 57.3, 45);
    }
    const now = {};
    for (const n of names) { const A = S.actors[n]; now[n] = { p: A.holder.position.clone(), h: S.heading(n, t), head: A.headPoint(), hips: A.pos('Hips'), l: palm(n, 'Left').sub(A.holder.position), r: palm(n, 'Right').sub(A.holder.position), lf: A.pos('LeftFoot'), rf: A.pos('RightFoot'), rh: A.headHalf, belly: A.belly, ankle: A.ankle, vis: A.holder.visible }; }
    for (const n of names) {
      const a = now[n]; if (!a.vis) continue;
      for (const [side, h] of [['L', a.l], ['R', a.r]]) note('hand inside own head (ratio)', n + ' ' + side, t, a.rh * 0.9 - h.clone().add(a.p).distanceTo(a.head), 0);
      const cut = prev && [34, 42.4, 59.26, 67.98, 142.575].some((c) => t >= c && t - step < c);
      if (prev && !cut) {
        const b = prev[n]; const d = Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z);
        note('walk m/s', n, t, d / step, ['pip', 'ama', 'teo', 'nico'].includes(n) ? 0.62 : 0.72);
        if (d / step > 0.2 && t < 142) { const off = Math.acos(Math.max(-1, Math.min(1, (Math.sin(a.h) * (a.p.x - b.p.x) + Math.cos(a.h) * (a.p.z - b.p.z)) / d))) * 57.3; note('walks sideways deg', n, t, off, 80); }
        note('turn deg/s', n, t, Math.abs(Math.atan2(Math.sin(a.h - b.h), Math.cos(a.h - b.h))) * 57.3 / step, 100);
        note('hand m/s', n, t, Math.max(a.l.distanceTo(b.l), a.r.distanceTo(b.r)) / step, 1.6);
      }
    }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = now[names[i]], b = now[names[j]]; if (!a.vis || !b.vis) continue;
      note('heads overlap m', names[i] + '+' + names[j], t, (a.rh + b.rh) * 0.92 - a.head.distanceTo(b.head), 0.02);
      const hug = names[i] + names[j] === 'teosanta' && t > 158.5 && t < 164;
      if (!hug) note('bodies overlap m', names[i] + '+' + names[j], t, a.belly + b.belly - Math.hypot(a.hips.x - b.hips.x, a.hips.z - b.hips.z), -0.0);
    }
    if (k++ % 2 === 0) for (const n of names) { const A = S.actors[n]; if (!A.holder.visible || (n === 'santa' && t < 136.5)) continue; const hips = A.pos('Hips'); const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1); const p = new V(); let w = 0;
      for (const [o, idx] of parts[n]) for (const i of idx) { o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); const d = p.clone().sub(hips); const lx = d.dot(X), lz = d.dot(Z), y = d.y + A.body.hipY; if (y < 0 || y > A.body.top) continue;
        const q = A.body.band[Math.max(0, Math.min(23, Math.floor(y / A.body.top * 24)))]; if (!q.x) continue; const rz = lz >= 0 ? q.f : q.b; const r = Math.hypot(lx / q.x, lz / rz); if (r < 1) w = Math.max(w, (1 - r) * Math.min(q.x, rz)); }
      note('hands in clothes m', n, t, w, 0.025); }
    prev = now;
    // planted feet: two poses a frame apart
    S.pose(t + 1 / 60, cam); S.group.updateMatrixWorld(true);
    if (![34, 42.4, 59.26, 67.98, 142.575].some((c) => t < c && t + 0.02 >= c)) for (const n of names) { const A = S.actors[n]; const a = now[n]; if (!a.vis || (n === 'santa' && t > 134 && t < 137)) continue;
      for (const [f, bone] of [['lf', 'LeftFoot'], ['rf', 'RightFoot']]) { const p = A.pos(bone); if (p.y < a.ankle + 0.003 && a[f].y < a.ankle + 0.003) note('planted foot slides m/s', n, t, Math.hypot(p.x - a[f].x, p.z - a[f].z) * 60, 0.12); } }
  }
  return { worst, missing: Object.fromEntries(names.map((n) => [n, S.actors[n].missingKeys])) };
})()`);
const kinds = {};
for (const [key, w] of Object.entries(out.worst)) { const [kind, who] = key.split(' | '); (kinds[kind] ||= []).push({ who, ...w }); }
for (const [kind, list] of Object.entries(kinds).sort()) {
  const bad = list.filter((w) => w.n > 0).sort((a, b) => b.v - a.v);
  const top = list.sort((a, b) => b.v - a.v)[0];
  console.log(`## ${kind}: limit ${top.limit}, worst ${top.v.toFixed(3)} (${top.who} @${top.t.toFixed(1)}), ${bad.length}/${list.length} over`);
  for (const w of bad.slice(0, Number(process.env.TOP || 8))) console.log(`   ${w.who}: ${w.v.toFixed(3)} @${w.t.toFixed(1)} (${w.n}/${w.all})`);
}
console.log('face keys missing', JSON.stringify(out.missing.pip));
console.log(P.logs.slice(0, 8).join('\n'));
P.close(); process.exit(0);
