import type { NextConfig } from 'next';

/** STATIC_EXPORT=1 → plain static files in out/ (used for the shareable report build: `npm run export`). */
const staticExport = process.env.STATIC_EXPORT === '1';
/** Sub-path the static site is served under, e.g. /unga-landing on GitHub Pages. Empty = site root. */
const basePath = staticExport ? (process.env.PAGES_BASE_PATH ?? '') : '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(staticExport
    ? {
        output: 'export' as const,
        distDir: 'out',
        images: { unoptimized: true },
        ...(basePath ? { basePath, assetPrefix: basePath } : {}),
        // No server in a static export: leave out the API routes (route.ts) — the page runs in 'static' API mode.
        pageExtensions: ['tsx'],
      }
    : {}),
  turbopack: {
    resolveAlias: {
      // The Base Account connector isn't offered; its SDK pulls in optional x402 packages that don't resolve.
      // See src/lib/wallet/empty-module.js.
      '@base-org/account': './src/lib/wallet/empty-module.js',
    },
  },
};

export default nextConfig;
