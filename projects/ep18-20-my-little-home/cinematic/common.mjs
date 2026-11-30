// Shared pieces of the two cinematic directions of "My Little Home": the song's timing, the measured room layout
// (proven contact-free in the episode-18 direction), casting helpers, camera helpers and the shot writer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const SERVER = 'http://localhost:5175';
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(DIR, '../music/timing.json'), 'utf8'));
export const BEAT = JSON.parse(fs.readFileSync(path.join(DIR, '../music/beats.json'), 'utf8')).period;
const L = T.lines; export const st = (i) => L[i].start; export const en = (i) => L[i].end; export const END = 164.64;
export const wt = (i, n) => L[i].words[n]?.start ?? st(i) + ((en(i) - st(i)) * n) / L[i].words.length;
export const r2 = (x) => +x.toFixed(2);

export function project(key) {
  const E = JSON.parse(fs.readFileSync(path.join(DIR, 'episodes.json'), 'utf8'))[key];
  if (!E || E.episode === 18) throw new Error('refusing: the cinematic versions never write to episode 18');
  const CARD = E.cards; const shots = [];
  const mom = (pos, more = {}) => ({ card_id: CARD.mommy, pos, scale: 1.08, mouth_style: 'lips', listen: BEAT, warm: true, ...more });
  const leo = (pos, more = {}) => ({ card_id: CARD.leo, pos, scale: 0.633, mouth_style: 'lips', listen: BEAT, warm: true, ...more });
  const prop = (card, pos, scale, ry = 0, more = {}) => ({ card_id: CARD[card], pos, scale, rot: [0, ry, 0], ...more });
  /** shot(title, line, t0, t1, equipment, cast {name: actor}, camera, lighting). In gaze / camera / touch / cradle the
   *  cast names ('mom', 'leo') stand for actor numbers. */
  const shot = (title, line, t0, t1, equipment, cast, camera, lighting) => {
    const names = Object.keys(cast); const idx = (v) => (typeof v === 'string' && names.includes(v) ? names.indexOf(v) : v);
    const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (!o || typeof o !== 'object') return o; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) ? idx(walk(v)) : walk(v)])); };
    shots.push({ title, line_from: line, line_to: line, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, equipment: walk(equipment) }, actors: walk(Object.values(cast)), camera: walk({ transition: 'cut', ...camera }), lighting });
  };
  const write = async (look) => {
    shots.forEach((s, i) => { const next = shots[i + 1]; if (next && Math.abs(next.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} → ${next.start_override}`); });
    if (process.argv[2] === '--dry') { console.log(shots.map((s) => `${s.start_override}-${s.end_override} ${s.title}`).join('\n')); return; }
    await call('PUT', `/api/episodes/${E.episode}/look`, look);
    const scene = await call('GET', `/api/episodes/${E.episode}/scene`);
    for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
    for (const s of shots) { const c = await call('POST', `/api/episodes/${E.episode}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
    console.log(`${shots.length} shots written to episode ${E.episode}`);
  };
  return { E, CARD, shots, shot, write, mom, leo, prop };
}

// ---------- performance helpers ----------
export const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
export const hold = (move, seconds, extra = {}) => ({ move, at: 0, seconds, hold: true, ...extra });
/** Looks: look(['leo', 0], ['sofa point', 1.4], …) → gaze keys in time order. */
export const look = (...k) => k.map(([to, t = 0]) => ({ t: r2(Math.max(0, t)), to })).sort((p, q) => p.t - q.t);
export const yawTo = (from, to) => +Math.atan2(to[0] - from[0], to[2] - from[2]).toFixed(3);

// ---------- framing helpers: what must be in the picture ----------
export const full = (a) => [{ a, h: 0 }, { a, h: 1.04 }, { a, h: 0.5, d: [-0.28, 0, 0] }, { a, h: 0.5, d: [0.28, 0, 0] }];
export const waist = (a) => [{ a, h: 0.42 }, { a, h: 1.05 }, { a, h: 0.62, d: [-0.24, 0, 0] }, { a, h: 0.62, d: [0.24, 0, 0] }];
export const bust = (a, h = 0.6) => [{ a, h }, { a, h: 1.05 }, { a, h: 0.78, d: [-0.2, 0, 0] }, { a, h: 0.78, d: [0.2, 0, 0] }];
/** Camera key. */
export const K = (t, fit, o = {}) => ({ t: r2(t), fit, ...o });

// ---------- the home (positions measured in the episode-18 direction) ----------
export const ROOM = (style, mood) => ({ type: 'room', style, pos: [0, 0, 0], ...(mood ? { mood } : {}) });
export const SOFA = [-0.6, 0, -3.25];
export const SOFA_BOX = [[-1.5, 0.9, -3.4], [0.3, 0.9, -3.4], [-1.5, 0.05, -2.95], [0.3, 0.05, -2.95]];
export const SEATS_SOFA = { type: 'seats', pos: SOFA, seats: { a: { pos: [-0.4, 0.42, 0.31] }, b: { pos: [0.46, 0.42, 0.42] } } };
export const TV = (on, more = {}) => ({ type: 'tv', pos: [3.55, 0, -0.55], rot_y: -1.27, ...(on != null ? { on: { at: r2(on) } } : {}), ...more });
export const TV_SCREEN = [3.5, 0.95, -0.53];
export const TV_BOX = [[3.75, 1.35, -1.25], [3.4, 0.05, 0.15], [3.35, 1.35, 0.15]];
export const BED = [-1.4, 0, -2.6];
export const BED_BOX = [[-2.2, 0.95, -2.6], [-0.65, 0.3, -2.4], [-2.2, 0.05, -2.2], [-0.65, 0.05, -2.2]];
export const NIGHT = { type: 'nightstand', pos: [-2.65, 0, -3.45], lit: true };
export const LIE = { type: 'seats', pos: BED, seats: { lie: { pos: [0.12, 0.48, 0], rot: [-Math.PI / 2, Math.PI / 2, 0] } } };
export const BLANKET = { type: 'blanket', pos: [BED[0] + 0.42, 0.44, BED[2]], rot_y: Math.PI / 2, w: 0.85, l: 0.72, hem: 0.018, color: '#B79CFF', bump: 0.25, cover: { at: 0.6, dur: 2.0 } };
export const FAN = (on, more = {}) => ({ type: 'fan', pos: [2.8, 0, -0.6], rot_y: -1.1, height: 1.15, ...(on != null ? { on: { at: r2(on) } } : {}), ...more });
export const FAN_HEAD = [2.8, 1.15, -0.6];
export const FAN_BOX = [[2.8, 1.55, -0.6], [3.05, 0.05, -0.3], [2.5, 0.05, -0.9]];
export const FRIDGE = (open, more = {}) => ({ type: 'fridge', pos: [1.65, 0, -3.42], rot_y: 0, ...(open ? { open } : {}), ...more });
export const DOOR = (at, close) => ({ at: r2(at), dur: 0.9, ...(close != null ? { close: r2(close) } : {}) });
export const FRIDGE_BOX = [[1.2, 1.82, -3.1], [2.15, 0.05, -3.1], [2.1, 1.2, -2.3]];
export const CUP = (cradle, more = {}) => ({ type: 'cup', pos: [0.45, 0.9, -3.42], size: 1.25, ...(cradle ? { cradle } : {}), ...more });
