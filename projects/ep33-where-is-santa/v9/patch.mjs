import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('client/src/engine/Santa11.js', [
  ["import DATA from './santa-data.json';", "import DATA from './santa-data.json';\nimport { whiten, environmentWhite } from './Santa11White.js';"],
  ["  /** the boy is shorter:", "  environment(pmrem) { super.environment(pmrem); this.envWarm = this.envMap; this.envWhite = environmentWhite(pmrem); }\n\n  camera(cam, shot, u, D) {\n    this.white = !!shot.camera?.glow?.white;\n    if (this.envWhite) this.envMap = this.white ? this.envWhite : this.envWarm;\n    const O = this.fx9?.dream?.overlay?.u; if (O?.uWhite) O.uWhite.value = this.white ? 1 : 0;\n    if (this.white && !this.whitened) { this.whitened = true; whiten(this); }\n    return super.camera(cam, shot, u, D);\n  }\n\n  /** the boy is shorter:"],
]);
edit('client/src/engine/Santa11Fx.js', [
  ['vec3 backC = mix(vec3(0.80, 0.70, 0.93), vec3(1.0, 0.88, 0.93), back.y);', 'vec3 backC = mix(mix(vec3(0.80, 0.70, 0.93), vec3(1.0, 0.88, 0.93), back.y), mix(vec3(0.78, 0.86, 0.97), vec3(0.95, 0.97, 1.0), back.y), uWhite);'],
  ['uniform float uR, uA, uT, uAsp;', 'uniform float uR, uA, uT, uAsp, uWhite;'],
  ['vec3 colr = mix(backC, frontC, front.x);', 'frontC = mix(frontC, mix(vec3(0.86, 0.91, 0.98), vec3(1.0), smoothstep(0.1, 0.85, front.y)), uWhite);\n  vec3 colr = mix(backC, frontC, front.x);'],
  ['  if (!overlay?.mesh) return;', '  if (!overlay?.mesh) return;\n  overlay.u.uWhite = { value: 0 };'],
]);
edit('projects/ep33-where-is-santa/v9/direction.mjs', [
  ["// Blue hour → starry evening. A warm key always comes from the camera side so faces stay bright; the moon is the cool rim.", "// WHITE LIGHT (user, 7 Dec 2026): near-white key, sky fill and rim, no warm tint; the sky alone carries evening -> night."],
  ["cine: { hemi: { sky: k < 0.5 ? '#9AAAE8' : '#8494DA', ground: '#5A4C7A', i: 0.95 - 0.15 * k }, sun: { color: '#FFDDB0', i: 1.9, pos: o.key || [-1.2, 1.6, 2.6] }, rim: { color: '#AFC0FF', i: 1.1 }, env: 0.32,", "cine: { hemi: { sky: '#F0F4FF', ground: '#B4B2BC', i: 1.12 - 0.08 * k }, sun: { color: '#FFFAF5', i: 1.7, pos: o.key || [-1.2, 1.6, 2.6] }, rim: { color: '#EAF0FF', i: 0.9 }, env: 0.36,"],
  ["grade: { exposure: 1.16 - 0.04 * k, sat: 1.12, contrast: 1.07, temp: 0.0, shadows: '#1C2860', highlights: '#FFF1DC', vignette: 0.2, bloom: 0.32,", "grade: { exposure: 1.07 - 0.01 * k, sat: 1.12, contrast: 1.06, temp: 0.0, shadows: '#242C48', highlights: '#FFFFFF', vignette: 0.18, bloom: 0.26,"],
  ['camera: { glow: v.glow,', 'camera: { glow: { ...v.glow, white: true },'],
]);
