
// ================= END CARD TEST (appended to a snapshot of the brand stage; nothing permanent) =================
const W = 1920; const H = 1080; // layout units; every frame is drawn natively at the requested size
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const NAVY = '#23305F'; const SUB = '#C92D6B';
cuter();

// ---------- waving arm: upper arm, forearm and a paw whose pink pads face the viewer ----------
const arm = (() => {
  const fur = soft(P.pipBlue); const gold = soft(P.gold); const pad = soft(P.blush, { sheen: 0.2 });
  const tube = new THREE.CylinderGeometry(0.74, 1, 1, 32, 1, true);
  const upper = mesh(tube, fur, scene); const lower = mesh(tube, fur, scene);
  const shoulder = mesh(ball, fur, scene); const elbow = mesh(ball, fur, scene);
  const hand = new THREE.Group(); scene.add(hand);
  mesh(ball, gold, hand, [0, 0.2, 0], [0.31, 0.34, 0.2]);
  for (const [x, y] of [[-0.2, 0.45], [0, 0.53], [0.2, 0.45]]) { mesh(ball, gold, hand, [x, y, 0], [0.125, 0.14, 0.14]); mesh(ball, pad, hand, [x * 1.02, y + 0.005, 0.122], [0.06, 0.068, 0.028]); }
  mesh(ball, pad, hand, [0, 0.14, 0.185], [0.15, 0.125, 0.04]);
  const up = new THREE.Vector3(0, 1, 0);
  const span = (m, a, b, r) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); m.scale.set(r, d.length(), r); };
  return {
    parts: [upper, lower, shoulder, elbow, hand],
    /** raise 0..1, swing = forearm angle from upright (radians, outward positive) */
    set(raise, swing) {
      const on = raise > 0.01; for (const q of this.parts) q.visible = on; if (!on) return null;
      const S = new THREE.Vector3(0.9, -2.0, 0.5);
      const E = new THREE.Vector3(1.4, -2.7, 0.65).lerp(new THREE.Vector3(1.95, -1.62, 0.72), raise);
      const angle = 2.2 * (1 - raise) + swing * raise; // forearm turns from hanging to upright
      const F = E.clone().add(new THREE.Vector3(Math.sin(angle) * 0.9, Math.cos(angle) * 0.9, 0.05));
      span(upper, S, E, 0.36); span(lower, E, F, 0.34);
      shoulder.position.copy(S); shoulder.scale.setScalar(0.36); elbow.position.copy(E); elbow.scale.setScalar(0.36);
      hand.position.copy(F); hand.rotation.z = -angle - swing * 0.25; // wrist follows, a little ahead of the forearm
      return F.clone().add(new THREE.Vector3(0, 0.25, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), hand.rotation.z));
    },
  };
})();

let clearance = Infinity; // smallest gap seen between the waving paw and the head (world units)
function endPose(t, at = [[2.5, 1.0], [-2.55, 0.5]]) {
  pose(null); cuter();
  const rise1 = ease(0.1, 0.55, t); const rise2 = back(0.6, 1.25, t);
  pip.pip.position.y = -5.0 + 2.6 * rise1 + 2.24 * rise2;
  const bye = ease(4.35, 4.6, t);
  const blink = bump(1.75, 0.065, t) + bump(3.3, 0.065, t);
  const closed = blink > 0.5 || bye > 0.5;
  for (const e of pip.eyes) { e.visible = !closed; e.scale.y = e.userData.k * Math.max(0.09, 1 - Math.min(1, blink) * 0.93); }
  for (const a of pip.arcs) { a.visible = closed; a.userData.brow.position.y = (a.userData.up || 0) + 0.04 * bye + 0.04 * bump(1.35, 0.3, t); }
  pip.head.rotation.set(0.1 * (1 - ease(0.7, 1.4, t)), 0, -0.035 * ease(1.4, 2.0, t) + 0.012 * Math.sin(t * 2.1) + 0.085 * bye);
  pip.head.position.y = t > 1.3 ? 0.012 * Math.sin((t - 1.3) * 2.4) : 0;
  const lag = 0.18 * (1 - rise2) * rise1;
  pip.earL.rotation.z = lag * 0.8 + 0.025 * Math.sin(t * 2.3) + 0.09 * bump(2.5, 0.12, t);
  pip.earR.rotation.z = -lag - 0.02 * Math.sin(t * 2.0 + 1) - 0.1 * bump(3.85, 0.12, t);
  const raise = ease(1.35, 1.9, t);
  // slow wave: about one cycle a second, eased in
  const swing = 0.26 + 0.27 * Math.sin((t - 1.9) * Math.PI * 2 * 0.95) * ease(1.7, 2.1, t);
  const tip = arm.set(raise, swing);
  pip.paws.forEach((paw, i) => { const h = paw.userData.home; const k = back(0.95 + i * 0.1, 1.35 + i * 0.1, t); paw.position.set(h.x, h.y - (1 - k) * 1.5, h.z - 0.75 * (1 - Math.min(1, k))); paw.visible = i === 0 && t > 0.95; /* the golden paw comes up once, as the waving arm */ });
  if (tip && raise > 0.95) {
    // head surface as an ellipsoid (scale 1.12, cheeks included)
    const dx = tip.x; const dy = tip.y - (pip.pip.position.y - 0.04); const q = Math.hypot(dx / 1.52, dy / 1.17);
    clearance = Math.min(clearance, Math.hypot(dx, dy) * (1 - 1 / q) - 0.34);
  }
  notes.forEach((n, i) => { const start = 1.2 + i * 0.3; const k = back(start, start + 0.5, t); n.visible = k > 0.01; n.scale.setScalar(Math.max(0.001, k) * 0.9); n.position.x = at[i][0]; n.position.y = at[i][1] + 0.07 * Math.sin(t * 2 + i * 3); });
}

// ---------- painted world (drawn in layout units) ----------
const cloud = (x, cx, cy, s, a = 0.95) => { x.save(); x.globalAlpha = a; x.filter = `blur(${2 * x.getTransform().a}px)`; x.fillStyle = '#FFFFFF'; x.beginPath(); for (const [dx, dy, r] of [[-95, 14, 48], [-40, -12, 68], [35, -22, 80], [100, 6, 56], [20, 22, 62], [-45, 24, 52]]) { x.moveTo(cx + (dx + r) * s, cy + dy * s); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); } x.fill(); x.restore(); };
function ridge(x, top, amp, ph, c1, c2, blur = 0, rim = null) {
  const y = (u) => top + Math.sin(u / 290 + ph) * amp + Math.sin(u / 117 + ph * 2.3) * amp * 0.3;
  x.save(); if (blur) x.filter = `blur(${blur * x.getTransform().a}px)`;
  const g = x.createLinearGradient(0, top - amp, 0, top + 330); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g;
  x.beginPath(); x.moveTo(-40, H + 40); for (let u = -40; u <= W + 40; u += 16) x.lineTo(u, y(u)); x.lineTo(W + 40, H + 40); x.fill();
  if (rim) { x.strokeStyle = rim; x.lineWidth = 5; x.globalAlpha = 0.7; x.beginPath(); for (let u = -40; u <= W + 40; u += 16) u === -40 ? x.moveTo(u, y(u)) : x.lineTo(u, y(u)); x.stroke(); }
  x.restore(); return y;
}
const tree = (x, cx, cy, s, crown, light, sway = 0) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = 'rgba(40,90,50,.18)'; x.beginPath(); x.ellipse(0, 2, 60, 12, 0, 0, 7); x.fill(); x.fillStyle = '#A97752'; x.beginPath(); x.roundRect(-11, -85, 22, 88, 10); x.fill(); x.rotate(sway); for (const [dx, dy, r] of [[-44, -105, 45], [42, -108, 47], [0, -150, 58], [0, -100, 50]]) { const g = x.createRadialGradient(dx - r * 0.35, dy - r * 0.45, 4, dx, dy, r * 1.15); g.addColorStop(0, light); g.addColorStop(1, crown); x.fillStyle = g; x.beginPath(); x.arc(dx, dy, r, 0, 7); x.fill(); } x.restore(); };
const bloom = (x, cx, cy, s, col, rot = 0) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.fillStyle = col; for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 0.4); x.beginPath(); x.ellipse(0, -15, 10.5, 15, 0, 0, 7); x.fill(); } x.fillStyle = P.gold; x.beginPath(); x.arc(0, 0, 9.5, 0, 7); x.fill(); x.restore(); };
/** Near meadow: swaying grass and flowers; the highest tips stay below `top`. */
function foreground(x, t, top, c1, c2, seed, flowers = 22) {
  const y = ridge(x, top, 13, seed, c1, c2);
  const r = rnd(seed * 977 + 11); x.lineCap = 'round';
  for (let i = 0; i < 230; i++) { const u = r() * (W + 40) - 20; const d = r(); const base = y(u) + 6 + d * d * (H - top); const len = 16 + d * 30; const lean = (r() - 0.5) * 12 + Math.sin(t * 1.5 + u / 160) * (3 + d * 5); x.strokeStyle = r() > 0.5 ? c1 : '#7CCB58'; x.lineWidth = 3 + d * 4; x.beginPath(); x.moveTo(u, base); x.quadraticCurveTo(u + lean * 0.2, base - len * 0.6, u + lean, base - len); x.stroke(); }
  const cols = ['#FFFFFF', '#FFC2D8', '#FFF0A0', '#D9C8FF'];
  for (let i = 0; i < flowers; i++) { const u = ((i + 0.2 + r() * 0.6) / flowers) * W; const d = 0.12 + r() * 0.8; const base = y(u) + 18 + d * (H - top - 30); const sway = Math.sin(t * 1.4 + i * 1.7) * 0.09; bloom(x, u + sway * 30, base, 0.45 + d * 0.65, cols[i % 4], sway * 2); }
}
const butterfly = (x, cx, cy, s, col, t, ph) => { const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + ph)); x.save(); x.translate(cx + Math.sin(t * 0.9 + ph) * 42 + t * 14, cy + Math.sin(t * 2.2 + ph) * 18); x.rotate(Math.sin(t + ph) * 0.2); x.scale(s, s); for (const k of [-1, 1]) { x.save(); x.scale(k * flap, 1); x.fillStyle = col; x.beginPath(); x.ellipse(19, -10, 20, 17, -0.5, 0, 7); x.ellipse(14, 13, 13, 12, 0.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(22, -12, 6, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#4A3560'; x.beginPath(); x.ellipse(0, 0, 4, 20, 0, 0, 7); x.fill(); x.restore(); };
function glow(x, cx, cy, r, col) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
const sparkle = (x, cx, cy, s, a) => { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.fillStyle = '#FFF6C8'; x.beginPath(); for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4; const d = i % 2 ? s * 0.25 : s; x.lineTo(Math.cos(q) * d, Math.sin(q) * d); } x.fill(); x.restore(); };

// ---------- brand name (pink Bunny, yellow Meadow, as in intro v2) and message ----------
const nameCache = new Map(); const boxes = {};
async function nameLetters(oneRow, px) {
  const key = `${oneRow}${px}`; if (nameCache.has(key)) return nameCache.get(key);
  const T = THEMES.candy; const rows = ['Bunny', 'Meadow'].map((n) => word(G, n, { fill: T.bunny, flowerO: false })); const gap = 90; const total = rows[0].width + rows[1].width + gap;
  const list = []; let x0 = 0;
  for (const [r, row] of rows.entries()) {
    for (const l of row.letters) {
      const draw = (attrs, dy) => `<g transform="translate(130 ${190 + dy - l.lift}) translate(${-l.cx} 0)"><path transform="${l.t}" d="${l.d}" ${attrs}/></g>`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 270" width="${Math.ceil(260 * px)}" height="${Math.ceil(270 * px)}">${draw(`fill="${T.drop}" stroke="${T.drop}" stroke-width="36" stroke-linejoin="round"`, 13)}${draw(`fill="${T.edge}" stroke="${T.edge}" stroke-width="30" stroke-linejoin="round"`, 0)}${draw(`fill="${r ? T.meadow : T.bunny}"`, 0)}</svg>`;
      list.push({ im: await image(svg), x: oneRow ? x0 + row.width / 2 + l.cx - total / 2 : l.cx, y: (oneRow ? 0 : r * 188) + l.lift });
    }
    x0 += row.width + gap;
  }
  const out = { list, width: oneRow ? total : Math.max(rows[0].width, rows[1].width) }; nameCache.set(key, out); return out;
}
async function drawName(x, t, { cx, base, s, oneRow, start, drop = 0 }) {
  const n = await nameLetters(oneRow, s * x.getTransform().a);
  n.list.forEach((l, i) => { const a = start + i * 0.06; if (t < a) return; const k = back(a, a + 0.45, t); x.save(); x.globalAlpha = Math.min(1, k * 2.5); x.translate(cx + l.x * s, base + l.y * s - 60 * s - drop * (1 - ease(a, a + 0.4, t))); const g = Math.max(0.001, drop ? 1 : k); x.scale(g, g); x.drawImage(l.im, -130 * s, -130 * s, 260 * s, 270 * s); x.restore(); });
  boxes.name = [cx - (n.width / 2) * s, base - 175 * s, cx + (n.width / 2) * s, base + ((oneRow ? 0 : 188) + 62) * s];
}
/** One centred line made of coloured runs: [text, size, colour]. */
function line(x, id, runs, cx, base, alpha, lift) {
  if (alpha <= 0) return; x.save(); x.globalAlpha = alpha; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  const widths = runs.map(([s, size]) => { x.font = `700 ${size}px Fredoka`; return x.measureText(s).width; });
  const total = widths.reduce((a, b) => a + b, 0); let u = cx - total / 2; const big = Math.max(...runs.map((r) => r[1]));
  runs.forEach(([s, size, col], i) => { x.font = `700 ${size}px Fredoka`; x.fillStyle = col; x.fillText(s, u, base + lift * (1 - alpha)); u += widths[i]; });
  x.restore(); boxes[id] = [cx - total / 2, base - big * 0.8, cx + total / 2, base + big * 0.25];
}
const panel = (x, cx, cy, w, h, alpha, fill = 'rgba(255,251,242,.95)') => { x.save(); x.globalAlpha = alpha; x.shadowColor = 'rgba(35,48,95,.22)'; x.shadowBlur = 34 * x.getTransform().a; x.shadowOffsetY = 12 * x.getTransform().a; x.fillStyle = fill; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 70); x.fill(); x.restore(); boxes.panel = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; };
/** 3D Pip placed in a region of the layout, rendered at native resolution. */
function pipAt(x, t, rx, ry, rw, rh, opts) { const k = x.getTransform().a; endPose(t, opts.notes); x.drawImage(shoot(Math.round(rw * k), Math.round(rh * k), { cy: 0.5, height: 5.9, width: 7.2, ...opts }), rx, ry, rw, rh); boxes.pip = [rx, ry, rx + rw, ry + rh]; }

const CARDS = {
  // A: wide golden-morning meadow, Pip on the left third, name and message on the right
  async a(x, t) {
    const z = 1.035 - 0.035 * ease(0, 3.5, t);
    x.save(); x.translate(W / 2, H * 0.7); x.scale(z, z); x.translate(-W / 2, -H * 0.7);
    sky(x, W, H); glow(x, 1730, 90, 620, 'rgba(255,236,170,.9)');
    cloud(x, 250 + t * 12, 170, 1.0); cloud(x, 870 + t * 8, 105, 0.65, 0.85); cloud(x, 1780 + t * 10, 330, 0.8, 0.8);
    ridge(x, 640, 55, 1.2, '#BFE6C4', '#A5DBC0', 3);
    ridge(x, 725, 46, 4.0, '#BCE888', '#7FCB66', 1, '#E4F8B4');
    tree(x, 80, 760, 1.05, '#4FAE62', '#A6E27E', Math.sin(t * 1.2) * 0.012); tree(x, 1850, 745, 1.25, '#EE8FB4', '#FFD3E3', Math.sin(t * 1.1 + 2) * 0.012); tree(x, 1010, 700, 0.55, '#5DB768', '#B3E88C');
    ridge(x, 815, 28, 2.4, '#9FDC70', '#57B55A', 0, '#D2F29A');
    x.restore();
    pipAt(x, t, 20, 110, 1000, 860, {});
    foreground(x, t, 915, '#6CC257', '#3F9A4C', 3);
    await drawName(x, t, { cx: 1385, base: 245, s: 1.06, oneRow: false, start: 1.0 });
    const p = ease(1.55, 2.0, t); panel(x, 1385, 735, 880, 392, p);
    line(x, 'enjoyed', [['Enjoyed the song?', 76, NAVY]], 1385, 636, p, 20);
    line(x, 'subscribe', [['Subscribe', 120, SUB]], 1385, 762, ease(1.75, 2.15, t), 22);
    line(x, 'more', [['for more songs, stories', 58, NAVY]], 1385, 840, ease(1.85, 2.25, t), 18);
    line(x, 'more2', [['and adventures!', 58, NAVY]], 1385, 906, ease(1.95, 2.35, t), 18);
    butterfly(x, 770, 215, 0.95, '#FF9EC4', t, 0.4); butterfly(x, 1760, 478, 0.7, '#FFC93D', t, 2.7);
  },
  // B: close and personal: large Pip on the right, calm soft-focus meadow, big message on the left
  async b(x, t) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#A9DDF8'); g.addColorStop(0.75, '#FFF3DC'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    glow(x, 1400, 460, 760, 'rgba(255,255,255,.95)');
    ridge(x, 745, 62, 0.4, '#C9EBA6', '#A7DC85', 14); ridge(x, 850, 40, 3.3, '#A5DD7A', '#6EC262', 7);
    const r = rnd(41); for (let i = 0; i < 26; i++) { const u = r() * W; const v = 90 + r() * 820; const a = 0.16 + 0.12 * Math.sin(t * 1.3 + i); x.fillStyle = `rgba(255,255,255,${Math.max(0, a)})`; x.beginPath(); x.arc(u, v - t * 6, 5 + r() * 15, 0, 7); x.fill(); }
    pipAt(x, t, 700, 20, 1220, 1080, { height: 5.55, width: 6.3, notes: [[2.4, 1.05], [-1.72, 1.6]] });
    foreground(x, t, 975, '#63BC55', '#3C9449', 7, 18);
    await drawName(x, t, { cx: 500, base: 245, s: 1.03, oneRow: false, start: 0.95 });
    const p = ease(1.5, 1.95, t); panel(x, 500, 722, 860, 392, p);
    line(x, 'enjoyed', [['Enjoyed the song?', 76, NAVY]], 500, 622, p, 20);
    line(x, 'subscribe', [['Subscribe', 134, SUB]], 500, 758, ease(1.7, 2.1, t), 22);
    line(x, 'more', [['for more songs, stories', 55, NAVY]], 500, 832, ease(1.85, 2.25, t), 18);
    line(x, 'more2', [['and adventures!', 55, NAVY]], 500, 898, ease(1.95, 2.35, t), 18);
    for (const [u, v, s, ph] of [[905, 235, 20, 0], [1815, 560, 17, 2], [925, 590, 13, 4]]) sparkle(x, u, v, s, ease(1.4, 2, t) * (0.55 + 0.35 * Math.sin(t * 2.2 + ph)));
    butterfly(x, 1000, 150, 0.9, '#B7A0F5', t, 1.4);
  },
  // C: storybook page at sunset-peach: paper-cut hills, name drops in at the top, message on a page below
  async c(x, t) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9FD3F3'); g.addColorStop(0.45, '#FFE3D2'); g.addColorStop(0.8, '#FFF1C9'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    glow(x, 960, 640, 640, 'rgba(255,231,150,.95)');
    x.save(); x.translate(960, 640); x.rotate(t * 0.025); x.fillStyle = 'rgba(255,255,255,.17)'; for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(1250, -75); x.lineTo(1250, 75); x.fill(); } x.restore();
    const paper = (fn) => { x.save(); x.shadowColor = 'rgba(80,60,40,.25)'; x.shadowBlur = 20 * x.getTransform().a; x.shadowOffsetY = -5 * x.getTransform().a; fn(); x.restore(); };
    cloud(x, 220 + t * 14, 330, 0.95); cloud(x, 1700 - t * 12, 300, 1.1);
    paper(() => ridge(x, 610, 60, 2.0, '#D7EDA9', '#B9DF8C')); paper(() => ridge(x, 700, 52, 5.1, '#AEDC82', '#86C86B'));
    tree(x, 250, 745, 1.15, '#F2A06C', '#FFD7A8', Math.sin(t * 1.2) * 0.015); tree(x, 1675, 735, 1.3, '#58AE6A', '#AEE385', Math.sin(t * 1.1 + 2) * 0.015); tree(x, 480, 690, 0.6, '#EE8FB4', '#FFD3E3'); tree(x, 1440, 680, 0.55, '#EE8FB4', '#FFD3E3');
    paper(() => ridge(x, 770, 30, 0.9, '#8CD06A', '#55AE56'));
    pipAt(x, t, 540, 210, 840, 690, {});
    foreground(x, t, 822, '#6DBF57', '#4BA04E', 11, 16);
    // the page: a soft cream hill of paper that carries the words
    const p = ease(1.45, 1.95, t);
    paper(() => { x.fillStyle = '#FFF9EC'; x.beginPath(); const y = 828 + (1 - p) * 280; x.moveTo(-40, H + 400); x.lineTo(-40, y + 26); x.quadraticCurveTo(480, y - 28, 960, y); x.quadraticCurveTo(1440, y + 28, W + 40, y - 12); x.lineTo(W + 40, H + 400); x.fill(); });
    boxes.panel = [0, 840, W, H];
    line(x, 'enjoyed', [['Enjoyed the song?', 62, NAVY]], 960, 902, ease(1.7, 2.1, t), 18);
    line(x, 'subscribe', [['Subscribe ', 92, SUB], ['for more songs, stories and adventures!', 58, NAVY]], 960, 998, ease(1.9, 2.3, t), 18);
    await drawName(x, t, { cx: 960, base: 198, s: 0.96, oneRow: true, start: 0.85, drop: 45 });
    for (const [u, v, s, ph] of [[165, 135, 22, 0], [1765, 150, 18, 2], [215, 480, 14, 4], [1700, 505, 15, 1]]) sparkle(x, u, v, s, ease(1.3, 2, t) * (0.55 + 0.35 * Math.sin(t * 2.2 + ph)));
    butterfly(x, 520, 400, 0.85, '#FF9EC4', t, 0.9); butterfly(x, 1330, 360, 0.7, '#8FC9F5', t, 3.1);
    const v = x.createRadialGradient(960, 540, 560, 960, 540, 1180); v.addColorStop(0, 'rgba(120,70,40,0)'); v.addColorStop(1, 'rgba(120,70,40,.2)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#FFF9EC'; x.lineWidth = 26; x.beginPath(); x.roundRect(13, 13, W - 26, H - 26, 54); x.stroke();
  },
};

let fontReady = null;
const loadFont = () => (fontReady ||= (async () => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=block' }); await new Promise((r, j) => { l.onload = r; l.onerror = () => j(new Error('Fredoka did not load')); document.head.append(l); }); await document.fonts.load('700 100px Fredoka', 'Subscribe'); if (!document.fonts.check('700 100px Fredoka')) throw new Error('Fredoka missing'); })());
jobs.card = async ({ id, t, w, h }) => { await loadFont(); for (const k in boxes) delete boxes[k]; const c = canvas(w, h); const x = c.getContext('2d'); x.scale(w / W, h / H); await CARDS[id](x, t); return c; };
window.report = () => ({ boxes, clearance });
