import { defineConfig } from 'vite';

export default defineConfig({
  // Relative URLs work both on GitHub Pages (/namma-metro-drive/) and inside the Android WebView.
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
});
