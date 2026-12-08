// Local checkpoint of everything git does not protect, verified by SHA-256.
// usage: node tools/studio/backup.mjs [destinationRoot]      create (default: ../Bunny Meadow Backups)
//        node tools/studio/backup.mjs --verify <folder>      re-check an existing checkpoint
// Read-only on the studio: databases are opened read-only and snapshotted with VACUUM INTO.
// API key files (secrets*.json, .env*) are NOT copied; re-enter keys after a restore.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FOLDERS = ['storage', 'storage-ep41', 'backup-from-old-laptop', 'assets', 'projects'];

const sha = (file) => {
  const hash = crypto.createHash('sha256');
  const buf = Buffer.alloc(1 << 20);
  const fd = fs.openSync(file, 'r');
  for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) hash.update(buf.subarray(0, n));
  fs.closeSync(fd);
  return hash.digest('hex');
};
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : e.isFile() ? [path.join(dir, e.name)] : []);

function verify(dest) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dest, 'manifest.json'), 'utf8'));
  const bad = manifest.files.filter((f) => {
    const p = path.join(dest, f.path);
    return !fs.existsSync(p) || sha(p) !== f.sha256;
  });
  console.log(`verified ${manifest.files.length - bad.length}/${manifest.files.length} files`);
  for (const f of bad.slice(0, 20)) console.log('  BAD', f.path);
  return bad.length === 0;
}

if (process.argv[2] === '--verify') process.exit(verify(path.resolve(process.argv[3])) ? 0 : 1);

const destRoot = path.resolve(process.argv[2] || path.join(ROOT, '..', 'Bunny Meadow Backups'));
if (destRoot.startsWith(ROOT + path.sep)) throw new Error('destination must be outside the project');
const dest = path.join(destRoot, new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-'));
fs.mkdirSync(dest, { recursive: true });

const files = [];
const changedDuringCopy = [];
for (const folder of FOLDERS) {
  const src = path.join(ROOT, folder);
  if (!fs.existsSync(src)) continue;
  for (const file of walk(src)) {
    const rel = path.relative(ROOT, file).replaceAll('\\', '/');
    if (/\.sqlite-(wal|shm)$/.test(rel)) continue; // covered by the snapshots below
    if (/(^|\/)(secrets[^/]*\.json|\.env[^/]*)$/i.test(rel)) continue; // credentials are never duplicated
    const to = path.join(dest, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(file, to);
    const sha256 = sha(to);
    if (sha(file) !== sha256) changedDuringCopy.push(rel);
    files.push({ path: rel, sha256, bytes: fs.statSync(to).size });
  }
}

// A plain file copy of a live WAL database can miss recent writes, so snapshot each one too.
const databases = [];
for (const f of files.filter((x) => x.path.endsWith('.sqlite'))) {
  const rel = `db-snapshots/${f.path}`;
  const to = path.join(dest, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try {
    const db = new DatabaseSync(path.join(ROOT, f.path), { readOnly: true });
    db.exec(`VACUUM INTO '${to.replaceAll("'", "''")}'`);
    db.close();
    const snap = new DatabaseSync(to, { readOnly: true });
    const integrity = Object.values(snap.prepare('PRAGMA integrity_check').get())[0];
    const count = (t) => { try { return snap.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n; } catch { return null; } };
    databases.push({ path: f.path, integrity, episodes: count('episodes'), items: count('items'), meshy_calls: count('meshy_calls') });
    snap.close();
    files.push({ path: rel, sha256: sha(to), bytes: fs.statSync(to).size });
  } catch (error) {
    databases.push({ path: f.path, error: error.message });
  }
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
git('bundle', 'create', path.join(dest, 'repo.bundle'), '--all');
git('bundle', 'verify', path.join(dest, 'repo.bundle'));
files.push({ path: 'repo.bundle', sha256: sha(path.join(dest, 'repo.bundle')), bytes: fs.statSync(path.join(dest, 'repo.bundle')).size });

fs.writeFileSync(path.join(dest, 'manifest.json'), JSON.stringify({
  created: new Date().toISOString(), head: git('rev-parse', 'HEAD'), branch: git('branch', '--show-current'),
  gitStatus: git('status', '--porcelain').split('\n'), changedDuringCopy, databases, files,
}, null, 1));

console.log('checkpoint:', dest);
console.log('files:', files.length, '| GB:', (files.reduce((s, f) => s + f.bytes, 0) / 1e9).toFixed(2));
console.table(databases);
if (changedDuringCopy.length) console.log('changed while copying (use db-snapshots for databases):', changedDuringCopy);
process.exit(verify(dest) ? 0 : 1);
