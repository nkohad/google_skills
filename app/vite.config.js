import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base so the build works from GitHub Pages, a subfolder, or file://
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', emptyOutDir: true },
});
