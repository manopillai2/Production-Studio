// Runs INSIDE the preview page (tools/preview/evalpreview.mjs). reframe.mjs replaces the INPUT line and runs it.
// mode 'probe': measures the REAL engine camera (E.camera) of every shot at 5 times (+ a 0.25 s path scan for lens clearance).
// mode 'solve': for every shot, searches the smallest camera change (re-aim, fov, dolly, sideways/height shift) that satisfies the must-frame table.
// Everything is a pure function of the stage poses (E.renderAt), so it re-runs whenever the story/stage builder changes marks.
(() => {
const IN = {"mode":"probe","must":[{"shot":1,"frame":["girl:soft","boy:soft","mommy:soft"],"clue":["sledge.c"]},{"shot":2,"frame":["girl","boy","mommy"],"clue":["sledge.c"]},{"shot":3,"frame":["girl"],"clue":[]},{"shot":4,"frame":["girl:cheek"],"clue":["boulder"]},{"shot":5,"frame":["girl","boy"],"clue":[]},{"shot":6,"frame":["santa"],"clue":["boulder"]},{"shot":7,"frame":["girl","boy","mommy"],"clue":[]},{"shot":8,"frame":["girl"],"clue":["prints:3"]},{"shot":9,"frame":["girl","boy","mommy"],"clue":["prints:8"]},{"shot":10,"frame":["girl","boy","mommy"],"clue":["printsNear:3"]},{"shot":11,"frame":["girl:soft","boy:soft","mommy:soft","santa!"],"clue":["drift"]},{"shot":12,"frame":["girl","boy"],"clue":[]},{"shot":13,"frame":["girl:cheek","santa"],"clue":["drift"]},{"shot":14,"frame":["santa","santaFeet"],"clue":[]},{"shot":15,"frame":["girl","boy"],"clue":[]},{"shot":16,"frame":["santa"],"clue":[]},{"shot":17,"frame":["girl","boy","mommy"],"clue":[]},{"shot":18,"frame":["girl","boy","mommy"],"clue":["pile.c"]},{"shot":19,"frame":["girl","boy","santa!"],"clue":["pile.c"]},{"shot":20,"frame":["girl","boy"],"clue":[]},{"shot":21,"frame":["girl","boy:noray","mommy:noray","santa"],"clue":["pile.c"]},{"shot":22,"frame":["girl:cheek","deer:noray"],"clue":["sleigh.c"]},{"shot":23,"frame":["deer"],"clue":["sleigh.c"]},{"shot":24,"frame":["girl","boy","mommy","deer:edge"],"clue":["sleigh.c"]},{"shot":25,"frame":["deer","boy","girl"],"clue":["bale"]},{"shot":26,"frame":["girl","deer"],"clue":[]},{"shot":27,"frame":["girl","boy","deer"],"clue":[]},{"shot":28,"frame":["girl","boy"],"clue":["collar"]},{"shot":29,"frame":["santa","deer","girl","boy"],"clue":["bale"]},{"shot":30,"frame":["girl:cheek"],"clue":["mitten"]},{"shot":31,"frame":[],"clue":["mitten:20"]},{"shot":32,"frame":["santa","deer"],"clue":["bale.c"]},{"shot":33,"frame":["santa","deer","girl","boy"],"clue":[]},{"shot":34,"frame":["girl","boy","santa:soft"],"clue":[]},{"shot":35,"frame":["girl","boy","mommy","santa!"],"clue":["sleigh.c"]},{"shot":36,"frame":["girl","boy","deer"],"clue":["collar"]},{"shot":37,"frame":["santa","girl","boy"],"clue":[]},{"shot":38,"frame":["girl","boy","santa:soft"],"clue":[]},{"shot":39,"frame":["santa","girl","boy","mommy"],"clue":[]},{"shot":40,"frame":["girl","boy","mommy","santa!"],"clue":["sleigh.c"]},{"shot":41,"frame":["santa!","deer","girl","boy","mommy"],"clue":["sleigh.c"]},{"shot":42,"frame":["girl:soft","boy:soft","mommy:soft","deer:edge"],"clue":["sleigh.c"]},{"shot":43,"frame":[],"clue":["sleigh.c:3"]},{"shot":44,"frame":["girl","boy","mommy"],"clue":["fir"]},{"shot":45,"frame":["girl:cheek"],"clue":["sleigh.c:3"],"fovMax":46},{"shot":46,"frame":["girl","boy","mommy"],"clue":[]},{"shot":47,"frame":["girl","boy","mommy"],"clue":["sleigh.c:3"],"until":{"sleigh":0.6},"fovMax":50},{"shot":48,"frame":["santa!"],"clue":["sleigh.c"]},{"shot":49,"frame":["girl","boy","mommy"],"clue":["fir"]},{"shot":50,"frame":["girl:soft","boy:soft","mommy:soft"],"clue":["village"]},{"shot":51,"frame":["girl","boy"],"clue":["presents","fir"]},{"shot":52,"frame":["girl","boy","mommy"],"clue":[]},{"shot":53,"frame":["girl","boy","mommy"],"clue":["fir","star"],"maxY":-0.1,"fovMax":50}]};
const E = window.__sceneEngine; const G = E.groups.find((x) => x.glow).glow; const A = G.actors; const D = G.deer.userData;
const V3 = E.camera.position.constructor; const V = (x = 0, y = 0, z = 0) => new V3(x, y, z);
const RCc = G.Raycaster; const mkRC = (o, d, n, f) => { const r = new RCc(o, d, n, f); r.camera = E.camera; return r; };
let MG = 0; const D2R = Math.PI / 180; const AS = 16 / 9; const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const set = G.set; const gy = (x, z) => set.terrainY(x, z);
const r2 = (x) => Math.round(x * 100) / 100;
// ---------- solids (double sided so a lens INSIDE a trunk is detected) ----------
const occ = [...(set.occluders || [])]; const firG = [set.little && set.little.group, ...(Array.isArray(set.firs) ? set.firs.map((f) => f.group) : [])].filter((o) => o && o.isObject3D);
const solids = [...occ, G.sleigh, set.sledge, set.presents, set.fence, ...firG].filter((o) => o && o.isObject3D);
const dbl = (o) => o.traverse((m) => { if (m.material) [].concat(m.material).forEach((q) => { q.side = 2; }); }); solids.forEach(dbl);
const occRay = [...occ, G.sleigh, ...firG];
const real = (h) => { let o = h.object; if (o.isSprite || o.isPoints || o.isLine) return false; const m = [].concat(o.material || [])[0]; if (m && (m.opacity < 0.4 || m.colorWrite === false || (m.transparent && m.depthWrite === false))) return false; for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const hitsOf = (rc, list) => rc.intersectObjects(list, true).filter(real);
const rayHit = (list, o, dir, near, far) => { if (far <= near) return false; const rc = mkRC(o, dir, near, far); return hitsOf(rc, list).length > 0; };
const objPts = (obj) => { obj.updateMatrixWorld(true); const pts = []; obj.traverse((m) => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(V(x, y, z).applyMatrix4(m.matrixWorld)); });
  if (!pts.length) return pts; const mn = V(1e9, 1e9, 1e9), mx = V(-1e9, -1e9, -1e9); pts.forEach((p) => { mn.min(p); mx.max(p); }); const o = []; for (const x of [mn.x, mx.x]) for (const y of [mn.y, mx.y]) for (const z of [mn.z, mx.z]) o.push(V(x, y, z)); return o; };
const centroid = (pts) => { const c = V(); pts.forEach((p) => c.add(p)); return c.multiplyScalar(1 / pts.length); };
const BOX = { boulder: set.boulder, drift: set.drift, pile: set.pile, bale: set.bale, sledge: set.sledge };
const boxCache = {}; const boxOf = (k) => (boxCache[k] ||= objPts(BOX[k]));
// ---------- camera model (same maths as Santa7.camera) ----------
const ease = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const mixv = (a, b, k) => V(...a).lerp(V(...(b || a)), k);
function camAtParams(c, start, u, D_) { const k = ease((u - (c.delay || 0)) / Math.max(0.1, (c.move || D_) - (c.delay || 0)));
  let pos = mixv(c.from, c.to, k); let look = mixv(c.look, c.look2, k);
  if (c.follow) { const f = G.followPoint(c.follow, start + u); pos = f.clone().add(mixv(c.from, c.to, k)); look = f.clone().add(mixv(c.look, c.look2, k)); }
  return { eye: pos, look, fov: c.fov + ((c.fov2 || c.fov) - c.fov) * k }; }
const basis = (cs) => { const f = cs.look.clone().sub(cs.eye).normalize(); const rt = f.clone().cross(V(0, 1, 0)).normalize(); const up = rt.clone().cross(f); return { f, rt, up, th: Math.tan(cs.fov * D2R / 2) }; };
const proj = (cs, bs, p) => { const rel = p.clone().sub(cs.eye); const z = rel.dot(bs.f); if (z < 0.05) return { x: 9, y: 9, z, d: rel.length() }; return { x: rel.dot(bs.rt) / (z * bs.th * AS), y: rel.dot(bs.up) / (z * bs.th), z, d: rel.length() }; };
// ---------- subjects at the current pose ----------
const FOOT = (n) => A[n].holder.getWorldPosition(V());
function pose(t) { E.renderAt(t); }
function headOf(n) { const P = A[n]; return { p: P.headPoint(), r: P.m?.headR || 0.1 * P.H, vis: P.holder.visible, H: P.H, feet: FOOT(n) }; }
function snapshot() { // all world facts of the current pose
  const S = {}; for (const n of ['girl', 'boy', 'mommy', 'santa']) S[n] = headOf(n);
  const dh = D.head.getWorldPosition(V()); S.deer = { p: dh, r: 0.19, vis: true }; S.collar = { p: D.bells[1].getWorldPosition(V()), r: 0.05 };
  const mp = [G.mittens.l, G.mittens.r].map((m) => m.getWorldPosition(V())); const mi = mp[0].y >= mp[1].y ? 0 : 1; S.mitten = { p: mp[mi], vis: G.mittens.l.visible };
  S.sleighPts = objPts(G.sleigh); S.sleighC = G.sleigh.localToWorld(V(0, 0.5, 0)); S.sleighPos = G.sleigh.position.clone();
  const sg = S.santa; S.santaExposed = sg.vis && ['girl', 'boy', 'mommy'].some((n) => { const o = S[n].p; const d = sg.p.clone().sub(o); const L = d.length(); return !rayHit(occ, o, d.normalize(), 0.2, L - 0.2); });
  return S; }
const sp = set.spots;
function resolve(tok, S, tNow) { // -> {key, pts, r, kind:'head'|'full'|'c'|'cheek'|'soft', need, ray, minPct}
  const [name, arg] = tok.split(':'); const kind = tok.includes('.c') ? 'c' : undefined; const nm = name.replace('.c', '');
  if (['girl', 'boy', 'mommy'].includes(nm)) return { key: nm, pts: [S[nm].p], r: S[nm].r, kind: arg === 'cheek' ? 'cheek' : arg === 'soft' ? 'soft' : 'head', need: S[nm].vis, ray: arg !== 'cheek' && arg !== 'soft' && arg !== 'noray' };
  if (nm === 'santa!') return { key: 'santa!', pts: [S.santa.p], r: 0, kind: 'soft', need: S.santa.vis, ray: false };
  if (nm === 'santa') return { key: 'santa', pts: [S.santa.p], r: S.santa.r, kind: arg === 'soft' ? 'soft' : 'head', need: S.santaExposed, ray: arg !== 'soft' };
  if (nm === 'santaFeet') return { key: 'santaFeet', pts: [S.santa.p, S.santa.feet.clone().add(V(0, 0.08, 0))], r: 0, kind: 'full', need: S.santaExposed, ray: false };
  if (nm === 'deer') return { key: 'deer', pts: [S.deer.p], r: S.deer.r, kind: arg === 'edge' ? 'soft' : 'head', need: true, ray: arg !== 'edge' && arg !== 'noray' };
  if (nm === 'collar') return { key: 'collar', pts: [S.collar.p], r: 0.05, kind: 'full', need: true, ray: false, minPct: 3 };
  if (nm === 'mitten') return { key: 'mitten', pts: [S.mitten.p], r: 0.09, kind: 'full', need: S.mitten.vis && S.mitten.p.y > 1.2, ray: false, minPct: arg ? +arg : 8 };
  if (nm === 'sleigh') return { key: 'sleigh', pts: kind ? [S.sleighC] : S.sleighPts, r: 0, kind: 'c', need: true, ray: false, minPct: arg ? +arg : 0, ptsAll: S.sleighPts };
  if (BOX[nm]) return { key: nm, pts: kind === 'c' ? [centroid(boxOf(nm))] : boxOf(nm), r: 0, kind: kind || 'full', need: true, ray: false };
  if (nm === 'prints') { const n = +arg; return { key: 'prints', pts: sp.prints.slice(0, n).map(([x, z]) => V(x, gy(x, z) + 0.03, z)), r: 0, kind: 'full', need: true, ray: false }; }
  if (nm === 'printsNear') { const g = S.girl.p; const l = sp.prints.map(([x, z]) => V(x, gy(x, z) + 0.03, z)).sort((a, b) => a.distanceToSquared(g) - b.distanceToSquared(g)).slice(0, +arg); return { key: 'printsNear', pts: l, r: 0, kind: 'full', need: true, ray: false }; }
  if (nm === 'fir') return { key: 'fir', pts: [V(sp.fir[0], 1.5, sp.fir[1])], r: 0, kind: 'full', need: true, ray: false };
  if (nm === 'presents') return { key: 'presents', pts: [V(sp.presentRed[0], 0.3, sp.presentRed[1]), V(sp.presentTeal[0], 0.3, sp.presentTeal[1])], r: 0, kind: 'full', need: true, ray: false };
  if (nm === 'village') return { key: 'village', pts: sp.village.map(([x, h, z]) => V(x, h + 1.6, z)), r: 0, kind: 'soft', need: true, ray: false };
  if (nm === 'star') return { key: 'star', pts: [V(0, 1.5, -6).addScaledVector(V(...sp.starDir), 85)], r: 0, kind: 'full', need: true, ray: false };
  throw new Error('unknown subject ' + tok); }
// ---------- actor bodies as ray blockers: head sphere + vertical capsule ----------
const CAPR = { girl: 0.13, boy: 0.12, mommy: 0.15, santa: 0.24 };
const segSeg = (p1, q1, p2, q2) => { const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2); const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r); const c = d1.dot(r), b = d1.dot(d2); const den = a * e - b * b; let sN = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0; let tN = (b * sN + f) / e; if (tN < 0) { tN = 0; sN = clamp(-c / a, 0, 1); } else if (tN > 1) { tN = 1; sN = clamp((b - c) / a, 0, 1); } return p1.clone().addScaledVector(d1, sN).distanceTo(p2.clone().addScaledVector(d2, tN)); };
function actorBlocks(eye, target, S, skip) { const q = target.clone().sub(eye); const L = q.length(); const end = eye.clone().addScaledVector(q.normalize(), Math.max(0, L - 0.15));
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { if (n === skip || !S[n].vis) continue; const hs = S[n]; const top = hs.p.clone(); top.y -= hs.r * 0.9; const bot = hs.feet.clone(); bot.y += 0.08;
    if (segSeg(eye, end, top, bot) < CAPR[n]) return n; if (segSeg(eye, end, hs.p, hs.p) < hs.r * 0.95) return n; }
  if (skip !== 'deer') { if (segSeg(eye, end, S.deer.p, S.deer.p) < S.deer.r * 0.9) return 'deer'; }
  return null; }
// ---------- evaluation of one camera state against the resolved subjects of one sample ----------
const over = (v, lo, hi) => Math.max(0, lo - v, v - hi);
function frameEval(cs, items, opts) { const bs = basis(cs); const rows = []; let viol = 0;
  for (const it of items) { if (!it.need) { rows.push({ k: it.key, skip: 1 }); continue; }
    const P = it.pts.map((p) => proj(cs, bs, p)); const d = P.reduce((s, q) => s + q.d, 0) / P.length; let ex = 0; let nd; let out = false;
    if (P.some((q) => q.z < 0.05)) { ex = 9; out = true; }
    else if (it.kind === 'head') { const p = P[0]; const ry = it.r / (p.z * bs.th), rx = ry / AS; ex = over(p.x - rx, -0.88 + MG, 0.88 - MG) + over(p.x + rx, -0.88 + MG, 0.88 - MG) + over(p.y - ry, -0.62 + MG, 0.88 - MG) + over(p.y + ry, -0.62 + MG, 0.88 - MG) + (it.maxY != null ? over(p.y + ry, -9, it.maxY - MG) : 0); nd = [p.x, p.y, ry]; }
    else if (it.kind === 'cheek') { const p = P[0]; const ry = it.r / (p.z * bs.th); ex = over(Math.abs(p.x), 0.3 + MG, 1.15 - MG) + over(p.y, -0.95 + MG, 0.95 - MG) + over(ry, 0, 0.45 - MG); nd = [p.x, p.y, 0]; }
    else if (it.kind === 'soft') { ex = P.reduce((s, q) => s + over(q.x, -0.97 + MG, 0.97 - MG) + over(q.y, -0.97 + MG, 0.97 - MG), 0) / P.length; nd = [P[0].x, P[0].y, 0]; }
    else if (it.kind === 'c') { const c = P.length === 1 ? P[0] : { x: P.reduce((s, q) => s + q.x, 0) / P.length, y: P.reduce((s, q) => s + q.y, 0) / P.length }; ex = over(c.x, -0.9 + MG, 0.9 - MG) + over(c.y, -0.9 + MG, 0.9 - MG); nd = [c.x, c.y, 0]; }
    else { const rr = it.r ? it.r / (P[0].z * bs.th) : 0; ex = P.reduce((s, q) => s + over(q.x, -0.95 + MG + rr / AS, 0.95 - MG - rr / AS) + over(q.y, -0.95 + MG + rr, 0.95 - MG - rr), 0); nd = [P.reduce((s, q) => s + q.x, 0) / P.length, P.reduce((s, q) => s + q.y, 0) / P.length, 0]; }
    let pct = null; const allP = (it.ptsAll ? it.ptsAll.map((p) => proj(cs, bs, p)) : P); if (allP.length > 1 || it.r) { const xs = allP.map((q) => q.x), ys = allP.map((q) => q.y); const rr = it.r ? it.r / (allP[0].z * bs.th) : 0; pct = Math.max((Math.max(...xs) - Math.min(...xs)) / 2 + rr / AS, (Math.max(...ys) - Math.min(...ys)) / 2 + rr) * 100; }
    if (it.minPct && pct != null && pct < it.minPct) ex += 0.2 + (it.minPct - pct) / 50;
    viol += ex; rows.push({ k: it.key, ndc: nd && nd.map(r2), ex: r2(ex), d: r2(d), pct: pct == null ? null : r2(pct) }); }
  return { viol, rows }; }
// heavy checks at the current pose: rays to heads, lens vs solids/terrain/heads, head overlaps
const trunkBoxes = occ.filter((o) => /birch/.test(o.name || '')).map((o) => { const p = objPts(o); const mn = V(1e9, 1e9, 1e9), mx = V(-1e9, -1e9, -1e9); p.forEach((q) => { mn.min(q); mx.max(q); }); return { mn, mx }; });
const trunkDist = (e) => { let m = 9; for (const b of trunkBoxes) { const dx = Math.max(b.mn.x - e.x, 0, e.x - b.mx.x), dy = Math.max(b.mn.y - e.y, 0, e.y - b.mx.y), dz = Math.max(b.mn.z - e.z, 0, e.z - b.mx.z); m = Math.min(m, Math.hypot(dx, dy, dz)); } return m; };
const FAN = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) FAN.push(V(x, y, z).normalize());
function heavyEval(cs, items, S, withFan = true) { let viol = 0; const info = { hidden: [], blocked: [], covered: [], lensMin: 9, headMin: 9, fg: 0 }; const eye = cs.eye; const need = new Set(); let dMin = 99;
  for (const it of items) { if (!it.need) continue; need.add(it.key.replace('santa!', 'santa')); const c0 = it.pts.length > 1 ? centroid(it.pts) : it.pts[0]; dMin = Math.min(dMin, eye.distanceTo(c0));
    if (it.ray) { const p = it.pts[0]; const d = p.clone().sub(eye); const L = d.length(); if (rayHit(occRay, eye, d.normalize(), 0.05, L - 0.12 - it.r * 0.5)) { viol += 1; info.hidden.push(it.key); } }
    if (it.kind === 'head' || it.kind === 'full' || it.kind === 'c') { const tg = it.pts.length > 1 ? centroid(it.pts) : it.pts[0]; const hb = actorBlocks(eye, tg, S, ['girl', 'boy', 'mommy', 'santa', 'deer'].includes(it.key) ? it.key : null); if (hb && it.kind === 'head') { viol += 1; info.blocked.push(it.key + '<' + hb); } else if (hb && ['collar', 'mitten', 'sleigh'].includes(it.key) && !(it.key === 'sleigh' && hb === 'santa')) { viol += 0.6; info.covered.push(it.key + '<' + hb); } } }
  // an actor that is not a subject must not sit in the lens (>= 1.0 m from its head surface)
  const bsI = basis(cs); const inFr = (p) => { const q = proj(cs, bsI, p); return q.z > 0.05 && Math.abs(q.x) < 1.25 && Math.abs(q.y) < 1.25; };
  for (const n of ['girl', 'boy', 'mommy', 'santa']) if (S[n].vis && !need.has(n) && inFr(S[n].p)) { const d = eye.distanceTo(S[n].p) - S[n].r; if (d < 1.0) viol += (1.0 - d) * 2; }
  for (const n of ['girl', 'boy', 'mommy', 'santa']) if (S[n].vis && !need.has(n)) { const top = S[n].p.clone(); top.y -= S[n].r * 0.9; const bot = S[n].feet.clone(); bot.y += 0.08; const mid = top.clone().add(bot).multiplyScalar(0.5); const q = proj(cs, bsI, mid); if (q.z > 0.05 && Math.abs(q.x) < 1.4) { const d = segSeg(eye, eye, top, bot) - CAPR[n]; if (d < 0.9) viol += (0.9 - d) * 2; } }
  { const d = eye.distanceTo(S.deer.p) - S.deer.r; if (!need.has('deer') && d < 1.3 && inFr(S.deer.p)) viol += (1.3 - d) * 2; }
  { // foreground coverage by solids nearer than 75% of the nearest subject (trunks, firs, drift in the lens): <= 12% of the frame
    const bs = basis(cs); let hit = 0, tot = 0; for (let ix = -3; ix <= 3; ix++) for (let iy = -1; iy <= 2; iy++) { const x = ix * 0.28, y = iy * 0.4 - 0.1; const dir = bs.f.clone().addScaledVector(bs.rt, x * bs.th * AS).addScaledVector(bs.up, y * bs.th).normalize(); tot++; const rc = mkRC(eye, dir, 0.02, Math.max(0.5, dMin * 0.75)); if (hitsOf(rc, occRay).length) hit++; }
    info.fg = hit / tot; if (info.fg > 0.12) viol += (info.fg - 0.12) * 6; }
  const ty = eye.y - gy(eye.x, eye.z); info.lensMin = ty; if (ty < 0.5) viol += (0.5 - ty) * 4;
  { const td = trunkDist(eye); info.lensMin = Math.min(info.lensMin, td); if (td < 0.5) viol += (0.5 - td) * 4 + 0.3; }
  if (withFan) { for (const dd of FAN) { const rc = mkRC(eye, dd, 0.001, 0.5); const h = hitsOf(rc, solids); if (h.length) { const dist = h[0].distance; info.lensMin = Math.min(info.lensMin, dist); viol += (0.5 - dist) * 4 + 0.3; break; } } }
  for (const n of ['girl', 'boy', 'mommy', 'santa']) if (S[n].vis) { const d = eye.distanceTo(S[n].p) - S[n].r; info.headMin = Math.min(info.headMin, d); if (d < 0.6) viol += (0.6 - d) * 4 + 0.3; }
  { const d = eye.distanceTo(S.deer.p) - S.deer.r; info.headMin = Math.min(info.headMin, d); if (d < 0.6) viol += (0.6 - d) * 4 + 0.3; }
  info.fov = cs.fov; if (cs.fov > 50) viol += 1; info.hidden.push(...info.blocked);
  return { viol, info }; }
function overlaps(cs, items) { const bs = basis(cs); const hs = items.filter((i) => i.need && i.kind === 'head').map((i) => ({ k: i.key, p: proj(cs, bs, i.pts[0]), r: i.r })); const o = [];
  for (let a = 0; a < hs.length; a++) for (let b = a + 1; b < hs.length; b++) { const A_ = hs[a], B_ = hs[b]; const ra = A_.r / (A_.p.z * bs.th), rb = B_.r / (B_.p.z * bs.th); const dx = (A_.p.x - B_.p.x) * AS, dy = A_.p.y - B_.p.y; if (Math.hypot(dx, dy) < ra + rb) o.push(A_.k + '/' + B_.k); } return o; }
const headRy = (cs, items) => { const bs = basis(cs); const h = items.filter((i) => i.need && i.kind === 'head'); if (!h.length) return null; return h.reduce((s, i) => { const q = proj(cs, bs, i.pts[0]); return s + i.r / (q.z * bs.th); }, 0) / h.length; };
const headMeanY = (cs, items) => { const bs = basis(cs); const h = items.filter((i) => i.need && i.kind === 'head'); if (!h.length) return null; return h.reduce((s, i) => s + proj(cs, bs, i.pts[0]).y, 0) / h.length; };
const times = E.times; const FR5 = [0.1, 0.3, 0.5, 0.7, 0.9]; const FR7 = [0.03, 0.15, 0.27, 0.39, 0.5, 0.61, 0.73, 0.85, 0.97];
const mustFor = (n) => IN.must.find((m) => m.shot === n) || { shot: n, frame: [], clue: [] };
const tokensOf = (m) => [...m.frame, ...(m.clue || [])];
const resolveAll = (m, S, t, frac) => tokensOf(m).map((tk) => { const it = resolve(tk, S, t); if (m.maxY != null) it.maxY = m.maxY; if (m.until && m.until[it.key] != null && frac > m.until[it.key]) it.need = false; return it; });

// ================= PROBE: real engine camera =================
function probe() {
  const rows = []; const sungGirl = IN.singerShots || [];
  times.forEach((tm, k) => { const n = k + 1; const m = mustFor(n); const row = { shot: n, t0: +tm.start.toFixed(2), t1: +tm.end.toFixed(2), s: [], fails: [] }; const len = tm.end - tm.start;
    for (const f of FR5) { const t = tm.start + len * f; pose(t); E.camera.updateMatrixWorld(true); const eye = E.camera.position.clone(); const fw = V(0, 0, -1).applyQuaternion(E.camera.quaternion);
      const cs = { eye, look: eye.clone().add(fw), fov: E.camera.fov }; const S = snapshot(); const items = resolveAll(m, S, t, f);
      const fe = frameEval(cs, items); const he = heavyEval(cs, items, S); const ov = overlaps(cs, items);
      const girlFace = (() => { const gh = A.girl.b?.head; if (!gh) return null; const q = gh.getWorldQuaternion(E.camera.quaternion.clone()); const fwd = V(0, 0, 1).applyQuaternion(q); const to = eye.clone().sub(S.girl.p).normalize(); return Math.round(Math.acos(clamp(fwd.dot(to), -1, 1)) / D2R); })();
      const sm = { t: +t.toFixed(2), eye: eye.toArray().map(r2), fov: r2(cs.fov), rows: fe.rows, ex: r2(fe.viol), hidden: he.info.hidden, covered: he.info.covered, fg: r2(he.info.fg), lens: r2(he.info.lensMin), headMin: r2(he.info.headMin), overlap: ov, girlFace,
        heads: { girl: S.girl.p.toArray().map(r2), boy: S.boy.p.toArray().map(r2), mommy: S.mommy.p.toArray().map(r2), santa: S.santa.p.toArray().map(r2), santaUp: +S.santaExposed, deer: S.deer.p.toArray().map(r2), collar: S.collar.p.toArray().map(r2), mitten: S.mitten.p.toArray().map(r2), sleigh: S.sleighPos.toArray().map(r2) } };
      row.s.push(sm); if (fe.viol > 0.001) row.fails.push(`FRAME@${sm.t}: ` + fe.rows.filter((r) => r.ex > 0.001).map((r) => r.k + ' ' + r.ex).join(',')); if (he.info.hidden.length) row.fails.push(`HIDDEN@${sm.t}: ` + he.info.hidden); if (he.info.covered.length) row.fails.push(`COVERED@${sm.t}: ` + he.info.covered); if (he.info.fg > 0.15) row.fails.push(`FG@${sm.t}:${r2(he.info.fg)}`); if (he.info.lensMin < 0.45) row.fails.push(`LENS@${sm.t}:${r2(he.info.lensMin)}`); if (he.info.headMin < 0.55) row.fails.push(`HEADDIST@${sm.t}:${r2(he.info.headMin)}`); if (cs.fov > 50) row.fails.push('FOV'); }
    // lens clearance along the path every 0.25 s (real camera)
    let lm = 9; for (let u = 0; u <= len + 1e-6; u += 0.25) { pose(tm.start + Math.min(u, len - 0.001)); const eye = E.camera.position; let c = Math.min(eye.y - gy(eye.x, eye.z), trunkDist(eye)); for (const dd of FAN) { const rc = mkRC(eye, dd, 0.001, 0.6); const h = hitsOf(rc, solids); if (h.length) c = Math.min(c, h[0].distance); } lm = Math.min(lm, c); }
    row.lensPath = r2(lm); if (lm < 0.45) row.fails.push('LENSPATH:' + r2(lm));
    rows.push(row); });
  return { mode: 'probe', rows }; }

// ================= SOLVE =================
const FAMMAX = { W: 46, T: 40, S: 30, K: 38, I: 32, G: 38, L: 46 };
function solve() { MG = 0.04;
  const out = {}; const only = IN.only;
  times.forEach((tm, k) => { const n = k + 1; if (only && !only.includes(n)) return; const base = IN.cams[k]; const m = mustFor(n); const toks = tokensOf(m); const len = tm.end - tm.start;
    if (!toks.length) { out[n] = { override: null, note: 'no must-frame subjects' }; return; }
    const us = FR7.map((f) => len * f); const snaps = []; const itemsL = [];
    us.forEach((u) => { pose(tm.start + u); const S = snapshot(); snaps.push(S); itemsL.push(resolveAll(m, S, tm.start + u, u / len)); });
    // aim points: centroid of the needed subjects (heads and clue points) per half of the shot
    const cen = (idxs) => { const c = V(); let w = 0; idxs.forEach((i) => itemsL[i].forEach((it) => { if (!it.need || it.kind === 'cheek' || it.key === 'star') return; const pts = it.pts; const wt = it.kind === 'head' ? 2 : 1; pts.forEach((p) => { c.add(p.clone().multiplyScalar(wt / pts.length)); w += wt / pts.length; }); })); return w ? c.multiplyScalar(1 / w) : null; };
    const cAll = cen([0, 1, 2, 3, 4, 5, 6, 7, 8]); const cA = cen([0, 1, 2, 3]); const cB = cen([5, 6, 7, 8]);
    const moving = !!(base.to || base.look2); const fam = base.family || 'T'; const fovMax = Math.min(50, Math.max(base.fov, m.fovMax || FAMMAX[fam] || 40)); const fovMin = Math.max(10, base.fov * 0.8);
    const followP = (u) => (base.follow ? G.followPoint(base.follow, tm.start + u) : V());
    const ang0 = angPlan(base, tm.start, len);
    const mk = (par) => { const ly = par.ly || 0; // build params from a candidate {aim, fov, s, lat, dy}
      const c = { ...base, fov: par.fov }; delete c.fov2; const fp0 = base.follow ? followP(0) : V(), fp1 = base.follow ? followP(len) : V();
      const aimA = par.aim === 'plan' || !cAll ? null : (cA || cAll), aimB = par.aim === 'plan' || !cAll ? null : (cB || cAll);
      const rel = (p, f) => (base.follow ? p.clone().sub(f) : p.clone());
      const eye0 = V(...base.from), eye1 = V(...(base.to || base.from)); const look0 = aimA ? rel(aimA, fp0).add(V(0, ly, 0)) : V(...base.look); const look1 = aimB ? rel(aimB, fp1).add(V(0, ly, 0)) : V(...(base.look2 || base.look));
      const sameLook = !!aimA && look0.distanceTo(look1) < 0.12 && !base.look2 && !base.to; const lk0 = sameLook ? rel(cAll || aimA, fp0).add(V(0, ly, 0)) : look0; const lk1 = sameLook ? lk0 : look1;
      const dir = (e, l) => { const d = l.clone().sub(e); d.y = 0; return d.lengthSq() < 1e-6 ? V(0, 0, -1) : d.normalize(); };
      const ap = (e, l, fpv) => { const ee = e.clone(); const d3 = l.clone().sub(ee); const hd = dir(ee, l); const lat = V(-hd.z, 0, hd.x).multiplyScalar(par.lat); const baseEye = base.follow ? ee : ee; const back = ee.clone().addScaledVector(d3.normalize(), -par.b).add(lat); back.y += par.dy; return back; };
      c.from = ap(eye0, lk0).toArray(); c.look = lk0.toArray(); if (base.to || par.moveEyeToo) c.to = ap(eye1, lk1).toArray(); else delete c.to; if (base.look2 || lk1.distanceTo(lk0) > 0.05) c.look2 = lk1.toArray(); else delete c.look2;
      if (!base.to && c.look2 && !base.look2 && base.move == null) { c.move = len; c.delay = 0; }
      return c; };
    // eye-height band: +-0.3 m around the plan, never under the terrain + 0.45
    const cands = []; const fovs = []; for (let f = base.fov; f <= fovMax + 1e-6; f += 2) fovs.push(f); for (let f = base.fov - 2; f >= fovMin; f -= 2) fovs.push(f);
    const Bs = [0, 0.15, 0.3, 0.5, 0.75, 1, 1.4, 1.9, 2.5, 3.3, 4.5, 6, 8, -0.15, -0.3, -0.5, -0.8, -1.2, -2, -3, -4.5]; const lats = []; for (let l = -5.5; l <= 5.5001; l += 0.15) lats.push(+l.toFixed(2)); const dys = [0, 0.12, 0.25, -0.12, -0.25];
    const LYS = m.maxY != null ? [0, 1, 2, 3, 4.5, 6, 8, 10] : [0];
    for (const aim of ['centroid', 'plan']) for (const ly of (aim === 'centroid' ? LYS : [0])) for (const fov of fovs) for (const b of Bs) for (const lat of lats) for (const dy of dys) {
      const cost = (aim === 'plan' ? 0 : 1.0) + Math.abs(fov - base.fov) * 0.12 + Math.abs(b) * 0.8 + Math.abs(lat) * 0.9 + Math.abs(dy) * 2.5; cands.push({ aim, ly, fov, b, lat, dy, cost: cost + ly * 0.15 }); }
    cands.sort((a, b) => a.cost - b.cost);
    const nominal = (par) => { const c = mk(par); return c; };
    const camsFor = (c) => us.map((u) => camAtParams(c, tm.start, u, len));
    // stage 1: frame constraints only
    const feas = []; let best = null; let cnt = 0; const lim = 60000;
    for (const par of cands) { if (cnt++ > lim && feas.length) break; const c = mk(par); if (c.from.some(Number.isNaN)) continue; if (c.from[1] + 0 < 0.3) continue; const cams = camsFor(c); let ex = 0; for (let i = 0; i < us.length; i++) ex += frameEval(cams[i], itemsL[i]).viol;
      const ay = Math.min(...[c.from, c.to || c.from].map((e) => e[1] - gy(e[0], e[2]))); if (ay < 0.5) continue;
      if (ex < 0.0005) { let soft = 0; for (let i = 0; i < us.length; i++) { soft += overlaps(cams[i], itemsL[i]).length * 0.5 / us.length; const hy = headMeanY(cams[i], itemsL[i]); if (hy != null) soft += Math.abs(hy - 0.2) * 0.6 / us.length; const ry = headRy(cams[i], itemsL[i]); if (ry != null && fam !== 'W') soft += Math.max(0, 0.07 - ry) * 10 / us.length; }
        feas.push({ par, c, cost: par.cost + soft + angPen(c, tm.start, len, ang0, fam) }); if (feas.length >= 4000) break; } else if (!feas.length && (!best || ex < best.ex)) best = { par, c, ex, cost: par.cost }; }
    // stage 2: heavy checks on the cheapest frame-feasible candidates (rays, lens, heads)
    let pool = feas.length ? feas : (best ? [best] : []); pool.sort((a, b) => a.cost - b.cost); let pick = null; let tried = 0;
    const stride = Math.max(1, Math.ceil((pool.length - 80) / 180)); const order = pool.slice(0, 80).concat(pool.slice(80).filter((_, i) => i % stride === 0));
    for (const cd of order) { if (tried++ > 260) break; let hv = 0; const cams = camsFor(cd.c); for (let i = 0; i < us.length; i++) { pose(tm.start + us[i]); const he_ = heavyEval(cams[i], itemsL[i], snaps[i], false); hv += he_.viol; if (he_.viol > 0) (cd.hi ||= []).push({ u: r2(us[i]), h: he_.info.hidden.join('+'), cv: he_.info.covered.join('+'), fg: r2(he_.info.fg), lens: r2(he_.info.lensMin), hd: r2(he_.info.headMin) }); }
      // lens along the path (static solids) with the full fan at the end points of the move
      const pe = [cd.c.from, cd.c.to || cd.c.from]; for (const e of pe) { const td = trunkDist(V(...e)); if (td < 0.5) hv += (0.5 - td) * 4 + 0.3; } for (const e of pe) for (const dd of FAN) { const rc = mkRC(V(...e), dd, 0.001, 0.5); const h = hitsOf(rc, solids); if (h.length) { hv += (0.45 - h[0].distance) * 4 + 0.3; break; } }
      const tot = hv * 10 + cd.cost; cd.hv = hv; cd.tot = tot; if (!pick || tot < pick.tot) pick = cd; if (hv === 0) { pick = cd; break; } }
    if (!pick) { out[n] = { override: null, note: 'no candidate' }; return; }
    const c = pick.c; const ov = { from: c.from.map(r2), look: c.look.map(r2), fov: c.fov }; if (c.to) ov.to = c.to.map(r2); if (c.look2) ov.look2 = c.look2.map(r2); if (c.move != null && c.move !== base.move) { ov.move = c.move; ov.delay = c.delay || 0; }
    const same = JSON.stringify(ov.from) === JSON.stringify(base.from.map(r2)) && JSON.stringify(ov.look) === JSON.stringify(base.look.map(r2)) && ov.fov === base.fov && JSON.stringify(ov.to || null) === JSON.stringify(base.to ? base.to.map(r2) : null) && JSON.stringify(ov.look2 || null) === JSON.stringify(base.look2 ? base.look2.map(r2) : null);
    const whyC = camsFor(pick.c); const why = {}; for (let i = 0; i < us.length; i++) { const fe = frameEval(whyC[i], itemsL[i]); fe.rows.forEach((r) => { if (r.ex > 0.001) why[r.k] = (why[r.k] || '') + `${r.ex}${r.pct != null ? '(pct' + r.pct + ')' : ''} `; }); }
    out[n] = { override: same ? null : ov, why, hi: pick.hi && pick.hi.slice(0, 3), par: pick.par, frameFeasible: feas.length > 0, heavyViol: r2(pick.hv ?? -1), tried: cnt }; });
  return { mode: 'solve', out }; }
const angOf = (c, start, len) => { let mx = 0; if (!(c.to || c.look2) || c.follow) return 0; let prev = null; const t0 = c.delay || 0; for (let u = t0; u <= Math.min(len, t0 + (c.move || len)) + 1e-9; u += 0.1) { const cs = camAtParams(c, start, u, len); const d = cs.look.clone().sub(cs.eye).normalize(); if (prev) mx = Math.max(mx, Math.acos(clamp(prev.dot(d), -1, 1)) / D2R / 0.1); prev = d; } return mx; };
function angPlan(c, start, len) { return angOf(c, start, len); }
function angPen(c, start, len, ang0, fam) { const a = angOf(c, start, len); const lim = Math.max(fam === 'S' ? 4 : 8, ang0 * 1.05); return a > lim ? 1000 + a : a * 0.01; }
return IN.mode === 'solve' ? solve() : probe();
})()
