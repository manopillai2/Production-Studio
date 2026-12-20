// v4 (user 19 Dec 2026): extra close-up cuts in the long nest section. Splits listed shots in two: first half keeps its camera, second half is a close-up.
import fs from 'node:fs';
const B = 'http://localhost:5200', EP = 64;
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(m + u + ' ' + JSON.stringify(j).slice(0, 200)); return j; };
const file = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/projects/ep64-twinkle-twinkle/shots.json';
const base = JSON.parse(fs.readFileSync(file, 'utf8')).filter((s) => !s.__split);
const TEO = [7.9, 0.66, -0.35], GR = [7.12, 1.1, 0.43], BUN = [8.2, 0.3, -0.68];
const cu = (f, l, fov, f2, l2) => ({ toy: { from: f, look: l, fov, to: f2 || f, look2: l2 || l, fov2: fov }, dof: 0.25, transition: 'cut' });
// shot number -> [split time, title suffix, close-up camera]
const SPLITS = {
  31: [165.0, 'CU Teo strokes the bunny', cu([5.7, 0.45, -0.95], BUN, 32, [5.8, 0.45, -0.9], BUN)],
  32: [170.9, 'CU Granny nods', cu([5.4, 0.85, 0.05], GR, 34, [5.5, 0.85, 0.05], GR)],
  33: [176.9, 'CU Teo points to the cloud', cu([5.6, 0.6, -0.5], TEO, 32, [5.7, 0.62, -0.5], TEO)],
  34: [182.9, 'CU Teo looks up', cu([5.6, 0.6, -0.45], TEO, 30, [5.7, 0.6, -0.45], TEO)],
  35: [188.9, 'CU moonlit face', cu([5.7, 0.55, -0.4], [7.9, 0.72, -0.35], 28, [5.8, 0.57, -0.4], [7.9, 0.72, -0.35])],
  36: [195.0, 'CU the bunny dreams', cu([5.7, 0.45, -0.95], BUN, 30, [5.8, 0.45, -0.9], BUN)],
  39: [209.3, 'CU wish lights on his face', cu([5.6, 0.6, -0.5], TEO, 32, [5.7, 0.6, -0.5], TEO)],
  43: [227.1, 'CU palm on the bunny', cu([5.7, 0.45, -0.95], [8.1, 0.4, -0.6], 30, [5.8, 0.45, -0.9], [8.1, 0.4, -0.6])],
  44: [233.6, 'CU eyes close', cu([5.7, 0.6, -0.5], TEO, 28, [5.8, 0.6, -0.5], TEO)],
  45: [240.3, 'CU Granny nods goodnight', cu([5.4, 0.85, 0.05], GR, 32, [5.5, 0.85, 0.05], GR)],
};
const out = [];
base.forEach((s, i) => {
  const n = i + 1; const sp = SPLITS[n];
  if (!sp) { out.push(s); return; }
  const a = JSON.parse(JSON.stringify(s)); a.end_override = sp[0];
  const b = JSON.parse(JSON.stringify(s)); b.start_override = sp[0]; b.title = `${s.title.slice(0, 2)}b ${sp[1]}`; b.camera = sp[2]; b.__new = true;
  out.push(a, b);
});
const ep = await call('GET', `/api/episodes/${EP}`);
if (ep.scene_shots.length !== 47) throw new Error('studio has ' + ep.scene_shots.length + ' shots, expected 47 (already split?)');
const ids = ep.scene_shots.map((s) => s.id); const newIds = [];
for (const s of out) if (s.__new) { const r = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); newIds.push(r.id ?? r.scene_shots?.at(-1)?.id); }
// order ids: existing in order, new ones right after their first half
let k = 0, e = 0; const order = [];
for (const s of out) { if (s.__new) order.push(newIds[k++]); else order.push(ids[e++]); }
await call('POST', `/api/episodes/${EP}/scene-shots/reorder`, { ids: order });
for (let i = 0; i < out.length; i++) { const { __new, ...body } = out[i]; await call('PUT', `/api/scene-shots/${order[i]}`, body); }
fs.writeFileSync(file, JSON.stringify(out.map(({ __new, ...r }) => r), null, 2));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots; console.log('stored', got.length, got.slice(30, 36).map((s) => s.title).join(' | '));
