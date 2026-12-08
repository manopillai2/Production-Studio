// Ep 42 white-light version (opt-in: camera.glow.white; user, 7 Dec 2026: "the entire video in white light").
// Same method as episode 5 4K v2 / episode 43: near-white lamps and reflections AND paler paint. Shot lights and grade are in
// projects/ep33-where-is-santa/v9/direction.mjs. Characters, the reindeer and the sleigh keep their own colours.
import * as THREE from 'three';
import { environmentWhite } from './Bells6White.js';
export { environmentWhite };

const col = (c) => new THREE.Color(c);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const gradient = (stops) => tex(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [k, v] of stops) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(0, 0, w, h); });
// the evening still deepens from clear blue to starry night, without the orange/pink horizon
const DAY = [[0, '#3F74C4'], [0.26, '#679CE0'], [0.4, '#A4CAF2'], [0.465, '#DDEDFC'], [0.5, '#F4FAFF'], [1, '#B4CBEC']];
const NIGHT = [[0, '#10245E'], [0.28, '#21408C'], [0.43, '#4A70BC'], [0.5, '#AFCBF0'], [1, '#A8C2EA']];

const hsl = {};
/** orange / honey wood and warm wall paint -> paler and calmer (reds, golds, greens and blues stay) */
function pale(c) {
  c.getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.h < 0.045 || hsl.h > 0.125 || hsl.s < 0.2) return false;
  c.setHSL(hsl.h, hsl.s * 0.5, hsl.l + (1 - hsl.l) * 0.2, THREE.SRGBColorSpace); return true;
}

export function whiten(stage) {
  const seen = new Set(); const maps = new Map(); const geos = new Set(); let sky = 0;
  stage.group.traverse((o) => { if (o.isPointLight) o.color.set('#FBF9FF'); if (o.isHemisphereLight && o.name === 'dreamFill') { o.color.set('#F4F7FF'); o.groundColor.set('#E6ECF6'); } });
  stage.set.group.traverse((o) => {
    const m = o.material; if (!m || Array.isArray(m)) return;
    if (m.isMeshBasicMaterial && m.side === THREE.BackSide && o.geometry?.parameters?.radius === 46) { m.map = gradient(sky++ ? NIGHT : DAY); m.needsUpdate = true; return; }
    if (m.isShaderMaterial || !m.color) return;
    if (o.isSprite || m.blending === THREE.AdditiveBlending) { if (!seen.has(m)) { seen.add(m); const c = m.color; if (c.r > 0.8 && c.b < 0.62 && c.g > 0.2) c.lerp(col('#FFFDF8'), 0.75); } return; }
    if (o.geometry?.attributes?.color && m.vertexColors && !geos.has(o.geometry)) { // batched village, home and plaza paint
      geos.add(o.geometry); const a = o.geometry.attributes.color; const c = new THREE.Color();
      for (let i = 0; i < a.count; i++) { c.fromBufferAttribute(a, i); if (pale(c)) a.setXYZ(i, c.r, c.g, c.b); }
      a.needsUpdate = true; return;
    }
    if (seen.has(m)) return; seen.add(m);
    if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return;
    if (m.map?.image && m.map.image.width >= 128) { // plank, wallpaper and rug pictures
      let t = maps.get(m.map); if (!t) { const img = m.map.image; t = tex(img.width, img.height, (c, w, h) => { c.filter = 'saturate(0.55) brightness(1.16)'; c.drawImage(img, 0, 0, w, h); }); t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.repeat.copy(m.map.repeat); t.offset.copy(m.map.offset); maps.set(m.map, t); }
      m.map = t; m.needsUpdate = true;
    }
    if (!(m.metalness > 0.4)) pale(m.color);
  });
  const dream = stage.fx9?.dream; const u = dream?.sky?.u; // the imagination sky: pale blue and white instead of lavender, rose and gold
  dream?.sky?.group.traverse((o) => { const U = o.material?.uniforms; if (U?.uLav) { U.uLav.value.set('#A9C8F4'); U.uRose.value.set('#E4EEFF'); U.uGold.value.set('#FFFDF2'); } });
  void u;
}
