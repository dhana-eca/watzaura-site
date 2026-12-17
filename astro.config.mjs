// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// Every page is prerendered to static HTML at build time. Two routes run on the
// server (`prerender = false`), which is why the Node adapter is present: the
// redirects to arenzo.app (src/pages/[...path].ts) and /api/waitlist/digest. See README → Deployment.
export default defineConfig({
  // Canonical host is www. The apex redirects to it at Render's edge, so every
  // canonical URL, sitemap entry and OG url below is written with www.
  site: 'https://www.watzaura.com',
  output: 'static',
  // Nothing is uploaded here, so a large request is never a real one.
  adapter: node({ mode: 'standalone', bodySizeLimit: 64 * 1024 }),
  trailingSlash: 'never',
  // Astro 7 drops the space between neighbouring inline tags by default, which
  // joins words on our pages ("OverviewOne record"). `true` keeps them apart.
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/early-access/thanks'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // The browsers the sites have always been built for. Vite 8 assumes newer
    // ones, and then drops what iPhones before iOS 18 need for the header blur
    // and Safari before 16.4 needs for every wider-screen layout.
    build: { target: ['chrome87', 'edge88', 'firefox78', 'safari14'] },
  },
  build: {
    inlineStylesheets: 'always', // one round trip fewer; the sheet is small once compressed
  },
  security: {
    // Astro rejects cross-site form posts (CSRF). For that
    // check to see the real host behind Render's proxy, and for Astro.url to be
    // right, the hosts the site is served on must be listed here.
    checkOrigin: true,
    allowedDomains: [
      { hostname: 'www.watzaura.com' },
      // The apex is kept here so a request that reaches the app directly (not
      // via the edge redirect) is still trusted rather than 403'd.
      { hostname: 'watzaura.com' },
      { hostname: '**.onrender.com' },
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
    ],
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
