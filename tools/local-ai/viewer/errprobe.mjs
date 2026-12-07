import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { CHROME, GL_ARGS } from '../../browser-path.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '..'); const three = path.resolve(here, '../../../client/node_modules/three');
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/engine/') ? path.join(root, '../../client/src/engine', u.slice(8)) : u.startsWith('/three/') ? path.join(three, u.slice(7)) : u === '/' ? path.join(here, process.env.PAGE || 'rigview.html') : path.join(root, u); console.log('REQ', u, f.slice(-40)); fs.readFile(f, (e, d) => { if (e) { console.log('404', u); s.writeHead(404).end(); return; } s.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }).end(d); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r)); const port = srv.address().port;
const dbg = 9300 + Math.floor(Math.random() * 400); const prof = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'err-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${prof}`, ...GL_ARGS, 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }));
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description?.slice(0, 400)); if (d.method === 'Runtime.consoleAPICalled') console.log('LOG', d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); });
send('Runtime.enable'); send('Page.enable'); send('Page.navigate', { url: `http://127.0.0.1:${port}/?file=${process.argv[2]}&t=0.25&view=side` });
await new Promise((r) => setTimeout(r, 20000)); ws.close(); proc.kill(); srv.close();
