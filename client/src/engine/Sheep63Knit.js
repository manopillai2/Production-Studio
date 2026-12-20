// Episode 63: Granny KNITS (FEEDBACK-1: "I do not understand what Granny is doing"). Two light-wood needles with round tips held in both hands, the piece
// of knitting hanging from the needles (it grows through the film; a bobble when a hat is nearly done), a ball of yarn on the patio beside the basket and a
// strand of yarn running from the ball to the right needle. The needle tips click in a slow, low, alternating motion. Granny's hands are driven here as
// hand jobs for solveHands (the same contract as TOUCH jobs); the needles are laid through the SOLVED palms. While Granny is busy giving something
// (blanket, red hat, clap, cheek, tuck) the weight goes to 0, the hand jobs vanish and the needles shrink away in her lap (nobody sees: the hands are elsewhere).
import * as THREE from 'three';
import { palmAt } from './Manger58Hands.js';

const { PI, sin, cos, max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** smooth window: 1 inside [a, b], eased over ei before a and eo after b */
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));

/** the windows in which Granny's hands do something else (blanket 24.6-28.2, the red hat 28-31.2, the dance claps 44.6-47.3, the cheek 149.5-152, the blanket 153.8-156, the tuck 170.8-174.2) */
export const KNIT_BUSY = [[24.2, 31.8], [149.0, 152.6], [153.2, 156.6], [170.4, 174.6]];
/** the stages of the piece: [from, to, wool colour, final length (m)]; a new piece starts after each hand-over */
const STAGES = [[0, 28.2, '#4F78C4', 0.13], [31.2, 149.0, '#F0C030', 0.17], [156.6, 200, '#D8463C', 0.13]];

export function knitW(t) { let b = 0; for (const [a, c] of KNIT_BUSY) b = max(b, win(t, a, c, 0.7, 0.8)); return 1 - b; }

function woolTex(base, dark) {
  try {
    if (typeof document === 'undefined') return undefined; const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); if (!x || !x.fillRect) return undefined;
    x.fillStyle = base; x.fillRect(0, 0, 128, 128); x.strokeStyle = dark; x.lineWidth = 3; const dx = 128 / 8, dy = 128 / 10;
    for (let r = 0; r < 10; r++) for (let q = 0; q < 8; q++) { const px = q * dx, py = r * dy; x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx / 2, py + dy * 0.9); x.lineTo(px + dx, py); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  } catch { return undefined; }
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });

export class Knit63 {
  /** ballAt: [x, z] on the patio (the ground height comes from ground(x, z)) */
  constructor({ ballAt = [-4.22, -5.72], ground = () => 0.03, scale = 1 } = {}) {
    this.group = new THREE.Group(); this.group.name = 'sheep63_knit'; this.ground = ground; this.k = scale;
    this.frame = null; this.focus = V(-3.5, 0.8, -5.6); this.kw = 0; this.stage = -1;
    const wood = std('#D9B887', { roughness: 0.55 });
    this.needles = [0, 1].map(() => { const g = new THREE.Group(); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 1, 10), wood); shaft.castShadow = true; g.add(shaft);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 8), wood); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 10, 8), wood); g.add(tip, cap); g.userData = { shaft, tip, cap }; this.group.add(g); return g; });
    // the piece: a hanging strip (12 x 8 grid) + a bobble
    this.pieceMat = std('#4F78C4', { side: THREE.DoubleSide, roughness: 1.0, map: woolTex('#ffffff', '#cfcfcf') });
    const geo = new THREE.PlaneGeometry(1, 1, 12, 8); this.piece = new THREE.Mesh(geo, this.pieceMat); this.piece.castShadow = true; this.piece.frustumCulled = false; this.group.add(this.piece);
    this.rib = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 1, 8), std('#ffffff', { roughness: 1 })); this.rib.rotation.z = PI / 2; this.group.add(this.rib);
    this.bob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), std('#ffffff', { roughness: 1 })); this.group.add(this.bob);
    // the ball of yarn on the patio + the strand
    this.ballR = 0.075; this.ballPos = V(ballAt[0], ground(ballAt[0], ballAt[1]) + this.ballR - 0.004, ballAt[1]);
    this.ballMat = std('#4F78C4', { roughness: 1.0, map: woolTex('#ffffff', '#cfcfcf') }); this.ball = new THREE.Mesh(new THREE.SphereGeometry(this.ballR, 20, 14), this.ballMat); this.ball.position.copy(this.ballPos); this.ball.castShadow = true; this.group.add(this.ball);
    this.strandMat = std('#4F78C4', { roughness: 1.0 }); this.strand = new THREE.Mesh(new THREE.BufferGeometry(), this.strandMat); this.strand.castShadow = true; this.strand.frustumCulled = false; this.group.add(this.strand);
  }

  /** the colour and the growth of the ONE piece at t (v3, user 19 Dec: "the blanket she is creating suddenly appears and disappears"): the piece never resets and is never hidden; the wool changes
   *  colour only while it lies on her lap in a hand-over window (a slow cross-fade there), the strip grows slowly over the whole film */
  stageAt(t) {
    const sm = (a, b) => mj((t - a) / (b - a)); const c0 = new THREE.Color(STAGES[0][2]), c1 = new THREE.Color(STAGES[1][2]), c2 = new THREE.Color(STAGES[2][2]);
    const col = c0.clone().lerp(c1, sm(24.8, 31.0)).lerp(c2, sm(150.2, 156.2));
    return { col: '#' + col.getHexString(), len: 0.26, p: clamp(t / 180) };
  }

  /** the body frame of a person: forward (horizontal), left, up */
  static frame(A) {
    const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(q); cf.y = 0; if (cf.lengthSq() < 1e-6) cf.set(0, 0, 1); cf.normalize();
    const cl = V(cf.z, 0, -cf.x); return { cf, cl, up: V(0, 1, 0) };
  }
  /** where the needles lie when her hands are busy: crossed in an X on her lap, tips forward (side: 'Left' | 'Right'); returns { mid, d } */
  lapNeedle(F, hips, side) {
    const m = side === 'Left' ? 1 : -1; const lap = hips.clone().addScaledVector(F.cf, 0.22).addScaledVector(F.up, 0.205);
    const d = F.cf.clone().multiplyScalar(0.55).addScaledVector(F.cl, -m * 0.8).normalize(); return { mid: lap.addScaledVector(F.cl, m * 0.05), d };
  }
  /** the hand targets of the knitting hold (call before solveHands): [{ side, p, n, f, w, curl, kind }]; with the weight down the hands hover at the needles on the lap */
  jobs(A, t) {
    this.kw = knitW(t); const F = Knit63.frame(A); this.frame = F; const H = A.height || 1.45; const hips = A.pos('Hips'); this.hips = hips.clone();
    const O = hips.clone().addScaledVector(F.cf, 0.15 * H + (A.belly || 0.08)).addScaledVector(F.up, 0.25 * H) /* LEAD d5 feedback: hands close in at the lower chest, elbows tucked: no reaching forward/down, no bowed head */; this.O = O;
    this.dir = {}; const jobs = []; const kk = mj(this.kw);
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const d = F.cl.clone().multiplyScalar(-m).addScaledVector(F.cf, 0.45).addScaledVector(F.up, 0.1).normalize(); this.dir[side] = d; // the needle points to the other hand, forward, a little up
      const s = side === 'Left' ? 1 : -1; const pHold = O.clone().addScaledVector(F.cl, m * 0.1 * H);
      const ln = this.lapNeedle(F, hips, side); const pLap = ln.mid.clone().addScaledVector(ln.d, -0.04).addScaledVector(F.up, 0.03);
      const p = pLap.lerp(pHold, kk); void s;
      jobs.push({ side, p, n: F.up.clone().multiplyScalar(-1).addScaledVector(F.cl, -m * 0.3).normalize(), f: d.clone(), w: this.kw, curl: 0.55, kind: 'knit', elbowOut: 0.1 });
    }
    return jobs;
  }
  setStrand(pts) { const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.0042, 5, false); this.strand.geometry.dispose(); this.strand.geometry = tube; this.strand.visible = true; }
  /** after the hands are solved: the needles (in the palms while she knits, lying crossed on her lap otherwise: one continuous blend), the piece (hanging from the needles, then lying on the lap), the strand, the ball (world) */
  place(A, t) {
    const kw = this.kw; this.group.visible = true; for (const n of this.needles) n.visible = true; this.piece.visible = this.rib.visible = true; this.bob.visible = false; this.strand.visible = true;
    const kk = mj(kw); const st = this.stageAt(t); const H = A.height || 1.45;
    const col = new THREE.Color(st.col); this.ballMat.color.copy(col.clone().lerp(new THREE.Color('#ffffff'), 0.1)); this.strandMat.color.copy(col); this.pieceMat.color.copy(col);
    this.ball.rotation.set(0.4 + 0.05 * t, 0.9, 0.2 + 0.03 * t); this.ball.visible = true;
    if (!this.frame) { this.group.visible = false; return; }
    const F = this.frame; const tips = {}, butts = {}, ds = {};
    this.needles.forEach((g, i) => { const side = i === 0 ? 'Left' : 'Right'; const h = palmAt(A, side); const dh = this.dir[side]; const ln = this.lapNeedle(F, this.hips, side);
      const tipH = h.clone().addScaledVector(dh, 0.12), buttH = h.clone().addScaledVector(dh, -0.19); const tipL = ln.mid.clone().addScaledVector(ln.d, 0.12), buttL = ln.mid.clone().addScaledVector(ln.d, -0.19);
      const tip = tipL.lerp(tipH, kk), butt = buttL.lerp(buttH, kk); const d = tip.clone().sub(butt); const len = d.length(); d.multiplyScalar(1 / len); ds[side] = d; tips[side] = tip; butts[side] = butt;
      const mid = tip.clone().add(butt).multiplyScalar(0.5); g.position.copy(mid); g.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.userData.shaft.scale.set(1, len, 1); g.userData.tip.position.set(0, len / 2, 0); g.userData.cap.position.set(0, -len / 2, 0); });
    this.focus.copy(tips.Left).add(tips.Right).multiplyScalar(0.5).addScaledVector(F.up, -0.1);
    // the piece: stitches on the shafts 5 cm behind the tips; it hangs from the needles while she knits and drapes forward over her lap when the needles rest (same grid, same length: no pop)
    const aL = tips.Left.clone().addScaledVector(ds.Left, -0.05), aR = tips.Right.clone().addScaledVector(ds.Right, -0.05);
    const len = 0.04 + (st.len - 0.04) * mj(st.p); const pos = this.piece.geometry.attributes.position; const gw = 12, gh = 8; const fwd = F.cf;
    const hang = F.up.clone().multiplyScalar(-1).multiplyScalar(kk).addScaledVector(fwd, 0.95 * (1 - kk)).addScaledVector(F.up, -0.1 * (1 - kk)).normalize(); // down in the hands; forward along the lap at rest
    const mid = aL.clone().add(aR).multiplyScalar(0.5); const wid = aL.distanceTo(aR);
    for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) { const u = i / gw, v = j / gh; const top = aL.clone().lerp(aR, u); const narrow = 1 - 0.18 * v; top.lerp(mid, 1 - narrow);
      const bulge = F.up.clone().multiplyScalar((0.014 * sin(PI * v) * (1 - kk) + 0.008 * v * (1 - kk)) * sin(PI * u)).addScaledVector(fwd, 0.018 * kk * sin(PI * v) * sin(PI * u)); const q = top.addScaledVector(hang, v * len).add(bulge); pos.setXYZ(j * (gw + 1) + i, q.x, q.y, q.z); }
    pos.needsUpdate = true; this.piece.geometry.computeVertexNormals(); this.piece.geometry.computeBoundingSphere();
    this.pieceMat.map && (this.pieceMat.map.repeat.set(Math.max(2, wid * 40), Math.max(1, len * 40)));
    const bot = mid.clone().addScaledVector(hang, len); this.rib.position.copy(bot); this.rib.scale.set(1, wid * 0.88, 1); this.rib.quaternion.setFromUnitVectors(V(0, 1, 0), aR.clone().sub(aL).normalize()); this.rib.material.color.copy(col); this.rib.visible = true;
    // the strand: from the top of the ball over the chair arm to the right needle's stitches (always connected)
    const bp = this.ballPos.clone().add(V(0, this.ballR * 0.9, 0)); const ap = aR.clone().addScaledVector(F.up, 0.012); const m1 = bp.clone().lerp(ap, 0.35); m1.y = max(m1.y, 0.69); const m2 = bp.clone().lerp(ap, 0.72); m2.y = max(m2.y, 0.74 + 0.02 * sin(t * 1.1) * kk);
    this.setStrand(new THREE.CatmullRomCurve3([bp, bp.clone().add(V(0, 0.07, 0)), m1, m2, ap]).getPoints(13));
  }
}
