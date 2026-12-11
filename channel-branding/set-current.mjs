// Make one season the live set: copies its banner + profile into CURRENT/ and logs it in HISTORY.md.
// usage: node channel-branding/set-current.mjs <season-folder-name>     (no argument: list the seasons)
// Nothing is deleted: every season keeps its own files, CURRENT is only a copy. This does NOT upload to YouTube.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const isDir = (d) => fs.statSync(path.join(HERE, 'seasons', d)).isDirectory();
const hasBanner = (d) => fs.readdirSync(path.join(HERE, 'seasons', d)).some((f) => /^banner/.test(f));
// a season folder is either one design (has banner-*.png) or holds several options in sub-folders (listed as season/option)
const seasons = fs.readdirSync(path.join(HERE, 'seasons')).filter(isDir).sort().flatMap((d) => hasBanner(d) ? [d] : fs.readdirSync(path.join(HERE, 'seasons', d)).filter((o) => isDir(path.join(d, o))).sort().map((o) => `${d}/${o}`));
const want = process.argv[2];
if (!want) { console.log('Seasons:\n' + seasons.map((s) => '  ' + s).join('\n')); process.exit(0); }
const name = seasons.find((s) => s === want) || seasons.find((s) => s.includes(want));
if (!name) { console.error(`No season matches "${want}". Run without an argument to list them.`); process.exit(2); }
const dir = path.join(HERE, 'seasons', name), cur = path.join(HERE, 'CURRENT');
for (const f of fs.readdirSync(cur)) if (f !== 'WHICH.txt') fs.rmSync(path.join(cur, f));
for (const f of fs.readdirSync(dir)) {
  if (/^banner/.test(f)) fs.copyFileSync(path.join(dir, f), path.join(cur, 'banner.png'));
  else if (/^profile-3d/.test(f)) fs.copyFileSync(path.join(dir, f), path.join(cur, 'profile.png'));
  else if (/^profile-2d/.test(f) && !fs.existsSync(path.join(cur, 'profile.png'))) fs.copyFileSync(path.join(dir, f), path.join(cur, 'profile.png'));
}
const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
fs.writeFileSync(path.join(cur, 'WHICH.txt'), `Live set: ${name}\nSet on: ${now}\nFiles: banner.png (2560x1440), profile.png\n`);
fs.appendFileSync(path.join(HERE, 'HISTORY.md'), `| ${now} | ${name} |\n`);
console.log(`CURRENT is now: ${name}`);
