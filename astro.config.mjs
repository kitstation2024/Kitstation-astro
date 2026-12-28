// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { canonicalUrl, siteIdentity } from './src/data/seo/site.js';

export default defineConfig({
  site: siteIdentity.origin,
  output: 'server',
  security: {
    checkOrigin: false,
  },
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [tailwind(), sitemap({
    serialize(item) {
      return { ...item, url: canonicalUrl(item.url) };
    },
  })],
  adapter: vercel(),
});
