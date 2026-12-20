// Age profiles + cast cards. A cast card is { name, profile: 'toddler'|'child'|'adult'|'elderly', overrides?: { <gait value>, breathPhase } }.
// Motion differences between characters are DATA here, never a copy of the motion code.
import toddler from './profiles/toddler.json' with { type: 'json' };
import child from './profiles/child.json' with { type: 'json' };
import adult from './profiles/adult.json' with { type: 'json' };
import elderly from './profiles/elderly.json' with { type: 'json' };

export const PROFILES = { toddler, child, adult, elderly };

export function profileOf(card) {
  const p = PROFILES[card.profile];
  if (!p) throw new Error(`motion v2: ${card.name} has no age profile '${card.profile}' (use ${Object.keys(PROFILES).join(', ')})`);
  return p;
}
const KEYS = new Set([...Object.values(PROFILES).flatMap((p) => Object.keys(p.gait)), 'breath', 'idle']);
const phaseOf = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100) / 100; };
/** the gait values Gait.gaitSpec reads: profile, then the card's overrides */
export function resolveGait(card) {
  const p = profileOf(card); const { breathPhase, ...over } = card.overrides || {};
  for (const k of Object.keys(over)) if (!KEYS.has(k)) console.warn(`motion v2: ${card.name}: unknown override '${k}' changes nothing`);
  return { ...p.gait, breath: [...p.breath, breathPhase ?? phaseOf(card.name)], ...over };
}
export const resolveCast = (cards) => Object.fromEntries(cards.map((c) => [c.name, resolveGait(c)]));
