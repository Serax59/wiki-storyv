import type { NextConfig } from 'next';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://wiki.storyvrp.fr';

const config: NextConfig = {
  output: 'export',
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SITE_URL: siteUrl, NEXT_PUBLIC_STAFF_API: process.env.NEXT_PUBLIC_STAFF_API ?? '' },
};

export default config;
