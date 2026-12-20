// Proof that a NEW episode gets the shared motion without copying anything: a made-up 12 s scene (a toddler and a grown-up
// walk to a mark) built only from engine/motion. Numbers only, no rendering.
//   node tools/motion/test-new-episode.mjs
import { kit, engine } from './node-stage.mjs';
const { load, lib } = await kit();
const { loadMotion, STABLE } = await import(engine('motion/index.js'));
const motion = await loadMotion('new-episode-not-yet-delivered');
const { Person } = await import(engine('Hill45Rig.js')); const hands = await import(engine('Manger58Hands.js'));
const src = await import(engine('Twinkle64V2.js')); // only to borrow two existing character models and their heights
const actor = async (n) => { const c = src.CAST.find((x) => x[0] === n); const A = new Person(await load(c[1][0]), n); A.height = c[2]; A.headHalf = c[2] * c[3] * 0.53; A.k = 1; hands.measureBody(A); try { hands.measureMore(A); } catch { /* rig without robe chains */ } hands.rigHands(A); return A; };
const people = [
  { name: 'little', profile: 'toddler', actor: await actor('teo'), start: [0, 0, 0], events: [{ walk: 1, to: [[0, 1.2]] }] },
  { name: 'grown', profile: 'adult', actor: await actor('granny'), start: [0.8, 0, 0], events: [{ walk: 1, to: [[0.8, 3]] }] },
];
const cast = new motion.MotionCast({ lib, end: 12, people }).bake();
let ok = motion.VERSION === STABLE; console.log(`motion version loaded: ${motion.VERSION} (latest stable: ${STABLE})`);
for (const p of cast.people) {
  const rep = cast.lab.report[p.name]; const T = cast.lab.B[p.name]; cast.pose(11);
  const moved = Math.hypot(T.px[T.F - 1] - p.start[0], T.pz[T.F - 1] - p.start[1]); const w = rep.walks[0];
  const finite = T.q.every(Number.isFinite) && T.fix.Left.every(Number.isFinite);
  const good = finite && !!w && moved > 1 && !rep.log.length; ok &&= good;
  console.log(`${good ? 'ok  ' : 'FAIL'} ${p.name.padEnd(6)} ${p.profile.padEnd(7)} clip ${w?.clip}  travelled ${moved.toFixed(2)} m  speed ${w?.mps} m/s`);
}
console.log(ok ? 'PASSED' : 'FAILED'); process.exit(ok ? 0 : 1);
