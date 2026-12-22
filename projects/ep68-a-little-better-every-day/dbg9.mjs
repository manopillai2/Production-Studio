import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { MotionCast } = await import(engine('motion/v2/index.js'));
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const A = s.actors.teo;
const D = Math.PI / 180;
const people = [{ name: 'teo_w1', who: 'teo', profile: 'toddler', actor: A, start: [1.6, 0.6, 90], events: [{ walk: 1, to: [[3.1, 0.6]], arrive: 5, short: true }], fullBodyLock: true }];
const cast = new MotionCast({ lib, ground: s.ground, end: 20, people });
for (const p of cast.people) { p.spec.end = 20; p.spec.events = p.events;
  for (let it = 0; it < 4; it++) { const plan = cast.lab.compile(p.name, p.spec); const E = p.events.filter((e) => e.walk != null); plan.walks.forEach((w, i) => { const e = E[i]; if (!e?.arrive) return; const have = w.to - w.from - 0.35, want = Math.max(0.5, e.arrive - w.from - 0.35); e.vk = Math.max(0.15, Math.min(3.5, (e.vk ?? 1) * (have / want))); }); } }
cast.bake({});
const lab = cast.lab;
for (const t of [0.5, 1, 2, 3, 4, 5, 6]) { A.reset(); const [f, k] = lab.frameOf(t); lab.applyFrame(A, lab.B['teo_w1'], f, k, cast.P['teo_w1'], true); console.log(t, A.pos('Hips').toArray().map((v) => v.toFixed(2)).join(','), 'toeL', A.pos('LeftToeBase').y.toFixed(3)); }
process.exit(0);
