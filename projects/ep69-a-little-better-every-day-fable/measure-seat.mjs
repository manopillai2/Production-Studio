// seated sizes per child for the table rebuild (sitPose with the default feet, optional footrest raise): hips, knees, elbows, shoulders, chest front, head top
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const { sitPose } = await import(engine('Silent66Lab.js'));
const { stand2 } = await import(engine('Fable69Lab.js'));
const s = await Fable69Stage.create({ load, lib });
const f = (v) => v.toFixed(3);
for (const n of ['teo', 'ama', 'nico']) { const A = s.day[n]; const C0 = s.body.C[n]; const S = C0.S;
  A.reset(); stand2(A, C0, { at: [0, 0], h: 0, t: 0 }); A.holder.updateMatrixWorld(true);
  console.log(n, 'STAND hip', f(A.pos('Hips').y), 'elbow', f(A.pos('LeftForeArm').y), 'shoulder', f(A.pos('LeftArm').y), 'wrist', f(A.pos('LeftHand').y), 'head', f(A.headPoint().y), 'thighR', f(S.thighR), 'thighLen', f(S.thighLen), 'shin', f(S.shinLen), 'ankle', f(S.ankleY), 'arm', f(A.arm), 'shX', f(A.shoulderX));
  for (const [seat, raise] of [[0.16, 0], [0.2, 0], [0.24, 0], [0.16, 0.12], [0.2, 0.12]]) { const C = { ...C0, ground: (x, z) => raise };
    A.reset(); sitPose(A, C, { t: 90, at: [0, 0], h: 0, s: 1, seat: seat + raise, clip: 'sit_chair_idle' }); A.holder.updateMatrixWorld(true);
    let chest = -9, thighTop = -9; A.obj.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if (b.min.y > A.pos('Hips').y + 0.05 && b.max.z > chest && b.max.y < A.pos('Neck').y) chest = b.max.z; });
    const kn = A.pos('LeftLeg'), hp = A.pos('LeftUpLeg');
    console.log('  seat', seat, 'raise', raise, 'hip', f(A.pos('Hips').y), 'knee', f(kn.y), 'kneeZ', f(kn.z), 'thighTop~', f(Math.max(kn.y, hp.y) + S.thighR), 'elbow', f(A.pos('LeftForeArm').y), 'shoulder', f(A.pos('LeftArm').y), 'chestZ', f(chest), 'toe', f(A.pos('LeftToeBase').y), 'head', f(A.headPoint().y)); }
}
process.exit(0);
