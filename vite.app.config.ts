import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const tokens = readFileSync(new URL('./app/src/tokens.css', import.meta.url), 'utf8');
const launchColor = tokens.match(/--bg:\s*(#[\da-f]{6});/i)?.[1];
if (!launchColor) throw new Error('Missing launch background token');

const buildId = process.env.CALENDAR_BUILD_ID ?? `local-${new Date().toISOString()}`;

export default defineConfig({
  root: fileURLToPath(new URL('./app', import.meta.url)),
  base: './',
  define: { __APP_BUILD__: JSON.stringify(buildId) },
  plugins: [
    react(),
    {
      // The engine is git-ignored and needs Rust to build; say so instead of failing silently in the UI.
      name: 'calendar-wasm-hint',
      configureServer() {
        if (!existsSync(new URL('./app/public/wasm/calendar_wasm.wasm', import.meta.url)))
          console.warn(
            '\n[calendar] Astronomy engine not built: solar terms and moon phases will show as unavailable.\n[calendar] Run `npm run wasm:build` (needs Rust with the wasm32-unknown-unknown target).\n',
          );
      },
    },
    {
      name: 'calendar-launch-color',
      transformIndexHtml: (html) => html.replace('__LAUNCH_COLOR__', launchColor),
    },
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/pwa',
      filename: 'sw.ts',
      injectRegister: false,
      registerType: 'prompt',
      manifest: {
        id: './',
        name: 'MY / SG Calendar',
        short_name: 'MY / SG',
        description: 'Gregorian and multicultural dates for Malaysia and Singapore',
        start_url: './',
        scope: './',
        display: 'standalone',
        lang: 'en',
        background_color: launchColor,
        theme_color: launchColor,
        icons: [
          { src: 'icons/calendar-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/calendar-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icons/calendar-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest,txt,wasm}'],
        globIgnores: ['data/**'],
      },
    }),
  ],
  build: {
    outDir: '../dist-app',
    emptyOutDir: true,
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4175, strictPort: true },
  test: {
    environment: 'jsdom',
    maxWorkers: 2,
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
