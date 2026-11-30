// Direction Style Library, Camera Technique Library, Signature Brand Direction and the standards text sent with prompts.
// Direction (what the video should feel like) and camera technique (how one shot is filmed) are separate on purpose.
import { config, doc, putDoc, addDoc, audit, StdError, now } from './store.js';

export const STANDARDS_VERSION = '1.0 (2026-11-28)';

const D = (id, name, summary, keywords, cameras, prompt) => ({ id, name, summary, keywords, cameras, prompt });
export const DIRECTION_STYLES = [
  D('cinematic', 'Cinematic', 'Premium 3D film look: composed shots, soft depth of field, gentle camera.', ['sunset', 'sky', 'world', 'journey', 'story'], ['establishing', 'dolly-in', 'medium', 'dof'],
    'Compose each shot with care, light it warmly, use gentle purposeful camera moves and soft background depth.'),
  D('character', 'Character-centric', 'Mira (or the chosen character) is the focus: face, gestures, personality.', ['i ', 'my ', 'me ', 'smile', 'happy', 'wave'], ['medium', 'close-up', 'eye-level', 'dof'],
    'Keep one character clearly in focus; show face and hands; few distractions.'),
  D('educational', 'Educational', 'Framing built around the concept: colours, numbers, shapes, actions.', ['count', 'one', 'two', 'three', 'red', 'blue', 'yellow', 'green', 'shape', 'circle', 'learn', 'letter', 'number', 'name'], ['static', 'full-body', 'medium'],
    'Show exactly what is named, at the moment it is named, fully in frame and countable; leave time to look.'),
  D('interactive', 'Interactive', 'Characters talk to the viewer, ask and wait.', ['can you', 'let\'s', 'say', 'clap', 'your turn', '?', 'join', 'with me'], ['eye-level', 'medium', 'static'],
    'Characters look at the camera, ask or invite, then pause so the child can answer or copy before the answer is shown.'),
  D('storytelling', 'Storytelling', 'Clear beginning, middle and ending between characters.', ['then', 'once', 'story', 'found', 'help', 'friend', 'lost'], ['establishing', 'wide', 'medium'],
    'Tell one simple story with a clear start, progression and reassuring end; keep places and positions continuous.'),
  D('musical', 'Musical', 'Movement and framing follow the melody, without fast cutting.', ['la la', 'dance', 'sing', 'song', 'beat', 'drum', 'music'], ['full-body', 'wide', 'orbit'],
    'Time movement to the phrases of the song; smooth transitions; never cut on every beat.'),
  D('immersive', 'Immersive world', 'Gentle exploration of the 3D world.', ['walk', 'explore', 'garden', 'park', 'river', 'forest', 'ride'], ['follow', 'truck', 'crane'],
    'Let the viewer travel gently through the world, with one clear point of focus.'),
  D('theatrical', 'Theatrical', 'Stage-like, steady camera, whole bodies visible.', ['jump', 'spin', 'dance', 'stamp', 'action', 'hands', 'feet'], ['static', 'full-body', 'wide'],
    'Hold a steady stage-like view that shows complete bodies and feet.'),
  D('minimalist', 'Minimalist', 'Few props, clean set, one activity.', ['one', 'little', 'simple'], ['static', 'medium', 'eye-level'],
    'One activity, only the props it needs, clean calm background.'),
  D('fantasy', 'Fantasy', 'Imaginative places and friendly magic, controlled effects.', ['magic', 'fairy', 'dream', 'rainbow', 'dragon', 'unicorn', 'wish', 'star'], ['crane', 'dolly-in', 'wide'],
    'Imaginative, friendly and reassuring; soft effects, nothing frightening or flashing.'),
  D('observational', 'Observational', 'Everyday routines shown naturally.', ['brush', 'wash', 'eat', 'bed', 'home', 'morning', 'school', 'tidy', 'bath'], ['static', 'eye-level', 'full-body', 'medium'],
    'Show real routines plainly and truthfully, with stable framing.'),
  D('calming', 'Calming', 'Bedtime and lullabies: soft light, slow, still.', ['sleep', 'night', 'moon', 'goodnight', 'lullaby', 'rest', 'quiet', 'hush'], ['static', 'dolly-in', 'medium'],
    'Soft light, slow movement, very little camera motion, a quiet satisfying ending.'),
];

// camera: the patch applied to a shot's camera. support: native (engine does it), manual (needs a keyed camera or setup), no.
const C = (id, name, support, camera, params, ages, note = '') => ({ id, name, support, camera, params, ages, note });
const ALL = ['0-2', '2-4', '4-6'];
export const CAMERA_TECHNIQUES = [
  C('static', 'Static / locked-off', 'native', { preset: 'group' }, ['distance', 'height'], ALL, 'The engine adds a very slow 6% push-in so the picture is not frozen.'),
  C('pan', 'Gentle pan (rotate)', 'manual', null, ['amount'], ALL, 'No rotate-only pan in the engine; the "pan" preset is a sideways truck.'),
  C('tilt', 'Gentle tilt up', 'native', { preset: 'tilt-up' }, ['distance', 'height'], ALL, 'Upward only.'),
  C('dolly-in', 'Dolly-in', 'native', { preset: 'dolly-in' }, ['size', 'distance', 'height'], ALL),
  C('dolly-out', 'Dolly-out', 'manual', null, ['keys'], ALL, 'Use a keyed camera (camera.keys) with a growing distance.'),
  C('truck', 'Truck (sideways)', 'native', { preset: 'pan', amount: 0.8 }, ['amount', 'size'], ALL),
  C('follow', 'Tracking / follow', 'native', { preset: 'follow', target: 0 }, ['target', 'size', 'distance'], ['2-4', '4-6']),
  C('orbit', 'Controlled orbit', 'native', { preset: 'orbit', amount: 0.3 }, ['amount', 'size'], ['2-4', '4-6'], 'Never while the subject itself is spinning.'),
  C('crane', 'Crane / pedestal', 'native', { preset: 'crane' }, ['size', 'distance'], ['2-4', '4-6'], 'Indoors it can see over the walls.'),
  C('establishing', 'Establishing shot', 'native', { preset: 'wide', size: 'extreme-wide' }, ['height'], ALL, 'Open a new place only.'),
  C('wide', 'Wide shot', 'native', { preset: 'wide', size: 'wide' }, ['distance', 'height', 'yaw'], ALL),
  C('full-body', 'Full-body shot', 'native', { preset: 'group', size: 'full' }, ['distance', 'height', 'yaw'], ALL, 'Best for actions children copy.'),
  C('medium', 'Medium shot', 'native', { preset: 'group', size: 'medium' }, ['distance', 'yaw'], ALL),
  C('close-up', 'Close-up', 'native', { preset: 'closeup', size: 'closeup', target: 0 }, ['target', 'distance'], ALL, 'Not for gestures: hands get cropped.'),
  C('over-shoulder', 'Over-the-shoulder', 'manual', null, ['keys', 'yaw'], ['4-6'], 'Needs a keyed camera and staging.'),
  C('pov', 'Point of view', 'manual', null, ['keys'], ['4-6'], 'Needs a keyed camera placed at the eyes.'),
  C('eye-level', 'Eye-level framing', 'native', { height: 0 }, ['height'], ALL),
  C('high-angle', 'Gentle high angle', 'native', { height: 1 }, ['height'], ALL),
  C('low-angle', 'Gentle low angle', 'native', { height: -0.7 }, ['height'], ['2-4', '4-6']),
  C('focus', 'Gentle focus transition', 'manual', null, ['focus'], ALL, 'camera.focus keys (rack focus).'),
  C('dof', 'Cinematic depth of field', 'native', { dof: 'auto' }, ['dof'], ALL, 'Blur must cover every character in the action.'),
];
// Movement speed, duration, path, distance, height, focal length, framing, focus target, easing and transition map to these camera fields.
export const CAMERA_PARAMS = {
  amount: 'Movement amount (pan/truck distance, orbit angle). Speed = amount over the shot length.', keys: 'Keyed path with timing and easing (camera.keys).',
  distance: 'Camera distance multiplier 0.5–2.', height: 'Camera height -1 to 3.', fov: 'Focal length as field of view (default 40).', size: 'Framing: extreme-wide … close-up.',
  target: 'Focus/follow target (actor index).', focus: 'Rack-focus keys.', yaw: 'Side angle in radians.', transition: 'cut, dissolve, dip-white, iris, wipe, auto.', dof: 'off, auto or strength.',
};

const SIGNATURE_DEFAULT = { primary: 'cinematic', secondary: ['character', 'interactive', 'minimalist'], notes: '', status: 'proposed' };
export const signature = () => doc('signature') || SIGNATURE_DEFAULT;
/** The user's rule: ask on every project; until a direction is chosen, Cinematic is used. */
export const FALLBACK_DIRECTION = { primary: 'cinematic', secondary: [], notes: '' };

const known = (ids) => ids.filter((x) => DIRECTION_STYLES.some((d) => d.id === x));
function checkDirection(b) {
  if (!DIRECTION_STYLES.some((d) => d.id === b.primary)) throw new StdError(400, 'Choose a primary direction style.');
  return { primary: b.primary, secondary: known(b.secondary || []).filter((x) => x !== b.primary), notes: String(b.notes || '').slice(0, 2000), status: b.approve ? 'approved' : 'proposed' };
}
export function saveSignature(b) {
  const d = { ...checkDirection(b), approved_at: b.approve ? now() : null };
  addDoc('signature-history', 0, signature());
  audit('signature.saved', d);
  return putDoc('signature', 0, d);
}
export const projectDirection = (projectId) => doc('direction', projectId);
export function saveDirection(projectId, b) {
  const d = { ...checkDirection(b), approved_at: b.approve ? now() : null };
  const prev = projectDirection(projectId);
  if (prev) addDoc('direction-history', projectId, prev);
  audit('direction.saved', d, projectId);
  return putDoc('direction', projectId, d);
}

/** Offline recommendation from the words of the song, the theme and the age group. Suggestions only. */
export function recommendDirection({ text = '', ageGroup }) {
  const t = ` ${String(text).toLowerCase()} `;
  const sig = signature();
  const scored = DIRECTION_STYLES.map((d) => {
    const hits = d.keywords.filter((k) => (/^[a-z]+$/.test(k) ? new RegExp(`\\b${k}\\b`).test(t) : t.includes(k)));
    let score = hits.length * 2 + (d.id === sig.primary ? 2.5 : sig.secondary.includes(d.id) ? 1.5 : 0);
    if (ageGroup === '0-2' && ['calming', 'minimalist', 'character'].includes(d.id)) score += 1.5;
    const why = [hits.length ? `the words mention ${hits.slice(0, 4).map((x) => `“${x.trim()}”`).join(', ')}` : null,
      d.id === sig.primary || sig.secondary.includes(d.id) ? 'it is part of the signature direction' : null,
      ageGroup === '0-2' && ['calming', 'minimalist', 'character'].includes(d.id) ? 'it is gentle enough for the youngest viewers' : null].filter(Boolean).join('; ');
    return { id: d.id, name: d.name, score, why: why ? `Suggested because ${why}.` : '' };
  }).filter((x) => x.why).sort((a, b) => b.score - a.score).slice(0, 5);
  return { recommended: scored, suggestion: { primary: scored[0]?.id || sig.primary, secondary: scored.slice(1, 3).map((x) => x.id) }, note: 'Offline keyword suggestion. You decide.' };
}

// ---------- standards text sent with AI prompts (adds only what the older prompts did not say) ----------
const CORE = 'Philosophy: premium but calm, educational and enjoyable, original, emotionally comforting, safe to imitate. Never frightening, aggressive, unsafe, manipulative or copied from any existing song, character or channel. Studio craft: every expression and movement has a reason; listeners react; characters differ in timing, gaze and gesture and never move as copies; eased movement with anticipation and recovery; no sliding feet or snapping heads; hands and feet make true contact; composed, varied environments; motivated light with restrained glow; every camera choice serves the story.';
const TEXT = {
  lyrics: (a) => `Short familiar words (aim for at most ${a.maxWordsPerLine} words per line), few unique lines, meaningful repetition (reach 2–3 minutes by repeating the melody, not by adding words), one clear learning, play or emotional goal, factually correct, no forced rhymes. Add a simple question or action invitation with a pause for the child to respond, and a calm satisfying ending. Encourage kindness and healthy habits; suggest something to try away from the screen where natural.`,
  music: (a) => `Gentle, cheerful, memorable melody around ${a.tempo[0]}–${a.tempo[1]} BPM; clear unhurried vocals that are not shrill; instruments stay under the voice; predictable chorus; pauses to repeat or act; no sudden loud sounds, harsh beats or extra effects; gentle intro and satisfying ending; comfortable for parents on repeat. Original only: never name or imitate an existing song, melody or artist.`,
  art: () => 'Friendly, expressive, consistent characters (no uncanny or frightening looks, no stereotypes or appearance jokes); consistent proportions and clothing for recurring characters; few props, one clear focus, harmonious not over-saturated colours; teaching objects shaped and coloured accurately; reuse approved designs where they fit.',
  direction: (a) => `At most ${a.maxActors} characters and ${a.maxProps} prop(s) in a shot; shots at least ${a.minShotSeconds} s; slow readable movements with moments of stillness; demonstrate counted things exactly (three means three, all visible); no flashing, sudden surprises, cliffhangers or endless-loop endings; finish with a recognisable calm goodbye. Safe, kind behaviour only.`,
};
export function ageProfile(projectId) {
  const c = config();
  const group = (projectId && doc('brief', projectId)?.ageGroup) || c.defaultAgeGroup;
  return { group, ...c.ageGroups[group] || c.ageGroups[c.defaultAgeGroup] };
}
/** The block appended to a prompt. kind: lyrics | music | art | direction. */
export function standardsPrompt(kind, projectId = 0) {
  const a = ageProfile(projectId);
  const brief = projectId ? doc('brief', projectId) : null;
  const dir = projectId ? projectDirection(projectId) : null;
  const use = dir?.status === 'approved' ? dir : projectId ? FALLBACK_DIRECTION : null;
  const styles = use ? [use.primary, ...(use.secondary || [])].map((id) => DIRECTION_STYLES.find((d) => d.id === id)).filter(Boolean) : [];
  return [`STUDIO STANDARDS (permanent, v${STANDARDS_VERSION}). Audience: ${a.label}. ${CORE}`,
    TEXT[kind]?.(a) || '',
    brief?.objective ? `This project's objective: ${brief.objective}${brief.takeaway ? ` Takeaway: ${brief.takeaway}` : ''}` : '',
    styles.length && ['direction', 'music'].includes(kind) ? `${dir?.status === 'approved' ? 'APPROVED' : 'Default (not yet chosen)'} creative direction (first is primary): ${styles.map((s) => `${s.name}: ${s.prompt}`).join(' ')}${use.notes ? ` Notes: ${use.notes}` : ''}` : '',
  ].filter(Boolean).join('\n');
}
/** Text to add to a Suno (or other) music prompt that is copied by hand. */
export function musicSuffix(projectId) {
  const a = ageProfile(projectId);
  return `Gentle children's song, ${a.tempo[0]}-${a.tempo[1]} BPM, clear unhurried vocal, soft backing under the voice, no harsh beats or sudden volume changes, pauses to sing back, warm satisfying ending, original melody.`;
}
