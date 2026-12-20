import { walkScene } from '../walk.js';
export default ['toddler', 'child', 'adult', 'elderly'].map((p) => ({ ...walkScene(p), group: 'Walking', source: 'captured' }));
