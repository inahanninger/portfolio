import { defineConfig } from 'astro/config';

// configure-pages supplies these values on GitHub, including for a project URL.
// Locally, assume a root-level deployment on the eventual domain.
const url = new URL(process.env.PAGES_URL || 'https://inahanninger.com/');
export default defineConfig({
  site: url.origin,
  base: url.pathname,
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
});
