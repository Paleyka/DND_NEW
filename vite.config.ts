import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:single` produces one self-contained HTML file (dist-single/index.html)
export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  base: './',
  // local development: `node server/translate/server.mjs` answers /api/* (the Lexicon's translation proxy)
  server: { proxy: { '/api': { target: 'http://localhost:8787', rewrite: (p: string) => p.replace(/^\/api/, '') } } },
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  test: { globals: true, environment: 'node', include: ['tests/**/*.test.ts'], exclude: ['tests/legacy/**', 'node_modules/**'] },
}));
