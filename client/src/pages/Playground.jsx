import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadGLTF, cloneScene, studioLights } from '../engine/three-common.js';
import { MOVES, analyseRig, buildClip } from '../engine/MoveMaker.js';
import { parseRequest, findMove, kindOk, NEEDS_PROPS } from './playgroundCommands.js';
import { ACTS, PROPS, FETCH_RELEASE, findAct, flight } from './playgroundActs.js';
import { addFace, FACE_LIST } from './playgroundFace.js';

// My World · Playground: try a rigged character by asking for moves. The moves are the studio's own (MoveMaker), the walk
// and run are the clips in the character's rig files. Characters are listed in storage/media/localai/playground/playground.json.
const BASE = '/media/localai/playground';
const IDLE = { biped: 'idle', quad: 'dogIdle' };
const SPOTS = { front: [0, 1.3], left: [-1.8, 0], right: [1.8, 0], back: [0, -1.8], middle: [0, 0] };
const ARM_BONES = /(shoulder|arm|hand)$/i;
const LAP_RADIUS = 1.5;
const ARMS_SMALL = 0.15;
const SEATED = ['sit', 'sitRelax', 'seesawRide', 'swingRide', 'merryRide', 'slideRide'];
// the expression a move puts on while it lasts, unless another one was asked for
const MOVE_FACE = { jump: 'happy', hop: 'happy', cheer: 'laugh', yay: 'laugh', dance: 'happy', wave: 'happy', skip: 'happy', stretch: 'sleepy', shiver: 'scared', punch: 'angry', chop: 'angry', tailWag: 'happy', excitedHop: 'happy', jumpCatch: 'happy' };

/** A copy of a clip with the arm movement scaled down towards the rest pose (0 = arms stay as they stand). */
function softenArms(clip, rig, k) {
  const rest = new Map(rig.bones.map((b) => [b.name, rig.rest.get(b).q]));
  const tracks = clip.tracks.map((t) => {
    const node = t.name.slice(0, t.name.lastIndexOf('.'));
    if (!t.name.endsWith('.quaternion') || !ARM_BONES.test(node) || !rest.has(node)) return t;
    const out = t.clone(); const q = new THREE.Quaternion();
    for (let i = 0; i < out.values.length; i += 4) { q.fromArray(out.values, i); rest.get(node).clone().slerp(q, k).toArray(out.values, i); }
    return out;
  });
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

async function makeActor(def, scene) {
  const [rigG, walkG, runG] = await Promise.all(['rig', 'walk', 'run'].map((k) => loadGLTF(`${BASE}/${def[k]}`)));
  const rig = analyseRig(cloneScene(rigG)); // measured on a copy that is never animated
  const model = cloneScene(rigG);
  model.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  const root = new THREE.Group(); root.add(model); scene.add(root);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(def.shadow || 0.2, 32), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.18, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.004; root.add(shadow);
  const kind = rig.quad ? 'quad' : 'biped';
  const a = { id: def.id, name: def.name, kind, rig, root, model, mixer: new THREE.AnimationMixer(model), gaits: { walk: walkG.animations[0], run: runG.animations[0] }, speed: def.speed, queue: [], step: null, action: null, key: '', label: '', follow: null, prop: null, def };
  a.face = addFace(model, def.face);
  a.hands = ['lHand', 'rHand'].map((k) => rig.map[k] && model.getObjectByName(rig.map[k].name));
  a.head = rig.map.head && model.getObjectByName(rig.map.head.name);
  const m = def.face?.mouth?.at;
  root.updateMatrixWorld(true);
  a.feet = ['lFoot', 'rFoot', 'lToe', 'rToe'].map((k) => rig.map[k] && model.getObjectByName(rig.map[k].name)).filter(Boolean);
  a.footRest = a.feet.length ? Math.min(...a.feet.map((b) => b.getWorldPosition(new THREE.Vector3()).y)) : 0;
  a.hips = rig.map.hips && model.getObjectByName(rig.map.hips.name);
  a.stool = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1, 0.24), new THREE.MeshStandardMaterial({ color: '#b98a55', roughness: 0.9 })); a.stool.visible = false; root.add(a.stool);
  a.mouthLocal = m && a.head ? a.head.worldToLocal(new THREE.Vector3(m[0], m[1], 0.14)) : null;
  root.position.set(...(def.start || [0, 0, 0]));
  return a;
}

/** Cross-fade to a clip. `key` stops the same looping clip from restarting every frame. */
function play(a, key, clip, loop) {
  if (loop && a.key === key) return;
  const next = a.mixer.clipAction(clip);
  next.reset(); next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); next.clampWhenFinished = true; next.enabled = true; next.setEffectiveWeight(1); next.play();
  if (a.action && a.action !== next) a.action.crossFadeTo(next, 0.2, false);
  a.action = next; a.key = key;
}

function moveClip(a, id, count, armK) {
  const p = {};
  const spec = MOVES[id].params.repeats;
  if (count && spec) p.repeats = Math.max(1, Math.min(spec.max, count));
  const clip = buildClip(a.rig, id, p, `${id}-${p.repeats || 'x'}-${armK}`);
  return a.kind === 'biped' && armK < 1 ? softenArms(clip, a.rig, armK) : clip;
}

const turnTowards = (a, angle, dt) => {
  const d = Math.atan2(Math.sin(angle - a.root.rotation.y), Math.cos(angle - a.root.rotation.y));
  a.root.rotation.y += d * Math.min(1, dt * 7);
};
const travel = (a, x, z, speed, dt) => {
  const dx = x - a.root.position.x, dz = z - a.root.position.z, d = Math.hypot(dx, dz);
  if (d < 0.04) return true;
  turnTowards(a, Math.atan2(dx, dz), dt);
  const s = Math.min(d, speed * dt);
  a.root.position.x += (dx / d) * s; a.root.position.z += (dz / d) * s;
  return false;
};

const standStill = (a, armK) => { if (a.key !== `idle-${armK}`) play(a, `idle-${armK}`, moveClip(a, IDLE[a.kind], null, armK), true); };
function idle(a, armK, dt) {
  a.label = 'Standing';
  standStill(a, armK);
  turnTowards(a, 0, dt * 0.5);
}

/** One frame of one character: start the next queued step, move it, and choose its clip. */
function tick(a, dt, actors, armK) {
  if (!a.step) a.step = a.queue.shift() || null;
  const s = a.step;
  if (s && !s.started) { s.started = true; if (s.face) a.face?.set(s.face); }
  if (s?.type === 'face') { a.step = null; return; }
  if (!s) {
    const boss = a.follow && actors.find((x) => x.id === a.follow);
    if (boss) {
      const f = fwdOf(boss); // a step behind and to one side, so the dog never stands in front of the boy
      const x = boss.root.position.x - f.x * 0.45 + f.z * 0.55, z = boss.root.position.z - f.z * 0.45 - f.x * 0.55, d = Math.hypot(x - a.root.position.x, z - a.root.position.z);
      if (d > 0.18) { const g = d > 1.1 ? 'run' : 'walk'; play(a, g, a.gaits[g], true); travel(a, x, z, a.speed[g], dt); a.label = 'Following'; return; }
    }
    idle(a, armK, dt); return;
  }
  s.t = (s.t || 0) + dt;
  if (s.type === 'go') {
    a.label = s.gait === 'run' ? 'Running there' : 'Walking there';
    play(a, s.gait, a.gaits[s.gait], true);
    const off = a.kind === 'quad' ? 0.45 : -0.2; // the two stand side by side, not inside each other
    if (travel(a, s.x ?? SPOTS[s.to][0] + off, s.z ?? SPOTS[s.to][1], a.speed[s.gait], dt)) a.step = null;
  } else if (s.type === 'laps') {
    a.label = s.gait === 'run' ? 'Running' : 'Walking';
    play(a, s.gait, a.gaits[s.gait], true);
    const r = LAP_RADIUS + (a.kind === 'quad' ? 0.5 : 0);
    const ang = Math.atan2(a.root.position.x, a.root.position.z) + 0.45; // aim a little ahead on the circle
    travel(a, Math.sin(ang) * r, Math.cos(ang) * r, a.speed[s.gait], dt);
    if (a.queue.length && s.t > (s.count || 4)) a.step = null; // something else was asked next; otherwise keep going until "stop"
  } else if (s.type === 'turn') {
    a.label = 'Turning around';
    if (s.goal == null) s.goal = a.root.rotation.y + Math.PI;
    standStill(a, armK);
    turnTowards(a, s.goal, dt);
    if (s.t > 1) { a.step = a.queue.shift() || { type: 'hold' }; }
  } else if (s.type === 'hold') {
    a.label = 'Standing'; standStill(a, armK);
    if (a.queue.length) a.step = null;
  } else if (s.type === 'move') {
    if (!s.clip) { s.clip = moveClip(a, s.move, s.count, armK); play(a, `move-${s.move}`, s.clip, false); s.t = 0; if (!s.face && MOVE_FACE[s.move]) a.face?.set(MOVE_FACE[s.move], s.clip.duration); }
    a.label = MOVES[s.move].label;
    turnTowards(a, 0, dt);
    if (s.t >= s.clip.duration) a.step = null;
  } else if (s.type === 'act') {
    const act = ACTS[s.act];
    if (!s.clip) {
      const spec = act.params.repeats;
      s.clip = buildClip(a.rig, act, { repeats: Math.max(1, Math.min(spec.max, s.count || 1)) }, `act-${s.act}`);
      play(a, `act-${s.act}`, s.clip, false); s.t = 0;
      if (!s.face) a.face?.set(act.face, s.clip.duration);
    }
    a.label = act.label;
    turnTowards(a, s.act === 'kick' ? -1.2 : act.fetch ? 1.45 : 0, dt);
    if (s.t >= s.clip.duration) a.step = null;
  } else if (s.type === 'fetch') {
    fetching(a, s, armK, dt, actors);
  }
}

/** The dog's side of "fetch": watch the ball, run to it, bring it back in the mouth, drop it, wag. */
function fetching(a, s, armK, dt, actors) {
  const game = s.game; a.label = 'Fetching';
  if (!game.ball) { a.step = null; return; }
  if (!s.phase) s.phase = 'watch';
  if (s.phase === 'watch') {
    standStill(a, armK);
    turnTowards(a, Math.atan2(game.ball.position.x - a.root.position.x, game.ball.position.z - a.root.position.z), dt);
    if (game.landed) s.phase = 'out';
  } else if (s.phase === 'out') {
    play(a, 'run', a.gaits.run, true);
    const to = game.to, d = Math.hypot(to.x - a.root.position.x, to.z - a.root.position.z);
    travel(a, to.x, to.z, a.speed.run * 1.2, dt);
    if (d < 0.22) { s.phase = 'back'; game.carrier = a; }
  } else {
    play(a, 'walk', a.gaits.walk, true);
    const boy = actors.find((x) => x.kind === 'biped');
    const x = boy.root.position.x + 0.45, z = boy.root.position.z + 0.25;
    if (travel(a, x, z, a.speed.walk * 1.5, dt)) {
      game.carrier = null; game.dropped = true; a.step = null;
      a.queue.unshift({ type: 'move', move: 'tailWag', count: 2, face: 'happy' });
    }
  }
}

const fwdOf = (a) => new THREE.Vector3(Math.sin(a.root.rotation.y), 0, Math.cos(a.root.rotation.y));

/** After the bones have moved: keep the feet on the floor, and put a stool under a sitting character. */
function settle(a, scene) {
  if (a.kind !== 'biped' || !a.feet.length) return;
  const low = Math.min(...a.feet.map((b) => b.getWorldPosition(new THREE.Vector3()).y)) - a.model.position.y;
  a.model.position.y = Math.max(0, a.footRest - low);
  a.model.updateMatrixWorld(true);
  const seated = a.step?.type === 'move' && SEATED.includes(a.step.move);
  a.stool.visible = seated;
  if (seated) {
    const top = Math.max(0.04, a.hips.getWorldPosition(new THREE.Vector3()).y - 0.07);
    a.stool.scale.y = top; a.stool.position.set(0, top / 2, -0.07);
  }
}

/** After the bones have moved: put each act's prop in the character's hands (or take it away). */
function placeProp(a, scene) {
  const s = a.step, act = s?.type === 'act' ? ACTS[s.act] : null;
  const want = act?.prop && s.clip ? act.prop : null;
  if (a.prop && a.prop.name !== want) { scene.remove(a.prop.mesh); a.prop = null; }
  if (!want) return;
  if (!a.prop) { a.prop = { name: want, mesh: PROPS[want]() }; scene.add(a.prop.mesh); }
  const [l, r] = a.hands.map((b) => b.getWorldPosition(new THREE.Vector3()));
  const one = act.params.seconds.value;
  const mouth = a.mouthLocal ? a.head.localToWorld(a.mouthLocal.clone()) : r.clone();
  act.place({ mouth, u: s.t >= s.clip.duration ? 1 : (s.t % one) / one, t: s.t, l, r, mid: l.clone().lerp(r, 0.5), fwd: fwdOf(a), pos: a.root.position.clone(), h: a.rig.height }, a.prop.mesh);
}

/** The thrown ball of a fetch game: in the boy's hand, then in the air, then on the grass or in the dog's mouth. */
function placeFetchBall(w, dt) {
  const g = w.game; if (!g?.ball) return;
  const boy = w.actors.find((x) => x.kind === 'biped');
  const s = boy.step?.type === 'act' && ACTS[boy.step.act].fetch ? boy.step : null;
  if (!g.released) {
    g.ball.position.copy(boy.hands[1].getWorldPosition(new THREE.Vector3())).addScaledVector(fwdOf(boy), 0.07);
    if (s?.clip && s.t >= s.clip.duration * FETCH_RELEASE) {
      g.released = true; g.t = 0; g.from = g.ball.position.clone();
      g.to = g.from.clone().addScaledVector(fwdOf(boy), 1.9); g.to.y = 0.075;
      if (g.to.length() > 2.3) g.to.setLength(2.3).setY(0.075); // keep the game in view
    }
  } else if (g.carrier) {
    g.ball.position.copy(g.carrier.head.getWorldPosition(new THREE.Vector3())).addScaledVector(fwdOf(g.carrier), 0.15); g.ball.position.y -= 0.02;
  } else if (!g.dropped) {
    g.t += dt; const k = Math.min(1, g.t / 0.9);
    g.ball.position.copy(flight(g.from, g.to, k, 0.7)); g.ball.rotation.x += dt * 9;
    if (k >= 1) g.landed = true;
  } else g.ball.position.y = Math.max(0.075, g.ball.position.y - dt * 1.5);
}

export default function Playground() {
  const host = useRef();
  const world = useRef({ actors: [], armK: ARMS_SMALL, rate: 1, game: null, scene: null });
  const [ready, setReady] = useState([]);
  const [error, setError] = useState(null);
  const [who, setWho] = useState('boy');
  const [text, setText] = useState('');
  const [log, setLog] = useState([]);
  const [doing, setDoing] = useState('');
  const [armK, setArmK] = useState(ARMS_SMALL);
  const [rate, setRate] = useState(1);
  world.current.armK = armK; world.current.rate = rate;

  useEffect(() => {
    const el = host.current; const w = world.current; let raf = 0, alive = true;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); w.scene = scene; scene.background = new THREE.Color('#dcebf5'); studioLights(scene);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(4.5, 64), new THREE.MeshStandardMaterial({ color: '#a9c98c', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const grid = new THREE.GridHelper(6, 12, '#8fb075', '#97b87d'); grid.position.y = 0.002; scene.add(grid);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60); camera.position.set(0, 1.5, 4.6);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.55, 0); controls.enablePan = false; controls.minDistance = 1.2; controls.maxDistance = 10; controls.maxPolarAngle = Math.PI / 2 - 0.02;
    const resize = () => { const wd = el.clientWidth || 600, h = el.clientHeight || 480; renderer.setSize(wd, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; camera.aspect = wd / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    // click (not drag) on the ground: the selected character walks there
    let down = null;
    const onDown = (e) => { down = [e.clientX, e.clientY]; };
    const onUp = (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = renderer.domElement.getBoundingClientRect(); const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObject(ground)[0];
      if (hit) w.goTo?.(hit.point.x, hit.point.z);
    };
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp);

    (async () => {
      const res = await fetch(`${BASE}/playground.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error('No characters are set up for the Playground yet (tools/local-ai/to-playground.mjs).');
      const list = await res.json();
      const actors = await Promise.all(list.characters.map((d) => makeActor(d, scene)));
      if (!alive) return;
      w.actors = actors; setReady(actors.map((a) => ({ id: a.id, name: a.name, kind: a.kind, only: a.def.face?.only })));
    })().catch((e) => { if (alive) setError(e.message || String(e)); });

    const clock = new THREE.Clock(); let shown = '';
    const frame = () => {
      const dt = Math.min(0.05, clock.getDelta()) * w.rate;
      for (const a of w.actors) { tick(a, dt, w.actors, w.armK); a.mixer.update(dt); a.face?.update(dt); }
      scene.updateMatrixWorld(true);
      for (const a of w.actors) { settle(a, scene); placeProp(a, scene); }
      placeFetchBall(w, dt);
      if (w.actors.length) {
        const mid = w.actors.reduce((v, a) => v.add(a.root.position), new THREE.Vector3()).multiplyScalar(1 / w.actors.length);
        const move = new THREE.Vector3(mid.x * 0.6 - controls.target.x, 0, mid.z * 0.6 - controls.target.z).multiplyScalar(Math.min(1, dt * 2));
        controls.target.add(move); camera.position.add(move);
        const line = w.actors.map((a) => `${a.name}: ${a.label}`).join(' · '); if (line !== shown) { shown = line; setDoing(line); }
      }
      controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(frame);
    };
    frame();
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); el.innerHTML = ''; w.actors = []; w.game = null; };
  }, []);

  const targets = (w) => world.current.actors.filter((a) => w === 'both' || a.id === w);
  const give = (a, steps) => { a.step = null; a.key = ''; a.queue = steps; };

  const endGame = () => { const w = world.current; if (w.game?.ball) w.scene.remove(w.game.ball); w.game = null; };
  /** Turn parsed steps into each character's queue; returns what could not be done. */
  const run = (steps) => {
    const w = world.current, queues = new Map(), problems = [];
    const queueOf = (a) => { if (!queues.has(a)) queues.set(a, []); return queues.get(a); };
    const boy = w.actors.find((x) => x.kind === 'biped'), dog = w.actors.find((x) => x.kind === 'quad');
    let last = who;
    for (const s of steps) {
      const to = s.who || last; last = to;
      if (s.type === 'act') {
        // acts are for someone with hands; "fetch" needs both of them
        if (ACTS[s.act].fetch) {
          if (!boy || !dog) { problems.push('Fetch needs both the boy and the dog.'); continue; }
          endGame();
          w.game = { ball: PROPS.ball() }; w.scene.add(w.game.ball);
          dog.follow = null;
          queueOf(boy).push({ ...s }); queueOf(dog).push({ type: 'fetch', game: w.game });
        } else if (boy && (to === 'both' || to === boy.id)) queueOf(boy).push({ ...s });
        else problems.push(`${dog?.name || 'They'} has no hands for that. Try "fetch".`);
        continue;
      }
      for (const a of targets(to)) {
        if (s.type === 'face') {
          if (!a.face?.set(s.face)) problems.push(`${a.name} can't make that face yet.`);
          else if (queues.get(a)?.length) { a.face.set('neutral'); queueOf(a).push({ type: 'face', face: s.face }); }
        } else if (s.type === 'stop') { a.follow = null; queueOf(a).length = 0; a.face?.set('neutral'); endGame(); }
        else if (s.type === 'follow') { if (a.kind === 'quad' && boy) { a.follow = boy.id; queueOf(a); } }
        else if (s.type === 'move') {
          const move = s.move || findMove(MOVES, s.text, a.kind);
          if (move) queueOf(a).push({ type: 'move', move, count: s.count, face: s.face });
          else if (!s.optional) problems.push(`${a.name} doesn't know "${s.text}" yet.`);
          else if (s.face) a.face?.set(s.face);
        } else queueOf(a).push({ ...s });
        if (s.face && s.type !== 'face' && a.face && s.face !== 'blink' && s.type === 'follow') a.face.set(s.face);
      }
    }
    for (const [a, q] of queues) give(a, q);
    return [...new Set(problems)];
  };
  world.current.goTo = (x, z) => { for (const a of targets(who)) { a.follow = a.kind === 'quad' ? a.follow : null; give(a, [{ type: 'go', gait: 'walk', x: x + (a.kind === 'quad' && who === 'both' ? 0.55 : 0), z }]); } };

  const ask = (e) => {
    e.preventDefault();
    const t = text.trim(); if (!t) return;
    const problems = run(parseRequest(t, findAct));
    setLog((l) => [{ t, reply: problems.join(' ') }, ...l].slice(0, 5)); setText('');
  };
  const press = (step) => run([{ who: null, text: '', count: null, ...step }]);

  const picked = ready.filter((a) => who === 'both' || a.id === who);
  const groups = (kind) => {
    const g = { Moves: [], Ninja: [], 'Needs a seat or equipment': [] };
    for (const [id, m] of Object.entries(MOVES)) {
      if (!kindOk(m, kind)) continue;
      (NEEDS_PROPS.includes(id) ? g['Needs a seat or equipment'] : m.group === 'Ninja' ? g.Ninja : g.Moves).push([id, m]);
    }
    return Object.entries(g).filter(([, v]) => v.length);
  };

  return (
    <div className="stack">
      <div className="card">
        <h3>Playground</h3>
        <p className="muted small">Ask a character to do something, press a button, or click the grass to send them there. Drag to look around, scroll to zoom.
          This is a test floor, not a studio render; nothing here is saved or changes a project.</p>
        <div className="row wrap">
          <div className="tabs">
            {ready.map((a) => <button key={a.id} className={who === a.id ? 'on' : ''} onClick={() => setWho(a.id)}>{a.name}</button>)}
            {ready.length > 1 && <button className={who === 'both' ? 'on' : ''} onClick={() => setWho('both')}>Both</button>}
          </div>
          <form onSubmit={ask} className="row" style={{ flex: 1, minWidth: 280 }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder='e.g. "throw the ball high and catch it", "run, then jump and laugh", "dog fetch"' aria-label="What should they do?" style={{ flex: 1 }} />
            <button className="btn primary" type="submit" disabled={!ready.length}>Ask</button>
          </form>
        </div>
        {log.length > 0 && <div className="small" style={{ marginTop: 6 }}>{log.map((l, i) => <div key={i} className={i ? 'muted' : ''}>“{l.t}” {l.reply && <span className="error-text">{l.reply}</span>}</div>)}</div>}
      </div>

      <div className="card" style={{ padding: 8 }}>
        {error && <div className="error-text">{error}</div>}
        <div ref={host} style={{ height: 'min(62vh, 560px)', borderRadius: 8, overflow: 'hidden' }} />
        <div className="row wrap" style={{ marginTop: 6, justifyContent: 'space-between' }}>
          <span className="small">{ready.length ? doing : 'Loading characters…'}</span>
          <span className="row wrap">
            <label className="small row">Speed <select value={rate} onChange={(e) => setRate(Number(e.target.value))}><option value={0.25}>Quarter</option><option value={0.5}>Half</option><option value={1}>Normal</option></select></label>
            <label className="small row" title="The boy's arms were moulded against his jacket, so big arm moves stretch it">Boy's arm moves <select value={armK} onChange={(e) => setArmK(Number(e.target.value))}><option value={ARMS_SMALL}>Small (jacket stays neat)</option><option value={1}>Full, as a video would (jacket stretches)</option><option value={0}>None</option></select></label>
          </span>
        </div>
      </div>

      <div className="card">
        <div className="row wrap">
          <b className="small">Move around:</b>
          <button className="btn small" onClick={() => press({ type: 'laps', gait: 'walk' })}>Walk</button>
          <button className="btn small" onClick={() => press({ type: 'laps', gait: 'run' })}>Run</button>
          <button className="btn small" onClick={() => press({ type: 'go', gait: 'walk', to: 'front' })}>Come here</button>
          <button className="btn small" onClick={() => press({ type: 'go', gait: 'walk', to: 'left' })}>Go left</button>
          <button className="btn small" onClick={() => press({ type: 'go', gait: 'walk', to: 'right' })}>Go right</button>
          <button className="btn small" onClick={() => press({ type: 'turn' })}>Turn around</button>
          {ready.some((a) => a.kind === 'quad') && <button className="btn small" onClick={() => press({ type: 'follow', who: 'dog' })}>Dog, follow him</button>}
          <button className="btn small primary" onClick={() => run([{ who: 'both', type: 'stop', text: 'stop' }, { who: 'both', type: 'go', gait: 'walk', to: 'middle' }])}>Stop &amp; back to middle</button>
        </div>
        {picked.some((a) => a.kind === 'biped') && (
          <div className="row wrap" style={{ marginTop: 10, gap: 4 }}>
            <b className="small" style={{ minWidth: 90 }}>Pretend play</b>
            {Object.entries(ACTS).map(([id, act]) => <button key={id} className="btn tiny" onClick={() => run([{ who: null, type: 'act', act: id, count: null }])}>{act.icon} {act.label}</button>)}
          </div>
        )}
        {picked.map((a) => (
          <div key={a.id} style={{ marginTop: 10 }}>
            <div className="row wrap" style={{ marginTop: 6, gap: 4 }}>
              <b className="small" style={{ minWidth: 90 }}>{a.name}: Face</b>
              {FACE_LIST.filter(([f]) => !a.only || a.only.includes(f) || f === 'blink').map(([f, icon, label]) => <button key={f} className="btn tiny" onClick={() => run([{ who: a.id, type: 'face', face: f }])}>{icon} {label}</button>)}
            </div>
            {groups(a.kind).map(([title, moves]) => (
              <div key={title} className="row wrap" style={{ marginTop: 6, gap: 4 }}>
                <b className="small" style={{ minWidth: 90 }}>{a.name}: {title}</b>
                {moves.map(([id, m]) => <button key={id} className="btn tiny" onClick={() => run([{ who: a.id, type: 'move', move: id, text: id, count: null }])}>{m.icon} {m.label}</button>)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
