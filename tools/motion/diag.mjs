// Local motion diagnostics: advisory numbers from the posed skeleton. No browser, no rendering, no LLM, never a gate, and it
// changes nothing. One row per character / defect / shot; rows already in the baseline are marked "known".
//   node tools/motion/diag.mjs [ep64v2] [--from s --to s] [--fps 10] [--save-baseline] [--strict]
import fs from 'node:fs'; import path from 'node:path';
import { kit, engine, url, ROOT } from './node-stage.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const STAGES = { ep64v2: { file: 'Twinkle64V2.js', cls: 'Twinkle64V2Stage', shots: 'projects/ep64-twinkle-twinkle/shots.json' } };
const target = args[0] && !args[0].startsWith('--') ? args[0] : 'ep64v2'; const cfg = STAGES[target];
if (!cfg) { console.error(`unknown target ${target} (${Object.keys(STAGES).join(', ')})`); process.exit(2); }
const t0 = Date.now(); const { THREE, load, lib } = await kit();
const M = await import(engine(cfg.file)); const S = await M[cfg.cls].create({ load, lib });
const { sampleLabStage } = await import(url('tools/checks/v1-validation/adapters/lab-sampler.mjs')); const { validate } = await import(url('tools/checks/v1-validation/index.mjs'));
const from = +opt('--from', 0), to = +opt('--to', M.END), fps = +opt('--fps', 10);
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/motion/library/library.json'), 'utf8')); const age = Object.fromEntries((index.clips || []).map((c) => [c.id, c.age || null]));
const people = {}; for (const [n, A] of Object.entries(S.actors)) { const R = A.restPos; const rep = S.lab?.report?.[n] || {}; people[n] = { height: A.height, leg: R.LeftUpLeg.distanceTo(R.LeftLeg) + R.LeftLeg.distanceTo(R.LeftFoot), hipX: Math.abs(R.LeftUpLeg.x - R.Hips.x), ankleY: R.LeftFoot.y, toeY: R.LeftToeBase.y, playRate: S.specs?.[n]?.rateK ?? null, walks: (rep.walks || []).map((w) => ({ clip: w.clip, clipAge: age[w.clip] || null, from: w.from, to: w.to, k: w.k })) }; }
const shots = fs.existsSync(path.join(ROOT, cfg.shots)) ? JSON.parse(fs.readFileSync(path.join(ROOT, cfg.shots), 'utf8')).map((s) => ({ a: s.start_override, b: s.end_override, title: s.title })).filter((s) => s.a != null) : [];
const shotOf = (t) => shots.find((s) => t >= s.a && t < s.b)?.title || `${Math.floor(t / 10) * 10}-${Math.floor(t / 10) * 10 + 10} s`;

const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); const ctx = { cache: {}, cam: null, LOOK: null, rim: null, animals: [], beastRest: {}, lay: null, eyeDegPerW: 15 };
const frames = []; const own = []; // own detectors: [t, who, defect, value, unit]
const Q = () => new THREE.Quaternion();
/** how far the foot's heading is turned away from the shin's heading (deg, seen from above), compared with the rest pose */
const ankleTwist = (A, s) => { const yaw = (v) => Math.atan2(v.x, v.z) * 180 / Math.PI;
  const shin = new THREE.Vector3(0, 0, 1).applyQuaternion(A.b[`${s}Leg`].getWorldQuaternion(Q()).multiply(A.restQ[`${s}Leg`].clone().invert()));
  const toe = A.pos(`${s}ToeBase`).sub(A.pos(`${s}Foot`)); if (Math.hypot(toe.x, toe.z) < 0.6 * A.restPos[`${s}ToeBase`].distanceTo(A.restPos[`${s}Foot`])) return 0; // foot pointing steeply up or down: no readable heading
  const rest = yaw(A.restPos[`${s}ToeBase`].clone().sub(A.restPos[`${s}Foot`]));
  return Math.abs(((yaw(A.pos(`${s}ToeBase`).sub(A.pos(`${s}Foot`))) - yaw(shin) - rest + 540) % 360) - 180); };
const elbow = (A, s) => { const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); return el.clone().sub(sh).angleTo(wr.clone().sub(el)) * 180 / Math.PI; };
const walkElbow = {};
for (let t = from; t <= to + 1e-6; t += 1 / fps) {
  S.pose(t, cam); S.group.updateMatrixWorld(true); const f = sampleLabStage(S, THREE, t, ctx); f.shot = 0; frames.push(f);
  for (const [n, A] of Object.entries(S.actors)) {
    for (const s of ['Left', 'Right']) { const a = ankleTwist(A, s); if (a > 15) own.push([t, n, `ankle twist (${s} foot)`, a, 'deg']); }
    const w = (S.lab?.report?.[n]?.walks || []).find((x) => t >= x.from && t <= x.to && x.to - x.from >= 2);
    if (w) for (const s of ['Left', 'Right']) { const e = (walkElbow[`${n}|${s}|${w.from}`] ||= { n, s, from: w.from, lo: 999, hi: 0 }); const v = elbow(A, s); e.lo = Math.min(e.lo, v); e.hi = Math.max(e.hi, v); }
  }
}
for (const e of Object.values(walkElbow)) if (e.hi - e.lo < 15 && e.from >= from) own.push([e.from, e.n, `stiff elbow in a walk (${e.s})`, e.hi - e.lo, 'deg range']);

const rows = new Map();
const add = (who, defect, t, value, count = 1) => { const k = `${who}|${defect}|${shotOf(t)}`; const r = rows.get(k) || { who, defect, shot: shotOf(t), first: t, count: 0, worst: null }; r.count += count; r.first = Math.min(r.first, t); if (value != null && (r.worst == null || (/elbow/.test(defect) ? parseFloat(value) < parseFloat(r.worst) : parseFloat(value) > parseFloat(r.worst)))) r.worst = value; rows.set(k, r); };
for (const [t, n, defect, v, unit] of own) add(n, defect, t, `${v.toFixed(0)} ${unit}`);
const R = validate(frames, { people, animals: {}, singers: [], vocal: null, fps }, { only: ['movement', 'foot-sliding', 'gaze', 'attachment', 'contact'] });
const errors = R.areas.filter((a) => a.status === 'ERROR').map((a) => a.summary);
for (const a of R.areas) for (const f of a.findings || []) if (['critical', 'high'].includes(f.severity)) add(f.who, String(f.issue).replace(/[\d.]+/g, 'N'), f.from ?? 0, String(f.measured).slice(0, 60));

const dirOut = path.join(ROOT, 'logs/motion-diag'); fs.mkdirSync(dirOut, { recursive: true });
const baseFile = path.join(dirOut, `baseline-${target}.json`); const base = new Set(fs.existsSync(baseFile) ? JSON.parse(fs.readFileSync(baseFile, 'utf8')) : []);
const list = [...rows.entries()].map(([key, r]) => ({ key, ...r, known: base.has(key) })).sort((a, b) => a.first - b.first);
if (args.includes('--save-baseline')) fs.writeFileSync(baseFile, JSON.stringify(list.map((r) => r.key)));
fs.writeFileSync(path.join(dirOut, `report-${target}.json`), JSON.stringify({ target, from, to, fps, errors, rows: list }, null, 1));
const byDefect = {}; for (const r of list) { const d = (byDefect[r.defect] ||= { rows: 0, fresh: 0, people: new Set() }); d.rows++; if (!r.known) d.fresh++; d.people.add(r.who); }
for (const [d, v] of Object.entries(byDefect).sort((a, b) => b[1].rows - a[1].rows)) console.log(`${String(v.rows).padStart(4)} rows (${v.fresh} new)  ${d}  [${[...v.people].join(', ')}]`);
for (const e of errors) console.log(`detector error: ${e}`);
console.log(`${list.length} rows, ${list.filter((r) => !r.known).length} new, ${((Date.now() - t0) / 1000).toFixed(0)} s. Full list: logs/motion-diag/report-${target}.json (advisory only)`);
process.exit(args.includes('--strict') && list.some((r) => !r.known) ? 1 : 0);
