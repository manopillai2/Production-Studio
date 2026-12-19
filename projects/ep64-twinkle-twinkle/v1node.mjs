// Node replica of the V1 validation for episode 64 (diagnostics only; the page-runtime report is the evidence).
//   node v1node.mjs [--from s] [--to s] [--fps 24] [--only movement,foot-sliding,gaze,attachment,contact,faces] [--stubset] [--all]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { load64, ROOT } from './check.mjs';
const V = pathToFileURL(path.join(ROOT, 'tools/checks/v1-validation/')).href;
const { sampleLabStage } = await import(V + 'adapters/lab-sampler.mjs'); const { validate } = await import(V + 'index.mjs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const from = +opt('--from', 0), to = +opt('--to', 251.8), fps = +opt('--fps', 24); const only = opt('--only', null)?.split(',') || ['movement', 'foot-sliding', 'gaze', 'attachment', 'contact'];
const { S, THREE, M } = await load64({ stubSet: args.includes('--stubset') });
const lib = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/motion/library/library.json'), 'utf8')); const age = Object.fromEntries((lib.clips || []).map((c) => [c.id, c.age || null]));
const ctx = { cache: {}, cam: null, LOOK: null, rim: null, animals: [], beastRest: {}, lay: null, eyeDegPerW: 15 };
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
const people = {}; for (const [n, A] of Object.entries(S.actors)) { const R = A.restPos; const leg = R.LeftUpLeg.distanceTo(R.LeftLeg) + R.LeftLeg.distanceTo(R.LeftFoot); const rep = S.lab?.report?.[n] || {};
  people[n] = { height: A.height, leg, hipX: Math.abs(R.LeftUpLeg.x - R.Hips.x), ankleY: R.LeftFoot.y, toeY: R.LeftToeBase.y, playRate: S.specs?.[n]?.rateK ?? null, walks: (rep.walks || []).map((w) => ({ clip: w.clip, clipAge: age[w.clip] || null, from: w.from, to: w.to, k: w.k })) }; }
const meta = { people, animals: {}, singers: [], vocal: null };
const frames = []; for (let t = from; t <= to + 1e-6; t += 1 / fps) { S.pose(t, cam); S.group.updateMatrixWorld(true); const f = sampleLabStage(S, THREE, t, ctx); f.shot = 0; frames.push(f); }
const R = validate(frames, { ...meta, fps }, { only });
console.log(JSON.stringify(R.counts));
for (const a of R.areas) { console.log('==', a.area, a.status, JSON.stringify(a.counts)); for (const f of a.findings || []) if (args.includes('--all') || ['critical', 'high'].includes(f.severity)) console.log(f.severity[0], f.from?.toFixed(1), f.to?.toFixed(1), f.who, f.issue, '|', String(f.measured).slice(0, 130)); }
