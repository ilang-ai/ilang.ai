import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// The Hugo blog (public/blog/, built by CI) is not an Astro page. It links /assets/site.css, which this writes at the
// end of every build from the same sources the Astro shell uses: the tokens of global.css, the fonts, legacy.css,
// and the nav and footer styles of the two components. One source, two outputs; nothing to keep in step by hand.
const FONTS = [
  ['Geist Variable', 'geist', 'geist'], ['Geist Mono Variable', 'geist-mono', 'geist-mono'], ['STIX Two Text Variable', 'stix-two-text', 'stix-two-text'],
];
const RANGES = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
};
function blogCss() {
  return { name: 'ilang-blog-css', hooks: { 'astro:build:done': ({ dir }) => {
    const out = fileURLToPath(dir);
    const fontsDir = join(out, 'assets', 'fonts'); mkdirSync(fontsDir, { recursive: true });
    const faces = [];
    for (const [family, pkg, file] of FONTS) for (const style of ['normal', 'italic']) for (const range of ['latin', 'latin-ext']) {
      const name = `${file}-${range}-wght-${style}.woff2`;
      copyFileSync(join('node_modules', '@fontsource-variable', pkg, 'files', name), join(fontsDir, name));
      faces.push(`@font-face{font-family:"${family}";font-style:${style};font-display:swap;font-weight:100 900;src:url(/assets/fonts/${name}) format("woff2-variations");unicode-range:${RANGES[range]}}`);
    }
    const g = readFileSync('src/styles/global.css', 'utf8');
    const theme = g.match(/@theme \{([\s\S]*?)\n\}/)[1].split('\n').filter((l) => l.trim() && !l.includes('--color-*')).join('\n');
    const rest = g.slice(g.indexOf(':root {'));
    const style = (f) => readFileSync(f, 'utf8').match(/<style is:global>([\s\S]*?)<\/style>/)[1];
    const css = ['/* ilang.ai v5: written by the Astro build for the pages Astro does not build (the blog). Edit src/styles and the components, not this. */',
      faces.join('\n'), ':root {' + theme + '\n}', rest, readFileSync('src/styles/legacy.css', 'utf8'), readFileSync('src/styles/home.css', 'utf8'),
      style('src/components/Navigation.astro'), style('src/components/Footer.astro')].join('\n');
    writeFileSync(join(out, 'assets', 'site.css'), css);
  } } };
}

// ilang.ai (2026-12-12): Astro builds the pages; everything under public/ is served as it is, at the same paths as
// before. build.format "preserve" keeps every address exactly: /about/index.html, /privacy.html, /404.html.
export default defineConfig({
  site: 'https://ilang.ai',
  trailingSlash: 'ignore',
  compressHTML: false,
  build: { format: 'preserve', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
  integrations: [blogCss()],
});
