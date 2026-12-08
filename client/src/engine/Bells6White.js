// Episode 43 white-light version (opt-in: camera.bells6.white, user 7 Dec 2026: "make the entire video white light, now it is dull or bit orangish").
// Same method as episode 5 4K v2: near-white lights AND paler paint. This file does the paint, lamps, skies and reflections;
// the shot lights and grade are in projects/ep34-ring-your-little-bells/v4/direction-v4.mjs.
import * as THREE from 'three';

const col = (c) => new THREE.Color(c);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const gradient = (w, h, stops) => tex(w, h, (c) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [k, v] of stops) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(0, 0, w, h); });

// sky domes by radius: day, evening, dusk. The story still moves from day to starry dusk, without an orange horizon.
const SKIES = {
  34: [[0, '#6FB0EA'], [0.28, '#A6D2F5'], [0.42, '#E4F2FD'], [0.49, '#F6FBFF'], [0.52, '#FFFFFF'], [1, '#E8EEF6']],
  33.9: [[0, '#6C88CE'], [0.3, '#A9B6E6'], [0.43, '#E3DDF4'], [0.49, '#F7F1F8'], [0.52, '#FBF7FB'], [1, '#D8D6E8']],
  33.8: [[0, '#26347E'], [0.28, '#4A5CAA'], [0.42, '#9AA6DA'], [0.49, '#D6DCF4'], [0.52, '#DCE2F6'], [1, '#B4BCDC']],
};
// paint that read orange under the lights: old colour -> paler, cooler colour
const PAINT = { f3e3c4: '#FAF8F4', f6e7c8: '#FBF9F5', f4e4c8: '#FBFAF7', c9904f: '#D6BEA0', fff4e2: '#FDFBF6', fff1d6: '#FDFBF7', b9773f: '#B98C66', d9a878: '#DCC3A6', '9a6038': '#956A50', a86a40: '#A27458' };

/** Once per stage: lamps, skies, paint, window glass and floor. */
export function whiten(root) {
  if (root.userData.white) return; root.userData.white = true;
  const seen = new Set(); const pale = {};
  root.traverse((o) => {
    if (o.isPointLight) { o.color.set('#FBF9FF'); return; }
    const m = o.material; if (!m || Array.isArray(m)) return;
    const R = o.geometry?.parameters?.radius;
    if (m.isMeshBasicMaterial && m.side === THREE.BackSide && SKIES[R]) { m.map = gradient(64, 512, SKIES[R]); m.needsUpdate = true; return; }
    if (seen.has(m)) return; seen.add(m);
    const img = m.map?.image;
    if (m.isMeshBasicMaterial && img && img.width === 128 && img.height === 160) { // lit window glass (was an orange radial)
      m.map = (pale.glass ||= tex(128, 160, (c) => { const g = c.createRadialGradient(64, 70, 6, 64, 90, 120); g.addColorStop(0, '#FFFEF6'); g.addColorStop(0.55, '#FFF1CE'); g.addColorStop(1, '#D8C8B8'); c.fillStyle = g; c.fillRect(0, 0, 128, 160); c.fillStyle = 'rgba(150,70,80,0.45)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46, 30, 14, 160); c.lineTo(0, 160); c.fill(); c.beginPath(); c.moveTo(128, 0); c.quadraticCurveTo(82, 30, 114, 160); c.lineTo(128, 160); c.fill(); })); m.needsUpdate = true; return;
    }
    if (o.name === 'floor6' && img) { // honey boards -> pale oak
      const t = tex(img.width, img.height, (c, w, h) => { c.filter = 'saturate(0.5) brightness(1.2)'; c.drawImage(img, 0, 0, w, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(m.map.repeat); m.map = t; m.needsUpdate = true; return;
    }
    if ((o.isSprite || m.blending === THREE.AdditiveBlending) && m.color) { const c = m.color; if (c.r > 0.8 && c.b < 0.55 && c.g > 0.2) c.lerp(col('#FFF8EA'), 0.7); return; }
    if (m.isMeshStandardMaterial && !m.map && !m.vertexColors) { const to = PAINT[m.color.getHexString()]; if (to) { m.color.set(to); if (m.sheenColor) m.sheenColor.set('#ffffff'); } }
  });
}

/** Reflections: a bright, neutral winter street (the delivered versions use the warm one in Bells6Set). */
export function environmentWhite(pmrem) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: gradient(64, 256, [[0, '#9fc4ec'], [0.42, '#eef4fb'], [0.55, '#f6f6f8'], [1, '#bfc2ca']]) })));
  for (const [x, y, z, c, w, h, k] of [[-4, 1.4, 3, '#fff6ea', 1.6, 1.0, 2.2], [4.5, 1.2, -1, '#fff2e0', 1.2, 0.9, 1.8], [-2, 2.2, -5, '#ffffff', 2.4, 1.6, 1.4], [1, 5, 1, '#f4f8ff', 3, 3, 1.4], [5, 1.0, 4, '#fff4e4', 0.8, 0.8, 2.2]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); q.position.set(x, y, z); q.lookAt(0, 1, 0); s.add(q); }
  return pmrem.fromScene(s, 0.03).texture;
}
