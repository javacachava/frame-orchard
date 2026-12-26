import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const site = process.env.FRAME_ORCHARD_SITE || undefined;
if (site) {
  const url = new URL(site);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('FRAME_ORCHARD_SITE must be an absolute HTTP(S) origin without credentials or a path.');
  }
}
export default defineConfig({
  site,
  base: process.env.DEMO_BASE || '/',
  integrations: [react(), ...(site ? [sitemap()] : [])],
  devToolbar: { enabled: false },
});
