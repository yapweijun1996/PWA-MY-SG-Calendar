import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA, type VitePluginPWAAPI } from 'vite-plugin-pwa';
import { chartIntegrity, wasmIntegrity } from './scripts/chart-integrity.mjs';
import { rehearsalOutput } from './scripts/pair-orders/integrity.mjs';

const tokens = readFileSync(new URL('./app/src/tokens.css', import.meta.url), 'utf8');
const launchColor = tokens.match(/--bg:\s*(#[\da-f]{6});/i)?.[1];
if (!launchColor) throw new Error('Missing launch background token');

const buildId = process.env.CALENDAR_BUILD_ID ?? `local-${new Date().toISOString()}`;

export default defineConfig(({ mode }) => {
  const mobile = mode === 'mobile-charts';
  const live = process.env.PAIR_LIVE === '1';
  // BaZi inside the ordinary calendar. Never combined with a chart preview mode.
  const bazi =
    process.env.CALENDAR_BAZI === '1' && !['charts', 'private-charts', 'mobile-charts'].includes(mode);
  const rehearsal = mode === 'private-charts' && process.env.PAIR_ORDER_LAB === '1';
  if (live && (mode !== 'private-charts' || rehearsal))
    throw new Error('Live guide requires its separate loopback build');
  if ((rehearsal || mobile) && !/^[a-zA-Z0-9_.:-]{1,100}$/.test(buildId))
    throw new Error('Invalid chart build ID');
  const labOutput = process.env.PAIR_BUILD_OUTPUT ?? 'order-preview';
  const labPath = rehearsal
    ? rehearsalOutput(fileURLToPath(new URL('./target/', import.meta.url)), labOutput)
    : '';
  // Relationship rules and wording that are not in this repository. A named file that is missing stops the build.
  const circle = process.env.CALENDAR_CIRCLE;
  if (circle && !existsSync(circle)) throw new Error('CALENDAR_CIRCLE names a missing file');
  let outputDirectory = '';
  let pwa: VitePluginPWAAPI | undefined;
  const origin = process.env.VITE_CHART_ORIGIN;
  if (mobile && (!origin || !origin.startsWith('https://') || new URL(origin).origin !== origin))
    throw new Error('Set VITE_CHART_ORIGIN to the exact HTTPS origin of the mobile preview');
  return {
    root: fileURLToPath(new URL('./app', import.meta.url)),
    base: './',
    ...(circle && { resolve: { alias: [{ find: './circle.none', replacement: resolve(circle) }] } }),
    define: {
      __APP_BUILD__: JSON.stringify(buildId),
      __PAIR_REHEARSAL__: rehearsal,
      __PAIR_LIVE__: live,
      __MOBILE_CHARTS__: mobile,
      __BAZI__: bazi,
      __CHART_WASM_INTEGRITY__: JSON.stringify(mobile ? wasmIntegrity() : {}),
    },
    plugins: [
      react(),
      {
        name: 'local-chart-examples',
        configResolved(config) {
          outputDirectory = resolve(config.root, config.build.outDir);
          pwa = config.plugins.find((plugin) => plugin.name === 'vite-plugin-pwa')?.api;
          if (live && outputDirectory !== fileURLToPath(new URL('./target/guide-preview', import.meta.url)))
            throw new Error('Live guide output override rejected');
          if (rehearsal && outputDirectory !== labPath)
            throw new Error('Order rehearsal output override rejected');
        },
        apply: (_, env) =>
          env.command === 'build' && ['charts', 'private-charts', 'mobile-charts'].includes(env.mode),
        config: (_, env) => ({
          build: {
            outDir: live
              ? '../target/guide-preview'
              : rehearsal
                ? '../target/' + labOutput
                : mobile
                  ? '../target/mobile-preview'
                  : env.mode === 'charts'
                    ? '../target/chart-preview'
                    : '../target/private-preview',
          },
        }),
        buildStart() {
          // The glob already covers icons and the manifest. Additional entries
          // would be appended after integrity verification without a digest.
          if (mobile) {
            if (!pwa) throw new Error('Mobile charts require the PWA plugin');
            pwa.extendManifestEntries(() => []);
          }
          this.emitFile({
            type: 'asset',
            fileName: 'wasm/personal.wasm',
            source: readFileSync(new URL('./target/personal-assets/wasm/personal.wasm', import.meta.url)),
          });
        },
      },
      {
        name: 'device-private-charts',
        apply: (_, env) => env.command === 'build' && (mobile || env.mode === 'private-charts'),
        buildStart() {
          this.emitFile({
            type: 'asset',
            fileName: 'wasm/private.wasm',
            source: readFileSync(new URL('./target/private-assets/wasm/private.wasm', import.meta.url)),
          });
        },
        transformIndexHtml(html) {
          if (live) html = html.replace('<head>', '<head><meta name="pair-live" content="local">');
          if (rehearsal || mobile) {
            const key = mobile ? 'chart-build' : 'pair-build';
            html = html.replace('<head>', `<head><meta name="${key}" content="${buildId}">`);
          }
          return html.replace(
            '<head>',
            `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; connect-src 'self'; object-src 'none'; form-action 'none'; base-uri 'none'"><meta name="referrer" content="no-referrer">`,
          );
        },
      },
      bazi && {
        name: 'calendar-bazi',
        buildStart() {
          this.emitFile({
            type: 'asset',
            fileName: 'wasm/private.wasm',
            source: readFileSync(new URL('./target/private-assets/wasm/private.wasm', import.meta.url)),
          });
        },
      },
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
      !live &&
        VitePWA({
          strategies: 'injectManifest',
          srcDir: 'src/pwa',
          filename: 'sw.ts',
          injectRegister: false,
          registerType: 'prompt',
          manifest: {
            id: './',
            name: mobile ? 'MY / SG · 个人命盘' : 'MY / SG Calendar',
            short_name: mobile ? '个人命盘' : 'MY / SG',
            description: mobile
              ? '八字与紫微斗数 · 在设备上离线排盘'
              : 'Gregorian and multicultural dates for Malaysia and Singapore',
            start_url: mobile ? './#home' : './',
            scope: './',
            display: 'standalone',
            lang: mobile ? 'zh-Hans' : 'en',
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
            ...(rehearsal || mobile
              ? {
                  manifestTransforms: [
                    (entries) => chartIntegrity(outputDirectory, mobile ? 'mobile' : 'rehearsal')(entries),
                  ],
                }
              : {}),
            globPatterns: ['**/*.{js,css,html,png,webp,svg,webmanifest,txt,wasm}'],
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
  };
});
