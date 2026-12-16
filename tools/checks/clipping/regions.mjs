// Body regions from bone names (Mixamo, Blender, Meshy and the studio's own rigs). A vertex belongs to the region of the bone
// that moves it most; a rigid accessory (hat, glasses, bell) to the region of the bone it hangs from.

export function sideOf(name) {
  const n = String(name || '').replace(/^mixamorig\d*[:_]?/i, '');
  if (/left/i.test(n)) return 'left'; if (/right/i.test(n)) return 'right';
  if (/(^|[^a-zA-Z])[lL]([^a-zA-Z]|$)|[a-z]L$|^L[A-Z]/.test(n)) return 'left';
  if (/(^|[^a-zA-Z])[rR]([^a-zA-Z]|$)|[a-z]R$|^R[A-Z]/.test(n)) return 'right';
  return '';
}

/** region of one bone: hand, forearm, upperarm, head, torso, thigh, shin, foot, tail, other */
export function regionOf(boneName) {
  const n = String(boneName || '').replace(/^mixamorig\d*[:_]?/i, '').toLowerCase();
  if (!n) return 'other';
  if (/tail/.test(n)) return 'tail';
  if (/hand|thumb|index|middle|ring|pinky|finger|palm|wrist|mitt/.test(n)) return 'hand';
  if (/forearm|lowerarm|elbow/.test(n)) return 'forearm';
  if (/upleg|thigh|upperleg|hip_?[lr]|pelvis_?[lr]/.test(n)) return 'thigh';
  if (/foot|toe|ankle|heel|hoof|paw/.test(n)) return 'foot';
  if (/leg|calf|shin|knee|lowerleg/.test(n)) return 'shin';
  if (/clavicle|shoulder|collar/.test(n)) return 'torso';
  if (/arm/.test(n)) return 'upperarm';
  if (/head|neck|jaw|eye|hair|ear|brow|tongue|teeth|nose|hat|braid|bun|antler|horn|muzzle|snout|cheek|lip/.test(n)) return 'head';
  if (/hips|spine|chest|torso|root|body|belly|abdomen|waist|pelvis|breast/.test(n)) return 'torso';
  return 'other';
}

const LIMB = new Set(['hand', 'forearm', 'upperarm', 'thigh', 'shin', 'foot']);
export const regionLabel = (region, side) => (LIMB.has(region) && side ? `${side} ${region}` : region);

/** adjacent regions meet at a joint: [child region] -> parent region (same side) */
const PARENT = { hand: 'forearm', forearm: 'upperarm', upperarm: 'torso', head: 'torso', thigh: 'torso', shin: 'thigh', foot: 'shin', tail: 'torso', other: 'torso' };
/** the joint between two adjacent regions, as [child region, side], or null when they are not adjacent */
export function joint(ra, sa, rb, sb) {
  if (ra === rb) return (sa === sb) ? [ra, sa] : null; // same region, other side: not adjacent (two hands, two thighs)
  if (PARENT[ra] === rb && (rb === 'torso' || sa === sb)) return [ra, sa];
  if (PARENT[rb] === ra && (ra === 'torso' || sa === sb)) return [rb, sb];
  return null;
}
/** bone-name test for the root bone of a region (the joint bone): hand -> *Hand, forearm -> *ForeArm, ... */
export const JOINT_BONE = { hand: /hand|wrist/i, forearm: /forearm|lowerarm/i, upperarm: /(^|[^e])arm$|upperarm|arm[._]?[lr]?$/i, head: /neck|head$/i, thigh: /upleg|thigh|upperleg/i, shin: /(^|[^p])leg$|calf|shin|lowerleg|knee/i, foot: /foot|ankle/i, tail: /tail/i, other: /^$/ };

/** words that mark hair, hats, braids, clothes and accessories (the user's category 3) */
export const ACCESSORY = /hair|braid|bun|afro|fringe|bang|pony|hat|cap|brim|pompom|bobble|beard|moustache|mustache|scarf|cowl|collar|coat|jacket|cardigan|jumper|sweater|blouse|shirt|skirt|dress|apron|sleeve|cuff|glove|mitten|boot|shoe|sock|belt|button|pocket|glass|lens|spectacle|bow|ribbon|band|cape|cloak|hood|vest|bib|yoke|trouser|pant|short|seat|fur|earmuff|headband|necklace|bag/i;
