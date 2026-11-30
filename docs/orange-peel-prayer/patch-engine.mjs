// One-time engine patch for "Orange Peel Prayer" (already applied once; kept for the record). Opt-in only:
// new toon ids and the Winter equipment, so earlier videos render the same. usage: node patch-engine.mjs (repo root)
import fs from 'node:fs';
const F = 'client/src/engine/Toon.js'; let s = fs.readFileSync(F, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
if (s.includes('holly_snow')) throw new Error('already applied');
const sub = (a, b) => { if (s.split(a).length !== 2) throw new Error('not unique: ' + a.slice(0, 70)); s = s.replace(a, () => b); };
sub(`};
const REST = {`, `};
// "Orange Peel Prayer": winter versions with finer hair, softer face shading, cheeks that rise with a smile and a fuller
// mouth. New ids only, so videos that use 'leo' / 'mira' render exactly as before.
const fine = (base, look) => ({ ...TOONS[base], fine: true, child: base === 'leo', outfit: 'winter', hat: 'none', ...look });
Object.assign(TOONS, {
  holly: fine('mira', { key: 'holly', top: '#1F8E86', trim: '#FFF1DC', legs: '#4A3C8C', shoes: '#C8483E' }),
  holly_snow: fine('mira', { key: 'holly', top: '#C22A4E', trim: '#FFF1DC', legs: '#2F4C8C', shoes: '#6E3E26', hat: 'bobble', hatColor: '#F2B22E', scarf: '#F2B22E' }),
  sunny: fine('leo', { key: 'sunny', top: '#E8A21E', trim: '#FFF1DC', legs: '#2C5C9C', shoes: '#8A3C2C' }),
  sunny_snow: fine('leo', { key: 'sunny', top: '#2E8A52', trim: '#FFF1DC', legs: '#7A4A2E', shoes: '#5A2E1E', hat: 'bobble', hatColor: '#D8343E', scarf: '#D8343E' }),
});
const REST = {`);
// face shading and living cheeks
sub('const g = shared(`head:${W.skin}`, () => {', "let g = shared(`head:${W.skin}${W.fine ? ':fine' : ''}`, () => {");
sub(`const c = sb.clone().lerp(bl, b); C.push(c.r, c.g, c.b); }`, `const c = sb.clone().lerp(bl, b);
      if (W.fine && z > 0) { const soft = (cx, cy, sx, sy) => exp(-(((abs(x) - cx) ** 2) / sx + ((y - cy) ** 2) / sy));
        c.lerp(bl, 0.2 * soft(0.55, -0.33, 0.09, 0.05)).lerp(col('#ffd9ba'), 0.2 * exp(-((x * x) / 0.12 + ((y - 0.34) ** 2) / 0.05))).lerp(col('#ffd9ba'), 0.16 * soft(0.46, -0.2, 0.025, 0.006))
          .lerp(col('#b4694c'), 0.17 * soft(0.4, -0.1, 0.05, 0.05)).lerp(bl, 0.12 * exp(-((x * x) / 0.01 + ((y + 0.68) ** 2) / 0.008))); }
      if (W.fine) c.lerp(col('#9c5a42'), 0.22 * (1 - smooth(-1, -0.62, y)));
      C.push(c.r, c.g, c.b); }`);
sub(`const head = mesh(g, skin);`, `if (W.fine) g = g.clone(); // its own copy: the cheeks move
  const rest = W.fine ? g.attributes.position.array.slice() : null; let lastCheek = 0;
  const cheeks = (E) => { if (!W.fine) return; const k = Math.round(max(0, min(1.2, E.smile - 0.35 + E.happy * 0.4)) * 20) / 20; if (k === lastCheek) return; lastCheek = k;
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = rest[i * 3] / 0.62, y = rest[i * 3 + 1] / 0.62, z = rest[i * 3 + 2]; const w = z > 0 ? exp(-(((abs(x) - 0.6) ** 2) / 0.04 + ((y + 0.31) ** 2) / 0.025)) : 0; P.setXYZ(i, rest[i * 3] * (1 + 0.025 * k * w), rest[i * 3 + 1] + 0.016 * k * w, z + 0.026 * k * w); }
    P.needsUpdate = true; g.computeVertexNormals(); };
  const head = mesh(g, skin);`);
sub(`const apply = (E, blink) => {`, `const dimples = W.fine ? [-1, 1].map((s) => { const p = surf(s * 0.205, my + 0.012, 0.004); const d = tube([[-s * 0.004, 0.022, 0], [s * 0.008, 0, 0.002], [-s * 0.002, -0.02, 0]], (t) => 0.0035 * sin(PI * t) + 0.001, mat(col(W.skin).lerp(col(W.lip), 0.55)), { seg: 10, sides: 8 }); d.position.copy(p); H.add(d); return d; }) : [];
  const apply = (E, blink) => {`);
sub(`    mouth(E);
  };`, `    mouth(E); cheeks(E);
    for (const d of dimples) { const k = smooth(0.7, 1, E.smile) * (1 - smooth(0.5, 0.8, E.open)); d.visible = k > 0.1; d.scale.setScalar(max(0.01, k)); }
  };`);
sub(`const wHalf = 0.15 * E.wide * (1 - 0.42 * E.round), open = E.open * 0.17;`, `const wHalf = 0.15 * E.wide * (1 - 0.42 * E.round) * (W.fine ? 1 + 0.08 * max(0, E.smile - 0.5) : 1), open = E.open * (W.fine ? 0.185 : 0.17);`);
sub(`line(lips[0], upper, 0.009); line(lips[1], isOpen ? lower : (u) => upper(u) - 0.012 * (1 - u * u), isOpen ? 0.013 : 0.007);`, `line(lips[0], upper, W.fine ? 0.01 : 0.009); line(lips[1], isOpen ? lower : (u) => upper(u) - (W.fine ? 0.017 : 0.012) * (1 - u * u), isOpen ? (W.fine ? 0.016 : 0.013) : (W.fine ? 0.01 : 0.007));`);
// hair: strands on the cap, finer and more varied curls
sub(`const hairs = (W.curls ? [W.hair, '#63341d', '#3c1d10'] : [W.hair]).map((c) => mat(c, { roughness: 0.46, sheenColor: col('#c07a4a'), sheen: 0.7 }));`, `const hairs = (W.curls ? [W.hair, '#63341d', '#3c1d10'] : W.fine ? [W.hair, '#4c2414', '#27100a'] : [W.hair]).map((c) => mat(c, { roughness: W.fine ? 0.4 : 0.46, sheenColor: col(W.fine ? '#e09a62' : '#c07a4a'), sheen: 0.7 }));
  const hairKey = \`hair:\${W.hair}\${W.fine ? \`:\${W.key}:\${W.hat}\` : ''}\`;`);
sub(`const cm = hairs[0].clone(); cm.side = THREE.DoubleSide; H.add(mesh(cg, cm));`, `const cm = hairs[0].clone(); cm.side = THREE.DoubleSide;
  if (W.fine) { const uv = []; for (let i = 0; i <= NA; i++) for (let j = 0; j <= NB; j++) uv.push(i / NA, j / NB); cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cm.color.set('#ffffff');
    cm.map = canvasTex(\`strands:\${W.hair}\`, (x, w, h) => { let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; x.fillStyle = W.hair; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const px = r() * w; x.strokeStyle = r() > 0.55 ? 'rgba(196,122,72,0.34)' : 'rgba(10,3,0,0.32)'; x.lineWidth = 1 + r() * 2.4; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + 30 * (r() - 0.5), h * 0.35, px + 50 * (r() - 0.5), h * 0.7, px + 40 * (r() - 0.5), h); x.stroke(); } }); }
  H.add(mesh(cg, cm));`);
sub('const done = geoCache.has(`hair:${W.hair}`);', 'const done = geoCache.has(hairKey);');
sub(`if (c.some((q) => V(...q.toArray()).applyMatrix4(hatInv).y > -0.04)) return;`, `if (W.hat !== 'none' && c.some((q) => V(...q.toArray()).applyMatrix4(hatInv).y > -0.04)) return;`);
sub(`for (let i = 0; i < 430; i++) { const y = 1 - 2 * (i + 0.5) / 430, ph = i * 2.39996, r = sqrt(1 - y * y), x = sin(ph) * r, z = cos(ph) * r; if (y < line(z, x) + 0.015 || y > 0.74) continue; curl(onHead(Math.acos(y), Math.atan2(x, z), 0.65), 0.043 + rnd() * 0.02, 0.028); }`, `const N = W.fine ? 620 : 430; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, ph = i * 2.39996, r = sqrt(1 - y * y), x = sin(ph) * r, z = cos(ph) * r; if (y < line(z, x) + 0.015 || y > (W.hat === 'none' ? 1 : 0.74)) continue; if (W.fine) curl(onHead(Math.acos(y), Math.atan2(x, z), 0.645 + rnd() * 0.022), 0.032 + rnd() * 0.034, 0.014 + rnd() * 0.012); else curl(onHead(Math.acos(y), Math.atan2(x, z), 0.65), 0.043 + rnd() * 0.02, 0.028); }`);
sub(`const tie = mesh(new THREE.TorusGeometry(0.1, 0.032, 14, 36), mat('#e8b23a', { roughness: 0.35 }),`, `if (W.fine) for (let i = 0; i < 7; i++) { const a = i * 0.9; H.add(tube([[s * 0.62, -0.18, -0.16], [s * (0.76 + 0.05 * sin(a)), -0.34 - 0.012 * i, -0.16 + 0.1 * cos(a)], [s * (0.68 + 0.07 * cos(a)), -0.5 - 0.015 * i, -0.14 + 0.08 * sin(a)], [s * (0.75 + 0.04 * sin(a * 2)), -0.62 - 0.012 * (i % 3), -0.12 + 0.07 * cos(a * 2)]], (t) => 0.036 * (1 - t * 0.85), hairs[i % 3], { seg: 20, sides: 8 })); }
      const tie = mesh(new THREE.TorusGeometry(0.1, 0.032, 14, 36), mat(W.fine ? '#e0334a' : '#e8b23a', { roughness: 0.35 }),`);
sub('for (let i = 0; i < 9; i++) { const u = i / 8; H.add(tube(', `if (W.fine) for (let i = 0; i < 46; i++) { const u = i / 45, o = 0.668 + 0.008 * rnd(); H.add(tube([onHead(0.28 + 0.1 * rnd(), -0.2 + u * 0.4, o - 0.004), onHead(0.66 + u * 0.1, -0.85 + u * 1.2, o + 0.004), onHead(0.96 + (u - 0.4) ** 2 * 0.95 + 0.05 * rnd(), -1.25 + u * 1.28, o - 0.012)], (t) => 0.011 * (1 - t * 0.85), hairs[i % 3], { seg: 18, sides: 6 })); }
    for (let i = 0; i < 9; i++) { const u = i / 8; H.add(tube(`);
sub('shared(`hair:${W.hair}`, () =>', 'shared(hairKey, () =>');
sub(`const elf = W.hat === 'elf';`, `if (W.hat === 'none') return;
  if (W.hat === 'bobble') { const hat = new THREE.Group(); const wool = (c) => mat(c, { roughness: 0.96, sheen: 1, sheenColor: col('#fff0d0') });
    hat.add(mesh(new THREE.SphereGeometry(0.47, 48, 24, 0, PI * 2, 0, PI / 2), wool(W.hatColor), null, [1.04, 0.86, 1.02]));
    for (let i = 0; i < 36; i++) { const a = (i / 36) * PI * 2; hat.add(tube([0, 1, 2, 3].map((k) => { const t = (k / 3) * 1.35; return [sin(a) * cos(t) * 0.492, sin(t) * 0.41, cos(a) * cos(t) * 0.483]; }), () => 0.012, wool(W.hatColor), { seg: 10, sides: 6 })); }
    const brim = mesh(new THREE.TorusGeometry(0.47, 0.075, 18, 72), wool('#fff4e4')); brim.rotation.x = PI / 2; brim.scale.set(1.03, 1.01, 1); hat.add(brim);
    hat.add(ball(0.14, wool('#fff4e4'), [0, 0.48, 0])); for (let i = 0; i < 70; i++) { const y = 1 - (2 * (i + 0.5)) / 70, ph = i * 2.39996, r = sqrt(1 - y * y); hat.add(ball(0.03, wool('#fff4e4'), [sin(ph) * r * 0.14, 0.48 + y * 0.14, cos(ph) * r * 0.14])); }
    hat.position.copy(hatPos); hat.rotation.copy(hatRot); H.add(hat); return; }
  const elf = W.hat === 'elf';`);
// clothes
sub(`const child = id === 'leo';`, `const child = W.child ?? id === 'leo';`);
sub(`const topM = pj ? knit('pj', '#d3202f', stripes) : knit('sweater', '#b81438', flakes);`, `const win = W.outfit === 'winter';
  const motif = (x) => { x.fillStyle = W.trim; x.fillRect(0, 332, 1024, 16); x.fillRect(0, 590, 1024, 16); for (let i = 0; i < 10; i++) { const cx = i * 102.4 + 50; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, r = k % 2 ? 18 : 42; if (k) x.lineTo(cx + cos(a) * r, 470 + sin(a) * r); else x.moveTo(cx + cos(a) * r, 470 + sin(a) * r); } x.fill(); x.beginPath(); x.arc(cx + 51, 470, 10, 0, 7); x.fill(); } };
  const topM = win ? knit(\`top:\${W.top}\`, W.top, motif) : pj ? knit('pj', '#d3202f', stripes) : knit('sweater', '#b81438', flakes);`);
sub(`const sleeveM = pj ? knit('pj', '#d3202f', stripes, [1, 1.2]) : knit('sweaterPlain', '#b81438');`, `const sleeveM = win ? knit(\`topPlain:\${W.top}\`, W.top) : pj ? knit('pj', '#d3202f', stripes, [1, 1.2]) : knit('sweaterPlain', '#b81438');`);
sub(`const legM = pj ? sleeveM : knit('trousers', '#137a5a');`, `const legM = win ? knit(\`legs:\${W.legs}\`, W.legs) : pj ? sleeveM : knit('trousers', '#137a5a');`);
sub(`const shoeM = mat(pj ? '#d3202f' : '#7a4326', { roughness: 0.7 });`, `const shoeM = mat(win ? W.shoes : pj ? '#d3202f' : '#7a4326', { roughness: 0.7 });`);
sub(`  const sole = box.min.y;`, `  if (W.scarf) { const sm = knit(\`scarf:\${W.scarf}\`, W.scarf);
    ring(y0 + th * 0.975, rw * 0.5, Hh * 0.032, sm); ring(y0 + th * 0.93, rw * 0.54, Hh * 0.022, sm);
    const zf = zAtY(y0 + th * 0.7) + rw * 0.8; const sg = tubeGeo([V(neck.x + rw * 0.22, y0 + th * 0.94, zf - rw * 0.28), V(neck.x + rw * 0.3, y0 + th * 0.76, zf), V(neck.x + rw * 0.33, y0 + th * 0.5, zf + rw * 0.06)], () => Hh * 0.027, { seg: 16, sides: 16 }); skinned(obj, skeleton, sg, sm, spineW); }
  const sole = box.min.y;`);
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(F, s);
const E = 'client/src/engine/SceneEngine.js'; let e = fs.readFileSync(E, 'utf8'); const nl = e.includes('\r\n') ? '\r\n' : '\n';
const sub2 = (a, b) => { if (e.split(a).length !== 2) throw new Error('engine not unique: ' + a); e = e.replace(a, () => b); };
sub2(`import { buildXmas } from './Xmas.js';`, `import { buildXmas } from './Xmas.js';${nl}import { buildWinter } from './Winter.js';`);
sub2(`|| buildXmas(e) || buildCine(e)`, `|| buildXmas(e) || buildWinter(e) || buildCine(e)`);
fs.writeFileSync(E, e); console.log('ok');
