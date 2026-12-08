// Builds v7/direction.mjs from v6/direction.mjs (user feedback of 7 Dec 2026): mouth, continuity, tree, kitten, warm-white light.
const fs = require('fs'); const path = require('path');
let t = fs.readFileSync(path.join(__dirname, '../v6/direction.mjs'), 'utf8').replace(/^\uFEFF/, '').split('\r\n').join('\n');
const ed = (a, b, n = 1) => { const c = t.split(a).length - 1; if (c !== n) throw new Error(`${c} of ${n}: ${a}`); t = t.split(a).join(b); };
const block = (title, fn) => { const i = t.indexOf(title); if (i < 0) throw new Error(title); const s = t.lastIndexOf('{ const s0', i); const e = t.indexOf('\n{ const s0', i); const e2 = t.indexOf('\n// =====', i); const end = Math.min(...[e, e2, t.length].filter((x) => x > 0)); let b = t.slice(s, end); b = fn(b); t = t.slice(0, s) + b + t.slice(end); };
const re = (b, a, c) => { if (!b.includes(a)) throw new Error(`block lacks ${a}`); return b.split(a).join(c); };
const chain = (...p) => (b) => p.reduce((x, [a, c]) => re(x, a, c), b);

// ---- server, faces, eyes ----
ed("const SERVER = 'http://localhost:5175';", "const SERVER = process.env.STUDIO_URL || 'http://localhost:5175';");
ed("{ toon: 'mira5' }", "{ toon: 'mira9', eyes9: true }"); ed("{ toon: 'leo5' }", "{ toon: 'leo9', eyes9: true }");
ed("const SZ = { leo5:", "const SZ = { leo9:"); ed("cs: 0.48, ck: 0.41 }, mira5:", "cs: 0.48, ck: 0.41 }, mira9:");
ed("a.toon === 'leo5'", "a.toon === 'leo9'"); ed("a.toon === 'mira5'", "a.toon === 'mira9'");
// slower head turns
ed("...(ease ? { ease } : {}) }))", "ease: ease ?? 0.75 }))");

// ---- the older felt tree (card 178, as in versions 1-4) with its lights and baubles; three equipment slots stay (ride index) ----
ed("const fir = { type: 'fir5', pos: TREE, starAt: r2(35.74 - t0), ...(o.dim ? { dim: o.dim } : {}) };", "const fir = { type: 'treelights', pos: TREE, r: 0.7, from: 0.5, to: 1.68, star: 1.9, baubles: 22, white: true };");
ed("const lights = { type: 'treelights5', pos: TREE, r: 0.8, starAt: r2(35.74 - t0), ...(o.dim ? { dim: o.dim } : {}) };", "const lights = stars([TREE[0], 2.05, TREE[2] + 0.15], [35.74 - t0], { radius: 0.35, size: 0.05 });");
ed("actors: walk(Object.values(cast)),", "actors: [...walk(Object.values(cast)), { card_id: 178, pos: TREE, scale: 2.18 }],");

// ---- warm-white light ----
ed("fire: 2.0, hideDado: true }", "fire: 1.4, hideDado: true, white: true }");
t = t.replace(/const grade = \{[\s\S]*?const lit = \(a, g = \{\}\) => [^\n]*\n/, `const grade = { exposure: 1.06, sat: 1.08, contrast: 1.05, temp: -0.02, shadows: '#1B2038', highlights: '#ffffff', vignette: 0.2, bloom: 0.32, threshold: 0.88 };
const WARM = {};
const MOON = { cine: { rim: { color: '#cfdcff', i: 1.5 } }, grade: { temp: -0.04 } };
const FIRE = { cine: { sun: { color: '#fff4e8', i: 2.4, pos: [2.6, 2.0, 3.6] } } };
const NIGHT = { cine: { hemi: { sky: '#e6ecff', ground: '#b8b0b4', i: 1.1 }, sun: { color: '#fff8f2', i: 2.2, pos: [1.2, 2.4, 4.6] } }, grade: { exposure: 1.04, vignette: 0.24 } };
const act = (t) => (t < 37.04 ? WARM : t < 70.1 ? MOON : t < 88.2 ? FIRE : NIGHT);
const lit = (a, g = {}) => ({ preset: 'night', grade: { ...grade, ...a.grade, ...g }, cine: { hemi: { sky: '#f2f5ff', ground: '#c4bab6', i: 1.2 }, sun: { color: '#fff6ec', i: 2.5, pos: [1.2, 2.4, 4.6] }, rim: { color: '#eef2ff', i: 1.2 }, env: 0.34, ...a.cine } });
`);
ed("color: '#ffe2a8', intensity: 8", "color: '#fff6ea', intensity: 6"); ed("color: '#ffe0a0', opacity: 0.45", "color: '#fff4e2', opacity: 0.4");

// ---- continuity: three standing places. A = start (shots 1-14), B = by the blue box (14-28), C = by the basket (28-37) ----
ed("const L1 = [-0.45, 0, -1.55], M1 = [0.55, 0, -1.35];", "const AL = [-0.5, 0, -1.3], AM = [0.55, 0, -1.3], BL = [-0.6, 0, -1.7], BM = [0.45, 0, -1.7], RIDE = [1.2, 0, -1.55];");
block('Leo peers under', (b) => { b = re(b, 'leo([-0.8, 0, -1.9], { rot: [0, 0.7, 0]', 'leo(AL, { rot: [0, 0.4, 0]'); const i = b.indexOf(', touch: ['), j = b.indexOf(', sing5: false', i); return b.slice(0, i) + b.slice(j); });
block('Mira says shh', chain(['leo([-0.35, 0, -1.45]', 'leo(AL'], ['mira([0.45, 0, -1.4]', 'mira(AM']));
block('shot(\'What’s beneath the Christmas tree?', chain(['leo([-0.45, 0, -1.4]', 'leo(AL'], ['mira([0.5, 0, -1.4]', 'mira(AM'], ['HF([-0.45, 0, -1.4]', 'HF(AL'], ['HF([0.5, 0, -1.4]', 'HF(AM']));
block('Shake the box and guess', chain(['leo([-0.35, 0, -1.0]', 'leo(AL'], ['mira([0.5, 0, -1.0]', 'mira(AM']));
block('Hear that jingle?', chain(['leo([-0.3, 0, -1.0]', 'leo(AL'], ['mira([0.45, 0, -1.0]', 'mira(AM']));
block('Can you tell?', chain(['leo([-0.3, 0, -1.0]', 'leo(AL'], ['mira([0.55, 0, -1.0]', 'mira(AM'], ['pos: [-0.2, 0, -0.7]', 'pos: [-0.35, 0, -0.98]']));
block('Lift the lid', chain(['const B = [-0.2, 0, -0.75];', 'const B = [-0.05, 0, -1.05];'], ['leo([-0.55, 0, -1.05]', 'leo(AL'], ['mira([0.45, 0, -1.05]', 'mira(AM']));
block('A silver bell!', chain(['const B = [-0.2, 0, -0.75];', 'const B = [-0.05, 0, -1.05];'], ['leo([-0.55, 0, -1.05]', 'leo(AL'], ['mira([0.5, 0, -1.05]', 'mira(AM'], ['yaw: 0.05, elev: 0.1, fov: 34, bottom: 0.26', 'yaw: 0.32, elev: 0.1, fov: 34, bottom: 0.26'], ['yaw: 0.0, elev: 0.1, fov: 34, bottom: 0.26', 'yaw: 0.27, elev: 0.1, fov: 34, bottom: 0.26']));
ed("leo: leo([-1.0, 0, -1.2], { rot: [0, 0.1, 0], lean: LEAN(i, s0, 0.7)", "leo: leo(AL, { rot: [0, 0.1, 0], lean: LEAN(i, s0, 0.7)");
ed("mira: mira([1.15, 0, -1.2], { rot: [0, -0.1, 0], lean: LEAN(i, s0, 0.7)", "mira: mira(AM, { rot: [0, -0.1, 0], lean: LEAN(i, s0, 0.7)");
block('Ring your bell on Christmas night (Leo', chain(['leo([-0.4, 0, -1.15]', 'leo(AL'], ['mira([0.55, 0, -1.2]', 'mira(AM']));
block('Sway again', chain(['leo([-1.0, 0, -1.2]', 'leo(AL'], ['mira([1.15, 0, -1.2]', 'mira(AM']));
block('Bell high on Christmas night', chain(['leo([-1.0, 0, -1.2]', 'leo(AL'], ['mira([1.15, 0, -1.2]', 'mira(AM']));
// shot 14: both walk from A to B
block('Leo hurries to the blue box', chain(['leo([0.7, 0.025, -1.45], { rot: [0, -1.93, 0]', 'leo([AL[0], 0.025, AL[2]], { rot: [0, -2.9, 0]'], ['to: [-0.5, 0.025, -1.9]', 'to: [BL[0], 0.025, BL[2]]'], ['mira([1.5, 0.025, -1.3], { rot: [0, -1.99, 0]', 'mira([AM[0], 0.025, AM[2]], { rot: [0, -2.9, 0]'], ['to: [0.5, 0.025, -1.75]', 'to: [BM[0], 0.025, BM[2]]']));
block('shot(\'What’s beneath the tree? (the blue box)', chain(['leo([-0.2, 0, -1.7]', 'leo(BL'], ['HF([-0.2, 0, -1.7]', 'HF(BL'], ['mira([-0.9, 0, -1.7], { rot: [0, 0.6, 0]', 'mira(BM, { rot: [0, -0.5, 0]'], ['HF([-0.9, 0, -1.7], 0.6', 'HF(BM, -0.5']));
block('Shake the box harder', chain(['pos: [-0.3, 0.3, -0.75]', 'pos: [-0.5, 0.3, -1.35]'], ['leo([-0.3, 0, -1.1]', 'leo(BL'], ['[-0.3, 0.4, -0.7]', '[-0.5, 0.4, -1.3]'], ['mira([0.5, 0, -1.1]', 'mira(BM']));
block('Hear that rattle?', chain(['pos: [-0.2, 0.4, -0.8]', 'pos: [-0.5, 0.4, -1.4]'], ['leo([-0.2, 0, -1.1]', 'leo(BL'], ['[-0.2, 0.4, -0.7]', '[-0.5, 0.4, -1.3]'], ['mira([0.65, 0, -1.1]', 'mira(BM'], ['[-0.2, 0.3, -0.75]', '[-0.5, 0.3, -1.35]'], ['[-0.2, 0.3, -0.75]'.replace('0.2', '0.5').replace('0.75', '1.35'), '[-0.5, 0.3, -1.35]']));
block('What’s inside?', chain(['pos: [-0.45, 0, -0.85]', 'pos: [-0.8, 0, -1.45]'], ['leo([-0.2, 0, -1.1]', 'leo(BL'], ['mira([0.65, 0, -1.1]', 'mira(BM'], ['yaw: 0.0, elev: 0.04, fov: 32 })', 'yaw: -0.28, elev: 0.04, fov: 32 })'], ['yaw: 0.0, elev: 0.04, fov: 32, zoom: 0.96', 'yaw: -0.22, elev: 0.04, fov: 32, zoom: 0.96']));
// the train pops out lower and further from the lens, so it no longer fills the picture
block('One toy train!', chain(['const B = [0.0, 0, -0.85];', 'const B = [-0.05, 0, -1.4];'], ['[B[0], 0.6, B[2] + 0.2], s: 0.8', '[B[0], 0.42, B[2] + 0.3], s: 0.65'], ['[B[0], 0.0, B[2] + 0.55]', '[B[0], 0.0, B[2] + 0.65]'], ['leo([-0.6, 0, -1.15]', 'leo(BL'], ['mira([0.65, 0, -1.15]', 'mira(BM'], ['HF([0.65, 0, -1.15]', 'HF(BM']));
// the ride: each shot's train starts close to where the last one left it, Mommy keeps one place
block('The train rolls onto the rug', chain(["path: [{ t: 0, p: [0.0, -0.3], ry: 1.4 }, { t: s1 - s0, p: [-0.2, -0.45], ry: 0.15 }]", "path: [{ t: 0, p: [-0.05, -0.75], ry: -1.4 }, { t: s1 - s0, p: [-0.4, -0.75], ry: -1.4 }]"], ['mira([0.9, 0, -1.2]', 'mira(RIDE']));
block('the train comes head-on', chain(['trainAt([0, -1.25], [0, -0.5], 0,', 'trainAt([-0.4, -0.95], [-0.25, -0.45], 0.2,'], ['mira([1.15, 0, -1.1]', 'mira(RIDE']));
block('the side pass', chain(['trainAt([-1.25, -0.75], [0.85, -0.75],', 'trainAt([-0.6, -0.65], [0.55, -0.75],'], ['mira([1.25, 0, -1.75]', 'mira(RIDE']));
block('Lean round the bend', chain(['trainAt([-0.2, -0.8], [0.4, -0.6], 0.4,', 'trainAt([0.5, -0.8], [0.15, -0.55], -0.5,'], ['mira([1.1, 0, -1.0]', 'mira(RIDE']));
block('the brakes', chain(['trainAt([1.0, -0.75], [-0.9, -0.75],', 'trainAt([0.45, -0.75], [-0.75, -0.75],'], ['mira([-1.3, 0, -1.7], { rot: [0, 0.5, 0]', 'mira(RIDE, { rot: [0, -0.5, 0]']));
block('Leo is the host', chain(['leo([-0.5, 0, -1.3]', 'leo(BL'], ['mira([0.5, 0, -1.3]', 'mira(BM']));
block('it is gone from the skirt', chain(['leo([-0.4, 0, -1.6]', 'leo(BL'], ['mira([0.5, 0, -1.6]', 'mira(BM'], ['HF([0.5, 0, -1.6]', 'HF(BM']));
// shot 28: the walk from B to the basket; Leo goes first, Mommy passes in front of him
block('Peek around the back', chain(['leo([-0.7, 0.025, -1.75]', 'leo([BL[0], 0.025, BL[2]]'], ['to: [-1.65, 0.025, -2.8], start: 0.0, end: s1 - s0 - 0.1', 'to: [-1.65, 0.025, -2.8], start: 0.0, end: s1 - s0 - 0.6'], ['mira([-0.2, 0.025, -1.0], { rot: [0, -2.05, 0]', 'mira([BM[0], 0.025, BM[2]], { rot: [0, -1.85, 0]'], ['to: [-2.25, 0.025, -2.7], start: 0.5', 'to: [-2.35, 0.025, -2.35], start: 0.15']));
ed('const LEO3 = [-1.65, 0, -2.8], MIRA3 = [-2.25, 0, -2.7];', 'const LEO3 = [-1.65, 0, -2.8], MIRA3 = [-2.35, 0, -2.35];');
ed('const LL = [-1.65, 0, -2.8], ML = [-2.25, 0, -2.7];', 'const LL = [-1.65, 0, -2.8], ML = [-2.35, 0, -2.35];');
ed('mira([-2.25, 0, -2.7], { rot: [0, 0.3, 0]', 'mira([-2.35, 0, -2.35], { rot: [0, 0.65, 0]');
t = t.split('mira(MIRA3, { rot: [0, 0.3, 0]').join('mira(MIRA3, { rot: [0, 0.65, 0]');
block('Hear that purr?', chain(['yaw: 0.05, elev: 0.05, fov: 30 })', 'yaw: -0.25, elev: 0.05, fov: 30 })'], ['yaw: 0.1, elev: 0.05, fov: 30, zoom: 0.97', 'yaw: -0.2, elev: 0.05, fov: 30, zoom: 0.97']));
block('Stroke the kitten', (b) => { b = re(b, 'yaw: 0.1, elev: 0.06, fov: 30 })', 'yaw: 0.34, elev: 0.1, fov: 30 })'); b = re(b, 'yaw: 0.15, elev: 0.06, fov: 30, zoom: 0.97', 'yaw: 0.38, elev: 0.1, fov: 30, zoom: 0.97'); return re(b, ", touch: [{ from: 0.6, hand: 'left', a: 'leo', bone: 'spine2', d: [0, 0, -0.07], short: 0.2 }]", ''); });

// ---- the kitten: alive, one heading, seen from the front in the two clue shots, and it blinks ----
ed("kit = (pos, more = {}) => ({ card_id: ID.kit, pos, scale: 0.34, ...more })", "kit = (pos, more = {}) => ({ card_id: ID.kit, pos, scale: 0.34, alive: true, ...more, ...(more.kitten5 ? { kitten5: { alive9: true, ...more.kitten5 } } : {}), rot: [0, 0.2, 0] })");
ed("yaw: -1.86, elev: 0.06, fov: 30, min: 1.0", "yaw: -0.5, elev: 0.14, fov: 30, min: 1.0"); ed("yaw: -1.82, elev: 0.06, fov: 30, min: 1.0", "yaw: -0.42, elev: 0.14, fov: 30, min: 1.0");
ed("yaw: -1.6, elev: 0.12, fov: 34, min: 1.35", "yaw: 0.45, elev: 0.18, fov: 34, min: 1.35"); ed("yaw: -1.57, elev: 0.12, fov: 34, min: 1.35", "yaw: 0.38, elev: 0.18, fov: 34, min: 1.35");
ed("shots.forEach((s, i) => { const n = shots[i + 1];", "for (const s of shots) for (const a of s.actors) if (a.kitten5) a.kitten5.t0 = s.start_override;\nshots.forEach((s, i) => { const n = shots[i + 1];");
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
console.log('direction.mjs written');
// draft 1 review: the armchair hid Mommy in the kitten corner -> corner moved right and forward; the train covered Leo as it came out
ed('const BASK = [-1.05, 0, -3.25];', 'const BASK = [-0.85, 0, -2.5];');
t = t.split('[-1.65, 0, -2.8]').join('[-1.45, 0, -2.25]').split('[-2.35, 0, -2.35]').join('[-2.1, 0, -1.75]');
ed('to: [-1.65, 0.025, -2.8]', 'to: [-1.45, 0.025, -2.25]'); ed('to: [-2.35, 0.025, -2.35]', 'to: [-2.1, 0.025, -1.75]');
ed('[B[0], 0.42, B[2] + 0.3], s: 0.65', '[B[0] + 0.05, 0.2, B[2] + 0.45], s: 0.55'); ed('s: 1.0, ry: 1.4 }', 's: 0.85, ry: 1.4 }');
block('Leo hurries to the blue box', chain(['yaw: 0.0, elev: 0.08, fov: 42', 'yaw: 0.75, elev: 0.12, fov: 42'], ['yaw: 0.0, elev: 0.1, fov: 42', 'yaw: 0.7, elev: 0.14, fov: 42']));
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
console.log('corner and train adjusted');
// draft 3 review: Leo hidden behind Mommy on the walk -> she passes BEHIND him; blue box in front of the kitten -> moved right of the tree;
// stroking hand short of the fur; walk-shot camera showed the room corner
t = t.split('[-1.45, 0, -2.25]').join('[-1.38, 0, -1.95]').split('[-2.1, 0, -1.75]').join('[-2.05, 0, -2.35]');
ed('to: [-1.45, 0.025, -2.25]', 'to: [-1.38, 0.025, -1.95]'); ed('to: [-2.1, 0.025, -1.75]', 'to: [-2.05, 0.025, -2.35]');
ed('const BASK = [-0.85, 0, -2.5];', 'const BASK = [-0.82, 0, -2.3];');
t = t.split('BASK2[0] - 0.12, 0.3').join('BASK2[0] - 0.06, 0.28').split('BK[0] - 0.12, 0.3').join('BK[0] - 0.06, 0.28');
block('Leo hurries to the blue box', chain(['yaw: 0.75, elev: 0.12', 'yaw: 0.4, elev: 0.12'], ['yaw: 0.7, elev: 0.14', 'yaw: 0.36, elev: 0.14']));
// kitten act: the blue box stands right of the tree; singers: Mommy turns to the lens for her sung lines (side-on lips looked broken)
ed('for (const s of shots) for (const a of s.actors) if (a.kitten5) a.kitten5.t0 = s.start_override;', `for (const s of shots) for (const a of s.actors) if (a.kitten5) a.kitten5.t0 = s.start_override;
shots.forEach((s, i) => { if (i >= 24) for (const e of s.setting.equipment) if (e.type === 'gift5' && e.color === '#2E5FA8') e.pos = [0.45, 0.03, -2.0]; });
for (const s of shots) {
  const D = s.end_override - s.start_override; const sung = L.reduce((n, l) => n + Math.max(0, Math.min(l.end, s.end_override) - Math.max(l.start, s.start_override)), 0);
  const m = s.actors.find((a) => a.toon === 'mira9'); if (!m || m.sing5 === false || m.motion || sung < D * 0.4) continue;
  m.rot = [0, r2((m.rot?.[1] ?? 0) * 0.45), 0];
  const first = m.gaze?.[0]?.to ?? 'front'; const first_t = Math.max(0, L.find((l) => l.end > s.start_override + 0.2).start - s.start_override);
  m.gaze = first === 'front' ? [{ t: 0, to: 'front', ease: 0.75 }] : [{ t: 0, to: first, ease: 0.75 }, { t: r2(first_t + 0.35), to: 'front', ease: 0.7 }];
}`);
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
console.log('draft 3 fixes in');
// draft 4 review: the stroke stopped short of the fur
t = t.split('[-1.38, 0, -1.95]').join('[-1.25, 0, -1.98]').split('[-2.05, 0, -2.35]').join('[-1.95, 0, -2.38]');
ed('to: [-1.38, 0.025, -1.95]', 'to: [-1.25, 0.025, -1.98]'); ed('to: [-2.05, 0.025, -2.35]', 'to: [-1.95, 0.025, -2.38]');
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
// draft 5 checks: Mommy walked through the basket (her line now runs in front of it); her head snapped in shot 19; the stroking hand was held back by `short`
t = t.split('[-1.95, 0, -2.38]').join('[-1.95, 0, -1.55]'); ed('to: [-1.95, 0.025, -2.38]', 'to: [-1.95, 0.025, -1.55]');
ed("{ t: r2(first_t + 0.35), to: 'front', ease: 0.7 }", "{ t: r2(first_t + 0.35), to: 'front', ease: 1.15 }");
t = t.split("hz: 0.6 }, short: 0.7").join("hz: 0.6 }, short: 0.05").split("hz: 0.4 }, short: 0.7").join("hz: 0.4 }, short: 0.05");
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
// draft 6: Leo a little closer for the stroke; Mommy looks forward through the 1.6 s toy-train shot (head snapped)
t = t.split('[-1.25, 0, -1.98]').join('[-1.18, 0, -1.98]'); ed('to: [-1.25, 0.025, -1.98]', 'to: [-1.18, 0.025, -1.98]');
ed("if (shots.length !== 37)", "{ const m = shots[18].actors.find((a) => a.toon === 'mira9'); m.gaze = [{ t: 0, to: 'front', ease: 0.75 }]; }\nif (shots.length !== 37)");
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
// draft 7: the opening upward look made Leo's lids read as smug
ed('[[0.1, 1.2, -2.6], 0.9]', '[[0.1, 0.6, -2.6], 0.9]');
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
// 4K: the title card covered Leo's eyes in shot 1 -> the camera leaves the top of the frame free for the title
ed("if (shots.length !== 37)", "for (const k of shots[0].camera.keys) { k.top = 0.1; k.bottom = 0.1; k.zoom = 1; k.look = { a: 0, h: 0.68 }; k.zoom = 1.12; }\nif (shots.length !== 37)");
fs.writeFileSync(path.join(__dirname, 'direction.mjs'), t);
