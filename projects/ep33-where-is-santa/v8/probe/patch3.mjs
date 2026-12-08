import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('client/src/engine/Santa10.js', [
  ['    if (this.kidSnowman) this.kidSnowman.visible = false;', `    // the black stripe by Santa's nose is his mouth overlay seen from the side (proved by switching it off): front views only
    const S = this.actors.santa; const to = camera.position.clone().sub(S.headPoint()).setY(0).normalize();
    if (to.dot(this.fwd(S).setY(0).normalize()) < 0.82) S.obj.traverse((o) => { if (o.userData?.mouthLayer) o.visible = false; });
    if (this.kidSnowman) this.kidSnowman.visible = false;`],
  ["{ open: name === 'mommy' ? 0.17 : 0.24, wide: 1.14,", "{ open: name === 'mommy' ? 0.24 : name === 'boy' ? 0.42 : 0.28, wide: 1.18,"],
  ['  path(P, spec) {\n', `  /** shot 10: the little boy rises on his toes (as the girl does later) so the window sill does not hide his face */
  gait(P, spec, t) {
    const g = super.gait(P, spec, t);
    if (P === this.actors.boy && t >= 20.9 && t < 23.3) { const w = ramp(t, 20.9, 21.4); g.bob = (g.bob || 0) + 0.1 * w; g.feet = { l: { ...g.feet.l, p: g.feet.l.p.clone().add(V(0, 0.1 * w, 0)) }, r: { ...g.feet.r, p: g.feet.r.p.clone().add(V(0, 0.1 * w, 0)) } }; }
    return g;
  }

  path(P, spec) {
`],
]);
edit('projects/ep33-where-is-santa/v8/direction.mjs', [
  ['[-9.95, 1.42, 0.55], [-9.95, 0.9, -1.55], { fov: 40 }', '[-10.0, 1.48, -0.05], [-9.95, 0.9, -1.55], { fov: 48 }'],
  ['[-3.35, 0.7, -0.35], { fov: 36 }', '[-3.55, 0.7, -0.35], { fov: 38 }'],
  ["[2.0, 1.75, 1.5], [-0.05, 0.6, -0.05], { follow: 'boy', fov: 40 }", "[1.6, 1.75, 1.95], [-0.05, 0.6, -0.05], { follow: 'boy', fov: 40 }"],
]);
