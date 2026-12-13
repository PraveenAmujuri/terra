import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function resolveSiteOrigin(): string {
  const raw =
    process.env.VITE_SITE_URL ||
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    process.env.URL ||
    process.env.CF_PAGES_URL ||
    (process.env.APP_URL && !process.env.APP_URL.includes('ais-dev-')
      ? process.env.APP_URL
      : '');

  if (!raw) return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default defineConfig(() => {
  const siteOrigin = resolveSiteOrigin();

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Resolves relative Open Graph & canonical URLs to absolute HTTPS URLs at build time
      // so strict scrapers such as WhatsApp Business always fetch the preview image.
      {
        name: 'resolve-absolute-og-urls',
        transformIndexHtml: {
          order: 'post' as const,
          handler(html: string): string {
            if (!siteOrigin) return html;
            const absoluteOgImage = `${siteOrigin}/og-image.jpg`;
            const absoluteSiteUrl = `${siteOrigin}/`;
            return html
              .replaceAll('content="/og-image.jpg"', `content="${absoluteOgImage}"`)
              .replaceAll('href="/og-image.jpg"', `href="${absoluteOgImage}"`)
              .replaceAll('"image": "/og-image.jpg"', `"image": "${absoluteOgImage}"`)
              .replace(
                '<meta property="og:site_name" content="Terra" />',
                `<meta property="og:site_name" content="Terra" />\n    <meta property="og:url" content="${absoluteSiteUrl}" />\n    <link rel="canonical" href="${absoluteSiteUrl}" />`
              );
          },
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Allow disabling HMR and file watching via DISABLE_HMR.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
