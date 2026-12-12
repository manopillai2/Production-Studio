// Episode 54 "My Little Home" (new direction): the open-plan cottage and its garden, all code-built (0 Meshy). Opt-in: setting.home54.
// One room x -4.60..4.60, z -2.50..2.50 (x east, z south, the lens usually looks north from the south). Walls face INWARD only,
// so the camera can stand outside the walls (dollhouse). Every moving part is a pure function of song time t.
// Zones: kitchen west (mint tiles), living centre (pale boards), bed nook east (peach walls, star ceiling).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { dressWalls } from './Home54Detail2.js';
import { makeKit, buildSofa, buildStool, buildTV, buildBed, dressFridge, dressRoom } from './Home54Detail.js';

const { PI, sin, cos, min, max, floor } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

export const ROOM = { x0: -4.6, x1: 4.6, z0: -2.5, z1: 2.5, h: 2.45 };
// song cues (seconds) shared with the performance
export const CUE = { tvOn: 31.5, tvBye: 41.5, tvOff: 43.0, fanOn: 58.66, fanFull: 60.0, fanDown: 68.9, fanStop: 72.0, fridgeOpen: 93.7, fridgeShut: 102.36, fridgeClosed: 103.4 };
export const FRIDGE_P = [-4.05, 0, -2.175];     // body centre (x, ., z); the door hinge is on its west side
export const CHART_P = [-4.575, 1.0, -1.0];     // picture chart on the west wall (faces east)
export const TV_P = [2.0, 0, -2.25];
export const SOFA_P = [0.0, 0, -2.0];
export const BED_P = [3.6, 0, -1.3];
export const FAN_P = [3.45, 2.32, -0.3];
export const SWITCH_P = [4.57, 1.2, -0.9];
export const CUP_REST = [-2.2, 0.9, -2.1];       // Leo's star cup waits on the counter edge
export const KIDTABLE_P = [-2.9, 0, -1.2];
export const STOOL_P = [0.55, -1.35];             // Leo's step stool in front of the sofa

const mats = {};
const M = (hex, o = {}) => { const k = hex + JSON.stringify(o); return (mats[k] ||= new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6, metalness: 0.0, ...o })); };
const box = (w, h, d, hex, r = 0.03, o) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), typeof hex === 'string' ? M(hex, o) : hex); m.castShadow = true; m.receiveShadow = true; return m; };
const cyl = (rt, rb, h, hex, seg = 24, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(hex, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, hex, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M(hex, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const add = (g, ...os) => { for (const o of os) g.add(o); return g; };

function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

/** a wall piece facing +z with rectangular holes: width w, height h, holes [[x0,y0,x1,y1]] (from the piece's lower left) */
function wallGeo(w, h, holes = []) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.lineTo(0, 0);
  for (const [a, b, c, d] of holes) { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.lineTo(a, b); s.holes.push(p); }
  const g = new THREE.ShapeGeometry(s); const uv = g.attributes.uv; const pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w, pos.getY(i) / h);
  return g;
}
function wall(w, h, holes, hex, o) { const m = new THREE.Mesh(wallGeo(w, h, holes), typeof hex === 'string' ? M(hex, { side: THREE.FrontSide, roughness: 0.9, ...o }) : hex); m.receiveShadow = true; m.userData.noCollide = true; return m; }

const BOARDS = () => tex(512, 512, (g, w, h) => { g.fillStyle = '#e3dccd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e5dfd1' : '#dfd8c9'; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(120,90,60,0.12)'; g.fillRect(0, i * 64 + 62, w, 2); for (let k = 0; k < 3; k++) g.fillRect(((i * 97 + k * 181) % 480), i * 64, 2, 62); } });
const TILES = () => tex(256, 256, (g, w, h) => { g.fillStyle = '#d6efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) g.fillRect(i * 64, j * 64, 64, 64); g.fillStyle = 'rgba(0,0,0,0.07)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 1, 0, 2, h); g.fillRect(0, i * 64 - 1, w, 2); } });
const STARS = () => tex(512, 256, (g, w, h) => { g.fillStyle = '#bfe3fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { const x = (i * 211) % w, y = (i * 137) % h, r = 3 + (i % 4); g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + cos(a) * rr, y + sin(a) * rr); } g.closePath(); g.fill(); } });
const DOTS = () => tex(256, 256, (g, w, h) => { g.fillStyle = '#9bd36b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(21 + i * 43 + (j % 2) * 21, 21 + j * 43, 7, 0, 2 * PI); g.fill(); } });

// ---------------------------------------------------------------- the picture chart: six pictures, one pops per word
const CHART_ICONS = ['sofa', 'tv', 'bed', 'fan', 'fridge', 'cup'];
function chartTex(i) {
  return tex(128, 128, (g, w, h) => {
    g.fillStyle = ['#ffd6c9', '#cfeaff', '#e4dcff', '#d3f3df', '#d9efff', '#fff0b8'][i]; g.fillRect(0, 0, w, h);
    g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#3b3b4f'; g.fillStyle = ['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff', '#8cccff', '#ffd23f'][i];
    if (i === 0) { g.fillRect(20, 54, 88, 40); g.strokeRect(20, 54, 88, 40); g.fillRect(14, 70, 18, 30); g.strokeRect(14, 70, 18, 30); g.fillRect(96, 70, 18, 30); g.strokeRect(96, 70, 18, 30); }
    if (i === 1) { g.fillRect(18, 28, 92, 64); g.strokeRect(18, 28, 92, 64); g.fillStyle = '#8cccff'; g.fillRect(28, 38, 72, 44); g.beginPath(); g.moveTo(64, 92); g.lineTo(64, 106); g.moveTo(44, 106); g.lineTo(84, 106); g.stroke(); }
    if (i === 2) { g.fillRect(16, 66, 96, 26); g.strokeRect(16, 66, 96, 26); g.fillStyle = '#fff'; g.fillRect(20, 50, 34, 18); g.strokeRect(20, 50, 34, 18); }
    if (i === 3) { g.beginPath(); g.arc(64, 64, 8, 0, 2 * PI); g.fill(); g.stroke(); for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5; g.beginPath(); g.ellipse(64 + cos(a) * 28, 64 + sin(a) * 28, 22, 10, a, 0, 2 * PI); g.fill(); g.stroke(); } }
    if (i === 4) { g.fillRect(36, 12, 56, 104); g.strokeRect(36, 12, 56, 104); g.beginPath(); g.moveTo(36, 52); g.lineTo(92, 52); g.moveTo(82, 26); g.lineTo(82, 40); g.stroke(); }
    if (i === 5) { g.fillRect(36, 40, 50, 52); g.strokeRect(36, 40, 50, 52); g.beginPath(); g.arc(92, 66, 14, -1.2, 1.2); g.stroke(); }
  });
}

// ---------------------------------------------------------------- Leo's drawing: Mommy, Leo and our house
function drawingTex() {
  return tex(256, 192, (g, w, h) => {
    g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = '#7ad1ff'; g.fillRect(0, 0, w, 40); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(222, 24, 14, 0, 2 * PI); g.fill();
    g.fillStyle = '#9bd36b'; g.fillRect(0, 150, w, 42);
    g.fillStyle = '#ff7a6b'; g.fillRect(84, 78, 88, 72); g.strokeStyle = '#3b3b4f'; g.strokeRect(84, 78, 88, 72); g.beginPath(); g.moveTo(76, 80); g.lineTo(128, 40); g.lineTo(180, 80); g.closePath(); g.fillStyle = '#c1583c'; g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(118, 108, 22, 42); g.strokeRect(118, 108, 22, 42);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(36, 104, 13, 0, 2 * PI); g.fill(); g.stroke(); g.fillRect(24, 118, 24, 36); g.strokeRect(24, 118, 24, 36);
    g.fillStyle = '#ffc928'; g.beginPath(); g.arc(214, 126, 9, 0, 2 * PI); g.fill(); g.stroke(); g.fillRect(206, 135, 16, 20); g.strokeRect(206, 135, 16, 20);
    g.strokeStyle = '#3b3b4f'; g.beginPath(); g.moveTo(48, 132); g.lineTo(84, 138); g.moveTo(206, 140); g.lineTo(172, 138); g.stroke();
  });
}

function tvTex(t) {
  const c = tvTex.c ||= (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { cv, g: cv.getContext('2d'), tx }; })();
  return c;
}
function drawTV(c, t, on) {
  const g = c.g; const w = 256, h = 192;
  if (!on) { g.fillStyle = '#26303d'; g.fillRect(0, 0, w, h); c.tx.needsUpdate = true; return; }
  g.fillStyle = '#8fd0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9e6a0'; g.fillRect(0, 140, w, 52);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(214, 34, 18, 0, 2 * PI); g.fill();
  const bounce = Math.abs(sin((t - CUE.tvOn) * 5.2)) * 22; const waveK = ramp(t, 41.4, 41.7) * (1 - ramp(t, 42.5, 42.9)); const x = 128 + sin((t - CUE.tvOn) * 1.6) * 26 * (1 - waveK);
  const y = 140 - bounce; g.fillStyle = '#ffffff'; g.strokeStyle = '#3b3b4f'; g.lineWidth = 4;
  const ear = (dx, rot) => { g.beginPath(); g.ellipse(x + dx, y - 62, 8, 24, rot, 0, 2 * PI); g.fill(); g.stroke(); };
  ear(-12, -0.15); ear(12, 0.15);
  g.beginPath(); g.ellipse(x, y - 28, 24, 22, 0, 0, 2 * PI); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(x, y + 12, 24, 30, 0, 0, 2 * PI); g.fill(); g.stroke();
  g.fillStyle = '#3b3b4f'; g.beginPath(); g.arc(x - 9, y - 30, 3.2, 0, 2 * PI); g.arc(x + 9, y - 30, 3.2, 0, 2 * PI); g.fill(); // mouthless: eyes only
  g.fillStyle = '#ff9db0'; g.beginPath(); g.arc(x, y - 22, 3, 0, 2 * PI); g.fill();
  const arm = (side) => { const up = side > 0 ? waveK : 0; const a = 0.5 + up * 1.4 + (side > 0 ? sin(t * 9) * 0.3 * up : 0); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + side * 22, y + 0); g.lineTo(x + side * (22 + cos(a) * 20), y - sin(a) * 28 + 16); g.stroke(); };
  arm(1); arm(-1);
  const fade = ramp(t, 42.2, 42.9); if (fade > 0) { g.fillStyle = `rgba(38,48,61,${fade})`; g.fillRect(0, 0, w, h); }
  c.tx.needsUpdate = true;
}

// ================================================================ the set
export function buildHome54() {
  const group = new THREE.Group(); group.name = 'home54';
  const set = { group, parts: {}, lights: {} };
  const R = ROOM;
  const kit = makeKit(M, box, cyl, ball, at, add, tex);

  // ---- floor, ceiling (single-sided, so the camera can look in from above and outside)
  const floorTex = BOARDS(); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 2.4);
  const floor_ = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 5), M('#ffffff', { map: floorTex, roughness: 0.8 })); floor_.rotation.x = -PI / 2; floor_.position.y = 0; floor_.receiveShadow = true; floor_.userData.noCollide = true; group.add(floor_);
  const tileTex = TILES(); tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(3, 5);
  const kitchen = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5), M('#ffffff', { map: tileTex, roughness: 0.4 })); kitchen.rotation.x = -PI / 2; kitchen.position.set(-3.3, 0.004, 0); kitchen.receiveShadow = true; kitchen.userData.noCollide = true; group.add(kitchen);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 5), M('#f6f6f4', { roughness: 0.95, side: THREE.FrontSide })); ceil.rotation.x = PI / 2; ceil.position.y = R.h; ceil.userData.noCollide = true; group.add(ceil);
  const starTex = STARS(); const nook = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), M('#ffffff', { map: starTex, roughness: 0.95 })); nook.rotation.x = PI / 2; nook.position.set(3.3, R.h - 0.004, -0.3); nook.userData.noCollide = true; group.add(nook);

  // ---- walls (inward faces): back, west, east, south with the French doors, a window each in west... (east window shows the garden)
  const back = wall(9.2, R.h, [], '#f7f2ea'); back.position.set(R.x0, 0, R.z0); group.add(back);
  const backPeach = wall(2.6, R.h, [], '#f3e0d6'); backPeach.position.set(2.0, 0.001, R.z0 + 0.003); group.add(backPeach);
  const backMint = wall(2.6, R.h, [], '#cdeee1'); backMint.position.set(-4.6, 0.001, R.z0 + 0.003); group.add(backMint);
  const west = wall(5, R.h, [[0.8, 0.95, 2.4, 1.9]], '#f7f2ea'); west.rotation.y = PI / 2; west.position.set(R.x0, 0, R.z1); group.add(west);
  const east = wall(5, R.h, [[1.0, 0.95, 2.6, 1.95]], '#f3e0d6'); east.rotation.y = -PI / 2; east.position.set(R.x1, 0, R.z0); group.add(east);
  const sL = wall(3.75, R.h, [], '#f7f2ea'); sL.rotation.y = PI; sL.position.set(-0.85, 0, R.z1); group.add(sL);
  const sR = wall(3.75, R.h, [], '#f7f2ea'); sR.rotation.y = PI; sR.position.set(R.x1, 0, R.z1); group.add(sR);
  const sT = wall(1.7, R.h - 2.15, [], '#f7f2ea'); sT.rotation.y = PI; sT.position.set(0.85, 2.15, R.z1); group.add(sT);
  // skirting (low trim) on the back wall
  add(group, at(box(9.2, 0.09, 0.03, '#ffffff', 0.01), 0, 0.045, R.z0 + 0.016));
  // door frame, doorstep, glass door leaves standing open
  add(group, at(box(0.07, 2.2, 0.12, '#ffffff', 0.02), -0.88, 1.1, R.z1), at(box(0.07, 2.2, 0.12, '#ffffff', 0.02), 0.88, 1.1, R.z1), at(box(1.84, 0.07, 0.12, '#ffffff', 0.02), 0, 2.17, R.z1), at(box(1.84, 0.03, 0.2, '#e8dcc6', 0.01), 0, 0.015, R.z1));
  for (const s of [-1, 1]) { const leaf = new THREE.Group(); leaf.position.set(s * 0.86, 0, R.z1 - 0.02); leaf.rotation.y = s * 3.05; const fr = box(0.82, 2.08, 0.04, '#ffffff', 0.01); fr.position.set(-s * 0.41, 1.04, 0); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.9), M('#cfe9ff', { transparent: true, opacity: 0.22, roughness: 0.05 })); gl.position.set(-s * 0.41, 1.04, 0.022); gl.userData.noCollide = true; leaf.add(fr, gl); leaf.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); group.add(leaf); }
  // windows: frames and glass (west window above the counter, east window onto the bird feeder)
  const winFrame = (cx, cy, wd, ht, ry, x, z) => { const g = new THREE.Group(); g.position.set(x, cy, z); g.rotation.y = ry; add(g, at(box(wd + 0.1, 0.06, 0.06, '#ffffff', 0.01), 0, ht / 2 + 0.03, 0), at(box(wd + 0.1, 0.06, 0.06, '#ffffff', 0.01), 0, -ht / 2 - 0.03, 0), at(box(0.06, ht, 0.06, '#ffffff', 0.01), -wd / 2 - 0.03, 0, 0), at(box(0.06, ht, 0.06, '#ffffff', 0.01), wd / 2 + 0.03, 0, 0), at(box(0.04, ht, 0.04, '#ffffff', 0.01), 0, 0, 0)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), M('#d9efff', { transparent: true, opacity: 0.14, roughness: 0.05 })); gl.userData.noCollide = true; g.add(gl); g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); group.add(g); };
  winFrame(0, 1.425, 1.6, 0.95, PI / 2, R.x0 + 0.03, 0.9);
  winFrame(0, 1.45, 1.6, 1.0, -PI / 2, R.x1 - 0.03, R.z0 + 1.8);

  // ---- the garden (lawn, porch, stepping stones, fence, trees, the neighbour's cottage, bird feeder)
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), M('#9ccf7a', { roughness: 1 })); lawn.rotation.x = -PI / 2; lawn.position.y = -0.02; lawn.receiveShadow = true; lawn.userData.noCollide = true; group.add(lawn);
  add(group, at(box(2.4, 0.14, 1.3, '#e9d8bd', 0.02), 0, 0.07, R.z1 + 0.65));
  for (let i = 0; i < 6; i++) { const s = cyl(0.3, 0.3, 0.04, '#d9d2c6', 20); s.position.set(sin(i * 1.9) * 0.18, 0.02, 4.1 + i * 0.95); group.add(s); s.userData.noCollide = true; }
  for (let i = -9; i <= 9; i++) { const p = box(0.09, 0.62, 0.04, '#ffffff', 0.015); p.position.set(i * 0.62, 0.31, 12.4); group.add(p); p.userData.noCollide = true; }
  add(group, at(box(11.6, 0.05, 0.04, '#ffffff', 0.01), 0, 0.46, 12.4), at(box(11.6, 0.05, 0.04, '#ffffff', 0.01), 0, 0.2, 12.4));
  const tree = (x, z, h, hex) => { const g = new THREE.Group(); g.position.set(x, 0, z); const tr = cyl(0.14, 0.2, h * 0.5, '#8a5a3a', 12); tr.position.y = h * 0.25; g.add(tr); for (const [dx, dy, dz, r] of [[0, h * 0.72, 0, h * 0.32], [0.3, h * 0.6, 0.1, h * 0.22], [-0.28, h * 0.62, -0.08, h * 0.24]]) { const c = ball(r, hex, { roughness: 0.85 }); c.position.set(dx, dy, dz); g.add(c); } g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); group.add(g); return g; };
  tree(-6.5, 5.5, 3.4, '#6fbf5a'); tree(6.5, 5.0, 2.8, '#8ccf3f'); tree(7.5, -1.8, 3.0, '#6fbf5a');
  for (const [x, z, hex] of [[-2.3, 3.2, '#ff7a9c'], [2.3, 3.4, '#ffd23f'], [-3.4, 3.0, '#ff9f4a'], [3.2, 3.2, '#b79cff'], [-2.9, 3.5, '#ffd23f'], [2.9, 3.6, '#ff7a9c']]) { const f = ball(0.18, hex); f.position.set(x, 0.17, z); group.add(f); f.userData.noCollide = true; const s = cyl(0.015, 0.015, 0.2, '#4f9a3c', 6); s.position.set(x, 0.1, z); group.add(s); s.userData.noCollide = true; }
  // the neighbour's yellow cottage with a red roof
  { const g = new THREE.Group(); g.position.set(-11, 0, 4); const b = box(4.2, 2.6, 3.4, '#ffe08a', 0.05); b.position.y = 1.3; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.6, 4), M('#d2573c')); r.rotation.y = PI / 4; r.scale.set(1, 1, 0.82); r.position.y = 3.35; g.add(r); const d = box(0.7, 1.4, 0.08, '#6fa8dc', 0.02); d.position.set(0, 0.7, 1.72); g.add(d); g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); group.add(g); }
  // bird feeder with two birds (seen through the east window)
  { const g = new THREE.Group(); g.position.set(R.x1 + 1.5, 0, R.z0 + 1.8); const pole = cyl(0.03, 0.03, 1.5, '#8a5a3a', 8); pole.position.y = 0.75; g.add(pole); const h = box(0.34, 0.26, 0.26, '#d2573c', 0.03); h.position.y = 1.55; g.add(h); const mk = (dx, hex) => { const b = new THREE.Group(); b.position.set(dx, 1.72, 0.0); const body = ball(0.07, hex); body.scale.set(1.2, 1, 1); b.add(body); const hd = ball(0.045, hex); hd.position.set(0.07, 0.05, 0); b.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6), M('#ffb347')); bk.rotation.z = -PI / 2; bk.position.set(0.12, 0.05, 0); b.add(bk); g.add(b); return b; }; set.birds = [mk(-0.1, '#4a90d9'), mk(0.1, '#e8564a')]; g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); group.add(g); }
  // moving boxes in the south-west corner, the star box holds the drawing
  const boxCol = '#d9b88a';
  { const b1 = box(0.62, 0.46, 0.5, boxCol, 0.02); b1.position.set(-4.15, 0.23, 1.95); const b2 = box(0.55, 0.4, 0.5, boxCol, 0.02); b2.position.set(-3.45, 0.2, 2.05); b2.rotation.y = 0.18; const b3 = box(0.5, 0.36, 0.46, boxCol, 0.02); b3.position.set(-4.1, 0.64, 1.95); b3.rotation.y = -0.2; add(group, b1, b2, b3); set.starBox = b3;
    const st = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), M('#ffd23f')); st.position.set(0, 0.0, 0.232); st.userData.noCollide = true; b3.add(st); st.position.set(0, 0.0, 0.232); }

  // ---- kitchen: fridge, counter, sink, kettle, fruit bowl, kid table with Leo's cup, chart, high chair, shelf
  const fr = new THREE.Group(); fr.position.set(FRIDGE_P[0], 0, FRIDGE_P[2]); group.add(fr); set.parts.fridge = fr;
  { const col = '#8fd0f0'; const sh = [at(box(0.04, 1.8, 0.62, col, 0.015), -0.33, 0.9, 0), at(box(0.04, 1.8, 0.62, col, 0.015), 0.33, 0.9, 0), at(box(0.7, 0.04, 0.62, col, 0.015), 0, 1.8, 0), at(box(0.7, 0.04, 0.62, col, 0.015), 0, 0.02, 0), at(box(0.62, 1.78, 0.03, '#f3fbff', 0.01), 0, 0.9, -0.29)]; for (const s of sh) fr.add(s);
    const inner = at(box(0.62, 0.02, 0.56, '#ffffff', 0.005), 0, 0.62, 0); const inner2 = at(box(0.62, 0.02, 0.56, '#ffffff', 0.005), 0, 1.12, 0); fr.add(inner, inner2);
    const jelly = box(0.18, 0.14, 0.18, '#ff6f8a', 0.05, { transparent: true, opacity: 0.88, roughness: 0.15 }); jelly.position.set(-0.1, 0.71, 0.05); fr.add(jelly); set.jelly = jelly;
    for (const [x, y, hex] of [[0.14, 0.72, '#ffd23f'], [0.18, 1.2, '#9bd36b'], [-0.14, 1.2, '#ffffff']]) { const c = ball(0.07, hex); c.position.set(x, y, 0.0); fr.add(c); }
    const lamp = new THREE.PointLight('#e8f4ff', 0, 3, 2); lamp.position.set(0, 1.4, 0.2); fr.add(lamp); set.lights.fridge = lamp;
    for (const m of fr.children) m.userData.noCollide = false;
    // the door hinges at the west edge, on the front (+z) face
    const hinge = new THREE.Group(); hinge.position.set(-0.35, 0, 0.32); fr.add(hinge); set.parts.door = hinge;
    const door = box(0.7, 1.78, 0.06, col, 0.03); door.position.set(0.35, 0.9, 0.03); hinge.add(door);
    const handle = box(0.035, 0.24, 0.045, '#e9eef2', 0.012, { metalness: 0.4, roughness: 0.3 }); handle.position.set(0.62, 1.08, 0.09); hinge.add(handle);
    const strip = box(0.7, 0.03, 0.062, '#ffffff', 0.01); strip.position.set(0.35, 1.2, 0.03); hinge.add(strip);
    // magnets + chart
    const mag = new THREE.Mesh(new THREE.CircleGeometry(0.035, 5), M('#ffd23f')); mag.position.set(0.5, 0.88, 0.066); hinge.add(mag); set.magnet = mag; dressFridge(kit, M, box, cyl, ball, at, set, fr, hinge, tex); }
  // the picture chart (6 pops) on the back wall right of the fridge
  { const g = new THREE.Group(); g.position.set(...CHART_P); g.rotation.y = PI / 2; const panel = box(0.96, 0.7, 0.02, '#fffdf6', 0.01); g.add(panel); set.chart = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.27), new THREE.MeshBasicMaterial({ map: chartTex(i) })); m.position.set(-0.3 + (i % 3) * 0.3, 0.16 - floor(i / 3) * 0.32, 0.012); m.userData.noCollide = true; g.add(m); set.chart.push(m); } add(group, g); g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); set.chartGroup = g; }
  // Leo's drawing waits in the star box; later it goes on the fridge door with the star magnet (animated pose below)
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.255), new THREE.MeshBasicMaterial({ map: drawingTex(), side: THREE.DoubleSide })); m.userData.noCollide = true; group.add(m); set.drawing = m; }
  // counter, sink, kettle, fruit bowl
  add(group, at(box(1.7, 0.86, 0.6, '#ffffff', 0.03), -1.75, 0.43, -2.2), at(box(1.74, 0.045, 0.64, '#e9d9c0', 0.015), -1.75, 0.88, -2.19), at(box(0.46, 0.04, 0.34, '#c9d3da', 0.01, { metalness: 0.4, roughness: 0.3 }), -2.2, 0.9, -2.19));
  { const k = new THREE.Group(); k.position.set(-1.3, 0.9, -2.3); const b = cyl(0.1, 0.12, 0.16, '#ff7a6b', 18); b.position.y = 0.08; const l = cyl(0.04, 0.1, 0.05, '#ffffff', 18); l.position.y = 0.18; const sp = box(0.1, 0.03, 0.03, '#ff7a6b', 0.01); sp.position.set(0.13, 0.12, 0); k.add(b, l, sp); group.add(k); }
  { const b = new THREE.Group(); b.position.set(-1.0, 0.9, -2.2); const bowl = cyl(0.18, 0.1, 0.09, '#fff1b8', 24); bowl.position.y = 0.045; b.add(bowl); for (const [dx, dz, hex] of [[-0.06, 0.02, '#ff6f5a'], [0.07, 0.0, '#ffd23f'], [0.0, -0.07, '#9bd36b'], [0.02, 0.07, '#ff9f4a']]) { const f = ball(0.058, hex); f.position.set(dx, 0.11, dz); b.add(f); } group.add(b); }
  // Leo's low table at his height and the star cup (two handles) that waits on it; Mommy gets a white cup on the counter
  { const t = new THREE.Group(); t.position.set(KIDTABLE_P[0], 0, KIDTABLE_P[2]); const top = cyl(0.3, 0.3, 0.04, '#fff1b8', 28); top.position.y = 0.5; const leg = cyl(0.04, 0.05, 0.5, '#c9a36a', 10); leg.position.y = 0.25; t.add(top, leg); group.add(t); set.kidTable = t; }
  { const g = new THREE.Group(); const body = cyl(0.058, 0.045, 0.1, '#ffd23f', 24); body.position.y = 0.05; const rim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 8, 24), M('#ffb800')); rim.rotation.x = PI / 2; rim.position.y = 0.1; g.add(body, rim); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 16, PI), M('#ffb800')); h.rotation.z = s > 0 ? -PI / 2 : PI / 2; h.position.set(s * 0.064, 0.055, 0); g.add(h); } const st = new THREE.Mesh(new THREE.CircleGeometry(0.026, 5), M('#ffffff')); st.position.set(0, 0.055, 0.052); g.add(st); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noCollide = true; } }); group.add(g); set.cup = g; g.position.set(KIDTABLE_P[0], 0.52, KIDTABLE_P[2]); }
  { const g = new THREE.Group(); const body = cyl(0.05, 0.04, 0.095, '#ffffff', 24); body.position.y = 0.048; const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16, PI), M('#ffffff')); h.rotation.z = -PI / 2; h.position.set(0.054, 0.05, 0); g.add(body, h); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noCollide = true; } }); group.add(g); set.cupM = g; g.position.set(-1.62, 0.9, -2.15); }
  // shelf, photos, clock on the back wall (west half); high chair; plant
  add(group, at(box(1.1, 0.04, 0.2, '#e9d8bd', 0.01), -1.75, 1.55, R.z0 + 0.1));
  for (const [x, hex] of [[-2.1, '#ffd23f'], [-1.8, '#8fd0f0'], [-1.5, '#ff9db0']]) add(group, at(box(0.18, 0.22, 0.03, '#ffffff', 0.01), x, 1.68, R.z0 + 0.12), at(box(0.14, 0.18, 0.02, hex, 0.005), x, 1.68, R.z0 + 0.135));
  { const c = new THREE.Group(); c.position.set(-0.9, 1.85, R.z0 + 0.03); const f = cyl(0.17, 0.17, 0.04, '#ffffff', 28); f.rotation.x = PI / 2; c.add(f); for (const [rx, ry, l] of [[0, 0, 0.1], [PI / 2, 0, 0.07]]) { const h = box(0.012, l, 0.012, '#3b3b4f', 0.004); h.position.set(0, l / 2, 0.03); h.rotation.z = rx ? -PI / 2 : 0; c.add(h); } group.add(c); c.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); }
  { const hc = new THREE.Group(); hc.position.set(-4.1, 0, 1.0); hc.rotation.y = 0.9; const seat = box(0.36, 0.05, 0.34, '#ffd23f', 0.02); seat.position.y = 0.55; const bk = box(0.36, 0.34, 0.04, '#ffd23f', 0.02); bk.position.set(0, 0.74, -0.16); const tray = box(0.4, 0.03, 0.22, '#ffffff', 0.01); tray.position.set(0, 0.62, 0.22); hc.add(seat, bk, tray); for (const [x, z] of [[-0.15, -0.14], [0.15, -0.14], [-0.2, 0.18], [0.2, 0.18]]) { const l = cyl(0.015, 0.015, 0.55, '#c9a36a', 6); l.position.set(x, 0.27, z); hc.add(l); } group.add(hc); }

  // ---- living: coral sofa, remote, floor lamp, rug, plant, photos
  const rug = new THREE.Group(); rug.position.set(0.4, 0.006, -0.2); [['#ff7a6b', 1.55], ['#ffd23f', 1.3], ['#9bd36b', 1.05], ['#7ad1ff', 0.8], ['#b79cff', 0.55]].forEach(([hex, r], i) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M(hex, { roughness: 1 })); d.rotation.x = -PI / 2; d.position.y = i * 0.0015; d.receiveShadow = true; d.userData.noCollide = true; rug.add(d); }); group.add(rug);
  group.add(buildSofa(kit, M, box, cyl, ball, at, set, SOFA_P)); group.add(buildStool(box, cyl, at, STOOL_P));
  { const r = box(0.07, 0.025, 0.2, '#3b3b4f', 0.01); r.position.set(-0.8, 0.52, -1.9 + 0.0); group.add(r); set.remote = r; r.position.set(SOFA_P[0] - 0.8, 0.52, SOFA_P[2] + 0.1); }
  { const l = new THREE.Group(); l.position.set(-1.35, 0, -2.2); const p = cyl(0.015, 0.015, 1.4, '#3b3b4f', 8); p.position.y = 0.7; const sd = cyl(0.14, 0.2, 0.22, '#fff1b8', 24, { emissive: '#fff1b8', emissiveIntensity: 0.15 }); sd.position.y = 1.45; const b = cyl(0.12, 0.12, 0.02, '#3b3b4f', 18); b.position.y = 0.01; l.add(p, sd, b); group.add(l); }
  { const g = new THREE.Group(); g.position.set(-0.55, 0, -1.35); const pot = cyl(0.14, 0.1, 0.22, '#ff9f4a', 20); pot.position.y = 0.11; g.add(pot); for (let i = 0; i < 6; i++) { const l = ball(0.1, '#58b865'); l.scale.set(0.55, 1.4, 0.55); l.position.set(sin(i * 1.05) * 0.1, 0.34 + (i % 2) * 0.06, cos(i * 1.05) * 0.1); l.rotation.z = sin(i) * 0.4; g.add(l); } group.add(g); }
  // TV unit + TV (screen at Leo's eye height 0.83)
  group.add(buildTV(kit, M, box, cyl, ball, at, set, TV_P, tvTex, drawTV));

  // ---- bed nook: low floor bed with the leaf-green dotted quilt, pillow, bear, toy basket, book shelf, night light
  group.add(buildBed(kit, M, box, cyl, ball, at, set, BED_P, DOTS));
  add(group, at(box(0.5, 0.3, 0.4, '#ffb36b', 0.04), 4.2, 0.15, 1.2), at(box(0.8, 1.0, 0.24, '#ffffff', 0.03), 4.45, 0.5, 0.35));
  for (let i = 0; i < 4; i++) add(group, at(box(0.05, 0.22, 0.17, ['#ff7a6b', '#7ad1ff', '#ffd23f', '#9bd36b'][i], 0.01), 4.3 + i * 0.07, 0.62, 0.35));
  add(group, at(ball(0.12, '#b79cff'), 4.1, 0.34, 1.2));
  // ceiling fan: hub on a rod, five petal blades
  { const g = new THREE.Group(); g.position.set(...FAN_P); const rod = cyl(0.02, 0.02, 0.18, '#ffffff', 8); rod.position.y = 0.09; const hub = cyl(0.11, 0.11, 0.07, '#ffffff', 24); const spin = new THREE.Group(); const cols = ['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff', '#b79cff']; cols.forEach((hex, i) => { const a = i * 2 * PI / 5; const bl = box(0.58, 0.012, 0.17, hex, 0.006); bl.castShadow = false; bl.position.set(cos(a) * 0.44, 0, sin(a) * 0.44); bl.rotation.y = -a; spin.add(bl); }); g.add(rod, hub, spin); group.add(g); g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); set.fanSpin = spin; set.fan = g; }
  { const g = new THREE.Group(); g.position.set(...SWITCH_P); const plate = box(0.02, 0.2, 0.12, '#ffffff', 0.008); const lever = box(0.04, 0.06, 0.03, '#ff7a6b', 0.01); lever.position.set(-0.025, 0, 0); g.add(plate, lever); group.add(g); set.lever = lever; g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); }
  // string lights along the back wall, high (the only emissive light)
  for (let i = 0; i < 13; i++) { const hex = ['#ffd9a0', '#fff1b8', '#ffd9a0'][i % 3]; const b = ball(0.03, hex, { emissive: hex, emissiveIntensity: 0.8 }); b.castShadow = false; b.position.set(-3.9 + i * 0.65, 2.28 - 0.06 * sin(i * 0.9), R.z0 + 0.06); b.userData.noCollide = true; group.add(b); }
  dressRoom(kit, M, box, cyl, ball, at, add, group, R, tex, TILES);
  dressWalls(M, box, cyl, ball, at, add, tex, group, R, { back, backPeach, backMint, west, east, sL, sR }, floor_, ceil);
  return set;
}

/** every moving part of the room at song time t */
export function poseHome54(set, t, extra = {}) {
  // fridge door: opens on "fridge" 93.70 (sweeps 1.1 s to 100 deg), is pushed shut 102.36..103.4
  const open = ramp(t, CUE.fridgeOpen, CUE.fridgeOpen + 1.1) * (1 - ramp(t, CUE.fridgeShut, CUE.fridgeClosed));
  set.parts.door.rotation.y = -open * 1.75;
  set.lights.fridge.intensity = open * 1.5;
  set.jelly.scale.set(1 + 0.05 * sin(t * 18) * open * (t > 94.4 && t < 101 ? 1 : 0), 1 - 0.06 * sin(t * 18) * open * (t > 94.4 && t < 101 ? 1 : 0), 1);
  // fan
  set.fanSpin.rotation.y = -fanAngle(t);
  set.lever.rotation.z = ramp(t, CUE.fanOn - 0.1, CUE.fanOn + 0.1) * 0.5 * (1 - ramp(t, CUE.fanStop - 0.2, CUE.fanStop + 0.1));
  // TV
  const on = t >= CUE.tvOn && t < CUE.tvOff + 0.1; drawTV(set.tv.canvas, t, on);
  set.lights.tv.intensity = on ? 0.9 * (1 - ramp(t, CUE.tvBye + 1.0, CUE.tvOff)) : 0;
  // practical glows follow their verse
  set.lights.sofa.intensity = 0.25 + 0.5 * pulse(t, 17.4, 21.6) + 0.25 * ramp(t, 22, 28);
  set.lights.bed.intensity = 0.2 * ramp(t, 42.74, 46) + 0.5 * pulse(t, 51, 56.9) * 1.0 + 0.2 * ramp(t, 57, 60);
  // the six chart pictures pop one per word in the recap (124.24..128.84) and stay
  const pops = [124.3, 125.42, 126.06, 126.84, 127.3, 128.18];
  set.chart.forEach((m, i) => { const k = ramp(t, pops[i] - 0.1, pops[i] + 0.25); const s = i < 6 ? 0.8 + 0.2 * k + 0.14 * sin(Math.PI * clamp((t - pops[i]) / 0.5)) : 1; m.scale.setScalar(s); m.material.opacity = 1; m.visible = t > 118.5 || true; });
  // sofa cushions squash while somebody sits on them
  const sit = extra.sofaSit || [0, 0]; set.cush.forEach((c, i) => { c.scale.y = 1 - 0.28 * sit[i]; c.position.y = 0.31 - 0.02 * sit[i]; });
  // the quilt follows Mommy's tuck: folded at the foot, over Leo, then thrown back
  const cover = ramp(t, 52.3, 53.6) * (1 - ramp(t, 55.4, 56.2)); set.quilt.position.set(lerp(-0.55, -0.12, cover), lerp(0.31, 0.52, cover), 0); set.quilt.scale.set(lerp(0.6, 1, cover), lerp(1.7, 1, cover), 1);
  // birds peck on the feeder
  set.birds.forEach((b, i) => { b.rotation.z = -0.5 * max(0, sin(t * (3.2 + i * 0.7) + i * 2)) ; });
  // remote: lies on the sofa arm until Mommy takes it (30.6..31.6), then is held / back on the arm after 33
  // (the performance moves it through extra.remote)
  if (extra.remote) { set.remote.position.copy(extra.remote); set.remote.visible = true; }
  // the drawing: in the star box until 145, carried, then on the fridge door under the star magnet (160)
  if (extra.drawing) { set.drawing.position.copy(extra.drawing.p); set.drawing.rotation.set(extra.drawing.flat ? -PI / 2 : 0, extra.drawing.ry || 0, extra.drawing.rz || 0); set.drawing.visible = extra.drawing.visible !== false; }
}
const pulse = (t, a, b) => ramp(t, a, a + 0.4) * (1 - ramp(t, b - 0.4, b));

// ---- ceiling fan angle: spin-up 58.66..60.0, full 1.1 rev/s, spin-down 68.9..72.0 (cumulative table, one entry per 1/120 s)
let FAN_TABLE = null;
function fanAngle(t) {
  if (!FAN_TABLE) {
    FAN_TABLE = new Float64Array(165 * 120 + 2); let a = 0; const dt = 1 / 120;
    for (let i = 1; i < FAN_TABLE.length; i++) { const tt = i * dt; const s = ramp(tt, CUE.fanOn, CUE.fanFull) * (1 - ramp(tt, CUE.fanDown, CUE.fanStop)); a += s * 1.1 * 2 * PI * dt; FAN_TABLE[i] = a; }
  }
  const x = clamp(t * 120, 0, FAN_TABLE.length - 2); const i = floor(x); return FAN_TABLE[i] + (FAN_TABLE[i + 1] - FAN_TABLE[i]) * (x - i);
}
