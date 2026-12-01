import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// iCloud keeps touching files in a synced folder (Desktop, Documents), and for a moment
// they can read as empty. Vite takes each touch for an edit and reloads the page, which
// can break it. This passes on only the events where a file's content really changed.
function ignoreCloudTouches() {
  const hash = file => {
    try {
      const data = readFileSync(file);
      return data.length ? createHash('sha1').update(data).digest('hex') : null;
    } catch { return null; }
  };
  return {
    name: 'ignore-cloud-touches',
    apply: 'serve',
    configureServer(server) {
      const { root } = server.config, seen = new Map();
      for (const f of globSync(['src/**/*.{js,jsx,css}', 'index.html', 'package.json', 'vite.config.js'], { cwd: root })) seen.set(`${root}/${f}`, hash(`${root}/${f}`));
      const emit = server.watcher.emit.bind(server.watcher);
      const last = new Map(); // the verdict on a file, shared by its 'change' and 'all' events
      server.watcher.emit = (event, ...args) => {
        const [kind, file] = event === 'all' ? args : [event, args[0]];
        if (kind !== 'change') return emit(event, ...args);
        const now = Date.now(), v = last.get(file);
        if (v && v.event !== event && now - v.at < 20) return v.pass ? emit(event, ...args) : false;
        const h = hash(file), pass = h !== null && h !== seen.get(file);
        if (pass) seen.set(file, h);
        last.set(file, { event, at: now, pass });
        return pass ? emit(event, ...args) : false;
      };
    },
  };
}

export default defineConfig({
  // Relative base so the build works from GitHub Pages, a subfolder, or file://
  base: './',
  plugins: [react(), ignoreCloudTouches()],
  build: { outDir: 'dist', emptyOutDir: true },
});
