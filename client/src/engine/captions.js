// Everything drawn ON the picture: the song title card, the lyric captions (with karaoke word highlighting) and the
// end card. The preview draws them on a 2D canvas over the 3D view and the export draws them onto every frame with
// the same function, so the MP4 matches the preview exactly. Sizes are proportional to the frame width.

/** The lyric line showing at time t (from the Stage 3 timing), or null. */
export const captionAt = (lines, t) => (lines || []).find((l) => l.start != null && l.end != null && t >= l.start && t < l.end) || null;

const FONT = "'Baloo Thambi 2', 'Fredoka', 'Noto Sans Tamil', 'Nirmala UI', sans-serif";

/** Wait for the caption font so the first exported frames don't use a fallback font. */
export const captionFontReady = (sample = 'அ A') => Promise.all([
  document.fonts?.load(`700 32px ${FONT}`, sample), document.fonts?.load(`800 32px ${FONT}`, sample),
]).catch(() => null);

const DEFAULT_STYLE = { fontSize: 54, color: '#ffffff', outline: '#2b2140', outlineWidth: 4, position: 'bottom', background: false };
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function wrap(ctx, words, maxW) {
  const rows = []; let row = [];
  for (const w of words) {
    const test = [...row, w].map((x) => x.text).join(' ');
    if (row.length && ctx.measureText(test).width > maxW) { rows.push(row); row = [w]; } else row.push(w);
  }
  if (row.length) rows.push(row);
  return rows;
}

/**
 * A lyric line. With karaoke on, words light up in the highlight colour as they are sung (spread across the line's
 * time by word length), and the word being sung gets a small lift.
 */
export function drawCaption(ctx, text, w, h, { style, karaoke = false, progress = 0, highlight = '#FFD23F' } = {}) {
  if (!text) return;
  const st = { ...DEFAULT_STYLE, ...(style || {}) };
  const size = Math.round((st.fontSize / 1080) * h); const lineH = size * 1.22; const maxW = w * 0.9;
  ctx.save();
  ctx.font = `700 ${size}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const words = String(text).split(/\s+/).filter(Boolean).map((t) => ({ text: t }));
  // Karaoke timing: each word gets time in proportion to its length (+1 for the gap).
  const total = words.reduce((s, x) => s + x.text.length + 1, 0); let acc = 0;
  for (const x of words) { x.a = acc / total; acc += x.text.length + 1; x.b = acc / total; }
  const rows = wrap(ctx, words, maxW);
  const block = rows.length * lineH;
  const baseY = st.position === 'top' ? h * 0.06 + size : st.position === 'middle' ? h / 2 - block / 2 + size : h * 0.94 - (rows.length - 1) * lineH - size * 0.2;
  const space = ctx.measureText(' ').width;
  rows.forEach((row, r) => {
    const widths = row.map((x) => ctx.measureText(x.text).width);
    const rowW = widths.reduce((s, x) => s + x, 0) + space * (row.length - 1);
    let x = w / 2 - rowW / 2; const y = baseY + r * lineH;
    if (st.background) { ctx.fillStyle = 'rgba(20,16,40,0.55)'; const pad = size * 0.3; roundRect(ctx, x - pad, y - size * 0.95, rowW + pad * 2, size * 1.3, size * 0.3); ctx.fill(); }
    row.forEach((word, i) => {
      const sung = karaoke && progress >= word.b; const now = karaoke && progress >= word.a && progress < word.b;
      const lift = now ? Math.sin(clamp01((progress - word.a) / (word.b - word.a)) * Math.PI) * size * 0.12 : 0;
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = size * 0.12; ctx.shadowOffsetY = size * 0.05;
      ctx.lineWidth = Math.max(2, (st.outlineWidth / 54) * size * 1.6); ctx.strokeStyle = st.outline;
      ctx.strokeText(word.text, x, y - lift);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = sung || now ? highlight : st.color;
      ctx.fillText(word.text, x, y - lift);
      x += widths[i] + space;
    });
  });
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/**
 * Title and end text, cartoon style, with no box: big bubbly letters, each in a bright colour, with a thick white
 * outline, a dark edge and a soft shadow. The letters pop in one after another, then float gently like a wave;
 * a few sparkles twinkle around them. k = seconds since it started, out = 0→1 while it leaves.
 */
const RAINBOW = ['#FF5A5F', '#FF9F1C', '#FFD23F', '#3DDC84', '#2EC4F1', '#7B6CF6', '#FF66C4'];
function card(ctx, w, h, { text, sub, k, out, colors }) {
  const leave = clamp01(out); const alpha = 1 - leave;
  if (alpha <= 0 || k < 0) return;
  ctx.save();
  const size = Math.round(h * 0.115); ctx.font = `800 ${size}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const lines = []; let row = '';
  for (const word of String(text).split(/\s+/)) { const t = row ? `${row} ${word}` : word; if (row && ctx.measureText(t).width * 1.08 > w * 0.82) { lines.push(row); row = word; } else row = t; }
  if (row) lines.push(row);
  const palette = [colors.primary, colors.accent, ...RAINBOW].filter((c, i, a) => c && a.indexOf(c) === i);
  const lineH = size * 1.12; const cy = h * 0.25 - ((lines.length - 1) * lineH) / 2; // upper third: over the sky, not the characters
  let n = 0;
  const glyphs = [];
  lines.forEach((l, r) => {
    const gap = size * 0.035; // a little air between the bubbly letters, more between words
    const chars = [...l]; const widths = chars.map((c) => ctx.measureText(c).width + (c === ' ' ? size * 0.12 : gap)); const total = widths.reduce((a, b) => a + b, 0);
    let x = w / 2 - total / 2;
    chars.forEach((c, i) => { glyphs.push({ c, x: x + widths[i] / 2, y: cy + r * lineH, i: n++ }); x += widths[i]; });
  });
  // sparkles behind the letters
  const spark = (sx, sy, s, rot) => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? s * 0.32 : s; const a = (j * Math.PI) / 4; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); };
  const S = [[-0.36, -0.13], [0.37, -0.1], [-0.3, 0.09], [0.31, 0.11], [-0.08, -0.17], [0.12, 0.15], [0.43, 0.02], [-0.44, 0.0]];
  ctx.globalAlpha = alpha;
  S.forEach(([sx, sy], j) => {
    const tw = clamp01((k - 0.3 - j * 0.12) / 0.3) * (0.55 + 0.45 * Math.sin(k * 3 + j * 1.7));
    if (tw <= 0) return;
    ctx.fillStyle = j % 2 ? '#FFF6B0' : '#FFFFFF'; ctx.globalAlpha = alpha * tw;
    spark(w / 2 + sx * w, h * 0.25 + sy * h + (lines.length - 1) * lineH * Math.sign(sy) * 0.5, size * (0.18 + 0.1 * (j % 3)), k * 0.8 + j);
  });
  ctx.globalAlpha = alpha;
  for (const g of glyphs) {
    if (g.c === ' ') continue;
    const kk = k - g.i * 0.045; // one letter after another
    if (kk <= 0) continue;
    const pop = easeOutBack(clamp01(kk / 0.45));
    const fly = leave > 0 ? clamp01(leave * 1.6 - (g.i % 7) * 0.05) : 0; // letters hop away at the end
    const bob = Math.sin(k * 2.4 - g.i * 0.45) * size * 0.07;
    const rot = Math.sin(k * 1.7 - g.i * 0.6) * 0.06;
    ctx.save();
    ctx.translate(g.x, g.y + bob - fly * size * 0.8);
    ctx.rotate(rot); ctx.scale(pop * (1 - fly * 0.4), pop * (1 - fly * 0.4));
    ctx.globalAlpha = alpha * clamp01(kk / 0.12);
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(40,20,60,0.35)'; ctx.shadowBlur = size * 0.14; ctx.shadowOffsetY = size * 0.08;
    ctx.lineWidth = size * 0.3; ctx.strokeStyle = colors.text || '#3A2350'; ctx.strokeText(g.c, 0, 0); // dark edge
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = size * 0.17; ctx.strokeStyle = '#FFFFFF'; ctx.strokeText(g.c, 0, 0); // white outline
    const fill = palette[g.i % palette.length];
    const grad = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.45);
    grad.addColorStop(0, mixHex(fill, '#FFFFFF', 0.35)); grad.addColorStop(0.55, fill); grad.addColorStop(1, mixHex(fill, '#000000', 0.12));
    ctx.fillStyle = grad; ctx.fillText(g.c, 0, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; // a little shine on each letter
    ctx.beginPath(); ctx.ellipse(-size * 0.1, -size * 0.2, size * 0.09, size * 0.045, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (sub) {
    const kk = k - glyphs.length * 0.045 - 0.1;
    if (kk > 0) {
      const subSize = Math.round(size * 0.36);
      ctx.save(); ctx.globalAlpha = alpha * clamp01(kk / 0.3);
      ctx.font = `700 ${subSize}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const y = cy + (lines.length - 1) * lineH + size * 0.95 + (1 - clamp01(kk / 0.3)) * subSize * 0.5;
      ctx.lineWidth = subSize * 0.32; ctx.strokeStyle = colors.text || '#3A2350'; ctx.strokeText(sub, w / 2, y);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText(sub, w / 2, y);
      ctx.restore();
    }
  }
  ctx.restore();
}
function mixHex(a, b, k) {
  const p = (c) => { const m = String(c).replace('#', ''); const v = m.length === 3 ? m.split('').map((x) => x + x).join('') : m; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) || 0); };
  const A = p(a), B = p(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * k)).join(',')})`;
}

/**
 * The channel marks (opt-in: look.watermark), approved by the user 29 November 2026: the pink-and-yellow Bunny Meadow
 * logo bright in the bottom-right corner, and a faint one at the middle left (hard to crop away, easy to ignore).
 */
const MARK = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: '/brand/wordmark-candy.png' });
export function drawWatermark(ctx, w, h) {
  if (!MARK?.complete || !MARK.naturalWidth) return;
  const ratio = MARK.naturalHeight / MARK.naturalWidth; const big = w * (660 / 3840); const small = w * (520 / 3840);
  const draw = (width, x, y, alpha) => { ctx.globalAlpha = alpha; ctx.drawImage(MARK, x, y, width, width * ratio); };
  ctx.save(); draw(big, w - big - w * (80 / 3840), h - big * ratio - h * (60 / 2160), 0.92); draw(small, w * (60 / 3840), (h - small * ratio) / 2, 0.2); ctx.restore();
}

/**
 * The channel lettering for the rhyme name and the greeting (opt-in: look.lettering = 'brand'): two stacked lines at the
 * top, pink then yellow, white edge and dark blue drop, letters popping in one by one. k = seconds since it started,
 * out = 0 to 1 while it leaves.
 */
const BRAND_FONT = "'Fredoka', 'Baloo Thambi 2', 'Noto Sans Tamil', 'Nirmala UI', sans-serif";
if (typeof document !== 'undefined') document.fonts?.load("700 80px 'Fredoka'", 'Merry').catch(() => {});
function twoLines(text) {
  const t = String(text).trim(); const comma = t.indexOf(',');
  if (comma > 0 && comma < t.length - 1) return [t.slice(0, comma + 1), t.slice(comma + 1).trim()];
  const words = t.split(/\s+/); if (words.length < 2) return [t];
  const longest = (i) => Math.max(words.slice(0, i).join(' ').length, words.slice(i).join(' ').length);
  let best = 1; for (let i = 2; i < words.length; i++) if (longest(i) < longest(best)) best = i;
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}
export function brandCard(ctx, w, h, { text, k, out, greeting = false }) {
  const alpha = 1 - clamp01(out); if (alpha <= 0 || k < 0) return;
  const rows = twoLines(text);
  const style = greeting ? [{ size: 0.178, y: 0.156, fill: '#F4679A', at: 0.2 }, { size: 0.207, y: 0.356, fill: '#FFD23A', at: 0.55 }]
    : [{ size: 0.13, y: 0.144, fill: '#F4679A', at: 0.3 }, { size: 0.163, y: 0.307, fill: '#FFD23A', at: 0.85 }];
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  rows.forEach((line, r) => {
    const s = style[rows.length === 1 ? 1 : r]; let size = h * s.size;
    const font = () => { ctx.font = `700 ${size}px ${BRAND_FONT}`; };
    const chars = [...line]; const measure = () => { font(); return chars.map((ch) => ctx.measureText(ch).width + size * 0.05); };
    let widths = measure(); let total = widths.reduce((p, q) => p + q, 0); if (total > w * 0.86) { size *= (w * 0.86) / total; widths = measure(); total = widths.reduce((p, q) => p + q, 0); }
    let x = w / 2 - total / 2; const glyphs = chars.map((ch, i) => { const g = { ch, i, x: x + widths[i] / 2 }; x += widths[i]; return g; }).filter((g) => g.ch !== ' ' && k >= s.at + g.i * 0.04);
    for (const pass of [0, 1, 2]) for (const g of glyphs) { // all edges first, so no edge covers a neighbour's face
      const p = easeOutBack(clamp01((k - s.at - g.i * 0.04) / 0.4)); ctx.save(); ctx.globalAlpha = alpha;
      ctx.translate(g.x, h * s.y + Math.sin(k * 2.4 - g.i * 0.45) * size * 0.03); ctx.scale(Math.max(0.001, p), Math.max(0.001, p)); font();
      if (pass === 0) { ctx.lineWidth = size * 0.27; ctx.strokeStyle = '#23305F'; ctx.strokeText(g.ch, 0, size * 0.07); }
      else if (pass === 1) { ctx.lineWidth = size * 0.18; ctx.strokeStyle = '#FFFFFF'; ctx.strokeText(g.ch, 0, 0); }
      else { ctx.fillStyle = s.fill; ctx.fillText(g.ch, 0, 0); }
      ctx.restore();
    }
  });
  ctx.restore();
}
if (typeof window !== 'undefined') window.__drawNumberBadge = (...args) => drawNumberBadge(...args);
if (typeof window !== 'undefined') window.__drawOverlay = (...args) => drawOverlay(...args); // for the preview check tools

/**
 * Counting badge (opt-in: look.number_cues = [[t0, t1, n], ...]): the number the lyric is saying pops into the top-right
 * corner in its own colour, sparkles, and bursts away. Learning aid for children (ep 51 Twelve Days). k = seconds in.
 */
const NUM_COLORS = { 1: '#ff4d5a', 2: '#ff9a1f', 3: '#ffd23f', 4: '#4cc38a', 5: '#19c3c3', 6: '#3a8dff', 7: '#7a6cff', 8: '#b45cff', 9: '#ff5fa8', 10: '#9be22b', 11: '#2ec4ff', 12: '#ff6b35' };
const NUM_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function sparkle(ctx, x, y, r, rot, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
const DAYS67 = { 1: ['Monday', '#E8454E'], 2: ['Tuesday', '#F29A3C'], 3: ['Wednesday', '#E0B422'], 4: ['Thursday', '#3FA85B'], 5: ['Friday', '#22A5A0'], 6: ['Saturday', '#4F7FE0'], 7: ['Sunday', '#9A6BD6'] }; // ep 67 (opt-in by title): number n = the day the lyric names, badge reads ONE · MONDAY
const HAT_COLORS63 = { 1: ['red', '#e5383b'], 2: ['blue', '#2f6fe0'], 3: ['yellow', '#f5c518'] }; // 'One little red hat, two little blue, three little yellow ones'
/** ep 67 Five Little Stars (opt-in by title): small corner learning labels, cue n = an entry of this table; the server keeps the cue as [t0, t1, n]. kind: count (numeral + word), colour (swatch + name), digit (numeral only). pos: tr | tl, locked for the cue. */
const STARS67 = {
  1: ['count', 5, 'Five', 'tr'], 2: ['colour', '#FF6363', 'Red', 'tl'], 3: ['colour', '#FF6363', 'Red', 'tr'], 4: ['count', 4, 'Four', 'tr'], 5: ['colour', '#60A9FF', 'Blue', 'tl'], 6: ['count', 3, 'Three', 'tr'], 7: ['colour', '#FFE649', 'Yellow', 'tr'],
  8: ['count', 2, 'Two', 'tr'], 9: ['colour', '#59EF82', 'Green', 'tr'], 10: ['count', 1, 'One', 'tr'], 11: ['colour', '#FF95DB', 'Pink', 'tl'],
  12: ['digit', 5, '', 'tr'], 13: ['digit', 4, '', 'tr'], 14: ['digit', 3, '', 'tr'], 15: ['digit', 2, '', 'tr'], 16: ['digit', 1, '', 'tr'],
  17: ['colour', '#FF6363', 'Red', 'tr'], 18: ['colour', '#60A9FF', 'Blue', 'tr'], 19: ['colour', '#FFE649', 'Yellow', 'tr'], 20: ['colour', '#59EF82', 'Green', 'tr'], 21: ['colour', '#FF95DB', 'Pink', 'tr'],
};
function drawLabel67(ctx, w, h, k, left, spec) {
  const [kind, v, word, pos] = spec; const a = Math.min(1, k / 0.15, left / 0.15); if (a <= 0) return; const u = h / 360 * 1.15; const H = 28 * u, pad = 8 * u, gap = 7 * u, m = 12 * h / 360; // v7: 15% larger, same margins
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${Math.round(17 * u)}px ${BRAND_FONT}`; const tw = word ? ctx.measureText(word).width : 0; const ic = H - 8 * u; const W = pad * 2 + ic + (word ? gap + tw : 0);
  const x = pos === 'tl' ? m : w - m - W, y = m;
  ctx.fillStyle = 'rgba(24,18,48,0.82)'; ctx.beginPath(); ctx.roundRect(x, y, W, H, H / 2); ctx.fill(); ctx.lineWidth = 2 * u; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  const cx = x + pad + ic / 2, cy = y + H / 2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (kind === 'colour') { ctx.fillStyle = v; ctx.beginPath(); ctx.arc(cx, cy, ic / 2, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  else { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, ic / 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#2b2140'; ctx.font = `800 ${Math.round(17 * u)}px ${BRAND_FONT}`; ctx.fillText(String(v), cx, cy + 1 * u); }
  if (word) { ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(17 * u)}px ${BRAND_FONT}`; ctx.fillText(word, x + pad + ic + gap, cy + 1 * u); }
  ctx.restore();
}
export function drawNumberBadge(ctx, w, h, t, cues, o = {}) { // o: { cx, cy, r } in px (Shorts place it in the portrait safe zone)
  const c = (cues || []).find((q) => t >= q[0] && t < q[1]); if (!c) return;
  const [t0, t1, n, cname, chex] = c; const k = t - t0, left = t1 - t; if (o.stars67 && STARS67[n]) return drawLabel67(ctx, w, h, k, left, STARS67[n]); const col = chex || NUM_COLORS[n] || '#ff7a59'; // c[3], c[4] (opt-in, ep 63): the colour name + hex the lyric is saying, so the badge teaches number AND colour
  const pop = k < 0.32 ? easeOutBack(clamp01(k / 0.32)) : 1;
  const out = left < 0.4 ? clamp01(left / 0.4) : 1; // the last 0.4 s: it sparkles, swells and fades
  const bob = 1 + 0.035 * Math.sin(k * 7);
  const R = (o.r || w * 0.062) * pop * bob * (out < 1 ? 1 + 0.35 * (1 - out) : 1);
  const cx = o.cx ?? w * 0.905, cy = o.cy ?? h * 0.2; if (R < 1) return;
  ctx.save(); ctx.globalAlpha = out;
  // soft glow and drop shadow
  const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.9); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.shadowColor = 'rgba(43,33,64,0.45)'; ctx.shadowBlur = R * 0.25; ctx.shadowOffsetY = R * 0.09;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.shadowColor = 'transparent';
  const g2 = ctx.createLinearGradient(cx, cy - R, cx, cy + R); g2.addColorStop(0, col); g2.addColorStop(1, '#2b2140'); // colour fading to deep blue
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = out * 0.28; ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = out;
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.2, cy - R * 0.5, R * 0.45, R * 0.2, -0.5, 0, Math.PI * 2); ctx.fill();
  const txt = String(n); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${Math.round(R * (txt.length > 1 ? 1.12 : 1.42))}px ${BRAND_FONT}`;
  ctx.lineJoin = 'round'; ctx.lineWidth = R * 0.14; ctx.strokeStyle = '#2b2140'; ctx.strokeText(txt, cx, cy + R * 0.06); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, cx, cy + R * 0.06);
  // the number word under the badge, so children can read it too
  if (cname) { // number + colour label in the hat's own colour: ONE · RED
    const lab = (NUM_WORDS[n] + ' · ' + cname).toUpperCase(); ctx.font = `800 ${Math.round(R * 0.4)}px ${BRAND_FONT}`; const tw = ctx.measureText(lab).width, ph = R * 0.62, pw = tw + R * 0.5, py = cy + R * 1.38, lx = Math.min(cx, ctx.canvas.width - pw / 2 - R * 0.3); // a long label (THREE · YELLOW) stays inside the frame
    ctx.shadowColor = 'rgba(43,33,64,0.45)'; ctx.shadowBlur = R * 0.2; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(lx - pw / 2 - R * 0.06, py - ph / 2 - R * 0.06, pw + R * 0.12, ph + R * 0.12, ph / 2); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(lx - pw / 2, py - ph / 2, pw, ph, ph / 2); ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineWidth = R * 0.12; ctx.strokeStyle = '#2b2140'; ctx.strokeText(lab, lx, py + R * 0.03); ctx.fillStyle = '#ffffff'; ctx.fillText(lab, lx, py + R * 0.03);
  } else {
  const wd = NUM_WORDS[n]; if (wd) { ctx.font = `800 ${Math.round(R * 0.36)}px ${BRAND_FONT}`; ctx.lineWidth = R * 0.1; ctx.strokeStyle = '#2b2140'; ctx.strokeText(wd, cx, cy + R * 1.38); ctx.fillStyle = '#ffffff'; ctx.fillText(wd, cx, cy + R * 1.38); } }
  // sparkles: a ring pops with the badge, a burst leaves with it
  const ring = k < 0.7 ? 1 - k / 0.7 : 0, burst = left < 0.4 ? 1 - left / 0.4 : 0;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    if (ring > 0) { const d = R * (1.15 + 0.5 * (1 - ring)); sparkle(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.2 * ring, k * 3 + i, i % 2 ? '#fff3a8' : '#ffffff'); }
    if (burst > 0) { const d = R * (1.1 + 1.0 * burst); ctx.globalAlpha = (1 - burst) * out + 0.0; sparkle(ctx, cx + Math.cos(a + 0.2) * d, cy + Math.sin(a + 0.2) * d, R * 0.26 * (1 - 0.5 * burst), burst * 4 + i, i % 2 ? '#ffe36b' : col); }
  }
  ctx.restore();
}

// Opt-in per film (ep 70): the title and the greeting stand smaller in a free corner, because faces fill the middle of those shots.
// [centre x, top y, scale] as shares of the frame; films not listed keep the standard centred card.
const CARD_CORNER = [[/^auld lang syne$/i, { title: [0.825, 0.03, 0.62], end: [0.825, 0.03, 0.54] }]];
function cornerCard(ctx, w, h, name, kind, draw) {
  const c = CARD_CORNER.find(([re]) => re.test(name))?.[1]?.[kind]; if (!c) return draw();
  const [cx, top, k] = c; ctx.save(); ctx.translate(w * (cx - 0.5 * k), h * (top - 0.05 * k)); ctx.scale(k, k); draw(); ctx.restore();
}

/**
 * Draw everything that sits on top of the 3D picture at song time t.
 * opts: { lines (timed lyric lines), look (project look), title, channel: {name, colors, caption_style}, duration }
 */
export function drawOverlay(ctx, w, h, t, { lines = [], look = {}, title = '', channel = {}, duration = 0 } = {}) {
  const colors = channel.colors || {};
  if (look.vignette !== false) { // a soft darkening at the edges draws the eye to the middle, like a film
    const g = ctx.createRadialGradient(w / 2, h * 0.52, Math.min(w, h) * 0.42, w / 2, h * 0.52, Math.hypot(w, h) * 0.6);
    g.addColorStop(0, 'rgba(30,15,40,0)'); g.addColorStop(1, 'rgba(30,15,40,0.32)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  const timed = lines.filter((l) => l.start != null && l.end != null);
  const first = timed[0]?.start ?? 0; const last = timed.at(-1)?.end ?? duration;
  // Title card over the instrumental intro (or a short banner if the singing starts right away).
  if (look.title_card !== false && (look.title_text || title)) {
    const T = Math.min(Number(look.title_seconds) || 5, first); // a concise title when the project asks for it
    if (T >= 1.2 && t < T) cornerCard(ctx, w, h, look.title_text || title, 'title', () => (look.lettering === 'brand' ? brandCard : card)(ctx, w, h, { text: look.title_text || title, sub: channel.name, k: t, out: (t - (T - 0.45)) / 0.45, colors }));
  }
  // End card over the instrumental outro.
  const endAt = Number(look.end_seconds) > 0 ? Math.max(last + 0.15, duration - Number(look.end_seconds)) : last + 0.15;
  if (look.end_card !== false && duration && duration - last >= 1.2 && t > endAt) {
    cornerCard(ctx, w, h, look.title_text || title, 'end', () => (look.lettering === 'brand' ? brandCard : card)(ctx, w, h, { greeting: true, text: look.end_text || 'Bye-bye! Sing again soon!', sub: channel.name, k: t - endAt, out: (t - (duration - 0.6)) / 0.6, colors }));
  }
  const line = captionAt(timed, t);
  if (line) drawCaption(ctx, line.text, w, h, { style: channel.caption_style, karaoke: look.karaoke !== false, progress: (t - line.start) / Math.max(0.1, line.end - line.start), highlight: colors.accent || '#FFD23F' });
  if (look.number_cues) { const s67 = /five little stars/i.test(`${title} ${look.title_text || ''}`); drawNumberBadge(ctx, w, h, t, s67 ? look.number_cues : look.number_cues.map((q) => (/baa baa black sheep/i.test(`${title} ${look.title_text || ''}`) && HAT_COLORS63[q[2]]) ? [q[0], q[1], q[2], ...HAT_COLORS63[q[2]]] : (/a little better every day/i.test(`${title} ${look.title_text || ''}`) && DAYS67[q[2]]) ? [q[0], q[1], q[2], ...DAYS67[q[2]]] : q), s67 ? { stars67: true } : {}); } // ep 63: number n = the hat colour the lyric names (server cues stay [t0, t1, n])
  if (look.watermark) drawWatermark(ctx, w, h);
}
