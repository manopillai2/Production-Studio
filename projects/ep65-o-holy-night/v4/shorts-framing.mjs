// Ep 65 v4 (user, 20 Dec 2026, with the 4K approval): v3 plus cutaways in the long all-in-frame stretch 256-297 s (kings, the baby falling asleep). Same solver and rules as v3/direction.mjs. Flag setting.holy65v4.
// Kept shots keep v2's camera (read from v2/shots.json) and lighting; it is re-solved only when its time changed and it now fails a rule it did not
// fail in v2. Cutaway lenses are given and judged with v2's rejection rules (made from v2/direction.mjs: same judge, same solver).
//   PART=i/n node direction.mjs              judge / solve a slice (writes .part<i>.json)
//   MERGE=1 PARTS=n JSON_ONLY=1 node direction.mjs   join, write shots.json and camera-report.json ; without JSON_ONLY also stores episode 65
//   ONLY=C1,C4 node direction.mjs            those only (printed, nothing written)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), EPD = path.resolve(HERE, '..'), ROOT = path.resolve(EPD, '../..');
const B = process.env.STUDIO_URL || 'http://localhost:5200', EP = 65, DUR = 310, FPS = 4, ASPECT = 16 / 9;
const rj = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const TL = rj(path.join(EPD, 'music/timing-lines.json')).lines;
const V1 = rj(path.join(EPD, 'v1-freeze/shots.json'));
const PART = process.env.PART ? process.env.PART.split('/').map(Number) : null;
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

// ------------------------------------------------------------------ shot table (v2/PLAN.md 2.8)
const WHO = { M: 'mama', Mi: 'mira', K: 'kai', T: 'tobi', Ma: 'mary', J: 'joseph', Me: 'melchior', Ca: 'caspar', Ba: 'balthazar', Bb: 'baby', Pita: 'pita', Pip: 'pip', L1: 'lamb1', L2: 'lamb2' };
const L = (from, look, fov) => ({ from, look, fov });
const v1 = (n) => { const c = V1[n - 1].camera.toy; return { from: c.from, look: c.look, fov: c.fov, v1: n }; };
// [no, start, end, family, title, subjects, plan lens, options]
// family: wide | group | walk | two | portrait | close (face) | long (long lens object/baby) | baby
// options: objs [[name, t0, t1]]  share [[who, t0, t1]]  star  keep (v1 camera verbatim)  insert (object only, faces may be left out)  pitch (max deg)
const S = [
  ['01', 0, 4, 'walk', 'Walk out of the farmhouse lane', 'M Mi K', L([-10.6, 0.9, 2.4], [-13.6, 0.85, 1.0], 50), { share: [['mira', 1.2, 4]], also: 'Pip Pita' }],
  ['02', 4, 8, 'portrait', 'Mira lifts her straw star', 'Mi', L([-9.9, 0.8, 1.9], null, 40), { rel: [2.5, 1.2], objs: [['strawStar', 5, 8]], share: [['mira', 5, 8]] }],
  ['03', 8, 11.5, 'two', 'Kai yawns, Mama smiles', 'K M', L([-10.8, 0.6, 3.2], null, 46), { rel: [0.4, 2.2], share: [['kai', 9, 11.5]] }],
  ['04', 11.5, 15.9, 'portrait', 'O holy night: Mama to the lens', 'M', L([-10.5, 0.85, 4.2], [-10.8, 0.9, 0.9], 40), { share: [['mama', 12, 15.9]] }],
  ['05', 15.9, 18.0, 'group', 'The stars are shining', 'M K', L([-8.1, 0.55, 1.7], [-10.8, 1.3, 0.6], 54), { star: [15.9, 18] }],
  ['05i', 18.0, 20.3, 'long', 'The firefly on Mama palm', 'M', L([-10.6, 1.2, 1.9], null, 30), { insert: 1, objs: [['firefly', 18.2, 20.3]] }],
  ['06', 20.3, 24.06, 'group', 'Mira points, Kai waves at the lamb', 'Mi K', L([-9.6, 0.8, 3.8], null, 46), { share: [['kai', 22, 24.06]], also: 'L1' }],
  ['07', 24.06, 28.2, 'portrait', 'The dear birth: hand on heart', 'M', L([-10.2, 1.3, 3.8], [-10.8, 1.2, 0.85], 30), { share: [['mama', 24.2, 28]] }],
  ['08', 28.2, 31.34, 'group', 'Mira waves goodnight', 'Mi K', L([-8.0, 0.8, 2.0], null, 48), { share: [['mira', 28.4, 31]] }],
  ['09', 31.34, 36, 'walk', 'Long lay the world: three in a chain', 'M Mi K', L([-9.0, 0.85, 3.6], null, 50), { rel: [0.8, 2.9] }],
  ['10', 36, 40.5, 'walk', 'Pining: sleepy walk to the well', 'M Mi K', L([-5.0, 0.9, 1.3], [-7.5, 0.85, 1.0], 48), { share: [['kai', 36.5, 40.5]] }],
  ['11', 40.5, 43.5, 'group', 'He appeared: the star blazes', 'M Mi K', L([-5.9, 0.6, 3.6], [-6.6, 1.4, 0.9], 50), { star: [41.44, 43.5] }],
  ['12', 43.5, 47.06, 'two', 'Mama crouches by Mira', 'M Mi', L([-5.6, 0.75, 2.6], [-6.5, 0.7, 0.8], 44), { share: [['mira', 45.6, 47.06]] }],
  ['13', 47.06, 53.1, 'group', 'A thrill of hope', 'M Mi K', L([-4.6, 0.8, 3.4], null, 52), { share: [['kai', 49.5, 53], ['mira', 49.5, 53]] }],
  ['14', 53.1, 57.66, 'group', 'The weary world rejoices', 'M Mi K', L([-5.2, 0.7, 2.2], null, 52), { share: [['kai', 54, 57.6]], spin: ['mira', 53.2, 56.4] }],
  ['15', 57.66, 62, 'group', 'Yonder breaks: Mama points east', 'M Mi K', L([-7.4, 0.9, 3.2], [-5.0, 1.6, -0.5], 54), {}],
  ['16', 62, 64.88, 'walk', 'Glorious morn: walking into light', 'M Mi K', L([-3.4, 0.8, 1.2], null, 50), {}],
  ['17', 64.88, 69.42, 'group', 'Fall on your knees', 'M Mi K', L([-4.9, 0.8, 4.0], [-4.95, 0.7, 0.8], 48), { objs: [['lamb2', 65, 69.4]] }],
  ['18', 69.42, 72.48, 'portrait', 'Kai kneels, Mira giggles', 'K Mi', L([-4.6, 0.6, 3.0], null, 40), { share: [['mira', 70, 72.4]] }],
  ['19', 72.48, 79.7, 'group', 'Angel voices', 'M Mi K', L([-4.95, 0.45, 3.6], [-4.95, 1.6, 0.0], 54), { ribbons: [76.46, 79.7], pitch: 20 }],
  ['20', 79.7, 87.2, 'two', 'O night divine: stroking the lamb', 'M K', L([-5.9, 0.75, 2.7], [-5.0, 0.55, 1.2], 44), { objs: [['lamb2', 80, 86]], share: [['mama', 84.7, 87.2]] }],
  ['21', 87.2, 92.94, 'portrait', 'Christ: the lamb yawns', 'Mi K', L([-4.4, 0.5, 3.0], null, 36), { objs: [['lamb2', 88, 92.9]], share: [['mira', 89, 92.9]] }],
  ['22', 92.94, 96.68, 'portrait', 'Born: Kai shows the flower', 'K', L([-5.4, 0.8, 3.0], [-4.95, 0.5, 1.1], 46), { objs: [['starFlower', 94.3, 96.6]], share: [['kai', 95.5, 96.68]] }],
  ['23', 96.68, 102.08, 'group', 'Divine: star and flower held high', 'M Mi K', L([-4.0, 0.7, 4.2], [-4.9, 1.7, 0.4], 56), { star: [97, 101], objs: [['strawStar', 97, 100], ['starFlower', 97, 100]] }],
  ['24', 102.08, 107.6, 'walk', 'Hand in hand onto the path', 'M Mi K', L([-2.8, 0.95, 4.3], [-3.85, 0.95, 0.7], 46), {}],
  ['25', 107.6, 114.6, 'walk', 'The glowing path (v1 24 kept)', 'M Mi K', v1(24), { keep: 24 }],
  ['26', 114.6, 120.86, 'walk', 'Led by the light (v1 25 kept)', 'M Mi K', v1(25), { keep: 25 }],
  ['27', 120.86, 121.75, 'group', 'Joseph welcomes them', 'J M Mi', L([7.0, 1.2, 0.2], [1.8, 1.0, -0.6], 44), { fix: true, share: [] }],
  ['27b', 121.75, 124.36, 'group', 'Joseph welcomes them', 'J M Mi', L([5.8, 1.0, -3.0], [1.7, 1.0, -1.4], 44), { share: [] }],
  ['28', 124.36, 126.3, 'two', 'Cradle: the baby waves', 'Ma Bb', L([3.1, 0.9, -2.8], [3.2, 0.5, -5.0], 40), { objs: [['cradle', 124.4, 126.3]], pitch: 15 }],
  ['29', 126.3, 129.95, 'group', 'We stand: hands to hearts', 'M Mi K', L([2.9, 1.0, -4.0], [1.6, 1.1, -2.0], 46), { share: [['mama', 126.5, 128.9]] }],
  ['30', 129.95, 134.9, 'two', 'Kai tugs and points east', 'M K', L([5.2, 0.9, -1.8], [2.25, 1.0, -0.1], 52), { fix: true }],
  ['31', 134.9, 137.6, 'group', 'Light of a star', 'M Mi K', L([1.9, 2.0, 2.3], [1.6, 2.4, -2.0], 62), { fix: true, star: [134.9, 137.55] }],
  ['32', 137.6, 142.4, 'walk', 'Tobi comes along the path', 'T', L([-1.2, 1.05, 0.6], [2.15, 0.65, 0.4], 26), { fix: true }],
  ['32b', 142.4, 150.5, 'wide', 'Kings and camels arrive', 'Me Ca Ba', L([3.6, 1.3, -0.4], null, 48), {}],
  ['33', 150.5, 152.4, 'group', 'Into the grotto', 'M Mi K J', L([4.4, 1.2, -0.4], null, 52), {}],
  ['34', 152.4, 155.36, 'wide', 'The lowly manger', 'M Mi Ma J Me Ca Ba Bb', L([3.3, 0.95, -0.2], [3.3, 0.6, -5.0], 54), { objs: [['cradle', 152.5, 155.3]] }],
  ['35', 155.36, 157.8, 'two', 'Myrrh: Mary thanks', 'Ba Ma', L([3.6, 1.55, -1.8], [3.3, 1.2, -5.4], 34), { fix: true, objs: [['giftMyrrh', 156, 157.8]] }],
  ['36', 157.8, 161.2, 'group', 'Frankincense and gold', 'Ca Me', L([2.4, 1.25, -2.0], [4.8, 0.95, -4.6], 38), { fix: true, objs: [['giftFrank', 158.6, 161.2], ['giftGold', 160.6, 161.2]] }],
  ['36b', 161.2, 163.2, 'wide', 'Gifts laid: Mary and the baby', 'Ma Bb', L([2.6, 1.6, -1.8], [3.1, 1.35, -5.2], 54), { fix: true, objs: [['cradle', 161.2, 163.2]] }],
  ['37', 163.2, 164.72, 'two', 'Mira lays her straw star', 'Mi Bb', L([2.2, 1.85, -2.0], [3.2, 0.85, -4.9], 36), { fix: true, objs: [['strawStar', 163.2, 164.7]], share: [['mira', 163.2, 164.7]], pitch: 20 }],
  ['38', 164.72, 168, 'long', 'Baby reaches to Kai', 'Bb K', L([3.7, 0.8, -2.6], [2.9, 0.5, -4.8], 30), { pitch: 15 }],
  ['39', 168, 172.6, 'group', 'The kings look on', 'Me Ca', L([2.8, 1.0, -1.8], [5.5, 0.85, -4.4], 24), { fix: true }],
  ['40', 172.6, 177.72, 'two', 'Mira brings Kai to the cradle', 'Mi K', L([5.0, 1.15, -1.0], [2.4, 0.75, -4.36], 30), { fix: true, share: [['mira', 174, 177.7]] }],
  ['41', 177.72, 180.66, 'baby', 'Baby blinks and coos', 'Bb', L([4.0, 1.75, -3.8], [3.15, 0.36, -5.05], 13), { fix: true, pitch: 25 }],
  ['42', 180.66, 185.2, 'two', 'Behold your King: wave and wave back', 'K Bb', L([3.6, 0.8, -2.7], [2.85, 0.55, -4.7], 36), { share: [['kai', 183.5, 185.2]], pitch: 15 }],
  ['43', 185.2, 187.58, 'two', 'Mary and Joseph smile at Kai', 'Ma J', L([1.7, 1.15, -2.6], [2.8, 1.1, -5.8], 44), {}],
  ['44', 187.58, 192.84, 'wide', 'Lowly bend: everyone bows', 'M Mi K Ma J Me Ca Ba', L([3.3, 1.0, -0.4], [3.4, 0.8, -5.0], 56), { bow: 1 }],
  ['45', 192.84, 196.46, 'baby', 'Baby kicks and coos', 'Bb', L([3.6, 1.75, -3.8], [3.05, 0.38, -5.0], 12), { fix: true, pitch: 25 }],
  ['46', 196.46, 201.48, 'long', 'Behold: the flower shown', 'K Bb', L([4.2, 1.1, -2.6], [2.7, 0.6, -4.7], 30), { objs: [['starFlower', 196.6, 201.4]], pitch: 15 }],
  ['47', 201.48, 205.6, 'long', 'Fingertips on the petals', 'K Bb', L([4.6, 1.3, -2.1], [2.8, 0.6, -4.7], 28), { objs: [['starFlower', 202, 205.6]], share: [['kai', 204.6, 205.6]], pitch: 15 }],
  ['48', 205.6, 209, 'two', 'Mama crouches beside Kai', 'M K', L([2.0, 0.85, -2.6], [2.2, 0.7, -4.4], 44), {}],
  ['49', 209, 211.4, 'portrait', 'Mira sees Tobi, alone outside', 'T', L([2.6, 1.0, -0.4], [-0.2, 0.8, -1.75], 26), {}],
  ['50', 211.4, 215.7, 'walk', 'Truly: the children walk out', 'Mi K', L([1.6, 1.2, 0.3], [2.1, 0.75, -3.8], 30), {}],
  ['51', 215.7, 219.8, 'group', 'Love one another', 'M K', L([1.6, 1.2, 0.4], [1.9, 1.0, -3.0], 34), {}],
  ['52', 219.8, 224.98, 'two', 'Mira offers her hand', 'Mi T', v1(50), { share: [['tobi', 221.5, 224.9]] }],
  ['53', 224.98, 228.22, 'two', 'Peace: Pip nuzzles, Tobi smiles', 'T', L([0.1, 0.9, 1.0], [-0.2, 0.65, -1.7], 34), { objs: [['pip', 225, 228.2]], share: [['tobi', 226, 228.2]] }],
  ['54', 228.22, 232.3, 'group', 'Chains: the bundle onto Pita', 'M T', L([-0.3, 0.9, 1.7], [-0.9, 0.8, -1.7], 44), { objs: [['bundle', 228.6, 232.3]] }],
  ['55', 232.3, 236.6, 'group', 'Brother: side by side', 'Mi T K', L([1.6, 1.0, 1.4], [0.4, 0.7, -1.8], 40), {}],
  ['56', 236.6, 239.4, 'group', 'Melchior beckons them in', 'Me Ca Ba', L([2.2, 1.2, -2.0], [4.6, 1.1, -5.0], 36), {}],
  ['56b', 239.4, 241.4, 'walk', 'Mira and Kai walk in', 'Mi K', L([4.4, 1.3, -1.4], [1.4, 0.8, -2.7], 28), {}],
  ['56c', 241.4, 244.2, 'walk', 'Tobi walks in', 'T', L([4.6, 1.2, -1.0], [2.2, 0.8, -2.4], 30), {}],
  ['57', 244.2, 248.7, 'two', 'Mary and Joseph welcome them', 'Ma J', L([2.4, 1.2, -2.2], [2.8, 1.1, -5.6], 40), {}],
  ['58', 248.7, 252.5, 'long', 'Joy: Tobi and the baby', 'T Bb', L([3.3, 1.0, -1.6], [3.6, 0.55, -4.75], 26), { share: [['tobi', 249.5, 252.5]], pitch: 15 }],
  ['59', 252.5, 256, 'group', 'Raise we: open palms', 'M Mi K', L([3.0, 0.95, -1.9], null, 50), {}],
  ['60', 256, 262.96, 'wide', 'Praise His holy name', 'Ma J Me Ca Ba', L([3.3, 1.1, 0.8], [3.3, 1.2, -4.8], 56), {}],
  ['61', 262.96, 269.72, 'wide', 'Christ is the Lord: glory', 'M Mi K T Ma J Bb', L([4.5, 0.75, -0.6], [3.0, 0.8, -4.7], 56), {}],
  ['62', 269.72, 272.58, 'group', 'The children giggle', 'Mi K T Bb', L([2.6, 0.8, -2.5], null, 40), { share: [['mira', 270, 272.5], ['kai', 270, 272.5]], pitch: 12 }],
  ['63', 272.58, 277.12, 'wide', 'O praise His name: cheer', 'M Mi K T', L([3.3, 0.9, -1.4], null, 54), {}],
  ['64', 277.12, 284, 'wide', 'Power and glory', 'M Mi K T Ma J', L([2.6, 1.1, -0.8], [2.7, 0.8, -4.6], 54), {}],
  ['65', 284, 291.04, 'group', 'Evermore: wind down', 'M Mi K T', L([2.6, 0.75, -1.9], [2.3, 0.55, -4.0], 54), { share: [['kai', 287, 291]], pitch: 12 }],
  ['66a', 291.04, 297, 'wide', 'The lullaby tableau', 'M Mi K T Ma Bb', L([2.9, 0.8, -1.7], [2.9, 0.6, -4.7], 50), {}],
  ['66b', 297, 302, 'baby', 'The baby sleeps (push in)', 'Bb', L([2.9, 0.95, -2.95], [2.95, 0.42, -4.98], 28), { pitch: 25, push: 0.06 }],
  ['66c', 302, 310, 'wide', 'Out through the mouth to the star', 'Bb', L([3.3, 1.15, -0.2], [3.3, 0.9, -5.0], 54), { star: [308, 310], pull: 1, insert: 1, pitch: 25 }],
];

// ------------------------------------------------------------------ small vector maths
const RAD = Math.PI / 180, { min, max, abs, hypot, sqrt, atan2, sin, cos, tan, acos, asin } = Math;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => hypot(a[0], a[1], a[2]), norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const angle = (a, b) => acos(max(-1, min(1, dot(norm(a), norm(b))))) / RAD;
const azOf = (v) => atan2(v[0], v[2]) / RAD, angDiff = (a, b) => ((a - b + 540) % 360) - 180;
const r3 = (x) => Math.round(x * 1000) / 1000, r3v = (v) => v.map(r3);
const meanV = (l) => mul(l.reduce((s, v) => add(s, v), [0, 0, 0]), 1 / max(1, l.length));

// ------------------------------------------------------------------ stage
let THREE, stage, M, engineFile;
async function loadStage() {
  const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
  let r;
  if (process.env.STAGE === 'v1') r = await (await import('../check.mjs')).load65({ realSet: true });
  else r = await (await import('../v2/check.mjs')).load65v2({ realSet: true, v3: true, v4: true });
  ({ S: stage, THREE, M } = r); engineFile = engine;
}

// ---- oriented ellipsoids fitted to meshes: {bone|mesh, c, h (local half sizes)}; at pose time each becomes a world->unit-sphere transform
const FINGER = /(Thumb|Index|Middle|Ring|Pinky)\w*$/i;
function fit(root, label) {
  const parts = []; root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || /shadow|blob|sprite|halo|glow/i.test(o.name)) return;
    const pos = o.geometry.attributes.position; if (!pos) return;
    if (o.isSkinnedMesh) {
      const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const bones = o.skeleton.bones; const acc = new Map(); const v = new THREE.Vector3();
      const step = max(1, Math.floor(pos.count / 7000));
      for (let i = 0; i < pos.count; i += step) {
        let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
        let b = bones[bi]; while (b && FINGER.test(b.name) && b.parent?.isBone) b = b.parent; const idx = bones.indexOf(b); const j = idx < 0 ? bi : idx;
        v.fromBufferAttribute(pos, i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[j]);
        if (!acc.has(j)) acc.set(j, [[], [], []]); const a = acc.get(j); a[0].push(v.x); a[1].push(v.y); a[2].push(v.z);
      }
      for (const [j, a] of acc) { if (a[0].length < 6) continue; const c = [], h = []; for (let k = 0; k < 3; k++) { const s = a[k].sort((x, y) => x - y); const lo = s[Math.floor(s.length * 0.02)], hi = s[Math.floor(s.length * 0.98)]; c[k] = (lo + hi) / 2; h[k] = max((hi - lo) / 2, 1e-4); } parts.push({ node: bones[j], mesh: o, name: bones[j].name, c, h, owner: label }); }
    } else {
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2], h = [max((bb.max.x - bb.min.x) / 2, 1e-4), max((bb.max.y - bb.min.y) / 2, 1e-4), max((bb.max.z - bb.min.z) / 2, 1e-4)];
      let n = o; while (n && !n.isBone && n !== root) n = n.parent; parts.push({ node: o, mesh: o, name: n?.isBone ? n.name : o.name, c, h, owner: label });
    }
  });
  return parts;
}
const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
/** world transform of each part, merged per bone; {m: inverse 4x3 to the unit sphere, c: world centre, r: bounding radius} */
function ellipsoids(parts, out) {
  const W = new THREE.Matrix4(), Mi = new THREE.Matrix4(), T = new THREE.Matrix4(), c = new THREE.Vector3();
  for (const p of parts) {
    if (!shown(p.mesh)) continue;
    W.copy(p.node.matrixWorld).multiply(T.makeTranslation(...p.c)).multiply(Mi.makeScale(p.h[0] * 1.04, p.h[1] * 1.04, p.h[2] * 1.04));
    const e = W.elements; const s = [hypot(e[0], e[1], e[2]), hypot(e[4], e[5], e[6]), hypot(e[8], e[9], e[10])]; const r = max(...s);
    if (r < 0.028) continue; // eyes, buttons
    c.setFromMatrixPosition(W); Mi.copy(W).invert();
    out.push({ m: Float64Array.from(Mi.elements), c: [c.x, c.y, c.z], r: r * 1.05, rm: (s[0] + s[1] + s[2]) / 3, name: p.name, owner: p.owner });
  }
}
/** segment o->o+d (t in 0..1) against an ellipsoid; inflate (m) grows it */
function hitEll(el, o, d, dd, inflate = 0) {
  const ox = o[0] - el.c[0], oy = o[1] - el.c[1], oz = o[2] - el.c[2]; const R = el.r + inflate;
  let t = -(ox * d[0] + oy * d[1] + oz * d[2]) / dd; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = ox + d[0] * t, py = oy + d[1] * t, pz = oz + d[2] * t; if (px * px + py * py + pz * pz > R * R) return false;
  const m = el.m; const k = 1 + inflate / el.rm;
  const lx = (m[0] * o[0] + m[4] * o[1] + m[8] * o[2] + m[12]) / k, ly = (m[1] * o[0] + m[5] * o[1] + m[9] * o[2] + m[13]) / k, lz = (m[2] * o[0] + m[6] * o[1] + m[10] * o[2] + m[14]) / k;
  const ux = (m[0] * d[0] + m[4] * d[1] + m[8] * d[2]) / k, uy = (m[1] * d[0] + m[5] * d[1] + m[9] * d[2]) / k, uz = (m[2] * d[0] + m[6] * d[1] + m[10] * d[2]) / k;
  const A = ux * ux + uy * uy + uz * uz, Bq = lx * ux + ly * uy + lz * uz, C = lx * lx + ly * ly + lz * lz - 1; const disc = Bq * Bq - A * C; if (disc < 0) return false;
  const t0 = (-Bq - sqrt(disc)) / A, t1 = (-Bq + sqrt(disc)) / A; return t1 > 0.001 && t0 < 0.995;
}

// ---- static set triangles in a BVH (the set is merged by material, so three's raycaster would test every triangle)
let BVH = null;
let CR = null; // { node, tree, rest, m } the rocking cradle, tested in its own rest frame
function buildBVH(root, skip) {
  const tris = []; root.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const walk = (o) => {
    if (skip.has(o) || !o.visible || /sky|halo|glow|cloud|mist|haze|ridge|fireflies|heroFirefly/i.test(o.name)) return;
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material?.transparent && o.geometry.attributes.position) {
      const p = o.geometry.attributes.position, ix = o.geometry.index; const n = ix ? ix.count : p.count;
      for (let i = 0; i + 2 < n; i += 3) {
        const [i0, i1, i2] = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2];
        a.fromBufferAttribute(p, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, i2).applyMatrix4(o.matrixWorld);
        const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3; if (x < -22 || x > 17 || z < -10 || z > 12 || y > 6 || y < 0.04) continue;
        tris.push([a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z]);
      }
    }
    for (const k of o.children) walk(k);
  };
  walk(root);
  const box = (l) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const t of l) for (let k = 0; k < 3; k++) { const v0 = t[k], v1_ = v0 + t[3 + k], v2 = v0 + t[6 + k]; lo[k] = min(lo[k], v0, v1_, v2); hi[k] = max(hi[k], v0, v1_, v2); } return [lo, hi]; };
  const node = (l) => { const [lo, hi] = box(l); if (l.length <= 8) return { lo, hi, l }; const ext = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]]; const ax = ext.indexOf(max(...ext)); l.sort((p, q) => (3 * p[ax] + p[3 + ax] + p[6 + ax]) - (3 * q[ax] + q[3 + ax] + q[6 + ax])); const h = l.length >> 1; return { lo, hi, a: node(l.slice(0, h)), b: node(l.slice(h)) }; };
  if (CR && CR.building) return tris.length ? node(tris) : null;
  BVH = tris.length ? node(tris) : null;
  const body = stage.set.props?.cradle?.getObjectByName('holy65v2_cradleBody');
  if (body) { stage.set.props.cradle.userData.rock(0); CR = { building: true, node: body, rest: body.matrixWorld.clone(), m: new THREE.Matrix4() }; CR.tree = buildBVH(body, new Set()); CR.building = false; }
  return tris.length;
}
/** any set triangle between o and o+d*tmax (d the full segment) */
function hitSet(o, d, tmax = 0.985, tmin = 0.005) {
  if (hitTree(BVH, o, d, tmax, tmin)) return true;
  if (!CR?.tree) return false; const e = CR.m.elements; // world -> rest frame of the cradle
  const P = [0, 1, 2].map((k) => e[k] * o[0] + e[4 + k] * o[1] + e[8 + k] * o[2] + e[12 + k]), D = [0, 1, 2].map((k) => e[k] * d[0] + e[4 + k] * d[1] + e[8 + k] * d[2]);
  return hitTree(CR.tree, P, D, tmax, tmin);
}
function hitTree(root_, o, d, tmax, tmin) {
  if (!root_) return false; const inv = [1 / (d[0] || 1e-9), 1 / (d[1] || 1e-9), 1 / (d[2] || 1e-9)]; const st = [root_];
  while (st.length) {
    const n = st.pop(); let t0 = tmin, t1 = tmax; let miss = false;
    for (let k = 0; k < 3; k++) { let a = (n.lo[k] - o[k]) * inv[k], b = (n.hi[k] - o[k]) * inv[k]; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) { miss = true; break; } }
    if (miss) continue;
    if (!n.l) { st.push(n.a, n.b); continue; }
    for (const t of n.l) {
      const px = d[1] * t[8] - d[2] * t[7], py = d[2] * t[6] - d[0] * t[8], pz = d[0] * t[7] - d[1] * t[6]; const det = t[3] * px + t[4] * py + t[5] * pz; if (abs(det) < 1e-12) continue;
      const sx = o[0] - t[0], sy = o[1] - t[1], sz = o[2] - t[2]; const u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue;
      const qx = sy * t[5] - sz * t[4], qy = sz * t[3] - sx * t[5], qz = sx * t[4] - sy * t[3]; const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue;
      const tt = (t[6] * qx + t[7] * qy + t[8] * qz) / det; if (tt > tmin && tt < tmax) return true;
    }
  }
  return false;
}

// ------------------------------------------------------------------ rigs
const PEOPLE = () => Object.keys(stage.actors);
const ADULT = /mama|mary|joseph|melchior|caspar|balthazar/;
const ANIMALS = ['pita', 'pip', 'sheep0', 'sheep1', 'sheep2', 'lamb1', 'lamb2', 'camel0', 'camel1', 'camel2', 'cow'];
const PROPS = ['strawStar', 'starFlower', 'bundle', 'giftGold', 'giftFrank', 'giftMyrrh', 'sheepskin', 'lantern'];
const rigs = {}; let baby = null; const propParts = {}; let animalIds = [];
function setupRigs() {
  stage.pose(100, { position: new THREE.Vector3(2.5, 0.9, 3) });
  for (const n of PEOPLE()) rigs[n] = fit(stage.actors[n].holder, n);
  const an = stage.animals;
  if (an) {
    animalIds = an.byId ? ANIMALS.filter((id) => an.byId[id]) : [];
    for (const id of animalIds) rigs[id] = fit(an.byId[id].holder, id);
    if (!animalIds.length) { an.group.children.forEach((c, i) => { rigs[`animal${i}`] = fit(c, `animal${i}`); animalIds.push(`animal${i}`); }); }
  }
  if (stage.baby?.group) {
    const g = stage.baby.group; rigs.baby = fit(g, 'baby');
    let head = null; g.traverse((o) => { if (o.isBone && o.name === 'Head') head = o; });
    if (head) { // rest frame from the GLB itself: lying along x, head at -x, face up (+y)
      baby = { head, restQi: null, local: null };
    }
  }
  const P = stage.set?.props || {};
  for (const k of PROPS) if (P[k]) propParts[k] = fit(P[k], k);
  const skip = new Set([...PEOPLE().map((n) => stage.actors[n].holder), stage.baby?.group, stage.animals?.group, ...PROPS.map((k) => P[k]), P.packSaddle, P.heroFirefly, P.fireflies?.group, P.mist, P.camelLantern0, P.camelLantern1, P.camelLantern2, P.cradle?.getObjectByName('holy65v2_cradleBody')].filter(Boolean));
  stage.set?.group.updateMatrixWorld(true);
  return buildBVH(stage.set.group, skip);
}
async function babyRest() {
  if (!baby) return;
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const buf = fs.readFileSync(path.join(ROOT, 'storage/media/episode-65-cast/baby65b.glb')); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const sc = (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; sc.updateMatrixWorld(true);
  let h = null; sc.traverse((o) => { if (o.isBone && o.name === 'Head') h = o; });
  baby.restQi = h.getWorldQuaternion(new THREE.Quaternion()).invert(); baby.local = new THREE.Vector3(-0.212, 0.074, 0).applyMatrix4(h.matrixWorld.clone().invert());
}

// ------------------------------------------------------------------ one frozen sample of the stage
const V3 = (v) => [v.x, v.y, v.z];
function snapshot(t, lens) {
  stage.pose(t, { position: new THREE.Vector3(...lens) }); stage.group.updateMatrixWorld(true);
  const faces = [], ells = []; const q = new THREE.Quaternion();
  for (const n of PEOPLE()) {
    const A = stage.actors[n]; if (!shown(A.holder)) continue;
    A.b.Head.getWorldQuaternion(q); if (A.restQ?.Head) q.multiply(A.restQ.Head.clone().invert());
    const f = V3(new THREE.Vector3(0, 0, 1).applyQuaternion(q)), u = V3(new THREE.Vector3(0, 1, 0).applyQuaternion(q)); const c = V3(A.headPoint());
    faces.push({ id: n, c, r: A.headHalf, f, u, x: norm(cross(u, f)), kind: 'person', adult: ADULT.test(n) });
    ellipsoids(rigs[n], ells);
  }
  if (rigs.baby && shown(stage.baby.group)) {
    let c, f, u;
    if (baby?.local) { baby.head.getWorldQuaternion(q).multiply(baby.restQi); c = V3(baby.local.clone().applyMatrix4(baby.head.matrixWorld)); f = V3(new THREE.Vector3(0, 1, 0).applyQuaternion(q)); u = V3(new THREE.Vector3(-1, 0, 0).applyQuaternion(q)); }
    else { c = V3(stage.babyHead()); f = norm([0, 1, 0.45]); u = [-1, 0, 0]; }
    faces.push({ id: 'baby', c, r: 0.075, f, u, x: norm(cross(u, f)), kind: 'baby' });
    ellipsoids(rigs.baby, ells);
  }
  const animals = {};
  for (const id of animalIds) {
    const n0 = ells.length; const a = stage.animals.byId?.[id]; if (a && !shown(a.holder)) continue;
    ellipsoids(rigs[id], ells); if (ells.length === n0) continue;
    const hp = stage.animals.point?.(id, 'head'); animals[id] = { head: hp ? V3(hp) : ells[n0].c };
  }
  const props = {};
  for (const [k, parts] of Object.entries(propParts)) { const n0 = ells.length; ellipsoids(parts, ells); if (ells.length > n0) props[k] = meanV(ells.slice(n0).map((e) => e.c)); }
  // one bounding sphere per owner, to skip rays quickly
  const own = new Map(); for (const e of ells) { if (!own.has(e.owner)) own.set(e.owner, []); own.get(e.owner).push(e); }
  const bodies = [...own].map(([owner, list]) => { const c = meanV(list.map((e) => e.c)); return { owner, c, r: max(...list.map((e) => len(sub(e.c, c)) + e.r)), list, animal: !!animals[owner], person: !!stage.actors[owner] || owner === 'baby', prop: !!propParts[owner] }; });
  const actorsPos = {}; for (const n of PEOPLE()) actorsPos[n] = faces.find((f) => f.id === n)?.c;
  const hero = stage.set.props?.heroFirefly;
  const objects = {
    firefly: hero ? V3(hero.getWorldPosition(new THREE.Vector3())) : (actorsPos.mama ? V3(stage.actors.mama.pos('LeftHand')) : null),
    strawStar: props.strawStar, starFlower: props.starFlower, bundle: props.bundle, giftGold: props.giftGold, giftFrank: props.giftFrank, giftMyrrh: props.giftMyrrh,
    cradle: stage.set.props?.cradle ? add(V3(stage.set.props.cradle.getWorldPosition(new THREE.Vector3())), [0, 0.36, 0]) : [3.3, 0.45, -5.0],
    lamb2: animals.lamb2?.head, pip: animals.pip?.head,
  };
  const crm = CR ? CR.rest.clone().multiply(CR.node.matrixWorld.clone().invert()) : null;
  return { t, faces, bodies, animals, objects, crm };
}

// ------------------------------------------------------------------ the words
const GAPS = [[0, 12], [28.18, 31.34], [95.52, 96.68], [102.08, 104.26], [110.44, 112.46], [145.58, 147.28], [177.72, 180.66], [185.2, 187.58], [192.84, 196.46], [207.16, 211.12], [226.56, 228.22], [244.26, 245.56], [295.36, 310]];
const sung = (t) => !GAPS.some(([a, b]) => t >= a && t < b) && TL.some((l) => t >= l.start && t <= l.end);
const STAR = () => M?.STAR || [3, 53, -80];

// ------------------------------------------------------------------ one candidate at one sample
function basis(from, look, fov) {
  const f = norm(sub(look, from)); const rt = norm(cross(f, [0, 1, 0])); const up = cross(rt, f);
  return { from, f, rt, up, th: tan(fov * RAD / 2), pitch: asin(f[1]) / RAD, fov };
}
const project = (cam, p) => { const v = sub(p, cam.from); const z = dot(v, cam.f); return { x: dot(v, cam.rt) / (z * cam.th * ASPECT), y: dot(v, cam.up) / (z * cam.th), z }; };
const headBox = (cam, F) => { const p = project(cam, F.c); const ry = F.r / (p.z * cam.th), rx = ry / ASPECT; const d = len(sub(F.c, cam.from)); return { ...p, rx, ry, d, size: ry, ang: asin(min(0.9, F.r / d)) / RAD }; };
const facePoints = (F) => [[0.34, 0.15, 0.86], [-0.34, 0.15, 0.86], [0, -0.08, 1.0], [0, -0.36, 0.9], [0, -0.62, 0.72], [0, 0.34, 0.88], [0.55, -0.15, 0.72], [-0.55, -0.15, 0.72], [0, 0.55, 0.75]]
  .map(([a, b, c]) => ({ p: add(F.c, add(add(mul(F.x, a * F.r), mul(F.u, b * F.r)), mul(F.f, c * F.r * 0.93))), n: norm(add(add(mul(F.x, a), mul(F.u, b)), mul(F.f, c))) }));
const OWNHEAD = /head|neck|spine2|shoulder|veil|braid|hair|jaw|ear/i;
const OWNBABY = /head|neck|^chest/i;
/** who blocks the segment from the lens to p; own = the face being tested (its own head is not an occluder, its hands are) */
function blocker(snap, from, p, own, skip) {
  const d = sub(p, from); const dd = dot(d, d);
  for (const b of snap.bodies) {
    if (skip && skip.has(b.owner)) continue;
    let t = dot(sub(b.c, from), d) / dd; t = t < 0 ? 0 : t > 1 ? 1 : t; const q = sub(add(from, mul(d, t)), b.c); if (dot(q, q) > b.r * b.r) continue;
    for (const e of b.list) {
      if (b.owner === own && (own === 'baby' ? OWNBABY : OWNHEAD).test(e.name)) continue;
      if (hitEll(e, from, d, dd)) return b.owner;
    }
  }
  return null;
}

/** all failures of one camera at one sample. deep = occlusion rays too. Returns [[rule, who]] */
let STAT = null;
function judge(sh, cam, snap, deep) {
  if (CR && snap.crm) CR.m.copy(snap.crm);
  const out = []; const fail = (rule, who = '') => out.push([rule, who]); const o = sh.opt; const t = snap.t;
  const subj = sh.subj, need = o.insert ? new Set() : new Set(subj);
  // the grotto: lens in the south half, between the jambs
  if (sh.inside && (cam.from[2] < -4 || (cam.from[2] < -3 && (cam.from[0] < 0.5 || cam.from[0] > 5)))) fail('ZONE', 'grotto lens bounds');
  if (sh.inside && abs(azOf(sub(cam.from, [2.95, 0, -5]))) > 55) fail('ZONE', 'beyond 55 deg of the cradle front');
  const maxPitch = o.pitch ?? (o.star ? 16 : 7);
  // RELAXED (listed): during a deliberate twirl the spinning child's own face may turn away (C1/C2/C3 for that child only, spin window only)
  const spinning = o.spin && t >= o.spin[1] && t <= o.spin[2] ? o.spin[0] : null;
  const boxes = snap.faces.map((F) => { const b = headBox(cam, F); b.F = F; b.inside = b.z > 0.3 && abs(b.x) < 1 && abs(b.y) < 1; b.touch = b.z > 0.3 && abs(b.x) - b.rx < 1 && abs(b.y) - b.ry < 1; return b; });
  const by = Object.fromEntries(boxes.map((b) => [b.F.id, b]));
  const inFrame = boxes.filter((b) => b.touch);
  if (abs(cam.pitch) > maxPitch && inFrame.some((b) => b.F.adult)) fail('C9', `pitch ${Math.round(cam.pitch)}`);
  for (const id of need) { const b = by[id]; if (!b) { fail('ABSENT', id); continue; } if (!(b.z > 0.3 && abs(b.x) + b.rx <= 0.96 && b.y + b.ry <= 0.94 && b.y - b.ry >= -0.9)) fail('FRAME', id); }
  for (const b of inFrame) if (!need.has(b.F.id) && !o.insert && b.F.kind !== 'baby' && !(abs(b.x) + b.rx <= 1.0 && abs(b.y) + b.ry <= 1.0) && b.size > 0.03) fail('FRAME', `${b.F.id} cut by the edge`);
  for (const b of inFrame) {
    const F = b.F; const toLens = sub(cam.from, F.c); const isSubj = need.has(F.id);
    const turn = angle(F.f, toLens); b.turn = turn;
    if (b.d < (F.kind === 'baby' ? 1.85 : 2.6)) fail('C7', `${F.id} ${b.d.toFixed(1)} m`);
    if (F.id === spinning) continue;
    if (F.kind === 'baby') { if (isSubj && turn > (sh.fam === 'wide' || sh.fam === 'group' ? 65 : 45)) fail('C2', `baby ${Math.round(turn)}`); continue; }
    if (F.id === 'mama' && sung(t)) { if (turn > 40 && subj.includes('mama') && !o.bow) fail('SINGER', `turned ${Math.round(turn)}`); }
    if (subj.includes(F.id) && !o.insert) { if (turn > (o.bow ? 80 : 62)) fail('C2', `${F.id} ${Math.round(turn)}`); }
    else if (turn > 100 && b.size > 0.02) fail('C2', `${F.id} back of head ${Math.round(turn)}`);
  }
  // size of the faces (head height as a share of the frame)
  for (const id of need) { const b = by[id]; if (!b || id === 'baby') continue;
    if (sh.fam !== 'walk' && sh.fam !== 'wide' && sh.fam !== 'group' && b.size > 0.34) fail('C8', `${id} too big ${(b.size * 100).toFixed(0)}%`);
    else if (b.size > 0.4) fail('C8', `${id} too big ${(b.size * 100).toFixed(0)}%`);
    const least = id === 'mama' && sung(t) && sh.fam !== 'wide' ? 0.085 : 0.05; if (b.size < least) fail('C8', `${id} ${(b.size * 100).toFixed(1)}%`); }
  if (need.has('baby') && by.baby) { const least = sh.fam === 'baby' ? 0.11 : sh.fam === 'long' ? 0.08 : sh.fam === 'wide' || sh.fam === 'group' ? 0.022 : 0.05; if (by.baby.size < least) fail('C8', `baby ${(by.baby.size * 100).toFixed(1)}%`); }
  // head behind head
  for (let i = 0; i < inFrame.length; i++) for (let j = i + 1; j < inFrame.length; j++) {
    const a = inFrame[i], b = inFrame[j]; if (o.insert && !(subj.includes(a.F.id) || subj.includes(b.F.id))) continue;
    if (angle(sub(a.F.c, cam.from), sub(b.F.c, cam.from)) < 1.1 * (a.ang + b.ang)) fail('C6', `${a.F.id}/${b.F.id}`);
  }
  // the group is not filmed from behind
  const vis = inFrame.filter((b) => b.F.kind === 'person' && need.has(b.F.id) && b.F.id !== spinning); if (vis.length) { let s = 0, w = 0; for (const b of vis) { const k = b.size * b.size; s += b.turn * k; w += k; } if (s / w > 62 && !o.bow) fail('C3', `mean ${Math.round(s / w)}`); }
  // animals: distance, and none within 0.2 m of an eye line
  for (const b of snap.bodies) { if (!b.animal || subj.includes(b.owner)) continue;
    const near = b.owner === 'pita' ? 3.0 : /pip|lamb|sheep/.test(b.owner) ? 2.0 : 1.5; if (b.list.some((e) => len(sub(cam.from, e.c)) - e.rm < near - 0.6)) fail('ANIMAL', `${b.owner} within ${near} m`);
  }
  // shown objects
  for (const [name, a, z] of o.objs || []) { if (t < a || t > z) continue; const p = snap.objects[name]; if (!p) { fail('OBJ', `${name} missing`); continue; } const s = project(cam, p); if (s.z < 0.3 || abs(s.x) > 0.84 || abs(s.y) > 0.84) fail('OBJ', `${name} out of frame`); }
  if (o.star && t >= o.star[0] && t <= o.star[1]) { const s = project(cam, STAR()); if (!(s.z > 0 && abs(s.x) < 0.9 && s.y < 0.93 && s.y > -0.1)) fail('STAR', `out ${s.y.toFixed(2)}`); }
  if (o.ribbons && t >= o.ribbons[0] && t <= o.ribbons[1]) { const s = project(cam, [-6, 30, -40]); if (!(s.z > 0 && s.y < 1.25 && s.y > -0.2 && abs(s.x) < 1.2)) fail('STAR', 'ribbons out'); }
  if (!deep) return out;
  // lens not in a solid, nothing within 0.6 m
  const pt = cam.from; for (const ob of stage.set.OBSTACLES || []) { const inOb = ob.r != null ? hypot(pt[0] - ob.x, pt[2] - ob.z) < ob.r + 0.15 && pt[1] < ob.h + 0.15 : pt[0] > ob.x0 - 0.15 && pt[0] < ob.x1 + 0.15 && pt[2] > ob.z0 - 0.15 && pt[2] < ob.z1 + 0.15 && pt[1] < (ob.y0 || 0) + ob.h + 0.15; if (inOb) fail('C7', `lens inside ${ob.name}`); }
  for (const dir of [cam.f, cam.rt, mul(cam.rt, -1), mul(cam.f, -1)]) if (hitSet(pt, mul(dir, 0.6), 1, 0.001)) { fail('C7', 'wall within 0.6 m'); break; }
  // C1 faces
  for (const b of inFrame) {
    const F = b.F; const isSubj = need.has(F.id);
    if (F.id === spinning) continue;
    if (!isSubj && (b.size < 0.018 || !b.inside || o.insert)) continue;
    let clear = 0; const hits = {};
    for (const { p, n } of facePoints(F)) {
      if (dot(n, norm(sub(pt, p))) < 0.05) { hits.turned = (hits.turned || 0) + 1; continue; }
      const who = blocker(snap, pt, p, F.id) || (hitSet(pt, sub(p, pt)) ? 'set' : null);
      if (who) hits[who === F.id ? 'own hand' : who] = (hits[who] || 0) + 1; else clear++;
    }
    const want = isSubj ? (F.kind === 'baby' && (sh.fam === 'baby' || sh.fam === 'long') ? 8 : F.kind === 'baby' && (sh.fam === 'wide' || sh.fam === 'group') ? 6 : 8) : 7;
    if (F.id === 'baby' && STAT) STAT.min = min(STAT.min, clear);
    if (clear < want) { const top = Object.entries(hits).sort((a, c) => c[1] - a[1]).slice(0, 2).map(([k]) => k).join('+'); fail('C1', `${F.id} by ${top}`); }
  }
  // C4 foreground mass: a non-subject nearer than the nearest subject
  const nearSubj = min(99, ...[...need].map((id) => by[id]?.d ?? 99));
  const fg = new Set();
  for (const b of snap.bodies) {
    if (subj.includes(b.owner) || (o.objs || []).some(([n]) => n === b.owner || (n === 'lamb2' && b.owner === 'lamb2'))) continue;
    if (len(sub(b.c, pt)) - b.r > nearSubj) continue;
    const cells = new Set(); let overFace = null;
    for (const e of b.list) {
      const d = len(sub(e.c, pt)); if (d > nearSubj) continue; const s = project(cam, e.c); if (s.z < 0.1) continue; const ry = e.rm / (s.z * cam.th), rx = ry / ASPECT;
      for (let ix = max(0, Math.floor((s.x - rx + 1) * 24)); ix <= min(47, Math.floor((s.x + rx + 1) * 24)); ix++) for (let iy = max(0, Math.floor((s.y - ry + 1) * 13.5)); iy <= min(26, Math.floor((s.y + ry + 1) * 13.5)); iy++) { const x = (ix + 0.5) / 24 - 1, y = (iy + 0.5) / 13.5 - 1; if (((x - s.x) / rx) ** 2 + ((y - s.y) / ry) ** 2 <= 1) cells.add(ix * 100 + iy); }
      for (const id of need) { const f = by[id]; if (f && d < f.d - 0.25 && abs(s.x - f.x) < rx + f.rx * 1.25 && abs(s.y - f.y) < ry + f.ry * 1.25) overFace = id; }
    }
    const share = cells.size / (48 * 27);
    if (share > 0.06 && !b.person) fail('C4', `${b.owner} ${(share * 100).toFixed(0)}% of frame in front`);
    else if (share > 0.12) fail('C4', `${b.owner} ${(share * 100).toFixed(0)}% of frame in front`);
    if (overFace && share > 0.004) fg.add(`${b.owner} over ${overFace}`);
    if (b.animal && b.list.length) { // eye lines: 0.2 m clearance
      for (const id of need) { const f = by[id]; if (!f) continue; const d = sub(f.F.c, pt), dd = dot(d, d); if (b.list.some((e) => dot(sub(e.c, pt), d) / dd < 0.93 && hitEll(e, pt, d, dd, 0.2))) { fg.add(`${b.owner} within 0.2 m of the line to ${id}`); break; } }
    }
  }
  for (const x of fg) fail('C4', x);
  // animal filling the frame must show its own face
  for (const [id, a] of Object.entries(snap.animals)) { if (subj.includes(id)) continue; const b = snap.bodies.find((q) => q.owner === id); if (!b) continue; const s = project(cam, b.c); if (s.z < 0.3 || abs(s.x) > 1.1 || abs(s.y) > 1.1) continue; const area = (b.r * 0.6 / (s.z * cam.th)) ** 2 * 0.785 / ASPECT; if (area > 0.04) { const h = project(cam, a.head); if (abs(h.x) > 0.98 || abs(h.y) > 0.98) fail('C5', `${id} fills the frame without its face`); } }
  // objects 70 % visible
  for (const [name, a, z] of o.objs || []) { if (t < a || t > z) continue; const p = snap.objects[name]; if (!p) continue; const k = name === 'cradle' ? 0.1 : 0.035; let n = 0; const skip = new Set([name]); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -0.4], [0.7, 0.7], [-0.7, 0.7], [0.5, 0], [0, 0.5]]) { const q = add(add(p, mul(cam.rt, dx * k)), mul(cam.up, dy * k)); const toLens = mul(norm(sub(pt, q)), 0.06); const e = add(q, toLens); const who = blocker(snap, pt, e, null, skip); if (!who || who === 'mama' && name === 'firefly') n++; } if (n < 6) fail('OBJ', `${name} hidden`); }
  return out;
}

// ------------------------------------------------------------------ the solver
const WEIGHT = { ABSENT: 50, C2: 6, SINGER: 6, C3: 5, C1: 4, FRAME: 4, C6: 3, OBJ: 3, STAR: 3, C4: 2.5, ANIMAL: 2, C7: 2, ZONE: 2, C5: 1.5, C8: 1.5, C9: 1 };
const times = (a, b) => { const out = []; const n = max(2, Math.round((b - a) * FPS)); for (let i = 0; i < n; i++) out.push(a + 0.03 + (b - a - 0.06) * i / (n - 1)); return out; };

function solve(shot, again = null) {
  const [no, start, end, fam, title, who, plan, opt = {}] = shot;
  const subj = who.split(' ').map((x) => WHO[x]);
  const ts = times(start, end);
  // pose once with the plan lens to know where everyone is
  const mid = (start + end) / 2;
  let prefLens = opt.toy ? opt.toy.from : plan.from;
  if (opt.rel && !opt.toy) { const s = snapshot(mid, plan.from); const lead = s.faces.find((f) => f.id === subj[0]); if (lead) prefLens = [lead.c[0] + opt.rel[0], plan.from[1], lead.c[2] + opt.rel[1]]; }
  const snaps = ts.map((t, i) => snapshot(t, again ? again[Math.min(i, again.length - 1)] : prefLens));
  const sh = { fam, subj, opt, inside: false };
  const present = (s) => s.faces.filter((f) => subj.includes(f.id));
  const centre = (s) => {
    const pts = present(s).map((f) => f.c);
    for (const [n, a, b] of opt.objs || []) if (s.t >= a && s.t <= b && s.objects[n]) pts.push(s.objects[n]);
    if (!pts.length) pts.push(plan.look || [3, 0.5, -5]);
    return [0, 1, 2].map((k) => (min(...pts.map((p) => p[k])) + max(...pts.map((p) => p[k]))) / 2);
  };
  const cents = snaps.map(centre);
  const c0 = meanV(cents.slice(0, 2)), c1 = meanV(cents.slice(-2)), cm = meanV(cents);
  const moving = !opt.keep && len(sub(c1, c0)) > 0.45 && !opt.pull;
  const at = (i) => (moving ? lerp3(c0, c1, (snaps[i].t - start) / (end - start)) : cm);
  sh.inside = opt.inside || (start >= 124.3 && end <= 310 && cm[2] < -3.4 && !opt.pull);
  // the preferred view: azimuth, distance, height from the plan lens
  const aim = plan.look && !opt.rel ? plan.look : cm;
  const off = sub(prefLens, opt.rel ? centre(snaps[snaps.length >> 1]) : aim);
  const paz = azOf(off), pd = hypot(off[0], off[2]), ph = prefLens[1], pf = plan.fov;
  // group facing (where the subjects' faces point), the lens must be within 55 deg of it
  const fs_ = snaps.flatMap((s) => present(s).filter((f) => f.kind === 'person').map((f) => f.f)); const face = fs_.length ? azOf(meanV(fs_)) : paz;
  const singerFace = snaps.flatMap((s) => s.faces.filter((f) => f.id === 'mama' && subj.includes('mama') && sung(s.t)).map((f) => f.f));
  const azs = [];
  const pushAz = (a) => { a = ((a + 540) % 360) - 180; if (sh.inside && abs(a) > 62) return; if (!azs.some((x) => abs(angDiff(x, a)) < 6)) azs.push(a); };
  for (const d of [0, 9, -9, 18, -18, 28, -28, 40, -40, 55, -55]) pushAz(paz + d);
  for (const d of [0, 15, -15, 30, -30, 45, -45]) pushAz(face + d);
  if (singerFace.length) { const a = azOf(meanV(singerFace)); for (const d of [0, 20, -20, 35, -35]) pushAz(a + d); }
  const wideLike = fam === 'wide' || fam === 'group' || fam === 'walk';
  const fovs = [...new Set((wideLike ? [pf, pf - 6, pf + 4, ...(start < 121 ? [pf - 14] : [])] : [pf, pf + 6, pf - 4, ...(start < 121 ? [pf - 12] : [])]).map((f) => max(22, min(58, f))))];
  const lys = opt.star && !opt.pull ? [7, 9.5, 11.5, 13.5, 15.5] : [-0.06, 0.12, -0.28, 0.32]; // star shots: tilt in degrees
  const hs = [...new Set([ph, ph + 0.2, ph - 0.2, ph + 0.45, max(0.45, ph - 0.4), 0.95, 1.2, ...(subj.includes('baby') ? [1.45, 1.7] : [])].map((h) => r3(max(0.4, min(subj.includes('baby') ? 1.75 : 1.55, h)))))];
  if (opt.star) for (const a of [0, 15, -15, 30, -30]) pushAz(a); // the star is north: the singer can face the lens only from the south
  if (subj.includes('baby')) { const b = snaps.flatMap((s) => s.faces.filter((f) => f.id === 'baby').map((f) => f.f)); if (b.length) { const a = azOf(meanV(b)); for (const d of [0, 20, -20, 40, -40]) pushAz(a + d); } }
  const ds = [1, 0.88, 1.13, 1.28, 1.45, 1.65, 1.9, 0.75].map((k) => r3(max(1.9, min(7.5, pd * k))));
  if (start < 121) for (const d of [3.1, 3.8, 4.6, 5.6]) if (!ds.some((x) => abs(x - d) < 0.25)) ds.push(d); // 0-121 s: room for the 2.6 m face distance with longer lenses
  let cands = [];
  if (opt.toys) cands = opt.toys.map((t_) => ({ toy: t_.toy, pref: t_.pref }));
  else if (opt.toy) { cands = [{ toy: opt.toy, pref: 0 }]; }
  else if (opt.keep) cands = [{ keep: true, pref: 0 }];
  else if (opt.fix) cands = [{ fix: true, pref: 0 }]; // exact plan lens (from, look, fov), static; judged by every rule
  else for (const az of azs) for (const d of [...new Set(ds)]) for (const h of hs) for (const fov of fovs) for (const ly of lys) {
    const pref = min(abs(angDiff(az, paz)), 120) * 0.25 + abs(d - pd) * 5 + abs(h - ph) * 9 + abs(fov - pf) * 0.3 + (opt.star && !opt.pull ? abs(ly - 11.5) * 0.2 : abs(ly + 0.06) * 3) + min(abs(angDiff(az, face)), 90) * 0.08;
    cands.push({ az, d, h, fov, ly, pref });
  }
  const lookAtH = (c, base, h, d) => [base[0], opt.star && !opt.pull ? h + tan(c.ly * RAD) * d : base[1] + c.ly, base[2]];
  const camAt = (c, i) => {
    const t = snaps[i].t; const k = (t - start) / (end - start);
    if (c.keep) { const toy = V1[opt.keep - 1].camera.toy; const k2 = toy.linear ? k : k * k * (3 - 2 * k) * 0.6 + k * 0.4; return basis(lerp3(toy.from, toy.to || toy.from, k2), lerp3(toy.look, toy.look2 || toy.look, k2), toy.fov); }
    if (c.fix) return basis(prefLens, plan.look, plan.fov);
    if (c.toy) { const y = c.toy; const k2 = y.linear ? k : k * k * (3 - 2 * k) * 0.6 + k * 0.4; return basis(lerp3(y.from, y.to || y.from, k2), lerp3(y.look, y.look2 || y.look, k2), y.fov); }
    const base = at(i); let d = c.d, h = c.h; const look = lookAtH(c, base, h, d);
    if (opt.push) d *= 1 - opt.push * k; if (opt.pull) { d += 1.6 * k; h += 0.25 * k; look[1] += 2.2 * max(0, (k - 0.45) / 0.55); }
    return basis([base[0] + sin(c.az * RAD) * d, h, base[2] + cos(c.az * RAD) * d], look, c.fov);
  };
  // stage 1: cheap rules on every third sample for all candidates
  const coarse = snaps.map((_, i) => i).filter((i) => i % 3 === 0 || i === snaps.length - 1);
  for (const c of cands) { let n = 0; for (const i of coarse) for (const [r] of judge(sh, camAt(c, i), snaps[i], false)) n += WEIGHT[r]; c.cheap = n / coarse.length; }
  cands.sort((a, b) => a.cheap - b.cheap || a.pref - b.pref);
  // stage 2: every rule, every sample, best candidates first; stop at the first clean one
  const full = (c, bound) => { let cost = 0; const fails = []; for (let i = 0; i < snaps.length; i++) { const f = judge(sh, camAt(c, i), snaps[i], true); for (const [r, w] of f) cost += WEIGHT[r] / snaps.length; if (f.length) fails.push([snaps[i].t, f]); if (cost >= bound) return null; }
    for (const [w_, a, b] of opt.share || []) { let run = 0, top = 0; for (let i = 0; i < snaps.length; i++) { const t = snaps[i].t; if (t < a || t > b) continue; const F = snaps[i].faces.find((f) => f.id === w_); if (F && angle(F.f, sub(camAt(c, i).from, F.c)) <= 32) run++; else run = 0; top = max(top, run); } if (top < FPS) cost += 1.5; }
    return cost >= bound ? null : { cost, fails }; };
  let best = null; const started = Date.now();
  let tried = 0;
  for (const c of cands) { // deep rules only add to the cheap ones (the coarse estimate gets a margin)
    if (best && c.cheap > best.cost * 1.25 + 0.5) break;
    const r = full(c, best ? best.cost : Infinity); tried++;
    if (r && (!best || r.cost < best.cost)) best = { c, ...r };
    if (best && best.cost === 0) break;
    if (Date.now() - started > (+process.env.SHOT_S || 45) * 1000) break;
  }
  // verify with the chosen lens (the characters' look-to-lens follows it)
  const c = best.c; const lensAt = (i) => camAt(c, i).from;
  const vs = ts.map((t, i) => snapshot(t, lensAt(i)));
  const stat = { min: 99 }; STAT = stat;
  const fails = []; for (let i = 0; i < vs.length; i++) { const f = judge(sh, camAt(c, i), vs[i], true); if (f.length) fails.push([vs[i].t, f]); }
  STAT = null;
  // share moments: 1 s with the face to the lens
  const shares = (opt.share || []).map(([who_, a, b]) => {
    let run = 0, top = 0, bestTurn = 999;
    for (let i = 0; i < vs.length; i++) { const t = vs[i].t; if (t < a || t > b) continue; const F = vs[i].faces.find((f) => f.id === who_); const cam = camAt(c, i); const turn = F ? angle(F.f, sub(cam.from, F.c)) : 999; bestTurn = min(bestTurn, turn); if (turn <= 32) run++; else run = 0; top = max(top, run); }
    return { who: who_, from: a, to: b, s: r3(top / FPS), bestTurn: Math.round(bestTurn) };
  });
  // how much the subjects face away from each other (a staging fact, no lens can fix a spread beyond 120 deg)
  const spread = max(0, ...vs.map((s) => { const p = present(s).filter((f) => f.kind === 'person'); let m = 0; for (const a of p) for (const b of p) m = max(m, angle([a.f[0], 0, a.f[2]], [b.f[0], 0, b.f[2]])); return m; }));
  const staging = Object.fromEntries(subj.map((id) => { const l = vs.map((s) => s.faces.find((f) => f.id === id)).filter(Boolean); if (!l.length) return [id, null]; const m = l[l.length >> 1]; return [id, { head: r3v(m.c).map((v) => Math.round(v * 100) / 100), headAz: Math.round(azOf(meanV(l.map((f) => f.f)))), pitch: Math.round(asin(max(-1, min(1, meanV(l.map((f) => f.f))[1]))) / RAD) }]; }));
  // singer
  let sungN = 0, readable = 0; for (let i = 0; i < vs.length; i++) { if (!sung(vs[i].t)) continue; sungN++; const F = vs[i].faces.find((f) => f.id === 'mama'); if (!F) continue; const cam = camAt(c, i); const bx_ = headBox(cam, F); if (bx_.z > 0 && abs(bx_.x) < 0.95 && abs(bx_.y) < 0.92 && angle(F.f, sub(cam.from, F.c)) <= 40 && bx_.size >= 0.05 && !fails.some(([t, f]) => t === vs[i].t && f.some(([r, w]) => r === 'C1' && w.startsWith('mama')))) readable++; }
  // rules no candidate can satisfy even alone (cheap rules, sample by sample): camera-independent evidence of a staging problem
  const never = {};
  if (fails.length && !opt.keep && !opt.toy && !opt.toys) {
    const bad = new Set(fails.flatMap(([, f]) => f.map(([r, w]) => `${r}|${w.split(' ')[0]}`)));
    for (const key of bad) { const [rule, w0] = key.split('|'); let possible = 0; const at_ = fails.filter(([, f]) => f.some(([r, w]) => r === rule && w.split(' ')[0] === w0)).map(([t]) => ts.indexOf(t)); const i = at_[at_.length >> 1]; const deep = rule === 'C1' || rule === 'C4'; const step = deep ? max(1, Math.floor(cands.length / 250)) : 1;
      for (let k = 0; k < cands.length; k += step) if (!judge(sh, camAt(cands[k], i), snaps[i], deep).some(([r, w]) => r === rule && w.split(' ')[0] === w0)) { possible++; break; }
      never[`${rule} ${w0}`] = !possible; }
  }
  // summary of failures: rule/who -> share of samples
  const sum = {}; for (const [t, f] of fails) for (const k of new Set(f.map(([r, w]) => `${r} ${w.replace(/ [-\d.]+( m|%)?$/, '')}`))) { sum[k] = sum[k] || { n: 0, first: r3(t), ex: f.find(([r, w]) => `${r} ${w.replace(/ [-\d.]+( m|%)?$/, '')}` === k)[1] }; sum[k].n++; }
  const failures = Object.entries(sum).map(([k, v]) => ({ rule: k, share: r3(v.n / vs.length), first: v.first, example: v.ex, noLensPasses: !!never[`${k.split(' ')[0]} ${v.ex.split(' ')[0]}`] })).sort((a, b) => b.share - a.share);

  // ---------------- the shot object
  let toy;
  if (c.toy) toy = c.toy;
  else if (opt.keep) toy = V1[opt.keep - 1].camera.toy;
  else if (opt.fix) toy = { from: r3v(prefLens), look: r3v(plan.look), fov: plan.fov };
  else {
    const full_ = (k) => { const base = moving ? lerp3(c0, c1, k) : cm; let d = c.d, h = c.h; const look = lookAtH(c, base, h, d); if (opt.push) d *= 1 - opt.push * k; if (opt.pull) { d += 1.6 * k; h += 0.25 * k; look[1] += 2.2 * max(0, (k - 0.45) / 0.55); } return [r3v([base[0] + sin(c.az * RAD) * d, h, base[2] + cos(c.az * RAD) * d]), r3v(look)]; };
    const [f0, l0] = full_(0), [f1, l1] = full_(1);
    toy = { from: f0, look: l0, fov: c.fov };
    if (moving || opt.push || opt.pull) Object.assign(toy, { to: f1, look2: l1, linear: true });
  }
  const report = { n: no, title, family: fam, start, end, subjects: subj, pass: fails.length === 0 && shares.every((s) => s.s >= 1), samples: vs.length, badSamples: fails.length, failures, shares, facingSpread: Math.round(spread), staging, sungSamples: sungN, singerReadable: readable,
    lens: { from: toy.from, look: toy.look, to: toy.to, fov: toy.fov, az: c.az != null ? Math.round(c.az) : null, planAz: Math.round(paz), fromPlanM: r3(len(sub(toy.from, prefLens))), moving }, tried, candidates: cands.length, babyClearMin: stat.min === 99 ? null : stat.min };
  const out = { no, start, end, fam, title, toy, report, cost: fails.reduce((a_, [, f]) => a_ + f.reduce((q_, [r]) => q_ + WEIGHT[r], 0), 0) / vs.length + shares.filter((s_) => s_.s < 1).length * 1.5 };
  if (!again && !report.pass && !opt.keep && !opt.toy && !opt.toys) { const second = solve(shot, ts.map((_, i) => lensAt(i))); return second.cost < out.cost ? second : out; }
  return out;
}

// ------------------------------------------------------------------ v3 shot table
const V2 = Object.fromEntries(rj(path.join(EPD, 'v2/shots.json')).map((x) => [x.title.split(' ')[0], x]));
const V2R = Object.fromEntries(rj(path.join(EPD, 'v2/camera-report.json')).map((x) => [x.n, x]));
const base = Object.fromEntries(S.map((x) => [x[0], x]));
const SHARES = { '02': [['mira', 5, 7]], '03': [['kai', 7.8, 9.0]], '08': [['mira', 30.8, 32.9]], '21': [['mira', 89, 91.76]], '65': [['kai', 284.4, 287.4]] };
const OBJS = { '02': [['strawStar', 5, 7]], '05i': [['firefly', 18.2, 20.28]], '21': [['lamb2', 88, 91.76]] };
const STARS = { '05': [15.9, 18.1], '11': [41.44, 43.46] };
const lens = (from, look, fov, to) => ({ from, look, fov, ...(to && { to, look2: look, linear: true }) });
const C1L = lens([2.95, 1.30, -2.60], [2.75, 0.95, -5.45], 46, [2.95, 1.25, -3.00]);
/** cutaways: [no, start, end, family, title, subjects, lens, cradle in frame]. ADJUST: a lens that replaces the planned one after it failed (listed) */
const ADJUST = { C8: { from: [3.6, 1.9, -3.8], look: [3.05, 0.48, -5], fov: 12 } }; // planned lens: Mira crosses it and the cradle rim hides the face
const CUTS = [
  ['C1', 9.4, 12.0, 'group', 'Meanwhile: the family by the cradle', 'J Ma Bb', C1L, true],
  ['C2', 28.18, 30.7, 'baby', 'The birth: the baby waves', 'Bb', lens([2.90, 0.95, -2.95], [2.95, 0.42, -4.98], 26)],
  ['C3', 47.06, 49.3, 'two', 'A thrill of hope: the baby reaches up', 'Ma Bb', lens([3.75, 1.15, -2.75], [3.15, 0.70, -5.25], 34)],
  ['C4', 61.42, 64.88, 'two', 'Joseph looks out to the morn', 'J Ma', lens([1.75, 1.30, -2.65], [2.15, 1.50, -5.70], 34, [1.80, 1.30, -2.95])],
  ['C5', 79.7, 82.0, 'group', 'Joseph bows by the cradle', 'J Ma', lens([2.45, 1.20, -2.75], [2.60, 1.15, -5.60], 40), true],
  ['C6', 91.76, 94.4, 'baby', 'Christ is born: the baby smiles', 'Bb', lens([3.20, 1.05, -2.90], [2.98, 0.50, -4.98], 30, [3.15, 1.03, -3.05])],
  ['C7', 104.34, 107.6, 'group', 'Mary smiles toward the cave mouth', 'J Ma Bb', C1L, true],
  ['C8', 147.28, 150.5, 'baby', 'The baby smiles at the coming king', 'Bb', lens([2.90, 0.95, -2.95], [2.95, 0.42, -4.98], 26)],
  ['C9', 239.56, 242.64, 'long', 'Cradle: the baby turns to the mouth', 'Bb', lens([3.2, 1.1, -2.85], [3.0, 0.48, -4.98], 30)],
  ['C10', 259.5, 262.96, 'group', 'Praise: the three kings sing', 'Me Ca Ba', lens([2.3, 1.2, -2.0], [4.6, 1.1, -5.0], 36)],
  ['C11', 266.4, 269.72, 'baby', 'Glory: the baby gets sleepy', 'Bb', lens([2.90, 0.95, -2.95], [2.95, 0.42, -4.98], 26)],
  ['C12', 274.8, 277.9, 'group', 'Name: the kings look on', 'Me Ca', lens([2.8, 1.0, -1.8], [5.5, 0.85, -4.4], 24)],
  ['C13', 281.0, 284, 'baby', 'Power: the baby yawns, lids heavy', 'Bb', lens([3.20, 1.05, -2.90], [2.98, 0.50, -4.98], 30, [3.15, 1.03, -3.05])],
  ['C14', 287.5, 291.04, 'baby', 'Evermore: the baby, heavy lids', 'Bb', lens([3.6, 1.9, -3.8], [3.05, 0.48, -5], 12)],
  ['C15', 294.2, 297, 'two', 'Lullaby: Mary and Joseph watch the cradle', 'J Ma', lens([1.75, 1.30, -2.65], [2.15, 1.50, -5.70], 34, [1.80, 1.30, -2.95])],
];
/** lenses near a planned one, the smallest change first (used only when the planned lens fails a rule) */
function near(p, orbit) {
  const out = []; const mv = (v, d) => r3v(add(v, d));
  for (const dy of [0, 0.15, 0.3, 0.45, -0.12]) for (const dz of [0, 0.25, -0.2, 0.5]) for (const dx of [0, 0.25, -0.25, 0.5, -0.5]) for (const ly of [0, -0.1, 0.1, -0.2, 0.2]) for (const lx of [0, 0.15, -0.15]) for (const df of [0, 3, -3, 6, -6]) {
    const toy = { ...p, from: mv(p.from, [dx, dy, dz]), look: mv(p.look, [lx, ly, 0]), fov: p.fov + df }; if (p.to) Object.assign(toy, { to: mv(p.to, [dx, dy, dz]), look2: mv(p.look2, [lx, ly, 0]) });
    out.push({ toy, pref: abs(dy) * 4 + abs(dz) * 3 + abs(dx) * 3 + abs(ly) * 5 + abs(lx) * 4 + abs(df) * 0.15 });
  }
  if (orbit) for (let az = -70; az <= 70; az += 10) for (const d of [1.95, 2.2, 2.5, 2.9, 3.4]) for (const h of [0.95, 1.2, 1.45, 1.7]) for (const fov of [22, 26, 30]) for (const lx of [0, 0.15, -0.15]) {
    const look = [p.look[0] + lx, p.look[1], p.look[2]]; out.push({ toy: { from: r3v([look[0] + sin(az * RAD) * d, h, look[2] + cos(az * RAD) * d]), look: r3v(look), fov }, pref: 5 + abs(az) / 30 + abs(d - 2.2) + abs(h - 1.1) });
  }
  return out;
}
/** kept shots: [no, start, end] (v2's camera). 16, 56b and 56c are dropped; 27 stays (no lens frames the arrivals in one 27b shot) */
const KEPT = [['01', 0, 4], ['02', 4, 7], ['03', 7, 9.4], ['04', 12, 15.9], ['05', 15.9, 18.1], ['05i', 18.1, 20.28], ['06', 20.28, 24.06], ['07', 24.06, 28.18], ['08', 30.7, 33.42], ['09', 33.42, 37.04], ['10', 37.04, 39.98], ['11', 39.98, 43.46], ['12', 43.46, 47.06], ['13', 49.3, 53.14], ['14', 53.14, 57], ['15', 57, 61.42],
  ['17', 64.88, 69.42], ['18', 69.42, 72.48], ['19', 72.48, 79.7], ['20', 82, 87.2], ['21', 87.2, 91.76], ['22', 94.4, 96.68], ['23', 96.68, 102.08], ['24', 102.08, 104.34], ['25', 107.6, 114.6], ['26', 114.6, 120.86], ['32b', 142.4, 147.28], ['56', 236.6, 239.56], ['57', 242.64, 248.7], ['60', 256, 259.5], ['61', 262.96, 266.4], ['63', 272.58, 274.8], ['64', 277.9, 281.0], ['65', 284, 287.5], ['66a', 291.04, 294.2]]; // 56c / 56b (walking in) failed every lens in the new slot: 57 starts after the cradle instead
{ const listed = new Set(KEPT.map((x) => x[0])); for (const [no, x] of Object.entries(V2)) if (!listed.has(no) && !['16', '56b', '56c'].includes(no)) KEPT.push([no, x.start_override, x.end_override]); }
const toyOf = (no, start, end) => {
  const x = V2[no]; const y = JSON.parse(JSON.stringify(x.camera.toy));
  if (no === '32b' && y.to) { const k = (end - start) / (x.end_override - x.start_override); y.to = r3v(lerp3(y.from, y.to, k)); y.look2 = r3v(lerp3(y.look, y.look2 || y.look, k)); } // the same move, cut where the shot now ends
  if (no === '05') { y.look[1] = 2.0; if (y.look2) y.look2[1] = 2.0; } // v3: the stars fill the upper frame
  return y;
};
const failKeys = (r) => r.failures.map((f) => f.rule);
function doShot(item) {
  const [no, start, end] = item;
  if (item.length > 3) { const [, , , fam, title, who, planned, cradle] = item; const toy = ADJUST[no] || planned;
    const o = { inside: true, pitch: fam === 'baby' || fam === 'long' ? 25 : 15, ...(cradle && no === 'C5' && { objs: [['cradle', start, end]] }) };
    let x = solve([no, start, end, fam, title, who, L(toy.from, toy.look, toy.fov), { ...o, toy }]); const was = x.report.failures.map((f) => f.rule + ' ' + Math.round(f.share * 100) + '%');
    if (!x.report.pass) { const y = solve([no, start, end, fam, title, who, L(toy.from, toy.look, toy.fov), { ...o, toys: near(toy, ['C8','C14','C15'].includes(no)) }]); if (y.cost < x.cost) { x = y; x.report.adjusted = true; x.report.was = was; x.report.planned = toy; } }
    x.report.cutaway = true; if (ADJUST[no]) x.report.adjusted = true; return x; }
  const b = base[no]; const [, , , fam, title, who, plan, opt0 = {}] = b;
  const changed = Math.abs(start - V2[no].start_override) > 0.001 || Math.abs(end - V2[no].end_override) > 0.001;
  const opt = { ...opt0, ...(SHARES[no] && { share: SHARES[no] }), ...(OBJS[no] && { objs: OBJS[no] }), ...(STARS[no] && { star: STARS[no] }) };
  if (no === '05') { // the look target stays high (v3: stars in the upper frame); only height, distance and width give way
    const p = toyOf(no, start, end); const off = sub(p.from, p.look); const toys = [];
    for (const ly of [2.0, 1.95, 1.9, 1.85]) for (const h of [1.0, 1.2, 1.4, 1.55]) for (const k of [1, 1.15, 1.3, 1.45]) for (const fov of [54, 57, 60]) toys.push({ toy: { from: r3v([p.look[0] + off[0] * k, h, p.look[2] + off[2] * k]), look: [p.look[0], ly, p.look[2]], fov }, pref: (2 - ly) * 20 + abs(h - 1) * 2 + (k - 1) * 4 + (fov - 54) * 0.2 });
    const z = solve([no, start, end, fam, title, who, plan, { ...opt, toys }]); z.report.camera = 'v2 lifted'; z.report.changed = true; z.report.newFails = z.report.failures.map((f) => f.rule); return z;
  }
  const x = solve([no, start, end, fam, title, who, plan, { ...opt, toy: toyOf(no, start, end) }]);
  const old = new Set(V2R[no] ? failKeys(V2R[no]) : []); const fresh = failKeys(x.report).filter((k) => !old.has(k));
  const oldShare = new Set((V2R[no]?.shares || []).filter((s_) => s_.s < 1).map((s_) => s_.who)); const lostShare = x.report.shares.filter((s_) => s_.s < 1 && !oldShare.has(s_.who));
  x.report.changed = changed; x.report.newFails = fresh; x.report.camera = 'v2';
  if (changed && (fresh.length || lostShare.length) && !opt.keep) {
    const y = solve([no, start, end, fam, title, who, plan, opt]);
    if (y.cost < x.cost) { y.report.changed = true; y.report.camera = 're-solved'; y.report.was = fresh.concat(lostShare.map((s_) => 'SHARE ' + s_.who)); y.report.newFails = failKeys(y.report).filter((k) => !old.has(k)); return y; }
  }
  return x;
}

async function shotObject(x) {
  const r = x.report; const { start, end } = x; let out;
  if (r.cutaway) {
    const like = x.start > 255 ? Object.values(V2).find((q) => q.start_override <= (x.start + x.end) / 2 && q.end_override > (x.start + x.end) / 2) || V2['28'] : V2['28']; const L_ = await import(engineFile('Holy65v2Lights.js'));
    const lighting = JSON.parse(JSON.stringify(like.lighting)); delete lighting.hq.shaft;
    const tm = (start + end) / 2; const sh = [[41.4, 49.6, 0.30], [61.2, 82.2, 0.40], [91.5, 95.5, 0.45], [104.1, 107.8, 0.35]].find(([a, b]) => tm >= a && tm < b) || (tm > 140 ? L_.SHAFT_WINDOWS.find(([a, b]) => tm >= a && tm < b) : null);
    if (sh) lighting.hq.shaft = { pos: STAR(), k: sh[2], color: L_.SHAFT_COLOR };
    out = { title: `${x.no} ${x.fam} ${x.title}`, setting: { ...like.setting }, actors: [], camera: { toy: x.toy, dof: ['baby', 'long', 'two'].includes(x.fam) ? 1.0 : 0.4, transition: 'cut' }, lighting };
  } else { out = JSON.parse(JSON.stringify(V2[x.no])); out.camera.toy = x.toy; }
  let li = TL.findIndex((l) => start >= l.start - 0.05 && start < l.end); if (li < 0) li = max(0, TL.findLastIndex((l) => l.start <= start));
  Object.assign(out, { line_from: li, line_to: max(li, TL.findLastIndex((l) => l.start < end - 0.05)), start_override: r3(start), end_override: r3(end) });
  out.setting = { ...out.setting, holy65v2: true, holy65v3: true, holy65v4: true };
  return out;
}

// ------------------------------------------------------------------ Shorts framing (numbers only): for each shot a 9:16 window (centre x, zoom, centre y) that keeps the heads in the frame
// usage: SHORTS="12-28.18,72.48-95.52,..." node shorts-framing.mjs <out.json>   (scene seconds)
const SH = JSON.parse(fs.readFileSync(path.join(HERE, 'shots.json'), 'utf8'));
const RANGES = (process.env.SHORTS || '').split(',').filter(Boolean).map((s) => s.split('-').map(Number));
await loadStage(); setupRigs(); await babyRest();
const WCROP = 9 / 16 / (16 / 9); // crop width as a fraction of the 16:9 frame width at zoom 1
const camOf = (sh, t) => { const c = sh.camera.toy; const k = c.to ? Math.min(1, Math.max(0, (t - sh.start_override) / (sh.end_override - sh.start_override))) : 0; const mix = (a, b) => b ? a.map((v, i) => v + (b[i] - v) * k) : a; return basis(mix(c.from, c.to), mix(c.look, c.look2), c.fov); };
function solveAt(sh, t) {
  const cam = camOf(sh, t); const snap = snapshot(t, cam.from); const f = [];
  for (const F of snap.faces) { const b = headBox(cam, F); if (b.z <= 0.2) continue; const u = (b.x + 1) / 2, v = (1 - b.y) / 2, rx = b.rx / 2; if (u < -0.02 || u > 1.02 || v < -0.05 || v > 1.05) continue; if (b.size < 0.02) continue; f.push({ id: F.id, u, v, rx, ry: b.ry / 2, w: b.size }); }
  if (!f.length) return { cx: 0.5, z: 1, cy: 0.5, n: 0, miss: [] };
  const tot = f.reduce((a, q) => a + q.w, 0); let pick = null;
  for (const z of [1, 0.9, 0.8, 0.7]) {
    const w = WCROP / z; let best = null;
    for (const cx of f.map((q) => q.u).concat(f.flatMap((a) => f.map((b) => (a.u + b.u) / 2)))) {
      const inc = f.filter((q) => q.u - q.rx >= cx - w / 2 + 0.008 && q.u + q.rx <= cx + w / 2 - 0.008); const part = f.filter((q) => !inc.includes(q) && q.u + q.rx > cx - w / 2 && q.u - q.rx < cx + w / 2); const wt = inc.reduce((a, q) => a + q.w, 0) - 1.5 * part.reduce((a, q) => a + q.w, 0);
      if (!best || wt > best.wt + 1e-9) best = { cx, inc, wt };
    }
    pick = { z, ...best }; if (best.wt >= 0.92 * tot) break;
  }
  const vh = pick.inc.reduce((a, q) => a + q.v * q.w, 0) / (pick.inc.reduce((a, q) => a + q.w, 0) || 1); const cy = Math.min(0.75, Math.max(0.35, vh + 0.12 / pick.z));
  return { cx: pick.cx, z: pick.z, cy, n: pick.inc.length, of: f.length, miss: f.filter((q) => !pick.inc.includes(q)).map((q) => q.id) };
}
const framing = {}, report = [], shotTimes = SH.map((s) => [s.start_override, s.end_override]);
SH.forEach((sh, k) => {
  const [a, b] = [sh.start_override, sh.end_override]; if (!RANGES.some(([x, y]) => b > x + 0.05 && a < y - 0.05)) return;
  const A = solveAt(sh, a + 0.12 * (b - a)), Z = solveAt(sh, a + 0.88 * (b - a)); const z = Math.min(A.z, Z.z);
  framing[k] = [+A.cx.toFixed(3), +Z.cx.toFixed(3), +z.toFixed(2), +A.cy.toFixed(3), +Z.cy.toFixed(3), +z.toFixed(2)];
  report.push({ k, title: sh.title, a, b, z, in0: `${A.n}/${A.of}`, in1: `${Z.n}/${Z.of}`, miss: [...new Set([...A.miss, ...Z.miss])] });
});
fs.writeFileSync(process.argv[2], JSON.stringify({ framing, times: shotTimes, report }, null, 1));
for (const r of report) console.log(r.k, r.title.slice(0, 40).padEnd(40), `${r.a}-${r.b}`, 'z', r.z, r.in0, r.in1, r.miss.join(','));
process.exit(0);
