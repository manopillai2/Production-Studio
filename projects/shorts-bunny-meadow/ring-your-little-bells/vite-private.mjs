// Private dev server for the ep 43 Shorts: web :5197 -> API :5196 (storage-ep41), so shared ports 5173/5175 are left alone.
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const client = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../client');
const { createServer } = await import(pathToFileURL(path.join(client, 'node_modules/vite/dist/node/index.js')).href);
process.chdir(client);
const api = 'http://localhost:5196';
const s = await createServer({ root: client, configFile: path.join(client, 'vite.config.js'), cacheDir: path.join(client, 'node_modules/.vite-ep43'), server: { port: 5197, strictPort: true, proxy: { '/api': api, '/media': api } } });
await s.listen(); console.log('private web :5197 -> API :5196');
