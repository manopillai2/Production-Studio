// Solid volumes of the ep 54 set (world metres): [x0, x1, y0, y1, z0, z1]. Pure data, shared by the set (collision notes) and tools/checks/home54-check.mjs.
// 'soft' solids may be sat on / lain on: hips and upper legs may sink 6 cm into them.
export const SOLIDS = [
  { n: 'sofa base', b: [-0.9, 0.9, 0.07, 0.27, -2.475, -1.525] },
  { n: 'sofa back', b: [-0.9, 0.9, 0.25, 0.80, -2.475, -2.22] },
  { n: 'sofa arm L', b: [-0.9, -0.70, 0.0, 0.50, -2.475, -1.525] },
  { n: 'sofa arm R', b: [0.70, 0.9, 0.0, 0.50, -2.475, -1.525] },
  { n: 'sofa cushion L', b: [-0.72, -0.02, 0.25, 0.37, -2.21, -1.59], soft: true },
  { n: 'sofa cushion R', b: [0.02, 0.72, 0.25, 0.37, -2.21, -1.59], soft: true },
  { n: 'bed frame', b: [2.85, 4.35, 0.02, 0.16, -1.775, -0.825] },
  { n: 'mattress', b: [2.9, 4.3, 0.14, 0.26, -1.73, -0.87], soft: true },
  { n: 'headboard', b: [4.32, 4.40, 0.0, 0.55, -1.775, -0.825] },
  { n: 'kid table top', b: [-3.2, -2.6, 0.48, 0.54, -1.5, -0.9] },
  { n: 'kid table leg', b: [-2.95, -2.85, 0.0, 0.48, -1.25, -1.15] },
  { n: 'tv unit', b: [1.35, 2.65, 0.0, 0.34, -2.46, -2.04] },
  { n: 'tv', b: [1.51, 2.49, 0.46, 1.20, -2.29, -2.17] },
  { n: 'counter', b: [-2.6, -0.9, 0.0, 0.92, -2.5, -1.9] },
  { n: 'fridge', b: [-4.4, -3.7, 0.0, 1.82, -2.5, -1.85] },
  { n: 'high chair', b: [-4.3, -3.9, 0.0, 1.0, 0.8, 1.2] },
  { n: 'step stool', b: [0.37, 0.73, 0.0, 0.125, -1.49, -1.21] },
  { n: 'moving boxes', b: [-4.5, -3.2, 0.0, 0.9, 1.7, 2.4] },
];
