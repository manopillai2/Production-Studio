const fs = require('fs');
function ed(f, a, b) { let t = fs.readFileSync(f, 'utf8'); const crlf = t.includes('\r\n'); if (crlf) { a = a.split('\n').join('\r\n'); b = b.split('\n').join('\r\n'); } if (t.split(a).length !== 2) throw new Error(f + ': ' + a.slice(0, 80)); fs.writeFileSync(f, t.replace(a, () => b)); }
const E = 'client/src/engine/';
ed(E + 'Toon.js', "  mira_den: fine('mira'", "  // ep 39 v7 (7 Dec 2026, user: mouth breaks while singing): mira5 / leo5 without the jaw drop, the ep 5 fix (smaller opening, lips proud of the skin).\n  mira9: fine('mira', { key: 'mira9', eyeShape: [1.0, 1.05], skew: 1, outfit: 'sweater', hat: 'santa', mouth7: true, mouth9: true }),\n  leo9: fine('leo', { key: 'leo9', eyeShape: [1.03, 1.13], skew: -1, outfit: 'pyjamas', hat: 'elf', wideMouth: 1.2, mouth7: true, mouth9: true }),\n  mira_den: fine('mira'");
ed(E + 'SceneEngine.js', "a.actor.toon === 'mira5' || a.actor.toon === 'leo5' ||", "a.actor.toon === 'mira5' || a.actor.toon === 'leo5' || a.actor.toon === 'mira9' || a.actor.toon === 'leo9' ||");
// white light (opt-in p.white): the room's and the tree's warm lamps become warm-white
ed(E + 'Xmas5.js', "  noCollide(g);\n  return { group: g, pose: (u) => base.pose(u), onCamera: base.onCamera };", "  if (p.white) g.traverse((o) => { if (o.isPointLight) { o.color.set('#FFF3E6'); o.intensity *= 0.6; } }); // opt-in (ep 39 v7): warm-white lamps; flames stay orange\n  noCollide(g);\n  const hearth = []; if (p.white) g.traverse((o) => { if (o.isPointLight) hearth.push([o, o.intensity]); });\n  return { group: g, pose: (u) => { base.pose(u); for (const [l, i] of hearth) l.intensity = i; }, onCamera: base.onCamera };");
ed(E + 'Xmas.js', "const l = new THREE.PointLight('#FFC978', p.light ?? 1.6, 4, 1.5);", "const l = new THREE.PointLight(p.white ? '#FFF3E6' : '#FFC978', p.light ?? 1.6, 4, 1.5);");
// the living kitten (opt-in kitten5.alive9; kitten5.t0 = shot start, so idle motion runs on song time and never restarts at a cut)
ed(E + 'Tree5Pet.js', "    // contact: lean the head into a hand", "    if (S.alive9) this.alive(S, u, { wake, lay, sit, purr });\n    // contact: lean the head into a hand");
ed(E + 'Tree5Pet.js', "  /** where a look target is, in world space */", `  /** small, uneven, cat-like life: curious head tilts that move and then hold, kneading paws while purring, a travelling tail wave, weight shifts */
  alive(S, u, { wake, lay, purr }) {
    const T = u + (S.t0 || 0); const rnd = (i, k) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) - 0.5; };
    const held = (every, k, move) => { const n = Math.floor(T / every); const w = ease((T - n * every) / move); return rnd(n - 1, k) * (1 - w) + rnd(n, k) * w; };
    const roll = held(2.3, 1, 0.55) * 30 * RAD * wake, yaw = held(1.7, 2, 0.4) * 26 * RAD * wake, nod = held(2.9, 3, 0.6) * 14 * RAD * wake;
    this.turn(BONE.head, nod, yaw, roll); this.turn(BONE.neck, nod * 0.4, yaw * 0.3, roll * 0.25);
    this.turn(BONE.body, 0, held(4.1, 4, 1.2) * 5 * RAD * wake, held(3.7, 5, 1.1) * 6 * RAD * wake);
    this.turn(BONE.chest, sin(T * 2.3) * 2.2 * RAD, 0, 0);
    // kneading: the front paws press in turn while it purrs; awake and quiet, one paw lifts now and then
    const knead = purr * wake * (1 - lay); const n = Math.floor(T / 3.1); const lift = n % 2 ? pulse(T, n * 3.1 + 0.4, 0.9) * wake * (1 - lay) : 0;
    for (const [k, ph] of [['fl', 0], ['fr', PI]]) this.turn(this.legs[k].bone.name, -max(0, sin(T * 6.5 + ph)) * 20 * RAD * knead - (k === 'fl' ? lift * 38 * RAD : 0));
    BONE.tail.forEach((name, i) => this.turn(name, sin(T * 1.9 - i * 1.1) * (4 + i * 3) * RAD * wake, sin(T * 1.3 - i * 0.9) * (6 + i * 5) * RAD * wake + (i === 3 ? pulse(T, Math.floor(T / 2.6) * 2.6, 0.5) * sin(T * 14) * 22 * RAD * wake : 0), 0));
    this.turn(BONE.ear, 0, 0, pulse(T, Math.floor(T / 1.9) * 1.9 + 0.3, 0.35) * sin(T * 40) * 0.32 * wake);
  }
  /** where a look target is, in world space */`);
ed(E + 'Tree5Pet.js', "(sin(u * 3.5) * 8 * wgt) * RAD);", "(sin(u * 3.5) * 8 * wgt) * RAD);\n      if (S.alive9) { const rub = sin((u - c.from) * 2.4); this.turn(BONE.neck, -10 * RAD * wgt * max(0, rub), 0, 0); this.turn(BONE.head, -14 * RAD * wgt * max(0, rub), 0, 22 * RAD * wgt * rub); } // pushes up and rubs its head into the hand");
console.log('ok');
