// time course of a retargeted source: hips height (L), knee flex (deg, max of both), trunk pitch (deg fwd), hands height (L), ankle heights, ground speed
import { loadSource } from '../../../../tools/motion/scripts/bake_clip.mjs';
import { loadRig, fk } from '../../../../tools/motion/scripts/lib/rig.mjs';
import { qRot } from '../../../../tools/motion/scripts/lib/quat.mjs';
const rig = loadRig(); const D=180/Math.PI;
for (const id of process.argv.slice(2)) { const s = loadSource(id); const L = s.legLen; console.log('==', id, (s.F/30).toFixed(1)+'s');
 for (let f = 0; f < s.F; f += (+process.env.STEP || 6)) { const h = s.hips[f]; const p = fk(rig, s.q[f], h, [0,0,0,1], [0,0,0]); const P=p.P; const idx=(n)=>['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','RightShoulder','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftHandIndex1','RightHandIndex1','LeftHandThumb1','RightHandThumb1','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase'].indexOf(n);
  const kn=(S)=>{const a=P[idx(S+'Leg')].map((v,k)=>v-P[idx(S+'UpLeg')][k]), b=P[idx(S+'Foot')].map((v,k)=>v-P[idx(S+'Leg')][k]); const na=Math.hypot(...a), nb=Math.hypot(...b); return Math.acos(Math.min(1,(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/na/nb))*D;};
  const sp=P[idx('Spine2')].map((v,k)=>v-P[idx('Hips')][k]); const pitch=Math.atan2(Math.hypot(sp[0],sp[2]), sp[1])*D;
  const g = Math.min(s.F-1,f+6); const v=Math.hypot(s.hips[g][0]-h[0], s.hips[g][2]-h[2])/L*5;
  console.log((f/30).toFixed(1).padStart(5), 'hips', (h[1]/L).toFixed(2), 'knee', kn('Left').toFixed(0).padStart(3), kn('Right').toFixed(0).padStart(3), 'trunk', pitch.toFixed(0).padStart(3), 'handsY', (P[idx('LeftHand')][1]/L).toFixed(2), (P[idx('RightHand')][1]/L).toFixed(2), 'ankY', (s.pts.Left.ankle[f][1]/L).toFixed(2),(s.pts.Right.ankle[f][1]/L).toFixed(2), 'toeY', (s.pts.Left.toe[f][1]/L).toFixed(2), 'v', v.toFixed(2)); } }
