import fs from 'node:fs'; const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const keys = ['k', 'cadence_spm', 'stride_L', 'speed_ms', 'slide_cmPerFrame_max', 'slide_perStance_cm_max', 'pelvisLat_cm', 'pelvisYaw_deg', 'pelvisRoll_deg', 'counterRot_corr', 'kneeSwingPeak_deg', 'kneeMidStance_deg', 'armSwing_deg'];
console.log('who    from-to         segs  | ' + keys.join(' | '));
for (const [n, ws] of Object.entries(j.walks)) for (const w of ws) console.log(n.padEnd(6), `${w.from}-${w.to}`.padEnd(14), (w.segs[1] || w.segs[0]).padEnd(22), keys.map((k) => w[k]).join(' | '));
for (const [k, o] of Object.entries(j.windows)) { console.log('WINDOW', k); for (const [n, g] of Object.entries(o)) console.log('  ', n.padEnd(6), keys.slice(1).map((x) => `${x.split('_')[0]} ${g[x]}`).join('  ')); }
console.log('CROUCH', JSON.stringify(j.crouch));
