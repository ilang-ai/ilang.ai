import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// ilang.ai (2026-12-12): Astro builds the pages; everything under public/ is served as it is, at the same paths as
// before. build.format "preserve" keeps every address exactly: /about/index.html, /privacy.html, /404.html.
export default defineConfig({
  site: 'https://ilang.ai',
  trailingSlash: 'ignore',
  compressHTML: false,
  build: { format: 'preserve', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
