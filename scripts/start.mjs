// Starts the production build and adds the security headers to every response.
// This is what `npm start` runs on Render. Build first: npm run build
//
// Almost every page is a static file, served by the Node adapter before Astro's
// own middleware runs, and the adapter has no setting for extra headers. So they
// are set here, as each request arrives: pages, images, redirects, errors, API.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { startServer } = await import(new URL('../dist/server/entry.mjs', import.meta.url).href);

const HEADERS = {
  // Another site cannot show these pages inside its own (clickjacking).
  'X-Frame-Options': 'SAMEORIGIN',
  // Browsers use the type we send and do not guess.
  'X-Content-Type-Options': 'nosniff',
  // Other sites learn which site a visitor came from, not which page.
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Once visited, only ever over https. Browsers ignore it on plain http.
  'Strict-Transport-Security': 'max-age=31536000',
};

const { server, done } = startServer();
// Ahead of the adapter's own listener, so the headers are there before it answers.
server.server.prependListener('request', (_req, res) => {
  for (const [name, value] of Object.entries(HEADERS)) res.setHeader(name, value);
});
done.catch((err) => {
  console.error(err);
  process.exit(1);
});
