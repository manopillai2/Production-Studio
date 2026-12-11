// Voice-aware singing mouth for ep 52 (Posy). Pure function of song time.
// About half word-shape (viseme per syllable from the word times), half the loudness of the vocal band.
// Visemes sum <= 0.6, jawOpen <= 0.34 (tongue-out rule, faces.md). Closed (null / lips together) when the voice is silent.
const { min, max, sin, PI, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const LEAD = 0.04;     // lips read the voice 0-90 ms ahead
const VIS_MAX = 0.6, JAW_MAX = 0.34;

export function mouthTrackVoice(lines, env60, { gain = 1, lead = LEAD, shapeW = 0.12, lo = 0.12, hi = 0.95, smooth = 0.05 } = {}) {
  const words = lines.flatMap((l) => l.words || []).sort((a, b) => a.start - b.start);
  const syl = [];
  words.forEach((w, i) => {
    const next = words[i + 1]?.start ?? w.end + 0.6;
    const end = min(next - 0.03, max(w.end, w.start + 0.26));
    const parts = w.w.replace(/e$/, w.w.length > 3 ? '' : 'e').match(/[^aeiouy]*[aeiouy]+[^aeiouy]*/g) || [w.w];
    const d = (end - w.start) / parts.length;
    parts.forEach((p, k) => {
      const v = (p.match(/[aeiouy]/) || ['a'])[0];
      const vis = /oo|ou/.test(p) ? 'viseme_U' : { a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_aa', y: 'viseme_I' }[v];
      syl.push({ a: w.start + k * d, b: w.start + (k + 1) * d, vis, lips: /^[mbp]/.test(p) ? 'viseme_PP' : /^[fv]/.test(p) ? 'viseme_FF' : null });
    });
  });
  const spans = lines.map((l) => [l.start - 0.05, l.end + 0.1]);
  const envAt = (t) => {
    const x = t * 60, i = floor(x);
    if (i < 0 || i >= env60.length - 1) return 0;
    return env60[i] + (env60[i + 1] - env60[i]) * (x - i);
  };
  const envS = (t) => (envAt(t - smooth) + 2 * envAt(t) + envAt(t + smooth)) / 4; // 3-tap smoothing against 60 Hz flutter
  return (t) => {
    const tl = t + lead;
    let s = null;
    for (const q of syl) if (tl >= q.a - 0.02 && tl <= q.b + 0.03) { s = q; break; }
    if (!s && !spans.some(([a, b]) => tl >= a && tl <= b)) return null; // outside every sung line: closed
    const L = clamp((envS(tl) - lo) / (hi - lo) * gain);          // loudness with contrast (floor lo, ceiling hi), 0..1
    if (L < 0.06) return null;                                   // voice silent: closed
    if (!s) { return { viseme_aa: VIS_MAX * L, jawOpen: JAW_MAX * L }; } // between words: voice only
    if (s.lips && tl < s.a + 0.05) return { [s.lips]: 0.42, viseme_aa: 0.18 * L, jawOpen: 0.14 * L };      // lips together / teeth on lip
    const u = clamp((tl - s.a) / max(0.05, s.b - s.a));
    const k = (0.35 + 0.65 * clamp(min((tl - s.a) / 0.07, (s.b - tl) / 0.09))) * (0.8 + 0.2 * sin(PI * u));
    const colour = s.vis === 'viseme_aa' ? 0 : 0.6;               // share of the vowel shape that goes to its own viseme
    const aa = VIS_MAX * clamp(shapeW * 1.5 * k * (1 - colour) + (1 - shapeW * 1.5) * L);   // mostly loudness, a little word shape
    const out = { viseme_aa: aa, jawOpen: JAW_MAX * clamp(shapeW * k + (1 - shapeW) * L) };
    if (colour) out[s.vis] = min(VIS_MAX - aa, VIS_MAX * 0.5 * k * colour);
    return out;
  };
}
