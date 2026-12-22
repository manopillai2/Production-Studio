// Episode 68 "A Little Better Every Day" v3: ONE source for the plan of the big house, the board and the places of the story (metres, x east, z south = the camera side, y up).
// Heading 0 faces +z (the lens side), 90 faces east, -90 west, 180 north (the back wall). The south side of every room is open (dollhouse); `view` flags can close it for the exterior shots.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const WALL_H = 3.0, T = 0.1, FLOOR = 0.012, Z0 = -3.4, Z1 = 2.2;
export const ROOMS = {
  BE: { x0: -17.0, x1: -11.7, z0: Z0, z1: Z1, h: WALL_H, wall: '#D9E6F4', floor: 'plank', name: 'bedroom' },
  BA: { x0: -11.5, x1: -7.1, z0: Z0, z1: Z1, h: WALL_H, wall: '#CFEDEA', floor: 'tile', name: 'bathroom' },
  KI: { x0: -7.0, x1: -2.7, z0: Z0, z1: Z1, h: WALL_H, wall: '#FBE3C2', floor: 'plank2', name: 'kitchen' },
  KR: { x0: -2.6, x1: 2.6, z0: Z0, z1: Z1, h: WALL_H, wall: '#F6E7C4', floor: 'plank', name: 'living room' },
};
export const PATIO = { x0: 2.7, x1: 5.6, z0: -2.2, z1: 2.0, top: 0.03, bevel: 0.12 };
export const DOOR = { z0: 0.0, z1: 1.2, x: 2.6 }; // the French door in the living room's east wall
export const EWIN = { z0: -2.9, z1: -1.7, sill: 0.95, top: 2.1 }; // the living room's east window
export const NWIN = { // north-wall windows (they show the sky: sunrise and sunset)
  KR: { cx: 1.15, w: 1.3, sill: 1.15, top: 2.55 }, BE: { cx: -13.7, w: 1.3, sill: 1.4, top: 2.65 }, BA: { cx: -10.6, w: 1.0, sill: 1.35, top: 2.5 }, KI: { cx: -5.9, w: 1.1, sill: 1.15, top: 2.45 },
};
export const OAK = { x: 12.0, z: -4.0 };
export const SAPLING = { x: 9.2, z: -2.4 };
export const YARD = { x0: -20, x1: 20, z0: -9, z1: 8.2, gate: -1.4 }; // the compound wall (N, E, W), the picket fence (S) with the gate at x = gate

/** the star board on the living room's NORTH wall, facing the camera: seven day columns, Monday on the west (left) */
export const BOARD = { cx: -1.2, z: Z0 + 0.05, y0: 0.35, y1: 1.55, w: 2.4, x0: -2.1, dx: 0.3, slotY: 0.55, size: 0.2 };
export const DAYCOL = ['#E8454E', '#F29A3C', '#F4D44A', '#58B96A', '#33B5B0', '#4F7FE0', '#9A6BD6'];
export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
export const SQ = (i) => V(BOARD.x0 + BOARD.dx * i, BOARD.slotY, BOARD.z + 0.03);
/** a point in front of column i, d metres out from the board (for gaze and pointing) */
export const SQF = (i, d = 0.3, y = BOARD.slotY) => V(BOARD.x0 + BOARD.dx * i, y, BOARD.z + d);
export const BOARDC = () => V(BOARD.cx, 0.85, BOARD.z + 0.1);
/** where a presser stands for column i: east of it, facing west, three-quarter to the lens; ARM is the child's arm length */
export const ARM = { teo: 0.244, ama: 0.362, nico: 0.34 };
const LAT = { teo: 0.09, ama: 0.11, nico: 0.1 }; // half shoulder width: the presser stands with his right shoulder near the wall
export const pressAt = (kid, i) => ({ x: BOARD.x0 + BOARD.dx * i - 0.1, z: BOARD.z + 0.12 + LAT[kid], h: 80 }); // v3: he stands WEST of the column facing east: his LEFT hand (the wall side) presses; the lens at the south-east sees his front

/** the big bed (queen): the mattress top is the ground for anyone sitting on it */
export const BED = { x0: -15.0, x1: -13.4, z0: -3.3, z1: -1.3, top: 0.46 };
export const inBed = (x, z) => x >= BED.x0 && x <= BED.x1 && z >= BED.z0 && z <= BED.z1;
/** the stools in front of the bathroom basin (height m), the vanity counter and the places of the three children */
export const VANITY = { x0: -9.6, x1: -7.3, z0: Z0, z1: Z0 + 0.52, top: 0.78 };
export const STOOL = { teo: 0.3, ama: 0.2, nico: 0.22 };
export const BASIN = { ama: [-9.2, -2.55], teo: [-8.45, -2.55], nico: [-7.7, -2.55] }; // standing spots (x, z) on the stools, facing north
/** the kitchen: a long low family table (0.34 m top), three child chairs (0.15 m seats) and Mom kneeling at its east end */
export const DINE = { x0: -6.0, x1: -3.6, z0: -0.85, z1: 0.05, top: 0.46, seat: 0.2, chairZ: -0.98, plateZ: -0.7, kx: { teo: -4.8, ama: -5.4, nico: -4.2 }, momAt: [-3.2, -0.35] }; // v4: the table is 0.46 m high (user: higher), the seats 0.2 m, plates 0.28 m from the sitting child
export const LAWN = { x: 7.5, z: 1.0 };
export const hex = (c) => new THREE.Color(c);
