// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import node from '@astrojs/node';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        'preline/variants.css': join(__dirname, 'node_modules/preline/variants.css'),
      },
    },
  },
  output: 'server',
  adapter: node({
    mode: 'standalone',
  }),
});
