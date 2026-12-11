// Node check of client/src/engine/TwelveData2.js: speeds of every schedule, marks vs solids, dynamic things vs each other.
// usage: node tools/twelve/check-data2.mjs [--clear 0.05]
import * as D from '../../client/src/engine/TwelveData2.js';
const { hypot, abs, max, min, cos, sin } = Math;
let bad = 0; const say = (ok, msg) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + msg); };
// ---- speeds
const speed = (name, f, t0, t1, cap, dt = 0.2) => { let m = 0, at = 0; let prev = f(t0); for (let t = t0 + dt; t <= t1; t += dt) { const q = f(t); if (prev && q && prev.vis !== false && q.vis !== false) { const v = hypot(q[0] - prev[0], q[1] - prev[1]) / dt; if (v > m) { m = v; at = t; } } prev = q; } say(m <= cap + 0.02, `${name}: max ${m.toFixed(2)} m/s at ${at.toFixed(1)} s (cap ${cap})`); };
const xz = (r) => (r && r.p ? [r.p[0], r.p[2]] : null);
speed('bus in', (t) => { const b = D.busAt(t); return b.vis && b.phase !== 'parkedE6' && t < 22 ? xz(b) : null; }, 7, 22, 2.2);
speed('bus out', (t) => { const b = D.busAt(t); return b.vis && t > 178 && t < 207 ? xz(b) : null; }, 178, 207, 2.2);
speed('truck', (t) => xz(D.truckAt(t)), 174, 208, 2.5);
speed('car', (t) => { const c = D.carAt(t); return c.vis ? xz(c) : null; }, 0, 305, 2.7);
speed('bike', (t) => { const c = D.bikeAt(t); return c.vis ? xz(c) : null; }, 0, 305, 2.3);
for (const id of Object.keys(D.PEDS)) speed('ped ' + id, (t) => { const p = D.pedAt(id, t); return p.vis ? xz(p) : null; }, D.PEDS[id].W[0][0], D.PEDS[id].W.at(-1)[0], D.PEDS[id].speedCap);
speed('biscuit', (t) => xz(D.biscuitAt(t)), 0, 305, 3.0, 0.1);
speed('nana summit', (t) => xz(D.nanaSummitAt(t)), 207, 254, 0.7);
{ let z = 0; for (let i = 0; i < 12; i++) { const a = D.drummerAt(i, 250); z = max(z, a.speed); } say(z <= 0.71, `drummer speed ${z.toFixed(2)}`); const cr = []; for (let i = 0; i < 12; i++) { for (let tt = 237; tt < 255; tt += 0.1) if (D.drummerAt(i, tt).p[2] >= -40) { cr.push(tt); break; } } console.log('  drummer crest times', cr.map((x) => x.toFixed(1)).join(' ')); }
// biscuit leg speeds by gait
{ let worst = 0, where = ''; for (let i = 0; i + 1 < D.BISCUIT_ROUTE.length; i++) { const a = D.BISCUIT_ROUTE[i], b = D.BISCUIT_ROUTE[i + 1]; const d = hypot(b[1] - a[1], b[2] - a[2]); if (d < 0.01) continue; const v = d / (b[0] - a[0]); const lim = a[3] === 'run' ? 3.0 : a[3] === 'trot' || a[3] === 'retreat' || a[3] === 'carry' ? 1.8 : 1.5; if (v > lim) { say(false, `biscuit leg ${a[0]}->${b[0]} ${a[3]} ${v.toFixed(2)} m/s > ${lim}`); } worst = max(worst, v); } console.log('  biscuit fastest leg', worst.toFixed(2)); }
// ---- vehicle totals
console.log('  bus in', D.BUS_IN_PATH.total.toFixed(1), 'm; bus out', D.BUS_OUT_PATH.total.toFixed(1), 'm (', (D.BUS_OUT_PATH.total / (D.BUS_OUT.t1 - D.BUS_OUT.t0 - D.BUS_OUT.ramp)).toFixed(2), 'm/s ); truck', D.TRUCK_PATH.total.toFixed(1), 'm (', (D.TRUCK_PATH.total / (D.TRUCK_RUN.t1 - D.TRUCK_RUN.t0 - D.TRUCK_RUN.ramp)).toFixed(2), 'm/s )');
// ---- boxes
const corners = (v) => { const hw = v.size[0] / 2, hl = v.size[2] / 2, c = cos(v.yaw), n = sin(v.yaw); return [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl]].map(([a, b]) => [v.centre[0] + a * c + b * n, v.centre[2] - a * n + b * c]); };
const obb = (A, B) => { const ca = corners(A), cb = corners(B); for (const P of [ca, cb]) for (let i = 0; i < 4; i++) { const e = [P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]]; const ax = [-e[1], e[0]]; const pr = (C) => C.map((q) => q[0] * ax[0] + q[1] * ax[1]); const a = pr(ca), b = pr(cb); if (max(...a) < min(...b) || max(...b) < min(...a)) return false; } return true; };
const toLocal = (s, x, z) => { const dx = x - s.centre[0], dz = z - s.centre[2]; const c = cos(s.yaw), n = sin(s.yaw); return [dx * c - dz * n, dx * n + dz * c]; }; // inverse of three yaw
const dist = (s, x, z) => {
  if (s.kind === 'cyl') return hypot(x - s.centre[0], z - s.centre[2]) - s.size[0];
  if (s.kind === 'ell') { const q = hypot((x - s.centre[0]) / s.size[0], (z - s.centre[2]) / s.size[2]); return (q - 1) * min(s.size[0], s.size[2]); }
  const [lx, lz] = toLocal(s, x, z); const dx = max(abs(lx) - s.size[0] / 2, 0), dz = max(abs(lz) - s.size[2] / 2, 0); if (dx === 0 && dz === 0) return -min(s.size[0] / 2 - abs(lx), s.size[2] / 2 - abs(lz)); return hypot(dx, dz);
};
const clearTo = Number((process.argv.includes('--clear') ? process.argv[process.argv.indexOf('--clear') + 1] : 0.05));
const near = (label, x, z, r, y = 0, t = 100, skip = [], hgt = 1.0) => { const yb = D.groundY(x, z) + (y > 0 ? y - D.groundY(x, z) : 0); for (const s of D.solidsAt(t)) { if (skip.includes(s.id)) continue; if (s.tags.includes('water')) continue; const sb = s.centre[1] - (s.kind === 'ell' ? 0 : s.size[1] / 2), st = s.centre[1] + (s.kind === 'ell' ? 0 : s.size[1] / 2); if (st < yb + 0.02 || sb > yb + hgt) continue; const d = dist(s, x, z); if (d < r + clearTo) { say(false, `${label} (${x.toFixed(2)},${z.toFixed(2)}) r${r} overlaps ${s.id} by ${(r - d).toFixed(2)}`); return; } } };
// kids stands and toboggan
for (let n = 1; n <= 12; n++) { const s = D.STATION[n]; near(`day${n} poppy`, s.poppy[0], s.poppy[2], D.RADIUS2.poppy, 0, 100, [`sign-post-${n}`, `sign-board-${n}`]); near(`day${n} juno`, s.juno[0], s.juno[2], D.RADIUS2.juno, 0, 100); near(`day${n} toboggan`, s.toboggan[0], s.toboggan[2], 0.3, 0, 100); near(`day${n} camera`, s.cam[0], s.cam[2], 0.5, 0, 100); }
// gift marks
for (const n of Object.keys(D.MARKS)) D.MARKS[n].forEach((m, i) => { const p = m.p || m.cow; if (n == 8) return; near(`mark ${n}.${i}`, p[0], p[2], 0.2, p[1], 100, n == 2 ? ['dovecote-house'] : n == 5 ? ['ring-stand'] : n == 1 || n == 2 || n == 4 ? ['pear-trunk', 'dovecote-ledge', 'bird-table-top'] : n == 3 ? ['coop-ramp'] : [], 0.3); });
D.LADIES_BAND.forEach((m, i) => near(`ladies band ${i}`, m.p[0], m.p[2], 0.2, 0, 230)); D.LORD_POSTS.forEach((l) => near(`lord ${l.i} (own post excl.)`, l.lord[0], l.lord[2], 0.22, 0, 100, [`lord-lantern-post-${l.i}`]));
for (const k of Object.keys(D.K)) near(`K${k}`, D.K[k][0], D.K[k][2], 0.3, 0, 100, ['ring-stand', 'sign-post-5']);
// lane polyline
for (let i = 0; i + 1 < D.LANE.length; i++) for (let u = 0; u <= 1; u += 0.05) near(`lane ${i}+${u.toFixed(2)}`, D.LANE[i][0] + (D.LANE[i + 1][0] - D.LANE[i][0]) * u, D.LANE[i][2] + (D.LANE[i + 1][2] - D.LANE[i][2]) * u, 0.2, 0, 100, ['hedge-post-235', 'ring-stand', 'sign-post-5', 'sign-board-5']);
// RIDE
for (let i = 0; i + 1 < D.RIDE.length; i++) for (let u = 0; u <= 1; u += 0.1) near(`ride ${i}+${u.toFixed(1)}`, D.RIDE[i][0] + (D.RIDE[i + 1][0] - D.RIDE[i][0]) * u, D.RIDE[i][2] + (D.RIDE[i + 1][2] - D.RIDE[i][2]) * u, 0.35, 0, 100);
// biscuit stops + route
for (let t = 0; t <= 305; t += 0.5) { const b = D.biscuitAt(t); if (b.act === 'rail' || b.act === 'give' || b.act === 'pickup' || b.act === 'carry') continue; near(`biscuit t${t}`, b.p[0], b.p[2], D.RADIUS2.biscuit, 0, t, ['wool-ball', 'biscuit-bed', 'door-leaf'], 0.5); }
// nana's board spot + door
near('nana board spot', D.NANA_BOARD_SPOT.p[0], D.NANA_BOARD_SPOT.p[2], D.RADIUS2.nana, 0, 20, ['day-board']);
near('nana nook', D.G6_NOOK.nana[0], D.G6_NOOK.nana[2], D.RADIUS2.nana, 0, 20, ['cottage']);
// the dynamic things against solids over time and against each other
const dyn = ['bus', 'car', 'truck', 'bike']; const worstPair = {};
for (let t = 0; t <= 305; t += 0.25) {
  const S = D.solidsAt(t); const V = S.filter((s) => dyn.includes(s.id));
  for (const v of V) for (const s of S) { if (s === v || (v.id === 'bike' && s.id.startsWith('shop-S5') && ((t > 90.9 && t < 94) || (t > 182.9 && t < 186) || (t > 260.9 && t < 264))) || dyn.includes(s.id) || s.tags.includes('water') || s.id.startsWith('door-leaf')) continue; if (v.id === 'bus' && s.id === 'bus-shelter') { /* handled below */ } const hw = v.size[0] / 2, hl = v.size[2] / 2; const c = cos(v.yaw), n = sin(v.yaw); let hit = false; for (const [a, b] of [[-hw, -hl], [hw, -hl], [-hw, hl], [hw, hl], [0, -hl], [0, hl], [-hw, 0], [hw, 0]]) { const x = v.centre[0] + a * c + b * n, z = v.centre[2] - a * n + b * c; if (dist(s, x, z) < 0.0) { hit = true; break; } } if (hit) { const k = `${v.id} x ${s.id}`; if (!worstPair[k]) worstPair[k] = t; } }
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j]; if (obb(a, b)) { const k = `${a.id} ~ ${b.id}`; if (!worstPair[k]) worstPair[k] = t; } }
}
for (const [k, t] of Object.entries(worstPair)) say(false, `dynamic overlap ${k} first at t=${t}`);
// pedestrians against each other, vehicles, solids
for (let t = 0; t <= 305; t += 0.25) { const ids = Object.keys(D.PEDS); const P = ids.map((id) => ({ id, ...D.pedAt(id, t) })).filter((p) => p.vis); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = hypot(P[i].p[0] - P[j].p[0], P[i].p[2] - P[j].p[2]); if (d < 0.75) { say(false, `peds ${P[i].id}/${P[j].id} ${d.toFixed(2)} m at t=${t}`); t = 1e9; break; } } }
for (const id of Object.keys(D.PEDS)) for (let t = D.PEDS[id].W[0][0]; t <= D.PEDS[id].W.at(-1)[0]; t += 0.25) { const p = D.pedAt(id, t); const S = D.solidsAt(t); for (const s of S) { if (s.tags.includes('water') || (s.id === 'bus' && t < 34 && (id === 'W2' || id === 'W4')) || (id === 'W3' && s.id.startsWith('shop-S2') && t > 131)) continue; const d = dist(s, p.p[0], p.p[2]); if (d < 0.18 + (id === 'W2' ? 0.1 : 0)) { say(false, `ped ${id} at t=${t} (${p.p[0].toFixed(1)},${p.p[2].toFixed(1)}) ${d.toFixed(2)} from ${s.id}`); t = 1e9; break; } } }
// pipers
for (let i = 0; i < 11; i++) { const p = D.piperPlan(i); if (p.unload.arrive > 216.8) console.log(`  note: piper ${i} arrives ${p.unload.arrive.toFixed(1)}`); }
// vehicles vs house/shop front at the lay-by: bus parked box vs shelter handled above. Nana truck door spot
console.log(bad ? `\n${bad} FAIL` : '\nall ok');
process.exit(bad ? 1 : 0);
