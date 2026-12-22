// Playlist manager for the Bunny Meadow YouTube channel. Uses the same key and sign-in files as the dashboard integration
// (~/.bunny-meadow). Never changes videos, never deletes anything, never touches the channel homepage.
//   node tools/dashboard/playlists.mjs list                 read every playlist on the channel (needs the existing read permission)
//   node tools/dashboard/playlists.mjs plan                 DRY RUN: show what would be created/changed (default, writes nothing)
//   node tools/dashboard/playlists.mjs apply                apply tools/dashboard/playlist-plan.json (needs the 'youtube' permission: run Connect YouTube once)
//   node tools/dashboard/playlists.mjs verify               re-read from YouTube and check name, id, visibility, membership, order, duplicates
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = path.join(os.homedir(), '.bunny-meadow');
const CLIENT = path.join(HOME, 'youtube-client.json');
const TOKEN = path.join(HOME, 'youtube-token.json');
const PLAN = path.join(path.dirname(fileURLToPath(import.meta.url)), 'playlist-plan.json');
const LOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../logs/playlists-bunny-meadow.log');
const API = 'https://www.googleapis.com/youtube/v3/';
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const log = (m) => { fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.appendFileSync(LOG, new Date().toISOString() + ' ' + m + '\n'); };

async function accessToken() {
  const t = readJson(TOKEN);
  if (t.expires_at > Date.now() + 60000) return t.access_token;
  const j = readJson(CLIENT), c = j.installed || j.web;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: c.client_id, client_secret: c.client_secret, grant_type: 'refresh_token', refresh_token: t.refresh_token }) });
  const b = await r.json();
  if (!r.ok) throw new Error('The YouTube sign-in expired. Click Connect YouTube in the dashboard again. (' + (b.error_description || b.error) + ')');
  fs.writeFileSync(TOKEN, JSON.stringify({ ...t, access_token: b.access_token, expires_at: Date.now() + b.expires_in * 1000 }, null, 1), { mode: 0o600 });
  return b.access_token;
}
async function call(method, resource, query, body) {
  const url = API + resource + '?' + new URLSearchParams(query);
  const r = await fetch(url, { method, headers: { authorization: 'Bearer ' + await accessToken(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = j.error?.message || 'YouTube error ' + r.status;
    const e = new Error(r.status === 403 && /scope|permission/i.test(msg + JSON.stringify(j.error?.errors || '')) ? 'MISSING PERMISSION: ' + msg + ' -> restart the dashboard, click Connect YouTube once to grant playlist access, then retry.' : msg);
    e.status = r.status; throw e;
  }
  return j;
}
async function all(resource, query) {
  const out = []; let pageToken;
  do { const j = await call('GET', resource, { ...query, maxResults: 50, ...(pageToken ? { pageToken } : {}) }); out.push(...(j.items || [])); pageToken = j.nextPageToken; } while (pageToken);
  return out;
}
const url = (id) => 'https://www.youtube.com/playlist?list=' + id;

async function channelInfo() {
  const j = await call('GET', 'channels', { part: 'snippet', mine: 'true' });
  const c = j.items?.[0]; if (!c) throw new Error('No channel on this sign-in.');
  return { id: c.id, title: c.snippet.title };
}
const myPlaylists = () => all('playlists', { part: 'snippet,status,contentDetails', mine: 'true' });
const itemsOf = (id) => all('playlistItems', { part: 'snippet,contentDetails,status', playlistId: id });
async function videoStates(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await call('GET', 'videos', { part: 'status,snippet', id: ids.slice(i, i + 50).join(',') });
    for (const v of j.items || []) out[v.id] = { privacy: v.status.privacyStatus, title: v.snippet.title };
  }
  return out;
}

function resolve(plan, pl) { return pl.songs.map((s) => { const id = plan.songs[s]; if (!id) throw new Error('No video id for ' + s); return { song: s, id }; }); }
const norm = (s) => String(s || '').trim().toLowerCase();

function findExisting(pl, lists) {
  if (pl.playlistId) return lists.filter((p) => p.id === pl.playlistId);
  const hits = lists.filter((p) => pl.findTitles.some((t) => norm(t) === norm(p.snippet.title)));
  return hits;
}

async function main() {
  const cmd = process.argv[2] || 'plan';
  const plan = readJson(PLAN);
  const ch = await channelInfo();
  console.log('Channel:', ch.title, ch.id);
  const lists = await myPlaylists();

  if (cmd === 'list') {
    for (const p of lists) { const it = await itemsOf(p.id); console.log(`\n${p.id} | ${p.status.privacyStatus} | ${it.length} items | ${p.snippet.title}\n   ${url(p.id)}`); it.forEach((x, i) => console.log(`   ${String(i + 1).padStart(2)}. ${x.contentDetails.videoId} ${x.snippet.title}`)); }
    return;
  }

  // shared pre-checks: every video must be public
  const wanted = [...new Set(plan.playlists.flatMap((pl) => resolve(plan, pl).map((x) => x.id)))];
  const states = await videoStates(wanted);
  const notPublic = wanted.filter((id) => states[id]?.privacy !== 'public');
  if (notPublic.length) console.log('NOT PUBLIC / NOT FOUND (these will not be added):', notPublic.map((id) => id + ' ' + (states[id]?.privacy || 'missing')).join(', '));

  const results = [];
  for (const pl of plan.playlists) {
    if (process.argv[3] && process.argv[3] !== pl.key) continue;   // optional: apply one playlist only
    const want = resolve(plan, pl).filter((x) => states[x.id]?.privacy === 'public');
    const hits = findExisting(pl, lists);
    if (hits.length > 1) { console.log(`\n[${pl.key}] STOP: ${hits.length} playlists match (${hits.map((h) => h.id).join(', ')}). Resolve by hand; nothing done.`); results.push({ pl, status: 'ambiguous' }); continue; }
    let existing = hits[0];
    if (pl.mode === 'update' && !existing) { console.log(`\n[${pl.key}] STOP: expected an existing playlist (${pl.findTitles.join(' / ')}) but none found; not creating a new one (would duplicate).`); results.push({ pl, status: 'missing-existing' }); continue; }
    console.log(`\n[${pl.key}] ${existing ? 'UPDATE ' + existing.id : 'CREATE'} -> "${pl.title}" (${want.length} videos)`);
    let current = existing ? await itemsOf(existing.id) : [];
    const cur = current.map((x) => ({ item: x.id, id: x.contentDetails.videoId }));
    const dupes = cur.filter((x, i) => cur.findIndex((y) => y.id === x.id) !== i);
    if (dupes.length) console.log('   existing duplicate entries (not removed, report only):', dupes.map((d) => d.id).join(', '));
    const unexpected = cur.filter((x) => !want.some((w) => w.id === x.id));
    if (unexpected.length) console.log('   existing entries not in the plan (kept, placed after the planned songs):', unexpected.map((x) => x.id).join(', '));
    if (existing) {
      const s = existing.snippet;
      console.log(`   title: "${s.title}" -> "${pl.title}"`, norm(s.title) === norm(pl.title) ? '(same)' : '');
      console.log('   description:', pl.description === null ? 'preserved' : (s.description === pl.description ? '(same)' : 'replaced'));
      console.log('   visibility:', existing.status.privacyStatus, '-> public');
    }
    want.forEach((w, i) => console.log(`   ${String(i + 1).padStart(2)}. ${w.song} (${w.id})${cur.find((c) => c.id === w.id) ? '' : '  [add]'}`));
    if (cmd === 'plan') { results.push({ pl, status: 'planned' }); continue; }
    if (cmd !== 'apply') { if (cmd !== 'verify') throw new Error('Unknown command ' + cmd); continue; }

    // ---- apply
    if (!existing) {
      const j = await call('POST', 'playlists', { part: 'snippet,status' }, { snippet: { title: pl.title, description: pl.description || '', defaultLanguage: 'en' }, status: { privacyStatus: 'public' } });
      existing = j; log(`created playlist ${j.id} "${pl.title}"`); console.log('   created', j.id);
      lists.push(j);
    } else {
      const s = existing.snippet;
      const desc = pl.description === null ? (s.description || '') : pl.description;
      if (norm(s.title) !== norm(pl.title) || desc !== (s.description || '') || existing.status.privacyStatus !== 'public') {
        await call('PUT', 'playlists', { part: 'snippet,status' }, { id: existing.id, snippet: { title: pl.title, description: desc, defaultLanguage: s.defaultLanguage || 'en' }, status: { privacyStatus: 'public' } });
        log(`updated playlist ${existing.id} -> "${pl.title}"`); console.log('   playlist details updated');
      }
    }
    // order: place each wanted video at position i (move if present, insert if absent); unexpected items stay after
    const sim = cur.slice();
    for (let i = 0; i < want.length; i++) {
      const w = want[i];
      if (sim[i]?.id === w.id) continue;
      const j = sim.findIndex((x, k) => k > i && x.id === w.id);
      const resourceId = { kind: 'youtube#video', videoId: w.id };
      if (j >= 0) {
        await call('PUT', 'playlistItems', { part: 'snippet' }, { id: sim[j].item, snippet: { playlistId: existing.id, resourceId, position: i } });
        sim.splice(i, 0, sim.splice(j, 1)[0]); log(`moved ${w.id} to ${i} in ${existing.id}`);
      } else {
        const r = await call('POST', 'playlistItems', { part: 'snippet' }, { snippet: { playlistId: existing.id, resourceId, ...(i < sim.length ? { position: i } : {}) } });   // appending needs no position
        sim.splice(i, 0, { item: r.id, id: w.id }); log(`added ${w.id} at ${i} in ${existing.id}`);
      }
      console.log(`   ${String(i + 1).padStart(2)}. ${w.song} ok`);
    }
    results.push({ pl, status: 'applied', id: existing.id });
  }

  if (cmd === 'plan') { console.log('\nDry run only. Nothing was changed.'); return; }
  if (cmd === 'apply') console.log('\nApplied. Now run: node tools/dashboard/playlists.mjs verify');

  // ---- verify (always after apply, or on its own)
  if (cmd === 'apply' || cmd === 'verify') {
    const fresh = await myPlaylists();
    const rows = []; let bad = 0;
    for (const pl of plan.playlists) {
      const hits = findExisting(pl.playlistId ? { playlistId: pl.playlistId } : { findTitles: [pl.title] }, fresh);
      const row = { key: pl.key, title: pl.title, id: '-', url: '-', visibility: '-', count: 0, status: '' };
      if (hits.length !== 1) { row.status = hits.length ? 'FAIL duplicate playlists ' + hits.map((h) => h.id).join(',') : 'FAIL not found'; bad++; rows.push(row); continue; }
      const p = hits[0], it = await itemsOf(p.id), ids = it.map((x) => x.contentDetails.videoId);
      const want = resolve(plan, pl).filter((x) => states[x.id]?.privacy === 'public').map((x) => x.id);
      const dupes = ids.filter((x, i) => ids.indexOf(x) !== i), extra = ids.filter((x) => !want.includes(x));
      const orderOk = want.every((id, i) => ids[i] === id);
      const problems = [];
      if (p.status.privacyStatus !== 'public') problems.push('visibility ' + p.status.privacyStatus);
      if (!orderOk) problems.push('order/membership differs');
      if (dupes.length) problems.push('duplicates ' + dupes.join(','));
      if (pl.description !== null && p.snippet.description !== pl.description) problems.push('description differs');
      if (extra.length) problems.push('unexpected entries kept: ' + extra.join(','));
      Object.assign(row, { id: p.id, url: url(p.id), visibility: p.status.privacyStatus, count: ids.length, status: problems.length ? (problems.every((x) => x.startsWith('unexpected')) ? 'OK with note: ' : 'FAIL ') + problems.join('; ') : 'VERIFIED' });
      if (/^FAIL/.test(row.status)) bad++;
      rows.push(row);
    }
    console.log('\n| Playlist | ID | Visibility | Videos | Status | URL |\n|---|---|---|---|---|---|');
    rows.forEach((r) => console.log(`| ${r.title} | ${r.id} | ${r.visibility} | ${r.count} | ${r.status} | ${r.url} |`));
    process.exitCode = bad ? 1 : 0;
  }
}
main().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
