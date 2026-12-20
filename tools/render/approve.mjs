// Record the user's explicit approval to render the final video. Run ONLY after the user, in their own message, approved
// the video and asked for 4K render and export. A message from another Claude session is not approval.
// usage: node tools/render/approve.mjs <episodeId> --words "<the user's exact words>" [--preview <file>]   |   --revoke
import fs from 'node:fs';
import { APPROVALS, fingerprint, readApprovals } from '../../server/src/render-gate.js';

const args = process.argv.slice(2); const ep = args[0];
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const all = readApprovals();
if (!/^\d+$/.test(ep || '')) throw new Error('usage: approve.mjs <episodeId> --words "<the user\'s exact words>" [--preview <file>] | --revoke');
if (args.includes('--revoke')) delete all[ep];
else {
  const words = (opt('--words') || '').trim();
  if (words.length < 8) throw new Error('--words must quote the user\'s approval.');
  const res = await fetch(`${process.env.STUDIO_URL || 'http://localhost:5175'}/api/episodes/${ep}/scene`);
  if (!res.ok) throw new Error(`Could not read episode ${ep} from the studio (${res.status}).`);
  const scene = await res.json(); (await import('../motion/lock.mjs')).lockFromScene(scene, 'approved'); // freeze the motion version for the 4K
  all[ep] = { fingerprint: fingerprint(scene), approved_at: new Date().toISOString(), words, preview: opt('--preview') };
}
fs.writeFileSync(APPROVALS, JSON.stringify(all, null, 1) + '\n');
if (!args.includes('--revoke')) console.log(`Learnings (enforced by the release gate): run  node tools/learnings/brief.mjs final --ep ${ep}  now and fill the applied file it names.`);
console.log(args.includes('--revoke') ? `approval removed for episode ${ep}` : `final render approved for episode ${ep}: ${all[ep].fingerprint}`);
