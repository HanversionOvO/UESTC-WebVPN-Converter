import { crx } from '@crxjs/vite-plugin';
import manifest from './src/manifest.json';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [crx({ manifest })],
  build: {
    sourcemap: false,
  },
});
