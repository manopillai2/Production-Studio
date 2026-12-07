import { defineConfig } from '../../../../client/node_modules/vite/dist/node/index.js';
import react from '../../../../client/node_modules/@vitejs/plugin-react/dist/index.js';
export default defineConfig({ root: 'C:/Users/manop/Desktop/Projects/Bunny Meadow/client', plugins: [react()], server: { port: 5174, strictPort: true, hmr: false, watch: null, proxy: { '/api': 'http://localhost:5175', '/media': 'http://localhost:5175' } } });
