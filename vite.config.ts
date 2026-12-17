import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'web',
  plugins: [react(), tailwindcss()],
  server: { port: 5182, strictPort: true },
  build: { outDir: '../dist', emptyOutDir: true },
});
