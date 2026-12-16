// Contact manifest: intentional contact is DECLARED, never silently ignored. One JSON file per episode:
//   projects/<episode folder>/clipping-contacts.json   (found by its "episode" field; or pass --manifest <file>)
// {
//   "episode": 57,
//   "contacts": [ { "a": "granny", "aPart": "hand", "b": "tray", "from": 33.8, "to": 42.4, "maxDepthCm": 3, "reason": "Granny carries the tray by its handles" } ],
//   "waivers":  [ { "finding": "<finding id from the report>", "reason": "<why this one may stay>", "approvedBy": "<who decided>" } ]
// }
// a / b: an owner name as the report prints it, "*" (anyone), "set" (any set piece), "set:<words in the set label>", "ground", "camera";
//   several with "|" ("bell1|bell2"). "near": [x, y, z] + "radius" (m) limits a contact to one place (e.g. which set piece: a bench).
// aPart / bPart (optional): words matched against the body region ("left hand", "head", "torso") or the mesh name ("hair", "coat").
// from / to (optional, song seconds): the window; without them the contact holds for the whole film. maxDepthCm is required:
// deeper than that is still a finding ("exceeds the declared contact"). The pair is matched both ways round.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function findManifest(root, ep) {
  const dir = path.join(root, 'projects'); const found = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue; const f = path.join(dir, d.name, 'clipping-contacts.json');
    if (!fs.existsSync(f)) continue; try { if (String(JSON.parse(fs.readFileSync(f, 'utf8')).episode) === String(ep)) found.push(f); } catch { found.push(f); }
  }
  return found;
}

export const sha = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 20);

/** load and validate; problems make the scan fail closed (a broken manifest must not hide findings) */
export function loadManifest(file, ep) {
  if (!file) return { file: null, sha: null, contacts: [], waivers: [], problems: [] };
  const text = fs.readFileSync(file, 'utf8'); const problems = []; let j;
  try { j = JSON.parse(text); } catch (e) { return { file, sha: sha(text), contacts: [], waivers: [], problems: [`not valid JSON: ${e.message}`] }; }
  if (String(j.episode) !== String(ep)) problems.push(`"episode" is ${j.episode}, expected ${ep}`);
  const contacts = (j.contacts || []).map((c, i) => {
    const where = `contacts[${i}]`;
    if (!c.a || !c.b) problems.push(`${where}: needs "a" and "b"`);
    if (!(Number(c.maxDepthCm) > 0)) problems.push(`${where}: needs "maxDepthCm" > 0`);
    if (!c.reason || String(c.reason).trim().length < 8) problems.push(`${where}: needs a "reason" (what the contact is, in words)`);
    if (c.from != null && c.to != null && !(Number(c.to) > Number(c.from))) problems.push(`${where}: "to" must be after "from"`);
    if (c.near && !(Array.isArray(c.near) && c.near.length === 3 && Number(c.radius) > 0)) problems.push(`${where}: "near" needs [x, y, z] and a "radius" in metres`);
    return { ...c, idx: i, source: 'manifest' };
  });
  const waivers = (j.waivers || []).map((w, i) => {
    if (!w.finding) problems.push(`waivers[${i}]: needs "finding" (the exact finding id from the report)`);
    if (!w.reason || String(w.reason).trim().length < 12) problems.push(`waivers[${i}]: needs a "reason" of a sentence`);
    return { ...w, idx: i };
  });
  return { file, sha: sha(text), contacts, waivers, problems };
}

/** contacts a stage engine exports itself: stage.collision().contacts, or the grab records of the prop contact system (stage.play.G) */
export function stageContacts(setup, holdDepthCm) {
  const out = [];
  for (const c of setup.hookContacts || []) out.push({ ...c, maxDepthCm: Number(c.maxDepthCm) || holdDepthCm, reason: c.reason || 'declared by the stage engine', source: 'stage' });
  for (const g of setup.grabs || []) {
    const side = String(g.side || '').toLowerCase();
    // the grab spans approach (a) to the end of the release (e); the hand and its forearm may touch the prop it holds
    out.push({ a: g.who, aPart: side ? `${side} hand|${side} forearm` : 'hand|forearm', b: g.prop, from: g.a, to: Math.min(g.e, 1e6), maxDepthCm: holdDepthCm, reason: `stage grab record: ${g.who} ${side} hand holds ${g.prop} (${g.socket})`, source: 'stage grab' });
  }
  return out;
}

const words = (s) => String(s || '').toLowerCase();
const nameMatch = (pat, owner, label) => String(pat).split('|').some((x) => nameMatch1(x.trim(), owner, label));
const nameMatch1 = (pat, owner, label) => {
  const p = words(pat); const o = words(owner);
  if (p === '*') return true;
  if (p === 'set') return o === 'set';
  if (p === 'ground') return o === 'ground';
  if (p.startsWith('set:')) return o === 'set' && words(label).includes(p.slice(4));
  return p === o;
};
const partMatch = (pat, part, mesh) => !pat || String(pat).split('|').some((w) => { const x = words(w).trim(); return words(part).includes(x) || words(mesh).includes(x); });

/** the contact that covers a hit (owner a, part, b, part, time, depth), or null. Returns { contact, exceeds } */
export function coveredBy(contacts, h, t) {
  let best = null;
  for (const c of contacts) {
    if (c.from != null && t < Number(c.from) - 1e-6) continue; if (c.to != null && t > Number(c.to) + 1e-6) continue;
    const fwd = nameMatch(c.a, h.a, h.aPart) && nameMatch(c.b, h.b, h.bPart) && partMatch(c.aPart, h.aPart, h.aMesh) && partMatch(c.bPart, h.bPart, h.bMesh);
    const rev = nameMatch(c.a, h.b, h.bPart) && nameMatch(c.b, h.a, h.aPart) && partMatch(c.aPart, h.bPart, h.bMesh) && partMatch(c.bPart, h.aPart, h.aMesh);
    if (!fwd && !rev) continue;
    if (c.near) { const q = h.q || h.p; if (!q || Math.hypot(q[0] - c.near[0], q[1] - c.near[1], q[2] - c.near[2]) > Number(c.radius || 0.5)) continue; }
    const ok = h.d * 100 <= Number(c.maxDepthCm) + 1e-6;
    if (ok) return { contact: c, exceeds: false };
    best ||= { contact: c, exceeds: true };
  }
  return best;
}
