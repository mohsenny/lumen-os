import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// BASE_PATH serves the build from a subpath, for example /lumen-os/ on GitHub Pages.
export default defineConfig({ base: process.env.BASE_PATH || '/', plugins: [react()], server: { host: '127.0.0.1', port: 5300, strictPort: true } });
