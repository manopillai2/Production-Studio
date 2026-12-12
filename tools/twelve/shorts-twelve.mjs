// Vertical (9:16) Shorts renderer for ep 51 (Twelve Days, stage twelve2): the SAME engine, scene and audio, a native portrait canvas and a
// per-frame vertical DIRECTOR: it keeps each film shot's viewing direction, but fits the camera to the characters/birds the shot is about
// (the group of the number being sung, or the three kids), follows them with a gentle lag, and never steps (smoothed every frame).
// The colour number badge (look.number_cues) is composited into the frame in the portrait safe zone. PREVIEW sizes only (<= 540x960).
// usage: STUDIO_URL=http://localhost:5193 node tools/twelve/shorts-twelve.mjs <episode> --plan plan.json [--short id] [--size 540x960] [--fps 30] [--out dir]
//        STUDIO_URL=... node tools/twelve/shorts-twelve.mjs <episode> --probe t1,t2 --n <number> [--out dir]       (stills at scene times)
import { spawn } from 'node:child_process';
import { CHROME } from '../browser-path.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2); const ep = args[0];
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) throw new Error('usage: shorts-twelve.mjs <episodeId> --plan plan.json | --probe t1,t2 --n N');
const [W, H] = opt('--size', '540x960').split('x').map(Number);
if ((W > 540 || H > 960) && process.env.SHORTS_FINAL_APPROVED !== '1') throw new Error('Previews only (540x960); a 1080x1920 render needs the user approval (CLAUDE.md rule 0).');
const fps = Number(opt('--fps', 30)); const Q = Number(opt('--q', 0.92)); const OUT = opt('--out', path.join(os.tmpdir(), 'shorts-twelve')); fs.mkdirSync(OUT, { recursive: true });
const OVRF = opt('--directions', null); const OVR = OVRF && fs.existsSync(OVRF) ? JSON.parse(fs.readFileSync(OVRF, 'utf8')) : {};
const B = process.env.STUDIO_URL || 'http://localhost:5193';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-tw-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), sleep(240000).then(() => { throw new Error('page timeout'); })]); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };

// ---- page side: the vertical director --------------------------------------------------------------------------------------------
const PAGE = `(() => {
  const E = window.__sceneEngine; const V3 = E.camera.position.constructor; const TAN = Math.tan, ATAN = Math.atan;
  const VFOV = 38, TV = TAN(VFOV * Math.PI / 360), TH = TV * (${W} / ${H});
  const orig = E.times.map((x) => JSON.parse(JSON.stringify(x.shot.camera.toy || null)));
  const cues = window.__cues || [];
  const EXT = { child: 0.62, sled: 0.9, nana: 0.7, partridge: 0.35, dove: 0.3, hen: 0.35, colly: 0.3, ring: 0.45, goose: 0.35, egg: 0.15, swan: 0.5, maid: 0.62, lady: 0.62, lord: 0.62, piper: 0.55, drummer: 0.55, cow: 0.9, puppy: 0.3, villager: 0.6, sign: 0.5 };
  const st = { k: -1, tgt: null, d: 0, az: 0, el: 0 };
  const groupsOf = (title, n) => { // which number groups the shot is about
    const t = title || ''; const out = new Set();
    if (/ H /.test(t) || /H the/.test(t) && !/H\\+T/.test(t)) { out.add('kids'); }
    if (/H\\+T/.test(t)) { out.add('kids'); out.add(n); }
    if (/ T my true/.test(t)) out.add(n);
    if (/ P and a partridge/.test(t)) out.add(1);
    const m = [...t.matchAll(/\\b[Gg](\\d+)/g)]; for (const x of m) out.add(+x[1]);
    if (!out.size) out.add('kids');
    return [...out];
  };
  const pick = (t, k, n) => {
    let gs = groupsOf(E.times[k].shot.title, n); const p = E.glow.probe(t); const pts = [];
    if (gs.length > 1 && !gs.includes('kids')) { // two groups in one shot (g8+g7): follow the one being sung now (the latest number cue that already started)
      let cur = null; for (const c of cues) if (c[0] <= t + 0.05) cur = c; if (cur && gs.includes(cur[2])) gs = [cur[2]];
    }
    for (const mod of ['cast', 'animals', 'crowd', 'village']) for (const m of (p[mod]?.members || [])) {
      if (m.visible === false) continue; const want = gs.some((g) => g === 'kids' ? (m.kind === 'child' || m.kind === 'sled') : (m.group === g && m.kind !== 'sign' && m.kind !== 'cow' && m.kind !== 'puppy' && m.kind !== 'villager' && m.kind !== 'egg'));
      if (!want) continue; if (!m.pos || !m.pos.every(Number.isFinite)) continue;
      const hh = m.head ? m.head[1] : 0.5; pts.push({ x: m.pos[0], y: Math.max(0.2, (m.pos[1] + hh) / 2), z: m.pos[2], r: EXT[m.kind] || 0.5 });
    }
    return pts;
  };

  // ---- occlusion: segment (camera -> member) against the world colliders (boxes with yaw, vertical cylinders); thin posts count
  const segHit = (a, b, c) => {
    if ((c.tags || []).includes('low') || c.kind === 'ell') return false;
    const [cx, cy, cz] = c.centre; let ax = a[0] - cx, az = a[2] - cz, bx = b[0] - cx, bz = b[2] - cz;
    if (c.kind === 'cyl') { const r = c.size[0] + 0.1, hh = c.size[1] / 2; const dx = bx - ax, dz = bz - az; const L = dx * dx + dz * dz || 1e-9; let u = -(ax * dx + az * dz) / L; u = Math.max(0, Math.min(1, u)); const px = ax + dx * u, pz = az + dz * u; if (px * px + pz * pz > r * r) return false; const y = a[1] + (b[1] - a[1]) * u; return Math.abs(y - cy) <= hh; }
    const co = Math.cos(c.yaw || 0), si = Math.sin(c.yaw || 0); const rot = (x, z) => [x * co - z * si, x * si + z * co]; const [lax, laz] = rot(ax, az), [lbx, lbz] = rot(bx, bz);
    const hx = c.size[0] / 2 + 0.03, hy = c.size[1] / 2, hz = c.size[2] / 2 + 0.03; let t0 = 0, t1 = 1;
    for (const [o, d, h] of [[lax, lbx - lax, hx], [a[1] - cy, b[1] - a[1], hy], [laz, lbz - laz, hz]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return false; } else { let u0 = (-h - o) / d, u1 = (h - o) / d; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false; } }
    return true;
  };
  const insideBox = (p, c) => { if (c.kind !== 'box' || (c.tags || []).includes('low') || (c.tags || []).includes('thin')) return false; const [cx, cy, cz] = c.centre; const co = Math.cos(c.yaw || 0), si = Math.sin(c.yaw || 0); const x = p[0] - cx, z = p[2] - cz; const lx = x * co - z * si, lz = x * si + z * co; return Math.abs(lx) < c.size[0] / 2 + 0.25 && Math.abs(lz) < c.size[2] / 2 + 0.25 && p[1] < cy + c.size[1] / 2 + 0.25; };
  const near = (p, c) => { if ((c.tags || []).includes('low') || c.kind === 'ell') return 0; const dx = p[0] - c.centre[0], dz = p[2] - c.centre[2]; let d; if (c.kind === 'cyl') d = Math.hypot(dx, dz) - c.size[0]; else { const co = Math.cos(c.yaw || 0), si = Math.sin(c.yaw || 0); const lx = Math.abs(dx * co - dz * si) - c.size[0] / 2, lz = Math.abs(dx * si + dz * co) - c.size[2] / 2; d = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)); } return p[1] < c.centre[1] + c.size[1] / 2 + 0.2 && d < 1.1 ? 2.5 : 0; };
  const score = (from, pts, cols) => { let s = 0; for (const c of cols) { if (insideBox(from, c)) s += 20; s += near(from, c); } for (const p of pts) { const b = [p.x, p.y + p.r * 0.6, p.z]; for (const c of cols) if (segHit(from, b, c)) { s += 1; break; } } return s / Math.max(1, pts.length) * 10; };
  const OVR = window.__ovr || {};
  window.__vframe = (t, n, o) => {
    const k = E.shotIndexAt(t); const dt = 1 / ${fps}; const reset = st.k !== k || o?.reset; st.k = k;
    if (reset || !st.base) { // the film camera of this shot at its START: its viewing direction is kept, a moving (dollying) film camera is NOT followed in portrait
      E.times[k].shot.camera.toy = JSON.parse(JSON.stringify(orig[k])); E.renderAt(Math.min(E.times[k].end - 0.05, Math.max(t, E.times[k].start + 0.1)));
      const fp = E.camera.position.clone(); const fl = (E._lookAt && E._lookAt.clone) ? E._lookAt.clone() : new V3(...(E._lookAt || [0, 1, 0])); const dir = new V3().subVectors(fp, fl);
      st.base = { fl, dist0: dir.length(), az0: Math.atan2(dir.x, dir.z), el0: Math.asin(Math.max(-1, Math.min(1, dir.y / (dir.length() || 1)))) }; st.cand = null;
    }
    const { fl, dist0, az0, el0 } = st.base;
    const pts = pick(t, k, n); st.frame = o?.frame || 0;
    let tgt, D, az = az0, el = Math.max(0.06, Math.min(0.3, el0)); const ov = OVR[String(k)] || {};
    if (ov.el != null) el = ov.el * Math.PI / 180; if (ov.az != null) az = ov.az * Math.PI / 180; else if (ov.azd != null) az = az0 + ov.azd * Math.PI / 180;
    let pts0 = pts; if (ov.only) pts0 = pts.filter((p, i) => ov.only.includes(i));
    if (pts0.length) {
      const c = pts0.reduce((a, p) => ({ x: a.x + p.x / pts0.length, y: a.y + p.y / pts0.length, z: a.z + p.z / pts0.length }), { x: 0, y: 0, z: 0 });
      let RV = 0; for (const p of pts0) RV = Math.max(RV, Math.abs(p.y - c.y) + p.r * 1.7);
      const fit = (azz) => { let RH = 0; const rx = Math.cos(azz), rz = -Math.sin(azz); for (const p of pts0) RH = Math.max(RH, Math.abs((p.x - c.x) * rx + (p.z - c.z) * rz) + p.r); let d = Math.max(RH / (TH * 0.94), RV / (TV * 0.60), 1.6) * (ov.dmul || 1); return Math.min(d, Math.max(dist0 * 1.6, 3.2), 26); };
      D = fit(az);
      if (!ov.fixed && ov.az == null && ov.azd == null) { // orbit away from blockers: the least-occluded azimuth near the film's, kept for the shot
        if (reset || st.cand == null || (o && o.frame % 8 === 0)) {
          const cols = E.glow.probe(t).world.colliders; let best = null;
          for (const dd of [0, 18, -18, 36, -36, 54, -54, 72, -72]) { const a2 = az0 + dd * Math.PI / 180; const d2 = fit(a2); const fr = [c.x + Math.sin(a2) * Math.cos(el) * d2, Math.max(0.4, c.y + Math.sin(el) * d2), c.z + Math.cos(a2) * Math.cos(el) * d2]; const sc = score(fr, pts0, cols) + Math.abs(dd) * 0.012; if (!best || sc < best.sc - 1e-6) best = { dd, sc }; }
          const curDd = st.cand == null ? null : st.cand; if (curDd == null || reset) st.cand = best.dd; else { const a2 = az0 + curDd * Math.PI / 180; const d2 = fit(a2); const fr = [c.x + Math.sin(a2) * Math.cos(el) * d2, Math.max(0.4, c.y + Math.sin(el) * d2), c.z + Math.cos(a2) * Math.cos(el) * d2]; const cs = score(fr, pts0, cols) + Math.abs(curDd) * 0.012; if (cs > best.sc + 0.8) st.cand = best.dd; }
        }
        az = az0 + (st.cand || 0) * Math.PI / 180; D = fit(az);
      }
      tgt = { x: c.x, y: c.y + 0.1, z: c.z };
    } else { tgt = { x: fl.x, y: fl.y, z: fl.z }; D = Math.min(dist0 * 1.15, 26); }
    if (reset || !st.tgt) { st.tgt = tgt; st.d = D; st.az = az; st.el = el; }
    else { const a = 1 - Math.exp(-dt / 0.42); const a2 = 1 - Math.exp(-dt / 0.6); st.tgt = { x: st.tgt.x + (tgt.x - st.tgt.x) * a, y: st.tgt.y + (tgt.y - st.tgt.y) * a, z: st.tgt.z + (tgt.z - st.tgt.z) * a }; st.d += (D - st.d) * a2; let da = az - st.az; da = Math.atan2(Math.sin(da), Math.cos(da)); st.az += da * a2; st.el += (el - st.el) * a2; }
    const shiftY = (ov.shift ?? 0.035) * 2 * st.d * TV; // subject sits above the centre: the caption band and the Shorts buttons cover the bottom
    const look = [st.tgt.x, st.tgt.y - shiftY, st.tgt.z];
    const from = [st.tgt.x + Math.sin(st.az) * Math.cos(st.el) * st.d, st.tgt.y + Math.sin(st.el) * st.d, st.tgt.z + Math.cos(st.az) * Math.cos(st.el) * st.d];
    from[1] = Math.max(0.35, from[1]);
    E.times[k].shot.camera.toy = { from, look, fov: VFOV };
    E.renderAt(t);
    const c = document.createElement('canvas'); c.width = ${W}; c.height = ${H}; const x = c.getContext('2d'); x.drawImage(E.renderer.domElement, 0, 0, ${W}, ${H});
    const K = ${W} / 1080; window.__drawNumberBadge(x, ${W}, ${H}, t, cues, { cx: 868 * K, cy: 365 * K, r: 118 * K });
    return c.toDataURL('image/jpeg', ${Q});
  };
  return 1;
})()`;

try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
    let ok = false; for (let i = 0; i < 90 && !ok; i++) { await sleep(500); try { ok = await js(`!!${button}`); } catch {} }
    if (ok) break; if (attempt === 4) throw new Error('Generate Preview button not found');
  }
  await js(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(1500);
  await js(`(async () => { const E = window.__sceneEngine; E.setSize(${W}, ${H}); const sc = await (await fetch('/api/episodes/${ep}/scene')).json(); window.__cues = sc.look.number_cues || []; window.__ovr = ${JSON.stringify(OVR)}; await document.fonts.load("800 40px 'Fredoka'", '123'); return 1; })()`);
  const size = await js(`[window.__sceneEngine.renderer.domElement.width, window.__sceneEngine.renderer.domElement.height]`);
  if (size[0] !== W || size[1] !== H) throw new Error(`canvas is ${size.join('x')}, expected ${W}x${H}`);
  await js(PAGE);
  const probe = opt('--probe', null);
  if (probe) {
    const n = Number(opt('--n', 1)); const ts = probe.split(',').map(Number);
    for (const t of ts) { const u = await js(`window.__vframe(${t}, ${n}, { reset: true })`); fs.writeFileSync(path.join(OUT, `probe-${String(t).replace('.', '_')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
    console.log('probe frames:', ts.length, '->', OUT);
  }
  const planFile = opt('--plan', null);
  if (planFile) {
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8')); const only = opt('--short', null);
    for (const sh of plan.shorts.filter((x) => !only || String(x.id) === String(only))) {
      const dir = path.join(OUT, `short-${sh.id}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const nF = Math.round((sh.end - sh.start) * fps); const t0 = Date.now();
      // the lyric line starts a few frames BEFORE the film cut to this verse: frame 0 and the loop target showed the previous verse (partridge tree). Hold the first frame of the right shot until the cut.
      const tCut = await js(`(() => { const E = window.__sceneEngine; const want = 'V' + ${sh.n} + ' '; const ok = (t) => (E.times[E.shotIndexAt(t)].shot.title || '').includes(want); if (ok(${sh.start})) return ${sh.start}; for (let t = ${sh.start}; t < ${sh.start} + 0.8; t += 0.01) if (ok(t)) return +(t + 0.01).toFixed(3); return ${sh.start}; })()`);
      if (tCut !== sh.start) console.log(`   short ${sh.id}: verse starts ${(tCut - sh.start).toFixed(2)} s after the line start; first frames hold the first frame of the right shot`);
      // the 0.25 s tail after the last lyric leaks into the NEXT film shot (e.g. the colly-bird stall behind the dissolve): hold the last frame of the final shot instead
      const tEnd = await js(`(() => { const E = window.__sceneEngine; const a = E.shotIndexAt(${sh.end} - 0.6); for (let t = ${sh.end} - 0.6; t <= ${sh.end}; t += 0.01) if (E.shotIndexAt(t) !== a) return +(t - 0.03).toFixed(3); return ${sh.end}; })()`);
      if (tEnd < sh.end) console.log(`   short ${sh.id}: next shot starts ${(sh.end - tEnd).toFixed(2)} s before the end; last frames hold the final frame of the shot`);
      for (let f = 0; f < nF; f++) {
        const t = Math.min(tEnd, Math.max(tCut, +(sh.start + f / fps).toFixed(4)));
        const u = await js(`window.__vframe(${t}, ${sh.n}, { reset: ${f === 0}, frame: ${f} })`); fs.writeFileSync(path.join(dir, `f${String(f).padStart(6, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
      }
      console.log(`short ${sh.id} (number ${sh.n}): ${nF} frames (${((Date.now() - t0) / 1000).toFixed(0)} s) -> ${dir}`);
    }
  }
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
process.exit(0);
