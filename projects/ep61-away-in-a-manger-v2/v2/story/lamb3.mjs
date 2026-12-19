import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const r = (v) => v.toArray().map((x) => +x.toFixed(3));
for (let t = 216.0; t <= 225; t += 0.25) { S.pose(t, cam); const A = S.actors.teo; const u = S.used.teo?.Left; console.log(t.toFixed(2), 'lambHead', r(S.lamb.headPoint), 'st', JSON.stringify({ look: S.lamb.state.look && r(S.lamb.state.look), w: +S.lamb.state.lookWeight.toFixed(2), lift: +(S.lamb.state.lift||0).toFixed(2), yaw: S.lamb.state.headYaw, dip: S.lamb.state.headDip }), 'teoR', r(A.pos('RightHand')), 'teoL', r(A.pos('LeftHand')), u ? `w${u.w.toFixed(2)} miss${(u.miss * 100).toFixed(1)}` : ''); }
process.exit(0);
