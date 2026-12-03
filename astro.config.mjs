// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // The live address. Used for the canonical link, link previews and sitemap.
  site: 'https://hearts.downtownindependence.com',
  output: 'static',
  integrations: [
    sitemap({
      // The private order checker (phase 2) never goes in the sitemap.
      filter: (page) => !page.includes('/checker'),
    }),
  ],
});
