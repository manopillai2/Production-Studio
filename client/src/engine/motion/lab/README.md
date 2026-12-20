# Motion Lab scenes: the contract (read this, then write only your own files)

Files you may create: `motion/v2/skills/<your-area>.js` (+ .json data) and `motion/lab/scenes/<your-area>.js`.
Never edit anything else (walking core, v1, tools, other areas). Ask the coordinator in your report if a shared change is needed.

## A scene module
```js
import { labActor } from '../cast.js';   // LAB_CAST profiles: toddler, child, adult, elderly
export default [ {
  id: 'sit-child', title: 'Sit and stand: child', group: 'Sit and stand', duration: 7,     // 5-8 s
  source: 'captured' | 'hand-built' | 'mixed',   // where the body movement comes from. Be honest.
  async build({ motion, load, lib, THREE }) {     // motion = the v2 package
    const A = await labActor(load, 'child');
    const cast = new motion.MotionCast({ lib, end: this.duration + 1, people: [{ name: 'child', profile: 'child', actor: A, start: [0, 0, 0], events: [] }] }).bake();
    const props = new THREE.Group();              // simple low-poly props, built in code, light colours
    return {
      actors: [A], props,
      pose(t) { cast.pose(t); /* then your layers on top */ },
      checks(t) { return [ { name: 'hips on seat', value: 0.8, limit: 1.5, unit: 'cm' } ]; },  // value must stay <= limit; called after pose(t)
      focus(t) { return { x: 0, z: 0, height: 1.2 }; },   // optional: what the camera frames
    };
  },
} ];
```

## Rules
- **pose(t) is a pure function of t**: no memory between calls. `cast.pose(t)` (and `A.place(...)`) reset the skeleton first; layers are applied after it. The runner checks that pose(t) gives the same bones twice.
- Events (seconds): `{walk:t,to:[[x,z]]}`, `{turn:t,to:deg}`, `{act:t,clip,dur?,rate?}`, `{idle:t,clip}`, `{upper:t,clip,dur,mask}`. Clip ids: `tools/motion/library/library.json`. Prefer a captured clip; hand-build only what no clip covers. Never scale a capture's amplitude down to hide a fault: move the arm or the prop instead.
- Actor API (`Roof45Rig.js`): `A.b[name]` bones, `A.pos(name)`, `A.turn(name, pitchDown, yawLeft, roll)`, `A.shift(name,x,y,z)` (character frame), `A.ik(root, mid, end, worldTarget, pole)`, `A.dir(x,y,z)`, `A.worldTurn(bone,q)`, `A.restPos[name]`, `A.restQ[name]`, `A.holder`, `A.face(weights)`, `A.morphs`. Call `A.holder.updateMatrixWorld(true)` after changing bones.
- Hands: `motion.solveHands(A, [{side:'Left'|'Right', p, n /*palm normal*/, f /*fingers*/, w:0..1, curl}])`, `palmAt(A, side)` from `Manger58Hands.js`. Leg helpers: `motion.ankleAngles`, `motion.elbowBend`.
- Age matters (toddler, child, adult, elderly): different timing, balance, posture and reach, not a scaled adult.
- Bodies and props must not pass through each other. Size props from the actor's own measured bones, not fixed numbers.

## Test (local, no rendering)
`node tools/motion/scene-check.mjs <your-area>` prints each check's worst value. Keep a run under a minute. Fix until the numbers pass; if something cannot pass, leave the check failing and report it. Do not loosen a limit to pass.

## Report back (under 200 words)
Files written, capabilities covered (source for each), check results including every failure, what is NOT done. Never call something working that you did not test.
