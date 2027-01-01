import { defineConfig } from 'vite';

// KENEJI_BETA=1 builds the public page: only the arena, with every information panel hidden.
const beta = process.env.KENEJI_BETA === '1';

export default defineConfig({
  base: './',
  plugins: beta ? [{
    name: 'beta-layout',
    transformIndexHtml: html => html.replace('<html ', '<html data-beta ')
      .replace(/<title>.*?<\/title>/, '<title>Keneji · Beta</title>'),
  }] : [],
});
