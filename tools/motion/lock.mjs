// Version lock for delivered episodes. A locked episode keeps its motion version, and the files that version depends on are
// fingerprinted so any later change to them is reported.
//   node tools/motion/lock.mjs <motionKey>   lock an episode (finish.mjs does this at delivery)
//   node tools/motion/lock.mjs --check       report locked episodes whose motion files changed
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LOCKS = path.join(ROOT, 'client/src/engine/motion/locks.json');
const walk = (rel) => { const abs = path.join(ROOT, rel); if (!fs.statSync(abs).isDirectory()) return [rel]; return fs.readdirSync(abs).sort().flatMap((n) => (/\.bak/.test(n) ? [] : walk(`${rel}/${n}`))); };
const E = 'client/src/engine';
const filesOf = (v) => [`${E}/motion/${v}`, ...(v === 'v1' ? [] : [`${E}/motion/v1`]), `${E}/human/Clip.js`, `${E}/human/util.js`, `${E}/human/HumanBody.js`, `${E}/human/MotionLib.js`, `${E}/Manger58Hands.js`, `${E}/Joy6Hands.js`, 'tools/motion/library'].flatMap(walk);
const hash = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 16);
const read = () => JSON.parse(fs.readFileSync(LOCKS, 'utf8'));

/** state: 'preview' (each delivered preview refreshes the fingerprints, so corrections are allowed), 'approved' (frozen for the
 *  4K) or 'delivered' (frozen for good). The version itself never moves without --relock. */
export function lockEpisode(key, state = 'preview', version) {
  const locks = read(); const old = locks[key];
  if (old?.state === 'delivered' || (old?.state === 'approved' && state === 'approved')) return old;
  const motion = old?.motion || version || JSON.parse(fs.readFileSync(path.join(ROOT, E, 'motion/stable.json'), 'utf8')).stable;
  if (old?.state === 'approved' && state === 'delivered') { old.state = state; fs.writeFileSync(LOCKS, `${JSON.stringify(locks, null, 1)}\n`); return old; } // keep the approved fingerprints
  locks[key] = { motion, state, lockedAt: new Date().toISOString(), three: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/node_modules/three/package.json'), 'utf8')).version, files: Object.fromEntries(filesOf(motion).map((f) => [f, hash(f)])) };
  fs.writeFileSync(LOCKS, `${JSON.stringify(locks, null, 1)}\n`); return locks[key];
}
/** lock every motionKey the episode's shots carry (first delivered preview, and again at delivery as a backup) */
export function lockFromScene(scene, state = 'preview') {
  const keys = new Set([...JSON.stringify(scene).matchAll(/"motionKey":"([^"]+)"/g)].map((m) => m[1]));
  if (!keys.size) console.log('motion: no motionKey on any shot, nothing to lock');
  // a shot's setting may name a candidate version (motionVersion): lock the one the episode really runs
  const settings = scene.shots?.map((s) => s.setting || {}) || [];
  for (const key of keys) { const l = lockEpisode(key, state, settings.find((s) => s.motionKey === key && s.motionVersion)?.motionVersion); console.log(`motion: ${key} is locked to ${l.motion} (${l.state})`); }
  return [...keys];
}
/** move a film to the current stable version: only on the user's explicit request */
export function relockEpisode(key) { const locks = read(); if (locks[key]?.state === 'delivered') throw new Error(`${key} is delivered: rework it as a new version`); delete locks[key]; fs.writeFileSync(LOCKS, `${JSON.stringify(locks, null, 1)}\n`); return lockEpisode(key); }
/** keys in this scene whose approved motion files changed since the approval: a 4K render must not use them */
export function changedSinceApproval(scene) {
  const keys = new Set([...JSON.stringify(scene).matchAll(/"motionKey":"([^"]+)"/g)].map((m) => m[1]));
  return changedLocks().filter((c) => keys.has(c.key) && read()[c.key].state !== 'preview');
}
export function changedLocks() {
  return Object.entries(read()).map(([key, l]) => ({ key, motion: l.motion, changed: Object.entries(l.files).filter(([f, h]) => !fs.existsSync(path.join(ROOT, f)) || hash(f) !== h).map(([f]) => f) })).filter((x) => x.changed.length);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = process.argv[2];
  if (!arg || (arg === '--relock' && !process.argv[3])) { console.error('usage: lock.mjs <motionKey> | --relock <motionKey> | --check'); process.exit(2); }
  if (arg === '--relock') { const r = relockEpisode(process.argv[3]); console.log(`${process.argv[3]}: moved to motion ${r.motion}`); process.exit(0); }
  if (arg === '--check') { const c = changedLocks(); if (!c.length) console.log(`locks OK (${Object.keys(read()).length} locked)`); for (const x of c) console.log(`CHANGED since delivery: ${x.key} (${x.motion}): ${x.changed.join(', ')}`); process.exit(c.length ? 1 : 0); }
  const l = lockEpisode(arg); console.log(`${arg}: motion ${l.motion}, locked ${l.lockedAt}`);
}
