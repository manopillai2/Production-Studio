// Professional-standard upgrades for "Orange Peel Prayer" (applied once; kept for the record). usage from repo root.
import fs from 'node:fs';
const edit = (F, list) => { let s = fs.readFileSync(F, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error(F + ' not unique: ' + a.slice(0, 80)); s = s.replace(a, () => b); }
  fs.writeFileSync(F, crlf ? s.replace(/\n/g, '\r\n') : s); };

// Faces (fine toons only): own eye shapes, slight asymmetry, iris fibres, small eye movements, partial blinks.
edit('client/src/engine/Toon.js', [
  [`  holly: fine('mira', { key: 'holly',`, `  holly: fine('mira', { key: 'holly', eyeShape: [1.0, 1.05], skew: 1,`],
  [`  holly_snow: fine('mira', { key: 'holly',`, `  holly_snow: fine('mira', { key: 'holly', eyeShape: [1.0, 1.05], skew: 1,`],
  [`  sunny: fine('leo', { key: 'sunny',`, `  sunny: fine('leo', { key: 'sunny', eyeShape: [1.03, 1.13], skew: -1,`],
  [`  sunny_snow: fine('leo', { key: 'sunny',`, `  sunny_snow: fine('leo', { key: 'sunny', eyeShape: [1.03, 1.13], skew: -1,`],
  [`eye.rotation.y = s * 0.2; eye.scale.set(1, 1.1, 0.52); H.add(eye);`, `eye.rotation.y = s * 0.2; const shp = W.eyeShape || [1, 1.1]; const odd = W.fine && s === W.skew ? 0.975 : 1; eye.scale.set(shp[0] * odd, shp[1] * odd, 0.52); H.add(eye);`],
  [`ic.push(c.r, c.g, c.b); }`, `if (W.fine && a > 0.52 && a < 0.9) { const th = Math.atan2(ip.getZ(i), ip.getX(i)); c.multiplyScalar(1 + 0.2 * sin(th * 17) + 0.12 * sin(th * 31 + a * 9)); } ic.push(c.r, c.g, c.b); }`],
  [`const upper = (u) => my + E.smile * 0.062 * (u * u - 0.45) + E.round * open * 0.38 * sqrt(max(0, 1 - u * u));`, `const upper = (u) => my + E.smile * 0.062 * (u * u - 0.45) + E.round * open * 0.38 * sqrt(max(0, 1 - u * u)) + (W.fine ? W.skew * 0.0065 * u * max(0, E.smile) : 0);`],
  [`b.m.rotation.z = -b.s * E.browIn * 4.5; }`, `b.m.rotation.z = -b.s * E.browIn * 4.5; if (W.fine && b.s === W.skew) { b.m.position.y += 0.007; b.m.rotation.z += 0.035 * b.s; } }`],
  [`  return { H, apply, mouthAt: V(0, my, surf(0, my).z) };`, `  return { H, apply, fine: !!W.fine, mouthAt: V(0, my, surf(0, my).z) };`],
  [`  const { H, apply, mouthAt } = buildHead(W);`, `  const { H, apply, mouthAt, fine: lively } = buildHead(W);`],
  [`      if (shut != null) { E.lid = max(E.lid, shut);`, `      if (lively) { // small eye movements a few times a second apart, and now and then a half blink
        const n = Math.floor((t + seed) / 0.85); const j = smooth(0, 0.07, (t + seed) - n * 0.85); const hop = (k, m) => rnd(m * 7 + k) - 0.5;
        E.gx += 0.11 * (hop(1, n - 1) + (hop(1, n) - hop(1, n - 1)) * j); E.gy += 0.07 * (hop(2, n - 1) + (hop(2, n) - hop(2, n - 1)) * j);
        const q = ((t + seed * 1.7) % 5.3) / 0.3; if (q < 1) blink = max(blink, 0.45 * sin(PI * q)); }
      if (shut != null) { E.lid = max(E.lid, shut);`],
]);

// Environment: varied firs, softer glows.
edit('client/src/engine/Winter.js', [
  [`const t = fir(hh, hh * 0.34, { tiers: i < 11 ? 6 : 4, per: i < 11 ? 24 : 12, frost: 0.6, seed: i, colours: ['#1D5F56', '#17534C'] }); t.position.set(x, 0, z); t.rotation.y = i;`, `const t = fir(hh, hh * (0.26 + 0.16 * rnd(i, 15)), { tiers: (i < 11 ? 5 : 3) + (i % 3), per: i < 11 ? 24 : 12, frost: 0.35 + 0.45 * rnd(i, 16), seed: i, colours: [['#1D5F56', '#17534C'], ['#24705A', '#1B5C49'], ['#1A5364', '#144656']][i % 3] }); t.position.set(x, 0, z); t.rotation.y = i; t.rotation.z = 0.05 * (rnd(i, 17) - 0.5);`],
  [`const s = at(glow(c, 0.16, 0.85), x, y, z); g.add(s); lights.push(s); }`, `const s = at(glow(c, 0.11, 0.7), x, y, z); g.add(s); lights.push(s); }`],
  [`s.material.opacity = 0.62 + 0.24 * sin(u * 1.1 + i * 1.9) + 0.14 * k; s.scale.setScalar(0.16 * (1 + 0.35 * k));`, `s.material.opacity = 0.46 + 0.18 * sin(u * 1.1 + i * 1.9) + 0.22 * k; s.scale.setScalar(0.11 * (1 + 0.45 * k));`],
  [`const s = at(glow(c, 0.18, 0.6), x, y, B + 0.1);`, `const s = at(glow(c, 0.11, 0.45), x, y, B + 0.1);`],
  [`s.material.opacity = 0.5 + 0.18 * sin(u * 0.9 + i * 1.7); });`, `s.material.opacity = 0.38 + 0.12 * sin(u * 0.9 + i * 1.7); });`],
]);

// Direction: no unison (each character its own timing), less bloom.
edit('projects/ep24-orange-peel-prayer/direction.mjs', [
  [`vignette: 0.24, bloom: 0.42, threshold: 0.85 };`, `vignette: 0.24, bloom: 0.3, threshold: 0.88 };`],
  [`const leanLR = (i, s0) => [0, 1, 2, 3].map((k) => ({ t: r2(Math.max(0, wt(i, 0) - s0) + k * BEAT * 2), a: k % 2 ? 1 : -1, ease: 1.0 }));`, `/** Sway on the beat; each character a little later and bigger or smaller, so nobody moves as a copy. */
const leanLR = (i, s0, late = 0, amp = 1) => [0, 1, 2, 3].map((k) => ({ t: r2(Math.max(0, wt(i, 0) - s0) + late + k * BEAT * 2), a: (k % 2 ? 1 : -1) * amp, ease: r2(1.0 + late) }));`],
  [`lean: leanLR(26, s0), mood: mood(['happy', 0, 1.6], ['laugh', 1.6]) }),`, `lean: leanLR(26, s0, 0.17, 0.75), mood: mood(['happy', 0, 1.6], ['laugh', 1.6]) }),`],
  [`rot: [0, 0.25, 0], gaze: look(['front', 0]), lean: leanLR(27, s0), mood: mood(['delight', 0]) }),`, `rot: [0, 0.25, 0], gaze: look(['holly', 0], ['front', 0.9]), lean: leanLR(27, s0, 0.16, 0.8), mood: mood(['delight', 0]) }),`],
  [`rot: [0, -0.2, 0], gaze: look(['front', 0]), lean: leanLR(27, s0) }),`, `rot: [0, -0.2, 0], gaze: look(['leo', 0], ['front', 1.3]), lean: leanLR(27, s0, 0.31, 1.2) }),`],
]);
console.log('ok');
