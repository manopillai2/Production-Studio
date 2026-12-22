// Episode 69 "A Little Better Every Day" (Fable direction, PLAN.md "The Flower Week"): ONE source for the plan of the big house, the board and the places of the story (metres, x east, z south = the camera side, y up).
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
export const OAK = { x: 9.4, z: 6.4 };
export const SAPLING = { x: 6.3, z: 5.8 };
export const YARD = { x0: -20, x1: 20, z0: -9, z1: 11.0, gate: -1.4 }; // the garden is the strip south of the house; the fence is far enough south for the lens
export const FDOOR = { x0: 1.55, x1: 2.45, h: 2.1, step: 0.12 }; // the front door in the south facade (the children walk in here) // the compound wall (N, E, W), the picket fence (S) with the gate at x = gate

/** the WEEK FLOWER BED along the south facade (PLAN section 2): seven stations, Monday at the WEST end (left from the lens). A station = a plant (stem 0.22 m, bud/bloom centre at y 0.52) and behind it a day sign on a stake.
 *  (BOARD / SQ names are kept for the shared modules: BOARD is the bed's row, SQ(i) the bud of day i.) */
export const FB = { x0: -3.5, dx: 0.74, z: 3.0, soil: 0.30, bloomY: 0.52, signZ: 2.88, signY0: 0.62, signW: 0.30, signH: 0.34, plX0: -3.9, plX1: 1.34, plZ0: 2.7, plZ1: 3.2 };
export const BOARD = { cx: FB.x0 + 3 * FB.dx, z: FB.z, y0: 0.3, y1: 0.96, w: 6 * FB.dx + 0.6, x0: FB.x0, dx: FB.dx, slotY: FB.bloomY, size: 0.16 };
export const DAYCOL = ['#E8454E', '#F29A3C', '#F4D44A', '#F29AB0', '#9A6BD6', '#4F7FE0', '#FFFFFF']; // bloom colours: Mon red, Tue orange, Wed yellow, Thu pink, Fri purple, Sat blue, Sun white
export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
export const SQ = (i) => V(FB.x0 + FB.dx * i, FB.bloomY, FB.z);
export const SQF = (i, d = 0.3, y = FB.bloomY) => V(FB.x0 + FB.dx * i, y, FB.z + d);
export const BOARDC = () => V(BOARD.cx, 0.6, FB.z);
export const ARM = { teo: 0.244, ama: 0.362, nico: 0.34 };
/** the garden places (x, z): the children stand on the lawn south of the bed */
export const SPOT = { bedW: { teo: [-4.6, 4.3], ama: [-5.25, 4.1], nico: [-3.95, 4.2] }, step: { teo: [2.0, 3.7], ama: [1.35, 3.6], nico: [2.65, 3.6] }, lawn: { teo: [4.3, 5.6], ama: [3.6, 5.5], nico: [5.0, 5.5] } };

/** the big bed (queen): the mattress top is the ground for anyone sitting on it */
export const BED = { x0: -15.0, x1: -13.4, z0: -3.3, z1: -1.3, top: 0.34 }; // v2: a child's bed (the children are 0.74-0.97 m tall: the old 0.46 top was at Ama's waist)
export const inBed = (x, z) => x >= BED.x0 && x <= BED.x1 && z >= BED.z0 && z <= BED.z1;
/** the stools in front of the bathroom basin (height m), the vanity counter and the places of the three children */
export const VANITY = { x0: -9.6, x1: -7.3, z0: Z0, z1: Z0 + 0.52, top: 0.78 };
export const STOOL = { teo: 0.3, ama: 0.2, nico: 0.22 };
export const BASIN = { ama: [-9.2, -2.55], teo: [-8.45, -2.55], nico: [-7.7, -2.55] }; // standing spots (x, z) on the stools, facing north
/** the kitchen: a long low family table (0.34 m top), three child chairs (0.15 m seats) and Mom kneeling at its east end */
export const DINE = { x0: -6.1, x1: -3.5, z0: -0.80, z1: 0.05, top: 0.37, chairZ: -0.98, plateZ: -0.69, plateR: 0.09, kx: { teo: -4.8, ama: -5.45, nico: -4.15 }, seat: { teo: 0.23, ama: 0.17, nico: 0.19 }, raise: { teo: 0.08, ama: 0, nico: 0 }, plateDz: { teo: -0.02, ama: 0, nico: 0 } }; // v2 MEASURED (measure-seat.mjs): seated hips 0.186/0.238/0.223 with the feet on the floor, elbows 0.279/0.358/0.338; top 0.37 = Ama's elbow, Teo on a raised seat with a footrest (+0.10: elbow 0.379), near edge 0.18 m ahead of the hips (chest fronts 0.06-0.12)
export const LAWN = { x: 7.5, z: 1.0 };
export const hex = (c) => new THREE.Color(c);
/** the playroom (the old living room): rug, toy chest against the north wall, low shelf (0.45 m), a low stool (0.32 m) */
export const PLAY = { chest: [-1.5, -2.75], shelf: [1.5, -3.0], stool: [0.6, -1.4], rug: [0.0, -0.4] };
/** Friday on the lawn by the oak and the small tree: where each child stands for the balls */
export const FRI = { teo: [7.35, 5.5], ama: [6.5, 5.0], nico: [8.25, 5.0] };

/** v2 (user feedback V1): the PERFORMANCE STAGE on the open lawn in front of the Week Flower Bed, centred on the seven signs. Ama left, Teo centre, Nico right, 1.05 m apart
 *  (arm span with open arms: Ama 0.90 m, Nico 0.86 m: neighbours' fingertips stay >= 0.4 m apart). START = the east lawn where shot 6 begins (same spacing). */
export const STAGE = { z: 4.5, ama: [-2.33, 4.5], teo: [-1.28, 4.5], nico: [-0.23, 4.5], bunny: [-0.75, 5.0] };
export const START = { ama: [0.4, 5.3], teo: [1.45, 5.65], nico: [2.5, 6.0] } /* v4: a shallow diagonal so nobody walks behind another */;
/** the garden wash stand (v2): three basins at each child's own height (rim = standing elbow - 0.05..0.07), 0.8 m apart, the taps on the FAR (south) side, the children stand north of it facing the lens */
// v4: rims just under each child's MEASURED elbow (Teo 0.44, Ama 0.58, Nico 0.54: the toon heads are big, the bodies short); v3 put Teo's basin at his shoulder
export const WASHB = { x: 5.0, z: 4.5, zb: 4.4, ama: { x: 4.2, rim: 0.49 }, teo: { x: 5.0, rim: 0.35 }, nico: { x: 5.8, rim: 0.45 }, kidZ: { ama: 4.08, teo: 4.17, nico: 4.08 } };
/** Saturday: the basket on the rug and the toys around it (x, z) */
export const TOYS = { basket: [-0.8, -1.6], plush: [-1.2, -1.95], train: [-0.95, -1.3], ball: [-0.56, -1.72], block: [-0.65, -1.05], teddyPlay: [-0.98, -2.42] };
