// Sets the dashboard's publish password. Run it yourself in your own terminal: node tools/dashboard/set-password.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { Writable } from 'node:stream';

if (!process.stdin.isTTY) { console.log('Run this in your own terminal window.'); process.exit(1); }
let hide = false;
const out = new Writable({ write(chunk, enc, cb) { if (!hide) process.stdout.write(chunk, enc); cb(); } });
const rl = readline.createInterface({ input: process.stdin, output: out, terminal: true });
const ask = (q) => new Promise((done) => { hide = false; rl.question(q, (a) => { process.stdout.write('\n'); done(a); }); hide = true; });

const first = await ask('New publish password: '), second = await ask('Type it again: ');
rl.close();
if (!first || first !== second) { console.log('They do not match. Nothing changed.'); process.exit(1); }
const salt = crypto.randomBytes(16).toString('hex');
const file = path.join(os.homedir(), '.bunny-meadow', 'publish-password.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify({ salt, hash: crypto.scryptSync(first, salt, 32).toString('hex') }), { mode: 0o600 });
console.log('Publish password changed. No restart needed.');
