// YouTube connect + upload for the dashboard. Uploads are PRIVATE and made for kids, and need a click and the publish password.
// Key and sign-in token live in ~/.bunny-meadow (outside OneDrive and the project).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import https from 'node:https';
import { filmPacks } from './films.mjs';
import { reconcile } from './yt-sync.mjs';
import { filmResolver } from './catalog.mjs';

const HOME = path.join(os.homedir(), '.bunny-meadow');
const CLIENT = path.join(HOME, 'youtube-client.json');
const TOKEN = path.join(HOME, 'youtube-token.json');
// 'youtube' (manage playlists) added 20 Dec 2026 for tools/dashboard/playlists.mjs; upload and read permissions are unchanged.
const SCOPES = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube';

const readJson = (f, fallback = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; } };
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 1), { mode: 0o600 }); };
const client = () => { const j = readJson(CLIENT); return j?.installed || j?.web || null; };

export function makeYoutube(root, port) {
  const SHORTS = path.join(root, 'storage/media/shorts');
  const DONE = path.join(root, 'logs/shorts-bunny-meadow/youtube-uploads.json');
  const redirect = `http://127.0.0.1:${port}/oauth/callback`;
  const hosts = [`localhost:${port}`, `127.0.0.1:${port}`];
  const pending = new Map(); // state -> PKCE verifier
  const jobs = {};           // folder -> { state, message }
  let channel = null;
  let fails = 0, lockedUntil = 0;

  // Every upload needs the publish password; only its salted hash is stored. Returns an error message, or '' when correct.
  function checkPassword(sent) {
    const saved = readJson(path.join(HOME, 'publish-password.json'));
    if (!saved) return 'No publish password is set, so uploading is off.';
    if (Date.now() < lockedUntil) return 'Too many wrong passwords. Wait a minute.';
    let given = '';
    try { given = decodeURIComponent(String(sent || '')); } catch {}
    if (crypto.timingSafeEqual(crypto.scryptSync(given, saved.salt, 32), Buffer.from(saved.hash, 'hex'))) { fails = 0; return ''; }
    if (++fails >= 5) { fails = 0; lockedUntil = Date.now() + 60000; }
    return 'Wrong password.';
  }

  async function tokenRequest(params) {
    const c = client();
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: c.client_id, client_secret: c.client_secret, ...params }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error_description || j.error || 'Google sign-in failed');
    return j;
  }
  async function accessToken() {
    const t = readJson(TOKEN);
    if (!t) throw new Error('Not connected. Click Connect YouTube.');
    if (t.expires_at > Date.now() + 60000) return t.access_token;
    const j = await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh_token })
      .catch(() => { fs.rmSync(TOKEN, { force: true }); channel = null; throw new Error('The YouTube sign-in expired. Click Connect YouTube again.'); });
    writeJson(TOKEN, { ...t, access_token: j.access_token, expires_at: Date.now() + j.expires_in * 1000 });
    return j.access_token;
  }
  async function api(url, options = {}) {
    const r = await fetch(url, { ...options, headers: { authorization: 'Bearer ' + await accessToken(), ...options.headers } });
    if (!r.ok) { const j = await r.json().catch(() => null); throw new Error(j?.error?.message || 'YouTube error ' + r.status); }
    return r;
  }
  async function channelName() {
    if (channel) return channel;
    const j = await (await api('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true')).json();
    return (channel = j.items?.[0]?.snippet?.title || null);
  }

  // Shorts the register already marks as uploaded, as "rhymename|number", so they are never sent twice.
  const key = (rhyme, n) => rhyme.toLowerCase().replace(/[^a-z0-9]/g, '') + '|' + Number(n);
  function published() {
    let text = '';
    try { text = fs.readFileSync(path.join(root, 'registry/RHYME-STATUS.md'), 'utf8'); } catch {}
    return text.split(/\r?\n/).map((l) => l.split('|').map((c) => c.trim()))
      .filter((c) => /^S\d+$/.test(c[1] || '') && /^(uploaded|completed)$/i.test(c[6] || ''))
      .map((c) => { const m = c[2].match(/^(.*?):\s*Short\s+(\d+)/i); return m && key(m[1], m[2]); }).filter(Boolean);
  }
  const isPublished = (folder) => { const m = String(folder).match(/([^/]+)\/Short (\d+) - [^/]*$/); return !!m && published().includes(filmResolver(root)(m[1]) + '|' + Number(m[2])); };

  function readNotes(file) {
    const blocks = {}; let key = null;
    for (const line of fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const head = line.match(/^(TITLE|DESCRIPTION|TAGS|BEFORE PUBLISHING)\b/);
      if (head) { key = head[1]; blocks[key] = []; } else if (key && !/^[-=]{5,}\s*$/.test(line)) blocks[key].push(line);
    }
    const text = (k) => (blocks[k] || []).join('\n').trim();
    return { title: text('TITLE'), description: text('DESCRIPTION'), tags: text('TAGS').split(/\n\s*\n/)[0].replace(/\n/g, ' ').split(',').map((t) => t.trim()).filter(Boolean) };
  }

  // Compare the channel with the register and tracker (and bring those up to date). Cached for 5 minutes.
  let report = null, running = null, lastError = '';
  async function channelVideos() {
    const get = async (q) => (await api('https://www.googleapis.com/youtube/v3/' + q)).json();
    const playlist = (await get('channels?part=contentDetails&mine=true')).items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!playlist) throw new Error('Could not find the channel uploads.');
    const ids = [], list = [];
    let page = '';
    do {
      const j = await get('playlistItems?part=contentDetails&maxResults=50&playlistId=' + playlist + page);
      ids.push(...j.items.map((i) => i.contentDetails.videoId));
      page = j.nextPageToken ? '&pageToken=' + j.nextPageToken : '';
    } while (page);
    for (let i = 0; i < ids.length; i += 50) {
      const j = await get('videos?part=snippet,status,contentDetails&id=' + ids.slice(i, i + 50).join(','));
      list.push(...j.items.map((v) => {
        const d = v.contentDetails.duration.match(/(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        return { id: v.id, title: v.snippet.title, publishedAt: v.snippet.publishedAt, privacy: v.status.privacyStatus, publishAt: v.status.publishAt || '',
          kids: !!v.status.madeForKids, seconds: (+d[1] || 0) * 3600 + (+d[2] || 0) * 60 + (+d[3] || 0) };
      }));
    }
    return list;
  }
  function sync(fresh) {
    if (!fresh && report && Date.now() - report.at < 300000) return Promise.resolve(report);
    return (running ||= channelVideos()
      .then((list) => { report = { at: Date.now(), ...reconcile(root, list, readNotes, true, filmPacks(root)) }; lastError = ''; return report; })
      .catch((e) => { lastError = e.message; throw e; })
      .finally(() => { running = null; }));
  }
  // Keep the register current even when no dashboard page is open.
  const background = () => { if (readJson(TOKEN)) sync(true).catch((e) => console.log('YouTube check failed: ' + e.message)); };
  setTimeout(background, 3000).unref();
  setInterval(background, 600000).unref();

  // Stop before anything goes to YouTube with missing or unfinished text.
  function checked(pack) {
    const { title, description, tags } = pack;
    if (!title || !description) throw new Error('Could not read the title or description in the upload notes.');
    if (title.length > 100 || tags.join(',').length > 500 || Buffer.byteLength(description) > 5000 || /[<>]/.test(title + description)) throw new Error('The title, description or tags are too long for YouTube, or contain < or >. Fix the upload notes.');
    if (/\bPASTE\b|\bTODO\b|\[[^\]]*(link|url)[^\]]*\]/i.test(description)) throw new Error('The description still has a placeholder (for example a missing link). Fix the upload notes.');
    return pack;
  }
  // Streamed with node:https so that a large film has no upload time limit, with progress for the page.
  const putFile = (url, file, size, token, job) => new Promise((resolve, reject) => {
    const req = https.request(url, { method: 'PUT', headers: { authorization: 'Bearer ' + token, 'content-type': 'video/mp4', 'content-length': size } }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => { try { const j = JSON.parse(body); res.statusCode < 300 ? resolve(j) : reject(new Error(j.error?.message || 'YouTube error ' + res.statusCode)); } catch { reject(new Error('YouTube error ' + res.statusCode)); } });
    });
    req.on('error', reject);
    let sent = 0;
    fs.createReadStream(file).on('data', (c) => { sent += c.length; job.message = `Uploading ${Math.round(size / 1e6)} MB… ${Math.floor(sent / size * 100)}%`; }).on('error', reject).pipe(req);
  });

  // The latest register and tracker updates made from YouTube data, newest first.
  const updates = () => { try { return fs.readFileSync(path.join(root, 'logs/shorts-bunny-meadow/youtube-register-changes.log'), 'utf8').trim().split('\n').slice(-10).reverse(); } catch { return []; } };

  // The upload folder written per Short: video + thumbnail + "upload details.txt".
  function readPack(folder) {
    const film = filmPacks(root)[folder];
    if (film) return checked(film);
    const dir = path.resolve(root, String(folder || ''));
    if (!dir.startsWith(SHORTS + path.sep) || !fs.existsSync(dir)) throw new Error('Unknown upload folder.');
    const files = fs.readdirSync(dir);
    const video = files.filter((f) => /\.mp4$/i.test(f) && !/share copy/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop();
    const notes = files.find((f) => /upload details\.txt$/i.test(f));
    if (!video || !notes) throw new Error('The folder needs a video and an upload details file.');
    const { title, description, tags } = readNotes(path.join(dir, notes));
    const thumb = files.find((f) => /thumbnail\.jpe?g$/i.test(f));
    return checked({ video: path.join(dir, video), thumb: thumb && path.join(dir, thumb), title, description, tags });
  }

  async function upload(folder, pack) {
    const job = jobs[folder];
    const size = fs.statSync(pack.video).size;
    const start = await api('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(size) },
      body: JSON.stringify({ snippet: { title: pack.title, description: pack.description, tags: pack.tags, categoryId: '10', defaultLanguage: 'en' },
        status: { privacyStatus: 'private', selfDeclaredMadeForKids: true } }),
    });
    job.message = `Uploading ${Math.round(size / 1e6)} MB…`;
    const sent = await putFile(start.headers.get('location'), pack.video, size, await accessToken(), job);
    let note = '';
    if (pack.thumb) {
      await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${sent.id}`, { method: 'POST', headers: { 'content-type': /png$/i.test(pack.thumb) ? 'image/png' : 'image/jpeg' }, body: fs.readFileSync(pack.thumb) })
        .catch((e) => { note = 'Thumbnail not set: ' + e.message; });
    }
    writeJson(DONE, { ...readJson(DONE, {}), [folder]: { id: sent.id, at: new Date().toISOString(), privacy: sent.status?.privacyStatus || '', note } });
    jobs[folder] = { state: 'done', message: note };
  }

  const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  const page = (res, text) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(`<meta charset="utf-8"><body style="font:18px system-ui;padding:40px"><p>${String(text).replace(/[<&]/g, ' ')}</p><p><a href="/#shorts">Back to the dashboard</a></p>`); };

  // Returns true when the request was a YouTube one.
  return Object.assign(function youtube(req, res) {
    const url = new URL(req.url, 'http://x');
    if (!url.pathname.startsWith('/api/youtube/') && url.pathname !== '/oauth/callback') return false;
    if (!hosts.includes(req.headers.host)) { send(res, 403, { error: 'Local use only.' }); return true; }
    (async () => {
      if (url.pathname === '/api/youtube/status') {
        const connected = !!readJson(TOKEN);
        let error = '';
        const name = connected ? await channelName().catch((e) => { error = e.message; return null; }) : null;
        const r = name ? await sync(url.searchParams.has('fresh')).catch((e) => { error = e.message; return null; }) : null;
        return send(res, 200, { onChannel: r?.onChannel || null, channelVideos: r?.videos ?? null, issues: r?.issues || [], changes: r?.changes || [], checkedAt: r?.at || null, configured: !!client(), connected: !!readJson(TOKEN), channel: name, error, jobs, uploads: readJson(DONE, {}), published: published(), films: r?.films || [], updates: updates(), compare: r?.compare || null });
      }
      if (url.pathname === '/api/youtube/connect') {
        if (!client()) return page(res, 'The key file is missing: ~/.bunny-meadow/youtube-client.json');
        const state = crypto.randomBytes(16).toString('hex'), verifier = crypto.randomBytes(48).toString('base64url');
        pending.set(state, verifier);
        const q = new URLSearchParams({ client_id: client().client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent',
          state, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' });
        res.writeHead(302, { location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q }); return res.end();
      }
      if (url.pathname === '/oauth/callback') {
        const verifier = pending.get(url.searchParams.get('state'));
        pending.delete(url.searchParams.get('state'));
        if (!verifier) return page(res, 'This sign-in link is out of date. Click Connect YouTube again.');
        if (!url.searchParams.get('code')) return page(res, 'Sign-in was cancelled.');
        const j = await tokenRequest({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: redirect, code_verifier: verifier });
        writeJson(TOKEN, { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000 });
        channel = null;
        return page(res, 'YouTube is connected: ' + (await channelName() || 'no channel found on this account'));
      }
      // The custom header stops other websites from triggering an upload.
      if (url.pathname === '/api/youtube/publish' && req.method === 'POST' && req.headers['x-bm'] === '1') {
        const folder = url.searchParams.get('folder');
        if (jobs[folder]?.state === 'uploading') return send(res, 409, { error: 'Already uploading.' });
        if (readJson(DONE, {})[folder]) return send(res, 409, { error: 'This Short was already uploaded.' });
        if (isPublished(folder)) return send(res, 409, { error: 'The register says this Short is already uploaded.' });
        const wrong = checkPassword(req.headers['x-bm-password']);
        if (wrong) return send(res, 401, { error: wrong });
        const pack = readPack(folder);
        if ((await sync(true)).onChannel[folder]) return send(res, 409, { error: 'This Short is already on your channel.' });
        jobs[folder] = { state: 'uploading', message: 'Starting…' };
        upload(folder, pack).catch((e) => { jobs[folder] = { state: 'failed', message: e.message }; });
        return send(res, 202, { ok: true, title: pack.title });
      }
      send(res, 404, { error: 'Not found.' });
    })().catch((e) => send(res, 500, { error: e.message }));
    return true;
  }, { state: () => ({ connected: !!readJson(TOKEN), at: report?.at || null, error: lastError }) });
}
