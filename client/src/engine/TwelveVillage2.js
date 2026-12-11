// Episode 51 v2 VILLAGE (entry): builds the street set, vehicles, the 16 villagers (+ the robins, cat, dachshund) and exposes probe(t) in the stage's format.
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { lifeScale, lifeClock, COUNTED, countedAt, smooth, ramp, V3, PI, sin, cos, hypot } from './TwelveVillage2Kit.js';
import { buildSet } from './TwelveVillage2Set.js';
import { makeBus, updateBus, makeTruck, updateTruck, makeCar, updateCar, makeBike, updateBike, BUS_LOCAL, TRUCK_LOCAL, busToWorld } from './TwelveVillage2Vehicles.js';
import * as W from './TwelveVillage2Workers.js';
import * as K from './TwelveVillage2Walkers.js';

export { lifeScale };
const win = (t, a, b, e = 0.5) => smooth((t - a) / e) * (1 - smooth((t - b + e) / e));

// the data heading of the truck turns at up to 116 deg/s; draw the heading low-passed (mean of h over +-1.5 s, circular) so the drawn yaw rate stays small
const smoothTruck = (tr, t) => { let sx = 0, sz = 0, n = 0; for (let k = -6; k <= 6; k++) { const h = D.truckAt(Math.max(0, t + k * 0.25)).h; sx += Math.sin(h); sz += Math.cos(h); n++; } return { ...tr, h: Math.atan2(sx / n, sz / n) }; };
export function buildVillage2() {
  const group = new THREE.Group(); group.name = 'village2'; const atts = []; const ctx = { group, att: (id, name, obj, hands, cond) => atts.push({ id, name, obj, hands, cond }) };
  const set = buildSet(); group.add(set.group);
  const bus = makeBus(), truck = makeTruck(), car = makeCar(), bike = makeBike(); group.add(bus.root, truck.root, car.root, bike.root);
  const bea = W.makeBea(ctx), ott = W.makeOttoline(ctx), mel = W.makeMelody(ctx), plum = W.makePlum(ctx), kit = W.makeKit(ctx, bike), rosa = W.makeRosa(ctx), ted = W.makeTed(ctx);
  const snow = K.makeSnow(ctx), mum = K.makeMum(ctx), old = K.makeOldMan(ctx), tk = K.makeTreeKids(ctx), shop = K.makeShopper(ctx);
  const bd = K.makeDriver(ctx, 'busdriver', 'Bus driver', 'bus'), cd = K.makeDriver(ctx, 'cardriver', 'Car driver', 'car');
  const robins = K.makeRobins(ctx), cat = K.makeCat(ctx);
  const members = [bea, ott, mel, plum, kit, rosa, ted, snow.G, snow.B, mum, old, tk.F, tk.R, shop, bd, cd];
  for (const m of members) group.add(m.person.group);
  const dh = (m) => [0, 1];
  if (bea.broomM) ctx.att('bea', 'broom', bea.broomM, [0, 1], () => bea.broomHeld);
  ctx.att('bea', 'crumb cloth', bea.cloth.mesh, [1], () => true); ctx.att('bea', 'tray of buns', bea.tray, [0, 1], () => true);
  ctx.att('ottoline', 'toy soldier', ott.sol, [0], () => ott.solHeld); ctx.att('melody', 'accordion', mel.acc.g, [0, 1], () => true);
  ctx.att('plum', 'pear', plum.held, [0], () => true); ctx.att('kit', 'letter', kit.let1, [1], () => true);
  ctx.att('rosa', 'laundry item', null, [1], () => rosa.inHand >= 0); ctx.att('ted', 'axe', ted.ax, [1], () => true); ctx.att('ted', 'log', ted.log, [0], () => ted.logHeld);
  ctx.att('boy', 'stick', snow.stick, [1], () => snow.stickHeld); ctx.att('mum', 'pram handle', mum.pram, [0, 1], () => true); ctx.att('oldman', 'lead', null, [0], () => true);
  ctx.att('kidA', 'tree plank', tk.plank, [0], () => true); ctx.att('kidB', 'tree plank', tk.plank, [0, 1], () => true);
  ctx.att('shopper', 'bags', shop.bag1, [0], () => true); ctx.att('shopper', 'bag 2', shop.bag2, [1], () => true); ctx.att('shopper', 'pear', shop.pear, [1], () => shop.pear.visible);
  // shop doors: open for the people who use them (Bea in 61-64 / 117-120; W3 into S2 131-136; W4 into S4 147.5-152; pipers out of S3 167-179; Kit out of S5 around each trip; Nana, bus crowd use their own)
  const doorK = (t) => {
    const k = { S1: win(t, 60.5, 64.2) + win(t, 116.5, 120.0) + win(t, 172.0, 180.0), S2: win(t, 131.5, 136.6) + win(t, 45.4, 55.6) + win(t, 125.5, 141.0) + win(t, 167.5, 178.0), S3: win(t, 166.8, 180.2, 0.8) + win(t, 153.5, 164.5), S4: win(t, 147.8, 152.6), S5: 0 };
    for (const t0 of D.TRAFFIC.bike) { k.S5 += win(t, t0 - 7.2, t0 - 4.4) + win(t, t0 + 10.5 + 4 + 1 + 12 + 0.5 - 0.6, t0 + 10.5 + 4 + 1 + 12 + 4.4); }
    for (const id of Object.keys(k)) k[id] = Math.min(1, k[id]); return k;
  };
  let lastT = -1;
  const update = (t, camera) => {
    const dk = doorK(t); set.update(t, dk);
    const b = D.busAt(t), tr = smoothTruck(D.truckAt(t), t), c = D.carAt(t); updateBus(bus, b, t); truck.root.visible = true; updateTruck(truck, tr, t); updateCar(car, c, t);
    kit.upd(t); const kb = kit.bikeState; updateBike(bike, null, t, kb || { vis: false });
    bea.upd(t); ott.upd(t); mel.upd(t); plum.upd(t); rosa.upd(t); ted.upd(t); snow.upd(t); snow.G.upd(t); snow.B.upd(t); mum.upd(t); old.upd(t); tk.F.upd(t); tk.R.upd(t); shop.upd(t); bd.upd(t, b); cd.upd(t, c); robins.upd(t); cat.upd(t);
    lastT = t;
  };
  const near = (a) => a;
  const info = (m) => { const p = m.person; return { id: m.id, name: m.name, kind: 'villager', pos: [p.p.x, p.p.y, p.p.z], head: [p.headW.x, p.headW.y, p.headW.z], visible: m.vis !== false && p.group.visible, feet: p.feet.map((f) => [f.x, f.y, f.z]), hands: p.hands.map((h) => [h.x, h.y, h.z]), H: p.H, headFwd: [p.headF.x, p.headF.y, p.headF.z], palm: [0, 1].map((i) => ({ c: [p.palmC[i].x, p.palmC[i].y, p.palmC[i].z], n: [p.palmN[i].x, p.palmN[i].y, p.palmN[i].z] })), fit: p.fit, minHandF: p.minHandF, attachments: atts.filter((a) => a.id === m.id && a.cond() && (!a.obj || a.obj.visible)).map((a) => ({ name: a.name, hands: a.hands })), seat: m.seat || null }; };
  const probe = (t) => {
    if (t !== undefined && t !== lastT) update(t);
    const tt = lastT; const b = D.busAt(tt), tr = smoothTruck(D.truckAt(tt), tt);
    const busDoors = !b.vis ? { vis: false, side: null, door: null, steps: null } : (() => { const side = b.phase === 'parkedE6' ? 'L' : 'R'; const lz = BUS_LOCAL[side].z, sd = BUS_LOCAL[side].side; const out = (o) => busToWorld(b, sd * (BUS_LOCAL.hw + o), 0, lz); const d = out(0.0); return { vis: !!b.vis, side, door: b.vis ? [d[0], d[2], BUS_LOCAL.floor] : null, steps: b.vis ? [[...busToWorld(b, sd * (BUS_LOCAL.hw + BUS_LOCAL.step1.out), 0, lz).filter((_, i) => i !== 1), BUS_LOCAL.step1.top], [...busToWorld(b, sd * (BUS_LOCAL.hw + BUS_LOCAL.step2.out), 0, lz).filter((_, i) => i !== 1), BUS_LOCAL.step2.top]] : null }; })();
    const truckD = (() => { const L = TRUCK_LOCAL; const c = cos(tr.h), s = sin(tr.h); const w = (lx, lz) => [tr.p[0] + lx * c + lz * s, tr.p[2] - lx * s + lz * c]; return { door: [...w(L.door.x, L.door.z), 0.0], step: [...w(L.step.x, L.step.z), L.step.top], seat: w(L.seat[0], L.seat[2]).concat([L.seat[1]]) }; })();
    return { members: members.map(info), lifeScale: lifeScale(tt), life: { counted: countedAt(tt) }, doors: { bus: busDoors, truck: truckD, shops: Object.fromEntries(D.SHOPS.map((s) => [s.id, { x: (s.door[0] + s.door[1]) / 2, z: s.z0, open: doorK(tt)[s.id] }])) }, steps: { bus: busDoors.steps, truck: truckD && truckD.step }, colliders: set.colliders(), vehicles: { bus: b.vis ? { p: b.p, h: b.h, pitch: b.pitch, wheel: b.wheel } : null, truck: { p: tr.p, h: tr.h, pitch: tr.pitch, wheel: tr.wheel }, car: D.carAt(tt).vis ? { p: D.carAt(tt).p, h: D.carAt(tt).h } : null, bike: kit.bikeState && kit.bikeState.vis ? { p: kit.bikeState.p, h: kit.bikeState.h, parked: !!kit.bikeState.parked } : null }, extras: { dog: old.dog ? old.dog.g.position.toArray() : null, snowman: snow.state(tt), logs: ted.nBasket, laundry: rosa.nHung, pears: plum.nShown } };
  };
  return { group, update, probe };
}
